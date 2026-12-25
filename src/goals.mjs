export function validateGoal(g){
 if(!g||typeof g.id!=='string'||!g.id||typeof g.title!=='string'||!g.title.trim()||!['active','completed','paused'].includes(g.status)||!(g.parentId===null||typeof g.parentId==='string'))throw new RangeError('Invalid goal');
 const next={id:g.id,title:g.title.trim(),status:g.status,parentId:g.parentId};
 if(!Object.hasOwn(g,'journeyId'))return next;
 if(g.journeyId!==null&&(typeof g.journeyId!=='string'||!g.journeyId.trim()||g.parentId!==null))throw new RangeError('Journey belongs to root goal');
 return {...next,journeyId:g.journeyId};
}
export function validateStoredGoal(g){
 const valid=validateGoal(g);
 if(Object.keys(g).length!==Object.keys(valid).length||Object.keys(valid).some(k=>!Object.hasOwn(g,k)||g[k]!==valid[k]))throw new RangeError('Unsupported stored goal');
 return valid;
}
export function effectiveJourney(goals,id){
 const all=validateGoals(goals),byId=new Map(all.map(g=>[g.id,g]));let g=byId.get(id);
 if(!g)throw new RangeError('Unknown goal');
 while(g.parentId!==null)g=byId.get(g.parentId);
 return g.journeyId??null;
}
export function goalSnapshot(goals){return JSON.stringify(validateGoals(goals.map(validateStoredGoal)).sort((a,b)=>a.id.localeCompare(b.id)));}
export function validateGoals(records){if(!Array.isArray(records))throw new RangeError('Invalid goals');const goals=records.map(validateGoal),map=new Map(goals.map(g=>[g.id,g]));if(map.size!==goals.length)throw new RangeError('Duplicate goal');for(const g of goals){const seen=new Set([g.id]);let p=g.parentId;while(p!==null){if(seen.has(p)||!map.has(p))throw new RangeError('Invalid hierarchy');seen.add(p);p=map.get(p).parentId;}}return goals;}
export function progress(goals,id){const children=validateGoals(goals).filter(g=>g.parentId===id);return {total:children.length,completed:children.filter(g=>g.status==='completed').length};}

/** Current saved status only; never infer a milestone's completion from its parent. */
export function journeyProgress(records){
 const goals=validateGoals(records.map(validateStoredGoal)),byId=new Map(goals.map(g=>[g.id,g])),result=new Map();
 const zero=()=>({total:0,active:0,paused:0,completed:0});
 for(const g of goals){
  let root=g;while(root.parentId!==null)root=byId.get(root.parentId);
  if(!root.journeyId)continue;
  if(!result.has(root.journeyId))result.set(root.journeyId,{roots:zero(),milestones:zero()});
  const count=result.get(root.journeyId)[g.parentId===null?'roots':'milestones'];
  count.total++;count[g.status]++;
 }
 return result;
}

// Saved descendant statuses only; they do not verify real-world outcomes.
export function descendantProgress(records){
 const goals=validateGoals(records),byId=new Map(goals.map(g=>[g.id,g]));
 const result=new Map(goals.map(g=>[g.id,{total:0,active:0,paused:0,completed:0}]));
 for(const goal of goals){let parent=goal.parentId;while(parent!==null){const count=result.get(parent);count.total++;count[goal.status]++;parent=byId.get(parent).parentId;}}
 return result;
}
