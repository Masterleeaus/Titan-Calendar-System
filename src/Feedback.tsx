import {useState} from 'react';
import {feedbackCategories,feedbackDraft,feedbackUrl} from './feedback.mjs';
export default function Feedback(){
 const [category,setCategory]=useState(feedbackCategories[0]);
 const [title,setTitle]=useState('');
 const [need,setNeed]=useState('');
 const [detail,setDetail]=useState('');
 const [preview,setPreview]=useState<ReturnType<typeof feedbackDraft>|null>(null);
 const [error,setError]=useState('');
 function changed(){setPreview(null);setError('');}
 return <details><summary>Suggest a feature or report a problem</summary>
 <section aria-labelledby="feedback-heading"><h2 id="feedback-heading">Help shape Infinite Horizon</h2>
 <p>Prepare an optional suggestion using only the text you enter here. Do not include private, medical, account or confidential information. This draft stays in this open page until you choose to share it.</p>
 <form onSubmit={e=>{e.preventDefault();try{setPreview(feedbackDraft({category,title,need,detail}));setError('');}catch{setPreview(null);setError('Choose a category and enter valid text within the field limits.');}}}>
 <label>Category <select value={category} onChange={e=>{setCategory(e.target.value);changed();}}>{feedbackCategories.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Your idea <input value={title} required maxLength={100} onChange={e=>{setTitle(e.target.value);changed();}}/></label>
 <label>What would this help you do? <textarea value={need} required maxLength={800} onChange={e=>{setNeed(e.target.value);changed();}}/></label>
 <label>How could it work? (optional) <textarea value={detail} maxLength={1200} onChange={e=>{setDetail(e.target.value);changed();}}/></label>
 <button type="submit">Review draft</button>
 </form>
 {error&&<p role="alert">{error}</p>}
 {preview&&<section aria-labelledby="feedback-preview-heading"><h3 id="feedback-preview-heading">Review your suggestion</h3>
 <p role="status">Draft prepared locally. No suggestion has been sent.</p>
 <label>Draft text (select and copy if you prefer to keep it) <textarea readOnly rows={10} value={preview.title+'\n\n'+preview.body}/></label>
 <p>Opening the public GitHub issue draft sends the text above to GitHub. A GitHub account is required to post it there. You can review or cancel there; no issue is created automatically. Without an account you can copy the draft for your own use; there is no separate submission service yet.</p>
 <button type="button" onClick={()=>window.open(feedbackUrl(preview),'_blank','noopener,noreferrer')}>Open public GitHub draft</button>{' '}
 <button type="button" onClick={()=>setPreview(null)}>Back to edit</button>
 </section>}
 </section></details>;
}
