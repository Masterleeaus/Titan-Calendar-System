import {test} from 'node:test';
import assert from 'node:assert/strict';
import {decisionRecord,outcomeRecord,lessonRecord,reflectionRecordVisible,reflectionDateLabel} from '../src/reflection-records.mjs';
import {civilDate,civilOffset} from '../src/core.mjs';
const d=decisionRecord({id:'d',eventDay:-1,recordedAt:'2026-12-26T00:00:00Z',reasoning:'Compare routines',expectation:'A',tags:['work','work',' '],sensitive:true});
test('decision snapshot preserves original expectation and normalises tags',()=>{assert.equal(d.expectation,'A');assert.deepEqual(d.tags,['work']);assert.throws(()=>decisionRecord({...d,eventDay:NaN}));});
test('outcomes must reference source decision',()=>{assert.throws(()=>outcomeRecord(d,{decisionId:'other'}));const o=outcomeRecord(d,{id:'o',decisionId:'d',observed:'B',observedDay:1,recordedAt:'2026-12-27T00:00:00Z'});assert.equal(o.observed,'B');assert.equal(d.expectation,'A');});
test('lesson requires matching outcome and inherits sensitivity',()=>{const o=outcomeRecord(d,{id:'o',decisionId:'d',observed:'B',observedDay:1,recordedAt:'2026-12-27T00:00:00Z'});assert.throws(()=>lessonRecord(d,o,{outcomeId:'other'}));assert.equal(lessonRecord(d,o,{id:'l',outcomeId:'o',lesson:'Revise routine',recordedAt:'2026-12-27T00:00:00Z'}).sensitive,true);});

test('sensitivity is explicit and malformed flags fail closed',()=>{
 const {sensitive:_,...legacy}=d;
 const o=outcomeRecord(d,{id:'o',decisionId:'d',observed:'B',observedDay:1,recordedAt:'2026-12-27T00:00:00Z'});
 const l={id:'l',decisionId:'d',outcomeId:'o',lesson:'Revise routine',recordedAt:'2026-12-27T00:00:00Z'};
 for(const value of [true,false]){
  const source=decisionRecord({...legacy,sensitive:value});
  assert.equal(source.sensitive,value);
  assert.equal(lessonRecord(source,o,l).sensitive,value);
 }
 assert.equal(decisionRecord(legacy).sensitive,false);
 assert.equal(lessonRecord(legacy,o,l).sensitive,false);
 for(const value of [undefined,null,0,1,'false','true',[],{}]){
  assert.throws(()=>decisionRecord({...legacy,sensitive:value}),/Invalid sensitivity/);
  assert.throws(()=>lessonRecord({...legacy,sensitive:value},o,l),/Invalid sensitivity/);
 }
});


test('stored malformed sensitivity never becomes visible even on reveal',()=>{
 const {sensitive:_,...legacy}=d;
 assert.equal(reflectionRecordVisible(legacy),true);
 assert.equal(reflectionRecordVisible({...legacy,sensitive:false}),true);
 assert.equal(reflectionRecordVisible(d),false);
 assert.equal(reflectionRecordVisible(d,true),true);
 assert.equal(reflectionRecordVisible(d,'true'),false);
 for(const value of [undefined,null,0,1,'','false','true',[],{}]){
  const bad={...legacy,sensitive:value};
  assert.equal(reflectionRecordVisible(bad,false),false);
  assert.equal(reflectionRecordVisible(bad,true),false);
 }
 for(const bad of [null,undefined,[],1,'record'])assert.equal(reflectionRecordVisible(bad,true),false);
});
test('journal displays unavailable dates instead of crashing on retained coordinates',()=>{
 const old=decisionRecord({...d,eventDay:Number.MAX_SAFE_INTEGER});
 const o=outcomeRecord(old,{id:'o',decisionId:old.id,observed:'B',observedDay:-Number.MAX_SAFE_INTEGER,recordedAt:'2026-12-27T00:00:00Z'});
 assert.throws(()=>civilDate(old.eventDay),RangeError);assert.throws(()=>civilDate(o.observedDay),RangeError);
 assert.equal(reflectionDateLabel(old.eventDay),'Civil date unavailable');assert.equal(reflectionDateLabel(o.observedDay),'Civil date unavailable');
 for(const date of ['0000-01-01','2026-12-26','9999-12-31'])assert.equal(reflectionDateLabel(civilOffset(date)),date);
 for(const x of [null,'0',undefined,NaN,1.5,Infinity])assert.equal(reflectionDateLabel(x),'Civil date unavailable');
 assert.equal(old.eventDay,Number.MAX_SAFE_INTEGER);
});
