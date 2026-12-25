import test from 'node:test';
import assert from 'node:assert/strict';
import {fromNativeOffset,toNativeOffset,fromGregorian,toGregorian,reflect,formatNative,parseNative,phase} from '../src/native-calendar.mjs';
test('reference and signed boundaries',()=>{assert.equal(formatNative(fromGregorian('2026-12-26')),'01.01.01');assert.equal(formatNative(fromNativeOffset(-1)),'28.13.-01');assert.equal(formatNative(fromNativeOffset(364)),'01.01.02');assert.equal(toGregorian(fromNativeOffset(364)),'2027-12-25');});
test('400-year round trips',()=>{for(let n=-73048;n<=73048;n++){const d=fromNativeOffset(n);assert.equal(toNativeOffset(d),n);assert.equal(toNativeOffset(reflect(d)),-n||0);assert.equal(toNativeOffset(parseNative(formatNative(d))),n);}});
test('validation and independent cycles',()=>{for(const d of [{year:0,month:1,day:1},{year:1,month:14,day:1},{year:1,month:1,day:29}])assert.throws(()=>toNativeOffset(d),RangeError);assert.equal(phase(-1,7),6);assert.equal(phase(28,7),0);assert.equal(phase(28,9),1);assert.equal(toGregorian(fromGregorian('2028-02-29')),'2028-02-29');});
