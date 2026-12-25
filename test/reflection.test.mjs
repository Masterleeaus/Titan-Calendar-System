import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewDates,selectReviews,compareExpectation,proposeApplication} from '../src/reflection.mjs';
test('independent horizons',()=>{assert.deepEqual(reviewDates(-2,[7,1,7]),[-1,5]);assert.throws(()=>reviewDates(0,[0]));});
test('due and contextual retrieval with stable deduplication',()=>{const rows=[{id:'b',tags:['work']},{id:'a',dueDay:3},{id:'a',dueDay:3},{id:'c',dueDay:9}];assert.deepEqual(selectReviews(rows,{today:5,tags:['work']}).map(r=>r.id),['a','b']);});
test('privacy, pause and snooze',()=>{const rows=[{id:'s',dueDay:0,sensitive:true},{id:'d',dueDay:0,deleted:true},{id:'x',dueDay:0,suppressed:true},{id:'z',dueDay:0,snoozeUntil:8},{id:'t',dueDay:0,tags:['private']},{id:'ok',dueDay:0}];assert.deepEqual(selectReviews(rows,{today:4,excludedTags:['private']}).map(r=>r.id),['ok']);assert.deepEqual(selectReviews(rows,{today:4,paused:true}),[]);});
test('outcome comparison preserves expectation',()=>{const s=Object.freeze({id:'1',expectation:'A'});assert.deepEqual(compareExpectation(s,{decisionId:'1',observed:'B'}),{decisionId:'1',expectation:'A',observed:'B',status:'awaiting-user-assessment'});assert.throws(()=>compareExpectation(s,{decisionId:'2'}));});
test('application requires approval',()=>{assert.equal(proposeApplication('lesson',' Try again ').status,'awaiting-approval');assert.throws(()=>proposeApplication('','x'));});
