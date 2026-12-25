import test from 'node:test';import assert from 'node:assert/strict';import {validateGoals,progress} from '../src/goals.mjs';
test('goal hierarchy and progress',()=>{const a={id:'a',title:'Goal',status:'active',parentId:null},b={id:'b',title:'Milestone',status:'completed',parentId:'a'};assert.deepEqual(progress([a,b],'a'),{total:1,completed:1});assert.throws(()=>validateGoals([{...a,parentId:'b'},b]));assert.throws(()=>validateGoals([b]));assert.throws(()=>validateGoals([a,a]));});
test('nested milestones inherit root journey without rewriting legacy goals',async()=>{
 const {effectiveJourney,validateStoredGoal,goalSnapshot}=await import('../src/goals.mjs');
 const a={id:'a',title:'Goal',status:'active',parentId:null},b={id:'b',title:'Milestone',status:'completed',parentId:'a'},c={id:'c',title:'Nested',status:'active',parentId:'b'};
 assert.deepEqual(validateStoredGoal(a),a);
 assert.equal(effectiveJourney([a,b,c],'c'),null);
 assert.equal(effectiveJourney([{...a,journeyId:'j'},b,c],'c'),'j');
 assert.deepEqual(progress([{...a,journeyId:'j'},b,c],'a'),{total:1,completed:1});
 assert.throws(()=>validateGoals([a,{...b,journeyId:'j'}]));
 assert.throws(()=>validateGoals([{...a,journeyId:' '}]));
 assert.throws(()=>validateStoredGoal({...a,future:true}));
 assert.throws(()=>validateStoredGoal({...a,title:' Goal '}));
 assert.equal(goalSnapshot([a,b,c]),goalSnapshot([c,b,a]));
 assert.throws(()=>effectiveJourney([a,b,c],'missing'));
});
