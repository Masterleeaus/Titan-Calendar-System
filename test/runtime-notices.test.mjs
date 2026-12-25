import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runtimeNotices} from '../scripts/runtime-notices.mjs';
function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'ih-notices-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
 const path='node_modules/@scope/pkg',dir=join(root,path);
 mkdirSync(dir,{recursive:true});
 writeFileSync(join(dir,'package.json'),JSON.stringify({name:'@scope/pkg',version:'1.2.3',license:'MIT'}));
 writeFileSync(join(root,'package-lock.json'),JSON.stringify({packages:{[path]:{version:'1.2.3',license:'MIT'}}}));
 writeFileSync(join(dir,'LICENSE'),'exact license\n');writeFileSync(join(dir,'NOTICE.txt'),'exact notice\n');
 const bundle={chunk:{type:'chunk',modules:{['\0'+join(dir,'index.js')+'?commonjs-module']: {},[join(dir,'second.js')]:{}}}};
 return {root,path,dir,bundle};
}
test('module inventory deduplicates locked scoped packages and retains exact notice bytes',t=>{
 const {root,path,bundle}=fixture(t);
 assert.deepEqual(runtimeNotices(bundle,root),[{path,name:'@scope/pkg',version:'1.2.3',license:'MIT',files:[{name:'LICENSE',text:'exact license\n'},{name:'NOTICE.txt',text:'exact notice\n'}]}]);
});
test('missing license or mismatched installed package fails build collector',t=>{
 const {root,dir,bundle}=fixture(t);rmSync(join(dir,'LICENSE'));
 assert.throws(()=>runtimeNotices(bundle,root),/Missing license/);
 writeFileSync(join(dir,'package.json'),JSON.stringify({name:'@scope/pkg',version:'1.2.4',license:'MIT'}));
 assert.throws(()=>runtimeNotices(bundle,root),/lockfile/);
});
