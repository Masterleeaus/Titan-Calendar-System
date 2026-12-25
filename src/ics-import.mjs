import {parseAppointmentPreview,MAX_APPOINTMENT_PREVIEW_BYTES,MAX_APPOINTMENT_PREVIEW_RECORDS} from './appointment-preview.mjs';
const HEADER=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Infinite Horizon//Civil Calendar Export//EN','CALSCALE:GREGORIAN'];
const invalid=()=>new RangeError('Unsupported Infinite Horizon iCalendar export.');
function unfold(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).byteLength>MAX_APPOINTMENT_PREVIEW_BYTES||/\r(?!\n)/.test(raw))throw invalid();
 const lines=raw.replace(/\r\n/g,'\n').split('\n'),out=[];
 if(lines.at(-1)==='')lines.pop();
 for(const line of lines){
  if(!line||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\uD800-\uDFFF]/u.test(line))throw invalid();
  if(/^[ \t]/.test(line)){if(!out.length)throw invalid();out[out.length-1]+=line.slice(1);}
  else out.push(line);
 }
 return out;
}
function value(line,prefix){if(!line?.startsWith(prefix))throw invalid();return line.slice(prefix.length);}
function day(s){
 if(!/^\d{8}$/.test(s)||s.startsWith('0000'))throw invalid();
 const date=s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8);
 const ms=Date.parse(date+'T00:00:00Z');
 if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==date)throw invalid();
 return date;
}
function instant(s){
 if(!/^\d{8}T\d{6}Z$/.test(s))throw invalid();
 const date=day(s.slice(0,8)),iso=date+'T'+s.slice(9,11)+':'+s.slice(11,13)+':'+s.slice(13,15)+'.000Z';
 if(!Number.isFinite(Date.parse(iso))||new Date(iso).toISOString()!==iso)throw invalid();
 return iso;
}
function ownId(s){
 if(!/^(?:[0-9a-f]{4})+@infinite-horizon\.local$/.test(s))throw invalid();
 const hex=s.slice(0,s.indexOf('@'));let id='';
 for(let i=0;i<hex.length;i+=4)id+=String.fromCharCode(Number.parseInt(hex.slice(i,i+4),16));
 return id;
}
function title(s){
 let out='';
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(c==='\\'){
   const next=s[++i];
   if(next==='n'||next==='N')out+='\n';
   else if(next==='\\'||next===','||next===';')out+=next;
   else throw invalid();
  }else if(c===','||c===';')throw invalid();
  else out+=c;
 }
 return out;
}
// Restricted to this app's exported calendar shape, with no lossy property dropping.
export function ownIcsToAppointmentJson(raw){
 const lines=unfold(raw);
 if(!HEADER.every((line,i)=>lines[i]===line)||lines.at(-1)!=='END:VCALENDAR'||(lines.length-5)%7!==0)throw invalid();
 const count=(lines.length-5)/7;
 if(count<1||count>MAX_APPOINTMENT_PREVIEW_RECORDS)throw invalid();
 const events=[];
 for(let i=4;i<lines.length-1;i+=7){
  if(lines[i]!=='BEGIN:VEVENT'||lines[i+6]!=='END:VEVENT')throw invalid();
  const id=ownId(value(lines[i+1],'UID:'));
  instant(value(lines[i+2],'DTSTAMP:'));
  const summary=title(value(lines[i+5],'SUMMARY:'));
  const allDay=lines[i+3].startsWith('DTSTART;VALUE=DATE:');
  if(allDay){
   const start=day(value(lines[i+3],'DTSTART;VALUE=DATE:')),end=day(value(lines[i+4],'DTEND;VALUE=DATE:'));
   if(Date.parse(end+'T00:00:00Z')-Date.parse(start+'T00:00:00Z')!==86400000)throw invalid();
   events.push({id,title:summary,start,allDay:true});
  }else{
   const start=instant(value(lines[i+3],'DTSTART:')),end=instant(value(lines[i+4],'DTEND:'));
   events.push({id,title:summary,start,end,allDay:false});
  }
 }
 const json=JSON.stringify({format:'infinite-horizon-saved-records',version:1,exportedAt:instant(value(lines[6],'DTSTAMP:')),selectedGroups:['appointments'],records:{events}});
 parseAppointmentPreview(json);
 return json;
}
