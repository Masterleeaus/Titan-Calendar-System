import Today from './Today';
import {solarLabel} from './founding-solar.mjs';
function foundingToday(){return solarLabel(new Date(),'Australia/Melbourne',-37.8136,144.9631).date;}
import {validateEvent} from './event-store.mjs';
import {loadEvents,saveEventChanges,type LocalEvent} from './db';
import NativeGrid from './NativeGrid';
import {useEffect,useRef,useState} from 'react';
import {Button} from 'react-aria-components';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import {civilOffset,civilDate,nativeDate,formatNative,pairedOffsets} from './core.mjs';
export default function App(){
 const [date,setDate]=useState(foundingToday);
 const [showSchedule,setShowSchedule]=useState(false);
 const [stored,setStored]=useState<{events:LocalEvent[];error:string}>({events:[],error:''});
 const [ready,setReady]=useState(false);
 const [busy,setBusy]=useState(false);
 const saving=useRef(false);
 useEffect(()=>{let active=true;loadEvents().then(events=>{if(active){setStored({events,error:''});setReady(true);}}).catch(()=>{if(active)setStored({events:[],error:'Local database could not be opened. Existing data has not been overwritten.'});});return()=>{active=false};},[]);
 const [title,setTitle]=useState('');
 const [editing,setEditing]=useState<string|null>(null);
 async function save(events:LocalEvent[]){if(!ready||saving.current||stored.error)return false;saving.current=true;setBusy(true);try{const updated=await saveEventChanges(stored.events,events);setStored({events:updated,error:''});return true;}catch{setStored(v=>({...v,error:'Could not save events. Reload to recover or resolve concurrent changes.'}));return false;}finally{saving.current=false;setBusy(false);}}
 async function addEvent(){try{const event=validateEvent({id:editing??crypto.randomUUID(),title,start:date});if(await save(editing?stored.events.map(x=>x.id===editing?event:x):[...stored.events,event])){setTitle('');setEditing(null);}}catch{setStored(v=>({...v,error:'Could not create event. Reload before retrying.'}));}}
 let pair=null;
 try { const p=pairedOffsets(civilOffset(date)); pair={forward:formatNative(nativeDate(p.forward)),reverse:formatNative(nativeDate(p.reflection)),civil:civilDate(p.reflection)}; } catch {}
 return <main><header className="brand"><h1>Infinite Horizon ∞</h1><p>Reflect · Live · Create</p></header><p>Founding Edition · Melbourne civil dawn reference</p><p>Founding epoch: 26 December 2026 · Dawn to dawn</p><button type="button" onClick={()=>setDate(foundingToday())}>Current native day</button>
 <label>External civil date <input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
 <section aria-live="polite">{pair?<><article><h2>Progression →</h2><p>{pair.forward}</p></article><article><h2>← Reflection</h2><p>{pair.reverse} · {pair.civil}</p></article></>:<p>Choose a supported civil date.</p>}</section>
 {pair&&<NativeGrid key={date} offset={civilOffset(date)} onSelect={n=>setDate(civilDate(n))}/>}
 {!ready&&!stored.error&&<p role="status">Opening local database…</p>}
 {stored.error&&<p role="alert">{stored.error}</p>}
 <form onSubmit={e=>{e.preventDefault();addEvent();}}><label>New all-day event <input value={title} onChange={e=>setTitle(e.target.value)} required maxLength={200}/></label> <button disabled={!ready||busy||!pair||!title.trim()||!!stored.error}>{editing?'Save event':'Add event'}</button>{editing&&<button type="button" onClick={()=>{setEditing(null);setTitle('')}}>Cancel</button>}</form>
 <ul>{stored.events.filter(e=>e.start===date).map(e=><li key={e.id}>{e.title} <button type="button" disabled={!ready||busy||!!stored.error} onClick={()=>{setEditing(e.id);setTitle(e.title)}}>Edit</button> <button type="button" disabled={!ready||busy||!!stored.error} onClick={()=>save(stored.events.filter(x=>x.id!==e.id))}>Remove</button></li>)}</ul>
 {pair&&<Today key={date} date={date} events={stored.events}/>}
 <Button onPress={()=>setShowSchedule(v=>!v)}>{showSchedule?'Hide':'Show'} civil schedule</Button>
 {showSchedule&&<FullCalendar plugins={[dayGridPlugin,timeGridPlugin]} initialView="dayGridMonth" initialDate={pair?date:undefined} key={date} headerToolbar={{left:'prev,next today',center:'title',right:'dayGridMonth,timeGridWeek'}} events={stored.events}/>}
 <p>364-day native year · civil holiday overlays planned · no AI required.</p></main>;
}
