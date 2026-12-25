import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {civilOffset,nativeDate,formatNative} from '../src/core.mjs';
const html=readFileSync(new URL('../founding/index.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function renderAt(iso){
 const elements=new Map();
 const element=()=>({textContent:'',value:'2026-12-26',children:[],listeners:{},addEventListener(k,fn){this.listeners[k]=fn},replaceChildren(){this.children=[]},append(x){this.children.push(x)},setAttribute(k,v){this[k]=v}});
 const document={getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element};
 class Clock extends Date {constructor(...args){super(...(args.length?args:[iso]))}}
 vm.runInNewContext(script,{Date:Clock,Intl,document,setInterval(){}});
 return elements;
}
test('founding preview does not announce day one before dawn',()=>{const e=renderAt('2026-12-25T16:00:00Z');assert.match(e.get('status').textContent,/Awaiting/);assert.equal(e.get('grid').children.length,28);assert.equal(e.get('grid').children.filter(x=>x['aria-current']).length,0)});
test('day one after Melbourne dawn',()=>{const e=renderAt('2026-12-25T20:00:00Z');assert.equal(e.get('date').textContent,'01.01.01');assert.equal(e.get('grid').children[0]['aria-current'],'date')});
test('second day after next dawn',()=>assert.equal(renderAt('2026-12-26T20:00:00Z').get('date').textContent,'02.01.01'));
test('month rollover',()=>assert.equal(renderAt('2027-01-22T20:00:00Z').get('date').textContent,'01.02.01'));
test('last native day of year one',()=>assert.equal(renderAt('2027-12-23T20:00:00Z').get('date').textContent,'28.13.01'));
test('364-day year rollover',()=>assert.equal(renderAt('2027-12-24T20:00:00Z').get('date').textContent,'01.01.02'));
test('founding dawn transition within two seconds of modelled boundary',()=>{assert.match(renderAt('2026-12-25T18:25:40Z').get('status').textContent,/Awaiting/);assert.equal(renderAt('2026-12-25T18:25:42Z').get('date').textContent,'01.01.01')});


test('founding converter and month navigation remain functional',()=>{const e=renderAt('2026-12-25T20:00:00Z');assert.equal(e.get('explore-forward').textContent,'01.01.01');e.get('month-next').listeners.click();assert.match(e.get('month').textContent,/Month 2/);e.get('month-today').listeners.click();assert.match(e.get('month').textContent,/Month 1/)});

test('standalone explorer agrees with the current application chronology on both sides of the epoch',()=>{
 const e=renderAt('2026-12-25T20:00:00Z');
 for(const date of ['2024-12-28','2025-12-27','2026-12-25','2026-12-26','2026-12-27','2027-12-24','2027-12-25','2028-02-29']){
  const n=civilOffset(date);
  e.get('explore-date').value=date;
  e.get('explore-date').listeners.change();
  assert.equal(e.get('explore-forward').textContent,formatNative(nativeDate(n)),date);
  assert.equal(e.get('explore-reverse').textContent,formatNative(nativeDate(-n)),date);
 }
 e.get('month-prev').listeners.click();
 assert.equal(e.get('month').textContent,'Month 13 · Year '+nativeDate(-1).year);
});

test('interactive year wheel selects a month and its day buttons populate the date explorer',()=>{
 const e=renderAt('2026-12-25T20:00:00Z');
 e.get('cycle-month-13').listeners.click();
 assert.equal(e.get('month').textContent,'Month 13 · Year 1');
 assert.equal(e.get('cycle-month-13')['aria-pressed'],'true');
 assert.equal(e.get('cycle-month-1')['aria-pressed'],'false');
 e.get('grid').children[27].listeners.click();
 assert.equal(e.get('explore-forward').textContent,'28.13.01');
 e.get('month-today').listeners.click();
 assert.equal(e.get('cycle-month-1')['aria-pressed'],'true');
});
test('reflection slider updates both calendar directions without changing the current day',()=>{
 const e=renderAt('2026-12-25T20:00:00Z');
 const slider=e.get('mirror-slider');
 slider.value='1';slider.listeners.input();
 assert.equal(e.get('explore-forward').textContent,'02.01.01');
 assert.equal(e.get('explore-reverse').textContent,'28.13.00');
 assert.match(e.get('mirror-distance').textContent,/1 day after/);
 assert.equal(e.get('date').textContent,'01.01.01');
 slider.value='-364';slider.listeners.input();
 assert.equal(e.get('explore-forward').textContent,'01.01.00');
 assert.equal(e.get('explore-reverse').textContent,'01.01.02');
});

test('live observatory uses 364-day year and real dawn boundaries',()=>{
 const e=renderAt('2026-12-25T20:00:00Z');
 assert.equal(e.get('horizon-year-label').textContent,'Day 1 of 364');
 assert.match(e.get('solar-percent').textContent,/^\d+%$/);
 assert.match(e.get('horizon-next-month-date').textContent,/2027-01-23/);
 assert.match(e.get('horizon-next-month').textContent,/^27d /);
 const before=renderAt('2026-12-25T16:00:00Z');
 assert.equal(before.get('horizon-year-label').textContent,'Founding not yet begun');
 assert.match(before.get('horizon-next-month-date').textContent,/2026-12-26/);
 const yearTwo=renderAt('2027-12-24T20:00:00Z');
 assert.equal(yearTwo.get('horizon-year-label').textContent,'Day 1 of 364');
});
test('reflection orbit markers remain symmetric around the founding date',()=>{
 const e=renderAt('2026-12-25T20:00:00Z');
 const slider=e.get('mirror-slider');
 for(const n of [-364,-182,0,182,364]){
  slider.value=String(n);slider.listeners.input();
  const past=e.get('mirror-past-dot'),future=e.get('mirror-future-dot');
  assert.equal(Number(past.cx)+Number(future.cx),320);
  assert.equal(past.cy,future.cy);
 }
});
