import {civilDate} from './core.mjs';
// Local decision records preserve the original expectation; reviews are separate records.
const text=(v,name)=>{if(typeof v!=='string'||!v.trim())throw new RangeError(name+' required');return v.trim();};
const day=v=>{if(!Number.isSafeInteger(v))throw new RangeError('Invalid day');return v;};
const sensitivity=record=>{
 if(!('sensitive' in record))return false;
 if(typeof record.sensitive!=='boolean')throw new RangeError('Invalid sensitivity');
 return record.sensitive;
};
export function decisionRecord(input){
 const tags=input.tags??[];
 if(!Array.isArray(tags)||tags.some(t=>typeof t!=='string'))throw new RangeError('Invalid tags');
 return {id:text(input.id,'ID'),eventDay:day(input.eventDay),recordedAt:text(input.recordedAt,'Recorded time'),reasoning:text(input.reasoning,'Reasoning'),expectation:text(input.expectation,'Expectation'),tags:[...new Set(tags.map(t=>t.trim()).filter(Boolean))],sensitive:sensitivity(input)};
}
export function outcomeRecord(decision,input){
 if(input.decisionId!==decision.id)throw new RangeError('Decision mismatch');
 return {id:text(input.id,'ID'),decisionId:decision.id,observed:text(input.observed,'Outcome'),observedDay:day(input.observedDay),recordedAt:text(input.recordedAt,'Recorded time')};
}
export function lessonRecord(decision,outcome,input){
 if(outcome.decisionId!==decision.id||input.outcomeId!==outcome.id)throw new RangeError('Outcome mismatch');
 return {id:text(input.id,'ID'),decisionId:decision.id,outcomeId:outcome.id,lesson:text(input.lesson,'Lesson'),recordedAt:text(input.recordedAt,'Recorded time'),sensitive:sensitivity(decision)};
}

/** Unknown explicit sensitivity is never displayed; legacy omitted sensitivity remains supported. */
export function reflectionRecordVisible(record,revealSensitive=false){
 if(!record||typeof record!=='object'||Array.isArray(record))return false;
 try{return !sensitivity(record)||revealSensitive===true;}catch{return false;}
}

// Preserve records outside the civil adapter range; an unavailable label must not crash the journal.
export function reflectionDateLabel(offset){try{return civilDate(offset);}catch{return 'Civil date unavailable';}}
