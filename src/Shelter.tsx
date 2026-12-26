import {useEffect,useState} from 'react';
import {shelterActions,toggleShelterAction,shadowPrompts,emptyShadowDraft,recoveryBudget} from './shelter.mjs';
import {watchGroundingDraft} from './grounding-worksheet.mjs';
export default function Shelter(){
 const [selected,setSelected]=useState<string[]>([]);
 const [step,setStep]=useState('');
 const [shadow,setShadow]=useState<string[]>(emptyShadowDraft);
 const [available,setAvailable]=useState('');
 const [rest,setRest]=useState('');
 const [duration,setDuration]=useState('');
 const validMinutes=(value:string,min:number)=>value!==''&&Number.isSafeInteger(Number(value))&&Number(value)>=min&&Number(value)<=1440;
 const budget=validMinutes(available,0)&&validMinutes(rest,0)&&(duration===''||validMinutes(duration,1))?recoveryBudget(Number(available),Number(rest),duration===''?[]:[Number(duration)]):null;
 const dirty=available!==''||rest!==''||duration!==''||step.length>0||shadow.some(value=>value.length>0);
 useEffect(()=>watchGroundingDraft(window,dirty),[dirty]);
 return <section className="whole-life-panel" aria-label="Shelter and recovery">
 <h2>Shelter</h2><details><summary>Optional practical support and recovery plan</summary>
 <p>Choose only what is useful right now. Rest or taking no action is a valid choice. Nothing here changes appointments or commitments.</p>
 <fieldset><legend>What might help?</legend>{shelterActions.map(action=><p key={action.id}><label><input type="checkbox" checked={selected.includes(action.id)} onChange={()=>setSelected(previous=>toggleShelterAction(previous,action.id))}/> {action.label}</label></p>)}</fieldset>
 <label>One optional next step<textarea rows={2} maxLength={2000} autoComplete="off" value={step} onChange={e=>setStep(e.currentTarget.value)}/></label>
 <details><summary>Optional time and rest check</summary>
 <p>Estimate time you actually have after existing obligations. Leave blank if you prefer not to plan. This is a time estimate, not a measure of health or personal worth.</p>
 <label>Available minutes<input type="number" min={0} max={1440} step={1} value={available} onChange={e=>setAvailable(e.currentTarget.value)}/></label>
 <label>Minutes reserved for rest or buffers<input type="number" min={0} max={1440} step={1} value={rest} onChange={e=>setRest(e.currentTarget.value)}/></label>
 <label>Estimated minutes for the optional next step<input type="number" min={1} max={1440} step={1} value={duration} onChange={e=>setDuration(e.currentTarget.value)}/></label>
 {budget&&<p role="status">{budget.excess>0?`The estimates exceed your available time by ${budget.excess} minutes. You can revise, postpone or leave things as they are.`:`${budget.unallocated} minutes remain unallocated. You do not need to fill them.`}</p>}
 {!budget&&(available!==''||rest!==''||duration!=='')&&<p>Enter whole minutes for available time and rest, and optionally for the next step.</p>}
 <button type="button" onClick={()=>{setAvailable('');setRest('');setDuration('');}}>Clear time estimates</button>
 </details>
 <button type="button" disabled={!selected.length&&!step&&!available&&!rest&&!duration} onClick={()=>{if(window.confirm('Clear this temporary recovery plan?')){setSelected([]);setStep('');setAvailable('');setRest('');setDuration('');}}}>Clear recovery plan</button>
 <p>Session only: text is not saved, exported, sent to AI or added to your calendar. Browsers may restore open pages; clear sensitive text before leaving. This is not clinical care or emergency monitoring.</p>
 </details><details><summary>Optional shadow reflection</summary>
 <p>Shadow is a metaphor for aspects of ourselves we may overlook, not a diagnosis. Skip any prompt, stop whenever you wish, and avoid revisiting distressing experiences if it is not helpful.</p>
 <fieldset><legend>Explore needs and constructive responses</legend>{shadowPrompts.map((prompt,index)=><label key={prompt}>{prompt}<textarea rows={2} maxLength={2000} autoComplete="off" value={shadow[index]} onChange={e=>{const value=e.currentTarget.value;setShadow(previous=>previous.map((v,i)=>i===index?value:v));}}/></label>)}</fieldset>
 <p>Private temporary text only; no automatic resurfacing, scoring, storage or AI processing. Browsers may restore open pages; clear sensitive text before leaving.</p>
 <button type="button" disabled={!shadow.some(Boolean)} onClick={()=>{if(window.confirm('Clear all temporary shadow reflection text?'))setShadow(emptyShadowDraft());}}>Clear shadow reflection</button>
 </details></section>;
}
