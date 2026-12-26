import test from 'node:test';
import assert from 'node:assert/strict';
import {shelterActions,toggleShelterAction,shadowPrompts,emptyShadowDraft} from '../src/shelter.mjs';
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
