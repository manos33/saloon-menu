// From project root with jsdom 26 available: node --test tests/cms.test.cjs
const {JSDOM}=require('jsdom');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const read=f=>require('node:fs').readFileSync(f,'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture() {
  const cat=(id,mode='food')=>({id,mode,slug:id,name:{en:id},is_visible:true});
  return {
    languages:['en','el','es'].map(code=>({code,label:code,is_visible:true})),
    site_settings:[{id:1,default_mode:'drinks',show_food_section:true,show_drinks_section:true,show_cocktail_quiz:false}],
    site_texts:[],menu_categories:[cat('breakfast'),cat('lunch'),cat('cafe','drinks')],
    menu_subcategories:['tea','coffee','empty'].map(id=>({...cat(id),category_id:'cafe'})),
    menu_items:[{...cat('Latte'),price:3,category_id:'cafe',subcategory_id:'coffee',variants:[{label:{en:'Large'},price:4}]},
      {...cat('Tea'),price:2,category_id:'cafe',subcategory_id:'tea'},
      {...cat('Hidden'),price:1,category_id:'cafe',is_visible:false}],
    discover_combos:[{id:'combo',card_type:'combo',accent_style:'warm',title:{en:'Tea time'},is_visible:true,target_category_slug:'tea'}]
  };
}
async function page(t,db,file='index.html') {
  const w=new JSDOM(read(file),{url:'https://example.test/'+file,runScripts:'outside-only'}).window;
  t.after(()=>w.close());
  const d=w.document;
  w.alert=msg=>{throw Error(msg)};
  w.scrollTo=w.HTMLElement.prototype.scrollIntoView=w.HTMLElement.prototype.scrollTo=()=>{};
  w.requestAnimationFrame=fn=>fn();
  w.fetch=async file=>({ok:true,text:async()=>read(file)});
  w.structuredClone=structuredClone;
  w.prompt=()=> 'Test publication';
  w.confirm=()=>true;
  const snapshot=()=>structuredClone({languages:db.languages,categories:db.menu_categories,subcategories:db.menu_subcategories,
    items:db.menu_items,settings:db.site_settings[0],texts:db.site_texts,combos:db.discover_combos});
  w.supabase={createClient:()=>({
    auth:{onAuthStateChange:()=>{}},
    async rpc(name,input) {
      if(db.failure) return {error:{message:'test error'}};
      if(name==='saloon_role') return {data:db.role||'owner'};
      if(name==='saloon_stock') {
        db.stock=input;
        return {data:null};
      }
      if(name==='saloon_live') return {data:structuredClone(db.live||snapshot())};
      assert.notEqual(db.role,'colleague');
      assert.equal(name,'saloon_studio');
      if(input.action==='metrics') {
        db.period=input.payload.days;
        return {data:db.metrics||[]};
      }
      if(input.action==='staff') return {data:[{id:'owner',role:'owner',self:true},{id:'colleague',role:'colleague'}]};
      db.draft ||=snapshot();
      db.live ||=snapshot();
      if(input.action==='save') db.draft=structuredClone(input.payload.draft);
      if(input.action==='publish') db.live=structuredClone(db.draft);
      return {data:{selected:'season',published:structuredClone(db.live),draft:structuredClone(db.draft),history:[],
        collections:[{id:'season',name:'Winter',published:true,live:true,dirty:true,updated:new Date().toISOString()}]}};
    }
  })};
  const source=[...d.scripts].map(script=>script.src?(script.src.startsWith(w.location.origin)?read(script.getAttribute('src')):''):script.textContent).join('\n');
  w.eval(source+'\nwindow.testEditor=typeof LiveEditor==="undefined"?null:LiveEditor;window.service=Service;window.testContent=MenuContent;window.testGuest=typeof GuestMenu==="undefined"?null:GuestMenu;');
  await tick();
  return {w,d,one:selector=>d.querySelector(selector)};
}
test('food filters collapse and never restrict Discover or drinks',async t=>{
  const db=fixture();
  db.menu_subcategories.forEach(s=>s.category_id='breakfast');
  db.menu_items[2].is_visible=true;
  db.menu_items[1].badges=['V'];
  db.menu_items[2].badges=['SPICY'];
  const {one}=await page(t,db);
  one('[data-mode=discover]').click();
  assert.equal(one('#dietFilters summary'),null);
  one('[data-mode=food]').click();
  assert.equal(one('#dietFilters details').open,false);
  one('#dietFilters summary').click();
  one('[data-diet=vegetarian]').click();
  assert.equal(one('[data-product="Latte"]'),null);
  assert.ok(one('[data-product="Hidden"]'));
  one('[data-mode=drinks]').click();
  await tick();
  assert.equal(one('#dietFilters summary'),null);
  assert.ok(one('[data-product="Latte"]'));
  one('[data-mode=food]').click();
  assert.equal(one('#dietFilters [aria-pressed=true]'),null);
  one('#dietFilters summary').click();
  one('[data-diet=vegetarian]').click();
  one('[data-mode=discover]').click();
  await tick();
  assert.equal(one('#dietFilters summary'),null);
  assert.ok(one('[data-product="Latte"]'));
});
test('admin edits publish into both languages, highlights and variant prices',async t=>{
  const db=fixture();
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData(false);
  a.one('[data-text-key="welcome_title"][data-lang="es"]').value='¡Hola!';
  await a.w.saveSiteText('welcome_title');
  const form=a.one('#presentationForm');
  await a.w.editDiscoverCopy('highlights');
  a.one('[data-setting="tile1Product"]').value='Latte';
  await a.one('#discoverText').onsubmit({preventDefault(){}});
  a.one('[data-setting="accent"]').value='#abcd00';
  await form.onsubmit({target:form,preventDefault(){}});
  a.w.selectCategory('cafe');
  a.w.editPrice(a.one('[data-id="Latte"] .edit-price'),'Latte',0);
  const price=a.one('.inline-price');
  price.value='5.25';
  await price.onblur();
  assert.equal(db.live.items[0].variants[0].price,4);
  assert.equal(db.draft.items[0].variants[0].price,5.25);
  await a.w.studioAction('undo');
  assert.equal(db.draft.items[0].variants[0].price,4);
  await a.w.studioAction('redo');
  a.w.reviewPublication();
  await a.one('#publishForm').onsubmit({preventDefault(){}});
  const {w,d,one}=await page(t,db);
  assert.match(one('#published-colors').textContent,/--accent:#abcd00/);
  assert.match(one('.wh-tile-price').textContent,/5.25/);
  assert.equal(one('.wh-tile-name').textContent,'Latte');
  w.changeLanguage('es');
  assert.equal(one('.welcome-title .cms-current').textContent,'¡Hola!');
  assert.equal(one('[data-mode=food] .cms-current').textContent,'Food');
  assert.equal(d.querySelectorAll('.lang-segment-btn').length,6);
  a.w.openItemModal('Latte');
  assert.equal(a.d.querySelectorAll('#variantsBuilderList input[type=text]').length,3);
});
test('Saloon Vibe uses the Kos sunset schedule, playlist and linked chef picks',async t=>{
  const db=fixture();
  db.site_settings[0].spotify_url='https://open.spotify.com/playlist/test';
  db.site_texts.push({key:'menu_presentation_v1',section:'appearance',translations:{
    tile1Product:'Latte',sunset0:'17:20',sunset1:'18:10',sunset2:'18:30'
  }});
  const {w,one,d}=await page(t,db);
  assert.equal(one('.spotify-listen-btn').href,db.site_settings[0].spotify_url);
  assert.equal(one('.wh-tile-name').textContent,'Latte');
  assert.equal(d.querySelectorAll('.wh-tile:not(.cms-hidden)').length,1);
  assert.equal(one('.wh-tile').tagName,'BUTTON');
  w.updateSunsetTimers(new Date('2026-01-31T15:10:00Z'));
  assert.equal(one('.sunset-time').textContent,'17:20');
  assert.equal(one('.sunset-timer').textContent,'00:10:00');
  w.updateSunsetTimers(new Date('2026-01-31T16:00:00Z'));
  assert.equal(one('.sunset-time').textContent,'18:10');
  assert.equal(one('.sunset-timer').textContent,'24:10:00');
  assert.ok(one('.sunset-day:not([hidden]) [data-copy="discover/sunset_tomorrow"]'));
  w.updateSunsetTimers(new Date('2026-03-28T17:00:00Z'));
  assert.equal(one('.sunset-timer').textContent,'22:30:00');
  one('.wh-tile').click();
  assert.ok(one('#cafe.active'));
});

test('cocktail finder supports one answer per question, results, restart and close',async t=>{
  const db=fixture();
  db.site_settings[0].show_cocktail_quiz=true;
  const {w,d,one}=await page(t,db);
  w.changeLanguage('en');
  w.openQuizModal();
  assert.ok(one('#quiz-modal.active'));
  for(let i=1;i<=3;i++) {
    assert.equal(d.querySelectorAll('#quiz-progress .complete').length,i);
    const buttons=d.querySelectorAll('#quiz-modal button.quiz-option');
    buttons[0].click();
    assert.ok(buttons[1].disabled);
    await new Promise(resolve=>setTimeout(resolve,240));
  }
  assert.ok(one('#quiz-progress').hidden);
  await new Promise(resolve=>setTimeout(resolve,900));
  assert.ok(one('.cocktail-match h4 strong'));
  assert.ok(one('.quiz-restart'));
  w.openQuizModal();
  assert.equal(d.querySelectorAll('#quiz-progress .complete').length,1);
  one('#quiz-modal .quiz-option').click();
  w.closeQuizModal();
  await new Promise(resolve=>setTimeout(resolve,250));
  assert.equal(one('#quiz-modal.active'),null);
  assert.equal(d.querySelectorAll('#quiz-progress .complete').length,1);
});

test('review opens the Saloon Google form by default and respects the admin override',async t=>{
  const db=fixture();
  const {w,one}=await page(t,db);
  const link=one('[data-block=reviews] a');
  assert.equal(link.href,'https://search.google.com/local/writereview?placeid=ChIJy5S_vIv7vRQRO72JRXL5PGk');
  assert.equal(link.target,'_blank');
  db.site_texts.push({key:'menu_presentation_v1',section:'appearance',translations:{review:'https://example.test/guest-review'}});
  w.dispatchEvent(new w.Event('online')); await tick();
  assert.equal(link.href,'https://example.test/guest-review');
  db.site_texts[0].translations.reviews=false;
  w.dispatchEvent(new w.Event('online')); await tick();
  assert.ok(link.closest('.cms-hidden'));
});

test('Discover cards keep editable artwork, translated prices and keyboard navigation',async t=>{
  const db=fixture();
  Object.assign(db.discover_combos[0],{price:14.5,original_price:17.5,badge:{en:'For two'},accent_style:'dark'});
  db.discover_combos.push({id:'extra',card_type:'promo',accent_style:'default',is_visible:true,title:{en:'Dessert'},price:5,original_price:5});
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData(false);
  await a.w.editDiscoverCopy('photos');
  const form=a.one('#discoverText');
  form.querySelector('[data-setting=photoImage]').value='https://example.test/print.jpg';
  form.querySelector('[data-lang-prefix=discover_photo_option2][data-lang=el]').value='Δύο φωτογραφίες';
  await form.onsubmit({target:form,preventDefault(){}});
  db.live=structuredClone(db.draft);
  const {w,d,one}=await page(t,db);
  w.changeLanguage('el');
  assert.equal(one('.instant-print img').getAttribute('src'),'https://example.test/print.jpg');
  assert.match(one('.print-prices').textContent,/Δύο φωτογραφίες/);
  assert.ok(one('button.espresso-story img[alt=Vescovi]'));
  assert.ok(one('.hookah-story a').href.includes('hookah_hermanos'));
  assert.equal(one('.cms-style-dark .cms-combo-price').textContent,'€14.50');
  assert.equal(one('.cms-combo-saving').textContent,'−€3.00');
  assert.equal(d.querySelectorAll('.cms-combo-card del').length,1);
  assert.equal(d.querySelectorAll('.cms-combo-card[role=link]').length,1);
  one('.cms-combo-card').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'}));
  assert.ok(one('#cafe.active'));
});

test('navigation, link routing, search, last complete snapshot and removals',async t=>{
  const db=fixture();
  const {w,d,one}=await page(t,db);
  assert.equal(w.localStorage.saloon_mode,'drinks');
  assert.equal(one('.menu-signature').textContent.trim().replace(/\s+/g,' '),'Food Menu by The Saloon Family');
  w.changeLanguage('el');
  assert.equal(one('.menu-signature').lang,'en');
  assert.equal(one('.menu-signature').textContent.trim().replace(/\s+/g,' '),'Food Menu by The Saloon Family');
  w.changeLanguage('en');
  assert.equal(d.querySelectorAll('#cafe .food-jump-pill').length,2);
  one('.cms-combo-card').click();
  assert.ok(one('#cafe.active'));
  assert.ok(one('#coffee'));
  assert.deepEqual(Array.from(w.menuTabs('food'),w.tabId),['s0','breakfast','lunch']);
  one('#searchInput').value='Hidden';
  w.handleSearch();
  assert.ok(!one('#search-results-container .item'));
  one('#searchInput').value='Latte';
  w.handleSearch();
  assert.ok(one('#search-results-container .item'));
  db.failure='menu_items';
  db.menu_items=[];
  w.dispatchEvent(new w.Event('online'));
  await tick();
  assert.ok(one('#coffee'));
  db.failure=null;
  db.site_settings[0].show_drinks_section=false;
  db.menu_categories=[];
  w.dispatchEvent(new w.Event('online'));
  await tick();
  assert.equal(w.localStorage.saloon_mode,'food');
  assert.equal(one('#cafe'),null);
  w.clearSearch();
  assert.ok(one('#food-sections #s0.active'));
});

test('create a tab, section and product, then publish banner and quiz links',async t=>{
  const db=fixture();
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData(false);
  async function submit(selector) {
    const form=a.one(selector);
    await form.onsubmit({target:form,preventDefault(){}});
  }
  a.w.openCategoryModal();
  a.one('#catMode').value='food';
  a.one('[data-lang-prefix="cat_name"][data-lang="en"]').value='Bakery';
  await submit('#catForm');
  a.w.openSubcategoryModal();
  a.one('[data-lang-prefix="subcat_name"][data-lang="en"]').value='Pastries';
  await submit('#subcatForm');
  a.w.selectCategory(db.draft.categories.at(-1).id,db.draft.subcategories.at(-1).id);
  a.w.openItemModal();
  a.one('[data-lang-prefix="item_name"][data-lang="en"]').value='Croissant';
  a.one('#itemPrice').value='3.55';
  a.one('#customBadges').value='Local';
  await submit('#itemForm');
  const item=db.draft.items.at(-1);
  assert.equal(item.category_id,db.draft.categories.at(-1).id);
  assert.equal(item.subcategory_id,db.draft.subcategories.at(-1).id);
  await a.w.editDiscoverCopy('pairing');
  const result=a.one('[data-setting="pairing_result_1"]');
  a.w.populateRecommendations(result);
  result.value=item.id;
  assert.ok(result.closest('#discoverText'));
  await submit('#discoverText');
  a.w.addBanner({en:'Fresh daily',es:'Fresco'});
  await submit('#presentationForm');
  a.w.reviewPublication();
  await a.one('#publishForm').onsubmit({preventDefault(){}});
  const {w,one}=await page(t,db);
  assert.equal(one('[data-extra-slide] span').textContent,'Fresh daily');
  w.changeLanguage('es');
  assert.equal(one('[data-extra-slide] span').textContent,'Fresco');
  assert.equal(w.visitMenu(db.draft.subcategories.at(-1).slug),true);
  assert.match(one('#food-sections .sec.active').textContent,/Croissant/);
  assert.match(one('#food-sections .sec.active').textContent,/Local/);
  w.showWinterQuizResult();
  assert.match(one('#winter-quiz-step-container').textContent,/Croissant/);
  a.w.openLanguageModal('es');
  assert.equal(a.one('#langCode').value,'es');
});

test('mobile preview sends drafts only to the same-origin frame without saving', async t=>{
  const db=fixture();
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData(false);
  const old=JSON.stringify(db);
  const el=a.one('[data-text-key="welcome_title"][data-lang="en"]');
  el.value='Unpublished welcome';
  el.dispatchEvent(new a.w.Event('input',{bubbles:true}));
  a.one('[data-setting="accent"]').value='#123456';
  const dialog=a.one('#previewModal');
  dialog.showModal=()=>{};
  a.w.previewMenu();
  const frame=a.one('#previewModal iframe');
  let message;
  frame.contentWindow.postMessage=(m,origin)=>{assert.equal(origin,a.w.location.origin);message=m;};
  frame.onload();
  assert.equal(message.type,'preview-menu');
  assert.equal(message.data.texts.find(r=>r.key==='welcome_title').translations.en,el.value);
  assert.equal(message.data.texts.find(r=>r.key==='menu_presentation_v1').translations.accent,'#123456');
  assert.equal(JSON.stringify(db),old);
});

test('nested categories, drop placement and grouped prices survive reloads',async t=>{
  const db=fixture();
  db.menu_items.splice(1,0,{id:'Cake',name:{en:'Cake'},price:3,category_id:'lunch',is_visible:true});
  const {w,d,one}=await page(t,db,'admin.html');
  await w.loadAllData(false);
  w.selectCategory('cafe');
  const list=()=>Array.from(d.querySelectorAll('#itemsList [data-kind="item"]'),el=>el.dataset.id);
  assert.deepEqual(list(),['Hidden','Tea','Latte']);
  assert.ok(one('#itemsList [data-id="empty"] .drop-pad'));
  const box=one('[data-id="cafe"]');
  assert.equal(box.querySelectorAll('[data-kind="sub"]').length,3);
  assert.equal(one('[data-tab="prices"]'),null);
  await w.moveRow('cat','lunch','cat','breakfast',false);
  assert.equal(one('.tree-box').dataset.id,'lunch');
  await w.moveRow('sub','coffee','sub','tea',false);
  assert.deepEqual(list(),['Hidden','Latte','Tea']);
  await w.moveRow('sub','coffee','cat','breakfast');
  assert.equal(db.draft.items.find(i=>i.id==='Latte').category_id,'breakfast');
  assert.ok(one('[data-id="breakfast"] [data-id="coffee"]'));
  await w.moveRow('item','Cake','sub','coffee');
  assert.equal(db.draft.items.find(i=>i.id==='Cake').subcategory_id,'coffee');
  await w.moveRow('item','Cake','item','Latte',false);
  assert.deepEqual(list(),['Cake','Latte']);
  w.chooseProduct('Cake',true);
  w.chooseProduct('Latte',true);
  await w.moveRow('item','Cake','sub','empty');
  assert.equal(db.draft.items.filter(i=>i.subcategory_id==='empty').length,2);
  assert.equal(db.live.items.filter(i=>i.subcategory_id==='empty').length,0);
});
test('defaults come from the deployed template and preview preserves exact CSS dimensions',async t=>{
  const db=fixture();
  const {w,one}=await page(t,db,'admin.html');
  await w.loadAllData(false);
  const control=k=>one('[data-setting="'+k+'"]');
  assert.equal(control('accent').value,'#a63d1d');
  assert.equal(control('night_accent').value,'#ffab78');
  await w.editDiscoverCopy('sunset');
  assert.equal(control('sunset0').value,'17:25');
  w.closeModal();
  assert.equal(control('seconds').value,'4');
  assert.equal(control('music').value,'https://example.test/music.mp3');
  assert.match(control('website').value,/saloonbeachbar/);
  await w.editDiscoverCopy('spotify');
  assert.match(one('#discoverPlaylist').value,/spotify/);
  w.closeModal();
  assert.match(one('#set_ig').value,/instagram/);
  assert.equal(w.collectPresentation().accent,'');
  assert.equal(w.collectPresentation().music,'');
  control('accent').value='#111111';
  w.resetField(control('accent').closest('.default-field').querySelector('button'));
  assert.equal(control('accent').value,'#a63d1d');
  w.innerWidth=320;
  w.innerHeight=650;
  w.sizePreview();
  const frame=one('#deviceStage iframe');
  assert.equal(frame.style.width,'390px');
  assert.equal(frame.style.height,'844px');
  assert.ok(parseFloat(one('#deviceStage').style.width)<320);
  one('#deviceSize').value='412x915';
  one('#rotateDevice').click();
  assert.equal(frame.style.width,'915px');
  assert.equal(frame.style.height,'412px');
});

test('drag handle cancels without writing and a touch drop saves',async t=>{
  const db=fixture();
  const {w,d,one}=await page(t,db,'admin.html');
  await w.loadAllData(false);
  const handle=one('[data-id="lunch"] .grip');
  const target=one('[data-id="breakfast"] .cat-info');
  handle.setPointerCapture=()=>{};
  w.cancelAnimationFrame=()=>{};
  w.requestAnimationFrame=()=>0;
  d.elementFromPoint=()=>target;
  const begin=()=>{
    const event=new w.MouseEvent('pointerdown',{bubbles:true,clientX:140,clientY:280});
    Object.defineProperties(event,{isPrimary:{value:true},pointerId:{value:1},pointerType:{value:'touch'}});
    handle.dispatchEvent(event);
    handle.onpointermove({clientX:135,clientY:130});
    assert.ok(one('.drag-label'));
  };
  target.closest('.tree-box').getBoundingClientRect=()=>({top:120,height:100});
  begin();
  handle.onpointercancel({type:'pointercancel'});
  assert.equal(one('.drag-label'),null);
  assert.equal(db.menu_categories[1].sort_order,undefined);
  begin();
  handle.onpointerup({type:'pointerup'});
  await tick();
  assert.equal(one('.tree-box').dataset.id,'lunch');
  assert.equal(one('.drag-label'),null);
});

test('pairings publish with products, respect stock and respond to filters',async t=>{
  const db=fixture();
  db.menu_items[1].diets=['vegan'];
  db.menu_subcategories.forEach(s=>s.category_id='breakfast');
  db.menu_items[0].category_id=db.menu_items[1].category_id='breakfast';
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData();
  a.one('#sourceItem').value='Tea';
  a.one('#pairedItem').value='Latte';
  a.one('[data-lang-prefix="new_reason"][data-lang="en"]').value='The first note';
  await a.w.pairingChange();
  a.w.editPairingNote(0);
  a.one('[data-lang-prefix="edit_reason"][data-lang="en"]').value='Balances the sweetness';
  await a.one('#reasonForm').onsubmit({preventDefault(){}});
  assert.equal(db.live.pairings,undefined);
  a.w.reviewPublication();
  await a.one('#publishForm').onsubmit({preventDefault(){}});
  const guest=await page(t,db);
  assert.ok(guest.one('[data-product="Tea"] [data-pair="Latte"]'));
  const sheet=guest.one('#pairingSheet');
  sheet.showModal=()=>sheet.open=true;
  sheet.close=()=>sheet.open=false;
  const previous=guest.w.localStorage.saloon_category;
  guest.one('[data-pair="Latte"]').click();
  assert.ok(sheet.open);
  assert.equal(guest.one('#pairingName').textContent,'Latte');
  assert.match(guest.one('.sheet-reason').textContent,/Balances the sweetness/);
  assert.match(guest.one('.sheet-prices').textContent,/Large.*4\.00/);
  guest.one('.sheet-close').click();
  assert.ok(!sheet.open);
  assert.equal(guest.w.localStorage.saloon_category,previous);
  guest.one('[data-mode=food]').click();
  guest.one('#dietFilters summary').click();
  guest.one('#dietFilters button').click();
  assert.ok(guest.one('[data-product="Tea"]'));
  assert.equal(guest.one('[data-product="Latte"]'),null);
  guest.one('#dietFilters button').click();
  db.live.items[0].is_sold_out=true;
  guest.w.dispatchEvent(new guest.w.Event('online'));
  await tick();
  assert.equal(guest.one('[data-pair="Latte"]'),null);
  const overnight={from:'20:00',until:'02:00'};
  const {serving}=guest.w.testGuest;
  assert.ok(serving(overnight,'20:00') && serving(overnight,'01:59'));
  assert.ok(!serving(overnight,'02:00') && !serving(overnight,'16:00'));
});

test('colleague signs in directly to live stock and sends only the availability flag',async t=>{
  const db=fixture();
  db.role='colleague';
  const a=await page(t,db,'admin.html');
  await a.w.startStudio();
  assert.ok(a.one('#adminApp.stock-only'));
  assert.ok(!a.one('#stockPanel').hidden);
  assert.equal(db.draft,undefined);
  a.one('[data-stock="Tea"]').click();
  await tick();
  assert.deepEqual(Object.keys(db.stock).sort(),['menu_id','product_id','sold']);
  assert.equal(db.stock.sold,true);
  assert.equal(db.stock.product_id,'Tea');
  assert.match(a.one('[data-stock="Tea"]').textContent,/Make available/);
});
test('a first visit without data holds back old prices and recovers on reconnect',async t=>{
  const db=fixture();
  db.failure=true;
  const a=await page(t,db);
  assert.ok(a.one('body.menu-loading'));
  assert.ok(!a.one('#menuLoading button').hidden);
  db.failure=false;
  a.w.dispatchEvent(new a.w.Event('online'));
  await tick();
  assert.equal(a.one('body.menu-loading'),null);
});

test('Discover events go through draft review and respect announced, overnight and end times',async t=>{
  const db=fixture();
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData();
  a.w.openEvent();
  a.one('[data-lang-prefix="event_title"][data-lang="en"]').value='Mexican night';
  a.one('[data-lang-prefix="event_title"][data-lang="el"]').value='Μεξικάνικη βραδιά';
  a.one('#eventType').value='dining';
  a.one('#event-start').value='2090-06-05T20:00';
  a.one('#event-end').value='2090-06-06T01:00';
  await a.one('#eventForm').onsubmit({preventDefault(){}});
  assert.equal(db.live.events,undefined);
  assert.equal(db.draft.events.length,1);
  a.w.reviewPublication();
  assert.match(a.one('#publishForm').textContent,/Events/);
  await a.one('#publishForm').onsubmit({preventDefault(){}});
  const guest=await page(t,db);
  const event=db.live.events[0];
  const {eventState,localMinute}=guest.w.testContent;
  assert.equal(eventState({...event,showFrom:'2090-06-03T19:00'},'2090-06-02T18:00'),'Scheduled');
  assert.equal(eventState(event,'2090-06-06T00:30'),'In progress');
  assert.equal(eventState(event,'2090-06-06T01:00'),'Ended');
  assert.equal(eventState({...event,end:''},'2090-06-06T00:00'),'Ended');
  assert.equal(localMinute(new Date('2026-07-01T22:00Z')),'2026-07-02T01:00');
  guest.w.changeLanguage('el');
  assert.match(guest.one('#discoverEvents').textContent,/Μεξικάνικη βραδιά/);
  guest.w.changeLanguage('en');
  assert.match(guest.one('#discoverEvents').textContent,/Mexican night/);
  assert.equal(guest.one('.event-hours').textContent,'20:00 – 01:00');
  assert.equal(guest.one('.event-date b').textContent,'05');
  assert.equal(guest.one('.event-date span').textContent,'Jun');
  assert.equal(guest.one('[data-copy="footer/footer_tagline"]'),null);
  event.is_visible=false;
  guest.w.dispatchEvent(new guest.w.Event('online'));
  await tick();
  assert.ok(guest.one('#discoverEvents').hidden);
});
test('signature art, prices, coffee story and search survive a menu refresh',async t=>{
  const db=fixture();
  db.menu_categories.find(c=>c.id==='cafe').slug='d5';
  db.menu_subcategories.find(s=>s.id==='tea').layout='signature';
  Object.assign(db.menu_items[1],{icon_url:'light_it_up.png',taste:{en:'Citrus'}});
  const {one,w,d}=await page(t,db);
  assert.ok(one('#d5 [data-coffee-copy] img[alt="Vescovi"]'));
  assert.ok(one('#s0 img[alt="Vescovi"]'));
  assert.equal(one('.signature-list .sig-icon').getAttribute('src'),'light_it_up.png');
  one('.sig-heading .save-product').click();
  assert.equal(one('.sig-heading .save-product').getAttribute('aria-pressed'),'true');
  assert.match(one('.signature-list .taste-tag').textContent,/Citrus/);
  assert.match(one('.signature-list .item-price').textContent,/2\.00/);
  one('#searchInput').value='Citrus';
  w.handleSearch();
  assert.ok(one('#search-results-container .sig-card'));
  w.clearSearch();
  w.changeLanguage('el');
  assert.equal(d.querySelectorAll('#d5 [data-block="coffee"]').length,1);
  db.menu_items[1].price=7;
  db.menu_items[1].image_url='drink.png';
  w.dispatchEvent(new w.Event('online'));
  await tick();
  assert.equal(d.querySelectorAll('.signature-list img').length,1);
  assert.equal(one('.signature-list img').getAttribute('src'),'drink.png');
  assert.match(one('.signature-list .item-price').textContent,/7\.00/);
});

test('Athens night pricing ends precisely, caps overlapping discounts and preserves stored prices',async t=>{
  const {w}=await page(t,fixture());
  const {active,schedule,priceFor}=w.service;
  const night={kind:'happy',enabled:true,days:[5],start:'2026-12-18',end:'2026-12-18',from:'21:00',until:'02:00',percent:15,products:['a']};
  assert.ok(!active(night,'2026-12-18T20:59'));
  assert.ok(active(night,'2026-12-18T21:00'));
  assert.ok(active(night,'2026-12-19T01:59'));
  assert.ok(!active(night,'2026-12-19T02:00'));
  assert.ok(!active(night,'2026-12-26T01:59'));
  assert.ok(!active({...night,days:[6]},'2026-12-19T00:01'));
  const rules={offers:[night,{...night,percent:25}]};
  const {discounts}=schedule(rules,'2026-12-18T22:00');
  const wine={id:'a',price:6,variants:[{price:6},{price:24.50}]};
  const deal=priceFor(wine,discounts);
  assert.equal(deal.variants[0].price,4.50);
  assert.equal(deal.variants[1].price,18.38);
  assert.equal(deal.variants[1].regularPrice,24.50);
  assert.equal(wine.variants[1].price,24.50);
  assert.equal(priceFor({...wine,is_sold_out:true},discounts).price,6);
  assert.equal(schedule({...rules,settings:{happy:false}},'2026-12-18T22:00').discounts.size,0);
});
test('owner schedules a special and discount, guest sees two distinct sections, one photo and live wine prices',async t=>{
  const db=fixture();
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData();
  const submit=selector=>{const target=a.one(selector);return target.onsubmit({target,preventDefault(){}});};
  a.w.openItemModal('Latte');
  a.one('#profileType').value='wine';
  a.one('[data-lang-prefix="wine_origin"][data-lang="en"]').value='Kos';
  a.one('[data-lang-prefix="wine_grape"][data-lang="en"]').value='Assyrtiko';
  a.one('[data-lang-prefix="wine_food"][data-lang="en"]').value='Fresh fish';
  a.one('#itemImg').value='first.png';
  assert.equal(a.one('#galleryUrls'),null);
  await submit('#itemForm');
  for(const kind of ['special','happy']) {
    a.w.openSchedule(kind);
    a.one('#offerForm input[value="Latte"]').checked=true;
    if(kind==='happy'){
      const late=a.w.testContent.localMinute().slice(11)==='23:59';
      a.one('#offer-from').value=late?'23:00':'00:00';
      a.one('#offer-until').value=late?'02:00':'23:59';
    }
    await submit('#offerForm');
  }
  assert.equal(db.live.offers,undefined);
  assert.equal(db.draft.offers.length,2);
  a.w.reviewPublication();
  await submit('#publishForm');
  const g=await page(t,db);
  const {one,w}=g;
  assert.match(one('.wine-card').textContent,/Assyrtiko/);
  assert.match(one('.wine-card').textContent,/Fresh fish/);
  assert.match(one('.special-card').textContent,/3\.20/);
  assert.equal(one('.wine-card del').textContent,'4.00');
  const dialog=one('#pairingSheet');
  dialog.showModal=()=>dialog.open=true;
  dialog.close=()=>dialog.open=false;
  assert.match(one('#happyHour').textContent,/3\.20/);
  assert.ok(one('#todaySpecials').hidden);
  assert.equal(one('#todaySpecials [data-detail="Latte"]'),null);
  one('#happyHour .special-card').click();
  assert.ok(dialog.open);
  assert.equal(dialog.querySelectorAll('img').length,1);
  assert.match(one('.sheet-label').textContent,/Happy Hour/);
  assert.match(one('.sheet-prices').textContent,/3\.20/);
  one('.sheet-close').click();
  db.live.items.find(i=>i.id==='Latte').is_sold_out=true;
  w.dispatchEvent(new w.Event('online')); await tick();
  assert.ok(one('#todaySpecials').hidden);
  assert.ok(one('#happyHour').hidden);
  assert.equal(one('.wine-card del'),null);
});
test('spirit jump expands a collection and cocktail rating labels are accessible',async t=>{
  const db=fixture();
  db.menu_subcategories[0].layout='spirits';
  db.menu_subcategories[0].introduction={en:'Our selections'};
  db.menu_items[0].profile={type:'cocktail',ratings:{sweetness:3,sourness:0,strength:4}};
  const {w,one,d}=await page(t,db);
  assert.ok(!one('.spirit-library').open);
  assert.match(one('.spirit-library summary').textContent,/Our selections/);
  w.jumpToSectionPill('tea');
  assert.ok(one('.spirit-library').open);
  assert.equal(d.querySelectorAll('.rating').length,2);
  assert.equal(one('.rating').getAttribute('aria-label'),'3/5');
  db.site_settings[0].spirits=false;
  db.site_settings[0].cocktail=false;
  w.dispatchEvent(new w.Event('online')); await tick();
  assert.equal(one('.rating'),null);
  assert.equal(one('.spirit-library'),null);
});

test('Discover saves heading, order, visibility and a date-only Upcoming event', async t=>{
  const db=fixture();
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData();
  const submit=selector=>{const target=a.one(selector);return target.onsubmit({target,preventDefault(){}});};
  await a.w.changeDiscover('events',-1);
  await a.w.changeDiscover('highlights',0,false);
  await a.w.changeDiscover('combos',0,false);
  a.w.editDiscoverCopy('header');
  a.one('[data-lang-prefix="discover_discover_title"][data-lang=en]').value='What’s on';
  await submit('#discoverText');
  a.w.openEvent();
  a.one('#eventAllDay').checked=true;
  a.one('#eventAllDay').onchange();
  assert.equal(a.one('#event-start').type,'date');
  assert.ok(a.one('#event-end').disabled);
  a.one('#event-start').value='2090-06-05';
  a.one('[data-lang-prefix=event_title][data-lang=en]').value='Board games night';
  await submit('#eventForm');
  assert.equal(db.live.events,undefined);
  a.w.reviewPublication();
  await submit('#publishForm');
  const g=await page(t,db);
  const event=db.live.events[0];
  assert.equal(g.w.testContent.eventState(event,'2090-06-05T23:59'),'In progress');
  assert.equal(g.w.testContent.eventState(event,'2090-06-06T00:00'),'Ended');
  assert.match(g.one('#s0 .sec-title').textContent,/What’s on/);
  assert.ok(g.one('#cms-discover-combos').hidden);
  assert.ok(g.one('#s0 [data-block=highlights]').classList.contains('cms-hidden'));
  assert.equal(g.one('#discoverEvents').nextElementSibling.id,'todaySpecials');
  assert.match(g.one('#discoverEvents').textContent,/Upcoming/);
  assert.match(g.one('#discoverEvents').textContent,/Board games/);
  assert.doesNotMatch(g.one('#discoverEvents').textContent,/\d\d:\d\d|Invalid Date/);
});
test('category discounts follow new items and fixed prices respect sizes, floors and overlaps',async t=>{
  const db=fixture();
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData();
  a.w.openSchedule('happy');
  const form=a.one('#offerForm');
  a.one('[name=categories][value=cafe]').checked=true;
  a.one('#offer-mode').value='fixed';
  form.oninput({target:a.one('#offer-mode')});
  assert.equal(a.one('#offer-size').value,'first');
  a.one('#offer-amount').value='2.95';
  await form.onsubmit({target:form,preventDefault(){}});
  const fixed=db.draft.offers[0];
  assert.equal(fixed.amount,2.95);
  assert.deepEqual([...fixed.categories],['cafe']);
  const latte=db.draft.items[0];
  latte.variants.push({label:{en:'Bottle'},price:20});
  const future={id:'New',category_id:'cafe',subcategory_id:'coffee',price:6};
  db.draft.items.push(future);
  const {schedule,priceFor}=a.w.service;
  const prices=i=>priceFor(i,schedule(db.draft,'2026-12-18T18:00').discounts);
  assert.equal(prices(future).price,2.95);
  assert.equal(prices(latte).variants[1].price,20);
  assert.equal(prices(db.draft.items[1]).price,2);
  db.draft.offers.push({...fixed,mode:'percent',percent:30,categories:[],subcategories:['coffee'],size:'all'});
  assert.equal(prices(latte).variants[0].price,2.8);
  assert.equal(prices(latte).variants[1].price,14);
  db.draft.offers.push({...fixed,mode:'off',amount:7,size:'label:Bottle'});
  assert.equal(prices(latte).variants[1].price,13);
  assert.equal(prices(future).price,2.95);
  future.category_id='other';
  future.subcategory_id=null;
  assert.equal(prices(future).price,6);
});

test('Discover lists one linked card per discounted group, suppresses overlapping specials and restores them on expiry',async t=>{
  const db=fixture();
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData();
  const now=a.w.testContent.localMinute();
  const late=now.endsWith('23:59');
  const offer={id:'group',kind:'happy',enabled:true,days:[0,1,2,3,4,5,6],from:late?'23:00':'00:00',
    until:late?'03:00':'23:59',categories:['cafe'],percent:10,products:[]};
  db.live.offers=[offer,{kind:'special',id:'special',enabled:true,products:['Latte','Tea'],date:now.slice(0,10)}];
  const {w,d,one}=await page(t,db);
  const refresh=async()=>{w.dispatchEvent(new w.Event('online')); await tick();};
  assert.ok(one('#todaySpecials').hidden);
  assert.equal(d.querySelectorAll('#happyHour button').length,1);
  assert.match(one('#happyHour').textContent,/cafe/);
  assert.match(one('#happyHour').textContent,/−10%/);
  assert.equal(one('#happyHour .deal-hours').textContent,offer.from+' – '+offer.until);
  assert.equal(one('#happyHour [data-detail]'),null);
  one('#happyHour .group-deal').click();
  assert.ok(one('#cafe').classList.contains('active'));
  Object.assign(offer,{categories:[],subcategories:['coffee'],mode:'off',amount:2});
  await refresh();
  assert.equal(one('#happyHour button').dataset.dealTarget,'coffee');
  assert.match(one('#happyHour').textContent,/−€2/);
  assert.equal(one('#todaySpecials button').dataset.detail,'Tea');
  assert.equal(d.querySelectorAll('#todaySpecials button').length,1);
  offer.enabled=false;
  await refresh();
  assert.ok(one('#happyHour').hidden);
  assert.equal(d.querySelectorAll('#todaySpecials button').length,2);
  assert.ok(one('.allergy-notice .fa-circle-exclamation'));
  assert.ok(one('.design-credit .credit-link .fa-instagram'));
});

test('Discover touch ordering and in-place editing share draft controls and survive publishing',async t=>{
  const db=fixture();
  const {w,d,one}=await page(t,db,'admin.html');
  await w.loadAllData();
  const grip=one('[data-section=events] .grip');
  grip.setPointerCapture=()=>{};
  w.cancelAnimationFrame=()=>{};
  w.requestAnimationFrame=()=>0;
  // Target the top half of Specials to insert Upcoming before it.
  one('[data-section=specials]').getBoundingClientRect=()=>({top:110,height:50});
  d.elementFromPoint=()=>one('[data-section=specials] strong');
  const event=new w.MouseEvent('pointerdown',{bubbles:true,clientX:140,clientY:280});
  Object.defineProperties(event,{isPrimary:{value:true},pointerId:{value:1}});
  grip.dispatchEvent(event);
  grip.onpointermove({clientX:125,clientY:120});
  grip.onpointerup({type:'pointerup'});
  await tick();
  assert.deepEqual([...db.draft.settings.discoverOrder].slice(0,3),['happy','events','specials']);
  assert.equal(db.live.settings.discoverOrder,undefined);
  w.showDiscoverSection('happy');
  assert.ok(one('#discoverSchedules [data-schedule=happy] button'));
  w.showDiscoverSection('combos');
  assert.match(one('#discoverCombos').textContent,/Tea time/);
  const save=()=>one('#discoverText').onsubmit({preventDefault(){}});
  w.showDiscoverSection('spotify');
  one('#discoverPlaylist').value='https://example.test/playlist';
  await save();
  assert.equal(db.draft.settings.spotify_url,'https://example.test/playlist');
  w.showDiscoverSection('highlights');
  one('#discoverText [data-setting=tile1Product]').value='Latte';
  await save();
  w.showDiscoverSection('coffee');
  assert.ok(one('#discoverText [data-lang-prefix=discover_blend_text]'));
  one('#discoverText [data-setting=coffeeLogo]').value='https://example.test/logo.png';
  await save();
  w.showDiscoverSection('cocktails');
  assert.ok(one('#discoverText [data-lang-prefix=discover_cocktail_question_1]'));
  const select=one('#discoverText select[data-setting]');
  w.populateRecommendations(select);
  select.value='Tea';
  const recommendation=select.dataset.setting;
  await save();
  assert.equal(db.draft.texts.find(t=>t.key==='menu_presentation_v1').translations[recommendation],'Tea');
  w.reviewPublication();
  await one('#publishForm').onsubmit({preventDefault(){}});
  const g=await page(t,db);
  assert.equal(g.one('#s0 [data-block=coffee] img').src,'https://example.test/logo.png');
  assert.equal(g.one('#s0 [data-block=spotify] a').href,'https://example.test/playlist');
  assert.equal(g.one('.wh-tile-name').textContent,'Latte');
  assert.equal(g.one('#happyHour').nextElementSibling.id,'discoverEvents');
});

test('Discover has one section list and keeps site-wide edits in Settings',async t=>{
  const db=fixture();
  const {w,d,one}=await page(t,db,'admin.html');
  await w.startStudio();
  const main=k=>one('[data-tab="'+k+'"]').click();
  main('discover');
  assert.equal(one('#discoverTools,#discoverShared,.discover-links,#quizEditor'),null);
  assert.equal(d.querySelectorAll('#discoverEditor [data-section]').length,Object.keys(w.service.sections).length);
  for(const [key,selector] of Object.entries({
    happy:'[data-schedule=happy]',specials:'[data-schedule=special]',events:'#eventEditor',combos:'#discoverCombos'
  })) {
    const row=one('[data-section="'+key+'"] .section-edit');
    row.click();
    assert.equal(d.querySelectorAll('#tab-discover [data-discover-panel]:not([hidden])').length,1);
    assert.ok(one('#tab-discover [data-discover-panel]:not([hidden]) '+selector));
    one('#discoverBack').click();
    assert.equal(d.activeElement,row);
  }
  assert.equal(one('#tab-settings #feature_happy,#set_spotify,#set_show_quiz,#feature_specials'),null);
  assert.equal(one('#presentationForm [data-setting=coffeeLogo],#presentationForm [data-setting=coffee]'),null);
  await w.changeDiscover('coffee',0,false);
  await w.editDiscoverCopy('coffee');
  one('#discoverText [data-setting=coffeeLogo]').value='https://example.test/discover.png';
  await one('#discoverText').onsubmit({preventDefault(){}});
  await w.editDiscoverCopy('spotify');
  one('#discoverPlaylist').value='https://example.test/music';
  await one('#discoverText').onsubmit({preventDefault(){}});
  main('texts');
  one('#textSection').value='@discover';
  w.renderTexts();
  assert.ok(one('[data-text-key=pairing_why]'));
  assert.ok(one('[data-text-key=cocktail_question_1]'));
  const field='[data-text-key=discover_title][data-lang=en]';
  const edit=(selector,value)=>{
    const el=one(selector);
    el.value=value;
    el.dispatchEvent(new w.Event('input',{bubbles:true}));
  };
  edit(field,'Draft heading');
  main('appearance');
  assert.ok(one('[data-area=settings][aria-current=page]'));
  edit('[data-setting=accent]','#ad542d');
  main('settings');
  edit('#set_phone','1234');
  main('discover');
  main('texts');
  assert.equal(one('#textSection').value,'@discover');
  assert.equal(one(field).value,'Draft heading');
  assert.ok(await w.testEditor.save());
  assert.equal(db.draft.settings.spotify_url,'https://example.test/music');
  assert.equal(db.draft.settings.phone,'1234');
  const saved=db.draft.texts.find(t=>t.key==='menu_presentation_v1').translations;
  assert.equal(saved.coffeeLogo,'https://example.test/discover.png');
  assert.equal(saved.coffee,false);
  assert.equal(saved.accent,'#ad542d');
  assert.equal(db.live.texts.length,0);
  assert.equal(d.querySelectorAll('#presentationForm').length,1);
  const dialog=one('#previewModal');
  dialog.showModal=()=>{};
  main('discover');
  w.previewMenu();
  const frame=dialog.querySelector('iframe');
  let config;
  frame.contentWindow.postMessage=m=>{config=m.data.texts.find(t=>t.key==='menu_presentation_v1').translations;};
  frame.onload();
  assert.equal(config.welcome,false);
  assert.equal(config.tour,false);
  assert.equal(config.splash,false);
  assert.equal(db.draft.texts.find(t=>t.key==='menu_presentation_v1').translations.welcome,true);
});

test('five menu studio areas, search shortcuts and three product panels keep edits in the draft',async t=>{
  const db=fixture();
  const {w,d,one}=await page(t,db,'admin.html');
  await w.loadAllData();
  assert.deepEqual([...d.querySelectorAll('.tabs-bar [data-area]')].map(b=>b.dataset.area),['dashboard','menu','discover','settings','seasons']);
  assert.match(one('#tab-dashboard.active').textContent,/Winter/);
  const search=query=>{
    const input=one('#studioFind');
    input.value=query;
    input.dispatchEvent(new w.Event('input'));
    assert.ok(one('#studioResults button'),query);
    input.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  };
  one('[data-area=menu]').click();
  assert.ok(one('#tab-menu.active'));
  assert.equal(one('[data-tab=stock]').hidden,false);
  assert.equal(one('[data-tab=languages]').hidden,true);
  one('#manageCategories').click();
  assert.equal(one('#manageCategories').getAttribute('aria-expanded'),'true');
  search('Pairings');
  assert.ok(one('#tab-pairings.active #pairingForm'));
  assert.ok(one('[data-area=menu][aria-current=page]'));
  search('Coffee logo');
  assert.ok(one('#discoverText [data-setting=coffeeLogo]'));
  w.closeModal();
  search('Upcoming');
  assert.ok(one('#tab-discover.active [data-discover-panel=events]:not([hidden])'));
  search('Wi-Fi Name');
  assert.ok(one('#tab-settings.active'));
  assert.equal(d.activeElement.id,'set_wifi_name');
  search('music');
  assert.ok(one('#tab-appearance.active'));
  assert.equal(d.activeElement.closest('details').open,true);
  search('Latte');
  const panels=[...d.querySelectorAll('#itemForm [data-product-panel]')];
  assert.equal(panels.length,3);
  assert.ok(panels[0].querySelector('#itemImg'));
  assert.ok(panels[1].querySelector('#variantsBuilderList'));
  assert.ok(panels[1].querySelector('#allergens'));
  assert.ok(panels[2].querySelector('#availableFrom'));
  w.productPanel(1);
  one('#allergens').value='Milk';
  w.productPanel(2);
  one('#availableFrom').value='08:00';
  one('#availableUntil').value='18:00';
  await one('#itemForm').onsubmit({preventDefault(){}});
  const latte=db.draft.items.find(item=>item.id==='Latte');
  assert.deepEqual([...latte.allergens],['Milk']);
  assert.equal(latte.from,'08:00');
  assert.equal(latte.variants[0].price,4);
  assert.equal(db.live.items[0].from,undefined);
  assert.ok(one('#studioBar [onclick="previewMenu()"]'));
  one('[data-area=seasons]').click();
  one('[data-tab=history]').click();
  assert.ok(one('[data-area=seasons][aria-current=page]'));
});

test('compact menu remembers density, expands details and keeps both draught prices and allergen information',async t=>{
  const db=fixture();
  const item=db.menu_items[0];
  Object.assign(item,{name:{en:'Mythos Draught'},price:300,allergens:['Barley'],is_sold_out:true,
    description:{en:'Small (300ml)',el:'Περιγραφή'},
    variants:[1,2,3].map(n=>({price:300,label:{
      en:n===1?'Regular / Option 1':'Large / Option '+n,
      el:n===1?'Κανονικό / 1η επιλογή':'Μεγάλο / Επιλογή '+n
    }}))});
  const {w,d,one}=await page(t,db);
  const card=one('[data-product=Latte]');
  assert.ok(card.querySelector('[data-count="2"]'));
  assert.deepEqual([...card.querySelectorAll('.cms-var-pill strong')].map(e=>e.textContent),['4.50','5.50']);
  assert.match(card.textContent,/500 ml/);
  w.toggleDensity();
  assert.equal(w.localStorage.saloon_density,'compact');
  assert.ok(d.body.classList.contains('compact-menu'));
  assert.ok(card.querySelector('.cms-badge-soldout'));
  assert.match(card.querySelector('.allergen-line').textContent,/Barley/);
  assert.match(card.querySelector('.item-desc').textContent,/Περιγραφή/);
  card.querySelector('.density-expand').click();
  assert.ok(card.classList.contains('expanded-product'));
  w.changeLanguage('el');
  assert.equal(one('#densityToggle span').textContent,'Αναλυτικά');
  w.toggleDensity();
  assert.equal(w.localStorage.saloon_density,'standard');
  const custom=structuredClone(item);
  custom.variants[0].price=7;
  w.testContent.normalizeVariants(custom);
  assert.equal(custom.variants[0].price,7);
});
test('a guest can open a menu directly or opt into the guide',async t=>{
  const {w,one}=await page(t,fixture());
  w.startTourFlow('drinks');
  assert.equal(w.localStorage.saloon_category,'cafe');
  await new Promise(resolve=>setTimeout(resolve,340));
  assert.notEqual(one('#tour-overlay').style.display,'block');
  one('[data-mode=food]').click();
  one('[data-mode=discover]').click();
  w.document.body.dataset.lang='en';
  w.startTourFlow('offers',true);
  await new Promise(resolve=>setTimeout(resolve,340));
  assert.equal(one('#tour-overlay').style.display,'block');
  assert.match(one('#tour-tooltip-text').textContent,/Discover.*Food.*Drinks/);
  w.nextTourStep();
  assert.equal(w.localStorage.saloon_mode,'drinks');
  assert.ok(one('#nav-drinks.tour-highlight:not(.hidden)'));
  assert.ok(!w.document.body.classList.contains('view-discover'));
  assert.match(one('#tour-tooltip-text').textContent,/Swipe/);
  w.endTour();
});

test('Saloon Sunset preserves custom colors until chosen and resets only color controls',async t=>{
  const db=fixture();
  db.site_texts.push({key:'menu_presentation_v1',section:'appearance',translations:{
    separatePalettes:true,accent:'#123456',night_accent:'#defabc',sound:false
  }});
  const {w,one}=await page(t,db,'admin.html');
  await w.loadAllData();
  const field=key=>one('#presentationForm [data-setting="'+key+'"]');
  assert.equal(field('accent').value,'#123456');
  assert.equal(field('night_accent').value,'#defabc');
  field('website').value='https://example.test/keep';
  w.useSaloonPalette();
  const config=w.collectPresentation();
  assert.equal(config.accent,'');
  assert.equal(config.night_accent,'');
  assert.equal(config.website,'https://example.test/keep');
  assert.equal(config.sound,false);
  assert.equal(db.live.texts[0].translations.accent,'#123456');
  assert.equal(db.draft.texts[0].translations.accent,'#123456');

  // WCAG relative luminance and contrast for the guest page and card backgrounds.
  function luminance(key) {
    const hex=field(key).value;
    assert.match(hex,/^#[a-f0-9]{6}$/i);
    const linear=hex.slice(1).match(/../g).map(pair=>{
      const v=parseInt(pair,16)/255;
      return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;
    });
    return 0.2126*linear[0]+0.7152*linear[1]+0.0722*linear[2];
  }
  for(const prefix of ['','night_']) {
    for(const bg of ['cream','sand']) {
      for(const fg of ['dark','muted','br','olive','accent','sub','wine']) {
        const a=luminance(prefix+fg),b=luminance(prefix+bg);
        const ratio=(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
        assert.ok(ratio>=4.5,prefix+fg+' on '+bg+' scored '+ratio);
      }
    }
  }
});

test('owner overview keeps menu actions handy and loads analytics only on demand',async t=>{
  const db=fixture();
  db.site_settings[0].analytics=true;
  db.metrics=[{kind:'save',label:'Tea',hits:6},{kind:'search_item',label:'Latte',hits:4},
    {kind:'activity',label:'visit',hits:15},{kind:'hour',label:'14:00',hits:8}];
  const {w,d,one}=await page(t,db,'admin.html');
  await w.startStudio();
  assert.equal(db.period,undefined);
  assert.deepEqual([...d.querySelectorAll('.workspace-tabs button:not([hidden])')].map(b=>b.dataset.tab),['dashboard','insights']);
  assert.ok(!one('#tab-costs,#tab-profit,#tab-planner,#tab-closing'));
  one('#tab-dashboard [data-go=menu]').click();
  assert.ok(one('#tab-menu.active'));
  one('[data-area=dashboard]').click();
  one('#tab-dashboard [data-go=stock]').click();
  await tick();
  assert.ok(one('#tab-stock.active [data-stock=Tea]'));
  one('[data-area=dashboard]').click();
  one('[data-tab=insights]').click();
  await tick();
  assert.equal(db.period,1);
  assert.match(one('.activity-summary').textContent,/Most savedTea/);
  assert.match(one('.activity-summary').textContent,/Most searched · exactLatte/);
  const selector=one('#tab-insights select');
  selector.value='30';
  selector.dispatchEvent(new w.Event('change'));
  await tick();
  assert.equal(db.period,30);
  assert.equal(d.querySelectorAll('.activity-chart i').length,24);
  assert.deepEqual(db.draft,db.live);
});

test('owner staff access keeps the availability-only role as the default',async t=>{
  const {w,one}=await page(t,fixture(),'admin.html');
  await w.startStudio();
  one('[data-area=settings]').click();
  one('[data-tab=team]').click();
  await tick();
  assert.equal(one('#staffRole').value,'colleague');
  assert.match(one('#tab-team.active').textContent,/Colleagues can only update live availability/);
  assert.ok(one('#tab-team button[onclick*="remove"]'));
});

test('four themes, house picks, paired sizes and personal saved list',async t=>{
  const db=fixture();
  db.menu_items[1].favourite=true;
  db.menu_items[0].variants.push({label:{en:'Extra large'},price:6});
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData();
  for(const name of ['Bohemian Sand','Saloon Signature','Aegean Dusk','Saloon Sunset']) {
    a.w.useSaloonPalette(name);
    assert.ok(a.one('[data-setting=night_wine]').value.startsWith('#'));
  }
  a.one('#presentationForm').dispatchEvent(new a.w.Event('reset'));
  await a.one('#presentationForm').onsubmit({target:a.one('#presentationForm'),preventDefault(){}});
  a.one('#sourceItem').value='Tea';a.one('#pairedItem').value='Latte';
  a.one('#pairedItem').dispatchEvent(new a.w.Event('change'));
  a.one('#pairSize').value='Extra large';
  await a.w.pairingChange();
  a.w.reviewPublication();await a.one('#publishForm').onsubmit({preventDefault(){}});
  const {one,w}=await page(t,db);
  assert.match(one('[data-product=Tea] .house-pick').textContent,/Saloon Favourite/);
  assert.match(one('[data-pair=Latte]').textContent,/Extra large.*€6.00/s);
  one('[data-product=Tea] .save-product').click();
  assert.equal(one('#openSaved span').textContent,'1');
  const dialog=one('#pairingSheet');
  dialog.showModal=()=>dialog.open=true;dialog.close=()=>dialog.open=false;
  one('#openSaved').click();
  assert.match(one('.saved-row').textContent,/Tea/);
  one('.saved-row button').click();
  assert.ok(one('#openSaved').hidden);
});

test('guest header switches from Discover to real categories and closes the language picker',async t=>{
  const {w,d,one}=await page(t,fixture());
  const mode=name=>one('[data-mode='+name+']');
  assert.deepEqual([...d.querySelectorAll('.mode-btn')].map(b=>b.dataset.mode),['discover','food','drinks']);
  for(const name of ['discover','food','discover','drinks','food']) {
    mode(name).click();
    assert.equal(one('.mode-btn.active').dataset.mode,name);
    assert.equal(w.localStorage.saloon_category==='s0',name==='discover');
    assert.equal(d.body.classList.contains('view-discover'),name==='discover');
  }
  const picker=one('#languagePicker');
  picker.open=true;
  picker.querySelector('[data-code=el]').click();
  assert.equal(picker.open,false);
  assert.equal(one('#languageCode').textContent,'EL');
  picker.open=true;
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));
  assert.equal(picker.open,false);
});

test('phone editor renders the guest menu, navigates, edits a product and compares without publishing',async t=>{
  const db=fixture();
  const {w,d,one}=await page(t,db,'admin.html');
  await w.startStudio();
  const frame=one('#phoneFrame');
  assert.match(frame.src,/index.html\?preview=1$/);
  const win=frame.contentWindow;
  const guest=win.document;
  guest.open();
  guest.write(read('index.html'));
  guest.close();
  win.scrollTo=win.HTMLElement.prototype.scrollIntoView=win.HTMLElement.prototype.scrollTo=()=>{};
  win.requestAnimationFrame=fn=>fn();
  win.structuredClone=structuredClone;
  const source=[...guest.scripts].map(script=>script.src?(script.src.startsWith(w.location.origin)?read(script.getAttribute('src')):''):script.textContent).join('\n');
  win.eval(source+'\nwindow.changeLanguage=changeLanguage;');
  guest.dispatchEvent(new win.Event('DOMContentLoaded'));
  win.postMessage=(data,origin)=>{
    assert.equal(origin,w.location.origin);
    win.dispatchEvent(new win.MessageEvent('message',{source:w,origin,data:structuredClone(data)}));
  };
  const wait=()=>new Promise(resolve=>setTimeout(resolve,220));
  frame.onload();
  one('[data-area=menu]').click();
  w.selectCategory('cafe');
  await wait();
  assert.ok(guest.querySelector('#cafe.active'));
  const price=()=>guest.querySelector('[data-product="Tea"] .item-price');
  assert.match(price().textContent,/2/);
  price().click();
  assert.ok(one('#modalBackdrop.open #itemForm'));
  assert.equal(d.activeElement,one('#itemPrice'));
  const input=one('#itemPrice');
  input.value='8.25';
  input.dispatchEvent(new w.Event('input',{bubbles:true}));
  await wait();
  assert.match(price().textContent,/8[.,]25/);
  assert.equal(db.draft.items[1].price,2);
  one('#phoneCompare').click();
  assert.doesNotMatch(price().textContent,/8[.,]25/);
  one('#phoneCompare').click();
  assert.match(price().textContent,/8[.,]25/);
  one('#itemPair').value='Latte';
  await one('#itemForm').onsubmit({preventDefault(){}});
  assert.equal(db.draft.items.find(i=>i.id==='Tea').price,8.25);
  assert.equal(db.draft.pairings[0].target,'Latte');
  assert.equal(db.live.items[1].price,2);
  one('#phoneBrowse').click();
  price().click();
  assert.ok(!one('#modalBackdrop.open'));
  one('#phoneTheme').click();
  assert.ok(guest.body.classList.contains('theme-dark'));
  one('#phoneLang').value='el';
  one('#phoneLang').onchange();
  assert.equal(guest.body.dataset.lang,'el');
  w.testEditor.stop();
  assert.ok(one('#liveDock').hidden);
});
test('owner autosaves complete page changes as one undoable draft and rejects invalid settings',async t=>{
  const db=fixture();
  const {w,one}=await page(t,db,'admin.html');
  await w.startStudio();
  const edit=(selector,value)=>{
    const el=one(selector);
    if(el.type==='checkbox') el.checked=value; else el.value=value;
    el.dispatchEvent(new w.Event('input',{bubbles:true}));
  };
  edit('#set_wifi_name','Beach');
  edit('#presentationForm [data-setting=accent]','#ad542d');
  edit('[data-text-key="welcome_title"][data-lang=en]','Hello guests');
  await new Promise(resolve=>setTimeout(resolve,1300));
  assert.equal(db.draft.settings.wifi_name,'Beach');
  assert.equal(db.draft.texts.find(t=>t.key==='menu_presentation_v1').translations.accent,'#ad542d');
  assert.equal(db.draft.texts.find(t=>t.key==='welcome_title').translations.en,'Hello guests');
  assert.equal(db.live.settings.wifi_name,undefined);
  assert.equal(one('#draftProgress').textContent,'Draft saved');
  await w.studioAction('undo');
  assert.deepEqual(db.draft,db.live);
  edit('#set_show_food',false);
  edit('#set_show_drinks',false);
  assert.equal(await w.testEditor.save(),false);
  assert.deepEqual(db.draft,db.live);
});
test('promotion editor simulates only its current rule and keeps dates and prices intact',async t=>{
  const db=fixture();
  const {w,one}=await page(t,db,'admin.html');
  await w.startStudio();
  w.openSchedule('happy');
  one('[name=categories][value=cafe]').checked=true;
  one('#offer-start').value='2099-12-01';
  const simulated=w.testEditor.snapshot();
  const item=simulated.items.find(item=>item.id==='Tea');
  const {discounts}=w.service.schedule(simulated,w.testContent.localMinute());
  assert.equal(w.service.priceFor(item,discounts).price,1.6);
  assert.equal(db.draft.offers,undefined);
  await one('#offerForm').onsubmit({preventDefault(){}});
  assert.equal(db.draft.offers[0].start,'2099-12-01');
  assert.equal(db.live.offers,undefined);
});

test('owners can reorder language and combo cards, then restore a hidden Discover block',async t=>{
  const db=fixture();
  db.discover_combos.push({...db.discover_combos[0],id:'second'});
  const {w,d,one}=await page(t,db,'admin.html');
  await w.startStudio();
  for(const list of ['#discoverCombos','#languagesList']) {
    const grip=one(list+' .grip');
    grip.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
    await tick();
    assert.equal(d.activeElement,one(list+' [data-order-key]:nth-child(2) .grip'));
  }
  assert.equal(db.draft.combos[0].id,'second');
  assert.equal(db.draft.languages[0].code,'el');
  assert.equal(db.live.languages[0].code,'en');
  one('[data-area=discover]').click();
  await w.changeDiscover('events',0,false);
  one('[data-section=events] input').click();
  await tick();
  assert.equal(db.draft.settings.events,true);
  one('[data-section=events] .section-edit').click();
  assert.ok(one('#tab-discover [data-discover-panel=events]:not([hidden]) [onclick="openEvent()"]'));
  w.openEvent();
  assert.ok(one('#modalBackdrop.open #eventForm'));
  assert.ok(!db.live.settings.events);
});
test('failed autosave keeps input for retry and never publishes',async t=>{
  const db=fixture();
  const {w,one}=await page(t,db,'admin.html');
  await w.startStudio();
  const name=one('#set_wifi_name');
  name.value='New guest network';
  name.dispatchEvent(new w.Event('input',{bubbles:true}));
  db.failure=true;
  assert.equal(await w.testEditor.save(),false);
  assert.equal(w.testEditor.pending(),true);
  assert.match(one('#draftProgress').textContent,/Retry/);
  db.failure=false;
  assert.equal(await w.testEditor.save(),true);
  assert.equal(db.draft.settings.wifi_name,'New guest network');
  assert.equal(db.live.settings.wifi_name,undefined);
});


test('subcategory layout starts from legacy grid preferences and saves directly in Menu',async t=>{
  const db=fixture();
  db.site_texts.push({key:'menu_presentation_v1',section:'appearance',translations:{grid_tea:true}});
  const {w,one}=await page(t,db,'admin.html');
  await w.loadAllData();
  w.openSubcategoryModal('tea');
  assert.equal(one('#subLayout').value,'grid');
  assert.equal(one('#presentationForm [data-setting=grid_tea]'),null);
  one('#subLayout').value='list';
  await one('#subcatForm').onsubmit({preventDefault(){}});
  w.openSubcategoryModal('tea');
  assert.equal(one('#subLayout').value,'list');
  assert.equal(db.live.subcategories.find(s=>s.id==='tea').layout,undefined);
});

test('owners can reposition Greek spirits, switch layouts and search for a dropdown icon',async t=>{
  const db=fixture();
  const [tea,coffee]=db.menu_subcategories;
  Object.assign(tea,{layout:'spirits',sort_order:1});
  Object.assign(coffee,{slug:'spirit-greek',layout:'spirits',sort_order:2});
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData(false);
  a.w.selectCategory('cafe');
  const first=()=>a.one('#itemsList [data-kind=sub]');
  assert.equal(first().dataset.id,'coffee');
  assert.ok(first().querySelector('header .grip'));
  a.w.openSubcategoryModal('coffee');
  assert.equal(a.one('#subDisplay').value,'list');
  a.one('#subDisplay').value='dropdown';
  a.one('#subcatSort').value='2';
  const search=a.one('.symbol-picker [type=search]');
  search.value='umbrella beach';
  search.dispatchEvent(new a.w.Event('input',{bubbles:true}));
  a.one('[data-icon="fa-umbrella-beach"]').click();
  assert.equal(a.one('#subArtMode').value,'icon');
  await a.one('#subcatForm').onsubmit({preventDefault(){}});
  assert.equal(first().dataset.id,'tea');
  assert.equal(db.draft.subcategories.find(s=>s.id==='coffee').sort_order,2);
  assert.equal(db.menu_subcategories[1].dropdown,undefined);
  db.live=structuredClone(db.draft);
  const guest=await page(t,db);
  assert.ok(guest.one('details#spirit-greek summary .fa-umbrella-beach'));
  assert.equal(guest.one('details.spirit-library').id,'tea');
  a.w.openSubcategoryModal('coffee');
  assert.equal(a.one('#subDisplay').value,'dropdown');
  assert.equal(a.one('#subcatIcon').value,'fa-umbrella-beach');
});

test('dragging a subcategory onto a product in the main list moves the whole group',async t=>{
  const db=fixture();
  const {w,d,one}=await page(t,db,'admin.html');
  await w.loadAllData(false);
  w.selectCategory('cafe');
  const handle=one('#itemsList [data-id="coffee"] header .grip');
  const target=one('#itemsList [data-id="Tea"]');
  handle.setPointerCapture=()=>{};
  w.cancelAnimationFrame=()=>{};
  w.requestAnimationFrame=()=>0;
  d.elementFromPoint=()=>target;
  target.closest('.product-section').getBoundingClientRect=()=>({top:120,height:100});
  const event=new w.MouseEvent('pointerdown',{bubbles:true,clientX:140,clientY:280});
  Object.defineProperties(event,{isPrimary:{value:true},pointerId:{value:1}});
  handle.dispatchEvent(event);
  handle.onpointermove({clientX:135,clientY:130});
  handle.onpointerup({type:'pointerup'});
  await tick();
  assert.equal(one('#itemsList [data-kind=sub]').dataset.id,'coffee');
  assert.equal(db.draft.items.find(i=>i.id==='Tea').subcategory_id,'tea');
});

test('legacy wine labels, edited translations, optional chef stars and QR controls',async t=>{
  const db=fixture();
  db.menu_items[0].profile={type:'wine',producer:'Kyr Yianni Estate',origin:'Kos',grape:'Malagouzia · Assyrtiko',sweetness:'Dry'};
  const a=await page(t,db,'admin.html');
  await a.w.loadAllData(false);
  a.w.openItemModal('Latte');
  const el=key=>a.one('[data-lang-prefix="wine_'+key+'"][data-lang="el"]');
  assert.equal(el('origin').value,'Κως');
  assert.equal(el('grape').value,'Μαλαγουζιά · Ασύρτικο');
  assert.equal(el('sweetness').value,'Ξηρός');
  el('origin').value='Κως, Ελλάδα';
  a.one('.badge-chk[value=CHEF]').checked=true;
  await a.one('#itemForm').onsubmit({preventDefault(){}});
  db.live=structuredClone(db.draft);
  const {w,one}=await page(t,db);
  assert.equal(one('.wine-profile dd [lang-el]').textContent,'Κως, Ελλάδα');
  assert.equal(one('.wine-profile dd [lang-en]').textContent,'Kos');
  assert.ok(one('.wine-card .chef-star'));
  assert.ok(one('link[rel=icon][sizes="32x32"]'));
  w.openQrModal();
  assert.equal(one('#qrModal').style.display,'flex');
  w.closeQrModal();
  db.live.texts.push({key:'menu_presentation_v1',section:'appearance',translations:{chefChoice:false}});
  w.dispatchEvent(new w.Event('online')); await tick();
  assert.equal(one('.wine-card .chef-star'),null);
  assert.ok(one('#food-legend .cms-hidden'));
});

test('Switching collections ignores late form events and releases controls on failure',async t=>{
  const db=fixture();
  const {w,one}=await page(t,db,'admin.html');
  await w.startStudio();
  const remote=w.remote;
  let finish;
  w.remote=async (name,args)=>{
    const data=await remote(name,args);
    if(name!=='studio'||args.action!=='read') return data;
    await new Promise(resolve=>{finish=resolve;});
    data.selected=data.collections[0].id='summer';
    data.draft.settings.wifi_name='Summer network';
    return data;
  };
  const switching=w.studioAction('read','summer');
  await tick();
  assert.equal(one('.workspace-shell').inert,true);
  assert.equal(one('#studioBar').inert,true);
  const input=one('#settingsFormWrap input[type=text]')||one('#settingsFormWrap input');
  input.dispatchEvent(new w.Event('input',{bubbles:true}));
  assert.equal(w.testEditor.pending(),false);
  finish();
  await switching;
  assert.equal(one('.workspace-shell').inert,false);
  assert.equal(one('#studioBar select').value,'summer');
  assert.equal(w.testEditor.pending(),false);
  db.failure=true;
  await assert.rejects(w.studioAction('read','season'),/test error/);
  assert.equal(one('.workspace-shell').inert,false);
  assert.equal(one('#studioBar select').value,'summer');
});

test('Stock filters, promo destinations, translation gaps and product price review',async t=>{
  const db=fixture();
  const {w,one}=await page(t,db,'admin.html');
  await w.startStudio();
  db.live.subcategories[0].is_visible=false;
  await w.renderStock();
  assert.ok(!one('[data-stock=Tea]'));
  assert.ok(one('[data-stock=Latte]'));
  db.live.settings.show_drinks_section=false;
  await w.renderStock();
  assert.ok(!one('[data-stock=Latte]'));
  assert.equal(w.brokenCombos(db.live).length,1);
  w.renderTranslationReview();
  one('#checkQuery').value='Tea';
  one('#checkQuery').oninput();
  assert.match(one('#translationResults').textContent,/Tea.*EL, ES/);
  const draft=structuredClone(db.draft);
  draft.items[1].price=5;
  assert.match(w.publicationDetails(db.draft,draft),/Tea.*€2\.00 → €5\.00/);
  const result=await w.draftRow('menu_subcategories','delete','tea');
  assert.ok(!result.error);
  assert.equal(db.draft.combos[0].is_visible,false);
  assert.equal(db.draft.combos[0].target_category_slug,null);
});
