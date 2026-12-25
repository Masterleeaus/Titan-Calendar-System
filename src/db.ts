import {validateGoals} from './goals.mjs';
import Dexie, {type Table} from 'dexie';
import {decodeEvents,encodeEvents} from './event-store.mjs';
export type LocalEvent={id:string;title:string;start:string;allDay:boolean;end?:string};
export type Goal={id:string;title:string;status:'active'|'completed'|'paused';parentId:string|null};
class HorizonDatabase extends Dexie {
 goals!:Table<Goal,string>;
 events!:Table<LocalEvent,string>;
 metadata!:Table<{key:string;value:string},string>;
 constructor(){super('infinite-horizon');this.version(1).stores({events:'id,start',metadata:'key'});this.version(2).stores({goals:'id,parentId,status'});}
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
  return db.events.toArray();
 });
}

export async function loadGoals():Promise<Goal[]>{return db.goals.toArray();}
export async function putGoal(goal:Goal):Promise<Goal[]>{return db.transaction('rw',db.goals,async()=>{const all=await db.goals.toArray();const next=validateGoals([...all.filter(g=>g.id!==goal.id),goal]);await db.goals.put(next.find(g=>g.id===goal.id)! as Goal);return db.goals.toArray();});}
