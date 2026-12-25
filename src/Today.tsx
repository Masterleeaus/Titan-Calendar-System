import {useEffect,useRef,useState} from 'react';
import {readDraft,writeDraft,discardDraft} from './review-draft.mjs';
import {emptyReview} from './daily-review.mjs';
import {loadDailyReview,putDailyReview,type DailyReview} from './db';
type Props={date:string;navigationGuard:{current:()=>boolean};events:{id:string;title:string;start:string}[]};
export default function Today({date,events,navigationGuard}:Props){
 const [state,setState]=useState<{review:DailyReview;error:string}>({review:emptyReview(date),error:''});
 const [ready,setReady]=useState(false);
 const [busy,setBusy]=useState(false);
 const baseline=useRef<DailyReview>(emptyReview(date));
 const saving=useRef(false);
 useEffect(()=>{let active=true;loadDailyReview(date).then(review=>{if(active){baseline.current=review;setState({review,error:''});setReady(true)}}).catch(()=>{if(active)setState(v=>({...v,error:'Review could not be loaded. Existing data is protected.'}))});return()=>{active=false}},[date]);
 const [draft,setDraft]=useState('');
 const [saved,setSaved]=useState(false);
 const [recovery,setRecovery]=useState(false);
 const [available,setAvailable]=useState<ReturnType<typeof readDraft>>(null);
 const [draftError,setDraftError]=useState('');
 const r=state.review;
 const dirty=JSON.stringify(r)!==JSON.stringify(baseline.current)||!!draft.trim();
 useEffect(()=>{if(!ready)return;try{setAvailable(readDraft(sessionStorage,baseline.current));}catch{setDraftError('Stored draft could not be read. You can discard it.');}},[ready,date]);
 useEffect(()=>{if(!ready||!recovery||available)return;try{if(dirty)writeDraft(sessionStorage,baseline.current,r,draft);else discardDraft(sessionStorage,date);}catch{setDraftError('Draft recovery storage unavailable. Save manually.');}},[ready,recovery,available,dirty,r,draft,date,busy]);
 useEffect(()=>{
  navigationGuard.current=()=>!saving.current&&(!dirty||window.confirm('Leave this date with unsaved reflection changes?'));
  const warn=(event:BeforeUnloadEvent)=>{if(dirty||saving.current){event.preventDefault();event.returnValue='';}};
  if(dirty||busy)window.addEventListener('beforeunload',warn);
  return()=>{navigationGuard.current=()=>true;window.removeEventListener('beforeunload',warn);};
 },[dirty,busy,navigationGuard]);
 function update(next:typeof r){if(state.error)return;setSaved(false);setState({review:next,error:''});}
 return <section aria-label="Daily cockpit"><h2>Daily plan and reflection</h2><p>{date}</p>
 <h3>Scheduled commitments</h3><ul>{events.filter(e=>e.start.slice(0,10)===date).map(e=><li key={e.id}>{e.title}</li>)}</ul>
 {dirty&&<p role="status">Unsaved changes. Save your review before changing dates or leaving the page.</p>}
 <label><input type="checkbox" checked={recovery} disabled={!ready||busy||!!available} onChange={e=>{try{if(!e.target.checked)discardDraft(sessionStorage,date);setRecovery(e.target.checked);}catch{setDraftError('Could not clear draft storage.');}}}/> Keep unfinished reflection in this browser tab</label>
 {available&&<div><p role="status">{available.compatible?'An unfinished reflection is available.':'The saved reflection has changed. The old draft cannot be restored automatically.'}</p><button disabled={!available.compatible||dirty||busy} onClick={()=>{setState({review:available.review,error:''});setDraft(available.pending);setRecovery(true);setAvailable(null);}}>Recover draft</button></div>}
 {(available||draftError)&&<button onClick={()=>{try{discardDraft(sessionStorage,date);setAvailable(null);setDraftError('');}catch{setDraftError('Could not discard draft.');}}}>Discard stored draft</button>}
 {draftError&&<p role="alert">{draftError}</p>}
 {state.error&&<p role="alert">{state.error}</p>}
 {!ready&&!state.error&&<p role="status">Opening review…</p>}
 <fieldset disabled={!ready||busy||!!state.error}><label>Intention<textarea value={r.intention} onChange={e=>update({...r,intention:e.target.value})}/></label>
 <h3>Personal commitments</h3>{r.commitments.map((c:{text:string;done:boolean},i:number)=><div key={i}><label><input type="checkbox" checked={c.done} onChange={e=>update({...r,commitments:r.commitments.map((x:{text:string;done:boolean},j:number)=>j===i?{...x,done:e.target.checked}:x)})}/>{c.text}</label><button type="button" onClick={()=>update({...r,commitments:r.commitments.filter((_:unknown,j:number)=>i!==j)})}>Remove</button></div>)}
 <label>New commitment<input value={draft} onChange={e=>setDraft(e.target.value)}/></label><button disabled={!draft.trim()||r.commitments.length>=3} onClick={()=>{update({...r,commitments:[...r.commitments,{text:draft.trim(),done:false}]});setDraft('')}}>Add commitment</button>
 {(['outcome','lesson','tomorrow'] as const).map(k=><label key={k}>{k}<textarea value={r[k]} onChange={e=>update({...r,[k]:e.target.value})}/></label>)}
 <button onClick={async()=>{if(saving.current)return;saving.current=true;setBusy(true);try{await putDailyReview(baseline.current,r);baseline.current=r;setSaved(true)}catch{setState(s=>({...s,error:'Could not save review. Reload to resolve storage or concurrent changes.'}))}finally{saving.current=false;setBusy(false)}}}>Save daily review</button><span role="status">{saved?'Saved locally':''}</span></fieldset></section>;
}
