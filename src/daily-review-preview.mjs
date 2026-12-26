import {validateReview} from './daily-review.mjs';
export const MAX_DAILY_REVIEW_PREVIEW_BYTES=512*1024;
export const MAX_DAILY_REVIEW_PREVIEW_RECORDS=1000;
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export function canonicalDailyReview(row){
 if(!exact(row,['date','intention','commitments','outcome','lesson','tomorrow'])||typeof row.date!=='string'||!Array.isArray(row.commitments))throw new Error('Unsupported daily review fields.');
 const keys=Object.keys(row.commitments);
 if(keys.length!==row.commitments.length||!keys.every((k,i)=>k===String(i))||!row.commitments.every(c=>exact(c,['text','done'])))throw new Error('Unsupported commitment fields.');
 validateReview(row);
 return {date:row.date,intention:row.intention,commitments:row.commitments.map(c=>({text:c.text,done:c.done})),outcome:row.outcome,lesson:row.lesson,tomorrow:row.tomorrow};
}
export function parseDailyReviewPreview(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).byteLength>MAX_DAILY_REVIEW_PREVIEW_BYTES)throw new Error('File exceeds preview limit.');
 const data=JSON.parse(raw);
 if(!exact(data,['format','version','exportedAt','selectedGroups','records'])||data.format!=='infinite-horizon-saved-records'||data.version!==1)throw new Error('Unsupported export format.');
 if(typeof data.exportedAt!=='string'||!Number.isFinite(Date.parse(data.exportedAt))||new Date(data.exportedAt).toISOString()!==data.exportedAt)throw new Error('Invalid export timestamp.');
 if(!Array.isArray(data.selectedGroups)||data.selectedGroups.length!==1||data.selectedGroups[0]!=='dailyReviews'||!exact(data.records,['reviews']))throw new Error('Choose a daily-review-only export.');
 if(!Array.isArray(data.records.reviews)||data.records.reviews.length>MAX_DAILY_REVIEW_PREVIEW_RECORDS)throw new Error('Unsupported daily review count.');
 const rows=data.records.reviews.map(canonicalDailyReview);
 if(new Set(rows.map(row=>row.date)).size!==rows.length)throw new Error('Duplicate daily review dates.');
 return rows;
}
