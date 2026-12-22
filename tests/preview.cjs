// A loopback-only, in-memory demo. Never load real accounts or accept credentials.
const {PGlite}=require('@electric-sql/pglite');
const prepare=require('./postgres.cjs');
const http=require('node:http');
const fs=require('node:fs');
const types={css:'text/css',html:'text/html',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',mp3:'audio/mpeg'};
const port=process.argv.includes('--v7')?8280:8278;
const host='127.0.0.1:'+port;
async function main(){
  const db=new PGlite();
  const {login,q,studio,cur}=await prepare(db,true);
  await login(0);
  const initial=await studio('read');
  // Use only the imported menu. No extra events, artificial counts or test deals.
  if(cur(initial).dirty) await studio('publish',cur(initial),{note:'Menu import'});
  // The demo shares one SQL connection. Keep a role change and its query together.
  let pending=Promise.resolve();
  async function rpc({name,args,colleague}){
    await login(colleague?1:0);
    switch(name) {
      case 'saloon_studio': return studio(args.action,{id:args.menu_id,revision:args.expected},args.payload);
      case 'saloon_live': return q('live()');
      case 'saloon_role': return q('role()');
      case 'saloon_stock': return q('stock($1,$2,$3)',[args.menu_id,args.product_id,args.sold]);
      case 'saloon_count': return q('count($1,$2)',[args.menu_id,JSON.stringify(args.events)]);
      default: throw Error('Unsupported request');
    }
  }
  http.createServer(async(req,res)=>{
    const send=(code,mime,value)=>{res.writeHead(code,{'Content-Type':mime,'Cache-Control':'no-store'});res.end(value);};
    if(req.headers.host!==host)return send(403,'text/plain','Loopback only');
    const file=req.url.split('?')[0].slice(1)||'index.html';
    if(file==='rpc'&&req.method==='POST'&&req.headers.origin===('http://'+host)){
      try {
        let body=''; for await(const part of req)body+=part;
        const operation=pending.then(()=>rpc(JSON.parse(body)));
        pending=operation.catch(()=>{});
        const data=await operation;
        return send(200,'application/json',JSON.stringify({data}));
      }catch(e){return send(200,'application/json',JSON.stringify({error:{message:e.message}}));}
    }
    const type=types[file.split('.').pop()];
    if(!type||!/^[-\w.]+$/.test(file)||!fs.existsSync(file))return send(404,'text/plain','Not found');
    if(type==='text/html'){
      const sdk=`<script>window.supabase={createClient:()=>({auth:{onAuthStateChange:fn=>{if(location.search!=='?login')fn('SIGNED_IN',{})},signOut:async()=>{location.search='?login'},signInWithPassword:async()=>({error:{message:'Offline preview only'}})},rpc:async(name,args)=>(await fetch('/rpc',{method:'POST',body:JSON.stringify({name,args,colleague:location.search==='?colleague'})})).json()})}</script>`;
      return send(200,type+';charset=utf-8',fs.readFileSync(file,'utf8')
        .replace(/<script src="https:\/\/cdn.jsdelivr.net\/npm\/@supabase[^>]+><\/script>/,sdk)
        .replace('id="loginEmail"','disabled id="loginEmail"')
        .replace('id="loginPassword"','disabled id="loginPassword"')
        .replace('id="loginBtn"','disabled id="loginBtn"'));
    }
    send(200,type,fs.readFileSync(file));
  }).listen(port,'127.0.0.1',()=>console.log('Demo ready at http://'+host));
}
main();
