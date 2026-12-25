import 'fake-indexeddb/auto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {db,loadDailyReview,putDailyReview,validateStoredReview} from '../src/db.ts';
const date='2026-12-26', key='ih.review.v1.'+date, marker='review-import:'+date;
const review={date,intention:'old',commitments:[{text:'task',done:false}],outcome:'',lesson:'',tomorrow:'next'};
async function withDB(fn){
 try{await db.open();await fn();}
 finally{await db.reviews.clear();await db.metadata.clear();db.close();}
}
function useStorage(getItem){Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem}});}
test('canonical migration commits once without modifying raw copy',async()=>withDB(async()=>{
 const raw=JSON.stringify(review);useStorage(k=>{assert.equal(k,key);return raw;});
 assert.deepEqual(await loadDailyReview(date),review);
 assert.deepEqual(await db.metadata.get(marker),{key:marker,value:'imported'});
 useStorage(()=>{throw Error('must not reread imported data');});
 assert.deepEqual(await loadDailyReview(date),review);
 await putDailyReview(review,{...review,intention:'new'});
 assert.equal((await db.reviews.get(date)).intention,'new');
}));
test('unknown or malformed legacy records leave raw and DB unchanged',async()=>withDB(async()=>{
 for(const row of [{...review,metadata:{retain:true}},{...review,commitments:[{...review.commitments[0],future:true}]},{...review,date:'2026-12-25'}, {...review,commitments:[null]}]){
  const raw=JSON.stringify(row);useStorage(()=>raw);
  await assert.rejects(loadDailyReview(date));
  assert.equal(await db.reviews.get(date),undefined);
  assert.equal(await db.metadata.get(marker),undefined);
  assert.equal(localStorage.getItem(key),raw);
 }
}));
test('migration rolls back if legacy changes between snapshot and marker, including absent source',async()=>withDB(async()=>{
 const raw=JSON.stringify(review);
 for(const before of [raw,null]){
  let reads=0;useStorage(()=>++reads===1?before:JSON.stringify({...review,intention:'other'}));
  await assert.rejects(loadDailyReview(date),/changed/);
  assert.equal(await db.reviews.get(date),undefined);
  assert.equal(await db.metadata.get(marker),undefined);
 }
}));
test('already stored unfamiliar records cannot be loaded for destructive editing',async()=>withDB(async()=>{
 const row={...review,commitments:[{...review.commitments[0],future:true}]};await db.reviews.add(row);
 await assert.rejects(loadDailyReview(date));
 assert.deepEqual(await db.reviews.get(date),row);
 assert.equal(await db.metadata.get(marker),undefined);
}));
test('array-level metadata and sparse commitment rows are protected',async()=>withDB(async()=>{
 const commitments=[{text:'task',done:false}];commitments.evidence='retain this';
 const row={...review,commitments};
 await db.reviews.add(row);
 await assert.rejects(loadDailyReview(date));
 await assert.rejects(putDailyReview(row,review));
 await assert.rejects(putDailyReview(review,row));
 assert.equal((await db.reviews.get(date)).commitments.evidence,'retain this');
 await db.reviews.delete(date);
 const sparse=new Array(1);await db.reviews.add({...review,commitments:sparse});
 await assert.rejects(loadDailyReview(date));
 assert.equal((await db.reviews.get(date)).commitments.length,1);
}));
test('previous plan preview validator rejects unfamiliar or sensitive rows',()=>{
 assert.equal(validateStoredReview(review).tomorrow,'next');
 for(const row of [{...review,sensitive:true},{...review,sensitive:undefined},{...review,metadata:{retain:true}}]){
  assert.throws(()=>validateStoredReview(row));
 }
});
