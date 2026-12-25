import {test} from 'node:test';
import assert from 'node:assert/strict';
import {feedbackDraft,feedbackUrl,feedbackCategories} from '../src/feedback.mjs';
test('draft includes only explicitly entered fields and approved category',()=>{
 const d=feedbackDraft({category:'Accessibility',title:' Keyboard navigation ',need:' Easier focus ',detail:'',privateJournal:'do not include'});
 assert.equal(d.title,'[User suggestion] Keyboard navigation');
 assert.match(d.body,/## User need\nEasier focus/);
 assert.match(d.body,/Not specified/);
 assert.doesNotMatch(d.body,/do not include/);
 const u=new URL(feedbackUrl(d));
 assert.equal(u.origin,'https://github.com');
 assert.equal(u.pathname,'/Masterleeaus/Titan-Calendar-System/issues/new');
 assert.equal(u.searchParams.get('body'),d.body);
});
test('validation rejects missing, unknown, oversized and invalid string inputs',()=>{
 const base={category:feedbackCategories[0],title:'One',need:'Need',detail:''};
 for (const override of [{category:'unknown'},{title:' '},{need:''},{title:'a'.repeat(101)},{need:'a'.repeat(801)},{detail:'a'.repeat(1201)},{detail:123},{title:'a\u0000b'},{title:'x\ny'}]) assert.throws(()=>feedbackDraft({...base,...override}));
});
test('reserved URL characters round-trip and cannot override destination',()=>{
 const d=feedbackDraft({category:'Other',title:'&body=bad #?',need:'Text /?\n😀',detail:'&title=bad'});
 const u=new URL(feedbackUrl(d));
 assert.equal(u.searchParams.getAll('title').length,1);
 assert.equal(u.searchParams.get('title'),d.title);
 assert.equal(u.searchParams.get('body'),d.body);
});
