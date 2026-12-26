import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../founding/index.html',import.meta.url),'utf8');
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1];
const key='ih.founding.planner.v1';
function setup(initial,existingStorage,confirmDiscard=true){
 const elements=new Map();let focused=null;
 const element=()=>({textContent:'',value:'',style:{},children:[],listeners:{},addEventListener(k,fn){this.listeners[k]=fn},replaceChildren(){this.children=[]},append(...x){this.children.push(...x)},setAttribute(k,v){this[k]=v},focus(){focused=this}});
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
 return {get,storage,submit,select,focused:()=>focused};
}
const initial={days:{},goals:[{title:'Learn',done:false}],media:[]};
function card(p){return p.get('personal-goals').children[0];}
function entry(p){return card(p).children[5];}
function add(p,title){const e=entry(p);e.children[0].value=title;e.children[1].listeners.click();}
test('legacy goals remain unchanged until edited; milestones drive real progress',()=>{
 const p=setup(initial);assert.deepEqual(JSON.parse(p.storage.get(key)),initial);
 add(p,'Read a chapter');add(p,'Write a note');
 assert.equal(card(p).children[1].textContent,'0 of 2 milestones completed');
 let first=card(p).children[4].children[0].children[0].children[0];first.checked=true;first.listeners.change();
 assert.equal(card(p).children[2].value,1);assert.equal(card(p).children[2].max,2);
 assert.equal(card(p).children[3].children[0].className,'milestone-node complete');
 assert.equal(JSON.parse(p.storage.get(key)).goals[0].done,false);
 const reload=setup(undefined,p.storage);assert.equal(card(reload).children[1].textContent,'1 of 2 milestones completed');
 const goal=card(reload).children[0].children[0];goal.checked=true;goal.listeners.change();
 assert.equal(reload.get('horizon-goals').textContent,'1 / 1');
 assert.equal(card(reload).children[2].value,1);
});
test('removing a step preserves the goal and removal of goal respects cancellation',()=>{
 const p=setup(initial,undefined,false);add(p,'First');add(p,'Second');
 card(p).children[4].children[0].children[1].listeners.click();
 assert.deepEqual(JSON.parse(p.storage.get(key)).goals[0].milestones,[{title:'Second',done:false}]);
 card(p).children[6].listeners.click();assert.equal(JSON.parse(p.storage.get(key)).goals.length,1);
});
test('invalid and stale milestone changes cannot overwrite saved goals',()=>{
 const p=setup(initial);const before=p.storage.get(key);add(p,'   ');assert.equal(p.storage.get(key),before);
 const other={...initial,goals:[{title:'Different goal',done:false}]};p.storage.set(key,JSON.stringify(other));
 add(p,'Do not attach to wrong goal');assert.deepEqual(JSON.parse(p.storage.get(key)),other);
 assert.match(p.get('personal-status').textContent,/changed in another tab/);
});

test('drafts survive goal edits and unrelated redraws, focus is restored',()=>{
 const p=setup({...initial,goals:[{title:'Same',done:false},{title:'Same',done:false}]});
 const cards=()=>p.get('personal-goals').children,entry=i=>cards()[i].children[5],input=i=>entry(i).children[0],check=i=>cards()[i].children[0].children[0];
 input(0).value='Draft A';input(1).value='Draft B';check(1).checked=true;check(1).listeners.change();
 assert.equal(input(0).value,'Draft A');assert.equal(input(1).value,'Draft B');assert.equal(p.focused(),check(1));
 entry(1).children[1].listeners.click();assert.equal(input(0).value,'Draft A');assert.equal(input(1).value,'');assert.equal(p.focused(),input(1));
 cards()[1].children[6].listeners.click();assert.equal(input(0).value,'Draft A');assert.equal(p.focused(),p.get('personal-goal'));
 p.get('personal-goal').value='Third';p.submit('personal-goal-form');assert.equal(input(0).value,'Draft A');
 const current=input(0);p.get('journey-start').value='2026-12-26';p.get('journey-cadence').value='7';p.submit('journey-form');assert.equal(input(0),current);
});

test('unrelated save after another tab replaces a goal keeps draft and refuses stale attachment',()=>{
 const p=setup(initial);entry(p).children[0].value='Unsaved step';
 p.storage.set(key,JSON.stringify({...initial,goals:[{title:'Replacement',done:false}]}));
 p.get('journey-start').value='2026-12-26';p.get('journey-cadence').value='7';p.submit('journey-form');
 assert.equal(entry(p).children[0].value,'Unsaved step');
 assert.match(p.get('personal-status').textContent,/copy unsaved milestones/);
 entry(p).children[1].listeners.click();
 assert.equal(entry(p).children[0].value,'Unsaved step');
 assert.deepEqual(JSON.parse(p.storage.get(key)).goals,[{title:'Replacement',done:false}]);
});
