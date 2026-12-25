import test from 'node:test';
import assert from 'node:assert/strict';
import {dueLessons} from '../src/reinforcement.mjs';
const rows=[{date:'2026-12-25',lesson:'Prepare early'},{date:'2026-12-31',lesson:'Rest'},{date:'2027-01-01',lesson:'Today'},{date:'2027-01-02',lesson:'Future'}];
test('retrieve one and seven day lessons only',()=>assert.deepEqual(dueLessons(rows,'2027-01-01').map(x=>x.lesson),['Rest','Prepare early']));
test('custom cadence',()=>assert.equal(dueLessons(rows,'2027-01-01',[7]).length,1));
test('reject invalid cadence',()=>assert.throws(()=>dueLessons(rows,'2027-01-01',[0])));
