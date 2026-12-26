import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, existsSync, statSync} from 'node:fs';
import {resolve, sep} from 'node:path';
import vm from 'node:vm';
import {packageNoticeFiles} from './runtime-notices.mjs';
import {verifyChecksums} from './dist-checksums.mjs';
const root=resolve('dist');
verifyChecksums(root);
function asset(url){
 assert.ok(url.startsWith('/')&&!url.includes('..'),'Expected safe root-relative asset: '+url);
 const file=resolve(root,'.'+(url==='/'?'/index.html':url));
 assert.ok(file.startsWith(root+sep)&&existsSync(file)&&statSync(file).isFile(),'Missing build asset: '+url);
 return file;
}
const html=readFileSync(asset('/index.html'),'utf8');
const manifest=JSON.parse(readFileSync(asset('/manifest.webmanifest'),'utf8'));
assert.equal(manifest.scope,'/');
assert.equal(manifest.start_url,'/');
for(const icon of manifest.icons)asset(icon.src);
const sw=readFileSync(asset('/sw.js'),'utf8');
const publicHash=createHash('sha256');
const publicNames=['manifest.webmanifest',...new Set(manifest.icons.map(icon=>icon.src.slice(1)))];
for(const name of publicNames)publicHash.update(name).update(readFileSync(asset('/'+name)));
const cache=JSON.parse(sw.match(/const CACHE=("[^"\n]+");/)[1]);
assert.ok(cache.endsWith('-'+publicHash.digest('hex').slice(0,20)),'Service-worker cache must include public asset content');
const shell=JSON.parse(sw.match(/const SHELL=(\[[^\n]+\]);/)[1]);
for(const entry of shell)asset(entry);
assert.ok(shell.includes('/third-party-notices.json'),'Missing offline package notices');
const notices=JSON.parse(readFileSync(asset('/third-party-notices.json'),'utf8'));
const lock=JSON.parse(readFileSync(resolve('package-lock.json'),'utf8')).packages;
assert.ok(Array.isArray(notices)&&notices.length>0,'Missing runtime notices');
const noticePaths=new Set();
for(const pkg of notices){
 assert.ok(typeof pkg.path==='string'&&pkg.path.startsWith('node_modules/')&&!pkg.path.split('/').includes('..')&&!noticePaths.has(pkg.path),'Invalid or duplicate package notice path');
 noticePaths.add(pkg.path);
 const dir=resolve(pkg.path),metadata=JSON.parse(readFileSync(resolve(dir,'package.json'),'utf8'));
 assert.equal(pkg.name,metadata.name);assert.equal(pkg.version,metadata.version);assert.equal(pkg.license,metadata.license);
 assert.equal(pkg.version,lock[pkg.path]?.version);assert.equal(pkg.license,lock[pkg.path]?.license);
 assert.deepEqual(pkg.files.map(f=>f.name),packageNoticeFiles(dir));
 assert.ok(pkg.files.some(f=>/^(?:licen[cs]e|copying)(?:[._-].*)?$/i.test(f.name)));
 for(const file of pkg.files)assert.equal(file.text,readFileSync(resolve(dir,file.name),'utf8'));
}
for(const name of publicNames)assert.ok(shell.includes('/'+name),'Uncached public asset: '+name);
for(const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)){
 asset(match[1]);assert.ok(shell.includes(match[1]),'Uncached application asset: '+match[1]);
}
const listeners=new Map();
vm.runInNewContext(sw,{self:{addEventListener:(name,fn)=>listeners.set(name,fn)}});
for(const name of ['install','activate','fetch'])assert.ok(listeners.has(name),'Missing worker handler: '+name);
const origin='https://calendar.example.test',cached={kind:'cached-shell'};
const offlineListeners=new Map(),matches=[];
let fetches=0;
vm.runInNewContext(sw,{URL,self:{location:{origin},addEventListener:(name,fn)=>offlineListeners.set(name,fn)},caches:{open:async()=>({match:async key=>{matches.push(key);return cached;}})},fetch:async()=>{fetches++;throw new Error('offline');}});
async function simulateFetch(path,overrides={}){
 let result;
 const request={url:new URL(path,origin).href,method:'GET',mode:'navigate',...overrides};
 offlineListeners.get('fetch')({request,respondWith:p=>result=p});
 return result?await result:undefined;
}
assert.equal(await simulateFetch('/?view=1'),cached,'Root document navigations must work offline');
assert.equal(await simulateFetch('/index.html?view=1'),cached,'Explicit index document navigations must work offline');
assert.deepEqual(matches,['/index.html','/index.html'],'Query values must not become cache keys');
assert.equal(await simulateFetch('/other?view=1'),undefined);
assert.equal(await simulateFetch('https://other.example.test/index.html?view=1'),undefined);
assert.equal(await simulateFetch('/index.html?view=1',{method:'POST'}),undefined);
assert.equal(await simulateFetch('/index.html?view=1',{mode:'cors'}),undefined);
assert.equal(fetches,0);
console.log('Verified production shell, manifest, cached assets and worker handlers.');
