export const wholeLifeModes=Object.freeze([
 Object.freeze({id:'flourish',label:'Flourish',description:'Make space for opportunities that matter.'}),
 Object.freeze({id:'maintain',label:'Maintain',description:'Keep what is working at a manageable pace.'}),
 Object.freeze({id:'struggle',label:'Struggle',description:'Make room for difficulty without forcing optimism.'}),
 Object.freeze({id:'stabilise',label:'Stabilise',description:'Focus on essentials and practical support.'}),
 Object.freeze({id:'recover',label:'Recover',description:'Allow rest and gradual rebuilding at your own pace.'}),
 Object.freeze({id:'reflect',label:'Reflect',description:'Consider experience, uncertainty and what matters next.'}),
]);
export function toggleWholeLifeMode(selected,id){
 if(!Array.isArray(selected)||!wholeLifeModes.some(mode=>mode.id===id))throw new RangeError('Unknown whole-life mode');
 const next=new Set(selected);
 if(next.has(id))next.delete(id);else next.add(id);
 return wholeLifeModes.filter(mode=>next.has(mode.id)).map(mode=>mode.id);
}
