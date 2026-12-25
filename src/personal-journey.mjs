import {toOffset,fromOffset} from './coordinates.mjs';

function string(value,max,required=false){
 if(typeof value!=='string'||value.length>max||required&&!value.trim())throw new RangeError('Invalid journey text');
 return value.trim();
}
export function validateJourney(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new RangeError('Invalid journey');
 const {id,name,startDate,purpose='',reviewEvery=7,status='active'}=input;
 if(typeof startDate!=='string')throw new RangeError('Invalid starting date');
 toOffset(startDate);
 if(!Number.isSafeInteger(reviewEvery)||reviewEvery<1||reviewEvery>3640)throw new RangeError('Invalid review cadence');
 if(status!=='active'&&status!=='archived')throw new RangeError('Invalid journey status');
 return {id:string(id,128,true),name:string(name,120,true),startDate,purpose:string(purpose,2000),reviewEvery,status};
}
export function journeyPosition(input,civilDate){
 const journey=validateJourney(input);
 const offset=toOffset(civilDate)-toOffset(journey.startDate);
 if(offset<0)return {offset,day:null,phase:journey.status==='archived'?'archived':'upcoming',reviewDue:false,nextReview:journey.status==='archived'?null:journey.startDate};
 const phase=journey.status==='archived'?'archived':'active';
 const remainder=offset%journey.reviewEvery;
 const next=toOffset(civilDate)+(remainder===0?journey.reviewEvery:journey.reviewEvery-remainder);
 let nextReview=null;
 if(phase==='active'){try{nextReview=fromOffset(next)}catch(e){if(!(e instanceof RangeError))throw e;}}
 return {offset,day:offset+1,phase,reviewDue:phase==='active'&&offset>0&&remainder===0,nextReview};
}
