-- Run once after V3 with a database administrator, then assign the first owner
-- by Auth UUID as described in MENU-ADMIN.md. No account is automatically trusted.
begin;
create schema if not exists saloon;
revoke all on schema saloon from public, anon, authenticated;
create table if not exists saloon.staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check(role in ('owner','colleague'))
);
create table if not exists saloon.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check(length(trim(name)) between 1 and 64),
  draft jsonb not null, published jsonb, revision int not null default 1,
  active_from timestamptz, updated timestamptz not null default now()
);
create table if not exists saloon.history (
  id bigint generated always as identity primary key,
  collection uuid not null references saloon.collections,
  snapshot jsonb not null, note text not null, created timestamptz not null default now(),
  author uuid default auth.uid()
);
create table if not exists saloon.metrics (
  collection uuid references saloon.collections, hour timestamptz not null,
  kind text not null, label text not null, hits bigint not null default 0,
  primary key(collection,hour,kind,label)
);

-- Preserve the existing menu exactly once, including any custom translations.
do $$
declare initial jsonb; first_id uuid;
begin
  if not exists(select from saloon.collections) then
    select jsonb_build_object(
      'languages',(select jsonb_agg(l order by sort_order,code) from public.languages l),
      'settings',(select to_jsonb(s) from public.site_settings s where id=1),
      'texts',coalesce((select jsonb_agg(t order by key) from public.site_texts t),'[]'),
      'categories',coalesce((select jsonb_agg(c order by sort_order,id) from public.menu_categories c),'[]'),
      'subcategories',coalesce((select jsonb_agg(s order by sort_order,id) from public.menu_subcategories s),'[]'),
      'items',coalesce((select jsonb_agg(i order by sort_order,id) from public.menu_items i),'[]'),
      'combos',coalesce((select jsonb_agg(c order by sort_order,id) from public.discover_combos c),'[]')
    ) into initial;
    if initial->>'settings' is null or initial->>'languages' is null then raise exception 'Missing V3 settings or languages'; end if;
    insert into saloon.collections(name,draft,published,active_from)
      values('Winter',initial,initial,now()) returning id into first_id;
    insert into saloon.history(collection,snapshot,note) values(first_id,initial,'Original V3 menu');
  end if;
end $$;

-- Existing tables remain intact as a backup. The V4 app writes via restricted functions only.
revoke insert,update,delete,truncate on public.languages,public.site_settings,public.site_texts,
  public.menu_categories,public.menu_subcategories,public.menu_items,public.discover_combos from public,anon,authenticated;
do $$
begin
  if to_regclass('public.quiz_questions') is not null then
    revoke insert,update,delete,truncate on public.quiz_questions from public,anon,authenticated;
  end if;
end $$;

create or replace function public.saloon_role() returns text
language sql stable security definer set search_path='' as $$
 select role from saloon.staff where user_id=auth.uid()
$$;
create or replace function saloon.active_id() returns uuid
language sql stable set search_path='' as $$
 select id from saloon.collections where active_from<=now() and published is not null
 order by active_from desc, id limit 1
$$;
create or replace function public.saloon_live() returns jsonb
language sql stable security definer set search_path='' as $$
 select published || jsonb_build_object('collectionId',id) from saloon.collections where id=saloon.active_id()
$$;

-- Staff can only change a boolean on an existing live product.
create or replace function public.saloon_stock(menu_id uuid, product_id text, sold boolean) returns void
language plpgsql security definer set search_path='' as $$
declare m saloon.collections; pos int; dpos int;
begin
  if coalesce(public.saloon_role(),'') not in ('owner','colleague') or sold is null then raise exception 'Staff access required'; end if;
  select * into m from saloon.collections where id=menu_id and id=saloon.active_id() for update;
  select ord-1 into pos from jsonb_array_elements(m.published->'items') with ordinality it(v,ord) where v->>'id'=product_id;
  if pos is null then raise exception 'Live product changed. Refresh first.'; end if;
  select ord-1 into dpos from jsonb_array_elements(m.draft->'items') with ordinality it(v,ord) where v->>'id'=product_id;
  if dpos is not null then m.draft=jsonb_set(m.draft,array['items',dpos::text,'is_sold_out'],to_jsonb(sold)); end if;
  update saloon.collections set draft=m.draft, revision=revision+1, updated=now(),
    published=jsonb_set(m.published,array['items',pos::text,'is_sold_out'],to_jsonb(sold)) where id=m.id;
end $$;

create or replace function public.saloon_studio(action text, menu_id uuid default null,
  expected int default null, payload jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare m saloon.collections; selected uuid; doc jsonb; activation timestamptz; member uuid;
begin
  if public.saloon_role() is distinct from 'owner' then raise exception 'Owner access required'; end if;
  selected=coalesce(menu_id,saloon.active_id());
  select * into strict m from saloon.collections where id=selected for update;
  if action='staff' then
    return coalesce((select jsonb_agg(jsonb_build_object('id',s.user_id,'email',u.email,'role',s.role,'self',s.user_id=auth.uid()))
      from saloon.staff s join auth.users u on u.id=s.user_id),'[]');
  elsif action='access' then
    member=(payload->>'id')::uuid;
    if member=auth.uid() then raise exception 'You cannot change your own role'; end if;
    if payload->>'role'='remove' then delete from saloon.staff where user_id=member;
    else insert into saloon.staff values(member,payload->>'role') on conflict(user_id) do update set role=excluded.role; end if;
    return '{}';
  elsif action='metrics' then
    return coalesce((select jsonb_agg(r) from (select kind,label,sum(hits) as hits
      from saloon.metrics where collection=selected and hour >=
        (date_trunc('day',now() at time zone 'Europe/Athens') - (least(366,greatest(1,(payload->>'days')::int))-1)*interval '1 day') at time zone 'Europe/Athens'
        group by kind,label order by sum(hits) desc) r),'[]');
  elsif action<>'read' then
    if expected is distinct from m.revision then raise exception 'This menu changed elsewhere. Reload before editing again.'; end if;
    case action
    when 'copy' then
      doc=m.draft;
      if payload->>'empty'='true' then doc=doc||'{"categories":[],"subcategories":[],"items":[],"combos":[],"pairings":[],"events":[],"offers":[]}'::jsonb; end if;
      insert into saloon.collections(name,draft) values(trim(payload->>'name'),doc) returning id into selected;
    when 'rename' then update saloon.collections set name=trim(payload->>'name') where id=selected;
    when 'save' then
      doc=payload->'draft';
      if not coalesce(doc ?& array['items','categories','subcategories','languages','combos','texts','settings'],false)
        or not exists(select from jsonb_array_elements(doc->'languages') l where l->>'is_visible'='true')
        or (doc#>>'{settings,show_drinks_section}'='false' and doc#>>'{settings,show_food_section}'='false')
        then raise exception 'Incomplete menu'; end if;
      update saloon.collections set draft=doc where id=selected;
    when 'restore' then
      select snapshot into strict doc from saloon.history where collection=selected and id=(payload->>'id')::bigint;
      update saloon.collections set draft=doc where id=selected;
    when 'discard' then
      if m.published is null then raise exception 'No publication to restore'; end if;
      update saloon.collections set draft=m.published where id=selected;
    when 'publish' then
      insert into saloon.history(collection,snapshot,note) values(selected,m.draft,left(coalesce(payload->>'note','Published'),140));
      update saloon.collections set published=draft where id=selected;
    when 'activate','schedule' then
      if m.published is null then raise exception 'Publish a version first'; end if;
      activation=now();
      if action='schedule' then
        activation=(payload->>'at')::timestamp at time zone 'Europe/Athens';
        if selected=saloon.active_id() or activation is null or activation<=now() then raise exception 'Choose an inactive collection and a future time'; end if;
      end if;
      update saloon.collections set active_from=activation where id=selected;
    when 'cancel' then update saloon.collections set active_from=null where id=selected and active_from>now();
    else raise exception 'Unknown menu operation';
    end case;
    update saloon.collections set updated=now(),revision=revision+1 where id=selected;
  end if;
  return jsonb_build_object(
    'collections',(select jsonb_agg(jsonb_build_object('id',id,'name',name,'revision',revision,
       'live',id=saloon.active_id(),'scheduled',case when active_from>now() then active_from end,
       'published',published is not null,'dirty',published is distinct from draft,'count',jsonb_array_length(draft->'items'),
       'updated',updated) order by name) from saloon.collections),
    'selected',selected,'published',(select published from saloon.collections where id=selected),
    'draft',(select draft from saloon.collections where id=selected),
    'history',coalesce((select jsonb_agg(jsonb_build_object('id',id,'note',note,'created',created) order by id desc)
      from saloon.history where collection=selected),'[]'));
end $$;

-- Only pre-defined event types and bounded labels are accepted. No raw search strings or visitor IDs.
create or replace function public.saloon_count(menu_id uuid, events jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare doc jsonb; e jsonb; k text; v text;
begin
  if menu_id is distinct from saloon.active_id() or jsonb_array_length(events)>40 then return; end if;
  select published into doc from saloon.collections where id=menu_id;
  if doc#>>'{settings,analytics}' is distinct from 'true' then return; end if;
  for e in select value from jsonb_array_elements(events) loop
    k=e->>'kind'; v=e->>'label';
    if not coalesce(case
      when k='item' then exists(select from jsonb_array_elements(doc->'items') i where i->>'id'=v)
      when k='category' then v='s0' or exists(select from jsonb_array_elements(doc->'categories') c where c->>'slug'=v)
      when k='language' then exists(select from jsonb_array_elements(doc->'languages') l where l->>'code'=v)
      when k in ('search','no_results') then v in ('vegan','vegetarian','gluten free','pizza','wine','burger','coffee','beer','cocktail','other')
      when k='area' then v in ('beach','bar','restaurant','direct')
      when k='quiz' then v in ('cocktail start','cocktail finish','pairing start','pairing finish')
      when k='activity' then v in ('visit','session','active minute')
      else false end,false) then continue; end if;
    insert into saloon.metrics values(menu_id,date_trunc('hour',now()),k,v,1)
      on conflict(collection,hour,kind,label) do update set hits=saloon.metrics.hits+1;
    if k='activity' and v='visit' then
      insert into saloon.metrics values(menu_id,date_trunc('hour',now()),'hour',to_char(now() at time zone 'Europe/Athens','HH24:00'),1)
        on conflict(collection,hour,kind,label) do update set hits=saloon.metrics.hits+1;
    end if;
  end loop;
end $$;

revoke all on function public.saloon_studio(text,uuid,int,jsonb),public.saloon_stock(uuid,text,boolean),
 public.saloon_role(), public.saloon_count(uuid,jsonb), public.saloon_live() from public,anon,authenticated;
grant execute on function public.saloon_studio(text,uuid,int,jsonb),public.saloon_stock(uuid,text,boolean),
 public.saloon_role() to authenticated;
grant execute on function public.saloon_count(uuid,jsonb),public.saloon_live() to anon,authenticated;

drop policy if exists "Auth write menu-images" on storage.objects;
drop policy if exists "Auth insert menu-images" on storage.objects;
drop policy if exists "Auth update menu-images" on storage.objects;
drop policy if exists "Auth delete menu-images" on storage.objects;
create policy "Auth insert menu-images" on storage.objects for insert to authenticated
  with check(bucket_id='menu-images' and public.saloon_role()='owner');
create policy "Auth update menu-images" on storage.objects for update to authenticated
  using(bucket_id='menu-images' and public.saloon_role()='owner') with check(bucket_id='menu-images' and public.saloon_role()='owner');
create policy "Auth delete menu-images" on storage.objects for delete to authenticated
  using(bucket_id='menu-images' and public.saloon_role()='owner');
notify pgrst,'reload schema';
commit;
