import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateJourney,journeyPosition,validateStoredJourney,planJourneyWrite} from '../src/personal-journey.mjs';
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

test('archived journeys never schedule reviews, even before their start',()=>{const archived={...journey,status:'archived'};assert.deepEqual(journeyPosition(archived,'2026-12-25'),{offset:-1,day:null,phase:'archived',reviewDue:false,nextReview:null});assert.deepEqual(journeyPosition(journey,'2026-12-25'),{offset:-1,day:null,phase:'upcoming',reviewDue:false,nextReview:'2027-01-02'});assert.equal(journeyPosition(archived,'2026-12-26').phase,'archived');assert.equal(journeyPosition(archived,'2026-12-26').nextReview,null);assert.equal(journeyPosition(archived,'2027-01-02').nextReview,null);assert.equal(journeyPosition(journey,'2027-01-02').reviewDue,true);});

test('journey create and edits are separate and stale writes are rejected',()=>{
 const a=validateJourney(journey), b=validateJourney({...journey,id:'b',name:'Work',startDate:'2027-01-01'});
 assert.deepEqual(planJourneyWrite(null,undefined,a),a);
 assert.throws(()=>planJourneyWrite(null,a,a));
 assert.equal(planJourneyWrite(a,a,{...a,name:'Edited'}).name,'Edited');
 const archived=planJourneyWrite(a,a,{...a,status:'archived'});
 assert.equal(archived.status,'archived');assert.equal(journeyPosition(archived,'2026-12-25').nextReview,null);
 assert.throws(()=>planJourneyWrite(a,{...a,name:'Other'},a));
 assert.throws(()=>planJourneyWrite(a,b,a));assert.throws(()=>planJourneyWrite(a,a,b));
 assert.throws(()=>planJourneyWrite(a,undefined,a));
 assert.deepEqual(planJourneyWrite(null,undefined,b),b);
});
test('stored unknown or noncanonical fields cannot be silently removed',()=>{
 const a=validateJourney(journey);
 assert.throws(()=>planJourneyWrite(a,{...a,future:'new'},a));
 assert.throws(()=>validateStoredJourney({...a,name:' Learn '}));
 const {purpose,...partial}=a;assert.throws(()=>validateStoredJourney(partial));
 assert.throws(()=>planJourneyWrite(null,undefined,{...a,extra:true}));
});
test('upcoming first review agrees with actual elapsed cadence, including range end',()=>{
 for(const [startDate,selected,reviewEvery,expected] of [['2026-12-26','2026-12-25',7,'2027-01-02'],['2028-02-28','2028-02-27',2,'2028-03-01'],['9999-12-31','9999-12-30',1,null]]){
 const j={...journey,startDate,reviewEvery};
 assert.equal(journeyPosition(j,selected).nextReview,expected);
 assert.equal(journeyPosition(j,startDate).nextReview,expected);
 assert.equal(journeyPosition(j,startDate).reviewDue,false);
 if(expected)assert.equal(journeyPosition(j,expected).reviewDue,true);
 assert.equal(journeyPosition({...j,status:'archived'},selected).nextReview,null);
 }
});
