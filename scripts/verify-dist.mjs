import assert from 'node:assert/strict';
import {readFileSync, existsSync, statSync} from 'node:fs';
import {resolve, sep} from 'node:path';
import vm from 'node:vm';
const root=resolve('dist');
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
const shell=JSON.parse(sw.match(/const SHELL=(\[[^\n]+\]);/)[1]);
for(const entry of shell)asset(entry);
for(const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)){
 asset(match[1]);assert.ok(shell.includes(match[1]),'Uncached application asset: '+match[1]);
}
const listeners=new Map();
vm.runInNewContext(sw,{self:{addEventListener:(name,fn)=>listeners.set(name,fn)}});
for(const name of ['install','activate','fetch'])assert.ok(listeners.has(name),'Missing worker handler: '+name);
console.log('Verified production shell, manifest, cached assets and worker handlers.');
