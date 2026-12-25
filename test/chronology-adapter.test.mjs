import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeDate,nativeOffset,pairedOffsets} from '../src/core.mjs';
import {fromNativeOffset} from '../src/native-chronology.mjs';
test('compatibility adapter delegates to canonical arithmetic',()=>{
 for(const n of [Number.MIN_SAFE_INTEGER,-365,-364,-1,0,1,363,364,Number.MAX_SAFE_INTEGER]){
 const d=fromNativeOffset(BigInt(n));
 assert.deepEqual(nativeDate(n),{...d,year:Number(d.year)});
 assert.equal(nativeOffset(nativeDate(n)),n);
 assert.equal(pairedOffsets(n).reflection,Number(-BigInt(n)));
 }
});
