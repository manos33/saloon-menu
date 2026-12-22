const {test}=require('node:test');
const assert=require('node:assert/strict');
const {PGlite}=require('@electric-sql/pglite');
const prepare=require('./postgres.cjs');
test('V4 migration, isolation, staff restrictions and version recovery',async t=>{
  const db=new PGlite();
  t.after(()=>db.close());
  const {login,q,studio,cur,ids}=await prepare(db);
  await login(null);
  const live=await q('live()');
  await assert.rejects(studio('read'));
  await q('count($1,$2)',[live.collectionId,JSON.stringify([{kind:'activity',label:'visit'},{kind:'search',label:'private name'},{kind:'deal',label:'a'},{kind:'pair',label:'invalid'}])]);
  await login(2);
  await assert.rejects(studio('read'));
  await assert.rejects(q("stock($1,'a',true)",[live.collectionId]));
  await login(0);
  const upload=()=>db.exec("insert into storage.objects values ('menu-images')");
  await upload();
  const start=await studio('read');
  assert.equal(start.history.length,1);
  const metrics=await studio('metrics',cur(start),{days:7});
  assert.equal(metrics.find(m=>m.kind==='activity').hits,1);
  assert.ok(!metrics.some(m=>m.kind==='search'||m.kind==='pair'));
  assert.equal(metrics.find(m=>m.kind==='deal').hits,1);
  start.draft.items[0].price=10;
  const saved=await studio('save',cur(start),{draft:start.draft});
  assert.equal((await q('live()')).items[0].price,5);
  await assert.rejects(studio('publish',cur(start)));
  const pub=await studio('publish',cur(saved));
  assert.equal((await q('live()')).items[0].price,10);
  const restored=await studio('restore',cur(pub),{id:start.history[0].id});
  assert.equal(restored.draft.items[0].price,5);
  assert.equal((await q('live()')).items[0].price,10);
  const copy=await studio('copy',cur(restored),{name:'Summer'});
  await assert.rejects(studio('activate',cur(copy)));
  const summer=await studio('publish',cur(copy));
  const scheduled=await studio('schedule',cur(summer),{at:'2090-05-01T10:00'});
  assert.equal((await q('live()')).collectionId,live.collectionId);
  await studio('activate',cur(scheduled));
  assert.equal((await q('live()')).collectionId,copy.selected);
  await login(1);
  await assert.rejects(upload(),/row-level security/);
  await assert.rejects(studio('read'));
  await assert.rejects(studio('access',cur(copy),{id:ids[1],role:'owner'}));
  await assert.rejects(db.exec("update public.menu_items set price=0"));
  await assert.rejects(q("stock($1,'a',true)",[live.collectionId]));
  await q("stock($1,'a',true)",[copy.selected]);
  assert.equal((await q('live()')).items[0].is_sold_out,true);
  await login(0);
  assert.equal((await studio('read')).draft.items[0].is_sold_out,true);
});
test('upgrade the original Saloon seed through all migrations',async t=>{
  const db=new PGlite();
  t.after(()=>db.close());
  await db.exec(`create role anon; create role authenticated;
    create schema auth; create table auth.users(id uuid primary key,email text);
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;
    create schema storage; create table storage.objects(bucket_id text);
    create table storage.buckets(id text primary key,name text, public boolean);`);
  for(const name of ['setup','update_v2','migrate_v3','studio_v4']) {
    try {await db.exec(require('node:fs').readFileSync('supabase_'+name+'.sql','utf8'));}
    catch(e){throw Error(name+' at '+e.position+' '+e.message);}
  }
  const {rows:[{live,products}]}=await db.query('select public.saloon_live() as live, count(*)::int products from public.menu_items');
  assert.equal(live.items.length,products);
  assert.ok(products>0);
  const slugs=[...live.categories,...live.subcategories].map(c=>c.slug);
  assert.equal(new Set(slugs).size,slugs.length);
  assert.ok(slugs.every(slug=>/^[a-zA-Z0-9_-]+$/.test(slug)&&slug!=='s0'));
  t.diagnostic(products+' products and '+slugs.length+' menu sections');
});

test('catalog migration restores the original drinks to drafts once and respects existing prices',async t=>{
  const db=new PGlite();
  t.after(()=>db.close());
  const {login,q,studio,cur}=await prepare(db,true);
  await login(0);
  const a=await studio('read');
  const doc=a.draft;
  auditOriginalPrices(t,structuredClone(doc));
  assert.equal((await q('live()')).items.length,235);
  const group=layout=>doc.items.filter(i=>doc.subcategories.some(s=>s.id===i.subcategory_id&&s.layout===layout));
  assert.equal(doc.categories.find(c=>c.slug==='d1').is_visible,true);
  assert.equal((await q('live()')).categories.find(c=>c.slug==='d1').is_visible,false);
  assert.equal(doc.items.filter(i=>i.profile?.type==='wine').length,17);
  assert.equal(group('signature').length,11);
  assert.equal(group('smoothies').length,12);
  assert.equal(group('spirits').length,96);
  assert.ok(group('signature').every(i=>i.icon_url&&i.price&&i.taste.el&&i.description.en));
  assert.equal(doc.items.filter(i=>!i.subcategory_id&&doc.categories.some(c=>c.id===i.category_id&&['d1','d4'].includes(c.slug))).length,0);
  group('signature')[0].price=17;
  const saved=await studio('save',cur(a),{draft:doc});
  await db.exec('reset role');
  await db.exec(require('node:fs').readFileSync('supabase_catalog_v5.sql','utf8'));
  await login(0);
  assert.deepEqual((await studio('read')).draft,saved.draft);
});

// Reconcile the migrated sample catalog with the original guest menu, including
// rows in templates, repeated wine names and different sizes of the same dish.
function auditOriginalPrices(t,doc) {
  const {JSDOM}=require('jsdom');
  const read=file=>require('node:fs').readFileSync(file,'utf8');
  const {window}=new JSDOM(read('index.html'),{runScripts:'outside-only'});
  t.after(()=>window.close());
  const normalize=window.eval(read('quiz-data.js')+'\n'+read('menu-content.js')+'\nMenuContent.normalizeVariants');
  const d=window.document;
  for(const node of d.querySelectorAll('template')) node.replaceWith(node.content);
  for(const node of d.querySelectorAll('[lang-el],[lang-de],[lang-it],[lang-fr]')) node.remove();
  const text=node=>node?.textContent.replace(/\s+/g,' ').trim()||'';
  const custom=structuredClone(doc.items.find(i=>i.name.en==='Mythos Draught'));
  custom.variants[1].price=7;
  const before=structuredClone(custom);
  normalize(custom);
  assert.deepEqual(custom,before);
  let checked=0;
  for(const cat of doc.categories) {
    const originals=[...d.getElementById(cat.slug).querySelectorAll('.item-header,.sig-card-body')].map(header=>{
      const name=text(header.querySelector('.item-title,.sig-card-name')).replace(/ V$/,'').replace(/^Best Seller /,'');
      const amounts=text(header.querySelector('.item-price,.sig-card-price'))||text(header.closest('.item'));
      return {name,prices:(amounts.match(/\d+\.\d{2}/g)||[]).map(Number)};
    });
    for(const item of doc.items.filter(i=>i.category_id===cat.id)) {
      normalize(item);
      const prices=Array.from(item.variants?.length?item.variants:[item],v=>Number(v.price));
      const match=originals.findIndex(row=>(row.name===item.name.en ||
        (cat.slug==='d6'&&row.name.endsWith(' '+item.name.en)))&&JSON.stringify(row.prices)===JSON.stringify(prices));
      assert.ok(match>=0,'Check '+cat.slug+' '+item.name.en+' '+prices.join('/'));
      originals.splice(match,1);
      checked++;
    }
    // A retired signature cocktail is still in the source markup.
    assert.deepEqual(originals.map(row=>row.name),cat.slug==='d1'?['50 SHADES OF GREEN']:[]);
  }
  t.diagnostic('Matched all '+checked+' sample product prices to the source menu');
}

test('menu-only installation counts saves and exact searches without private business records',async t=>{
  const db=new PGlite();
  t.after(()=>db.close());
  const {login,q,studio,cur}=await prepare(db);
  const {rows:[schema]}=await db.query("select to_regclass('saloon.business') as records, to_regprocedure('public.saloon_business(text,integer,jsonb)') as rpc");
  assert.deepEqual(schema,{records:null,rpc:null});
  await login(0);
  const published=await studio('read');
  const menu=await q('live()');
  await login(1);
  await assert.rejects(studio('staff',cur(published)),/Owner access required/);
  await assert.rejects(studio('metrics',cur(published),{days:1}),/Owner access required/);
  await login(null);
  await q('count($1,$2)',[menu.collectionId,JSON.stringify([{kind:'save',label:'a'},{kind:'search_item',label:'a'},{kind:'search_item',label:'raw text'}])]);
  await login(0);
  const rows=await studio('metrics',cur(published),{days:1});
  assert.equal(rows.filter(r=>r.label==='a').length,2);
  assert.ok(!rows.some(r=>r.label==='raw text'));
});

test('History preserves sold-out items, logs actions and isolates reservations staff',async t=>{
  const db=new PGlite();
  t.after(()=>db.close());
  const {login,q,studio,cur,ids}=await prepare(db);
  await login(0);
  const start=await studio('read');
  await q("stock($1,'a',true)",[start.selected]);
  const current=await studio('read');
  const restore=await studio('restore',cur(current),{id:start.history[0].id});
  assert.equal(restore.draft.items[0].is_sold_out,true);
  await studio('publish',cur(restore));
  assert.equal((await q('live()')).items[0].is_sold_out,true);
  await studio('access',cur(restore),{id:ids[1],role:'reservations'});
  const changes=await studio('activity');
  assert.ok(changes.length>=4);
  await login(1);
  assert.equal(await q('role()'),'reservations');
  await assert.rejects(studio('read'));
  await assert.rejects(studio('activity'));
  await assert.rejects(q("stock($1,'a',false)",[start.selected]));
});
