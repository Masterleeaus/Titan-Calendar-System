import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {journeyCoordinate} from '../src/journey-coordinate.mjs';
const html=readFileSync(new URL('../founding/index.html',import.meta.url),'utf8');
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1];
const key='ih.founding.planner.v1';
function setup(initial,existingStorage){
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
 vm.runInNewContext(script,{document,localStorage,Date:FixedDate,URL,window,confirm:()=>true});
 const submit=(id)=>get(id).listeners.submit({preventDefault(){}});
 const select=date=>{get('personal-day').value=date;get('personal-day').listeners.change()};
 return {get,storage,submit,select};
}
const old={days:{'2026-12-26':{intention:'Learn',actions:'',reflection:'',next:''}},goals:[{title:'Read',done:false}],media:[{title:'Source',url:'https://example.com/'}]};
test('journey settings migrate lazily and do not modify existing private records',()=>{
 const p=setup(old);
 assert.equal(p.get('journey-day').textContent,'—');
 assert.deepEqual(JSON.parse(p.storage.get(key)),old);
 p.get('journey-start').value='2026-12-20';p.get('journey-cadence').value='7';p.submit('journey-form');
 assert.equal(p.get('journey-day').textContent,'7');assert.equal(p.get('journey-review').textContent,'1 day');
 assert.deepEqual(JSON.parse(p.storage.get(key)),{...old,journey:{startDate:'2026-12-20',cadenceDays:7}});
 const reload=setup(undefined,p.storage);assert.equal(reload.get('journey-day').textContent,'7');
 reload.get('journey-clear').listeners.click();assert.deepEqual(JSON.parse(p.storage.get(key)),old);
});
test('visual journey matches the canonical independent coordinate on pre-start, first and review days',()=>{
 const p=setup({...old,journey:{startDate:'2026-12-26',cadenceDays:7}});
 for(const d of ['2026-12-25','2026-12-26','2027-01-01','2027-01-02','2027-01-03','2028-02-29']){
  p.select(d);const c=journeyCoordinate('2026-12-26',d,7);
  assert.equal(p.get('journey-day').textContent,c.dayNumber===null?'Not started':String(c.dayNumber));
  assert.equal(p.get('journey-progress').value,c.dayOffset<0?0:c.reviewDue?7:c.dayOffset%7);
 }
});
test('invalid or concurrent journey changes cannot overwrite saved settings',()=>{
 const p=setup({...old,journey:{startDate:'2026-12-26',cadenceDays:7}});
 const before=p.storage.get(key);p.get('journey-cadence').value='1.5';p.submit('journey-form');assert.equal(p.storage.get(key),before);
 const latest={...old,journey:{startDate:'2026-12-26',cadenceDays:14}};p.storage.set(key,JSON.stringify(latest));p.get('journey-cadence').value='28';p.submit('journey-form');assert.deepEqual(JSON.parse(p.storage.get(key)),latest);assert.match(p.get('personal-status').textContent,/changed in another tab/);
});

test('unknown private day and journey fields are retained, never silently overwritten or deleted',()=>{
 const original={...old,days:{'2026-12-26':{...old.days['2026-12-26'],future:{evidence:'retain'}}},journey:{startDate:'2026-12-20',cadenceDays:7,future:{source:'retain'}}};
 const p=setup(original),before=p.storage.get(key);
 p.get('personal-intention').value='Changed';p.get('personal-intention').listeners.input();p.submit('personal-form');
 assert.equal(p.storage.get(key),before);assert.match(p.get('personal-status').textContent,/Unsupported saved record fields/);
 assert.equal(p.get('personal-intention').value,'Changed');
 p.get('personal-delete').listeners.click();assert.equal(p.storage.get(key),before);
 p.get('journey-cadence').value='14';p.submit('journey-form');assert.equal(p.storage.get(key),before);
 p.get('journey-clear').listeners.click();assert.equal(p.storage.get(key),before);
 p.get('personal-goal').value='Unrelated goal';p.submit('personal-goal-form');const saved=JSON.parse(p.storage.get(key));
 assert.deepEqual(saved.days,original.days);assert.deepEqual(saved.journey,original.journey);assert.equal(saved.goals.length,2);
});

test('saved media removal rejects stale, unfamiliar or duplicate rows and leaves other data intact',()=>{
 const source=old.media[0],remove=p=>p.get('personal-media-list').children[0].children.at(-1).listeners.click();
 const p=setup(old),latest={...old,media:[{...source,title:'Changed elsewhere'}]};p.storage.set(key,JSON.stringify(latest));remove(p);assert.deepEqual(JSON.parse(p.storage.get(key)),latest);assert.match(p.get('personal-status').textContent,/changed in another tab/);
 for(const media of [[{...source,future:{provenance:'retain'}}],[source,source]]){const q=setup({...old,media}),before=q.storage.get(key);remove(q);assert.equal(q.storage.get(key),before);}
 const r=setup(old);remove(r);assert.deepEqual(JSON.parse(r.storage.get(key)),{...old,media:[]});
});
