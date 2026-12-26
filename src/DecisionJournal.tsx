import {useEffect,useRef,useState} from 'react';
import {liveQuery} from 'dexie';
import {addDecision,addOutcome,addLesson,deleteDecision,loadReflectionRecords,type Decision} from './db';
import {civilOffset} from './core.mjs';
import {reflectionRecordVisible,reflectionDateLabel} from './reflection-records.mjs';
import {compareExpectation} from './reflection.mjs';
type Records=Awaited<ReturnType<typeof loadReflectionRecords>>;
export default function DecisionJournal({date}:{date:string}){
 const [open,setOpen]=useState(false);
 const [records,setRecords]=useState<Records|null>(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const lock=useRef(false);
 const [decisionDate,setDecisionDate]=useState(date);
 const [outcomeDate,setOutcomeDate]=useState(date);
 const [reasoning,setReasoning]=useState('');
 const [expectation,setExpectation]=useState('');
 const [tags,setTags]=useState('');
 const [sensitive,setSensitive]=useState(false);
 const [selected,setSelected]=useState('');
 const [observed,setObserved]=useState('');
 const [outcomeId,setOutcomeId]=useState('');
 const [lesson,setLesson]=useState('');
 const [revealSensitive,setRevealSensitive]=useState(false);
 const dirty=!!(reasoning.trim()||expectation.trim()||tags.trim()||observed.trim()||lesson.trim());
 useEffect(()=>{if(!open)return;const sub=liveQuery(loadReflectionRecords).subscribe({next:setRecords,error:()=>{setRecords(null);setError('Journal could not be loaded. Existing records are protected.')}});return()=>sub.unsubscribe();},[open]);
 useEffect(()=>{const warn=(e:BeforeUnloadEvent)=>{if(dirty||lock.current){e.preventDefault();e.returnValue='';}};if(dirty||busy)window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty,busy]);
 async function run(action:()=>Promise<unknown>,done:()=>void){if(lock.current||!records)return;lock.current=true;setBusy(true);setError('');try{await action();done()}catch{setError('Could not save journal change. Your draft has been retained.')}finally{lock.current=false;setBusy(false)}}
 const visible=(records?.decisions??[]).filter(d=>reflectionRecordVisible(d,revealSensitive));
 const decision=visible.find(d=>d.id===selected);
 const outcomes=(records?.outcomes??[]).filter(o=>o.decisionId===decision?.id);
 function choose(d:Decision){if(d.id===selected)return;if((observed.trim()||lesson.trim())&&!window.confirm('Discard unsaved outcome or lesson?'))return;setSelected(d.id);setObserved('');setLesson('');setOutcomeId('');}
 const selectedOutcome=outcomes.find(o=>o.id===outcomeId);
 return <section aria-label="Private decision journal"><h2>Reverse calendar · Decision journal</h2>
 <button type="button" disabled={busy} onClick={()=>{if(open&&dirty&&!window.confirm('Close journal? Drafts remain in this session.'))return;setOpen(v=>!v);setRevealSensitive(false);}}>{open?'Close':'Open private journal'}</button>
 {open&&<><p>Records stay in this browser. Opening sensitive entries is optional.</p>{error&&<p role="alert">{error}</p>}
 {!records&&<p role="status">Opening local journal…</p>}
 <fieldset disabled={busy||!records}><legend>Remember · record a decision</legend>
 <label>Experience date<input type="date" value={decisionDate} onChange={e=>setDecisionDate(e.target.value)}/></label><p>Recording time is saved separately. Changing the calendar view does not change this draft date.</p>
 <label>Reasoning<textarea value={reasoning} onChange={e=>setReasoning(e.target.value)}/></label>
 <label>Expected outcome<textarea value={expectation} onChange={e=>setExpectation(e.target.value)}/></label>
 <label>Context tags (comma separated)<input value={tags} onChange={e=>setTags(e.target.value)}/></label>
 <label><input type="checkbox" checked={sensitive} onChange={e=>setSensitive(e.target.checked)}/>Sensitive record</label>
 <button type="button" disabled={!reasoning.trim()||!expectation.trim()} onClick={()=>void run(()=>addDecision({id:crypto.randomUUID(),eventDay:civilOffset(decisionDate),recordedAt:new Date().toISOString(),reasoning,expectation,tags:tags.split(','),sensitive}),()=>{setReasoning('');setExpectation('');setTags('');setSensitive(false)})}>Save decision</button></fieldset>
 <fieldset disabled={busy||!records}><legend>Understand · compare outcomes</legend>
 <label><input type="checkbox" checked={revealSensitive} onChange={e=>setRevealSensitive(e.target.checked)}/>Show sensitive records</label>
 {selected&&!decision&&(observed.trim()||lesson.trim())&&<p role="status">The selected record is hidden or unavailable. Your draft remains in this session; showing sensitive records again can restore its context if the record still exists.</p>}
 {visible.map(d=><article key={d.id}><button type="button" onClick={()=>choose(d)}>{reflectionDateLabel(d.eventDay)} · {d.reasoning}</button></article>)}
 {decision&&<><p>Original expectation: {decision.expectation}</p><label>Outcome date<input type="date" value={outcomeDate} onChange={e=>setOutcomeDate(e.target.value)}/></label><label>Observed outcome<textarea value={observed} onChange={e=>setObserved(e.target.value)}/></label>
 <button type="button" disabled={!observed.trim()} onClick={()=>void run(()=>addOutcome({id:crypto.randomUUID(),decisionId:decision.id,observed,observedDay:civilOffset(outcomeDate),recordedAt:new Date().toISOString()}),()=>setObserved(''))}>Record outcome for {outcomeDate}</button>
 {outcomes.map(o=><article key={o.id}><p>{reflectionDateLabel(o.observedDay)} · Expected: {String(compareExpectation(decision,o).expectation)} · Observed: {o.observed}</p><button type="button" onClick={()=>{if(lesson.trim()&&!window.confirm('Discard unsaved lesson?'))return;setOutcomeId(o.id);setLesson('')}}>Reflect on outcome</button></article>)}
 {selectedOutcome&&<><label>What did you learn?<textarea value={lesson} onChange={e=>setLesson(e.target.value)}/></label><button type="button" disabled={!lesson.trim()} onClick={()=>void run(()=>addLesson({id:crypto.randomUUID(),decisionId:decision.id,outcomeId:selectedOutcome.id,lesson,recordedAt:new Date().toISOString()}),()=>setLesson(''))}>Save lesson</button></>}
 <h3>Saved lessons</h3>{records?.lessons.filter(l=>l.decisionId===decision.id&&reflectionRecordVisible(l,revealSensitive)).map(l=><p key={l.id}>{l.lesson}</p>)}
 <button type="button" onClick={()=>{if(window.confirm('Permanently delete this decision and its linked outcomes and lessons?'+(observed.trim()||lesson.trim()?' This will also discard any unsaved outcome or lesson text.':'')))void run(()=>deleteDecision(decision.id,{decision,outcomes,lessons:(records?.lessons??[]).filter(l=>l.decisionId===decision.id)}),()=>{setSelected('');setOutcomeId('');setObserved('');setLesson('')})}}>Delete decision and linked records</button></>}
 </fieldset></>}</section>
}
