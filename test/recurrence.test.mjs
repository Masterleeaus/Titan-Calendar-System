import {test} from 'node:test';
import assert from 'node:assert/strict';
import {previewOccurrences,makeAppointments,assertBatchFits,canAppendOccurrences} from '../src/recurrence.mjs';
const base={title:'Meeting',firstDate:'2027-01-30',frequency:'daily',count:3,timed:false,startTime:'09:00',endTime:'10:00'};
test('daily and weekly civil dates cross months and leap day exactly',()=>{
 assert.deepEqual(previewOccurrences(base).map(e=>e.start),['2027-01-30','2027-01-31','2027-02-01']);
 assert.deepEqual(previewOccurrences({...base,firstDate:'2028-02-28'}).map(e=>e.start),['2028-02-28','2028-02-29','2028-03-01']);
 assert.deepEqual(previewOccurrences({...base,frequency:'weekly'}).map(e=>e.start),['2027-01-30','2027-02-06','2027-02-13']);
});
test('explicit UTC time is stable across a daylight saving transition',()=>{
 const p=previewOccurrences({...base,firstDate:'2027-03-13',timed:true});
 assert.deepEqual(p.map(e=>e.start),['2027-03-13T09:00:00.000Z','2027-03-14T09:00:00.000Z','2027-03-15T09:00:00.000Z']);
 assert.equal(p[1].end,'2027-03-14T10:00:00.000Z');
});
test('invalid input, unbounded series and cross-midnight are rejected',()=>{
 for(const change of [{count:1},{count:32},{count:2.5},{frequency:'monthly'},{firstDate:'2027-02-30'},{firstDate:'9999-12-31'},{title:' '},{timed:true,endTime:'08:00'}])assert.throws(()=>previewOccurrences({...base,...change}));
});
test('conflicting timed occurrence blocks entire batch; adjacent is allowed',()=>{
 const p=previewOccurrences({...base,timed:true});
 const batch=makeAppointments(p,(()=>{let n=0;return ()=>String(++n);})());
 const busy={id:'existing',title:'Busy',allDay:false,start:'2027-01-31T09:30:00.000Z',end:'2027-01-31T10:30:00.000Z'};
 assert.throws(()=>assertBatchFits(batch,[busy]),/overlap/i);
 assert.doesNotThrow(()=>assertBatchFits(batch,[{...busy,start:'2027-01-31T10:00:00.000Z'}]));
 assert.throws(()=>assertBatchFits(batch,[{...busy,id:'1'}]),/ID/i);
 assert.throws(()=>makeAppointments(p,()=> 'same'),/ID/i);
});

test('never refresh the saved event snapshot underneath a separate appointment draft',()=>{
 assert.equal(canAppendOccurrences(null,'',false),true);
 assert.equal(canAppendOccurrences('existing-event','old edit',true),false);
 assert.equal(canAppendOccurrences('existing-event','',false),false);
 assert.equal(canAppendOccurrences(null,'new unsaved title',false),false);
 assert.equal(canAppendOccurrences(null,'',true),false);
});
