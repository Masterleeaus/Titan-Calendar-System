import test from 'node:test';
import assert from 'node:assert/strict';
import {commitmentFocusKey,validFocusIndices,toggleFocusIndex} from '../src/commitment-focus.mjs';
test('essential choices are voluntary, independent of completion and reversible',()=>{
 const rows=[{text:'same',done:false},{text:'same',done:true},{text:'other',done:false}];
 const scope=commitmentFocusKey('2026-12-26',rows),empty={scope:'',indices:[]};
 const sel=toggleFocusIndex(scope,rows.length,empty,1);
 assert.deepEqual(empty,{scope:'',indices:[]});
 assert.deepEqual(validFocusIndices(scope,rows.length,sel),[1]);
 const both=toggleFocusIndex(scope,rows.length,sel,0);
 assert.deepEqual(both.indices,[0,1]);
 assert.deepEqual(toggleFocusIndex(scope,rows.length,both,0).indices,[1]);
 assert.deepEqual(validFocusIndices(commitmentFocusKey('2026-12-26',rows.map(c=>({...c,done:!c.done}))),rows.length,sel),[1]);
 assert.deepEqual(validFocusIndices(commitmentFocusKey('2026-12-27',rows),rows.length,sel),[]);
 assert.deepEqual(validFocusIndices(commitmentFocusKey('2026-12-26',rows.slice(1)),rows.length-1,sel),[]);
 assert.deepEqual(validFocusIndices(scope,rows.length,{scope,indices:[-1]}),[]);
 assert.throws(()=>toggleFocusIndex(scope,rows.length,sel,3),RangeError);
 assert.deepEqual(rows,[{text:'same',done:false},{text:'same',done:true},{text:'other',done:false}]);
});
