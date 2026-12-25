import assert from 'node:assert/strict';
import {readFileSync, readdirSync, mkdirSync, copyFileSync, lstatSync} from 'node:fs';
import {resolve, join} from 'node:path';

const source=resolve('founding');
const output=resolve('dist-founding');
const html=readFileSync(join(source,'index.html'),'utf8');
const required=new Set(['hero.webp','calendar.webp','reflection.webp','goals.webp','journey.webp','media.webp']);
for(const match of html.matchAll(/horizon-art\/([a-z0-9-]+\.webp)/g))required.add(match[1]);
const artwork=join(source,'horizon-art');
const files=readdirSync(artwork).filter(name=>/^[a-z0-9-]+\.webp$/.test(name));
for(const name of required)assert.ok(files.includes(name),'Missing release artwork: '+name);
for(const name of files){
 const path=join(artwork,name);
 assert.ok(lstatSync(path).isFile(),'Artwork must be a regular file: '+name);
 const bytes=readFileSync(path);
 assert.ok(bytes.length>=12&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP','Invalid WebP: '+name);
}
mkdirSync(output);
mkdirSync(join(output,'horizon-art'));
copyFileSync(join(source,'index.html'),join(output,'index.html'));
for(const name of files)copyFileSync(join(artwork,name),join(output,'horizon-art',name));
console.log('Verified and packaged founding HTML and '+files.length+' self-hosted artwork files in dist-founding/.');
