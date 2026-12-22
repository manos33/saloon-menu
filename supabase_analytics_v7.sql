-- Optional after V6 for menu saves and exact product searches. Existing V7 installations already include these counters.
begin;
-- Preserve V6 counters. New counters accept only a known product ID.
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
      when k in ('item','deal','gallery','special','pair','save','search_item') then exists(select from jsonb_array_elements(doc->'items') i where i->>'id'=v)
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

notify pgrst,'reload schema';
commit;
