import {useRef,useState} from 'react';
import {db} from './db';
import {exportSavedRecords} from './portable-export.mjs';
const groups=[['appointments','Saved appointments'],['goals','Goals, milestones and personal journeys'],['dailyReviews','Daily reviews and private reflections'],['decisionJournal','Decision journal, outcomes and lessons (including sensitive entries)'],['readingQueue','Saved reading links']] as const;
export default function PortableExport(){
 const [selected,setSelected]=useState<string[]>([]),[ack,setAck]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState('');const lock=useRef(false);
 function toggle(group:string,checked:boolean){setSelected(old=>checked?[...old,group]:old.filter(x=>x!==group));setAck(false);setStatus('');}
 async function download(){
  if(lock.current||!ack||!selected.length)return;
  lock.current=true;setBusy(true);setStatus('');
  try{
   const data=await exportSavedRecords(db,selected);
   const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
   const link=document.createElement('a');
   try{
    link.href=url;link.download='infinite-horizon-saved-records.json';document.body.append(link);link.click();
    setSelected([]);setAck(false);setStatus('Download requested. Check your browser downloads; no data was uploaded or removed.');
   }finally{link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60_000);}
  }catch{setStatus('Could not prepare the selected records. Existing data remains unchanged.');}
  finally{setBusy(false);lock.current=false;}
 }
 return <section aria-label="Export saved records"><h2>Export saved records</h2>
 <p>Choose the saved record groups to download as a readable, unencrypted JSON file. Nothing is selected by default. Exports may include private information and sensitive journal entries; store your file somewhere private. Save any current edits first. Retained legacy-only copies, unsaved drafts and migration markers are not included. This is a data export, not a complete restorable backup; only appointment-only and daily-review-only imports are available; other record groups cannot be restored automatically.</p>
 <fieldset disabled={busy}><legend>Choose records</legend>
 {groups.map(([id,label])=><label key={id}><input type="checkbox" checked={selected.includes(id)} onChange={e=>toggle(id,e.target.checked)}/>{label}</label>)}
 <label><input type="checkbox" checked={ack} onChange={e=>setAck(e.target.checked)}/>I understand this file is unencrypted and may contain private information.</label>
 <button type="button" disabled={!selected.length||!ack} onClick={()=>void download()}>{busy?'Preparing export…':'Download selected records'}</button></fieldset>
 <p role="status">{status}</p></section>;
}
