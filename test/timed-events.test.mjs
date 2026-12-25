import test from 'node:test';
import assert from 'node:assert/strict';
import {validateEvent,timedConflicts,encodeEvents,decodeEvents,eventFromForm} from '../src/event-store.mjs';
const a={id:'a',title:'Appointment',allDay:false,start:'2026-12-26T01:00:00.000Z',end:'2026-12-26T02:00:00.000Z'};
test('timed round trip',()=>assert.deepEqual(decodeEvents(encodeEvents([a])),[a]));
test('reject reversed interval',()=>assert.throws(()=>validateEvent({...a,end:a.start})));
test('reject ambiguous local instant',()=>assert.throws(()=>validateEvent({...a,start:'2026-12-26T01:00'})));
test('overlap detected',()=>assert.equal(timedConflicts(a,[{...a,id:'b'}]).length,1));
test('adjacent interval allowed',()=>assert.equal(timedConflicts(a,[{...a,id:'b',start:a.end,end:'2026-12-26T03:00:00.000Z'}]).length,0));
test('self excluded',()=>assert.equal(timedConflicts(a,[a]).length,0));

const overnight={id:'night',title:'Original',allDay:false,start:'2026-12-26T23:30:30.123Z',end:'2026-12-27T00:30:45.987Z'};
const form={id:'night',title:'New title',date:'2026-12-26',timed:true,startTime:'23:30',endTime:'00:30'};
test('title-only edit preserves overnight dates and exact instants',()=>{
 const edited=eventFromForm(form,overnight);
 assert.deepEqual(edited,{...overnight,title:'New title'});
 assert.deepEqual(timedConflicts(edited,[overnight]),[]);
 assert.equal(timedConflicts(edited,[{...overnight,id:'other'}]).length,1);
 const sameDay={...overnight,start:'2026-12-26T01:00:30.123Z',end:'2026-12-26T02:00:45.987Z'};
 assert.deepEqual(eventFromForm({...form,startTime:'01:00',endTime:'02:00'},sameDay),{...sameDay,title:'New title'});
});
test('time edits preserve unchanged precision and each original UTC date',()=>{
 assert.deepEqual(eventFromForm({...form,startTime:'22:30'},overnight),{...overnight,title:'New title',start:'2026-12-26T22:30:00.000Z'});
 assert.deepEqual(eventFromForm({...form,endTime:'02:10'},overnight),{...overnight,title:'New title',end:'2026-12-27T02:10:00.000Z'});
 assert.throws(()=>eventFromForm({...form,date:'2026-12-27'},overnight));
});
test('new timed and explicit all-day conversion preserve existing validation',()=>{
 assert.deepEqual(eventFromForm({...form,startTime:'01:00',endTime:'02:00'},undefined),{id:'night',title:'New title',start:'2026-12-26T01:00:00.000Z',end:'2026-12-26T02:00:00.000Z',allDay:false});
 assert.throws(()=>eventFromForm(form,undefined));
 assert.deepEqual(eventFromForm({...form,timed:false},overnight),{id:'night',title:'New title',start:'2026-12-26',allDay:true});
});

test('explicit new UTC end date supports overnight and multi-day appointments',()=>{
 const next=eventFromForm({...form,endCivilDate:'2026-12-27'});
 assert.deepEqual(next,{id:'night',title:'New title',allDay:false,start:'2026-12-26T23:30:00.000Z',end:'2026-12-27T00:30:00.000Z'});
 assert.equal(eventFromForm({...form,endCivilDate:'2026-12-28'}).end,'2026-12-28T00:30:00.000Z');
 assert.equal(timedConflicts(next,[{...a,start:'2026-12-27T00:00:00.000Z',end:'2026-12-27T01:00:00.000Z'}]).length,1);
 for(const endCivilDate of ['',null,'2026-02-30','2026-12-25','2026-12-26'])assert.throws(()=>eventFromForm({...form,endCivilDate}));
});
test('explicit original end date preserves precision; edits change only intended endpoint',()=>{
 assert.deepEqual(eventFromForm({...form,endCivilDate:'2026-12-27'},overnight),{...overnight,title:'New title'});
 const changed=eventFromForm({...form,endCivilDate:'2026-12-28'},overnight);
 assert.deepEqual(changed,{...overnight,title:'New title',end:'2026-12-28T00:30:00.000Z'});
 assert.throws(()=>eventFromForm({...form,endCivilDate:'2026-12-26'},overnight));
});
