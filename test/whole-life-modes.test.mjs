import assert from 'node:assert/strict';
import test from 'node:test';
import {wholeLifeModes,toggleWholeLifeMode} from '../src/whole-life-modes.mjs';
test('whole-life modes are explicit, optional, coexist and toggle off independently',()=>{
 assert.deepEqual(wholeLifeModes.map(x=>x.label),['Flourish','Maintain','Struggle','Stabilise','Recover','Reflect']);
 const initial=[];
 const one=toggleWholeLifeMode(initial,'struggle');
 const both=toggleWholeLifeMode(one,'flourish');
 assert.deepEqual(initial,[]);
 assert.deepEqual(one,['struggle']);
 assert.deepEqual(both,['flourish','struggle']);
 assert.deepEqual(toggleWholeLifeMode(both,'struggle'),['flourish']);
 assert.deepEqual(toggleWholeLifeMode(['flourish'],'flourish'),[]);
 assert.throws(()=>toggleWholeLifeMode([], 'diagnosis'),RangeError);
});
