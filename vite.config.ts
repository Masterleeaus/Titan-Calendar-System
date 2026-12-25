import {defineConfig} from 'vite';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {runtimeNotices} from './scripts/runtime-notices.mjs';
export default defineConfig({
 plugins:[{
  name:'horizon-offline-shell',
  apply:'build',
  generateBundle(_options,bundle){
   const notices=JSON.stringify(runtimeNotices(bundle),null,2)+'\n';
   const paths=['/','/index.html','/third-party-notices.json','/manifest.webmanifest','/horizon.svg','/horizon-192.png','/horizon-512.png',...Object.keys(bundle).filter(x=>!x.endsWith('.map')).map(x=>'/'+x)];
   const hash=createHash('sha256');
   for(const [name,item] of Object.entries(bundle).sort(([a],[b])=>a.localeCompare(b)))hash.update(name).update(item.type==='chunk'?item.code:item.source);
   hash.update('third-party-notices.json').update(notices);
   this.emitFile({type:'asset',fileName:'third-party-notices.json',source:notices});
   const publicHash=createHash('sha256');
   for(const name of ['manifest.webmanifest','horizon.svg','horizon-192.png','horizon-512.png'])publicHash.update(name).update(readFileSync(resolve('public',name)));
   const cache='horizon-shell-'+hash.digest('hex').slice(0,20)+'-'+publicHash.digest('hex').slice(0,20);
   this.emitFile({type:'asset',fileName:'sw.js',source:`
const CACHE=${JSON.stringify(cache)};
const SHELL=${JSON.stringify([...new Set(paths)])};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('horizon-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&(url.pathname==='/'||url.pathname==='/index.html')){
  event.respondWith(caches.open(CACHE).then(c=>c.match('/index.html')).then(r=>r||fetch(req)));return;
 }
 if(SHELL.includes(url.pathname)&&!url.search)event.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(r=>r||fetch(req)));
});
`});
  }
 }]
});
