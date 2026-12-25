import {validateReview} from './daily-review.mjs';
const key=date=>'ih.review.draft.v1.'+date;
export function writeDraft(storage,baseline,review,pending){
 validateReview(baseline);validateReview(review);
 if(baseline.date!==review.date||typeof pending!=='string')throw new Error('Invalid draft');
 storage.setItem(key(review.date),JSON.stringify({baseline,review,pending}));
}
export function readDraft(storage,current){
 validateReview(current);
 const raw=storage.getItem(key(current.date));
 if(raw===null)return null;
 const d=JSON.parse(raw);
 validateReview(d.baseline);validateReview(d.review);
 if(d.baseline.date!==current.date||d.review.date!==current.date||typeof d.pending!=='string')throw new Error('Invalid draft');
 return {...d,compatible:JSON.stringify(d.baseline)===JSON.stringify(current)};
}
export function discardDraft(storage,date){storage.removeItem(key(date));}
