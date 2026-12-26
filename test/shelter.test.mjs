import test from 'node:test';
import assert from 'node:assert/strict';
import {shelterActions,toggleShelterAction,shadowPrompts,emptyShadowDraft,recoveryBudget} from '../src/shelter.mjs';
test('Shelter choices are optional, independent and reversible',()=>{
 const initial=[];const one=toggleShelterAction(initial,'rest');
 assert.deepEqual(initial,[]);assert.deepEqual(one,['rest']);
 const two=toggleShelterAction(one,'essentials');
 assert.deepEqual(two,['essentials','rest']);
 assert.deepEqual(toggleShelterAction(two,'rest'),['essentials']);
 assert.deepEqual(toggleShelterAction(one,'rest'),[]);
});
test('invalid actions are rejected',()=>{assert.throws(()=>toggleShelterAction([], 'unknown'),RangeError);assert.throws(()=>toggleShelterAction(null,'rest'),RangeError);});
test('duplicate or stale selections are normalised',()=>{assert.deepEqual(toggleShelterAction(['rest','rest','unknown'],'support'),['rest','support']);});
test('shadow drafts are blank, independent and resettable',()=>{const a=emptyShadowDraft();a[0]='private';assert.equal(shadowPrompts.length,4);assert.deepEqual(emptyShadowDraft(),['','','','']);});
test('action definitions are immutable',()=>{assert.ok(Object.isFrozen(shelterActions));assert.ok(shelterActions.every(Object.isFrozen));});

test('time budget reserves rest and leaves unallocated time without pressure',()=>{assert.deepEqual(recoveryBudget(60,20,[10]),{planned:10,remaining:40,unallocated:30,excess:0});});
test('zero capacity and no action are valid',()=>{assert.deepEqual(recoveryBudget(0,0,[]),{planned:0,remaining:0,unallocated:0,excess:0});});
test('overcommitment includes reserved rest',()=>{assert.deepEqual(recoveryBudget(20,30,[5]),{planned:5,remaining:0,unallocated:0,excess:15});});
test('invalid durations fail closed',()=>{for(const args of [[NaN,0,[]],[60,-1,[]],[60,0,[0]],[60,0,[1.5]],[1441,0,[]],[60,0,Array(11).fill(1)]])assert.throws(()=>recoveryBudget(...args),RangeError);});
