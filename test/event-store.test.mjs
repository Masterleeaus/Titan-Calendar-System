import test from 'node:test';
import assert from 'node:assert/strict';
import {validateEvent,decodeEvents,encodeEvents} from '../src/event-store.mjs';
const event={id:'a',title:'Review',start:'2028-02-29',allDay:true};
test('round trip',()=>assert.deepEqual(decodeEvents(encodeEvents([event])),[event]));
test('empty store',()=>assert.deepEqual(decodeEvents(null),[]));
test('invalid date',()=>assert.throws(()=>validateEvent({...event,start:'2027-02-29'})));
test('duplicate IDs',()=>assert.throws(()=>encodeEvents([event,event])));
test('corrupt storage',()=>assert.throws(()=>decodeEvents('{')));
