export const PORTABLE_GROUPS=Object.freeze({appointments:Object.freeze(['events']),goals:Object.freeze(['goals','journeys']),dailyReviews:Object.freeze(['reviews']),decisionJournal:Object.freeze(['decisions','outcomes','lessons']),readingQueue:Object.freeze(['metadata'])});
const queueKey='individual-media-reading-queue-v1';
export function assertJson(value,seen=new Set()){
 if(value===null||typeof value==='string'||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value)&&!Object.is(value,-0))return;
 if(!value||typeof value!=='object'||seen.has(value))throw new Error('Unsupported stored value');
 seen.add(value);
 if(Array.isArray(value)){
  if(Object.keys(value).length!==value.length||Object.keys(value).some((key,i)=>key!==String(i)))throw new Error('Unsupported stored array');
  for(const item of value)assertJson(item,seen);
 }else{
  const proto=Object.getPrototypeOf(value);
  if(proto!==Object.prototype&&proto!==null)throw new Error('Unsupported stored object');
  for(const valuePart of Object.values(value))assertJson(valuePart,seen);
 }
 seen.delete(value);
}
export async function exportSavedRecords(db,selection,now=new Date()){
 if(!Array.isArray(selection)||!selection.length||new Set(selection).size!==selection.length||selection.some(group=>typeof group!=='string'||!Object.hasOwn(PORTABLE_GROUPS,group)))throw new RangeError('Choose supported record groups');
 const exportedAt=now.toISOString();
 const selectedGroups=Object.keys(PORTABLE_GROUPS).filter(group=>selection.includes(group));
 const tableNames=selectedGroups.flatMap(group=>PORTABLE_GROUPS[group]);
 const tables=tableNames.map(name=>db.table(name));
 const snapshot=await db.transaction('r',tables,async()=>{
  const records={};
  for(const table of tables){
   if(table.name==='metadata'){
    const record=await table.get(queueKey);
    if(record!==undefined){
     if(record.key!==queueKey||typeof record.value!=='string'||Object.keys(record).some(k=>k!=='key'&&k!=='value'))throw new Error('Unsupported reading queue');
     const queue=JSON.parse(record.value);
     if(!Array.isArray(queue))throw new Error('Unsupported reading queue');
     records.readingQueue=queue;
    }else records.readingQueue=[];
   }else records[table.name]=await table.toArray();
  }
  assertJson(records);
  return {format:'infinite-horizon-saved-records',version:1,exportedAt,selectedGroups,records};
 });
 return JSON.stringify(snapshot,null,2)+'\n';
}
