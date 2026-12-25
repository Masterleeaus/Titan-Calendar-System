import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {persistEventChanges} from '../src/event-persistence.mjs';
test('unrelated writes preserve opaque records; unsafe mutations and stale saves roll back',async()=>{
 const db=new Dexie('event-persistence-test');db.version(1).stores({events:'id,start'});
 try{
  await db.open();
  const opaque={id:'opaque',title:'Original',start:'2026-12-26',allDay:true,extra:{value:undefined,stamp:new Date('2026-12-26T00:00:00Z')}};
  const timed={id:'timed',title:'Precise',start:'2026-12-26T23:00:00.500Z',end:'2026-12-27T01:00:00.125Z',allDay:false};
  const added={id:'added',title:'New',start:'2026-12-27',allDay:true};
  await db.events.bulkAdd([opaque,timed]);
  const before=await db.events.toArray();
  await persistEventChanges(db,before,[...before,added]);
  assert.deepEqual(await db.events.get('opaque'),opaque);
  assert.deepEqual(await db.events.get('timed'),timed);
  const next=await db.events.toArray();
  await assert.rejects(persistEventChanges(db,next,next.filter(r=>r.id!=='opaque')),/Unsupported/);
  await assert.rejects(persistEventChanges(db,next,next.map(r=>r.id==='opaque'?{id:r.id,title:'Changed',start:r.start,allDay:true}:r)),/Unsupported/);
  await assert.rejects(persistEventChanges(db,next,[...next,{...added,id:'future',extra:1}]),/Unsupported/);
  await assert.rejects(persistEventChanges(db,next,[...next,{...added}]),/duplicate/i);
  const replaced={...timed,title:'Changed elsewhere',extra:{new:true}};
  await db.events.put(replaced);
  await assert.rejects(persistEventChanges(db,next,next.map(r=>r.id==='timed'?{...r,title:'Local stale'}:r)),/Unsupported|Concurrent/);
  assert.deepEqual(await db.events.get('timed'),replaced);
  const current=await db.events.toArray();
  const overlap={id:'overlap',title:'Overlap',start:'2026-12-27T00:00:00.000Z',end:'2026-12-27T02:00:00.000Z',allDay:false};
  await assert.rejects(persistEventChanges(db,current,[...current.map(r=>r.id==='added'?{...r,title:'Would change'}:r),overlap]),/overlap/i);
  assert.deepEqual(await db.events.toArray(),current);
  await persistEventChanges(db,current,current.map(r=>r.id==='added'?{...r,title:'Edited'}:r));
  assert.equal((await db.events.get('added')).title,'Edited');
  assert.deepEqual(await db.events.get('opaque'),opaque);
  assert.deepEqual(await db.events.get('timed'),replaced);
 }finally{await db.delete();}
});
