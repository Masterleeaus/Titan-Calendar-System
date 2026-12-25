import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {founderCovenant} from '../src/founder-covenant.mjs';
const expected="I declare not that I know the answers to existence, but that I have chosen how I shall seek them.\n\nI will pursue truth without extinguishing hope.\n\nI will embrace discovery without surrendering discernment.\n\nI will use my knowledge and abilities to expand opportunity rather than restrict it.\n\nI will seek prosperity without allowing wealth to determine my purpose.\n\nI will welcome collective wisdom without surrendering individual sovereignty.\n\nI will recognise myself as equally deserving of the humanity, freedom and compassion I wish for others.\n\nI will remain open to becoming more than I presently understand myself to be.\n\nMy success shall ultimately be measured not by the magnitude of my achievements, but by the integrity with which I have lived.\n\nThis is my commitment to my existence.";
test('founder covenant preserves all approved wording, version and public role attribution',()=>{
 assert.equal(founderCovenant.paragraphs.join('\n\n'),expected);
 assert.equal(founderCovenant.version,1);
 assert.equal(founderCovenant.attribution,'Founder of Infinite Horizon');
 assert.ok(Object.isFrozen(founderCovenant)&&Object.isFrozen(founderCovenant.paragraphs));
});
test('about surface is bundled, mounted, optional and distinguishable from user belief',()=>{
 const view=readFileSync(new URL('../src/FounderCovenant.tsx',import.meta.url),'utf8');
 const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
 assert.match(view,/<details><summary>About · Founder’s Covenant<\/summary>/);
 assert.match(view,/You do not need to accept it/);
 assert.match(view,/aria-labelledby="founder-covenant-heading"/);
 assert.match(view,/<h3>Shared product principles<\/h3>/);
 assert.match(view,/public covenant and principles discussion/);
 assert.doesNotMatch(view,/<(?:form|input|button)\b|\b(?:fetch|localStorage|indexedDB|navigator\.sendBeacon)\b/);
 assert.match(app,/<FounderCovenant\s*\/>/);
});
