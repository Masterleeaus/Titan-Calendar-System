import {decodeEvents,validateEvent} from './event-store.mjs';
import {validateReview} from './daily-review.mjs';
const eventsKey='ih.events.v1',reviewPrefix='ih.review.v1.';
const relevant=k=>k===eventsKey||k.startsWith(reviewPrefix);
const exact=(value,keys)=>!!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k));
function eventCanonical(row){const v=validateEvent(row);if(!exact(row,Object.keys(v))||Object.keys(v).some(k=>row[k]!==v[k]))throw new TypeError('Unsupported legacy event');return v;}
function reviewCanonical(row){validateReview(row);if(!exact(row,['date','intention','commitments','outcome','lesson','tomorrow'])||!row.commitments.every(x=>exact(x,['text','done'])))throw new TypeError('Unsupported legacy review');return {date:row.date,intention:row.intention,commitments:row.commitments.map(x=>({text:x.text,done:x.done})),outcome:row.outcome,lesson:row.lesson,tomorrow:row.tomorrow};}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function classify(key,raw,entry){
 try{
  if(key===eventsKey){decodeEvents(raw);const legacy=JSON.parse(raw).map(eventCanonical);if(entry?.marker!=='imported')return 'unverified';if(!Array.isArray(entry.rows))return 'unverified';const rows=new Map();for(const row of entry.rows){if(rows.has(row.id))return 'unverified';rows.set(row.id,row);}
   for(const row of legacy){if(!rows.has(row.id)||!same(row,eventCanonical(rows.get(row.id))))return 'conflict';}return 'matched';}
  const legacy=reviewCanonical(JSON.parse(raw));if(legacy.date!==key.slice(reviewPrefix.length))return 'unsupported';if(entry?.marker!=='imported')return 'unverified';return entry.row&&same(legacy,reviewCanonical(entry.row))?'matched':'conflict';
 }catch{return 'unsupported';}
}
function readSnapshot(storage){
 const snapshot=new Map();const length=storage.length;
 for(let i=0;i<length;i++){
  const key=storage.key(i);if(typeof key!=='string')throw new Error('Storage changed');
  if(!relevant(key))continue;if(snapshot.has(key))throw new Error('Storage changed');
  const raw=storage.getItem(key);if(typeof raw!=='string')throw new Error('Storage changed');snapshot.set(key,raw);
 }
 if(length!==storage.length)throw new Error('Storage changed');return snapshot;
}
// Reports only counts. This is an observational snapshot, never deletion authorization.
export async function auditLegacyCopies(storage,readCommitted){
 const empty={retained:0,matched:0,conflict:0,unsupported:0,unverified:0};
 try{
  const before=readSnapshot(storage);const committed=before.size?await readCommitted([...before.keys()]):new Map();const after=readSnapshot(storage);
  if(before.size!==after.size||[...before].some(([key,raw])=>after.get(key)!==raw))return {status:'changed',...empty};
  const counts={...empty,retained:before.size};for(const [key,raw] of before)counts[classify(key,raw,committed.get(key))]++;
  return {status:'observed',...counts};
 }catch{return {status:'unavailable',...empty};}
}
