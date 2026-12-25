import {test} from 'node:test';
import assert from 'node:assert/strict';
import {previewOccurrences,makeAppointments,assertBatchFits,canAppendOccurrences,watchAppointmentDraft} from '../src/recurrence.mjs';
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

test('local repeats retain wall time through DST and resolve fractional zones and date lines',()=>{
 const p=previewOccurrences({...base,firstDate:'2027-03-13',timed:true,timeZone:'America/New_York'});
 assert.deepEqual(p.map(e=>e.start),['2027-03-13T14:00:00.000Z','2027-03-14T13:00:00.000Z','2027-03-15T13:00:00.000Z']);
 assert.equal(p[1].end,'2027-03-14T14:00:00.000Z');
 assert.equal(previewOccurrences({...base,timed:true,timeZone:'Asia/Kathmandu'})[0].start,'2027-01-30T03:15:00.000Z');
 assert.equal(previewOccurrences({...base,timed:true,timeZone:'Pacific/Kiritimati'})[0].start,'2027-01-29T19:00:00.000Z');
});
test('reject a whole batch if any requested wall endpoint is missing or ambiguous',()=>{
 for(const [firstDate,startTime,endTime,timeZone] of [['2027-03-13','02:30','03:30','America/New_York'],['2027-11-06','01:30','02:30','America/New_York'],['2027-04-03','01:45','02:45','Australia/Lord_Howe'],['2027-10-02','02:15','03:00','Australia/Lord_Howe'],['2011-12-29','09:00','10:00','Pacific/Apia']])assert.throws(()=>previewOccurrences({...base,firstDate,startTime,endTime,timeZone,timed:true}),/missing or ambiguous/);
 for(const change of [{timeZone:'Invalid/Zone'},{timeZone:'+05:30'},{timeZone:'America/New_York',firstDate:'1999-12-31'},{timeZone:'America/New_York',firstDate:'2099-12-31'},{timeZone:'America/New_York',endTime:'08:00'}])assert.throws(()=>previewOccurrences({...base,timed:true,...change}));
});
test('protect unsaved single appointment edits and active writes before page exit',()=>{
 for(const [args,expected] of [[[null,'',false,false],false],[[null,'new event',false,false],true],[[null,'',true,false],true],[['editing','',false,false],true],[[null,'',false,true],true]]){
  const handlers=new Map();
  const target={addEventListener:(n,fn)=>handlers.set(n,fn),removeEventListener:(n,fn)=>{assert.equal(handlers.get(n),fn);handlers.delete(n);}};
  const stop=watchAppointmentDraft(target,...args);
  assert.equal(handlers.has('beforeunload'),expected);
  const event={preventDefault(){this.prevented=true;}};
  handlers.get('beforeunload')?.(event);assert.equal(!!event.prevented,expected);
  if(expected)assert.equal(event.returnValue,'');
  stop();assert.equal(handlers.size,0);
 }
});
