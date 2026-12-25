import {civilDate,civilOffset} from './core.mjs';
export function validateReview(r){civilOffset(r.date);if(!Array.isArray(r.commitments)||r.commitments.length>3||r.commitments.some(x=>typeof x.text!=='string'||typeof x.done!=='boolean')||['intention','outcome','lesson','tomorrow'].some(k=>typeof r[k]!=='string'))throw new RangeError('Invalid review');return r;}
export function emptyReview(date){return {date,intention:'',commitments:[],outcome:'',lesson:'',tomorrow:''};}
export function loadReview(storage,date){const raw=storage.getItem('ih.review.v1.'+date);return raw===null?emptyReview(date):validateReview(JSON.parse(raw));}
export function saveReview(storage,r){storage.setItem('ih.review.v1.'+r.date,JSON.stringify(validateReview(r)));}

/** Explicit carry-forward only; date is civil, never the reflected native date. */
export function previousPlanDate(date){return civilDate(civilOffset(date)-1);}
export function carryForwardPlan(current,previous){
 validateReview(current);validateReview(previous);
 if(previous.date!==previousPlanDate(current.date))throw new RangeError('Previous review date mismatch');
 if(current.intention!=='')throw new RangeError('Current intention must be empty');
 if(!previous.tomorrow.trim())throw new RangeError('No previous next-day plan');
 return {...current,intention:previous.tomorrow};
}
