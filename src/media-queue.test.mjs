import test from 'node:test';
import assert from 'node:assert/strict';
import {readingLink,readingQueue,addReadingLink} from './media-queue.mjs';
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
