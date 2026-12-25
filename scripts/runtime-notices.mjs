import {readFileSync,readdirSync} from 'node:fs';
import {relative,sep,join} from 'node:path';
import assert from 'node:assert/strict';

const noticeName=/^(?:licen[cs]e|notice|copying|copyright)(?:[._-].*)?$/i;
export function packageNoticeFiles(dir){
 return readdirSync(dir,{withFileTypes:true}).filter(f=>f.isFile()&&noticeName.test(f.name)).map(f=>f.name).sort();
}
// Includes the installed locked packages represented by emitted Rollup chunk module IDs.
// This inventory is not a determination of project/artwork rights or of vendored sources.
export function runtimeNotices(bundle,root=process.cwd()){
 const lock=JSON.parse(readFileSync(join(root,'package-lock.json'),'utf8')).packages,packages=new Map();
 for(const chunk of Object.values(bundle))if(chunk.type==='chunk')for(const id of Object.keys(chunk.modules)){
  const clean=id.replace(/^\0/,'').split('?')[0].replaceAll('\\','/');const i=clean.lastIndexOf('/node_modules/');if(i<0)continue;
  const tail=clean.slice(i+14);const name=tail.match(/^(?:@[^/]+\/)?[^/]+/)?.[0];assert.ok(name,'Missing package name: '+id);
  const dir=clean.slice(0,i+14)+name;const key=relative(root,dir).split(sep).join('/');assert.ok(key.startsWith('node_modules/'),'Runtime package outside lock root: '+dir);
  const p=JSON.parse(readFileSync(join(dir,'package.json'),'utf8'));assert.ok(lock[key]&&lock[key].version===p.version&&lock[key].license===p.license,'Installed package does not match lockfile: '+key);
  packages.set(key,{dir,p});
 }
 assert.ok(packages.size,'No runtime packages found');
 return [...packages].sort(([a],[b])=>a.localeCompare(b,'en')).map(([path,{dir,p}])=>{
  const files=packageNoticeFiles(dir);
  assert.ok(files.some(f=>/^(?:licen[cs]e|copying)(?:[._-].*)?$/i.test(f)),'Missing license file for '+path);
  return {path,name:p.name,version:p.version,license:p.license,files:files.map(name=>({name,text:readFileSync(join(dir,name),'utf8')}))};
 });
}
