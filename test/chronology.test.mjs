import {test} from 'node:test';
import assert from 'node:assert/strict';
import {civilToOffset,offsetToCivil,reflect,phase,offsetToNative,nativeToOffset} from '../src/chronology.mjs';
test('reference and adjacent days',()=>{assert.equal(civilToOffset('2026-12-26'),0n);assert.equal(offsetToCivil(1n),'2026-12-27');assert.equal(offsetToCivil(-1n),'2026-12-25');});
test('400 year round trips',()=>{for(let i=-73049n;i<=73047n;i++){assert.equal(civilToOffset(offsetToCivil(i)),i);assert.equal(reflect(reflect(i)),i);}});
test('invalid dates',()=>{assert.throws(()=>civilToOffset('2026-02-30'));assert.throws(()=>civilToOffset('2026-2-01'));});
test('signed phase',()=>{assert.equal(phase(-1n,7n),6n);assert.equal(phase(28n,7n),0n);assert.equal(phase(365n,7n),1n);});

test('native year boundaries and signed round trips',()=>{assert.deepEqual(offsetToNative(-1n),{year:0n,month:13,day:28});assert.deepEqual(offsetToNative(364n),{year:2n,month:1,day:1});for(let n=-73049n;n<=73047n;n++)assert.equal(nativeToOffset(offsetToNative(n)),n);assert.throws(()=>nativeToOffset({year:1n,month:14,day:1}));assert.throws(()=>nativeToOffset({year:1n,month:1,day:29}));});
