import {useEffect,useState} from 'react';
import {db,type DailyReview} from './db';
import {dueLessons} from './reinforcement.mjs';
export default function LessonReview({date}:{date:string}){
 const [rows,setRows]=useState<DailyReview[]>([]);
 const [status,setStatus]=useState('Loading saved lessons…');
 const [enabled,setEnabled]=useState(false);
 useEffect(()=>{if(!enabled)return;let active=true;db.reviews.toArray().then(records=>{if(active){setRows(dueLessons(records,date));setStatus('')}}).catch(()=>{if(active)setStatus('Saved lessons could not be loaded.')});return()=>{active=false}},[date,enabled]);
 return <section aria-label="Reflection reinforcement"><h2>Remember and apply</h2><button type="button" onClick={()=>{setEnabled(v=>!v);setRows([]);setStatus('Loading saved lessons…')}}>{enabled?'Hide':'Review'} previous lessons</button>{enabled&&<><p>Review cadence: 1, 7 and 28 civil days.</p><p role="status">{status||(!rows.length?'No saved lessons due today.':'')}</p>{rows.map(r=><article key={r.date}><h3>{r.date}</h3><p>{r.lesson}</p></article>)}</>}</section>;
}
