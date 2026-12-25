import {test} from 'node:test';
import assert from 'node:assert/strict';
import {civilOffset,nativeDate} from '../src/core.mjs';
import {gridMonth,gridKeyTarget} from '../src/native-grid-navigation.mjs';
test('directional keys cross native months and years without selecting an event',()=>{
 for(const [n,key,expected] of [[0,'ArrowLeft',-1],[27,'ArrowRight',28],[0,'ArrowUp',-7],[27,'ArrowDown',34],[-1,'Home',-7],[-1,'End',-1],[6,'Home',0],[7,'End',13],[0,'Enter',null]])assert.equal(gridKeyTarget(n,key),expected);
 assert.deepEqual(gridMonth({year:1,month:1},-1),{year:0,month:13});
 assert.deepEqual(gridMonth({year:0,month:13},1),{year:1,month:1});
});
test('keyboard and month paging stay inside the supported civil adapter range',()=>{
 const first=civilOffset('0000-01-01'),last=civilOffset('9999-12-31');
 assert.equal(gridKeyTarget(first,'ArrowLeft'),null);
 assert.equal(gridKeyTarget(last,'ArrowRight'),null);
 assert.equal(gridKeyTarget(NaN,'ArrowLeft'),null);
 assert.equal(gridMonth(nativeDate(first),-1),null);
 assert.equal(gridMonth(nativeDate(last),1),null);
 assert.equal(gridMonth({year:1,month:1},0),null);
});
