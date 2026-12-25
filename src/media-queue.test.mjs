import test from 'node:test';
import assert from 'node:assert/strict';
import {readingLink,readingQueue,addReadingLink,storedReadingQueue,removeReadingLink,decodeReadingQueueRecord} from './media-queue.mjs';
const link={title:'  Research article ',topic:' Science ',url:'https://EXAMPLE.org/article?q=1#section'};
test('explicit source and original link retained without verification claims',()=>{
 assert.deepEqual(readingLink(link),{title:'Research article',topic:'Science',url:'https://example.org/article?q=1#section',source:'example.org'});
});
test('unsafe protocols and embedded credentials rejected',()=>{
 for(const url of ['javascript:alert(1)','data:text/html,foo','file:///tmp/example','https://user:pass@example.org/'])assert.throws(()=>readingLink({...link,url}));
});
test('duplicate normalized URLs rejected, previous queue unchanged',()=>{
 const current=addReadingLink([],link);
 assert.throws(()=>addReadingLink(current,{...link,url:'https://example.org/article?q=1#section'}));
 assert.equal(current.length,1);
});
test('invalid storage is not silently replaced',()=>{
 assert.throws(()=>readingQueue({}));assert.throws(()=>readingQueue([link,link]));assert.throws(()=>readingLink({...link,title:' '}));
});
test('newest manually added item appears first',()=>{
 const current=addReadingLink([],link);
 const next=addReadingLink(current,{...link,url:'https://example.org/other'});
 assert.equal(next[0].url,'https://example.org/other');assert.equal(current.length,1);
});

test('durable links reject altered provenance and unsupported future fields',()=>{
 const q=addReadingLink([],link);
 assert.deepEqual(storedReadingQueue(q),q);
 assert.throws(()=>storedReadingQueue([{...q[0],source:'another.example'}]));
 assert.throws(()=>storedReadingQueue([{...q[0],future:{evidence:'retained'}}]));
 const {source,...partial}=q[0];assert.throws(()=>storedReadingQueue([partial]));
 assert.equal(q[0].source,'example.org');
});
test('stale removal preserves concurrently changed source record',()=>{
 const q=addReadingLink([],link),other=addReadingLink(q,{...link,url:'https://example.org/other'});
 assert.deepEqual(removeReadingLink(other,q[0]),[other[0]]);
 assert.throws(()=>removeReadingLink([{...q[0],title:'Replaced title'}],q[0]));
 assert.throws(()=>removeReadingLink([],q[0]));
 assert.equal(q.length,1);
});

test('unknown storage envelope or wrong key never gets silently replaced',()=>{
 const q=addReadingLink([],link);
 const envelope={key:'individual-media-reading-queue-v1',value:JSON.stringify(q)};
 assert.deepEqual(decodeReadingQueueRecord(undefined),[]);
 assert.deepEqual(decodeReadingQueueRecord(envelope),q);
 for(const invalid of [null,{...envelope,future:{evidence:'must retain'}},{...envelope,key:'wrong-key'},{...envelope,value:[]},{key:envelope.key},{...envelope,value:'broken JSON'}])assert.throws(()=>decodeReadingQueueRecord(invalid));
 assert.equal(envelope.value,JSON.stringify(q));
});
