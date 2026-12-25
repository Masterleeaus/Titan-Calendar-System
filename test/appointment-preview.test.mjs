import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseAppointmentPreview,summarizeAppointmentPreview,MAX_APPOINTMENT_PREVIEW_BYTES} from '../src/appointment-preview.mjs';
const event={id:'a',title:'Private event',allDay:false,start:'2026-12-26T23:30:00.500Z',end:'2026-12-27T00:30:00.125Z'};
const day={id:'b',title:'Private all day',allDay:true,start:'2026-12-27'};
const doc={format:'infinite-horizon-saved-records',version:1,exportedAt:'2026-12-26T00:00:00.000Z',selectedGroups:['appointments'],records:{events:[event,day]}};
const parse=(x)=>parseAppointmentPreview(JSON.stringify(x));
test('preserves canonical precision and handles empty appointment-only exports',()=>{
 assert.deepEqual(parse(doc),[event,day]);
 assert.deepEqual(parse({...doc,records:{events:[]}}),[]);
});
test('rejects unsupported versions, private groups, metadata, malformed and noncanonical records',()=>{
 for(const x of [{...doc,version:2},{...doc,selectedGroups:['appointments','decisionJournal']},{...doc,records:{...doc.records,metadata:[]}},{...doc,records:{events:[{...event,future:true}]}},{...doc,records:{events:[{...day,allDay:'true'}]}},{...doc,records:{events:[{...event,title:' trimmed '}]}},{...doc,records:{events:[{...event,end:event.start}]}},{...doc,records:{events:[event,event]}},{...doc,exportedAt:'2026-12-26'}])assert.throws(()=>parse(x));
 assert.throws(()=>parseAppointmentPreview('x'.repeat(MAX_APPOINTMENT_PREVIEW_BYTES+1)));
 assert.throws(()=>parse({...doc,records:{events:Array.from({length:1001},(_,i)=>({...day,id:String(i)}))}}));
});
test('summary counts distinguish matching IDs, changed IDs and unseen overlaps without titles',()=>{
 const third={...event,id:'c',start:'2026-12-27T00:00:00.000Z',end:'2026-12-27T01:00:00.000Z'};
 const fourth={...day,id:'d'};
 assert.deepEqual(summarizeAppointmentPreview(parse({...doc,records:{events:[event,day,third,fourth]}}),[event,{...day,title:'Changed'}]),{total:4,allDay:2,timed:2,identical:1,sameIdChanged:1,unseen:2,overlapping:1});
 assert.equal(summarizeAppointmentPreview([event,third],[]).overlapping,2);
 assert.throws(()=>summarizeAppointmentPreview([event],[{...event,unknown:1}]));
});
