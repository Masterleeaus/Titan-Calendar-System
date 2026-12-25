import {test} from 'node:test';
import assert from 'node:assert/strict';
import {civilOffset,civilDate,pairedOffsets,nativeObservances} from '../src/core.mjs';
test('reference and reflection',()=>{assert.equal(civilOffset('2026-12-25'),0);assert.deepEqual(pairedOffsets(1),{forward:1,reflection:-1});assert.deepEqual(pairedOffsets(0),{forward:0,reflection:0});});
test('round trips across 400 years',()=>{for(let n=-73049;n<=73049;n++)assert.equal(civilOffset(civilDate(n)),n);});
test('invalid dates and no inherited observances',()=>{assert.throws(()=>civilOffset('2026-02-30'));assert.deepEqual(nativeObservances,[]);});

import {nativeDate,nativeOffset,formatNative,parseNative,cyclePhase} from '../src/core.mjs';
test('native boundaries',()=>{
 assert.equal(formatNative(nativeDate(0)),'01.01.01');
 assert.equal(formatNative(nativeDate(7)),'08.01.01');
 assert.equal(formatNative(nativeDate(27)),'28.01.01');
 assert.equal(formatNative(nativeDate(28)),'01.02.01');
 assert.equal(formatNative(nativeDate(363)),'28.13.01');
 assert.equal(formatNative(nativeDate(364)),'01.01.02');
 assert.equal(formatNative(nativeDate(-1)),'28.13.00');
 assert.equal(formatNative(nativeDate(-365)),'28.13.-01');
});
test('native round trips',()=>{for(let n=-73049;n<=73049;n++){assert.equal(nativeOffset(nativeDate(n)),n);assert.deepEqual(parseNative(formatNative(nativeDate(n))),nativeDate(n));}});
test('safe integer boundaries',()=>{for(const n of [Number.MIN_SAFE_INTEGER,Number.MAX_SAFE_INTEGER])assert.equal(nativeOffset(nativeDate(n)),n);});
test('invalid native dates',()=>{for(const s of ['29.01.01','01.14.01','00.01.01','01.01.-00','01.01.001'])assert.throws(()=>parseNative(s));});
test('independent phases',()=>{assert.equal(cyclePhase(-1,7),6);assert.equal(cyclePhase(28,7),0);assert.equal(cyclePhase(28,29),28);assert.equal(cyclePhase(203,29),0);assert.equal(cyclePhase(203,7),0);assert.throws(()=>cyclePhase(1,0));});
