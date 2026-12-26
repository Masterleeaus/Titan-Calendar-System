import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstatSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const manifest='SHA256SUMS';
export function checksumText(root){
 assert.ok(lstatSync(root).isDirectory(),'Distribution root must be a real directory');
 const files=[];
 function visit(dir,relative=''){
  for(const name of readdirSync(dir)){
   assert.match(name,/^[A-Za-z0-9._-]+$/,'Unsafe distribution name');
   const path=join(dir,name),key=relative?relative+'/'+name:name,entry=lstatSync(path);
   assert.ok(entry.isFile()||entry.isDirectory(),'Unsupported distribution entry: '+key);
   if(key===manifest){assert.ok(entry.isFile(),'Checksum manifest must be a real file');continue;}
   if(entry.isDirectory())visit(path,key);else files.push([key,path]);
  }
 }
 visit(root);assert.ok(files.length,'Empty distribution');
 return files.sort(([a],[b])=>a<b?-1:a>b?1:0).map(([name,path])=>createHash('sha256').update(readFileSync(path)).digest('hex')+'  '+name+'\n').join('');
}
export function writeChecksums(root){writeFileSync(join(root,manifest),checksumText(root),{flag:'wx'});}
export function verifyChecksums(root){const expected=checksumText(root);assert.equal(readFileSync(join(root,manifest),'utf8'),expected,'Distribution checksum manifest no longer matches exact files');}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [mode,root='dist']=process.argv.slice(2);
 assert.ok(mode==='write'||mode==='verify','Usage: node scripts/dist-checksums.mjs write|verify [dist]');
 (mode==='write'?writeChecksums:verifyChecksums)(resolve(root));
}
