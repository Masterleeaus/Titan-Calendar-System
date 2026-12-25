import {validateEvent} from './event-store.mjs';
const encoder=new TextEncoder();
const CRLF='\r\n';
// Fold by UTF-8 octets, counting the continuation space.
function fold(line){
 let bytes=0,result='';
 for(const char of line){
  const width=encoder.encode(char).length;
  if(bytes+width>75){result+=CRLF+' ';bytes=1;}
  result+=char;bytes+=width;
 }
 return result;
}
function textValue(value){
 if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\uD800-\uDFFF]/u.test(value))throw new RangeError('An event title contains unsupported characters.');
 return value.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
}
function uid(id){
 let hex='';
 for(let i=0;i<id.length;i++)hex+=id.charCodeAt(i).toString(16).padStart(4,'0');
 return hex+'@infinite-horizon.local';
}
function civilDate(value){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000'))throw new RangeError('Event falls outside the supported iCalendar date range.');
 return value.replace(/-/g,'');
}
function utcTime(value,allowFraction=false){
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)||value.startsWith('0000'))throw new RangeError('Event falls outside the supported iCalendar date range.');
 if(!allowFraction&&value.slice(20,23)!=='000')throw new RangeError('An event has sub-second precision which iCalendar cannot represent exactly.');
 return value.slice(0,19).replace(/[-:]/g,'')+'Z';
}
export function exportCivilIcs(events,createdAt=new Date()){
 if(!Array.isArray(events)||!events.length)throw new RangeError('Export requires at least one event.');
 const timestamp=utcTime(createdAt.toISOString(),true),ids=new Set();
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Infinite Horizon//Civil Calendar Export//EN','CALSCALE:GREGORIAN'];
 for(const raw of events){
  if(!raw||typeof raw.allDay!=='boolean'||(raw.allDay&&raw.end!==undefined))throw new RangeError('Unsupported event format.');
  const e=validateEvent(raw);
  if(ids.has(e.id))throw new RangeError('Duplicate event ID.');
  ids.add(e.id);
  lines.push('BEGIN:VEVENT','UID:'+uid(e.id),'DTSTAMP:'+timestamp);
  if(e.allDay){
   const next=new Date(e.start+'T00:00:00Z');next.setUTCDate(next.getUTCDate()+1);
   lines.push('DTSTART;VALUE=DATE:'+civilDate(e.start),'DTEND;VALUE=DATE:'+civilDate(next.toISOString().split('T')[0]));
  }else lines.push('DTSTART:'+utcTime(e.start),'DTEND:'+utcTime(e.end));
  lines.push('SUMMARY:'+textValue(e.title),'END:VEVENT');
 }
 lines.push('END:VCALENDAR');
 return lines.map(fold).join(CRLF)+CRLF;
}
