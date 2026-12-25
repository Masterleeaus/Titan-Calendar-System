import test from 'node:test';import assert from 'node:assert/strict';import {loadReview,saveReview,emptyReview,previousPlanDate,carryForwardPlan} from '../src/daily-review.mjs';
test('daily reviews persist independently',()=>{const m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};const r=loadReview(s,'2026-12-26');r.intention='Plan';saveReview(s,r);assert.equal(loadReview(s,r.date).intention,'Plan');assert.equal(loadReview(s,'2026-12-27').intention,'');assert.throws(()=>saveReview(s,{...r,commitments:Array(4).fill({text:'x',done:false})}));});

test('explicit carry-forward only copies the immediately preceding civil day plan',()=>{
 const prior={...emptyReview('2028-02-29'),tomorrow:'  Resume the task\nthen review  ',outcome:'Original outcome'};
 const current={...emptyReview('2028-03-01'),commitments:[{text:'Other task',done:false}],lesson:'Current lesson'};
 const carried=carryForwardPlan(current,prior);
 assert.deepEqual(carried,{...current,intention:prior.tomorrow});
 assert.equal(current.intention,'');assert.equal(prior.outcome,'Original outcome');
 assert.equal(previousPlanDate('2028-03-01'),'2028-02-29');
 assert.equal(previousPlanDate('2027-01-01'),'2026-12-31');
 assert.throws(()=>carryForwardPlan({...current,intention:'existing'},prior));
 assert.throws(()=>carryForwardPlan({...current,intention:' '},prior));
 assert.throws(()=>carryForwardPlan(current,{...prior,tomorrow:'  '}));
 assert.throws(()=>carryForwardPlan(current,{...prior,date:'2028-02-28'}));
 assert.throws(()=>carryForwardPlan(current,{...prior,tomorrow:null}));
});
