import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {journeyPosition} from '../src/personal-journey.mjs';

test('v4 upgrade preserves existing records and journey writes are isolated, durable and concurrent-safe',async()=>{
 const legacy=new Dexie('infinite-horizon');
 legacy.version(1).stores({events:'id,start',metadata:'key'});
 legacy.version(2).stores({goals:'id,parentId,status'});
 legacy.version(3).stores({reviews:'date'});
 legacy.version(4).stores({decisions:'id,eventDay',outcomes:'id,decisionId',lessons:'id,decisionId,outcomeId'});
 await legacy.open();
 const seed={
  events:{id:'event',title:'Appointment',start:'2026-12-26',allDay:true},
  metadata:{key:'legacy-events-v1',value:'imported'},
  goals:{id:'goal',title:'Existing goal',status:'active',parentId:null},
  reviews:{date:'2026-12-26',intention:'Existing',commitments:[],outcome:'',lesson:'',tomorrow:''},
  decisions:{id:'decision',eventDay:0,recordedAt:'2026-12-26',reasoning:'why',expectation:'what',tags:[],sensitive:true},
  outcomes:{id:'outcome',decisionId:'decision',observed:'yes',observedDay:0,recordedAt:'2026-12-26'},
  lessons:{id:'lesson',decisionId:'decision',outcomeId:'outcome',lesson:'learned',recordedAt:'2026-12-26',sensitive:true}
 };
 for(const [table,row] of Object.entries(seed))await legacy.table(table).add(row);
 legacy.close();
 const {db,loadJourneys,saveJourney,auditRetainedLegacy,loadGoals,putGoal}=await import('../src/db.ts');
 try{
  assert.deepEqual(await loadJourneys(),[]);
  assert.equal(db.verno,5);
  const legacyKeys=new Map([['ih.events.v1',JSON.stringify([seed.events])],['ih.review.v1.2026-12-26',JSON.stringify(seed.reviews)],['unrelated','retained']]);
  const snapshot=[...legacyKeys];
  const priorWindow=globalThis.window;
  globalThis.window={localStorage:{get length(){return legacyKeys.size},key:i=>[...legacyKeys.keys()][i]??null,getItem:k=>{assert.notEqual(k,'unrelated');return legacyKeys.get(k)??null;}}};
  try{assert.deepEqual(await auditRetainedLegacy(),{status:'observed',retained:2,matched:1,conflict:0,unsupported:0,unverified:1});assert.deepEqual([...legacyKeys],snapshot);}
  finally{if(priorWindow===undefined)delete globalThis.window;else globalThis.window=priorWindow;}

  for(const [table,row] of Object.entries(seed))assert.deepEqual(await db.table(table).toArray(),[row]);
  const a={id:'a',name:'Learn',startDate:'2026-12-26',purpose:'Local',reviewEvery:7,status:'active'};
  const b={...a,id:'b',name:'Work',startDate:'2026-12-20',reviewEvery:3};
  await saveJourney(null,a);await saveJourney(null,b);
  assert.equal(journeyPosition(a,'2026-12-26').day,1);
  assert.equal(journeyPosition(b,'2026-12-26').day,7);
  await assert.rejects(saveJourney(null,a),/already exists/);
  const two=await Promise.allSettled([saveJourney(a,{...a,name:'First edit'}),saveJourney(a,{...a,name:'Second edit'})]);
  assert.equal(two.filter(r=>r.status==='fulfilled').length,1);
  assert.equal(two.filter(r=>r.status==='rejected').length,1);
  let rows=await loadJourneys();
  const prior=rows.find(r=>r.id==='a');
  assert.ok(['First edit','Second edit'].includes(prior.name));
  assert.deepEqual(rows.find(r=>r.id==='b'),b);
  await assert.rejects(saveJourney(prior,{...prior,id:'b'}));
  await assert.rejects(saveJourney(prior,{...prior,unknown:true}),/Unsupported/i);
  const archived={...prior,status:'archived'};
  await saveJourney(prior,archived);
  db.close();await db.open();
  rows=await loadJourneys();
  assert.deepEqual(rows.find(r=>r.id==='a'),archived);
  assert.equal(journeyPosition(archived,'2026-12-25').nextReview,null);
  assert.deepEqual(rows.find(r=>r.id==='b'),b);
  for(const [table,row] of Object.entries(seed))assert.deepEqual(await db.table(table).toArray(),[row]);

  const {effectiveJourney}=await import('../src/goals.mjs');
  let goals=await loadGoals();
  assert.deepEqual(goals,[seed.goals]); // untouched v4 row has no journey field
  const root={id:'root',title:'Journey goal',status:'active',parentId:null,journeyId:'b'};
  const child={id:'child',title:'Milestone',status:'active',parentId:'root'};
  goals=await putGoal(root,null,'b',goals);
  goals=await putGoal(child,null,'b',goals);
  assert.equal(effectiveJourney(goals,'child'),'b');
  assert.deepEqual(goals.find(g=>g.id==='goal'),seed.goals);
  await assert.rejects(putGoal({...child,journeyId:'b'},child,'b',goals));
  await assert.rejects(putGoal({...root,id:'missing',journeyId:'missing'},null,'missing',goals));
  const stale=goals;
  goals=await putGoal({...child,title:'Changed milestone'},child,'b',goals);
  await assert.rejects(putGoal({...root,title:'Stale title'},root,'b',stale),/hierarchy changed/i);
  await assert.rejects(putGoal({...root,journeyId:'a'},root,'a',goals),/active journey/i); // already archived
  await saveJourney(b,{...b,status:'archived'});
  await assert.rejects(putGoal({...root,id:'new-archived'},null,'b',goals),/active journey/i);
  goals=await putGoal({...root,status:'completed'},root,'b',goals); // retain archived association
  assert.equal(effectiveJourney(goals,'child'),'b');
  const currentRoot=goals.find(g=>g.id==='root');
  goals=await putGoal({...currentRoot,journeyId:null},currentRoot,null,goals);
  assert.equal(effectiveJourney(goals,'child'),null);
  assert.deepEqual(goals.find(g=>g.id==='goal'),seed.goals);
 }finally{await db.delete();}
});
