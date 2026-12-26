import 'fake-indexeddb/auto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {db,deleteDecision,loadReflectionRecords} from '../src/db.ts';
test('journal deletion requires the confirmed linked snapshot and preserves any concurrent records',async()=>{
 const decision={id:'d',eventDay:0,recordedAt:'2026-12-26T00:00:00.000Z',reasoning:'why',expectation:'what',tags:[],sensitive:true};
 const outcome={id:'o',decisionId:'d',observed:'yes',observedDay:0,recordedAt:decision.recordedAt};
 const lesson={id:'l',decisionId:'d',outcomeId:'o',lesson:'learned',recordedAt:decision.recordedAt,sensitive:true};
 const unrelated={...decision,id:'u'};
 const next={...outcome,id:'new'};
 try{
  await db.open();await db.decisions.bulkAdd([decision,unrelated]);await db.outcomes.add(outcome);await db.lessons.add(lesson);
  const confirmed={decision,outcomes:[outcome],lessons:[lesson]};
  await db.outcomes.add(next);
  await assert.rejects(deleteDecision('d',confirmed),/Concurrent journal change/);
  assert.deepEqual(await db.decisions.get('d'),decision);assert.deepEqual(await db.outcomes.get('new'),next);assert.deepEqual(await db.lessons.get('l'),lesson);
  const refreshed={decision,outcomes:[next,outcome],lessons:[lesson]};
  await db.lessons.put({...lesson,futureField:undefined});
  await assert.rejects(deleteDecision('d',refreshed),/Unsupported stored value/);
  assert.equal(await db.outcomes.count(),2);assert.equal(await db.lessons.count(),1);
  await db.lessons.put(lesson);
  await deleteDecision('d',refreshed);
  assert.deepEqual(await loadReflectionRecords(),{decisions:[unrelated],outcomes:[],lessons:[]});
 }finally{await db.lessons.clear();await db.outcomes.clear();await db.decisions.clear();db.close();}
});
