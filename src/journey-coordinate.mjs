// Personal civil-date overlays are independent of shared calendar chronology.
// Use explicit YYYY-MM-DD dates; no time-zone conversion or implicit current date.
import {toOffset} from './coordinates.mjs';
export function journeyCoordinate(startDate,civilDate,cadenceDays=7){
 if(typeof startDate!=='string'||typeof civilDate!=='string'||!Number.isSafeInteger(cadenceDays)||cadenceDays<1||cadenceDays>3660)throw new RangeError('Invalid journey date or review cadence');
 const dayOffset=toOffset(civilDate)-toOffset(startDate);
 const before=dayOffset<0;
 const reviewDue=dayOffset>0&&dayOffset%cadenceDays===0;
 return {dayOffset,dayNumber:before?null:dayOffset+1,daysUntilStart:before?-dayOffset:0,reviewDue,
  daysUntilReview:dayOffset<=0?cadenceDays-dayOffset:reviewDue?0:cadenceDays-dayOffset%cadenceDays};
}
