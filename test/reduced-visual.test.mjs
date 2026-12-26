import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../src/reduced-visual.css',import.meta.url),'utf8');
function luminance(hex){const rgb=hex.match(/[a-f\d]{2}/gi).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
test('reduced palette has readable declared text and respects explicit scope',()=>{
 for(const rule of css.matchAll(/([^{}]+)\{([^{}]+)\}/g)){assert.match(rule[1],/^\s*main\[data-visual-intensity='reduced'\]/);assert.doesNotMatch(rule[2],/\bdisplay\s*:|\bvisibility\s*:/);}
 for(const [fg,bg] of [['#262626','#e9e9e5'],['#262626','#f2f2ed'],['#254c78','#e9e9e5'],['#254c78','#f2f2ed'],['#f0f2f4','#343b42'],['#e2e7ec','#343b42'],['#f0f2f4','#283039'],['#263842','#d6dce0']]){assert.ok(css.includes(fg)&&css.includes(bg));assert.ok(contrast(fg,bg)>=4.5);}
});
