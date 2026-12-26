import test from 'node:test';
import assert from 'node:assert/strict';
import {appointmentBriefing,journeyReviewCount,watchBriefingClock} from '../src/local-briefing.mjs';
const now=Date.parse('2026-12-26T00:00:00.000Z');
const event=(id,start,end)=>({id,title:'Private appointment',start,end,allDay:false});
const rows=[event('a','2026-12-25T23:59:00.000Z','2026-12-26T00:01:00.000Z'),event('b','2026-12-25T23:00:00.000Z','2026-12-26T00:00:00.000Z'),event('c','2026-12-26T01:00:00.000Z','2026-12-26T02:00:00.000Z'),event('d','2026-12-26T01:00:00.001Z','2026-12-26T02:00:00.000Z'),{id:'e',title:'Private day',start:'2026-12-26',allDay:true}];
test('UTC briefing uses half-open intervals, exact hour boundary and privacy-safe fields',()=>{
 assert.deepEqual(appointmentBriefing(rows,now),{date:'2026-12-26',allDay:1,ongoing:1,startingSoon:1,nextStart:'2026-12-26T01:00:00.000Z'});
 assert.equal(appointmentBriefing(rows,now+3600000).ongoing,1);
 assert.equal(appointmentBriefing(rows,now+3600000).startingSoon,1);
 assert.deepEqual(appointmentBriefing([],now),{date:'2026-12-26',allDay:0,ongoing:0,startingSoon:0,nextStart:null});
 assert.throws(()=>appointmentBriefing([rows[0],rows[0]],now));
 assert.throws(()=>appointmentBriefing([{...rows[0],future:true}],now));
 assert.throws(()=>appointmentBriefing(rows,NaN));
});
const j={id:'j',name:'Private journey',startDate:'2026-12-26',purpose:'',reviewEvery:7,status:'active'};
test('journey counts include only active due cadence on selected date',()=>{
 assert.equal(journeyReviewCount([j,{...j,id:'arch',status:'archived'}],'2027-01-02'),1);
 assert.equal(journeyReviewCount([j],'2026-12-26'),0);
 assert.equal(journeyReviewCount([j],'2026-12-25'),0);
 assert.equal(journeyReviewCount([j],'2027-01-03'),0);
 assert.throws(()=>journeyReviewCount([j,j],'2027-01-02'));
 assert.throws(()=>journeyReviewCount([{...j,reviewEvery:0}],'2027-01-02'));
});

test('open reminder clock samples immediately, on foreground return, and cleans up',()=>{
 const target=()=>{const listeners=new Map();return {listeners,addEventListener:(type,fn)=>listeners.set(type,fn),removeEventListener:(type,fn)=>{assert.equal(listeners.get(type),fn);listeners.delete(type)}}};
 const win=target(),doc=target();let tick,cleared;const values=[];let now=10;
 win.setInterval=(fn,ms)=>{assert.equal(ms,30000);tick=fn;return 4};win.clearInterval=id=>{cleared=id};doc.visibilityState='visible';
 const stop=watchBriefingClock(win,doc,n=>values.push(n),()=>now);
 now=20;tick();doc.visibilityState='hidden';now=30;doc.listeners.get('visibilitychange')();
 doc.visibilityState='visible';now=40;doc.listeners.get('visibilitychange')();now=50;win.listeners.get('focus')();
 assert.deepEqual(values,[10,20,40,50]);stop();assert.equal(cleared,4);assert.equal(win.listeners.size,0);assert.equal(doc.listeners.size,0);
});
