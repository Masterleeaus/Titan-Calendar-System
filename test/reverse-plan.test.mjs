import test from 'node:test';
import assert from 'node:assert/strict';
import {reversePlan} from '../src/reverse-plan.mjs';
test('plans sequentially backwards across a month boundary',()=>{const r=reversePlan('2027-01-20','2027-02-03',[{title:'Prepare',days:4},{title:'Deliver',days:2}]);assert.deepEqual(r.milestones,[{title:'Prepare',days:4,start:'2027-01-28',end:'2027-02-01'},{title:'Deliver',days:2,start:'2027-02-01',end:'2027-02-03'}]);assert.equal(r.slackDays,8);assert.equal(r.feasible,true);});
test('overrun is visible without silently moving target',()=>{const r=reversePlan('2027-01-03','2027-01-04',[{title:'Step',days:3}]);assert.equal(r.feasible,false);assert.equal(r.slackDays,-2);assert.equal(r.milestones[0].end,'2027-01-04');});
test('zero day milestones are valid',()=>{assert.equal(reversePlan('2027-01-01','2027-01-01',[{title:'Review',days:0}]).slackDays,0);});
test('leap dates and invalid estimates',()=>{assert.equal(reversePlan('2028-02-27','2028-03-01',[{title:'Step',days:1}]).milestones[0].start,'2028-02-29');for(const days of [-1,1.5,NaN,3651])assert.throws(()=>reversePlan('2027-01-01','2027-01-03',[{title:'Step',days}]),RangeError);assert.throws(()=>reversePlan('2027-02-30','2027-03-01',[{title:'Step',days:1}]),RangeError);assert.throws(()=>reversePlan('2027-03-02','2027-03-01',[{title:'Step',days:1}]),RangeError);});
