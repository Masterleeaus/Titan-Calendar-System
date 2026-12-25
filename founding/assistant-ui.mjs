import {localModelStatus,localSuggestion,localAssistantTasks} from './local-assistant.mjs';
const get=id=>document.getElementById(id),form=get('local-ai-form');
if(form){
 const run=get('local-ai-run'),stop=get('local-ai-stop'),state=get('local-ai-status'),out=get('local-ai-output'),input=get('local-ai-text'),task=get('local-ai-task');
 let controller=null,available=false;
 async function check(){const s=await localModelStatus();available=s!=='unavailable';run.disabled=!available||!!controller;state.textContent=s==='available'?'On-device model available.':available?'Model download may be needed; starting AI may use device storage and data.':'No compatible browser model on this device. All calendar and planner features still work.';}
 for(const item of localAssistantTasks){const o=document.createElement('option');o.value=item.value;o.textContent=item.label;task.append(o);}
 get('local-ai-check').addEventListener('click',()=>{if(!controller)void check();});
 stop.addEventListener('click',()=>controller?.abort());
 form.addEventListener('submit',async e=>{e.preventDefault();if(!available||controller)return;const text=input.value.trim();if(!text||text.length>2000){state.textContent='Enter 1–2000 characters.';return;}controller=new AbortController();run.disabled=true;stop.disabled=false;out.textContent='';state.textContent='Starting local model…';try{out.textContent=await localSuggestion(task.value,text,{signal:controller.signal,onProgress:p=>{state.textContent='Model download: '+Math.round(p*100)+'%';}});state.textContent='Suggestion only. Review before acting.';}catch(e){state.textContent=controller.signal.aborted?'Cancelled.':'Local AI could not respond. Try again or use the planner without AI.';}finally{controller=null;run.disabled=!available;stop.disabled=true;}});
 void check();
}
