import {readingQueue} from './media-queue.mjs';
// Explicit filters only: no hidden profiling, scoring of truth, or network requests.
export function filterReadingQueue(items,{query='',topic='',source=''}={}){
 if(![query,topic,source].every(x=>typeof x==='string'))throw new TypeError('Invalid filter');
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return readingQueue(items).filter(item=>(!topic||item.topic===topic)&&(!source||item.source===source)&&terms.every(term=>[item.title,item.topic,item.source].join(' ').toLowerCase().includes(term)));
}
export function readingFacets(items){
 const queue=readingQueue(items);
 return {topics:[...new Set(queue.map(x=>x.topic).filter(Boolean))].sort(),sources:[...new Set(queue.map(x=>x.source))].sort()};
}
