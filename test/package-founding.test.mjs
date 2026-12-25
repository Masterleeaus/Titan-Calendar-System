import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const script=fileURLToPath(new URL('../scripts/package-founding.mjs',import.meta.url));
const staticNames=['manifest.webmanifest','horizon-192.png','horizon-512.png','pwa.mjs','assistant-ui.mjs','local-assistant.mjs'];
const names=['hero.webp','calendar.webp','reflection.webp','goals.webp','journey.webp','media.webp'];
const framed=Buffer.from('5249464612000000574542505650384c050000002f0000000000','hex'); // structural RIFF fixture, not decoded artwork
function run(t,change){const cwd=mkdtempSync(join(tmpdir(),'ih-package-'));t.after(()=>rmSync(cwd,{recursive:true,force:true}));mkdirSync(join(cwd,'founding','horizon-art'),{recursive:true});writeFileSync(join(cwd,'founding','index.html'),'<img src="horizon-art/hero.webp">');for(const name of names)writeFileSync(join(cwd,'founding','horizon-art',name),framed);for(const name of staticNames)copyFileSync(fileURLToPath(new URL('../founding/'+name,import.meta.url)),join(cwd,'founding',name));if(change)change(cwd);return {cwd,result:spawnSync(process.execPath,[script],{cwd,encoding:'utf8'})};}
test('complete package records verifiable payload hashes',t=>{const {cwd,result}=run(t);assert.equal(result.status,0,result.stderr);const output=join(cwd,'dist-founding');const lines=readFileSync(join(output,'SHA256SUMS'),'utf8').trim().split('\n');assert.equal(lines.length,14);for(const line of lines){const [digest,path]=line.split('  ');assert.equal(createHash('sha256').update(readFileSync(join(output,path))).digest('hex'),digest);}});
test('rejects missing, header-only, or truncated chunk payload',t=>{for(const change of [cwd=>rmSync(join(cwd,'founding','horizon-art','hero.webp')),cwd=>writeFileSync(join(cwd,'founding','horizon-art','hero.webp'),framed.subarray(0,12)),cwd=>{const bad=Buffer.from(framed);bad.writeUInt32LE(999,16);writeFileSync(join(cwd,'founding','horizon-art','hero.webp'),bad); }]) assert.notEqual(run(t,change).result.status,0);});

test('PWA manifest and worker are packaged with icons and versioned local shell',t=>{const {cwd,result}=run(t);assert.equal(result.status,0,result.stderr);const root=join(cwd,'dist-founding');const m=JSON.parse(readFileSync(join(root,'manifest.webmanifest'),'utf8'));assert.equal(m.display,'standalone');for(const i of m.icons)assert.equal(readFileSync(join(root,i.src)).subarray(1,4).toString(),'PNG');const sw=readFileSync(join(root,'sw.js'),'utf8');assert.match(sw,/infinite-horizon-founding-/);assert.match(sw,/local-assistant\.mjs/);assert.match(sw,/horizon-art\/hero\.webp/);assert.match(sw,/req.method!==['"]GET/);});

test('founding worker installs full shell, supports offline navigation, and ignores external requests',async t=>{
 const {cwd,result}=run(t);assert.equal(result.status,0,result.stderr);
 const sw=readFileSync(join(cwd,'dist-founding','sw.js'),'utf8'),handlers=new Map(),origin='https://horizon.example.test';
 const cached={kind:'cached'},network={kind:'network',ok:true},installed=[],removed=[];let online=false,cacheAvailable=true,fetches=0;
 vm.runInNewContext(sw,{URL,self:{location:{href:origin+'/sw.js'},clients:{claim:async()=>{}},addEventListener:(name,fn)=>handlers.set(name,fn)},caches:{open:async()=>({addAll:async urls=>installed.push(...urls),match:async()=>cacheAvailable?cached:undefined}),keys:async()=>['infinite-horizon-founding-old','horizon-shell-other'],delete:async k=>removed.push(k)},fetch:async()=>{fetches++;if(online)return network;throw Error('offline');}});
 let promise;handlers.get('install')({waitUntil:p=>promise=p});await promise;
 assert.ok(installed.includes(origin+'/horizon-art/hero.webp'));assert.ok(installed.includes(origin+'/local-assistant.mjs'));
 handlers.get('activate')({waitUntil:p=>promise=p});await promise;assert.deepEqual(removed,['infinite-horizon-founding-old']);
 function request(url,method='GET',mode='navigate'){let p;handlers.get('fetch')({request:{url,method,mode},respondWith:r=>p=r});return p;}
 assert.equal(await request(origin+'/?view=1'),cached);
 assert.equal(await request(origin+'/horizon-art/hero.webp','GET','cors'),cached);
 online=true;fetches=0;
 assert.equal(await request(origin+'/'),cached);
 assert.equal(await request(origin+'/index.html?view=1'),cached);
 assert.equal(await request(origin+'/assistant-ui.mjs','GET','cors'),cached);
 assert.equal(fetches,0);
 cacheAvailable=false;assert.equal(await request(origin+'/'),network);
 assert.equal(request('https://external.example.test/model'),undefined);
 assert.equal(request(origin+'/','POST'),undefined);
});
