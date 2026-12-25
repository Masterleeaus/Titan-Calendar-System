import Today from './Today';
import {decodeEvents,encodeEvents,validateEvent} from './event-store.mjs';
import NativeGrid from './NativeGrid';
import {useState} from 'react';
import {Button} from 'react-aria-components';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import {civilOffset,civilDate,nativeDate,formatNative,pairedOffsets} from './core.mjs';
export default function App(){
 const [date,setDate]=useState('2026-12-25');
 const [showSchedule,setShowSchedule]=useState(false);
 const [stored,setStored]=useState(()=>{try{return {events:decodeEvents(localStorage.getItem('ih.events.v1')),error:''}}catch{return {events:[] as {id:string,title:string,start:string,allDay:boolean}[],error:'Local event storage could not be read. Changes are disabled to protect existing data.'}}});
 const [title,setTitle]=useState('');
 const [editing,setEditing]=useState<string|null>(null);
 function save(events:typeof stored.events){if(stored.error)return;try{localStorage.setItem('ih.events.v1',encodeEvents(events));setStored({events,error:''});}catch{setStored(v=>({...v,error:'Could not save events. Existing data has been retained.'}));}}
 function addEvent(){try{const event=validateEvent({id:crypto.randomUUID(),title,start:date});save(editing?stored.events.map(x=>x.id===editing?{...event,id:editing}:x):[...stored.events,event]);setTitle('');setEditing(null);}catch{setStored(v=>({...v,error:'Could not create event. Reload before retrying.'}));}}
 let pair=null;
 try { const p=pairedOffsets(civilOffset(date)); pair={forward:formatNative(nativeDate(p.forward)),reverse:formatNative(nativeDate(p.reflection)),civil:civilDate(p.reflection)}; } catch {}
 return <main><header className="brand"><h1>Infinite Horizon ∞</h1><p>Reflect · Live · Create</p></header><p>Independent chronology · civil scheduling</p>
 <label>External civil date <input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
 <section aria-live="polite">{pair?<><article><h2>Progression →</h2><p>{pair.forward}</p></article><article><h2>← Reflection</h2><p>{pair.reverse} · {pair.civil}</p></article></>:<p>Choose a supported civil date.</p>}</section>
 {pair&&<NativeGrid key={date} offset={civilOffset(date)} onSelect={n=>setDate(civilDate(n))}/>}
 {stored.error&&<p role="alert">{stored.error}</p>}
 <form onSubmit={e=>{e.preventDefault();addEvent();}}><label>New all-day event <input value={title} onChange={e=>setTitle(e.target.value)} required maxLength={200}/></label> <button disabled={!pair||!title.trim()||!!stored.error}>{editing?'Save event':'Add event'}</button>{editing&&<button type="button" onClick={()=>{setEditing(null);setTitle('')}}>Cancel</button>}</form>
 <ul>{stored.events.filter(e=>e.start===date).map(e=><li key={e.id}>{e.title} <button type="button" disabled={!!stored.error} onClick={()=>{setEditing(e.id);setTitle(e.title)}}>Edit</button> <button type="button" disabled={!!stored.error} onClick={()=>save(stored.events.filter(x=>x.id!==e.id))}>Remove</button></li>)}</ul>
 {pair&&<Today key={date} date={date} events={stored.events}/>}
 <Button onPress={()=>setShowSchedule(v=>!v)}>{showSchedule?'Hide':'Show'} civil schedule</Button>
 {showSchedule&&<FullCalendar plugins={[dayGridPlugin,timeGridPlugin]} initialView="dayGridMonth" initialDate={pair?date:undefined} key={date} headerToolbar={{left:'prev,next today',center:'title',right:'dayGridMonth,timeGridWeek'}} events={stored.events}/>}
 <p>364-day native year · no inherited observances · no AI required.</p></main>;
}
