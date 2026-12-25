import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {importAppointments} from '../src/appointment-preview.mjs';
const a={id:'a',title:'Original',start:'2026-12-26T23:30:00.500Z',end:'2026-12-27T00:30:00.125Z',allDay:false};
const b={id:'b',title:'New',start:'2026-12-27T00:30:00.125Z',end:'2026-12-27T01:30:00.789Z',allDay:false};
const c={id:'c',title:'Day',start:'2026-12-28',allDay:true};
const raw=(events,selectedGroups=['appointments'])=>JSON.stringify({format:'infinite-horizon-saved-records',version:1,exportedAt:'2026-12-26T00:00:00.000Z',selectedGroups,records:{events}});
async function withDB(fn){
 const db=new Dexie('appointment-import-'+crypto.randomUUID());db.version(1).stores({events:'id,start',metadata:'key'});
 try{await db.open();await db.events.add(a);await db.metadata.add({key:'private',value:'untouched'});await fn(db);assert.deepEqual(await db.metadata.toArray(),[{key:'private',value:'untouched'}]);}finally{await db.delete();}
}
test('appointment import skips only identical IDs, preserves exact milliseconds and appends atomically',async()=>withDB(async db=>{
 const result=await importAppointments(db,raw([a,b,c]),[a]);
 assert.deepEqual(result,[a,b,c]);
 assert.deepEqual(await importAppointments(db,raw([a,b,c]),[c,a,b]),[a,b,c]);
 assert.deepEqual(await db.events.toArray(),[a,b,c]);
}));
test('changed ID, overlap with existing or other new record, mixed scope and unsupported snapshot all fail closed',async()=>withDB(async db=>{
 const overlap={...b,id:'overlap',start:a.start,end:b.end};
 for(const contents of [raw([{...a,title:'changed'},c]),raw([overlap,c]),raw([b,{...b,id:'other'},c]),raw([b,c],['appointments','decisionJournal'])]){
  await assert.rejects(importAppointments(db,contents,[a]));
  assert.deepEqual(await db.events.toArray(),[a]);
 }
 await db.events.update(a.id,{extra:'retain'});
 const unsupported={...a,extra:'retain'};
 await assert.rejects(importAppointments(db,raw([b,c]),[unsupported]));
 assert.deepEqual(await db.events.toArray(),[unsupported]);
}));
test('snapshot compare detects other-tab edits, removals, and new rows; competing calls only one commits',async()=>withDB(async db=>{
 await db.events.update(a.id,{title:'Other tab'});
 await assert.rejects(importAppointments(db,raw([a,b]),[a]),/changed/);
 assert.equal((await db.events.get(a.id)).title,'Other tab');
 await db.events.delete(a.id);
 await assert.rejects(importAppointments(db,raw([a,b]),[a]),/changed/);
 assert.equal(await db.events.count(),0);
 await db.events.add(a);await db.events.add(c);
 await assert.rejects(importAppointments(db,raw([a,b]),[a]),/changed/);
 const expected=[a,c];
 const results=await Promise.allSettled([importAppointments(db,raw([a,b]),expected),importAppointments(db,raw([a,{...c,id:'d'}]),expected)]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
 assert.equal(results.filter(r=>r.status==='rejected').length,1);
 assert.equal(await db.events.count(),3);
}));
test('failed bulk add rolls back earlier inserts',async()=>withDB(async db=>{
 db.events.hook('creating',(key)=>{if(key==='c')throw new Error('forced write failure');});
 await assert.rejects(importAppointments(db,raw([b,c]),[a]));
 assert.deepEqual(await db.events.toArray(),[a]);
}));
