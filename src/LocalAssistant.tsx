import {useEffect,useRef,useState} from 'react';
import {localModelStatus,localSuggestion,localAssistantTasks} from '../founding/local-assistant.mjs';
export default function LocalAssistant(){
 const [availability,setAvailability]=useState('checking');
 const [task,setTask]=useState('plan'),[text,setText]=useState(''),[output,setOutput]=useState(''),[message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 const active=useRef<AbortController|null>(null);
 useEffect(()=>{let mounted=true;localModelStatus().then(s=>{if(mounted)setAvailability(s);});return()=>{mounted=false;active.current?.abort();};},[]);
 const enabled=['available','downloadable','downloading'].includes(availability);
 async function generate(){
  if(!enabled||active.current||!text.trim()||text.length>2000)return;
  const controller=new AbortController();active.current=controller;setBusy(true);setOutput('');setMessage('Starting local model…');
  try{const result=await localSuggestion(task,text,{signal:controller.signal,onProgress:p=>{if(!controller.signal.aborted)setMessage('Model download: '+Math.round(p*100)+'%');}});if(!controller.signal.aborted){setOutput(result);setMessage('Suggestion only. Review before acting.');}}
  catch{setMessage(controller.signal.aborted?'Cancelled.':'Local AI could not respond. Continue without AI or try again.');}
  finally{if(active.current===controller){active.current=null;setBusy(false);}}
 }
 return <section className="local-assistant" aria-labelledby="local-assistant-title">
 <div><h2 id="local-assistant-title">Horizon assistant ∞</h2><p>Optional, on-device AI. Only the text you enter is processed; no calendar or journal records are read automatically. No cloud fallback or automatic changes.</p>
 <p role="status">{availability==='checking'?'Checking browser model…':availability==='available'?'On-device model available.':enabled?'The model may require an initial download and device storage.':'No compatible browser model. All core features remain available.'}</p></div>
 <button type="button" disabled={busy} onClick={()=>{setAvailability('checking');void localModelStatus().then(setAvailability);}}>Check availability</button>
 <form onSubmit={e=>{e.preventDefault();void generate();}}>
 <fieldset disabled={busy}><legend>Choose your focus</legend><label>Task <select value={task} onChange={e=>setTask(e.target.value)}>{localAssistantTasks.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
 <label>Text to share with the local model<textarea value={text} maxLength={2000} required onChange={e=>setText(e.target.value)}/></label>
 <button disabled={!enabled||!text.trim()||busy}>Generate suggestion</button></fieldset>
 <button type="button" disabled={!busy} onClick={()=>active.current?.abort()}>Cancel generation</button></form>
 <p role="status">{message}</p>{output&&<div className="local-ai-result" aria-live="polite">{output}</div>}
 <p>English text supported in this first adapter. AI may be wrong; check suggestions before acting.</p></section>;
}
