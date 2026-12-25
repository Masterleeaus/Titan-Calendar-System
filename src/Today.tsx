import {useState} from 'react';
import {emptyReview,loadReview,saveReview} from './daily-review.mjs';
type Props={date:string;events:{id:string;title:string;start:string}[]};
export default function Today({date,events}:Props){
 const [state,setState]=useState(()=>{try{return {review:loadReview(localStorage,date),error:''}}catch{return {review:emptyReview(date),error:'Review could not be loaded. Editing disabled to protect data.'}}});
 const [draft,setDraft]=useState('');
 const [saved,setSaved]=useState(false);
 const r=state.review;
 function update(next:typeof r){if(state.error)return;setSaved(false);setState({review:next,error:''});}
 return <section aria-label="Daily cockpit"><h2>Daily plan and reflection</h2><p>{date}</p>
 <h3>Scheduled commitments</h3><ul>{events.filter(e=>e.start.slice(0,10)===date).map(e=><li key={e.id}>{e.title}</li>)}</ul>
 {state.error&&<p role="alert">{state.error}</p>}
 <fieldset disabled={!!state.error}><label>Intention<textarea value={r.intention} onChange={e=>update({...r,intention:e.target.value})}/></label>
 <h3>Personal commitments</h3>{r.commitments.map((c:{text:string;done:boolean},i:number)=><div key={i}><label><input type="checkbox" checked={c.done} onChange={e=>update({...r,commitments:r.commitments.map((x:{text:string;done:boolean},j:number)=>j===i?{...x,done:e.target.checked}:x)})}/>{c.text}</label><button type="button" onClick={()=>update({...r,commitments:r.commitments.filter((_:unknown,j:number)=>i!==j)})}>Remove</button></div>)}
 <label>New commitment<input value={draft} onChange={e=>setDraft(e.target.value)}/></label><button disabled={!draft.trim()||r.commitments.length>=3} onClick={()=>{update({...r,commitments:[...r.commitments,{text:draft.trim(),done:false}]});setDraft('')}}>Add commitment</button>
 {(['outcome','lesson','tomorrow'] as const).map(k=><label key={k}>{k}<textarea value={r[k]} onChange={e=>update({...r,[k]:e.target.value})}/></label>)}
 <button onClick={()=>{try{saveReview(localStorage,r);setSaved(true)}catch{setState(s=>({...s,error:'Could not save review.'}))}}}>Save daily review</button><span role="status">{saved?'Saved locally':''}</span></fieldset></section>;
}
