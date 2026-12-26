import LocalBriefing from './LocalBriefing';
import WholeLifeModes from './WholeLifeModes';
import Shelter from './Shelter';
import ReducedVisualPreference from './ReducedVisualPreference';
import GroundingWorksheet from './GroundingWorksheet';
import LocalAssistant from './LocalAssistant';
import FounderCovenant from './FounderCovenant';
import Feedback from './Feedback';
import LegacyStorageAudit from './LegacyStorageAudit';
import PortableExport from './PortableExport';
import DailyReviewImport from './DailyReviewImport';
import {flushSync} from 'react-dom';
import CivilCalendarExport from './CivilCalendarExport';
import RecurringAppointments from './RecurringAppointments';
import AppointmentImportPreview from './AppointmentImportPreview';
import {importAppointments} from './appointment-preview.mjs';
import {appendOccurrenceBatch,canAppendOccurrences,watchAppointmentDraft} from './recurrence.mjs';
import PersonalJourneys from './PersonalJourneys';
import DecisionJournal from './DecisionJournal';
import IndividualMedia from './IndividualMedia';
import LessonReview from './LessonReview';
import Goals from './Goals';
import Today from './Today';
import {solarLabel} from './founding-solar.mjs';
function foundingToday(){return solarLabel(new Date(),'Australia/Melbourne',-37.8136,144.9631).date;}
import {eventFromForm,timedConflicts,eventsOnCivilDate,conflictsOnCivilDate} from './event-store.mjs';
import {db,loadEvents,saveEventChanges,prepareDailyReviewImport,type LocalEvent} from './db';
import NativeGrid from './NativeGrid';
import {useEffect,useRef,useState} from 'react';
import {Button} from 'react-aria-components';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import {civilOffset,civilDate,nativePairForCivilDate} from './core.mjs';
export default function App(){
 const [date,setDate]=useState(foundingToday);
 const [lowDemand,setLowDemand]=useState(false);
 const [reducedVisual,setReducedVisual]=useState(false);
 const reviewNavigationGuard=useRef<()=>boolean>(()=>true);
 const reviewImportLock=useRef(false);
 const [reviewImporting,setReviewImporting]=useState(false);
 const [showSchedule,setShowSchedule]=useState(false);
 const [stored,setStored]=useState<{events:LocalEvent[];error:string}>({events:[],error:''});
 const [ready,setReady]=useState(false);
 const [busy,setBusy]=useState(false);
 const saving=useRef(false);
 useEffect(()=>{let active=true;loadEvents().then(events=>{if(active){setStored({events,error:''});setReady(true);}}).catch(()=>{if(active)setStored({events:[],error:'Local database could not be opened. Existing data has not been overwritten.'});});return()=>{active=false};},[]);
 const [title,setTitle]=useState('');
 const [editing,setEditing]=useState<string|null>(null);
 const [editDate,setEditDate]=useState<string|null>(null);
 const [timed,setTimed]=useState(false);
 const [startTime,setStartTime]=useState('09:00');
 const [endTime,setEndTime]=useState('10:00');
 const [formError,setFormError]=useState('');
 const [endCivilDate,setEndCivilDate]=useState<string|null>(null);
 useEffect(()=>watchAppointmentDraft(window,editing,title,timed,busy),[editing,title,timed,busy]);
 const eventStartDate=editing?editDate??date:date;
 const eventEndDate=endCivilDate??eventStartDate;
 function resetEventForm(){setEditing(null);setEditDate(null);setTitle('');setFormError('');setTimed(false);setStartTime('09:00');setEndTime('10:00');setEndCivilDate(null);}
 function selectDate(next:string){if(next===date)return;if(saving.current||reviewImportLock.current||!reviewNavigationGuard.current())return;if(!editing&&(title.trim()||timed)&&!window.confirm('Discard unsaved new appointment?'))return;if(!editing)resetEventForm();setDate(next);}
 async function save(events:LocalEvent[],appendOnly=false){if(!ready||saving.current||stored.error)return false;saving.current=true;setBusy(true);try{const updated:LocalEvent[]=appendOnly?await appendOccurrenceBatch(db,events):await saveEventChanges(stored.events,events);setStored({events:updated,error:''});return true;}catch{setStored(v=>({...v,error:'Could not save events. Reload to recover or resolve concurrent changes.'}));return false;}finally{saving.current=false;setBusy(false);}}
 async function commitImport(raw:string,expected:LocalEvent[]){if(!ready||saving.current||stored.error||!canAppendOccurrences(editing,title,timed))return false;saving.current=true;setBusy(true);try{const updated:LocalEvent[]=await importAppointments(db,raw,expected);setStored({events:updated,error:''});return true;}catch{return false;}finally{saving.current=false;setBusy(false);}}
 async function commitReviewImport(prepared:Awaited<ReturnType<typeof prepareDailyReviewImport>>){if(reviewImportLock.current||prepared.containsDate(date))throw Error('Selected date or import busy');reviewImportLock.current=true;try{flushSync(()=>setReviewImporting(true));return await prepared.commit();}finally{reviewImportLock.current=false;setReviewImporting(false);}}
 async function addEvent(){try{setFormError('');const original=editing?stored.events.find(x=>x.id===editing):undefined;const eventDate=editing?editDate:date;if(!eventDate||editing&&!original){setFormError('The original appointment is unavailable. Cancel and reload.');return;}const event=eventFromForm({id:editing??crypto.randomUUID(),title,date:eventDate,timed,startTime,endTime,endCivilDate:eventEndDate},original);if(timedConflicts(event,stored.events).length){setFormError('Appointment overlaps another timed event. Choose a different time.');return;}if(await save(editing?stored.events.map(x=>x.id===editing?event:x):[...stored.events,event])){resetEventForm();}}catch{setFormError('Enter valid UTC dates and times, with the end after the start.');}}
 let pair=null;
 try { pair=nativePairForCivilDate(date); } catch {}
 const dayEvents=eventsOnCivilDate(stored.events,date),dayConflicts=conflictsOnCivilDate(stored.events,date);
 return <main data-visual-intensity={reducedVisual?'reduced':undefined}><header className="brand"><h1>Infinite Horizon ∞</h1><p>Reflect · Live · Create</p></header><WholeLifeModes lowDemand={lowDemand} onLowDemandChange={setLowDemand}/><ReducedVisualPreference reduced={reducedVisual} onReducedChange={setReducedVisual}/><Shelter/><GroundingWorksheet/><div hidden={lowDemand}><IndividualMedia/></div><p>Founding Edition · Melbourne civil dawn reference</p><p>Founding epoch: 26 December 2026 · Dawn to dawn</p><button type="button" onClick={()=>selectDate(foundingToday())}>Current native day</button><LocalBriefing events={stored.events} ready={ready&&!busy&&!stored.error} selectedDate={pair?date:null}/>
 <label>External civil date <input type="date" value={date} onChange={e=>selectDate(e.target.value)}/></label>
 <section aria-live="polite">{pair?<><article><h2>Progression →</h2><p>{pair.forward}</p></article><article><h2>← Reflection</h2><p>{pair.reverse} · {pair.civil??'Reflected civil date is outside the supported range.'}</p></article></>:<p>Choose a supported civil date.</p>}</section>
 {pair&&<NativeGrid offset={civilOffset(date)} onSelect={n=>selectDate(civilDate(n))}/>}
 {!ready&&!stored.error&&<p role="status">Opening local database…</p>}
 {stored.error&&<p role="alert">{stored.error}</p>}
 <form onSubmit={e=>{e.preventDefault();addEvent();}}><fieldset disabled={busy}><legend>Appointment</legend>{editing&&<p role="status">Editing event on {editDate} (original civil date preserved).</p>}<label>Event title <input value={title} onChange={e=>setTitle(e.target.value)} required maxLength={200}/></label> <label><input type="checkbox" checked={timed} onChange={e=>setTimed(e.target.checked)}/>Timed appointment (UTC)</label>{timed&&<><p>Start date: {eventStartDate} (UTC)</p><label>Start UTC<input type="time" required value={startTime} onChange={e=>setStartTime(e.target.value)}/></label><label>End date (UTC)<input type="date" required min={eventStartDate} value={eventEndDate} onChange={e=>setEndCivilDate(e.target.value)}/></label><label>End UTC<input type="time" required value={endTime} onChange={e=>setEndTime(e.target.value)}/></label></>}{formError&&<p role="alert">{formError}</p>} <button disabled={!ready||busy||!pair||!title.trim()||!!stored.error}>{editing?'Save event':'Add event'}</button>{editing&&<button type="button" disabled={busy} onClick={resetEventForm}>Cancel</button>}</fieldset></form>
 <p>{dayEvents.length} appointment(s) covering this UTC date.</p>{dayConflicts.size>0&&<p role="status">Overlapping timed appointments on this UTC date.</p>}<ul>{dayEvents.map(e=><li key={e.id}>{e.title}{!e.allDay&&` · ${e.start.slice(0,10)} ${e.start.slice(11,16)}–${e.end?.slice(0,10)} ${e.end?.slice(11,16)} UTC${e.start.slice(0,10)!==date?' (continued)':''}`}{dayConflicts.has(e.id)&&' · Overlaps another timed appointment'} <button type="button" disabled={!ready||busy||!!stored.error} onClick={()=>{if(editing===e.id)return;if((editing||title.trim()||timed)&&!window.confirm(editing?'Discard current appointment edits?':'Discard unsaved new appointment?'))return;setEditing(e.id);setEditDate(e.start.slice(0,10));setFormError('');setTitle(e.title);setTimed(!e.allDay);setEndCivilDate(e.allDay?null:e.end?.slice(0,10)??null);if(!e.allDay){setStartTime(e.start.slice(11,16));setEndTime(e.end?.slice(11,16)??'10:00')}}}>Edit</button> <button type="button" disabled={!ready||busy||!!stored.error} onClick={async()=>{if(await save(stored.events.filter(x=>x.id!==e.id))&&editing===e.id)resetEventForm();}}>Remove</button></li>)}</ul>
 {pair&&<Today key={date} date={date} events={stored.events} navigationGuard={reviewNavigationGuard}/>}
 <div hidden={lowDemand}>{pair&&!reviewImporting&&<LessonReview key={date} date={date}/>}</div>
 <DecisionJournal date={pair?date:foundingToday()}/>
 <PersonalJourneys date={pair?date:null}/>
 <div hidden={lowDemand}><Goals/></div>
 <LocalAssistant/>
 {!canAppendOccurrences(editing,title,timed)&&<p role="status">Save or clear the single appointment draft before creating repeating appointments.</p>}
 <RecurringAppointments date={pair?date:null} events={stored.events} disabled={!ready||busy||!!stored.error||!canAppendOccurrences(editing,title,timed)} append={rows=>canAppendOccurrences(editing,title,timed)?save(rows,true):Promise.resolve(false)}/>
 <CivilCalendarExport events={stored.events} disabled={!ready||busy||!!stored.error}/>
 <LegacyStorageAudit/>
 <PortableExport/>
 <AppointmentImportPreview events={stored.events} disabled={!ready||busy||!!stored.error||!canAppendOccurrences(editing,title,timed)} commit={commitImport}/>
 <DailyReviewImport key={date} date={date} commit={commitReviewImport}/>
 <Button onPress={()=>setShowSchedule(v=>!v)}>{showSchedule?'Hide':'Show'} civil schedule</Button>
 {showSchedule&&<FullCalendar plugins={[dayGridPlugin,timeGridPlugin]} timeZone="UTC" initialView="dayGridMonth" initialDate={pair?date:undefined} key={date} headerToolbar={{left:'prev,next today',center:'title',right:'dayGridMonth,timeGridWeek'}} events={stored.events}/>}
 <p>364-day native year · civil holiday overlays planned · no AI required.</p><FounderCovenant/><Feedback/></main>;
}
