import {test} from 'node:test';
import assert from 'node:assert/strict';
import {civilOffset,civilDate,nativeDate,formatNative,pairedOffsets} from '../src/core.mjs';
import {civilDawn,solarLabel} from '../src/founding-solar.mjs';
const zone='Australia/Melbourne',lat=-37.8136,lon=144.9631;
test('canonical civil reference and examples',()=>{
 for(const [civil,native] of [['2026-12-26','01.01.01'],['2027-01-01','07.01.01'],['2027-12-25','01.01.02']]){
 const n=civilOffset(civil);assert.equal(civilDate(n),civil);assert.equal(formatNative(nativeDate(n)),native);
 }
});
test('reflection preserves signed offsets across origin',()=>{
 for(const n of [-365,-364,-1,0,1,364,365]){const p=pairedOffsets(n);assert.equal(p.forward,n);assert.equal(p.reflection,-n||0);assert.equal(pairedOffsets(p.reflection).reflection,n||0)}
});
test('Melbourne founding dawn changes native day at boundary',()=>{
 const d=civilDawn('2026-12-26',lat,lon);assert.ok(d instanceof Date);
 assert.equal(solarLabel(new Date(d.getTime()-1),zone,lat,lon).date,'2026-12-25');
 assert.equal(solarLabel(d,zone,lat,lon).date,'2026-12-26');
});
