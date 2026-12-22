const read=f=>require('node:fs').readFileSync(f,'utf8');
module.exports=async function prepare(db,seed=false) {
  const ids=[1,2,3].map(n=>'00000000-0000-4000-8000-00000000000'+n);
  await db.exec(`create role anon;create role authenticated;
    create schema auth; create schema storage;create table storage.objects(bucket_id text);
    grant usage on schema storage to authenticated;
    grant insert on storage.objects to authenticated;
    alter table storage.objects enable row level security;
    create policy "Auth write menu-images" on storage.objects for insert to authenticated with check(bucket_id='menu-images');
    create table auth.users(id uuid primary key,email text);
    create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('app.uid',true),'')::uuid $$;
    insert into auth.users values ('${ids[0]}','owner'),('${ids[1]}','staff'),('${ids[2]}','other');
    create table storage.buckets(id text primary key,name text, public boolean);`);
  if(seed) {
    for (const migration of ['setup','update_v2','migrate_v3'])
      await db.exec(read('supabase_'+migration+'.sql'));
  } else await db.exec(`create table public.languages(code text,sort_order int,is_visible boolean);
    insert into public.languages values('en',1,true);
    create table public.site_settings(id int,analytics boolean);insert into public.site_settings values(1,true);
    create table public.site_texts(key text);create table public.quiz_questions(id int);
    create table public.menu_categories(id int,sort_order int);create table public.menu_subcategories(id int,sort_order int);
    create table public.discover_combos(id int,sort_order int);
    create table public.menu_items(id text,sort_order int,price int,is_sold_out boolean);
    insert into public.menu_items values('a',1,5,false);`);
  const sql=read('supabase_studio_v4.sql');
  await db.exec(sql);
  await db.exec(sql);
  if (seed) await db.exec(read('supabase_catalog_v5.sql'));
  await db.exec(read('supabase_service_v6.sql'));
  await db.exec(read('supabase_service_v6.sql'));
  await db.exec(read('supabase_analytics_v7.sql'));
  await db.exec(read('supabase_analytics_v7.sql'));
  await db.exec(`insert into saloon.staff values ('${ids[0]}','owner'),('${ids[1]}','colleague')`);
  const login=n=>db.exec(n===null?"set role anon;set app.uid=''":`set role authenticated;set app.uid='${ids[n]}'`);
  const q=async(sql,params=[])=>(await db.query('select public.saloon_'+sql+' as value',params)).rows[0].value;
  const studio=(op,m,p={})=>q('studio($1,$2,$3,$4)',[op,m?.id||null,m?.revision||null,JSON.stringify(p)]);
  const cur=r=>r.collections.find(c=>c.id===r.selected);
  return {login,q,studio,cur,ids};
};
