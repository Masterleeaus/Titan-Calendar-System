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
