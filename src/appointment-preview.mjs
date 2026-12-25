import {validateEvent} from './event-store.mjs';
export const MAX_APPOINTMENT_PREVIEW_BYTES=512*1024;
export const MAX_APPOINTMENT_PREVIEW_RECORDS=1000;
const exactKeys=(value,keys)=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
function canonicalEvent(raw){
 const keys=raw?.allDay===false?['id','title','start','allDay','end']:['id','title','start','allDay'];
 if(!exactKeys(raw,keys)||typeof raw.allDay!=='boolean')throw new Error('Unsupported appointment fields.');
 const event=validateEvent(raw);
 if(keys.some(key=>event[key]!==raw[key]))throw new Error('Appointment is not canonical.');
 return event;
}
export function parseAppointmentPreview(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).byteLength>MAX_APPOINTMENT_PREVIEW_BYTES)throw new Error('File exceeds preview limit.');
 const data=JSON.parse(raw);
 if(!exactKeys(data,['format','version','exportedAt','selectedGroups','records'])||data.format!=='infinite-horizon-saved-records'||data.version!==1)throw new Error('Unsupported export format.');
 if(typeof data.exportedAt!=='string'||!Number.isFinite(Date.parse(data.exportedAt))||new Date(data.exportedAt).toISOString()!==data.exportedAt)throw new Error('Invalid export timestamp.');
 if(!Array.isArray(data.selectedGroups)||data.selectedGroups.length!==1||data.selectedGroups[0]!=='appointments'||!exactKeys(data.records,['events']))throw new Error('Choose an appointment-only export.');
 if(!Array.isArray(data.records.events)||data.records.events.length>MAX_APPOINTMENT_PREVIEW_RECORDS)throw new Error('Unsupported appointment count.');
 const events=data.records.events.map(canonicalEvent);
 if(new Set(events.map(e=>e.id)).size!==events.length)throw new Error('Duplicate appointment IDs.');
 return events;
}
export function summarizeAppointmentPreview(events,current){
 const existing=new Map(current.map(e=>[e.id,canonicalEvent(e)]));
 if(existing.size!==current.length)throw new Error('Duplicate saved appointment IDs.');
 let identical=0,sameIdChanged=0,unseen=0,overlapping=0;
 const candidates=events.filter(e=>!existing.has(e.id)&&!e.allDay);
 const saved=[...existing.values()].filter(e=>!e.allDay);
 for(const e of events){
  const prior=existing.get(e.id);
  if(prior){
   if(Object.keys(e).every(k=>e[k]===prior[k])&&Object.keys(e).length===Object.keys(prior).length)identical++;
   else sameIdChanged++;
  }else{
   unseen++;
   if(!e.allDay&&(saved.some(x=>x.start<e.end&&e.start<x.end)||candidates.some(x=>x.id!==e.id&&x.start<e.end&&e.start<x.end)))overlapping++;
  }
 }
 return {total:events.length,allDay:events.filter(e=>e.allDay).length,timed:events.filter(e=>!e.allDay).length,identical,sameIdChanged,unseen,overlapping};
}
