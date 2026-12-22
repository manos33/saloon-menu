// An explicit list keeps SQL, tooling, test identities and project notes off the web.
const fs=require('node:fs');
const path=require('node:path');
const files=[
  'index.html','feedback.html','admin.html','admin-events.js','admin-discover.js','admin-workspace.js','admin-review.js','service.js','admin-service.js','admin-content.js','admin-layout.js',
  'admin-live.css','admin-live.js','admin-layout.css','studio.js','studio.css','products.js','coast.svg',
  'menu-content.js','quiz-data.js','cms-loader.js','guest.js','presentation.js',
  'style.css','script.js',
  ...fs.readdirSync('.').filter(file=>/\.(png|webp|jpg|mp3)$/i.test(file))
];
const output='dist';
// Activate only after the combined website admin has passed its live checks.
if (fs.existsSync('_redirects')) files.push('_redirects');
// Keep local preview accounts and sample overlays out of every release.
for(const name of files.filter(name=>/\.(html|js)$/.test(name))) {
  const source=fs.readFileSync(name,'utf8');
  if(/\b(?:demo|localhost)\b|127\.0\.0\.1|\?colleague|Sample menu and guest activity|Offline preview only/i.test(source))
    throw Error('Local preview content in '+name);
  if(!name.endsWith('.html')) continue;
  for(const [,url] of source.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)=["']([^"']+)/gi)) {
    if(!/^https?:\/\//i.test(url)&&!files.includes(url.split('?')[0]))
      throw Error('Missing local asset '+url+' referenced by '+name);
  }
}
// Netlify can prepopulate dist with files such as netlify.toml. Keep that
// directory outside the release and publish only files selected by this build.
if (fs.existsSync(output)) {
  if (!fs.lstatSync(output).isDirectory()) throw Error('Use a regular dist directory');
  if (process.env.NETLIFY==='true' && process.env.CI==='true' && fs.readdirSync(output).length) {
    const previous=fs.mkdtempSync(path.resolve('.netlify-previous-'));
    fs.renameSync(path.resolve(output),path.join(previous,'dist'));
  }
}
fs.mkdirSync(output,{recursive:true});
for(const existing of fs.readdirSync(output)) {
  if(!files.includes(existing))throw Error('Unexpected file in dist directory '+existing);
}
for(const file of files) {
  const target=path.join(output,file);
  if(!fs.lstatSync(file).isFile() || (fs.existsSync(target)&&!fs.lstatSync(target).isFile()))
    throw Error('Expected a regular file for '+file);
  fs.copyFileSync(file,target);
}
console.log(files.length+' public files copied to '+output);
