import test from 'node:test';
import assert from 'node:assert/strict';
import {dueLessons,inspectDueLessons} from '../src/reinforcement.mjs';
const rows=[{date:'2026-12-25',lesson:'Prepare early'},{date:'2026-12-31',lesson:'Rest'},{date:'2027-01-01',lesson:'Today'},{date:'2027-01-02',lesson:'Future'}];
test('retrieve one and seven day lessons only',()=>assert.deepEqual(dueLessons(rows,'2027-01-01').map(x=>x.lesson),['Rest','Prepare early']));
test('custom cadence',()=>assert.equal(dueLessons(rows,'2027-01-01',[7]).length,1));
test('reject invalid cadence',()=>assert.throws(()=>dueLessons(rows,'2027-01-01',[0])));
test('invalid and private rows do not stop or expose valid due lessons',()=>{
 const valid={date:'2026-12-31',lesson:'valid',tomorrow:'not needed'};
 const saved=[valid,{date:'bad-date',lesson:'malformed'},null,{date:'2026-12-31',lesson:'private',sensitive:true},{date:'2026-12-31',lesson:'malformed flag',sensitive:undefined},{date:'2026-12-31',lesson:'explicit public',sensitive:false}];
 assert.deepEqual(inspectDueLessons(saved,'2027-01-01'),{rows:[{date:'2026-12-31',lesson:'valid',age:1},{date:'2026-12-31',lesson:'explicit public',age:1}],skipped:4});
 assert.equal(saved[0],valid);
 assert.equal(saved[0].tomorrow,'not needed');
});
test('invalid selected date remains an error',()=>assert.throws(()=>inspectDueLessons([],'bad-date')));
