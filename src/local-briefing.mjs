import {canonicalStoredEvent} from './event-persistence.mjs';
import {journeyPosition,validateStoredJourney} from './personal-journey.mjs';
import {toOffset} from './coordinates.mjs';
// Counts only. Never return appointment titles, IDs, or private journal text.
export function appointmentBriefing(events,now){
 if(!Array.isArray(events)||!Number.isSafeInteger(now))throw new RangeError('Invalid briefing input');
 const date=new Date(now).toISOString().slice(0,10);
 toOffset(date);
 let allDay=0,ongoing=0,startingSoon=0,nextStart=null;
 const ids=new Set();
 for(const raw of events){
  const e=canonicalStoredEvent(raw);
  if(ids.has(e.id))throw new RangeError('Duplicate appointment');
  ids.add(e.id);
  if(e.allDay){if(e.start===date)allDay++;continue;}
  const start=Date.parse(e.start),end=Date.parse(e.end);
  if(start<=now&&now<end)ongoing++;
  if(start>now){
   if(start<=now+3600000)startingSoon++;
   if(nextStart===null||start<nextStart)nextStart=start;
  }
 }
 return {date,allDay,ongoing,startingSoon,nextStart:nextStart===null?null:new Date(nextStart).toISOString()};
}
export function journeyReviewCount(journeys,date){
 if(!Array.isArray(journeys))throw new RangeError('Invalid journeys');
 toOffset(date);
 const ids=new Set();
 let due=0;
 for(const raw of journeys){
  const j=validateStoredJourney(raw);
  if(ids.has(j.id))throw new RangeError('Duplicate journey');
  ids.add(j.id);
  if(journeyPosition(j,date).reviewDue)due++;
 }
 return due;
}

// Refresh on tab resume as well as the existing open-panel interval; no notifications.
export function watchBriefingClock(target,doc,update,clock=Date.now){
 const refresh=()=>update(clock());
 const visible=()=>{if(doc.visibilityState==='visible')refresh();};
 refresh();const timer=target.setInterval(refresh,30000);
 target.addEventListener('focus',refresh);doc.addEventListener('visibilitychange',visible);
 return ()=>{target.clearInterval(timer);target.removeEventListener('focus',refresh);doc.removeEventListener('visibilitychange',visible);};
}
