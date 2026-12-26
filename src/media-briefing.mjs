import {storedReadingQueue} from './media-queue.mjs';
import {storedEvidence} from './media-evidence.mjs';
// Finite, user-curated reading plan. Not independent verification or a live news feed.
export function mediaBriefing(queue,evidence,{topics=[],limit=5}={}){
 const links=storedReadingQueue(queue),reviews=storedEvidence(evidence);
 if(!Array.isArray(topics)||topics.length>200||topics.some(t=>typeof t!=='string'||!t.trim()||t.length>80)||!Number.isInteger(limit)||limit<1||limit>20)throw new RangeError('Invalid briefing preferences');
 const selected=new Set(topics),byUrl=new Map();
 for(const review of reviews){const group=byUrl.get(review.url)||[];group.push(review);byUrl.set(review.url,group);}
 const eligible=links.filter(x=>!selected.size||selected.has(x.topic));
 const chosen=[],seen=new Set(),hosts=new Set();
 for(const diversify of [true,false])for(const link of eligible){
  if(chosen.length>=limit)break;
  if(seen.has(link.url)||(diversify&&hosts.has(link.source)))continue;
  seen.add(link.url);hosts.add(link.source);
  const history=byUrl.get(link.url)||[];
  chosen.push({...link,reviewCount:history.length,assessment:history[0]?.assessment||'not-assessed'});
 }
 const material=reviews.filter(x=>x.materiality!=='unmarked');
 return {items:chosen,material,eligibleCount:eligible.length,omittedCount:eligible.length-chosen.length,sourceCount:hosts.size};
}
