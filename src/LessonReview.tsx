import {useEffect,useState} from 'react';
import {liveQuery} from 'dexie';
import {db,type DailyReview} from './db';
import {dueLessons} from './reinforcement.mjs';
export default function LessonReview({date}:{date:string}){
 const [rows,setRows]=useState<DailyReview[]>([]);
 const [status,setStatus]=useState('Loading saved lessons…');
 const [enabled,setEnabled]=useState(false);
 useEffect(()=>{if(!enabled)return;let active=true;const subscription=liveQuery(()=>db.reviews.toArray()).subscribe({next(records){if(!active)return;try{setRows(dueLessons(records,date));setStatus('')}catch{setRows([]);setStatus('Saved lessons could not be interpreted.')}},error(){if(active){setRows([]);setStatus('Saved lessons could not be loaded.')}}});return()=>{active=false;subscription.unsubscribe()}},[date,enabled]);
 return <section aria-label="Reflection reinforcement"><h2>Remember and apply</h2><button type="button" onClick={()=>{setEnabled(v=>!v);setRows([]);setStatus('Loading saved lessons…')}}>{enabled?'Hide':'Review'} previous lessons</button>{enabled&&<><p>Review cadence: 1, 7 and 28 civil days.</p><p role="status">{status||(!rows.length?'No saved lessons due today.':'')}</p>{rows.map(r=><article key={r.date}><h3>{r.date}</h3><p>{r.lesson}</p></article>)}</>}</section>;
}
