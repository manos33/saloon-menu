-- After V4 and V5. Enrich only matching draft wine records using the original menu.
-- Existing profile fields, prices, publication history and live menus are preserved.
begin;
do $$
declare m saloon.collections; revised jsonb;
begin
  for m in select * from saloon.collections for update loop
    with wine(product,detail,producer,origin,grape,sweetness) as (values
      ('Paraga','Malagouzia','Kyr Yianni Estate','Naoussa','Malagouzia',null),
      ('Neraides','Semi-Sweet White','Mparafakas Estate','Nemea',null,'Semi-sweet'),
      ('Karydies','Assyrtiko','Skevofilakas Winery','Kos','Assyrtiko',null),
      ('Samaropetra','Naoussa','Kyr Yianni Estate','Naoussa','Sauvignon Blanc',null),
      ('Plagios','Kavala','Biblia Chora Estate','Kavala','Chardonnay',null),
      ('Estate White','Malagouzia - Assyrtiko','Hatziemmanouil Winery','Kos','Malagouzia · Assyrtiko',null),
      ('Estate White','Malagouzia','Gerovassiliou Estate','Epanomi','Malagouzia',null),
      ('Santorini','Assyrtiko - Aidani - Athiri','Karamolegos Winery','Santorini','Assyrtiko · Aidani · Athiri',null),
      ('Paraga','Demi-Sec Rosé','Kyr Yianni Estate','Naoussa',null,'Demi-sec'),
      ('Treis Magisses','Semi-Sweet Rosé','Mparafakas Estate','Nemea',null,'Semi-sweet'),
      ('Lango Mello','Semi-Sweet Rosé','Petra Marinou Estate','Kos',null,'Semi-sweet'),
      ('Idylle','Dry Rosé','La Tour Melas','Achinos',null,'Dry'),
      ('Paraga','Dry Red','Kyr Yianni Estate','Naoussa',null,'Dry'),
      ('Neraides','Semi-Sweet Red','Mparafakas Estate','Nemea',null,'Semi-sweet'),
      ('Estate Red','Arma Viotias','Avantis Estate','Arma Viotias','Syrah',null),
      ('Estate Red','Kos','Hatziemmanouil Winery','Kos','Cab. Sauvignon · Syrah',null),
      ('Estate Red','Limnio','Gerovassiliou Estate','Epanomi','Syrah · Merlot · Limnio',null)
    )
    select coalesce(jsonb_agg(case when product is null then i else i || jsonb_build_object(
      'profile',jsonb_strip_nulls(jsonb_build_object('type','wine','producer',producer,'origin',origin,
        'grape',grape,'sweetness',sweetness,'importedDetail',detail))) end order by n),'[]')
    into revised from jsonb_array_elements(m.draft->'items') with ordinality t(i,n)
    left join wine on product=i#>>'{name,en}' and detail=i#>>'{description,en}' and not (i ? 'profile')
      and exists(select from jsonb_array_elements(m.draft->'categories') c
                 where c->>'slug'='d2' and c->>'id'=i->>'category_id');
    if revised is distinct from m.draft->'items' then
      update saloon.collections set draft=jsonb_set(draft,'{items}',revised),revision=revision+1,updated=now()
      where id=m.id;
    end if;
  end loop;
end $$;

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
      when k in ('item','deal','gallery','special','pair') then exists(select from jsonb_array_elements(doc->'items') i where i->>'id'=v)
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
