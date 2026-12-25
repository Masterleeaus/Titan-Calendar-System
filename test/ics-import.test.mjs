import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exportCivilIcs} from '../src/ics-export.mjs';
import {ownIcsToAppointmentJson} from '../src/ics-import.mjs';
import {parseAppointmentPreview,summarizeAppointmentPreview,MAX_APPOINTMENT_PREVIEW_BYTES} from '../src/appointment-preview.mjs';
const rows=[{id:'💡',title:'a, b; c\\ d\n'+'🤖'.repeat(40),start:'2026-12-26',allDay:true},{id:'b',title:'Night',start:'2026-12-26T23:30:15.000Z',end:'2026-12-27T01:20:30.000Z',allDay:false}];
const ics=exportCivilIcs(rows,new Date('2026-12-26T00:00:00Z'));
const decode=raw=>parseAppointmentPreview(ownIcsToAppointmentJson(raw));
test('own folded unicode export roundtrips UTC seconds, overnight and exclusive all-day end',()=>{
 assert.deepEqual(decode(ics),rows);
 assert.deepEqual(decode(ics.replace(/\r\n/g,'\n')),rows);
 assert.equal(summarizeAppointmentPreview(decode(ics),rows).identical,2);
});
test('foreign, unsupported or lossy calendar properties are rejected, not projected',()=>{
 for(const changed of [ics.replace('VERSION:2.0','VERSION:1.0'),ics.replace('DTEND;VALUE=DATE:20261227','DTEND;VALUE=DATE:20261228'),ics.replace('END:VEVENT','RRULE:FREQ=DAILY\r\nEND:VEVENT'),ics.replace('DTSTART:','DTSTART;TZID=Australia/Melbourne:'),ics.replace('SUMMARY:','X-SUMMARY:'),ics.replace('DTSTAMP:20261226T000000Z','DTSTAMP:20260230T000000Z'),ics.replace('@infinite-horizon.local','@foreign.example'),ics.replace('SUMMARY:Night','SUMMARY:bad\\q'),ics.replace('SUMMARY:Night','SUMMARY:bad,comma'),ics.replace('DTSTART:20261226T233015Z','DTSTART:20261226T233015'),ics.replace('END:VCALENDAR','END:VCALENDAR\r\nX-OTHER:1')])assert.throws(()=>decode(changed));
 assert.throws(()=>decode('x'.repeat(MAX_APPOINTMENT_PREVIEW_BYTES+1)));
 const one=exportCivilIcs([rows[1]],new Date('2026-12-26T00:00:00Z'));
 const event=one.slice(one.indexOf('BEGIN:VEVENT'),one.indexOf('END:VCALENDAR'));
 assert.throws(()=>decode(one.replace('END:VCALENDAR',event+'END:VCALENDAR')),/Duplicate/);
});
