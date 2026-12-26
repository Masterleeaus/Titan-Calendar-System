import 'fake-indexeddb/auto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {db,prepareDailyReviewImport} from '../src/db.ts';
const row=(date,intention)=>({date,intention,commitments:[{text:'One step',done:false}],outcome:'',lesson:'',tomorrow:'Next'});
const a=row('2026-12-26','Existing'),b=row('2026-12-27','New'),c=row('2026-12-28','Later');
const unrelated={...row('2026-12-29','Unrelated'),futureField:'retain'};
const raw=reviews=>JSON.stringify({format:'infinite-horizon-saved-records',version:1,exportedAt:'2026-12-26T00:00:00.000Z',selectedGroups:['dailyReviews'],records:{reviews}});
const marker={key:'private-metadata',value:'untouched'};
const getKey=date=>'ih.review.v1.'+date;
const allowed=new Set([a,b,c].map(x=>getKey(x.date)));
function storage(values=new Map()){
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem(key){assert.ok(allowed.has(key),'must not access unrelated legacy records');return values.get(key)??null;},setItem(){assert.fail('must not mutate legacy data');},removeItem(){assert.fail('must not remove legacy data');}}});
}
async function withDB(fn){
 try{storage();await db.open();await db.reviews.bulkAdd([a,unrelated]);await db.metadata.add(marker);await fn();assert.deepEqual(await db.metadata.toArray(),[marker]);}
 finally{await db.reviews.clear();await db.metadata.clear();db.close();}
}
const all=()=>db.reviews.toArray();
test('daily-review restore previews without change, skips identical dates and appends only new records',async()=>withDB(async()=>{
 const text=raw([a,b,c]),preview=await prepareDailyReviewImport(text);
 assert.deepEqual(preview.summary,{total:3,identical:1,changed:0,legacyBlocked:0,unseen:2});
 assert.equal(preview.containsDate(a.date),true);assert.equal(preview.containsDate(unrelated.date),false);
 assert.deepEqual(await all(),[a,unrelated]);assert.deepEqual(await db.metadata.toArray(),[marker]);
 assert.equal(await preview.commit(),2);assert.deepEqual(await all(),[a,b,c,unrelated]);
 const repeat=await prepareDailyReviewImport(text);assert.equal(repeat.summary.identical,3);assert.equal(repeat.summary.unseen,0);
 await assert.rejects(repeat.commit());assert.deepEqual(await all(),[a,b,c,unrelated]);
}));
test('same-date changed review blocks every new row; unsupported stored row for requested date also fails closed',async()=>withDB(async()=>{
 const changed=await prepareDailyReviewImport(raw([{...a,intention:'Different'},b]));
 assert.equal(changed.summary.changed,1);await assert.rejects(changed.commit());
 assert.deepEqual(await all(),[a,unrelated]);
 const unsupported={...a,extra:'retain'};await db.reviews.put(unsupported);
 await assert.rejects(prepareDailyReviewImport(raw([a,b])));assert.deepEqual(await all(),[unsupported,unrelated]);
}));
test('stale preview after a concurrent addition blocks all other additions',async()=>withDB(async()=>{
 const preview=await prepareDailyReviewImport(raw([a,b,c]));
 const other={...b,intention:'Other tab'};await db.reviews.add(other);
 await assert.rejects(preview.commit());assert.deepEqual(await all(),[a,other,unrelated]);
}));
test('legacy-only records and legacy change after preview fail closed; raw retained',async()=>withDB(async()=>{
 const text=raw([b,c]),vals=new Map([[getKey(b.date),'malformed retained legacy']]);storage(vals);
 const blocked=await prepareDailyReviewImport(text);assert.equal(blocked.summary.legacyBlocked,1);await assert.rejects(blocked.commit());
 assert.deepEqual(await all(),[a,unrelated]);assert.equal(vals.get(getKey(b.date)),'malformed retained legacy');
 vals.clear();const preview=await prepareDailyReviewImport(text);vals.set(getKey(c.date),JSON.stringify(c));
 await assert.rejects(preview.commit());assert.deepEqual(await all(),[a,unrelated]);assert.equal(vals.get(getKey(c.date)),JSON.stringify(c));
}));
test('add failure rolls back earlier inserts and preserves unrelated records',async()=>withDB(async()=>{
 const preview=await prepareDailyReviewImport(raw([b,c]));
 const fail=key=>{if(key===c.date)throw Error('forced add failure');};db.reviews.hook('creating',fail);
 try{await assert.rejects(preview.commit());assert.deepEqual(await all(),[a,unrelated]);}
 finally{db.reviews.hook('creating').unsubscribe(fail);}
}));
test('marker change after preview blocks batch; preserves all rows',async()=>withDB(async()=>{
 const preview=await prepareDailyReviewImport(raw([b,c]));
 const changed={key:'review-import:'+c.date,value:'checked'};
 await db.metadata.add(changed);
 try{await assert.rejects(preview.commit());assert.deepEqual(await all(),[a,unrelated]);assert.deepEqual(await db.metadata.get(changed.key),changed);
  const refreshed=await prepareDailyReviewImport(raw([b,c]));assert.equal(refreshed.summary.unseen,2);
  assert.equal(await refreshed.commit(),2);assert.deepEqual(await db.metadata.get(changed.key),changed);
 }finally{await db.metadata.delete(changed.key);}
}));
test('legacy source appearing during add rolls back entire transaction and retains source',async()=>withDB(async()=>{
 const vals=new Map();storage(vals);
 const preview=await prepareDailyReviewImport(raw([b,c]));
 const addLegacy=key=>{if(key===c.date)vals.set(getKey(c.date),JSON.stringify(c));};
 db.reviews.hook('creating',addLegacy);
 try{await assert.rejects(preview.commit());assert.deepEqual(await all(),[a,unrelated]);assert.equal(vals.get(getKey(c.date)),JSON.stringify(c));}
 finally{db.reviews.hook('creating').unsubscribe(addLegacy);}
}));
