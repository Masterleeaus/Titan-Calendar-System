import {civilOffset} from './core.mjs';
import {reflectionRecordVisible} from './reflection-records.mjs';
// Review intervals are user-configurable elapsed civil days, not biological claims.
export function inspectDueLessons(reviews,date,intervals=[1,7,28]){
 const now=civilOffset(date);
 if(!Array.isArray(intervals)||intervals.some(n=>!Number.isSafeInteger(n)||n<1))throw new RangeError('Invalid review cadence');
 if(!Array.isArray(reviews))throw new RangeError('Invalid saved reviews');
 const rows=[];let skipped=0;
 for(const r of reviews){
  if(!r||typeof r!=='object'||Array.isArray(r)||typeof r.lesson!=='string'){skipped++;continue;}
  if(!r.lesson.trim())continue;
  if(!reflectionRecordVisible(r)){skipped++;continue;}
  let age;
  try{age=now-civilOffset(r.date);}catch{skipped++;continue;}
  if(intervals.includes(age))rows.push({date:r.date,lesson:r.lesson,age});
 }
 return {rows:rows.sort((a,b)=>a.age-b.age||a.date.localeCompare(b.date)),skipped};
}
export function dueLessons(reviews,date,intervals=[1,7,28]){
 return inspectDueLessons(reviews,date,intervals).rows;
}
