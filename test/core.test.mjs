import {test} from 'node:test';
import assert from 'node:assert/strict';
import {civilOffset,civilDate,pairedOffsets,nativeObservances} from '../src/core.mjs';
test('reference and reflection',()=>{assert.equal(civilOffset('2026-12-25'),0);assert.deepEqual(pairedOffsets(1),{forward:1,reflection:-1});assert.deepEqual(pairedOffsets(0),{forward:0,reflection:0});});
test('round trips across 400 years',()=>{for(let n=-73049;n<=73049;n++)assert.equal(civilOffset(civilDate(n)),n);});
test('invalid dates and no inherited observances',()=>{assert.throws(()=>civilOffset('2026-02-30'));assert.deepEqual(nativeObservances,[]);});
