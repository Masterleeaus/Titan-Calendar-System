import {useEffect,useRef,useState} from 'react';
import {db} from './db';
import {storedReadingQueue,addReadingLink,removeReadingLink,decodeReadingQueueRecord} from './media-queue.mjs';
import {filterReadingQueue,readingFacets} from './media-filter.mjs';
import MediaEvidence from './MediaEvidence';
type Link={title:string;topic:string;url:string;source:string};
const key='individual-media-reading-queue-v1';
async function readQueue():Promise<Link[]>{
 const record=await db.metadata.get(key);
 return decodeReadingQueueRecord(record);
}
async function changeQueue(change:(items:Link[])=>Link[]):Promise<Link[]>{
 return db.transaction('rw',db.metadata,async()=>{
  const next=storedReadingQueue(change(await readQueue()));
  await db.metadata.put({key,value:JSON.stringify(next)});
  return next;
 });
}
export default function IndividualMedia(){
 const [links,setLinks]=useState<Link[]>([]);
 const [title,setTitle]=useState('');
 const [query,setQuery]=useState('');
 const [filterTopic,setFilterTopic]=useState('');
 const [filterSource,setFilterSource]=useState('');
 const [url,setUrl]=useState('');
 const [topic,setTopic]=useState('');
 const [ready,setReady]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const saving=useRef(false);
 useEffect(()=>{let active=true;readQueue().then(items=>{if(active){setLinks(items);setReady(true)}}).catch(()=>{if(active)setError('Reading queue could not be opened. Existing data has not been overwritten.')});return()=>{active=false}},[]);
 async function apply(change:(items:Link[])=>Link[]):Promise<boolean>{
  if(!ready||saving.current)return false;
  saving.current=true;setBusy(true);setError('');
  try{setLinks(await changeQueue(change));return true}catch{setError('Could not save the link. Check the URL, duplicate entries or local storage; reload if changed in another tab.');return false}finally{saving.current=false;setBusy(false)}
 }
 const facets=readingFacets(links);
 const visible:Link[]=filterReadingQueue(links,{query,topic:filterTopic,source:filterSource});
 return <section aria-label="Individual Media"><h2>Individual Media</h2>
 <p>Your reading queue · saved on this device. Sources are selected by you, not independently verified. Nothing is fetched until you open a link.</p>
 {!ready&&!error&&<p role="status">Opening reading queue…</p>}
 {error&&<p role="alert">{error}</p>}
 {ready&&links.length===0&&<p>No saved links yet. Add an article, creator or primary source you want to revisit.</p>}
 {ready&&links.length>0&&<fieldset><legend>Find saved media</legend><label>Search<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><label>Topic<select value={filterTopic} onChange={e=>setFilterTopic(e.target.value)}><option value="">All topics</option>{[...new Set([filterTopic,...facets.topics])].filter(Boolean).map(t=><option key={t}>{t}</option>)}</select></label><label>Source<select value={filterSource} onChange={e=>setFilterSource(e.target.value)}><option value="">All sources</option>{[...new Set([filterSource,...facets.sources])].filter(Boolean).map(s=><option key={s}>{s}</option>)}</select></label><button type="button" onClick={()=>{setQuery('');setFilterTopic('');setFilterSource('')}}>Clear filters</button><p role="status">{visible.length} of {links.length} saved links</p></fieldset>}
 <ul>{visible.map(link=><li key={link.url}><a href={link.url} target="_blank" rel="noopener noreferrer">{link.title}</a> · {link.source}{link.topic&&' · '+link.topic} <button type="button" disabled={busy} onClick={()=>void apply(items=>removeReadingLink(items,link))}>Remove</button></li>)}</ul>
 <form onSubmit={async e=>{e.preventDefault();if(await apply(items=>addReadingLink(items,{title,url,topic}))){setTitle('');setUrl('');setTopic('')}}}>
 <fieldset disabled={!ready||busy}><legend>Add a source or article</legend>
 <label>Title<input required maxLength={200} value={title} onChange={e=>setTitle(e.target.value)}/></label>
 <label>Link<input type="url" required maxLength={2048} value={url} onChange={e=>setUrl(e.target.value)}/></label>
 <label>Topic (optional)<input maxLength={80} value={topic} onChange={e=>setTopic(e.target.value)}/></label>
 <button type="submit">Save link</button></fieldset></form>
 <MediaEvidence links={links}/><p>Automatic feeds and independent evidence verification are not active in this edition.</p></section>
}
