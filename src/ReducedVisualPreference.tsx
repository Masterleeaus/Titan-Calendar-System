import './reduced-visual.css';
type Props={reduced:boolean;onReducedChange:(value:boolean)=>void};
export default function ReducedVisualPreference({reduced,onReducedChange}:Props){
 return <section className="whole-life-panel" aria-label="Visual preferences"><h2>Visual preferences</h2><label><input type="checkbox" checked={reduced} onChange={event=>onReducedChange(event.currentTarget.checked)} aria-describedby="reduced-visual-note"/> Lower visual intensity</label><p id="reduced-visual-note">Choose quieter, neutral colours and reduced decorative motion for this session. This is a separate display preference, not a mood or assessment. Turn it off to restore the original appearance; nothing is hidden or changed in your records.</p></section>;
}
