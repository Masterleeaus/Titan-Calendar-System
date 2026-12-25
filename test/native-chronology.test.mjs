import test from 'node:test';
import assert from 'node:assert/strict';
import {fromNativeOffset,toNativeOffset,encodeNative,decodeNative,reflectOffset} from '../src/native-chronology.mjs';
test('reference and signed boundaries',()=>{
 for(const [n,year,month,day] of [[0n,1n,1,1],[-1n,0n,13,28],[363n,1n,13,28],[364n,2n,1,1],[-364n,0n,1,1],[-365n,-1n,13,28]]) assert.deepEqual(fromNativeOffset(n),{year,month,day});
});
test('round trips across 400 native years',()=>{
 for(let n=-72800n;n<72800n;n++) assert.equal(toNativeOffset(fromNativeOffset(n)),n);
});
test('large signed offsets and serialization',()=>{
 for(const n of [10n**30n,-(10n**30n)]) {
 const d=fromNativeOffset(n); assert.equal(toNativeOffset(d),n);
 assert.deepEqual(decodeNative(JSON.parse(JSON.stringify(encodeNative(d)))),d);
 assert.equal(reflectOffset(reflectOffset(n)),n);
 }
});
test('invalid inputs',()=>{
 assert.throws(()=>toNativeOffset({year:1n,month:14,day:1}));
 assert.throws(()=>toNativeOffset({year:1n,month:1,day:29}));
 assert.throws(()=>fromNativeOffset(1));
 assert.throws(()=>decodeNative({calendar:'titan-364-v1',year:'01',month:1,day:1}));
});
