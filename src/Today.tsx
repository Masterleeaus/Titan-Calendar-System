import {useEffect,useRef,useState} from 'react';
import {emptyReview,previousPlanDate,carryForwardPlan} from './daily-review.mjs';
import {db,loadDailyReview,putDailyReview,validateStoredReview,type DailyReview,type LocalEvent} from './db';
import {eventsOnCivilDate} from './event-store.mjs';
import {commitmentFocusKey,validFocusIndices,toggleFocusIndex} from './commitment-focus.mjs';
type Props={date:string;navigationGuard:{current:()=>boolean};events:LocalEvent[]};
export default function Today({date,events,navigationGuard}:Props){
 const [state,setState]=useState<{review:DailyReview;error:string}>({review:emptyReview(date),error:''});
 const [ready,setReady]=useState(false);
 const [busy,setBusy]=useState(false);
 const baseline=useRef<DailyReview>(emptyReview(date));
 const saving=useRef(false);
 useEffect(()=>{let active=true;loadDailyReview(date).then(review=>{if(active){baseline.current=review;setState({review,error:''});setReady(true)}}).catch(()=>{if(active)setState(v=>({...v,error:'Review could not be loaded. Existing data is protected.'}))});return()=>{active=false}},[date]);
 const [draft,setDraft]=useState('');
 const [saved,setSaved]=useState(false);
 const [prior,setPrior]=useState<DailyReview|null>(null),[priorBusy,setPriorBusy]=useState(false),[priorStatus,setPriorStatus]=useState('');
 async function previewPrior(){
  if(priorBusy||saving.current)return;
  setPrior(null);setPriorStatus('');setPriorBusy(true);
  try{
   const sourceDate=previousPlanDate(date),row=await db.reviews.get(sourceDate);
   if(!row){setPriorStatus('No previous-day review is saved in this app.');return;}
   const valid=validateStoredReview(row);
   if(valid.date!==sourceDate)throw new Error('Unexpected review date');
   if(!valid.tomorrow.trim()){setPriorStatus('The saved previous-day review has no next-day plan.');return;}
   setPrior(valid);
  }catch{setPriorStatus('Could not read the previous-day plan. Existing records remain unchanged.');}
  finally{setPriorBusy(false);}
 }

 const r=state.review;
 const [selection,setSelection]=useState<{scope:string;indices:number[]}>({scope:'',indices:[]});
 const [focused,setFocused]=useState(false);
 const scope=commitmentFocusKey(date,r.commitments);const selected=validFocusIndices(scope,r.commitments.length,selection);const focusActive=focused&&selected.length>0;
 const dirty=JSON.stringify(r)!==JSON.stringify(baseline.current)||!!draft.trim();
 useEffect(()=>{
  navigationGuard.current=()=>!saving.current&&(!dirty||window.confirm('Discard unsaved daily reflection changes?'));
  const warn=(event:BeforeUnloadEvent)=>{if(dirty||saving.current){event.preventDefault();event.returnValue='';}};
  if(dirty||busy)window.addEventListener('beforeunload',warn);
  return()=>{navigationGuard.current=()=>true;window.removeEventListener('beforeunload',warn);};
 },[dirty,busy,navigationGuard]);
 function update(next:typeof r){if(state.error)return;if(commitmentFocusKey(date,next.commitments)!==scope){setSelection({scope:'',indices:[]});setFocused(false);}setSaved(false);setState({review:next,error:''});}
 return <section aria-label="Daily cockpit"><h2>Daily plan and reflection</h2><p>{date}</p>
 <h3>Scheduled commitments</h3><ul>{eventsOnCivilDate(events,date).map(e=><li key={e.id}>{e.title}{!e.allDay&&e.start.slice(0,10)!==date?' (continued)':''}</li>)}</ul>
 {dirty&&<p role="status">Unsaved changes. Save your review before changing dates or leaving the page.</p>}
 {state.error&&<p role="alert">{state.error}</p>}
 {!ready&&!state.error&&<p role="status">Opening review…</p>}
 <fieldset disabled={!ready||busy||!!state.error}><label>Intention<textarea value={r.intention} onChange={e=>update({...r,intention:e.target.value})}/></label>
 <div><button type="button" disabled={priorBusy} onClick={()=>void previewPrior()}>{priorBusy?'Reading saved plan…':'Preview previous day’s next-day plan'}</button>
 {priorStatus&&<p role="status">{priorStatus}</p>}
 {prior&&<><p>Saved previous-day plan ({prior.date}):</p><p style={{whiteSpace:'pre-wrap'}}>{prior.tomorrow}</p>
 <button type="button" disabled={r.intention!==''||priorBusy} onClick={()=>{if(r.intention!==''||saving.current)return;try{update(carryForwardPlan(r,prior));setPrior(null);setPriorStatus('Copied into this unsaved intention. Save your daily review to keep it.');}catch{setPriorStatus('Could not copy this plan. Existing intention remains unchanged.');}}}>Copy into empty intention draft</button>{r.intention!==''&&<p>Your current intention is not empty. Copying is disabled to preserve it.</p>}<button type="button" onClick={()=>{setPrior(null);setPriorStatus('');}}>Hide preview</button></>}
 </div>
 <h3>Personal commitments</h3><p>Optional: choose essential commitments for this session. Focus hides other personal commitments only; no appointment or saved record is changed. Adding or removing commitments clears this temporary selection.</p><button type="button" disabled={!focusActive&&!selected.length} onClick={()=>setFocused(!focusActive)}>{focusActive?'Show all commitments':'Focus on selected essentials'}</button><button type="button" disabled={!selected.length} onClick={()=>{setSelection({scope:'',indices:[]});setFocused(false);}}>Clear essential choices</button>{focusActive&&<p role="status">Showing {selected.length} of {r.commitments.length} personal commitments. Show all to restore the other controls.</p>}{r.commitments.map((c:{text:string;done:boolean},i:number)=><div key={i} hidden={focusActive&&!selected.includes(i)}><label hidden={focusActive}><input type="checkbox" checked={selected.includes(i)} onChange={()=>setSelection(previous=>toggleFocusIndex(scope,r.commitments.length,previous,i))}/> Essential: {c.text}</label><label><input type="checkbox" checked={c.done} onChange={e=>update({...r,commitments:r.commitments.map((x:{text:string;done:boolean},j:number)=>j===i?{...x,done:e.target.checked}:x)})}/>{c.text}</label><button type="button" onClick={()=>update({...r,commitments:r.commitments.filter((_:unknown,j:number)=>i!==j)})}>Remove</button></div>)}
 <label>New commitment<input value={draft} onChange={e=>{setSaved(false);setDraft(e.target.value)}}/></label><button type="button" disabled={!draft.trim()||r.commitments.length>=3} onClick={()=>{update({...r,commitments:[...r.commitments,{text:draft.trim(),done:false}]});setDraft('')}}>Add commitment</button>{draft.trim()&&<><p role="status">Add or discard the pending commitment before saving your review.</p><button type="button" onClick={()=>setDraft('')}>Discard pending commitment</button></>}
 {(['outcome','lesson','tomorrow'] as const).map(k=><label key={k}>{k}<textarea value={r[k]} onChange={e=>update({...r,[k]:e.target.value})}/></label>)}
 <button type="button" disabled={!!draft.trim()} onClick={async()=>{if(saving.current||draft.trim())return;saving.current=true;setBusy(true);try{await putDailyReview(baseline.current,r);baseline.current=r;setSaved(true)}catch{setState(s=>({...s,error:'Could not save review. Reload to resolve storage or concurrent changes.'}))}finally{saving.current=false;setBusy(false)}}}>Save daily review</button><span role="status">{saved?'Saved locally':''}</span></fieldset></section>;
}
