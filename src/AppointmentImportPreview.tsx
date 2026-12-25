import {useRef,useState} from 'react';
import type {LocalEvent} from './db';
import {MAX_APPOINTMENT_PREVIEW_BYTES,parseAppointmentPreview,summarizeAppointmentPreview} from './appointment-preview.mjs';
import {ownIcsToAppointmentJson} from './ics-import.mjs';
export default function AppointmentImportPreview({events,disabled,commit}:{events:LocalEvent[];disabled:boolean;commit:(raw:string,expected:LocalEvent[])=>Promise<boolean>}){
 const [fileData,setFileData]=useState<{raw:string;rows:LocalEvent[]}|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(false),[notice,setNotice]=useState('');
 const generation=useRef(0),importing=useRef(false);
 function clear(){if(importing.current)return;generation.current++;setFileData(null);setError(false);setBusy(false);setNotice('');}
 async function choose(file:File|null){
  if(importing.current)return;clear();if(!file)return;const seq=generation.current;setBusy(true);
  try{
   if(file.size>MAX_APPOINTMENT_PREVIEW_BYTES)throw new Error('File too large');
   const decoded=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
   const raw=decoded.startsWith('BEGIN:VCALENDAR')?ownIcsToAppointmentJson(decoded):decoded;
   const rows=parseAppointmentPreview(raw) as LocalEvent[];
   if(seq===generation.current)setFileData({raw,rows});
  }catch{if(seq===generation.current)setError(true);}
  finally{if(seq===generation.current)setBusy(false);}
 }
 let summary:ReturnType<typeof summarizeAppointmentPreview>|null=null,comparisonFailed=false;
 if(fileData&&!disabled){try{summary=summarizeAppointmentPreview(fileData.rows,events);}catch{comparisonFailed=true;}}
 const eligible=!!summary&&summary.unseen>0&&!summary.sameIdChanged&&!summary.overlapping;
 async function submit(){
  if(!fileData||!eligible||disabled||busy||importing.current||!summary)return;
  if(!window.confirm('Add '+summary.unseen+' new appointments to this device? Existing appointments will not be replaced or removed.'))return;
  importing.current=true;setBusy(true);setNotice('');
  try{if(await commit(fileData.raw,events)){setFileData(null);setNotice('New appointments saved locally. Existing appointments were preserved.');}else setNotice('Nothing imported. Reload to review current appointments and resolve any conflicts.');}
  catch{setNotice('Nothing imported. Reload to review current appointments and resolve any conflicts.');}
  finally{importing.current=false;setBusy(false);}
 }
 return <section aria-label="Import appointment export"><h2>Import appointment export</h2>
 <p>Choose an Infinite Horizon version 1 JSON appointment-only export or its own iCalendar (.ics) appointment export (up to 512 KiB and 1,000 records). Other calendar formats, recurrence rules, time-zone parameters and multi-day all-day events are not supported. Preview displays counts, not personal titles. Nothing is imported until you confirm. Exact matching IDs are skipped; any changed ID or new timed overlap blocks the entire import. No upload or other data groups.</p>
 <label>Appointment-only JSON or Infinite Horizon iCalendar file<input type="file" accept=".json,application/json,.ics,text/calendar" disabled={disabled||busy} onChange={e=>{const file=e.currentTarget.files?.[0]??null;e.currentTarget.value='';void choose(file);}}/></label>
 {(fileData||busy||error)&&<button type="button" onClick={clear} disabled={busy}>Clear preview</button>}
 {busy&&<p role="status">Working locally…</p>}
 {error&&<p role="alert">Could not preview this file. Check its format, size and appointment records. No data was changed.</p>}
 {comparisonFailed&&<p role="alert">Could not compare against currently loaded saved appointments. No data was changed.</p>}
 {fileData&&disabled&&<p role="status">Save or clear the single appointment draft before importing, or wait for the active save to finish.</p>}
 {summary&&<div role="status"><p>{summary.total} appointments: {summary.allDay} all-day; {summary.timed} timed.</p><p>{summary.identical} match loaded saved records; {summary.sameIdChanged} share an ID but differ; {summary.unseen} IDs not found in the loaded records. {summary.overlapping} of the unseen appointments may overlap other timed appointments.</p><p>Loaded records will be checked again atomically before saving.</p></div>}
 <button type="button" disabled={disabled||busy||!eligible} onClick={submit}>Add new appointments</button>
 {notice&&<p role="status">{notice}</p>}
 </section>;
}
