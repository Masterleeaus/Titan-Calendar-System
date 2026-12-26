import {auditLegacyCopies} from './legacy-migration-audit.mjs';
import {validateJourney,validateStoredJourney,planJourneyWrite} from './personal-journey.mjs';
import {decisionRecord,outcomeRecord,lessonRecord} from './reflection-records.mjs';
import {validateReview,emptyReview} from './daily-review.mjs';
import {validateGoals,validateGoal,validateStoredGoal,effectiveJourney,goalSnapshot} from './goals.mjs';
import Dexie, {type Table} from 'dexie';
import {loadLegacyAppointments} from './legacy-event-import.mjs';
import {persistEventChanges} from './event-persistence.mjs';
import {assertJson} from './portable-export.mjs';
import {canonicalDailyReview,parseDailyReviewPreview} from './daily-review-preview.mjs';
export type LocalEvent={id:string;title:string;start:string;allDay:boolean;end?:string};
export type Journey={id:string;name:string;startDate:string;purpose:string;reviewEvery:number;status:'active'|'archived'};
export type Goal={id:string;title:string;status:'active'|'completed'|'paused';parentId:string|null;journeyId?:string|null};
export type DailyReview={date:string;intention:string;commitments:{text:string;done:boolean}[];outcome:string;lesson:string;tomorrow:string};
export type Decision={id:string;eventDay:number;recordedAt:string;reasoning:string;expectation:string;tags:string[];sensitive:boolean};
export type Outcome={id:string;decisionId:string;observed:string;observedDay:number;recordedAt:string};
export type Lesson={id:string;decisionId:string;outcomeId:string;lesson:string;recordedAt:string;sensitive:boolean};
class HorizonDatabase extends Dexie {
 journeys!:Table<Journey,string>;
 decisions!:Table<Decision,string>;
 outcomes!:Table<Outcome,string>;
 lessons!:Table<Lesson,string>;
 reviews!:Table<DailyReview,string>;
 goals!:Table<Goal,string>;
 events!:Table<LocalEvent,string>;
 metadata!:Table<{key:string;value:string},string>;
 constructor(){super('infinite-horizon');this.version(1).stores({events:'id,start',metadata:'key'});this.version(2).stores({goals:'id,parentId,status'});this.version(3).stores({reviews:'date'});this.version(4).stores({decisions:'id,eventDay',outcomes:'id,decisionId',lessons:'id,decisionId,outcomeId'});this.version(5).stores({journeys:'id,status,startDate'});}
}
export const db=new HorizonDatabase();
export async function loadEvents():Promise<LocalEvent[]>{return loadLegacyAppointments(db,localStorage);}
export async function saveEventChanges(before:LocalEvent[],after:LocalEvent[]):Promise<LocalEvent[]>{return persistEventChanges(db,before,after);}
export async function loadGoals():Promise<Goal[]>{return validateGoals((await db.goals.toArray()).map(validateStoredGoal)) as Goal[];}
export async function putGoal(goal:Goal,before:Goal|null,expectedJourneyId:string|null,expectedGoals:Goal[]):Promise<Goal[]>{
 return db.transaction('rw',db.goals,db.journeys,async()=>{
  const all=validateGoals((await db.goals.toArray()).map(validateStoredGoal)) as Goal[];
  if(goalSnapshot(all)!==goalSnapshot(expectedGoals))throw new Error('Goal hierarchy changed; refresh saved goals');
  const old=all.find(g=>g.id===goal.id);
  if(before===null?!!old:!old||before.id!==goal.id||JSON.stringify(validateStoredGoal(before))!==JSON.stringify(old))throw new Error('Concurrent goal change');
  if(Object.keys(goal).some(k=>!['id','title','status','parentId','journeyId'].includes(k)))throw new RangeError('Unsupported goal input');
  const target=validateGoal(goal) as Goal;
  const next=validateGoals([...all.filter(g=>g.id!==goal.id),target]) as Goal[];
  const effective=effectiveJourney(next,target.id);
  if(effective!==expectedJourneyId)throw new Error('Journey hierarchy changed; refresh');
  const prior=old?effectiveJourney(all,old.id):null;
  if(effective!==null&&effective!==prior){const journey=await db.journeys.get(effective);if(!journey||validateStoredJourney(journey).status!=='active')throw new Error('Choose an active journey');}
  if(before===null)await db.goals.add(target);else await db.goals.put(target);
  return validateGoals((await db.goals.toArray()).map(validateStoredGoal)) as Goal[];
 });
}

// Unknown properties may contain evidence from a newer schema. Do not expose such
// records to an editor which can remove commitment rows, or mark them imported.
export function validateStoredReview(row:DailyReview):DailyReview{
 const exact=(value:unknown,keys:string[])=>!!value&&typeof value==='object'&&!Array.isArray(value)&&Object.getPrototypeOf(value)===Object.prototype&&Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k));
 validateReview(row);
 const commitmentKeys=Object.keys(row.commitments);
 if(commitmentKeys.length!==row.commitments.length||!commitmentKeys.every((k,i)=>k===String(i))||!exact(row,['date','intention','commitments','outcome','lesson','tomorrow'])||!row.commitments.every(c=>exact(c,['text','done'])))throw new Error('Unsupported stored review; retained copy unchanged');
 return row;
}
export async function loadDailyReview(date:string):Promise<DailyReview>{
 return db.transaction('rw',db.reviews,db.metadata,async()=>{
  const existing=await db.reviews.get(date);
  if(existing)return validateStoredReview(existing);
  const key='review-import:'+date;
  if(!(await db.metadata.get(key))){
   const sourceKey='ih.review.v1.'+date,raw=localStorage.getItem(sourceKey);
   let review:DailyReview|undefined;
   if(raw!==null){review=validateStoredReview(JSON.parse(raw));if(review.date!==date)throw new Error('Review date mismatch');await db.reviews.add(review);}
   if(localStorage.getItem(sourceKey)!==raw)throw new Error('Legacy review changed; reload');
   await db.metadata.add({key,value:review?'imported':'checked'});
   if(review)return review;
  }
  return emptyReview(date);
 });
}
export async function putDailyReview(before:DailyReview,after:DailyReview):Promise<void>{
 const valid=validateStoredReview(after);
 validateStoredReview(before);
 if(before.date!==valid.date)throw new Error('Review date changed');
 await db.transaction('rw',db.reviews,async()=>{
  const current=validateStoredReview(await db.reviews.get(valid.date)??emptyReview(valid.date));
  if(JSON.stringify(current)!==JSON.stringify(before))throw new Error('Concurrent review change');
  await db.reviews.put(valid);
 });
}

// Target only dates the user selected from their own daily-review export.
function reviewFingerprint(row:DailyReview){return JSON.stringify(canonicalDailyReview(row));}
async function reviewImportSnapshot(rows:DailyReview[]){
 const snapshots=[];let identical=0,changed=0,legacyBlocked=0;const add:DailyReview[]=[];
 for(const row of rows){
  const date=row.date,key='review-import:'+date;
  const current=await db.reviews.get(date),marker=await db.metadata.get(key);
  const legacy=localStorage.getItem('ih.review.v1.'+date)!==null;
  if(marker!==undefined)assertJson(marker);
  const markerValid=marker===undefined||(Object.keys(marker).length===2&&marker.key===key&&(marker.value==='checked'||(current!==undefined&&marker.value==='imported')));
  const fingerprint=current===undefined?null:reviewFingerprint(current);
  if(current!==undefined&&current.date!==date)throw Error('Unexpected saved review date');
  snapshots.push([date,fingerprint,marker===undefined?null:JSON.stringify(marker),legacy]);
  if(legacy||!markerValid){legacyBlocked++;continue;}
  if(current){if(fingerprint===reviewFingerprint(row))identical++;else changed++;}
  else add.push(row);
 }
 return {fingerprint:JSON.stringify(snapshots),summary:{total:rows.length,identical,changed,legacyBlocked,unseen:add.length},add};
}
export async function prepareDailyReviewImport(raw:string){
 const rows=(parseDailyReviewPreview(raw) as DailyReview[]).map(validateStoredReview);
 const before=await db.transaction('r',db.reviews,db.metadata,()=>reviewImportSnapshot(rows));
 return {summary:before.summary,containsDate:(date:string)=>rows.some(r=>r.date===date),commit:async()=>db.transaction('rw',db.reviews,db.metadata,async()=>{
  const latest=await reviewImportSnapshot(rows);
  if(latest.fingerprint!==before.fingerprint||latest.summary.changed||latest.summary.legacyBlocked||!latest.add.length)throw Error('Saved reviews changed or conflict; nothing imported');
  await db.reviews.bulkAdd(latest.add);
  // Retired localStorage-writing clients cannot share an IndexedDB transaction.
  // Never remove their data, and reject if a retained source appeared before commit.
  for(const row of rows)if(localStorage.getItem('ih.review.v1.'+row.date)!==null)throw Error('Legacy review changed; nothing imported');
  return latest.add.length;
 })};
}

export async function addDecision(input:Decision){const record=decisionRecord(input);await db.decisions.add(record);return record as Decision;}
export async function addOutcome(input:Outcome){return db.transaction('rw',db.decisions,db.outcomes,async()=>{const d=await db.decisions.get(input.decisionId);if(!d)throw new Error('Decision missing');const r=outcomeRecord(d,input);await db.outcomes.add(r);return r as Outcome;});}
export async function addLesson(input:Omit<Lesson,'sensitive'>){return db.transaction('rw',db.decisions,db.outcomes,db.lessons,async()=>{const d=await db.decisions.get(input.decisionId),o=await db.outcomes.get(input.outcomeId);if(!d||!o)throw new Error('Source record missing');const r=lessonRecord(d,o,input);await db.lessons.add(r);return r as Lesson;});}
export async function loadReflectionRecords(){return db.transaction('r',db.decisions,db.outcomes,db.lessons,async()=>({decisions:await db.decisions.toArray(),outcomes:await db.outcomes.toArray(),lessons:await db.lessons.toArray()}));}
function deletionSnapshot(decision:Decision,outcomes:Outcome[],lessons:Lesson[]){
 const byId=(a:{id:string},b:{id:string})=>a.id<b.id?-1:a.id>b.id?1:0;
 const snapshot={decision,outcomes:[...outcomes].sort(byId),lessons:[...lessons].sort(byId)};
 assertJson(snapshot);return JSON.stringify(snapshot);
}
export async function deleteDecision(id:string,expected:{decision:Decision;outcomes:Outcome[];lessons:Lesson[]}){
 await db.transaction('rw',db.decisions,db.outcomes,db.lessons,async()=>{
  const current=await db.decisions.get(id);
  const outcomes=await db.outcomes.where('decisionId').equals(id).toArray();
  const lessons=await db.lessons.where('decisionId').equals(id).toArray();
  if(!current||id!==expected.decision.id||deletionSnapshot(current,outcomes,lessons)!==deletionSnapshot(expected.decision,expected.outcomes,expected.lessons))throw Error('Concurrent journal change; review saved records before retrying');
  await db.lessons.where('decisionId').equals(id).delete();await db.outcomes.where('decisionId').equals(id).delete();await db.decisions.delete(id);
 });
}

export async function loadJourneys():Promise<Journey[]>{return (await db.journeys.toArray()).map(j=>validateStoredJourney(j) as Journey);}
export async function saveJourney(before:Journey|null,after:Journey):Promise<Journey[]>{
 if(Object.keys(after).some(k=>!['id','name','startDate','purpose','reviewEvery','status'].includes(k)))throw new RangeError('Unsupported journey input');
 const valid=validateJourney(after) as Journey;
 return db.transaction('rw',db.journeys,async()=>{
  const current=await db.journeys.get(valid.id);
  const next=planJourneyWrite(before,current,valid) as Journey;
  if(before===null)await db.journeys.add(next);else await db.journeys.put(next);
  return (await db.journeys.toArray()).map(j=>validateStoredJourney(j) as Journey);
 });
}

export async function auditRetainedLegacy(){
 return auditLegacyCopies(window.localStorage,async(keys:string[])=>db.transaction('r',db.events,db.reviews,db.metadata,async()=>{
  const result=new Map<string,{marker?:string;rows?:LocalEvent[];row?:DailyReview}>();
  for(const key of keys){if(key==='ih.events.v1'){result.set(key,{marker:(await db.metadata.get('legacy-events-v1'))?.value,rows:await db.events.toArray()});}
   else {const date=key.slice('ih.review.v1.'.length);result.set(key,{marker:(await db.metadata.get('review-import:'+date))?.value,row:await db.reviews.get(date)});}}
  return result;
 }));
}
