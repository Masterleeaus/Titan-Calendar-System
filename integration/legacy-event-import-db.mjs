import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadLegacyAppointments} from '../src/legacy-event-import.mjs';
const a={id:'a',title:'Old',start:'2026-12-26T23:30:00.123Z',end:'2026-12-27T00:30:00.789Z',allDay:false};
const b={id:'b',title:'Day',start:'2026-12-27',allDay:true};
const key='ih.events.v1',marker='legacy-events-v1';
async function withDB(fn){
 const db=new Dexie('legacy-event-'+crypto.randomUUID());db.version(1).stores({events:'id,start',metadata:'key'});
 try{await db.open();await fn(db);}finally{await db.delete();}
}
test('exact legacy rows added once, existing matching record kept and raw untouched',async()=>withDB(async db=>{
 await db.events.add(a);const raw=JSON.stringify([b,a]);const storage={getItem:k=>{assert.equal(k,key);return raw;}};
 assert.deepEqual(await loadLegacyAppointments(db,storage),[a,b]);
 assert.deepEqual(await db.metadata.get(marker),{key:marker,value:'imported'});
 await db.events.delete(a.id);
 assert.deepEqual(await loadLegacyAppointments(db,{getItem(){throw Error('must not reread old data');}}),[b]);
 assert.equal(storage.getItem(key),raw);
}));
test('unfamiliar or normalized legacy fields and conflicting existing ID abort without partial write or marker',async()=>withDB(async db=>{
 const changed={...a,title:'Current'};await db.events.add(changed);
 for(const rows of [[b,{...a,future:{evidence:'retain'}}],[b,{...a,title:' trimmed '}],[b,a],[b,b]]){
  const raw=JSON.stringify(rows);const storage={getItem:()=>raw};
  await assert.rejects(loadLegacyAppointments(db,storage));
  assert.deepEqual(await db.events.toArray(),[changed]);assert.equal(await db.metadata.get(marker),undefined);assert.equal(storage.getItem(key),raw);
 }
}));
test('storage changes or forced write failure roll back all additions and marker',async()=>withDB(async db=>{
 const raw=JSON.stringify([a,b]);let reads=0;
 await assert.rejects(loadLegacyAppointments(db,{getItem:()=>++reads===1?raw:JSON.stringify([a])}),/changed/);
 assert.equal(await db.events.count(),0);assert.equal(await db.metadata.get(marker),undefined);
 db.events.hook('creating',id=>{if(id==='b')throw Error('forced write failure');});
 await assert.rejects(loadLegacyAppointments(db,{getItem:()=>raw}));
 assert.equal(await db.events.count(),0);assert.equal(await db.metadata.get(marker),undefined);
}));
