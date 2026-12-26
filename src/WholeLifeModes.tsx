import {useState} from 'react';
import {wholeLifeModes,toggleWholeLifeMode} from './whole-life-modes.mjs';
type Props={lowDemand:boolean;onLowDemandChange:(value:boolean)=>void};
export default function WholeLifeModes({lowDemand,onLowDemandChange}:Props){
 const [selected,setSelected]=useState<string[]>([]);
 return <section className="whole-life-panel" aria-label="Whole-life preferences">
  <h2>Whole-life preferences</h2>
  <p>Different parts of life can call for different approaches. Choose any, several or none. These are your choices, not assessments. They reset when this page reloads.</p>
  <details><summary>Optional modes for this session</summary><fieldset><legend>Choose your approach</legend>
   {wholeLifeModes.map(mode=><p key={mode.id}><label><input type="checkbox" checked={selected.includes(mode.id)} onChange={()=>setSelected(previous=>toggleWholeLifeMode(previous,mode.id))}/> {mode.label} — {mode.description}</label></p>)}
   <button type="button" disabled={selected.length===0} onClick={()=>setSelected([])}>Clear selected modes</button>
  </fieldset></details>
  <label><input type="checkbox" checked={lowDemand} onChange={event=>onLowDemandChange(event.currentTarget.checked)}/> Low-demand view</label>
  <p>Choose a simpler view separately. This hides the media, goal and previous lesson panels without changing their drafts or records. Turn it off to restore them. Calendar, appointments and AI cancellation remain available.</p>
 </section>;
}
