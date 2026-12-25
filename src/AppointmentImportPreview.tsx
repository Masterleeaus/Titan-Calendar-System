import {useRef,useState} from 'react';
import type {LocalEvent} from './db';
import {MAX_APPOINTMENT_PREVIEW_BYTES,parseAppointmentPreview,summarizeAppointmentPreview} from './appointment-preview.mjs';
export default function AppointmentImportPreview({events,disabled}:{events:LocalEvent[];disabled:boolean}){
 const [rows,setRows]=useState<LocalEvent[]|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(false);
 const generation=useRef(0);
 function clear(){generation.current++;setRows(null);setError(false);setBusy(false);}
 async function choose(file:File|null){
  clear();if(!file)return;const seq=generation.current;setBusy(true);
  try{
   if(file.size>MAX_APPOINTMENT_PREVIEW_BYTES)throw new Error('File too large');
   const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
   const parsed=parseAppointmentPreview(raw) as LocalEvent[];
   if(seq===generation.current)setRows(parsed);
  }catch{if(seq===generation.current)setError(true);}
  finally{if(seq===generation.current)setBusy(false);}
 }
 let summary:ReturnType<typeof summarizeAppointmentPreview>|null=null,comparisonFailed=false;
 if(rows&&!disabled){try{summary=summarizeAppointmentPreview(rows,events);}catch{comparisonFailed=true;}}
 return <section aria-label="Preview appointment export"><h2>Preview appointment export</h2>
 <p>Choose an Infinite Horizon version 1 JSON export containing only appointments (up to 512 KiB and 1,000 records). This local preview displays counts, not personal titles. Nothing is imported, uploaded or changed. Other data groups and calendar formats are not supported here.</p>
 <label>Appointment-only JSON file<input type="file" accept=".json,application/json" disabled={disabled} onChange={e=>{const file=e.currentTarget.files?.[0]??null;e.currentTarget.value='';void choose(file);}}/></label>
 {(rows||busy||error)&&<button type="button" onClick={clear}>Clear preview</button>}
 {busy&&<p role="status">Reading local file…</p>}
 {error&&<p role="alert">Could not preview this file. Check its format, size and appointment records. No data was changed.</p>}
 {comparisonFailed&&<p role="alert">Could not compare against currently loaded saved appointments. No data was changed.</p>}
 {rows&&disabled&&<p role="status">Saved appointment comparison is temporarily unavailable.</p>}
 {summary&&<div role="status"><p>{summary.total} appointments: {summary.allDay} all-day; {summary.timed} timed.</p><p>{summary.identical} match loaded saved records; {summary.sameIdChanged} share an ID but differ; {summary.unseen} IDs not found in the loaded records. {summary.overlapping} of the unseen appointments may overlap other timed appointments.</p><p>Comparisons use this app’s currently loaded records, not a guarantee of actual database availability or import readiness. No records have been written.</p></div>}
 </section>;
}
