export const groundingPrompts=Object.freeze([
 'What happened? Describe what you directly observed, or leave this blank.',
 'What do I know firsthand, and what remains uncertain or is my interpretation?',
 'What matters now? Are there any practical needs to consider?',
 'What is within my control or influence, and what is not?',
 'What is one small next step, if I choose to take one?'
]);
export function emptyGroundingDraft(){return groundingPrompts.map(()=> '');}
export function hasGroundingDraft(draft){return draft.some(value=>value.length>0);}
export function watchGroundingDraft(target,dirty){
 if(!dirty)return ()=>{};
 const warn=event=>{event.preventDefault();event.returnValue='';};
 target.addEventListener('beforeunload',warn);
 return ()=>target.removeEventListener('beforeunload',warn);
}
