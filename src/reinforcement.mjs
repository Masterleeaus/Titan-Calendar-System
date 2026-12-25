import {civilOffset} from './core.mjs';
// Review intervals are user-configurable elapsed civil days, not biological claims.
export function dueLessons(reviews,date,intervals=[1,7,28]){
 const now=civilOffset(date);
 if(!Array.isArray(intervals)||intervals.some(n=>!Number.isSafeInteger(n)||n<1))throw new RangeError('Invalid review cadence');
 return reviews.filter(r=>typeof r.lesson==='string'&&r.lesson.trim()).map(r=>({...r,age:now-civilOffset(r.date)})).filter(r=>intervals.includes(r.age)).sort((a,b)=>a.age-b.age||a.date.localeCompare(b.date));
}
