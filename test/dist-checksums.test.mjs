import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {checksumText,writeChecksums,verifyChecksums} from '../scripts/dist-checksums.mjs';
test('exact compiled distribution checksum bytes and names',()=>{
 const root=mkdtempSync(join(tmpdir(),'dist-check-'));try{
 mkdirSync(join(root,'assets'));writeFileSync(join(root,'z.txt'),'z');
 const bytes=Buffer.from([0,255,3]);writeFileSync(join(root,'assets','a.bin'),bytes);
 const hash=x=>createHash('sha256').update(x).digest('hex');
 const expected=hash(bytes)+'  assets/a.bin\n'+hash('z')+'  z.txt\n';
 assert.equal(checksumText(root),expected);writeChecksums(root);
 assert.equal(readFileSync(join(root,'SHA256SUMS'),'utf8'),expected);verifyChecksums(root);
 assert.throws(()=>writeChecksums(root),/EEXIST/);
 writeFileSync(join(root,'extra.txt'),'new');assert.throws(()=>verifyChecksums(root),/no longer matches/);rmSync(join(root,'extra.txt'));
 writeFileSync(join(root,'z.txt'),'changed');assert.throws(()=>verifyChecksums(root),/no longer matches/);writeFileSync(join(root,'z.txt'),'z');
 rmSync(join(root,'z.txt'));assert.throws(()=>verifyChecksums(root),/no longer matches/);writeFileSync(join(root,'z.txt'),'z');
 symlinkSync(join(root,'z.txt'),join(root,'link'));assert.throws(()=>verifyChecksums(root),/Unsupported distribution entry/);rmSync(join(root,'link'));
 verifyChecksums(root);rmSync(join(root,'SHA256SUMS'));symlinkSync(join(root,'z.txt'),join(root,'SHA256SUMS'));assert.throws(()=>verifyChecksums(root),/Unsupported distribution entry/);
 }finally{rmSync(root,{recursive:true,force:true});}
});
