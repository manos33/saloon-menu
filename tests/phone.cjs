// Temporary guest-only bridge to the in-memory desktop demo.
const http=require('node:http');
const os=require('node:os');
const {randomBytes}=require('node:crypto');
const {setTimeout:delay}=require('node:timers/promises');
const desktop=process.argv.includes('--v7')?'http://127.0.0.1:8280':'http://127.0.0.1:8278';
const allowed=/^\/(?:index\.html|(?:quiz-data|menu-content|service|script|presentation|guest|cms-loader)\.js|style\.css|[\w-]+\.(?:png|webp|jpg|mp3|svg))$/i;

async function live() {
  const result=await fetch(desktop+'/rpc',{method:'POST',headers:{origin:desktop},
    body:JSON.stringify({name:'saloon_live'}),signal:AbortSignal.timeout(6000)});
  const body=await result.json();
  if(!Array.isArray(body.data?.items)) throw Error('Expected the Saloon demo at '+desktop);
  return JSON.stringify(body);
}
function bridge(host,key) {
  return http.createServer(async(req,res)=>{
    const send=(status,text)=>{res.writeHead(status);res.end(text);};
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    if(req.headers.host!==host+':8279')return send(403,'Invalid host');
    if(req.url==='/'+key && req.method==='GET'){
      res.setHeader('Set-Cookie','saloonPhone='+key+'; Path=/; HttpOnly; SameSite=Strict');
      res.setHeader('Location','/');
      return send(303,'');
    }
    if(!req.headers.cookie?.split(/;\s*/).includes('saloonPhone='+key))return send(403,'Open the full phone link from the terminal.');
    const path=req.url.split('?')[0]||'/';
    try {
      if(path==='/rpc' && req.method==='POST') {
        req.resume();
        res.setHeader('Content-Type','application/json');
        return send(200,await live());
      }
      if(req.method!=='GET'||(path!=='/'&&!allowed.test(path)))return send(404,'Guest preview only');
      const response=await fetch(desktop+path,{redirect:'error'});
      res.setHeader('Content-Type',response.headers.get('content-type')||'application/octet-stream');
      return send(response.status,Buffer.from(await response.arrayBuffer()));
    } catch {return send(502,'Desktop demo unavailable. Restart npm run phone.');}
  });
}
async function start(){
  const hosts=Object.values(os.networkInterfaces()).flat().filter(i=>!i.internal&&i.family==='IPv4'&&
    /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address)).map(i=>i.address);
  if(!hosts.length)throw Error('Connect to your private Wi-Fi and try again.');
  try {await live();}
  catch(error){
    if(error.cause?.code!=='ECONNREFUSED')throw error;
    require('./preview.cjs');
    for(let n=0;;n++){
      await delay(400);
      try {await live();break;} catch(e){if(n>=60)throw e;}
    }
  }
  console.log('Desktop admin: '+desktop+'/admin.html\nOpen the full Wi-Fi link on your phone. Ctrl+C stops sharing.');
  const key=randomBytes(12).toString('hex');
  for(const host of new Set(hosts)){
    bridge(host,key).on('error',e=>console.error(host,e.message))
      .listen(8279,host,()=>console.log('Phone: http://'+host+':8279/'+key));
  }
}
if(require.main===module)start().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports=bridge;
