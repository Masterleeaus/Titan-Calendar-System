import {validateEvent,timedConflicts} from './event-store.mjs';
// Strict stored/new row shape; never canonicalize an unfamiliar row as a side effect.
export function canonicalStoredEvent(row){
 if(!row||typeof row!=='object'||Array.isArray(row)||typeof row.allDay!=='boolean')throw new RangeError('Unsupported appointment record');
 const keys=row.allDay?['id','title','start','allDay']:['id','title','start','allDay','end'];
 if(Object.keys(row).length!==keys.length||!keys.every(k=>Object.hasOwn(row,k)))throw new RangeError('Unsupported appointment record');
 const valid=validateEvent(row);
 if(!keys.every(k=>row[k]===valid[k]))throw new RangeError('Unsupported appointment record');
 return valid;
}
function index(rows){
 if(!Array.isArray(rows))throw new RangeError('Invalid appointment snapshot');
 const byId=new Map();
 for(const row of rows){
  if(!row||typeof row.id!=='string'||!row.id||byId.has(row.id))throw new RangeError('Invalid or duplicate appointment ID');
  byId.set(row.id,row);
 }
 return byId;
}
const canonicalEqual=(a,b)=>JSON.stringify(canonicalStoredEvent(a))===JSON.stringify(canonicalStoredEvent(b));
// Keep untouched unknown records opaque; never rewrite them as a side effect.
export async function persistEventChanges(db,before,after){
 const previous=index(before),next=index(after),changes=[],added=[];
 for(const [id,old] of previous){
  const replacement=next.get(id);
  if(replacement===old)continue;
  const prior=canonicalStoredEvent(old);
  const valid=replacement?canonicalStoredEvent(replacement):null;
  if(valid&&canonicalEqual(prior,valid))continue;
  changes.push({id,prior,replacement:valid});
 }
 for(const [id,row] of next)if(!previous.has(id))added.push(canonicalStoredEvent(row));
 return db.transaction('rw',db.events,async()=>{
  for(const {id,prior,replacement} of changes){
   const current=await db.events.get(id);
   if(!current||!canonicalEqual(current,prior))throw new Error('Concurrent event change; reload');
   if(replacement)await db.events.put(replacement);else await db.events.delete(id);
  }
  for(const event of added)await db.events.add(event);
  const committed=await db.events.toArray();
  for(const event of [...added,...changes.flatMap(c=>c.replacement?[c.replacement]:[])]){
   if(timedConflicts(event,committed).length)throw new Error('Concurrent appointment overlap; reload');
  }
  return committed;
 });
}
