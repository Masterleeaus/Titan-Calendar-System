// Provisional signed civil-day coordinate, independent of calendar layout.
const DAY = 86400000;
const REFERENCE = Date.UTC(2026,11,26);
export function civilToOffset(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new RangeError('Expected ISO civil date');
  const ms = Date.parse(date+'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10)!==date) throw new RangeError('Invalid civil date');
  return BigInt((ms-REFERENCE)/DAY);
}
export function offsetToCivil(n) {
  if(typeof n !== 'bigint') throw new TypeError('Expected bigint');
  const ms = REFERENCE + Number(n)*DAY;
  if (!Number.isFinite(ms) || Math.abs(ms)>8640000000000000) throw new RangeError('Outside civil adapter range');
  const iso=new Date(ms).toISOString();
  if(!/^\d{4}-/.test(iso)) throw new RangeError('Outside four-digit civil adapter range');
  return iso.slice(0,10);
}
export function reflect(n) { if(typeof n!=='bigint') throw new TypeError('Expected bigint'); return -n; }
export function phase(n,period) {
  if(typeof n!=='bigint'||typeof period!=='bigint'||period<=0n) throw new RangeError('Expected bigint and positive period');
  return ((n%period)+period)%period;
}
export function paired(n) { return {forward:n,reflection:reflect(n)}; }

export function offsetToNative(n) {
  const w=phase(n,364n);
  return {year:(n-w)/364n+1n,month:Number(w/28n)+1,day:Number(w%28n)+1};
}
export function nativeToOffset({year,month,day}) {
  if(typeof year!=='bigint'||!Number.isInteger(month)||month<1||month>13||!Number.isInteger(day)||day<1||day>28) throw new RangeError('Invalid native date');
  return (year-1n)*364n+BigInt((month-1)*28+day-1);
}
