import {useEffect,useRef,useState} from 'react';
import {db} from './db';
import {EVIDENCE_KEY,KINDS,ASSESSMENTS,MATERIALITY,decodeEvidence,appendEvidence,removeEvidence,evidenceSummary,exportEvidence} from './media-evidence.mjs';
import './media-evidence.css';
type Link={title:string;url:string};
type Entry={url:string;title:string;kind:string;assessment:string;materiality:string;claim:string;notes:string;relatedUrl:string;recordedAt:string};
const labels:Record<string,string>={'unclassified':'Not classified','primary-source':'Primary source (my classification)','news-report':'News report','analysis':'Analysis','opinion':'Opinion','personal-experience':'Personal experience','not-assessed':'Not assessed','uncertain':'Uncertain','contested':'Contested','sources-reviewed':'Sources reviewed by me','unmarked':'Not marked','adverse-risk':'Adverse information / risk','counterevidence':'Counterevidence','correction':'Correction'};
const blank={kind:'unclassified',assessment:'not-assessed',materiality:'unmarked',claim:'',notes:'',relatedUrl:''};
function readable(v:string){return labels[v]??v}
async function read():Promise<Entry[]>{return decodeEvidence(await db.metadata.get(EVIDENCE_KEY));}
export default function MediaEvidence({links}:{links:Link[]}){
 const [records,setRecords]=useState<Entry[]>([]),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [selected,setSelected]=useState(''),[draft,setDraft]=useState(blank);
 const saving=useRef(false);
 useEffect(()=>{let active=true;read().then(rows=>{if(active){setRecords(rows);setReady(true)}}).catch(()=>{if(active)setError('Evidence journal could not be opened. Stored data has not been replaced.')});return()=>{active=false}},[]);
 const sources=[...new Map([...records.map(({url,title})=>[url,{url,title}] as const),...links.map(link=>[link.url,link] as const)]).values()];
 const target=sources.find(x=>x.url===selected);
 const counts=evidenceSummary(records);
 async function change(operation:(current:Entry[])=>Entry[]){
  if(!ready||saving.current)return false;saving.current=true;setBusy(true);setError('');setNotice('');
  try{const result=await db.transaction('rw',db.metadata,async()=>{const next=operation(await read());await db.metadata.put({key:EVIDENCE_KEY,value:JSON.stringify(next)});return next});setRecords(result);setNotice('Saved privately on this device.');return true;}
  catch{setError('Evidence change could not be saved. Check the fields, journal limit or concurrent changes; reload before retrying if another tab edited it.');return false;}
  finally{saving.current=false;setBusy(false);}
 }
 function setField(k:keyof typeof blank,v:string){setDraft(old=>({...old,[k]:v}))}
 async function download(){if(!confirm('Download an unencrypted JSON file containing your private evidence notes? Anyone with access to the file can read it.'))return;try{const content=exportEvidence(await read());const href=URL.createObjectURL(new Blob([content],{type:'application/json'}));const a=document.createElement('a');a.href=href;a.download='infinite-horizon-media-evidence.json';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000)}catch{setError('Evidence export failed; existing records were not changed.')}}
 return <section className="media-evidence" aria-label="Private media evidence journal"><header className="media-evidence-heading"><p className="media-kicker">Observe · Question · Revisit</p><h3>Evidence journal</h3><p>Record what a source claims, what you have checked, and what remains uncertain. This is your own review, not a truth certificate. No automatic requests, ranking or sharing.</p></header>
 <div className="media-evidence-counts" aria-label="Journal counts">{[[counts.total,'Entries'],[counts.adverse,'Adverse / risk'],[counts.counterevidence,'Counterevidence'],[counts.corrections,'Corrections']].map(([value,label])=><div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
 {!ready&&!error&&<p role="status">Opening evidence journal…</p>}{error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
 <form onSubmit={async e=>{e.preventDefault();if(!target)return;const entry={...draft,url:target.url,title:target.title,recordedAt:new Date().toISOString()};if(await change(current=>appendEvidence(current,records,entry)))setDraft(blank)}}>
 <fieldset disabled={!ready||busy||!sources.length}><legend>Record a source review</legend>
 <label>Saved source<select required value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose a reading link</option>{sources.map(s=><option key={s.url} value={s.url}>{s.title} · {new URL(s.url).hostname}</option>)}</select></label>
 <div className="media-evidence-options">{([['kind','Source type',KINDS],['assessment','My assessment',ASSESSMENTS],['materiality','Material information',MATERIALITY]] as const).map(([key,label,values])=><label key={key}>{label}<select value={draft[key]} onChange={e=>setField(key,e.target.value)}>{values.map(v=><option key={v} value={v}>{readable(v)}</option>)}</select></label>)}</div>
 <label>Claim or observation<textarea maxLength={800} value={draft.claim} onChange={e=>setField('claim',e.target.value)}/></label>
 <label>Evidence, uncertainty or correction notes<textarea maxLength={2000} required={draft.materiality==='correction'} value={draft.notes} onChange={e=>setField('notes',e.target.value)}/></label>
 <label>Related or conflicting source (optional)<input type="url" maxLength={2048} value={draft.relatedUrl} onChange={e=>setField('relatedUrl',e.target.value)}/></label>
 <button type="submit" disabled={!target}>Save review entry</button></fieldset></form>
 {ready&&!sources.length&&<p>Add a reading link above to begin.</p>}
 <p>Earlier reviews remain visible, including adverse developments, disagreement and corrections. Removing a reading link does not remove its evidence history.</p>
 <ol className="media-evidence-records">{records.map((record,i)=><li key={record.url+'-'+record.recordedAt+'-'+i}>
 <div className="media-evidence-record-heading"><a href={record.url} target="_blank" rel="noopener noreferrer">{record.title}</a><small>{new URL(record.url).hostname} · <time dateTime={record.recordedAt}>{record.recordedAt.slice(0,10)}</time></small></div>
 <p className="media-evidence-tags">{readable(record.kind)} · {readable(record.assessment)} · {readable(record.materiality)}</p>
 {record.claim&&<p><strong>Claim / observation:</strong> {record.claim}</p>}{record.notes&&<p><strong>My notes:</strong> {record.notes}</p>}
 {record.relatedUrl&&<p><a href={record.relatedUrl} target="_blank" rel="noopener noreferrer">Related source · {new URL(record.relatedUrl).hostname}</a></p>}
 <button type="button" disabled={busy} onClick={()=>{if(confirm('Remove this private evidence entry?'))void change(current=>removeEvidence(current,records,i))}}>Remove entry</button></li>)}</ol>
 <button type="button" disabled={!ready||busy} onClick={()=>void download()}>Export evidence journal</button><p className="media-evidence-note">This export is unencrypted and includes private notes. Store it securely. Export separately from the general reading queue backup. No private notes are sent to source websites by this app.</p></section>
}
