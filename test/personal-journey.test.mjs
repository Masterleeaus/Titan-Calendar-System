import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateJourney,journeyPosition} from '../src/personal-journey.mjs';
const journey={id:'a',name:'Learn',startDate:'2026-12-26',reviewEvery:7};
test('independent personal starts leave shared civil dates unchanged',()=>{
 assert.equal(journeyPosition(journey,'2026-12-26').day,1);
 assert.equal(journeyPosition({...journey,id:'b',startDate:'2026-12-20'},'2026-12-26').day,7);
 assert.equal(journeyPosition(journey,'2026-12-25').day,null);
});
test('review cadence begins after elapsed intervals',()=>{
 assert.equal(journeyPosition(journey,'2026-12-26').reviewDue,false);
 assert.equal(journeyPosition(journey,'2026-12-26').nextReview,'2027-01-02');
 assert.equal(journeyPosition(journey,'2027-01-02').reviewDue,true);
 assert.equal(journeyPosition(journey,'2027-01-02').nextReview,'2027-01-09');
 assert.equal(journeyPosition({...journey,status:'archived'},'2027-01-02').reviewDue,false);
});
test('civil day labels do not depend on DST or leap days',()=>{
 assert.equal(journeyPosition({...journey,startDate:'2027-04-03'},'2027-04-05').day,3);
 assert.equal(journeyPosition({...journey,startDate:'2028-02-28'},'2028-03-01').day,3);
});
test('invalid starts and cadences rejected',()=>{
 for(const patch of [{startDate:'2026-02-29'},{reviewEvery:0},{reviewEvery:1.5},{name:' '},{status:'other'}])assert.throws(()=>validateJourney({...journey,...patch}),RangeError);
});
test('range end has no representable next review',()=>assert.equal(journeyPosition({...journey,startDate:'9999-12-31'},'9999-12-31').nextReview,null));

test('archived journeys never schedule reviews, even before their start',()=>{const archived={...journey,status:'archived'};assert.deepEqual(journeyPosition(archived,'2026-12-25'),{offset:-1,day:null,phase:'archived',reviewDue:false,nextReview:null});assert.deepEqual(journeyPosition(journey,'2026-12-25'),{offset:-1,day:null,phase:'upcoming',reviewDue:false,nextReview:'2026-12-26'});assert.equal(journeyPosition(archived,'2026-12-26').phase,'archived');assert.equal(journeyPosition(archived,'2026-12-26').nextReview,null);assert.equal(journeyPosition(archived,'2027-01-02').nextReview,null);assert.equal(journeyPosition(journey,'2027-01-02').reviewDue,true);});
