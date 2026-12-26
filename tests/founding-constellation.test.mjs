import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../founding/index.html',import.meta.url),'utf8');
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1];
const key='ih.founding.planner.v1';
function setup(initial,existingStorage,confirmDiscard=true){
 const elements=new Map();
 const element=()=>({textContent:'',value:'',style:{},children:[],listeners:{},addEventListener(k,fn){this.listeners[k]=fn},replaceChildren(){this.children=[]},append(...x){this.children.push(...x)},setAttribute(k,v){this[k]=v}});
 const get=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)};
 get('explore-date').value='2026-12-26';
 const storage=existingStorage??new Map(initial===undefined?[]:[[key,JSON.stringify(initial)]]);
 const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 const document={getElementById:get,createElement:element,createTextNode:s=>s};
 const windowListeners=new Map();
 const window={addEventListener(name,fn){windowListeners.set(name,fn)},removeEventListener(name,fn){if(windowListeners.get(name)===fn)windowListeners.delete(name)}};
 class FixedDate extends Date{constructor(...args){super(...(args.length?args:['2026-12-26T00:00:00Z']));}}
 vm.runInNewContext(script,{document,localStorage,Date:FixedDate,URL,window,confirm:()=>confirmDiscard});
 const submit=(id)=>get(id).listeners.submit({preventDefault(){}});
 const select=date=>{get('personal-day').value=date;get('personal-day').listeners.change()};
 return {get,storage,submit,select};
}
const record=reflection=>({intention:'',actions:'',reflection,next:''});
test('constellation shows only nonblank saved reflections, ordered by date, and opens the editor',()=>{
 const initial={days:{'2026-12-26':record('A private lesson'),'2026-12-25':record('  '),'2026-12-24':record('An earlier lesson')},goals:[],media:[]};
 const p=setup(initial);const stars=p.get('constellation-stars').children;
 assert.deepEqual(stars.map(x=>x.textContent),['2026-12-26','2026-12-24']);assert.equal(stars[0]['aria-current'],'date');
 assert.equal(p.get('constellation-count').textContent,'2 saved reflections');
 stars[1].listeners.click();assert.equal(p.get('personal-day').value,'2026-12-24');assert.equal(p.get('personal-reflection').value,'An earlier lesson');
 assert.deepEqual(JSON.parse(p.storage.get(key)),initial);
});
test('constellation respects unsaved edits and cancellation',()=>{
 const initial={days:{'2026-12-26':record('Original'),'2026-12-25':record('Yesterday')},goals:[],media:[]};
 const p=setup(initial,undefined,false);p.get('personal-reflection').value='Unsaved';p.get('personal-reflection').listeners.input();
 p.get('constellation-stars').children[1].listeners.click();
 assert.equal(p.get('personal-day').value,'2026-12-26');assert.equal(p.get('personal-reflection').value,'Unsaved');assert.deepEqual(JSON.parse(p.storage.get(key)),initial);
});
test('reflection stars appear after saving, disappear after deletion, and paginate',()=>{
 const days=Object.fromEntries(Array.from({length:13},(_,i)=>['2026-12-'+String(i+1).padStart(2,'0'),record('Saved')]));
 const p=setup({days,goals:[],media:[]});assert.equal(p.get('constellation-stars').children.length,12);assert.equal(p.get('constellation-page').textContent,'Page 1 of 2');
 p.get('constellation-older').listeners.click();assert.equal(p.get('constellation-stars').children.length,1);assert.equal(p.get('constellation-stars').children[0].textContent,'2026-12-01');
 p.get('constellation-stars').children[0].listeners.click();p.get('personal-delete').listeners.click();assert.equal(p.get('constellation-page').textContent,'Page 1 of 1');
 p.select('2026-12-26');p.get('personal-reflection').value='New lesson';p.submit('personal-form');assert.equal(p.get('constellation-count').textContent,'13 saved reflections');assert.equal(p.get('constellation-stars').children[0].textContent,'2026-12-26');
});
