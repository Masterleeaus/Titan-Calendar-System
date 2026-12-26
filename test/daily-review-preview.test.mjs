import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canonicalDailyReview,parseDailyReviewPreview,MAX_DAILY_REVIEW_PREVIEW_BYTES} from '../src/daily-review-preview.mjs';
const row={date:'2028-02-29',intention:'  Private intention  ',commitments:[{text:'  Private commitment  ',done:false},{text:'🌞',done:true}],outcome:'',lesson:'Private\nlesson',tomorrow:' '};
const doc={format:'infinite-horizon-saved-records',version:1,exportedAt:'2028-02-29T00:00:00.000Z',selectedGroups:['dailyReviews'],records:{reviews:[row]}};
const parse=x=>parseDailyReviewPreview(JSON.stringify(x));
test('daily review preview preserves exact values, leap dates and empty export',()=>{
 assert.deepEqual(parse(doc),[row]);assert.deepEqual(parse({...doc,records:{reviews:[]}}),[]);
 assert.deepEqual(canonicalDailyReview({...row,commitments:row.commitments.map(c=>({done:c.done,text:c.text}))}),row);
});
test('reject unsupported private groups, timestamps, metadata and malformed records',()=>{
 const bad=[{...doc,version:2},{...doc,selectedGroups:['dailyReviews','decisionJournal']},{...doc,records:{...doc.records,metadata:[]}},{...doc,exportedAt:'2028-02-29'}, {...doc,future:true}];
 for(const r of [{...row,date:'2027-02-29'},{...row,date:['2028-02-29']},{...row,intention:1},{...row,unknown:'future'},{...row,commitments:null},{...row,commitments:[null]},{...row,commitments:[{text:'a',done:0}]},{...row,commitments:[{text:'a',done:false,evidence:'future'}]},{...row,commitments:Array(4).fill({text:'a',done:false})}])bad.push({...doc,records:{reviews:[r]}});
 bad.push({...doc,records:{reviews:[row,row]}},{...doc,records:{reviews:Array.from({length:1001},()=>row)}});
 for(const x of bad)assert.throws(()=>parse(x));
 assert.throws(()=>parseDailyReviewPreview('é'.repeat(MAX_DAILY_REVIEW_PREVIEW_BYTES/2+1)));
 assert.throws(()=>parseDailyReviewPreview('{'));assert.throws(()=>parseDailyReviewPreview(null));
 const expanded=[...row.commitments];expanded.evidence='unknown';assert.throws(()=>canonicalDailyReview({...row,commitments:expanded}));
});
