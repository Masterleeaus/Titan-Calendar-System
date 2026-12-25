import {test} from 'node:test';
import assert from 'node:assert/strict';
import {decisionRecord,outcomeRecord,lessonRecord} from '../src/reflection-records.mjs';
const d=decisionRecord({id:'d',eventDay:-1,recordedAt:'2026-12-26T00:00:00Z',reasoning:'Compare routines',expectation:'A',tags:['work','work',' '],sensitive:true});
test('decision snapshot preserves original expectation and normalises tags',()=>{assert.equal(d.expectation,'A');assert.deepEqual(d.tags,['work']);assert.throws(()=>decisionRecord({...d,eventDay:NaN}));});
test('outcomes must reference source decision',()=>{assert.throws(()=>outcomeRecord(d,{decisionId:'other'}));const o=outcomeRecord(d,{id:'o',decisionId:'d',observed:'B',observedDay:1,recordedAt:'2026-12-27T00:00:00Z'});assert.equal(o.observed,'B');assert.equal(d.expectation,'A');});
test('lesson requires matching outcome and inherits sensitivity',()=>{const o=outcomeRecord(d,{id:'o',decisionId:'d',observed:'B',observedDay:1,recordedAt:'2026-12-27T00:00:00Z'});assert.throws(()=>lessonRecord(d,o,{outcomeId:'other'}));assert.equal(lessonRecord(d,o,{id:'l',outcomeId:'o',lesson:'Revise routine',recordedAt:'2026-12-27T00:00:00Z'}).sensitive,true);});
