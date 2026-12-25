import {auditLegacyCopies} from './legacy-migration-audit.mjs';
import {validateJourney,validateStoredJourney,planJourneyWrite} from './personal-journey.mjs';
import {decisionRecord,outcomeRecord,lessonRecord} from './reflection-records.mjs';
import {validateReview,emptyReview} from './daily-review.mjs';
import {validateGoals,validateGoal,validateStoredGoal,effectiveJourney,goalSnapshot} from './goals.mjs';
import Dexie, {type Table} from 'dexie';
import {decodeEvents,encodeEvents,timedConflicts} from './event-store.mjs';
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
export async function loadEvents():Promise<LocalEvent[]>{
 return db.transaction('rw',db.events,db.metadata,async()=>{
  if(!(await db.metadata.get('legacy-events-v1'))){
   const legacy:LocalEvent[]=decodeEvents(localStorage.getItem('ih.events.v1'));
   for(const event of legacy) if(!(await db.events.get(event.id))) await db.events.add(event);
   await db.metadata.put({key:'legacy-events-v1',value:'imported'});
  }
  return db.events.toArray();
 });
}
export async function saveEventChanges(before:LocalEvent[],after:LocalEvent[]):Promise<LocalEvent[]>{
 const valid:LocalEvent[]=decodeEvents(encodeEvents(after));
 return db.transaction('rw',db.events,async()=>{
  const previous=new Map(before.map(e=>[e.id,e]));
  const next=new Map(valid.map(e=>[e.id,e]));
  for(const [id,old] of previous){
   const replacement=next.get(id);
   if(replacement&&JSON.stringify(old)===JSON.stringify(replacement))continue;
   const current=await db.events.get(id);
   if(!current||JSON.stringify(current)!==JSON.stringify(old))throw new Error('Concurrent event change; reload');
   if(replacement)await db.events.put(replacement);else await db.events.delete(id);
  }
  for(const event of valid)if(!previous.has(event.id))await db.events.add(event);
  const committed=await db.events.toArray();
  for(const event of valid){
   const old=previous.get(event.id);
   if(old&&JSON.stringify(old)===JSON.stringify(event))continue;
   if(timedConflicts(event,committed).length)throw new Error('Concurrent appointment overlap; reload');
  }
  return committed;
 });
}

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

export async function loadDailyReview(date:string):Promise<DailyReview>{
 return db.transaction('rw',db.reviews,db.metadata,async()=>{
  const existing=await db.reviews.get(date);
  if(existing)return validateReview(existing);
  const key='review-import:'+date;
  if(!(await db.metadata.get(key))){
   const raw=localStorage.getItem('ih.review.v1.'+date);
   if(raw!==null){const review=validateReview(JSON.parse(raw));if(review.date!==date)throw new Error('Review date mismatch');await db.reviews.add(review);await db.metadata.put({key,value:'imported'});return review;}
   await db.metadata.put({key,value:'checked'});
  }
  return emptyReview(date);
 });
}
export async function putDailyReview(before:DailyReview,after:DailyReview):Promise<void>{
 const valid=validateReview(after);
 if(before.date!==valid.date)throw new Error('Review date changed');
 await db.transaction('rw',db.reviews,async()=>{
  const current=await db.reviews.get(valid.date)??emptyReview(valid.date);
  if(JSON.stringify(current)!==JSON.stringify(before))throw new Error('Concurrent review change');
  await db.reviews.put(valid);
 });
}

export async function addDecision(input:Decision){const record=decisionRecord(input);await db.decisions.add(record);return record as Decision;}
export async function addOutcome(input:Outcome){return db.transaction('rw',db.decisions,db.outcomes,async()=>{const d=await db.decisions.get(input.decisionId);if(!d)throw new Error('Decision missing');const r=outcomeRecord(d,input);await db.outcomes.add(r);return r as Outcome;});}
export async function addLesson(input:Omit<Lesson,'sensitive'>){return db.transaction('rw',db.decisions,db.outcomes,db.lessons,async()=>{const d=await db.decisions.get(input.decisionId),o=await db.outcomes.get(input.outcomeId);if(!d||!o)throw new Error('Source record missing');const r=lessonRecord(d,o,input);await db.lessons.add(r);return r as Lesson;});}
export async function loadReflectionRecords(){return db.transaction('r',db.decisions,db.outcomes,db.lessons,async()=>({decisions:await db.decisions.toArray(),outcomes:await db.outcomes.toArray(),lessons:await db.lessons.toArray()}));}
export async function deleteDecision(id:string){await db.transaction('rw',db.decisions,db.outcomes,db.lessons,async()=>{await db.lessons.where('decisionId').equals(id).delete();await db.outcomes.where('decisionId').equals(id).delete();await db.decisions.delete(id);});}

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
