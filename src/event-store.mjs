// Deterministic event validation; civil all-day dates and UTC timed instants.
function civil(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;}
function instant(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;}
export function validateEvent(event){
 if(!event||typeof event.id!=='string'||!event.id||typeof event.title!=='string'||!event.title.trim())throw new TypeError('Invalid event');
 const base={id:event.id,title:event.title.trim(),start:event.start};
 if(event.allDay===false){
  if(!instant(event.start)||!instant(event.end)||event.end<=event.start)throw new RangeError('Invalid timed interval');
  return {...base,allDay:false,end:event.end};
 }
 if(!civil(event.start))throw new RangeError('Invalid civil date');
 return {...base,allDay:true};
}
export function decodeEvents(raw){
 if(raw===null)return [];
 const data=JSON.parse(raw);
 if(!Array.isArray(data))throw new TypeError('Invalid event store');
 const events=data.map(validateEvent);
 if(new Set(events.map(e=>e.id)).size!==events.length)throw new TypeError('Duplicate event ID');
 return events;
}
export function encodeEvents(events){return JSON.stringify(decodeEvents(JSON.stringify(events)));}
export function timedConflicts(candidate,events){
 const c=validateEvent(candidate);
 if(c.allDay)return [];
 return events.map(validateEvent).filter(e=>!e.allDay&&e.id!==c.id&&e.start<c.end&&c.start<e.end);
}

// Keep exact instants unchanged by the minute-resolution editor, including overnight dates.
export function eventFromForm({id,title,date,timed,startTime,endTime,endCivilDate},original){
 const prior=original?validateEvent(original):null;
 if(prior&&(prior.id!==id||prior.start.slice(0,10)!==date))throw new RangeError('Original appointment mismatch');
 if(!timed)return validateEvent({id,title,start:date,allDay:true});
 const priorTimed=prior?.allDay===false?prior:null;
 const start=priorTimed&&priorTimed.start.slice(11,16)===startTime?priorTimed.start:date+'T'+startTime+':00.000Z';
 const endDate=endCivilDate===undefined?(priorTimed?priorTimed.end.slice(0,10):date):endCivilDate;
 if(!civil(endDate))throw new RangeError('Invalid end civil date');
 const end=priorTimed&&priorTimed.end.slice(0,10)===endDate&&priorTimed.end.slice(11,16)===endTime?priorTimed.end:endDate+'T'+endTime+':00.000Z';
 return validateEvent({id,title,start,end,allDay:false});
}

/** Return original records covering a civil UTC date without clipping or rewriting them.
 * @template {{id:string,title:string,start:string,allDay:boolean,end?:string}} T
 * @param {T[]} events @param {string} date
 * @returns {T[]}
 */
export function eventsOnCivilDate(events,date){
 if(!civil(date))return [];
 const midnight=date+'T00:00:00.000Z';
 return events.filter(e=>e.allDay?e.start===date:e.start.slice(0,10)<=date&&typeof e.end==='string'&&e.end>midnight);
}
/** Only count conflicts occurring on this UTC date; adjacent endpoints do not conflict. */
export function conflictsOnCivilDate(events,date){
 const timed=eventsOnCivilDate(events,date).filter(e=>!e.allDay),ids=new Set();
 for(let i=0;i<timed.length;i++)for(let j=i+1;j<timed.length;j++){
  const a=timed[i],b=timed[j];
  if(a.start<b.end&&b.start<a.end){ids.add(a.id);ids.add(b.id);}
 }
 return ids;
}
