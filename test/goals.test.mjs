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

import {journeyProgress,descendantProgress} from '../src/goals.mjs';
test('journey progress separates root goals and all nested milestones by saved status',()=>{
 const g=(id,parentId,status,journeyId)=>({id,title:id,parentId,status,...(journeyId===undefined?{}:{journeyId})});
 const rows=[g('a',null,'completed','j1'),g('b','a','paused'),g('c','b','active'),g('d','a','completed'),g('e',null,'active','j2'),g('f','e','completed'),g('g',null,'completed'),g('h','g','completed'),g('i',null,'paused','j1')];
 const expected={roots:{total:2,active:0,paused:1,completed:1},milestones:{total:3,active:1,paused:1,completed:1}};
 assert.deepEqual(journeyProgress(rows).get('j1'),expected);
 assert.deepEqual(journeyProgress([...rows].reverse()).get('j1'),expected);
 assert.deepEqual(journeyProgress(rows).get('j2'),{roots:{total:1,active:1,paused:0,completed:0},milestones:{total:1,active:0,paused:0,completed:1}});
 assert.equal(journeyProgress(rows).size,2);
 assert.equal(journeyProgress([]).size,0);
 assert.throws(()=>journeyProgress([g('x','missing','active')]));
 assert.throws(()=>journeyProgress([g('x','y','active'),g('y','x','active')]));
 assert.throws(()=>journeyProgress([g('x',null,'active'),g('y','x','active','j1')]));
});
test('goal cards account for all descendant milestones, independently of parent status',()=>{
 const g=(id,parentId,status)=>({id,title:id,parentId,status});
 const rows=[g('a',null,'completed'),g('b','a','active'),g('c','b','completed'),g('d','a','paused'),g('e',null,'completed')];
 assert.deepEqual(descendantProgress(rows).get('a'),{total:3,active:1,paused:1,completed:1});
 assert.deepEqual(descendantProgress(rows).get('b'),{total:1,active:0,paused:0,completed:1});
 assert.deepEqual(descendantProgress(rows).get('e'),{total:0,active:0,paused:0,completed:0});
 assert.throws(()=>descendantProgress([g('a','b','active'),g('b','a','active')]));
});
