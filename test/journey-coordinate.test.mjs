import test from 'node:test';
import assert from 'node:assert/strict';
import {journeyCoordinate} from '../src/journey-coordinate.mjs';
import {toOffset} from '../src/coordinates.mjs';
test('personal journeys project different origins without changing the canonical date',()=>{const current='2026-12-26',canonical=toOffset(current);assert.equal(journeyCoordinate('2026-12-26',current,7).dayNumber,1);assert.equal(journeyCoordinate('2026-12-20',current,7).dayNumber,7);assert.equal(toOffset(current),canonical);});
test('pre-start dates keep signed distance without claiming day one',()=>assert.deepEqual(journeyCoordinate('2026-12-26','2026-12-25',7),{dayOffset:-1,dayNumber:null,daysUntilStart:1,reviewDue:false,daysUntilReview:8}));
test('independent cadence crosses leap dates without timestamp or timezone inputs',()=>{assert.equal(journeyCoordinate('2028-02-28','2028-02-29',7).dayNumber,2);assert.equal(journeyCoordinate('2028-02-28','2028-03-06',7).reviewDue,true);assert.equal(journeyCoordinate('2028-02-28','2028-03-06',28).daysUntilReview,21);assert.equal(journeyCoordinate('2028-02-28','2028-03-06',7).daysUntilReview,0);});
test('bad dates and cadence values are rejected',()=>{for(const c of [0,-1,1.5,NaN,'7',Infinity])assert.throws(()=>journeyCoordinate('2026-12-26','2026-12-26',c),RangeError);assert.throws(()=>journeyCoordinate('2026-02-29','2026-12-26',7),RangeError);assert.throws(()=>journeyCoordinate('2026-12-26','2026-12-26T00:00:00Z',7),RangeError);});
