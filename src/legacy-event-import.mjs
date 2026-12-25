import {decodeEvents} from './event-store.mjs';
import {canonicalStoredEvent} from './event-persistence.mjs';
const key='ih.events.v1',marker='legacy-events-v1';
export async function loadLegacyAppointments(db,storage){
 return db.transaction('rw',db.events,db.metadata,async()=>{
  if(!(await db.metadata.get(marker))){
   const raw=storage.getItem(key),decoded=decodeEvents(raw);
   if(raw!==null){
    const source=JSON.parse(raw);
    for(let i=0;i<source.length;i++)canonicalStoredEvent(source[i]);
   }
   const additions=[];
   for(const event of decoded){
    const current=await db.events.get(event.id);
    if(current===undefined)additions.push(event);
    else if(JSON.stringify(canonicalStoredEvent(current))!==JSON.stringify(event))throw new Error('Conflicting legacy appointment; retained copy unchanged');
   }
   if(additions.length)await db.events.bulkAdd(additions);
   if(storage.getItem(key)!==raw)throw new Error('Legacy appointments changed; reload');
   await db.metadata.add({key:marker,value:'imported'});
  }
  return db.events.toArray();
 });
}
