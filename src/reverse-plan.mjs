import {toOffset,fromOffset} from './coordinates.mjs';
// Dates are civil labels, not elapsed hours or automatic calendar events.
export function reversePlan(start,target,steps){
 if(typeof start!=='string'||typeof target!=='string'||!Array.isArray(steps)||steps.length<1||steps.length>12)throw new RangeError('Invalid plan');
 const first=toOffset(start),last=toOffset(target);
 if(last<first)throw new RangeError('Target precedes start');
 const clean=steps.map(s=>{
  if(!s||typeof s.title!=='string'||!s.title.trim()||s.title.trim().length>200||!Number.isSafeInteger(s.days)||s.days<0||s.days>3650)throw new RangeError('Invalid milestone');
  return {title:s.title.trim(),days:s.days};
 });
 let end=last;
 const milestones=clean.slice().reverse().map(s=>{
  const begin=end-s.days;const row={...s,start:fromOffset(begin),end:fromOffset(end)};end=begin;return row;
 }).reverse();
 return {milestones,requiredDays:last-end,availableDays:last-first,slackDays:end-first,feasible:end>=first};
}
