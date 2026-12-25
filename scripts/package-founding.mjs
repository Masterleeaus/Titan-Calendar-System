import assert from 'node:assert/strict';
import {readFileSync, readdirSync, mkdirSync, copyFileSync, lstatSync, writeFileSync} from 'node:fs';
import {resolve, join} from 'node:path';
import {createHash} from 'node:crypto';

const source=resolve('founding');
const output=resolve('dist-founding');
const html=readFileSync(join(source,'index.html'),'utf8');
const required=new Set(['hero.webp','calendar.webp','reflection.webp','goals.webp','journey.webp','media.webp']);
for(const match of html.matchAll(/horizon-art\/([a-z0-9-]+\.webp)/g))required.add(match[1]);
const artwork=join(source,'horizon-art');
const files=readdirSync(artwork).filter(name=>/^[a-z0-9-]+\.webp$/.test(name)).sort();
for(const name of required)assert.ok(files.includes(name),'Missing release artwork: '+name);
for(const name of files){
 const path=join(artwork,name);
 assert.ok(lstatSync(path).isFile(),'Artwork must be a regular file: '+name);
 const bytes=readFileSync(path);
 assert.ok(bytes.length>=12&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP','Invalid WebP: '+name);
 assert.ok(bytes.length>=20&&bytes.readUInt32LE(4)+8===bytes.length,'Invalid WebP RIFF length: '+name);
 let offset=12,image=false;
 while(offset<bytes.length){
  assert.ok(offset+8<=bytes.length,'Truncated WebP chunk header: '+name);
  const kind=bytes.toString('ascii',offset,offset+4),size=bytes.readUInt32LE(offset+4);
  const end=offset+8+size+(size%2);
  assert.ok(end<=bytes.length,'Truncated WebP chunk: '+name);
  if(['VP8 ','VP8L','ANMF'].includes(kind)&&size>0)image=true;
  offset=end;
 }
 assert.ok(offset===bytes.length&&image,'Missing WebP image payload: '+name);
}
mkdirSync(output);
mkdirSync(join(output,'horizon-art'));
copyFileSync(join(source,'index.html'),join(output,'index.html'));
for(const name of files)copyFileSync(join(artwork,name),join(output,'horizon-art',name));
const packaged=['index.html',...files.map(name=>'horizon-art/'+name)];
const checksums=packaged.map(name=>createHash('sha256').update(readFileSync(join(output,name))).digest('hex')+'  '+name).join('\n')+'\n';
writeFileSync(join(output,'SHA256SUMS'),checksums,{flag:'wx'});
console.log('Verified and packaged founding HTML and '+files.length+' self-hosted artwork files in dist-founding/.');
