// Explicitly user-curated links; no retrieval, tracking, inference or truth scoring.
export function readingLink(input){
 if(!input||typeof input.title!=='string'||typeof input.url!=='string'||typeof input.topic!=='string')throw new RangeError('Invalid reading link');
 const title=input.title.trim(),topic=input.topic.trim();
 if(!title||title.length>200||topic.length>80||input.url.length>2048)throw new RangeError('Invalid reading link');
 const u=new URL(input.url.trim());
 if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw new RangeError('Use an HTTP(S) link without credentials');
 return {title,topic,url:u.href,source:u.hostname};
}
export function readingQueue(input){
 if(!Array.isArray(input)||input.length>200)throw new RangeError('Invalid reading queue');
 const items=input.map(readingLink);
 if(new Set(items.map(x=>x.url)).size!==items.length)throw new RangeError('Duplicate reading link');
 return items;
}
export function addReadingLink(items,input){
 const current=readingQueue(items),link=readingLink(input);
 if(current.some(x=>x.url===link.url))throw new RangeError('Link already saved');
 return readingQueue([link,...current]);
}
