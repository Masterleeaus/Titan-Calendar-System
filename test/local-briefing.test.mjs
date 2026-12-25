import test from 'node:test';
import assert from 'node:assert/strict';
import {appointmentBriefing,journeyReviewCount} from '../src/local-briefing.mjs';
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
