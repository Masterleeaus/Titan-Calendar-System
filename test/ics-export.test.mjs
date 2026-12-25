import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exportCivilIcs} from '../src/ics-export.mjs';
const stamp=new Date('2026-12-26T01:02:03.123Z');
const allDay={id:'unique',title:'New year',allDay:true,start:'2026-12-31'};
const timed={id:'timed',title:'Overnight',allDay:false,start:'2026-12-31T23:58:30.000Z',end:'2027-01-01T01:02:45.000Z'};
const unfold=ics=>ics.replace(/\r\n[ \t]/g,'');
test('civil dates have exclusive next day, UTC timed dates retain seconds and cross-day end',()=>{
 const output=unfold(exportCivilIcs([allDay,timed],stamp));
 assert.ok(output.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
 assert.ok(output.endsWith('END:VCALENDAR\r\n'));
 assert.match(output,/DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101\r\n/);
 assert.match(output,/DTSTART:20261231T235830Z\r\nDTEND:20270101T010245Z\r\n/);
 assert.equal((output.match(/DTSTAMP:20261226T010203Z\r\n/g)||[]).length,2);
});
test('escape untrusted title text, no extra properties or private fields, fold UTF-8 safely',()=>{
 const title='a;\\b,c\r\nBEGIN:VEVENT\n'+'🌏é'.repeat(35);
 const output=exportCivilIcs([{...allDay,title,privateReason:'DO NOT SHARE'}],stamp);
 assert.ok(output.split('\r\n').every(line=>Buffer.byteLength(line,'utf8')<=75));
 assert.equal((output.match(/\r\nBEGIN:VEVENT\r\n/g)||[]).length,1);
 assert.ok(unfold(output).includes('SUMMARY:a\\;\\\\b\\,c\\nBEGIN:VEVENT\\n'+'🌏é'.repeat(35)+'\r\n'));
 assert.ok(!output.includes('DO NOT SHARE'));
 assert.ok(!output.includes('\ufffd'));
});
test('stable unique UID even with arbitrary ID characters; no ID injection',()=>{
 const events=[{...allDay,id:'a\r\nX:1'},{...allDay,id:'a😀'}];
 const uids=ics=>unfold(ics).split('\r\n').filter(line=>line.startsWith('UID:'));
 const first=uids(exportCivilIcs(events,stamp));
 assert.equal(new Set(first).size,2);
 assert.ok(first.every(line=>/^UID:[0-9a-f]+@infinite-horizon\.local$/.test(line)));
 assert.deepEqual(first,uids(exportCivilIcs(events,new Date('2026-12-27T00:00:00Z'))));
});
test('fail closed for unrepresentable timestamps, invalid records, duplicate IDs and no events',()=>{
 assert.throws(()=>exportCivilIcs([{...timed,start:'2026-12-31T23:58:30.123Z'}],stamp),/sub-second/);
 assert.throws(()=>exportCivilIcs([{...allDay,start:'9999-12-31'}],stamp),/date range/);
 assert.throws(()=>exportCivilIcs([{...allDay,title:'hi\u0000there'}],stamp),/characters/);
 assert.throws(()=>exportCivilIcs([allDay,allDay],stamp),/Duplicate/);
 assert.throws(()=>exportCivilIcs([],stamp),/at least one/);
 assert.throws(()=>exportCivilIcs([{...allDay,start:'2026-02-31'}],stamp));
});
