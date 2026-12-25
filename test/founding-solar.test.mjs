import {test} from 'node:test';
import assert from 'node:assert/strict';
import {civilDawn,solarLabel} from '../src/founding-solar.mjs';
test('Melbourne founding morning switches at dawn',()=>{
 const dawn=civilDawn('2026-12-26',-37.8136,144.9631);
 assert.ok(dawn instanceof Date);
 const label=t=>solarLabel(new Date(t),'Australia/Melbourne',-37.8136,144.9631).date;
 assert.equal(label(dawn.getTime()-1),'2026-12-25');
 assert.equal(label(dawn.getTime()),'2026-12-26');
});
test('polar fallback is explicit',()=>assert.equal(solarLabel(new Date('2026-12-26T12:00:00Z'),'UTC',90,0).fallback,true));

test('Melbourne midnight does not advance native day before dawn',()=>{
 const zone='Australia/Melbourne',lat=-37.8136,lon=144.9631;
 for(const instant of ['2026-12-25T13:00:00Z','2026-12-25T17:00:00Z']){
  assert.equal(solarLabel(new Date(instant),zone,lat,lon).date,'2026-12-25');
 }
});
test('civil dawn stays within plausible local morning on founding date',()=>{
 const dawn=civilDawn('2026-12-26',-37.8136,144.9631);
 const minutes=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Australia/Melbourne',hour:'2-digit',hourCycle:'h23'}).format(dawn))*60+Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Australia/Melbourne',minute:'2-digit'}).format(dawn));
 assert.ok(minutes>=240&&minutes<360);
});
test('invalid civil dates and coordinates fail explicitly',()=>{
 for(const date of ['2026-02-30','2026-13-01','invalid']) assert.throws(()=>civilDawn(date,0,0),RangeError);
 for(const [lat,lon] of [[91,0],[0,181],[NaN,0]]) assert.throws(()=>civilDawn('2026-12-26',lat,lon),RangeError);
});
test('next founding day advances only at its own dawn',()=>{
 const zone='Australia/Melbourne',lat=-37.8136,lon=144.9631;
 const dawn=civilDawn('2026-12-27',lat,lon);
 assert.equal(solarLabel(new Date(dawn.getTime()-1),zone,lat,lon).date,'2026-12-26');
 assert.equal(solarLabel(dawn,zone,lat,lon).date,'2026-12-27');
});
