// Pure reflection retrieval. Inputs are local records; no clock, network or AI.
export const DEFAULT_HORIZONS=Object.freeze([1,7,28,91,364]);
const day=n=>{if(!Number.isSafeInteger(n))throw new RangeError('Invalid day coordinate');return n;};
export function reviewDates(origin,horizons=DEFAULT_HORIZONS){
 day(origin);
 if(!Array.isArray(horizons)||horizons.some(h=>!Number.isSafeInteger(h)||h<1))throw new RangeError('Invalid horizons');
 return [...new Set(horizons.map(h=>day(origin+h)))].sort((a,b)=>a-b);
}
export function selectReviews(records,{today,tags=[],limit=3,paused=false,allowSensitive=false,excludedTags=[]}={}){
 day(today);
 if(!Number.isSafeInteger(limit)||limit<0)throw new RangeError('Invalid limit');
 if(paused||limit===0)return [];
 const context=new Set(tags),excluded=new Set(excludedTags);
 const candidates=[];
 for(const r of records){
  if(!r||typeof r.id!=='string'||!r.id||r.deleted||r.suppressed||r.completed||(r.sensitive&&!allowSensitive))continue;
  const rt=Array.isArray(r.tags)?r.tags:[];
  if(rt.some(t=>excluded.has(t)))continue;
  if(Number.isSafeInteger(r.snoozeUntil)&&r.snoozeUntil>today)continue;
  const due=Number.isSafeInteger(r.dueDay)&&r.dueDay<=today;
  const matches=[...new Set(rt.filter(t=>context.has(t)))].sort();
  if(!due&&!matches.length)continue;
  candidates.push({id:r.id,dueDay:due?r.dueDay:null,reasons:[...(due?['review due']:[]),...matches.map(t=>'context: '+t)],matches:matches.length});
 }
 candidates.sort((a,b)=>Number(b.dueDay!==null)-Number(a.dueDay!==null)||(a.dueDay??0)-(b.dueDay??0)||b.matches-a.matches||(a.id<b.id?-1:a.id>b.id?1:0));
 const seen=new Set();
 return candidates.filter(r=>{if(seen.has(r.id))return false;seen.add(r.id);return true;}).slice(0,limit);
}
export function compareExpectation(snapshot,outcome){
 if(!snapshot||!outcome||!snapshot.id||outcome.decisionId!==snapshot.id)throw new RangeError('Outcome must reference decision');
 return {decisionId:snapshot.id,expectation:snapshot.expectation,observed:outcome.observed,status:'awaiting-user-assessment'};
}
export function proposeApplication(lessonId,commitment){
 if(typeof lessonId!=='string'||!lessonId||typeof commitment!=='string'||!commitment.trim())throw new RangeError('Invalid application');
 return {lessonId,commitment:commitment.trim(),status:'awaiting-approval'};
}
