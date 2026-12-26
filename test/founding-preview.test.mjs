import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {civilDawn} from '../src/founding-solar.mjs';
const html=readFileSync(new URL('../founding/index.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function renderAt(ms){const elements=new Map();const el=()=>({textContent:'',className:'',children:[],value:'2026-12-26',addEventListener(type,fn){this[type]=fn},setAttribute(){},replaceChildren(){this.children=[]},append(x){this.children.push(x)}});for(const match of html.matchAll(/\bid="([^"]+)"/g))elements.set(match[1],el());const document={getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id)},createElement:el};class Clock extends Date{constructor(...args){super(...(args.length?args:[ms]))}};vm.runInNewContext(script,{document,Date:Clock,Intl, setInterval(){}});return elements;}
test('standalone preview does not announce day one early',()=>{const dawn=+civilDawn('2026-12-26',-37.8136,144.9631);const before=renderAt(dawn-1000);assert.match(before.get('status').textContent,/Awaiting/);assert.equal(before.get('grid').children.length,28);assert.equal(before.get('grid').children.filter(x=>x.className.includes('active')).length,0);const after=renderAt(dawn);assert.equal(after.get('date').textContent,'01.01.01');assert.equal(after.get('grid').children.filter(x=>x.className.includes('active')).length,1);});
test('standalone preview advances on next dawn',()=>{const dawn=+civilDawn('2026-12-27',-37.8136,144.9631);assert.equal(renderAt(dawn-1000).get('date').textContent,'01.01.01');assert.equal(renderAt(dawn).get('date').textContent,'02.01.01');});

test('founding countdown displays remaining time and becomes a permanent founding marker',()=>{
 const dawn=+civilDawn('2026-12-26',-37.8136,144.9631);
 const before=renderAt(dawn-3661000);
 assert.equal(before.get('countdown').textContent,'01:01:01');
 assert.match(before.get('countdown-label').textContent,/Until Day One/);
 for(const ms of [dawn,dawn+1000,dawn+86400000]){
  const page=renderAt(ms);
  assert.equal(page.get('countdown').textContent,'01.01.01');
  assert.match(page.get('countdown-label').textContent,/has arrived/);
 }
});

test('date explorer maps founding, future and reflected dates and rejects invalid dates',()=>{
 const page=renderAt(+civilDawn('2026-12-26',-37.8136,144.9631));
 const date=page.get('explore-date');
 function select(v){date.value=v;date.change();}
 assert.equal(page.get('explore-forward').textContent,'01.01.01');
 select('2026-12-27');
 assert.equal(page.get('explore-forward').textContent,'02.01.01');
 assert.equal(page.get('explore-reverse').textContent,'28.13.00');
 assert.equal(page.get('explore-mirror').textContent,'2026-12-25');
 select('2027-01-23');
 assert.equal(page.get('explore-forward').textContent,'01.02.01');
 select('2027-12-25');
 assert.equal(page.get('explore-forward').textContent,'01.01.02');
 select('2026-02-30');
 assert.equal(page.get('explore-forward').textContent,'Choose a valid date');
 select('');
 assert.equal(page.get('explore-reverse').textContent,'—');
});

test('native month navigation preserves live date and crosses year boundaries',()=>{
 const page=renderAt(+civilDawn('2026-12-26',-37.8136,144.9631));
 assert.equal(page.get('month').textContent,'Month 1 · Year 1');
 assert.match(page.get('month-range').textContent,/2026-12-26.*2027-01-22/);
 page.get('month-next').click();
 assert.equal(page.get('month').textContent,'Month 2 · Year 1');
 assert.match(page.get('month-range').textContent,/2027-01-23.*2027-02-19/);
 assert.equal(page.get('date').textContent,'01.01.01');
 assert.equal(page.get('grid').children.filter(x=>x.className.includes('active')).length,0);
 page.get('month-today').click();
 assert.equal(page.get('grid').children.filter(x=>x.className.includes('active')).length,1);
 page.get('month-prev').click();
 assert.equal(page.get('month').textContent,'Month 13 · Year 0');
 page.get('month-today').click();
 assert.equal(page.get('month').textContent,'Month 1 · Year 1');
});

test('suggestion form prepares a reviewed public issue draft and rejects empty needs',()=>{
 const page=renderAt(+civilDawn('2026-12-26',-37.8136,144.9631));
 const form=page.get('suggestion-form');
 page.get('suggestion-category').value='Improvement';
 page.get('suggestion-title').value='  Annual overview  ';
 page.get('suggestion-need').value='Plan my year';
 page.get('suggestion-detail').value='Show all thirteen months';
 let prevented=false;
 form.submit({preventDefault(){prevented=true}});
 assert.equal(prevented,false);
 assert.equal(page.get('suggestion-issue-title').value,'[User suggestion] Annual overview');
 assert.match(page.get('suggestion-issue-body').value,/Plan my year/);
 assert.match(page.get('suggestion-issue-body').value,/Show all thirteen months/);
 assert.equal(page.get('suggestion-submit').disabled,false);
 page.get('suggestion-need').value='   ';
 form.submit({preventDefault(){prevented=true}});
 assert.equal(prevented,true);
});

test('standalone solar boundary matches app during Gregorian leap years',()=>{
 const source=script.match(/^function dawn\(iso\)\{.*\}$/m)[0];
 const dawn=vm.runInNewContext('const DAY=86400000,RAD=Math.PI/180,lat=-37.8136,lon=144.9631;'+source+';dawn',{Date,Math});
 for(const date of ['2028-02-29','2028-06-30','2028-12-31','2027-06-30'])assert.equal(+dawn(date),+civilDawn(date,-37.8136,144.9631),date);
});

test('standalone daily draft blocks leaving until saved',()=>{
 const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1],listeners=new Map(),map=new Map();
 let raw=null,fail=false;
 const el=()=>({value:'',children:[],listeners:{},setAttribute(){},replaceChildren(){this.children=[]},append(...x){this.children.push(...x)},addEventListener(k,f){this.listeners[k]=f;}}),
 document={getElementById(id){if(!map.has(id))map.set(id,el());return map.get(id)},createElement:el,createTextNode:String},
 window={addEventListener(k,f){listeners.set(k,f)},removeEventListener(k,f){if(listeners.get(k)===f)listeners.delete(k)}};
 document.getElementById('explore-date').value='2026-12-26';
 class FixedDate extends Date{constructor(...args){super(...(args.length?args:['2026-12-26T00:00:00Z']));}}
 vm.runInNewContext(source,{document,Date:FixedDate,localStorage:{getItem(){return raw},setItem(k,v){if(fail)throw Error('quota exceeded');raw=v}},URL,confirm:()=>false,window});
 assert.equal(listeners.has('beforeunload'),false);
 document.getElementById('personal-intention').value='work';
 document.getElementById('personal-intention').listeners.input();
 let prevented=false;
 listeners.get('beforeunload')?.({preventDefault(){prevented=true;}});
 assert.equal(prevented,true);
 fail=true;document.getElementById('personal-form').listeners.submit({preventDefault(){}});
 assert.equal(listeners.has('beforeunload'),true);assert.equal(raw,null);fail=false;
 document.getElementById('personal-form').listeners.submit({preventDefault(){}});
 assert.equal(listeners.has('beforeunload'),false);
 assert.equal(JSON.parse(raw).days['2026-12-26'].intention,'work');
});

test('standalone retains native coordinate labels when only reflected civil date is unsupported',()=>{
 const page=renderAt(+civilDawn('2026-12-26',-37.8136,144.9631));
 const input=page.get('explore-date');
 for(const [date,forward,reverse,mirror] of [
 ['0000-01-01','08.02.-2033','22.12.2034','4053-12-20'],
 ['4053-12-20','22.12.2034','08.02.-2033','0000-01-01'],
 ['4053-12-21','23.12.2034','07.02.-2033','Reflected civil date is outside the supported range.'],
 ['9999-12-31','28.03.8001','02.11.-8000','Reflected civil date is outside the supported range.']]){
  input.value=date;input.change();
  assert.equal(page.get('explore-forward').textContent,forward);
  assert.equal(page.get('explore-reverse').textContent,reverse);
  assert.equal(page.get('explore-mirror').textContent,mirror);
 }
 input.value='2026-02-30';input.change();assert.equal(page.get('explore-forward').textContent,'Choose a valid date');
});

test('standalone warns for every pending planner draft independently',()=>{
 const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1],listeners=new Map(),map=new Map();
 let raw=null,fail=false;
 const el=()=>({value:'',children:[],listeners:{},setAttribute(){},replaceChildren(){this.children=[]},append(...x){this.children.push(...x)},addEventListener(k,f){this.listeners[k]=f;}}),
 document={getElementById(id){if(!map.has(id))map.set(id,el());return map.get(id)},createElement:el,createTextNode:String},
 window={addEventListener(k,f){listeners.set(k,f)},removeEventListener(k,f){if(listeners.get(k)===f)listeners.delete(k)}};
 document.getElementById('explore-date').value='2026-12-26';
 class FixedDate extends Date{constructor(...args){super(...(args.length?args:['2026-12-26T00:00:00Z']));}}
 vm.runInNewContext(source,{document,Date:FixedDate,localStorage:{getItem(){return raw},setItem(k,v){if(fail)throw Error('quota exceeded');raw=v}},URL,confirm:()=>false,window});
 const field=(id,value)=>{const el=document.getElementById(id);el.value=value;el.listeners.input?.();};
 const submit=id=>document.getElementById(id).listeners.submit({preventDefault(){}});
 const pending=()=>listeners.has('beforeunload');
 assert.equal(pending(),false);field('personal-goal','goal');assert.equal(pending(),true);
 fail=true;submit('personal-goal-form');assert.equal(pending(),true);fail=false;submit('personal-goal-form');assert.equal(pending(),false);
 const entry=document.getElementById('personal-goals').children[0].children.find(x=>x.className==='milestone-entry');
 const inp=entry.children[0];inp.value='milestone';inp.listeners.input();assert.equal(pending(),true);entry.children[1].listeners.click();assert.equal(pending(),false);
 assert.equal(JSON.parse(raw).goals[0].milestones[0].title,'milestone');
 field('personal-media-title','source');assert.equal(pending(),true);field('personal-media-url','https://example.com/');submit('personal-media-form');assert.equal(pending(),false);
 field('journey-cadence','9');assert.equal(pending(),true);field('personal-intention','day');submit('journey-form');assert.equal(pending(),true);submit('personal-form');assert.equal(pending(),false);
});
test('whole-life choices and grounding draft are independent and session-only',()=>{
 const source=html.match(/<script id="whole-life-session">([\s\S]*?)<\/script>/)[1];
 const els=new Map(),listeners=new Set(); let calls=0,approveClear=false;
 const el=k=>{if(!els.has(k))els.set(k,{value:'restored',checked:true,events:{},addEventListener(k,v){this.events[k]=v;}});return els.get(k);};
 const get=k=>el('whole-life-'+k);
 vm.runInNewContext(source,{document:{getElementById:el},confirm:()=>approveClear,window:{addEventListener(k,v){if(k==='beforeunload')listeners.add(v);},removeEventListener(k,v){if(k==='beforeunload')listeners.delete(v);}},localStorage:{getItem(){calls++;throw Error()},setItem(){calls++;throw Error()}},fetch(){calls++;throw Error()}});
 assert.equal(listeners.size,0);assert.equal(get('flourish').checked,false);assert.equal(get('struggle').checked,false);assert.equal(get('event').value,'');
 get('flourish').checked=true;get('struggle').checked=true;get('event').value='example';get('event').events.input();assert.equal(listeners.size,1);
 let prevented=false;[...listeners][0]({preventDefault(){prevented=true;}});assert.equal(prevented,true);
 get('clear-modes').events.click();assert.equal(get('flourish').checked,false);assert.equal(get('struggle').checked,false);assert.equal(get('event').value,'example');assert.equal(listeners.size,1);
 get('clear-worksheet').events.click();assert.equal(get('event').value,'example');
 approveClear=true;get('clear-worksheet').events.click();assert.equal(get('event').value,'');assert.equal(listeners.size,0);assert.equal(calls,0);
});
test('standalone low-demand view hides optional panels without losing drafts',()=>{
 const source=html.match(/<script id="whole-life-session">([\s\S]*?)<\/script>/)[1];
 const ids=['whole-life-goal-tile','whole-life-media-tile','whole-life-goal-prompt','whole-life-goal-overview','whole-life-media-overview','personal-goal-form','personal-media-form'];
 const els=new Map(),guards=new Set();let calls=0;
 const el=id=>{if(!els.has(id))els.set(id,{checked:true,hidden:false,value:'restored',events:{},addEventListener(k,v){this.events[k]=v;}});return els.get(id);};
 const get=id=>el('whole-life-'+id);for(const id of ids)el(id).value='untouched';
 vm.runInNewContext(source,{document:{getElementById:el},window:{addEventListener(k,v){guards.add(v);},removeEventListener(k,v){guards.delete(v);}},confirm:()=>true,localStorage:{getItem(){calls++;throw Error()},setItem(){calls++;throw Error()}},fetch(){calls++;throw Error()}});
 assert.equal(get('low-demand').checked,false);for(const id of ids)assert.equal(el(id).hidden,false);
 get('event').value='worksheet';get('event').events.input();assert.equal(guards.size,1);
 get('low-demand').checked=true;get('low-demand').events.change();for(const id of ids){assert.equal(el(id).hidden,true);assert.equal(el(id).value,'untouched');}
 assert.equal(el('personal-form').hidden,false);assert.equal(el('calendar').hidden,false);assert.equal(el('local-ai-stop').hidden,false);
 get('clear-modes').events.click();assert.equal(get('low-demand').checked,true);assert.equal(get('event').value,'worksheet');assert.equal(guards.size,1);
 get('low-demand').checked=false;get('low-demand').events.change();for(const id of ids){assert.equal(el(id).hidden,false);assert.equal(el(id).value,'untouched');}
 assert.equal(calls,0);
});

test('standalone defaults daily plan to current Melbourne civil date, not founding explorer date',()=>{
 const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1],map=new Map();
 let raw=JSON.stringify({days:{'2026-12-26':{intention:'founding day',actions:'',reflection:'',next:''}},goals:[],media:[]});
 const el=()=>({value:'',children:[],listeners:{},setAttribute(){},replaceChildren(){this.children=[]},append(...x){this.children.push(...x)},addEventListener(k,f){this.listeners[k]=f;}}),document={getElementById(id){if(!map.has(id))map.set(id,el());return map.get(id)},createElement:el,createTextNode:String};
 document.getElementById('explore-date').value='2026-12-26';
 class FixedDate extends Date{constructor(...args){super(...(args.length?args:['2027-01-02T13:30:00Z']));}}
 vm.runInNewContext(source,{document,Date:FixedDate,localStorage:{getItem(){return raw},setItem(k,v){raw=v}},URL,confirm:()=>false,window:{addEventListener(){},removeEventListener(){}}});
 assert.equal(document.getElementById('personal-day').value,'2027-01-03');assert.equal(document.getElementById('personal-intention').value,'');assert.equal(document.getElementById('explore-date').value,'2026-12-26');
 document.getElementById('personal-intention').value='today';document.getElementById('personal-intention').listeners.input();document.getElementById('personal-form').listeners.submit({preventDefault(){}});
 assert.equal(JSON.parse(raw).days['2027-01-03'].intention,'today');assert.equal(JSON.parse(raw).days['2026-12-26'].intention,'founding day');
});
