import {useEffect,useState} from 'react';
import {groundingPrompts,emptyGroundingDraft,hasGroundingDraft,watchGroundingDraft} from './grounding-worksheet.mjs';
export default function GroundingWorksheet(){
 const [draft,setDraft]=useState(emptyGroundingDraft);
 const dirty=hasGroundingDraft(draft);
 useEffect(()=>watchGroundingDraft(window,dirty),[dirty]);
 return <section className="whole-life-panel" aria-label="Optional grounding worksheet"><details><summary>Grounding worksheet (optional)</summary>
 <p>Use this space when it feels helpful. Skip any question, or close it and return later. This is a temporary worksheet, not advice or a requirement.</p>
 <p>Text stays in this open page only. It is not saved, shared, analysed by AI, added to your journal, or used to change your calendar. Reloading or leaving may discard it, but your browser may also restore the page. Clear the worksheet before leaving if you do not want the text visible on return. Your browser may show an exit warning.</p>
 <fieldset><legend>A practical check-in</legend>{groundingPrompts.map((prompt,index)=><label key={prompt}><span>{prompt}</span><textarea value={draft[index]} rows={3} maxLength={2000} autoComplete="off" onChange={event=>{const value=event.target.value;setDraft(values=>values.map((text,i)=>i===index?value:text));}}/></label>)}</fieldset>
 <button type="button" disabled={!dirty} onClick={()=>{if(window.confirm('Clear all temporary worksheet text?'))setDraft(emptyGroundingDraft());}}>Clear worksheet</button>
 </details></section>;
}
