import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const script=fileURLToPath(new URL('../scripts/package-founding.mjs',import.meta.url));
const names=['hero.webp','calendar.webp','reflection.webp','goals.webp','journey.webp','media.webp'];
const framed=Buffer.from('5249464612000000574542505650384c050000002f0000000000','hex'); // structural RIFF fixture, not decoded artwork
function run(t,change){const cwd=mkdtempSync(join(tmpdir(),'ih-package-'));t.after(()=>rmSync(cwd,{recursive:true,force:true}));mkdirSync(join(cwd,'founding','horizon-art'),{recursive:true});writeFileSync(join(cwd,'founding','index.html'),'<img src="horizon-art/hero.webp">');for(const name of names)writeFileSync(join(cwd,'founding','horizon-art',name),framed);if(change)change(cwd);return {cwd,result:spawnSync(process.execPath,[script],{cwd,encoding:'utf8'})};}
test('complete package records verifiable payload hashes',t=>{const {cwd,result}=run(t);assert.equal(result.status,0,result.stderr);const output=join(cwd,'dist-founding');const lines=readFileSync(join(output,'SHA256SUMS'),'utf8').trim().split('\n');assert.equal(lines.length,7);for(const line of lines){const [digest,path]=line.split('  ');assert.equal(createHash('sha256').update(readFileSync(join(output,path))).digest('hex'),digest);}});
test('rejects missing, header-only, or truncated chunk payload',t=>{for(const change of [cwd=>rmSync(join(cwd,'founding','horizon-art','hero.webp')),cwd=>writeFileSync(join(cwd,'founding','horizon-art','hero.webp'),framed.subarray(0,12)),cwd=>{const bad=Buffer.from(framed);bad.writeUInt32LE(999,16);writeFileSync(join(cwd,'founding','horizon-art','hero.webp'),bad); }]) assert.notEqual(run(t,change).result.status,0);});
