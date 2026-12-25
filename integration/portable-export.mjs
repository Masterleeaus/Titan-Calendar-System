import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exportSavedRecords} from '../src/portable-export.mjs';
test('selective local export is read-only, scoped and lossless for stored JSON',async()=>{
 const db=new Dexie('portable-export-test');
 db.version(1).stores({events:'id,start',goals:'id,parentId,status',journeys:'id,status,startDate',reviews:'date',decisions:'id,eventDay',outcomes:'id,decisionId',lessons:'id,decisionId,outcomeId',metadata:'key'});
 try{
  await db.open();
  const event={id:'e',title:'Meeting 🌿',start:'2026-12-26T23:30:15.500Z',end:'2026-12-27T00:30:30.100Z',allDay:false};
  const decision={id:'d',eventDay:0,sensitive:true,reasoning:'private'};
  const outcome={id:'o',decisionId:'d',observed:'private outcome'};
  const lesson={id:'l',decisionId:'d',outcomeId:'o',sensitive:true,lesson:'private lesson'};
  const review={date:'2026-12-26',intention:'secret intent'};
  const goal={id:'g',title:'goal',journeyId:'j'};
  const journey={id:'j',name:'journey'};
  const queue=[{title:'Saved article',url:'https://example.org/',topic:'topic',source:'example.org'}];
  await db.events.add(event);await db.goals.add(goal);await db.journeys.add(journey);await db.reviews.add(review);
  await db.decisions.add(decision);await db.outcomes.add(outcome);await db.lessons.add(lesson);
  await db.metadata.bulkAdd([{key:'legacy-events-v1',value:'imported'},{key:'unrelated-secret',value:'secret metadata'},{key:'individual-media-reading-queue-v1',value:JSON.stringify(queue)}]);
  const before=await Promise.all(db.tables.map(t=>t.toArray()));
  const now=new Date('2026-12-26T00:00:00Z');
  const transactionTables=[];
  const dbView={table:name=>{transactionTables.push(name);return db.table(name)},transaction:(mode,tables,fn)=>{assert.equal(mode,'r');return db.transaction(mode,tables,fn)}};
  const only=JSON.parse(await exportSavedRecords(dbView,['appointments'],now));
  assert.deepEqual(transactionTables,['events']);
  assert.deepEqual(only,{format:'infinite-horizon-saved-records',version:1,exportedAt:now.toISOString(),selectedGroups:['appointments'],records:{events:[event]}});
  const all=JSON.parse(await exportSavedRecords(db,['readingQueue','decisionJournal','dailyReviews','goals','appointments'],now));
  assert.deepEqual(all.records,{events:[event],goals:[goal],journeys:[journey],reviews:[review],decisions:[decision],outcomes:[outcome],lessons:[lesson],readingQueue:queue});
  assert.ok(!JSON.stringify(all).includes('secret metadata'));assert.ok(!JSON.stringify(all).includes('legacy-events-v1'));
  for(const choice of [[],['metadata'],['appointments','appointments'],[{}],['__proto__']])await assert.rejects(exportSavedRecords(db,choice,now),/Choose supported/);
  assert.deepEqual(await Promise.all(db.tables.map(t=>t.toArray())),before);
  await db.events.add({...event,id:'bad',futureField:undefined});
  await assert.rejects(exportSavedRecords(db,['appointments'],now),/Unsupported stored value/);
  assert.equal(await db.events.count(),2);
 }finally{await db.delete();}
});
