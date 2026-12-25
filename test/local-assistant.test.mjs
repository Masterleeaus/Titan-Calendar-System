import {test} from 'node:test';
import assert from 'node:assert/strict';
import {localModelStatus,localSuggestion} from '../founding/local-assistant.mjs';
test('unsupported model has no cloud fallback',async()=>{assert.equal(await localModelStatus(null),'unavailable');await assert.rejects(localSuggestion('plan','hello',{api:null}),/unavailable/);});
test('explicit text only, optional progress, destruction after inference',async()=>{let input,closed=0,opts;const api={availability:async()=> 'available',create:async o=>{opts=o;return {prompt:async t=>{input=t;return 'A small next step';},destroy(){closed++;}};}};assert.equal(await localModelStatus(api),'available');assert.equal(await localSuggestion('plan','  my intention  ',{api}),'A small next step');assert.equal(input,'my intention');assert.equal(closed,1);assert.match(opts.initialPrompts[0].content,/Never claim hidden knowledge/);});
test('invalid tasks never start a model; failed or cancelled generation destroys the session',async()=>{let count=0,closed=0;const api={create:async()=>{count++;return {prompt:async()=>{throw Error('failed');},destroy(){closed++;}};}};await assert.rejects(localSuggestion('unknown','x',{api}),RangeError);assert.equal(count,0);await assert.rejects(localSuggestion('reflect','x',{api}),/failed/);assert.equal(closed,1);const c=new AbortController();c.abort();await assert.rejects(localSuggestion('rhythm','x',{api,signal:c.signal}));assert.equal(count,1);});
test('download monitor ignores late progress after cancellation or success',async()=>{
 let progress,observed=[],closed=0;const c=new AbortController();
 const api={create:async o=>{o.monitor({addEventListener(name,fn){progress=fn}});return {prompt:async()=>{c.abort();progress({loaded:.7});return 'ignored';},destroy(){closed++}}}};
 await assert.rejects(localSuggestion('plan','text',{api,signal:c.signal,onProgress:p=>observed.push(p)}));
 progress({loaded:.9});assert.deepEqual(observed,[]);assert.equal(closed,1);
 let p2,seen=[],closed2=0;const api2={create:async o=>{o.monitor({addEventListener(n,fn){p2=fn}});p2({loaded:.2});return {prompt:async()=> 'ok',destroy(){closed2++}}}};
 assert.equal(await localSuggestion('plan','text',{api:api2,onProgress:p=>seen.push(p)}),'ok');p2({loaded:1});assert.deepEqual(seen,[.2]);assert.equal(closed2,1);
});
