import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {previewOccurrences,makeAppointments,appendOccurrenceBatch} from '../src/recurrence.mjs';
test('recurrence append is atomic across competing writers, retains stored original rows',async()=>{
 const db=new Dexie('repeat-batch-test');db.version(1).stores({events:'id,start'});
 try{
  await db.open();
  const original={id:'original',title:'Private existing',start:'2026-12-25',allDay:true,extra:'preserved'};
  await db.events.add(original);
  const p=previewOccurrences({title:'Meeting',firstDate:'2027-01-30',frequency:'daily',count:3,timed:true,startTime:'09:00',endTime:'10:00'});
  let n=0;const a=makeAppointments(p,()=>String(++n)),b=makeAppointments(p,()=>String(++n));
  const results=await Promise.allSettled([appendOccurrenceBatch(db,a),appendOccurrenceBatch(db,b)]);
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
  assert.equal(results.filter(x=>x.status==='rejected').length,1);
  const winning=results[0].status==='fulfilled'?a:b;
  const rows=await db.events.toArray();
  assert.equal(rows.length,4);
  assert.deepEqual(await db.events.get('original'),original);
  assert.deepEqual(rows.filter(x=>x.id!=='original'),winning);
  await assert.rejects(appendOccurrenceBatch(db,[{...winning[0],id:'new'},{...winning[1],id:'new2'}]),/overlap/i);
  assert.deepEqual(await db.events.toArray(),rows);
 }finally{await db.delete();}
});
