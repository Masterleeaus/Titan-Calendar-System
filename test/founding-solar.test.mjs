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
