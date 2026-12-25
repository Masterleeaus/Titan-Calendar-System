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


test('Singapore and Melbourne DST-transition dates retain civil dawn boundaries',()=>{
 const cases=[
  ['2026-12-26','2026-12-25','Asia/Singapore',1.3521,103.8198,'2026-12-25T16:00:00Z'],
  ['2026-04-05','2026-04-04','Australia/Melbourne',-37.8136,144.9631,'2026-04-04T13:00:00Z'],
  ['2026-10-04','2026-10-03','Australia/Melbourne',-37.8136,144.9631,'2026-10-03T14:00:00Z'],
 ];
 for(const [date,previous,zone,lat,lon,midnight] of cases){
  const dawn=civilDawn(date,lat,lon);
  assert.ok(dawn instanceof Date);
  const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',hourCycle:'h23'}).format(dawn));
  assert.ok(hour>=5&&hour<8);
  for(const instant of [new Date(midnight),new Date(dawn.getTime()-1)]){
   assert.equal(solarLabel(instant,zone,lat,lon).date,previous);
  }
  for(const instant of [dawn,new Date(dawn.getTime()+1)]){
   const result=solarLabel(instant,zone,lat,lon);
   assert.equal(result.date,date);
   assert.equal(result.fallback,false);
   assert.equal(result.dawn.getTime(),dawn.getTime());
  }
 }
});

test('Longyearbyen without civil dawn uses its local civil date and reports fallback',()=>{
 const zone='Arctic/Longyearbyen',lat=78.2232,lon=15.6469;
 for(const [date,instant] of [['2026-06-21','2026-06-20T23:00:00Z'],['2026-12-21','2026-12-20T23:30:00Z']]){
  assert.equal(civilDawn(date,lat,lon),null);
  const result=solarLabel(new Date(instant),zone,lat,lon);
  assert.equal(result.date,date);
  assert.equal(result.dawn,null);
  assert.equal(result.fallback,true);
 }
});

test('date-line time zones choose the dawn belonging to their local civil date',()=>{
 const cases=[['Pacific/Kiritimati',1.8721,-157.4278],['Pacific/Apia',-13.8333,-171.75],['Pacific/Chatham',-43.95,-176.55]];
 for(const [zone,lat,lon] of cases){
  const expected=civilDawn('2026-12-25',lat,lon);
  const label=instant=>solarLabel(new Date(instant),zone,lat,lon);
  const before=label(expected.getTime()-1), at=label(expected.getTime());
  assert.equal(before.date,'2026-12-25',zone);
  assert.equal(at.date,'2026-12-26',zone);
  assert.equal(at.dawn.getTime(),expected.getTime(),zone);
  assert.equal(at.fallback,false,zone);
 }
});
