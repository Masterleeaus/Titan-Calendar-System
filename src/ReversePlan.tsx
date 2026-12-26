import {useEffect,useState} from 'react';
import {reversePlan} from './reverse-plan.mjs';
import {watchGroundingDraft} from './grounding-worksheet.mjs';
type Step={id:number;title:string;days:string};
export default function ReversePlan(){
 const [start,setStart]=useState(''),[target,setTarget]=useState('');
 const [steps,setSteps]=useState<Step[]>([{id:0,title:'',days:''}]);
 const [nextId,setNextId]=useState(1);
 const dirty=!!start||!!target||steps.length>1||steps.some(s=>s.title!==''||s.days!=='');
 useEffect(()=>watchGroundingDraft(window,dirty),[dirty]);
 let preview:ReturnType<typeof reversePlan>|null=null;
 if(start&&target&&steps.every(s=>s.title.trim()&&s.days!=='')){try{preview=reversePlan(start,target,steps.map(s=>({title:s.title,days:Number(s.days)})));}catch{}}
 function edit(id:number,patch:Partial<Step>){setSteps(rows=>rows.map(s=>s.id===id?{...s,...patch}:s));}
 return <section aria-label="Reverse goal planner"><details><summary>Reverse planning worksheet (optional)</summary>
 <p>Choose an outcome date, then list milestones in the order you would do them. Estimates count civil calendar days between boundaries, not hours. Include rest or buffer days where useful. No goal, commitment or appointment changes automatically.</p>
 <label>Earliest available date<input type="date" value={start} onChange={e=>setStart(e.currentTarget.value)}/></label>
 <label>Desired outcome date<input type="date" value={target} onChange={e=>setTarget(e.currentTarget.value)}/></label>
 {steps.map((s,i)=><fieldset key={s.id}><legend>Milestone {i+1}</legend><label>Milestone<input maxLength={200} value={s.title} onChange={e=>edit(s.id,{title:e.currentTarget.value})}/></label><label>Estimated calendar days including buffers<input type="number" min={0} max={3650} step={1} value={s.days} onChange={e=>edit(s.id,{days:e.currentTarget.value})}/></label><button type="button" disabled={steps.length===1} onClick={()=>setSteps(rows=>rows.filter(row=>row.id!==s.id))}>Remove milestone {i+1}</button></fieldset>)}
 <button type="button" disabled={steps.length>=12} onClick={()=>{setSteps(rows=>[...rows,{id:nextId,title:'',days:''}]);setNextId(n=>n+1);}}>Add milestone</button>
 {preview?<><p role="status">{preview.feasible?`${preview.slackDays} unallocated calendar days. They need not be filled.`:`The estimates exceed the available span by ${-preview.slackDays} days. Revise the scope, estimates or target if you wish; a delay is not a failure.`}</p><ol>{preview.milestones.map((s,i)=><li key={steps[i].id}>{s.title}: {s.start} → {s.end} ({s.days} days)</li>)}</ol></>:dirty?<p>Enter valid dates, milestone names and whole nonnegative day estimates to preview.</p>:null}
 <button type="button" disabled={!dirty} onClick={()=>{if(window.confirm('Clear this temporary reverse plan?')){setStart('');setTarget('');setSteps([{id:0,title:'',days:''}]);setNextId(1);}}}>Clear worksheet</button>
 <p>Session only; not saved, exported, or sent to AI. Browsers may restore pages; clear sensitive text before leaving.</p>
 </details></section>;
}
