// User-authored provenance journal. No network, automatic truth judgements or ranking.
export const EVIDENCE_KEY='individual-media-evidence-v1';
export const KINDS=Object.freeze(['unclassified','primary-source','news-report','analysis','opinion','personal-experience']);
export const ASSESSMENTS=Object.freeze(['not-assessed','uncertain','contested','sources-reviewed']);
export const MATERIALITY=Object.freeze(['unmarked','adverse-risk','counterevidence','correction']);
const fields=['url','title','kind','assessment','materiality','claim','notes','relatedUrl','recordedAt'];
function exact(v,keys){return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));}
function txt(v,max,required=false){if(typeof v!=='string'||v.length>max||required&&!v.trim())throw new RangeError('Invalid evidence text');return v.trim();}
function link(v){const u=new URL(txt(v,2048,true));if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw new RangeError('Use a public HTTP(S) link without credentials');if(u.href.length>2048)throw new RangeError('Normalized URL is too long');return u.href;}
export function evidenceEntry(v){
 if(!exact(v,fields)||!KINDS.includes(v.kind)||!ASSESSMENTS.includes(v.assessment)||!MATERIALITY.includes(v.materiality))throw new RangeError('Unsupported evidence entry');
 const {recordedAt}=v;
 if(typeof recordedAt!=='string'||!Number.isFinite(Date.parse(recordedAt))||new Date(recordedAt).toISOString()!==recordedAt)throw new RangeError('Invalid evidence timestamp');
 const result={url:link(v.url),title:txt(v.title,200,true),kind:v.kind,assessment:v.assessment,materiality:v.materiality,claim:txt(v.claim,800),notes:txt(v.notes,2000),relatedUrl:v.relatedUrl===''?'':link(v.relatedUrl),recordedAt};
 if(result.materiality==='correction'&&!result.notes)throw new RangeError('Describe the correction');
 if(result.relatedUrl===result.url)throw new RangeError('Related source must be a different URL');
 return result;
}
export function storedEvidence(input){
 if(!Array.isArray(input)||input.length>400)throw new RangeError('Invalid evidence journal');
 return input.map(v=>{const e=evidenceEntry(v);if(fields.some(k=>v[k]!==e[k]))throw new RangeError('Unsupported stored evidence');return e;});
}
export function decodeEvidence(record){
 if(record===undefined)return [];
 if(!exact(record,['key','value'])||record.key!==EVIDENCE_KEY||typeof record.value!=='string')throw new RangeError('Unsupported evidence envelope');
 return storedEvidence(JSON.parse(record.value));
}
export function appendEvidence(current,expected,input){
 const list=storedEvidence(current),before=storedEvidence(expected);
 if(JSON.stringify(list)!==JSON.stringify(before))throw new Error('Evidence journal changed; reload before editing');
 if(list.length>=400)throw new RangeError('Evidence limit reached; export or remove entries before continuing');
 return [evidenceEntry(input),...list];
}
export function removeEvidence(current,expected,index){
 const list=storedEvidence(current),before=storedEvidence(expected);
 if(JSON.stringify(list)!==JSON.stringify(before))throw new Error('Evidence journal changed; reload before editing');
 if(!Number.isSafeInteger(index)||index<0||index>=list.length)throw new RangeError('Unknown evidence entry');
 return list.filter((_,i)=>i!==index);
}
// A neutral chronological view; even explicit adverse or contested entries remain visible.
export function evidenceSummary(input){
 const items=storedEvidence(input);return {total:items.length,adverse:items.filter(v=>v.materiality==='adverse-risk').length,counterevidence:items.filter(v=>v.materiality==='counterevidence').length,corrections:items.filter(v=>v.materiality==='correction').length,unassessed:items.filter(v=>v.assessment==='not-assessed').length};
}
export function exportEvidence(input,now=new Date()){return JSON.stringify({format:'infinite-horizon-media-evidence',version:1,exportedAt:now.toISOString(),records:storedEvidence(input)},null,2)+'\n';}
