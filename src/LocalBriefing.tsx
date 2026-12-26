import {useEffect,useState} from 'react';
import {liveQuery} from 'dexie';
import {loadJourneys,type LocalEvent,type Journey} from './db';
import {appointmentBriefing,journeyReviewCount,watchBriefingClock} from './local-briefing.mjs';
export default function LocalBriefing({events,ready,selectedDate}:{events:LocalEvent[];ready:boolean;selectedDate:string|null}){
 const [open,setOpen]=useState(false),[now,setNow]=useState(Date.now),[journeys,setJourneys]=useState<Journey[]|null>(null),[journeyError,setJourneyError]=useState(false);
 useEffect(()=>{
  if(!open)return;
  let active=true;const stopClock=watchBriefingClock(window,document,setNow);
  const sub=liveQuery(loadJourneys).subscribe({next:rows=>{if(active)setJourneys(rows)},error:()=>{if(active){setJourneys(null);setJourneyError(true)}}});
  return()=>{active=false;stopClock();sub.unsubscribe();};
 },[open]);
 let summary:ReturnType<typeof appointmentBriefing>|null=null,due:number|null=null,invalidAppointments=false,invalidJourneys=false;
 if(open&&ready)try{summary=appointmentBriefing(events,now)}catch{invalidAppointments=true;}
 if(open&&selectedDate&&journeys)try{due=journeyReviewCount(journeys,selectedDate)}catch{invalidJourneys=true;}
 return <details onToggle={e=>{const next=e.currentTarget.open;if(next&&!open){setNow(Date.now());setJourneys(null);setJourneyError(false);}setOpen(next);}}><summary>Show local reminders</summary>{open&&<section aria-label="Local reminder summary"><p>On-screen only, updated every 30 seconds while open and when returning to the page. No background alarms, device notifications, or private titles. Appointment counts use the currently loaded calendar and UTC dates.</p>
 {summary?<><p>UTC today {summary.date}: {summary.allDay} all-day appointments.</p><p>{summary.ongoing} timed appointments in progress; {summary.startingSoon} starting within the next hour.</p><p>Next timed start: {summary.nextStart??'None in the loaded calendar'}</p></>:<p>{invalidAppointments?'Appointment summary unavailable for unsupported saved records.':ready?'Opening summary…':'Loaded appointments unavailable.'}</p>}
 {selectedDate&&<><h3>Journey reviews · {selectedDate}</h3><p>{journeyError||invalidJourneys?'Journey review count unavailable.':due===null?'Reading saved journeys…':due+' active personal journey reviews scheduled for this selected date.'}</p><p>Review due counts are cadence reminders, not completion records.</p></>}
 </section>}</details>;
}
