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
 let pair=null;
 try { const p=pairedOffsets(civilOffset(date)); pair={forward:formatNative(nativeDate(p.forward)),reverse:formatNative(nativeDate(p.reflection)),civil:civilDate(p.reflection)}; } catch {}
 return <main><header className="brand"><h1>Infinite Horizon ∞</h1><p>Reflect · Live · Create</p></header><p>Independent chronology · civil scheduling</p>
 <label>External civil date <input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
 <section aria-live="polite">{pair?<><article><h2>Progression →</h2><p>{pair.forward}</p></article><article><h2>← Reflection</h2><p>{pair.reverse} · {pair.civil}</p></article></>:<p>Choose a supported civil date.</p>}</section>
 {pair&&<NativeGrid key={date} offset={civilOffset(date)} onSelect={n=>setDate(civilDate(n))}/>}
 <Button onPress={()=>setShowSchedule(v=>!v)}>{showSchedule?'Hide':'Show'} civil schedule</Button>
 {showSchedule&&<FullCalendar plugins={[dayGridPlugin,timeGridPlugin]} initialView="dayGridMonth" initialDate={pair?date:undefined} key={date} headerToolbar={{left:'prev,next today',center:'title',right:'dayGridMonth,timeGridWeek'}} events={[]}/>}
 <p>364-day native year · no inherited observances · no AI required.</p></main>;
}
