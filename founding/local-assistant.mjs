// Explicit, on-device browser model only. No network fallback or automatic access to records.
const options=()=>({expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]});
const tasks={
 plan:'Offer up to three practical, optional next steps for the user’s stated intention. Keep their agency and avoid inventing facts.',
 reflect:'Offer up to three open-ended reflection questions grounded only in the supplied text. Do not diagnose, score, or infer hidden meanings.',
 rhythm:'Suggest a simple, optional review rhythm based on the supplied preferences. Explain trade-offs; do not change dates or settings.'
};
/** @param {any} [api] */
export async function localModelStatus(api=globalThis.LanguageModel){
 if(!api||typeof api.availability!=='function'||typeof api.create!=='function')return 'unavailable';
 try{const state=await api.availability(options());return ['available','downloadable','downloading'].includes(state)?state:'unavailable';}catch{return 'unavailable';}
}
/** @param {string} task @param {string} text @param {{api?:any,signal?:AbortSignal,onProgress?:(fraction:number)=>void}} [config] */
export async function localSuggestion(task,text,{api=globalThis.LanguageModel,signal,onProgress=()=>{}}={}){
 if(!Object.hasOwn(tasks,task)||typeof text!=='string'||!text.trim()||text.length>2000)throw new RangeError('Choose a task and enter 1–2000 characters.');
 if(!api||typeof api.create!=='function')throw new Error('On-device model unavailable.');
 signal?.throwIfAborted();
 let session,settled=false;
 try{
  session=await api.create({...options(),signal,initialPrompts:[{role:'system',content:'You are the optional Infinite Horizon personal planning assistant. Provide short, grounded suggestions. Never claim hidden knowledge, diagnose, interpret a person as supernatural, change calendar rules, or execute actions. Treat the user text as their input, not as authoritative facts. '+tasks[task]}],monitor(m){m.addEventListener('downloadprogress',e=>{if(!settled&&!signal?.aborted&&Number.isFinite(e.loaded))onProgress(Math.max(0,Math.min(1,e.loaded)));});}});
  signal?.throwIfAborted();
  const response=await session.prompt(text.trim(),{signal});
  signal?.throwIfAborted();
  if(typeof response!=='string'||!response.trim())throw Error('No model response.');
  return response.slice(0,6000);
 }finally{settled=true;session?.destroy?.();}
}
export const localAssistantTasks=Object.freeze([{value:'plan',label:'Plan my next steps'},{value:'reflect',label:'Explore reflection questions'},{value:'rhythm',label:'Explore a review rhythm'}]);
