import {test} from 'node:test';
import assert from 'node:assert/strict';
import {toOffset,fromOffset,mirror} from '../src/coordinates.mjs';
test('reference and crossings',()=>{assert.equal(toOffset('2026-12-26'),0);assert.equal(fromOffset(-1),'2026-12-25');assert.equal(fromOffset(1),'2026-12-27');});
test('round trips and mirror',()=>{for(let n=-146097;n<=146097;n++){assert.equal(toOffset(fromOffset(n)),n);assert.equal(mirror(mirror(n)),n);}});
test('invalid dates',()=>{for(const d of ['2026-02-29','2026-13-01','2026-01-32'])assert.throws(()=>toOffset(d));});
