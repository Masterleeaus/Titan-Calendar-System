import {useState} from 'react';
import {exportCivilIcs} from './ics-export.mjs';
import type {LocalEvent} from './db';
export default function CivilCalendarExport({events,disabled}:{events:LocalEvent[];disabled:boolean}){
 const [status,setStatus]=useState(''),[error,setError]=useState('');
 function download(){
  setError('');setStatus('');
  try{
   const calendar=exportCivilIcs(events);
   const url=URL.createObjectURL(new Blob([calendar],{type:'text/calendar;charset=utf-8'}));
   const link=document.createElement('a');
   try{
    link.href=url;link.download='infinite-horizon-events.ics';document.body.appendChild(link);link.click();
    setStatus('Calendar download requested.');
   }finally{link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60_000);}
  }catch(e){setError(e instanceof Error?e.message:'Could not prepare the calendar download.');}
 }
 return <section><h2>Export civil appointments</h2><p>Download the {events.length} saved appointments loaded in this app as an iCalendar (.ics) file, including their titles and civil dates or UTC times. Private reviews, goals and journals are not included. The app does not upload the file; your browser controls where it is saved. Save any appointment edits first.</p><button type="button" disabled={disabled||events.length===0} onClick={download}>Download appointments (.ics)</button>{status&&<p role="status">{status}</p>}{error&&<p role="alert">{error}</p>}</section>;
}
