import {useEffect,useRef,useState} from 'react';
import {prepareDailyReviewImport} from './db';
import {MAX_DAILY_REVIEW_PREVIEW_BYTES,MAX_DAILY_REVIEW_PREVIEW_RECORDS} from './daily-review-preview.mjs';
type Prepared=Awaited<ReturnType<typeof prepareDailyReviewImport>>;
export default function DailyReviewImport({date,commit}:{date:string;commit:(prepared:Prepared)=>Promise<number>}){
 const [prepared,setPrepared]=useState<Prepared|null>(null),[reading,setReading]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState('');
 const generation=useRef(0),importing=useRef(false);
 useEffect(()=>()=>{generation.current++;},[]);
 function clear(){if(importing.current)return;generation.current++;setPrepared(null);setReading(false);setStatus('');}
 async function choose(file:File|null){if(importing.current)return;clear();if(!file)return;const token=generation.current;setReading(true);
  try{if(file.size>MAX_DAILY_REVIEW_PREVIEW_BYTES)throw Error('File too large');const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());if(token!==generation.current)return;const preview=await prepareDailyReviewImport(raw);if(token===generation.current)setPrepared(preview);}
  catch{if(token===generation.current)setStatus('Could not preview this file. Check the Daily reviews-only JSON format. No data was changed.');}
  finally{if(token===generation.current)setReading(false);}
 }
 const summary=prepared?.summary,selectedBlocked=!!prepared?.containsDate(date);
 const eligible=!!summary&&summary.unseen>0&&!summary.changed&&!summary.legacyBlocked&&!selectedBlocked;
 async function submit(){if(!prepared||!summary||!eligible||reading||importing.current)return;
  if(!window.confirm('Add '+summary.unseen+' daily reviews locally? Existing saved or legacy reviews will not be replaced. Previous-lesson review closes here; close it in other tabs first if you do not want restored lessons appearing there.'))return;
  importing.current=true;setBusy(true);setStatus('');
  try{const added=await commit(prepared);setPrepared(null);setStatus(added===summary.unseen?added+' daily review(s) saved locally. Existing reviews preserved.':'Check saved reviews to verify the result before retrying.');}
  catch{setPrepared(null);setStatus('Could not complete import. Review existing records and preview the file again.');}
  finally{importing.current=false;setBusy(false);}
 }
 return <section aria-label="Import daily reviews"><h2>Import daily reviews</h2><p>Choose an Infinite Horizon version 1 Daily reviews-only JSON export (up to 512 KiB and {MAX_DAILY_REVIEW_PREVIEW_RECORDS} reviews). Preview shows counts, not personal text. Existing or legacy reviews are never replaced. The currently selected date cannot be in this import, so its editor and drafts remain unchanged. Previous-lesson review closes here before import; restored due lessons may appear in other tabs where it is already enabled. Close retired app versions before importing. No upload.</p>
 <label>Daily reviews-only JSON file<input type="file" accept=".json,application/json" disabled={busy} onChange={e=>{const file=e.currentTarget.files?.[0]??null;e.currentTarget.value='';void choose(file);}}/></label>
 {(prepared||reading||status)&&<button type="button" disabled={busy} onClick={clear}>Clear preview</button>}
 {reading&&<p role="status">Preparing local preview…</p>}
 {summary&&<div role="status"><p>{summary.total} reviews; {summary.identical} identical, {summary.changed} changed, {summary.legacyBlocked} blocked by retained legacy records or migration markers, {summary.unseen} new.</p><p>Records are checked again before saving.</p>{selectedBlocked&&<p>Choose a civil date not present in the file, then preview again. The current editor is not changed.</p>}</div>}
 <button type="button" disabled={!eligible||reading||busy} onClick={()=>void submit()}>{busy?'Importing locally…':'Add new daily reviews'}</button>{status&&<p role="status">{status}</p>}
 </section>;
}
