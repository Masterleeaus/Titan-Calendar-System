import {test} from 'node:test';
import assert from 'node:assert/strict';
import {filterReadingQueue,readingFacets} from '../src/media-filter.mjs';
const items=[{title:'Urban forest restoration',topic:'Nature',url:'https://example.org/a'},{title:'Solar science',topic:'Science',url:'https://example.net/b'},{title:'Forest community',topic:'Nature',url:'https://example.org/c'}];
test('explicit filters compose and preserve order',()=>{assert.equal(filterReadingQueue(items,{query:'FOREST',topic:'Nature',source:'example.org'}).length,2);assert.equal(filterReadingQueue(items,{query:'forest restoration'})[0].url,items[0].url);assert.deepEqual(filterReadingQueue(items,{topic:'Science',source:'example.org'}),[]);});
test('facets are derived from user-curated entries',()=>assert.deepEqual(readingFacets(items),{topics:['Nature','Science'],sources:['example.net','example.org']}));
test('blank filters retain all entries and invalid data is rejected',()=>{assert.equal(filterReadingQueue(items).length,3);assert.throws(()=>filterReadingQueue(items,{query:42}));assert.throws(()=>readingFacets([...items,items[0]]));});
