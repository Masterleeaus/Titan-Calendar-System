import {wallTimeInstants} from './wall-time.mjs';
import {validateEvent,eventFromForm,decodeEvents,encodeEvents,timedConflicts} from './event-store.mjs';
// UTC or resolved local wall-time repeats; each occurrence is an independent saved appointment.
export function previewOccurrences({title,firstDate,frequency,count,timed,startTime,endTime,timeZone='UTC'}){
 if(typeof title!=='string'||!title.trim()||title.trim().length>200||typeof timed!=='boolean')throw new RangeError('Enter an appointment title.');
 if(!Number.isInteger(count)||count<2||count>31||!['daily','weekly'].includes(frequency))throw new RangeError('Choose 2–31 daily or weekly occurrences.');
 const start=validateEvent({id:'preview',title,start:firstDate,allDay:true}).start;
 const midnight=Date.parse(start+'T00:00:00Z'),step=frequency==='daily'?1:7;
 return Array.from({length:count},(_,i)=>{
  const day=new Date(midnight+i*step*86400000).toISOString().split('T')[0];
  if(timed&&timeZone!=='UTC'){const {id,...event}=validateEvent({id:'preview',title,allDay:false,...wallTimeInstants(day,startTime,endTime,timeZone)});return event;}
  const {id,...event}=eventFromForm({id:'preview',title,date:day,timed,startTime,endTime,endCivilDate:day},undefined);
  return event;
 });
}
export function makeAppointments(preview,newId=()=>crypto.randomUUID()){
 return decodeEvents(encodeEvents(preview.map(e=>({...e,id:newId()}))));
}
// No self exclusion for a proposed occurrence: it is not an existing appointment.
export function hasOccurrenceOverlap(preview,existing){
 const rows=existing.map(validateEvent);
 return preview.some(p=>!p.allDay&&rows.some(e=>!e.allDay&&p.start<e.end&&e.start<p.end));
}
export function assertBatchFits(batch,existing){
 const rows=decodeEvents(encodeEvents(batch));
 if(rows.length<2||rows.length>31)throw new RangeError('Choose 2–31 occurrences.');
 const ids=new Set(existing.map(e=>e.id));
 if(rows.some(e=>ids.has(e.id)))throw new Error('Existing appointment ID collision.');
 if(hasOccurrenceOverlap(rows,existing)||rows.some(e=>timedConflicts(e,rows).length))throw new Error('Appointment overlap; no occurrences were saved.');
 return rows;
}
export async function appendOccurrenceBatch(db,batch){
 return db.transaction('rw',db.events,async()=>{
  const existing=await db.events.toArray();
  const rows=assertBatchFits(batch,existing);
  await db.events.bulkAdd(rows);
  return db.events.toArray();
 });
}

// An append refreshes the saved snapshot; never refresh underneath a separate draft.
export function canAppendOccurrences(editing,title,timed){return editing===null&&!title.trim()&&!timed;}

// Warn before reload/close while a separate appointment draft or transaction is pending.
export function watchAppointmentDraft(target,editing,title,timed,busy){
 if(!busy&&canAppendOccurrences(editing,title,timed))return ()=>{};
 const warn=event=>{event.preventDefault();event.returnValue='';};
 target.addEventListener('beforeunload',warn);
 return ()=>target.removeEventListener('beforeunload',warn);
}
