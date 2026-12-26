export const shelterActions=Object.freeze([
 Object.freeze({id:'essentials',label:'Identify one essential task'}),
 Object.freeze({id:'rest',label:'Make room for rest'}),
 Object.freeze({id:'support',label:'Consider contacting someone I trust'}),
 Object.freeze({id:'practical',label:'Identify an immediate practical need'}),
 Object.freeze({id:'review',label:'Choose what can wait'})
]);
export const shadowPrompts=Object.freeze([
 'What feeling or need might I be avoiding, if any?',
 'What values or needs are in tension?',
 'What protective response or strength can I recognise?',
 'What boundary or constructive response might help?'
]);
export function toggleShelterAction(selected,id){
 if(!Array.isArray(selected)||!shelterActions.some(a=>a.id===id))throw new RangeError('Unknown Shelter action');
 const ids=new Set(selected);if(ids.has(id))ids.delete(id);else ids.add(id);
 return shelterActions.filter(a=>ids.has(a.id)).map(a=>a.id);
}
export function emptyShadowDraft(){return shadowPrompts.map(()=> '');}
