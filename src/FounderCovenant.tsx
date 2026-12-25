import {founderCovenant} from './founder-covenant.mjs';
export default function FounderCovenant(){
 return <details><summary>About · Founder’s Covenant</summary>
 <section aria-labelledby="founder-covenant-heading"><h2 id="founder-covenant-heading">Founder’s personal covenant</h2>
 <p>Version {founderCovenant.version} · {founderCovenant.attribution}</p>
 <p>This is the founder's personal declaration, not a statement of fact, a required belief, or an agreement by users. You do not need to accept it to use Infinite Horizon.</p>
 <blockquote>{founderCovenant.paragraphs.map(p=><p key={p}>{p}</p>)}</blockquote>
 <h3>Shared product principles</h3><p>Truth-seeking, human dignity, hope, individual sovereignty, collective participation, accessibility and financial and operational sustainability guide product decisions. Purpose comes before profit maximisation. Evidence and constructive disagreement can change implementations; personal beliefs remain optional.</p>
 <p>For corrections or suggestions, see the <a href="https://github.com/Masterleeaus/Titan-Calendar-System/issues/89">public covenant and principles discussion</a>. Opening the link is optional; do not post private reflections or personal records there.</p>
 </section></details>;
}
