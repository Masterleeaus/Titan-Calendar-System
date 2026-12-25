// Reference coordinate, not an absolute epoch.
const DAY = 86400000;
const REF = Date.UTC(2026,11,25);
export function civilOffset(iso) {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new RangeError('Expected YYYY-MM-DD');
 const t=Date.parse(iso+'T00:00:00Z');
 if (!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==iso) throw new RangeError('Invalid civil date');
 return (t-REF)/DAY;
}
export function pairedOffsets(n) {
 if (!Number.isSafeInteger(n)) throw new RangeError('Invalid offset');
 return {forward:n,reflection:n===0?0:-n};
}
export function civilDate(n) {
 if (!Number.isSafeInteger(n)) throw new RangeError('Invalid offset');
 const s=new Date(REF+n*DAY).toISOString();
 if (!/^\d{4}-/.test(s)) throw new RangeError('Outside supported civil adapter range');
 return s.slice(0,10);
}
export const nativeObservances=Object.freeze([]);
