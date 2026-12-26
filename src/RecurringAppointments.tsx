import {useEffect,useRef,useState} from 'react';
import type {LocalEvent} from './db';
import {previewOccurrences,makeAppointments,hasOccurrenceOverlap,watchAppointmentDraft} from './recurrence.mjs';
type Props={date:string|null;events:LocalEvent[];disabled:boolean;append:(rows:LocalEvent[])=>Promise<boolean>};
export default function RecurringAppointments({date,events,disabled,append}:Props){
 const [firstDate,setFirstDate]=useState(date??''),[title,setTitle]=useState(''),[frequency,setFrequency]=useState('weekly'),[count,setCount]=useState('4');
 const [timed,setTimed]=useState(false),[startTime,setStartTime]=useState('09:00'),[endTime,setEndTime]=useState('10:00');
 const [timeMode,setTimeMode]=useState<'utc'|'local'>('utc'),[zone,setZone]=useState('');
 const [localResult,setLocalResult]=useState<{key:string;rows:Omit<LocalEvent,'id'>[]|null;problem:string}|null>(null);
 const local=timed&&timeMode==='local',localKey=JSON.stringify([title,firstDate,frequency,count,startTime,endTime,zone]);
 function calculateLocal(){
  try{if(zone==='UTC')throw new RangeError('Choose UTC mode instead.');const rows=previewOccurrences({title,firstDate,frequency,count:Number(count),timed,startTime,endTime,timeZone:zone});setLocalResult({key:localKey,rows,problem:''});}
  catch(e){setLocalResult({key:localKey,rows:null,problem:e instanceof Error?e.message:'Could not resolve local time.'});}
 }
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('');const lock=useRef(false);
 useEffect(()=>watchAppointmentDraft(window,null,title,false,busy),[title,busy]);
 let preview:Omit<LocalEvent,'id'>[]|null=null,problem='';
 if(title.trim())try{if(local){if(localResult?.key===localKey){preview=localResult.rows;problem=localResult.problem;}}else preview=previewOccurrences({title,firstDate,frequency,count:Number(count),timed,startTime,endTime});if(preview&&hasOccurrenceOverlap(preview,events))problem='One or more timed occurrences overlaps a saved appointment. Choose other times or dates.';}catch{problem='Enter valid dates, 2–31 occurrences and, if timed, an end after the start on the same day.';}
 async function submit(){
  if(disabled||lock.current||!preview||problem)return;
  lock.current=true;setBusy(true);setStatus('');
  try{if(await append(makeAppointments(preview))){setTitle('');setStatus('All occurrences saved as independent appointments.');}else setStatus('No occurrences confirmed saved. Check the saved calendar before retrying.');}
  catch{setStatus('Could not create appointments. Check the saved calendar before retrying.');}
  finally{lock.current=false;setBusy(false);}
 }
 return <section aria-label="Create repeating appointments"><h2>Create repeating appointments</h2><p>Preview 2–31 daily or weekly occurrences before adding them. Each is saved separately and can be edited or removed individually. Choose fixed UTC hours or local wall hours in a region/city time zone. Local mode supports civil years 2000–2099; missing or repeated clock times are rejected. Saved occurrences store UTC instants, not a future time-zone rule. Overnight repeats are not supported here.</p><form onSubmit={e=>{e.preventDefault();void submit();}} onChange={()=>setStatus('')}><fieldset disabled={disabled||busy}><legend>New appointments</legend>
 <label>Title<input required maxLength={200} value={title} onChange={e=>setTitle(e.target.value)}/></label>
 <label>First civil date<input type="date" required value={firstDate} onChange={e=>setFirstDate(e.target.value)}/></label>
 <button type="button" disabled={!date} onClick={()=>{setFirstDate(date??'');setStatus('');}}>Use selected calendar date</button>
 <label>Repeat<select value={frequency} onChange={e=>setFrequency(e.target.value)}><option value="daily">Daily</option><option value="weekly">Weekly</option></select></label>
 <label>Occurrences (including first)<input type="number" min={2} max={31} step={1} required value={count} onChange={e=>setCount(e.target.value)}/></label>
 <label><input type="checkbox" checked={timed} onChange={e=>setTimed(e.target.checked)}/>Timed appointments</label>
 {timed&&<><label>Time basis<select value={timeMode} onChange={e=>setTimeMode(e.target.value as 'utc'|'local')}><option value="utc">Fixed UTC</option><option value="local">Local wall time</option></select></label>{local&&<label>IANA region/city<input required value={zone} placeholder="Australia/Melbourne" onChange={e=>setZone(e.target.value)}/></label>}<label>Start {local?'local':'UTC'}<input type="time" required value={startTime} onChange={e=>setStartTime(e.target.value)}/></label><label>End {local?'local':'UTC'}<input type="time" required value={endTime} onChange={e=>setEndTime(e.target.value)}/></label>{local&&<button type="button" disabled={!title.trim()} onClick={calculateLocal}>Calculate local-time preview</button>}</>}
 {preview&&<><h3>Preview ({preview.length} individual appointments)</h3>{local&&<p>Resolved from {zone} using this device's time-zone data. Check the resulting UTC instants before saving.</p>}<ol>{preview.map((p,i)=><li key={i}>{p.start}{!p.allDay&&` – ${p.end} UTC`}</li>)}</ol></>}
 {problem&&<p role="alert">{problem}</p>}
 <button type="submit" disabled={!preview||!!problem}>Create {preview?.length??''} appointments</button></fieldset></form><p role="status">{status}</p></section>;
}
