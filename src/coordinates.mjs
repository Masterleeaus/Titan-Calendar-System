// Reference is a coordinate, not a beginning of time.
const DAY = 86400000;
const REFERENCE = Date.UTC(2026, 11, 25);
export function toOffset(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new RangeError('Expected YYYY-MM-DD');
  const ms = Date.parse(iso + 'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10) !== iso) throw new RangeError('Invalid civil date');
  return (ms - REFERENCE) / DAY;
}
export function fromOffset(n) {
  if (!Number.isSafeInteger(n)) throw new RangeError('Expected integer day');
  const d = new Date(REFERENCE + n * DAY);
  if (!Number.isFinite(d.getTime()) || d.getUTCFullYear() < 0 || d.getUTCFullYear() > 9999) throw new RangeError('Adapter range exceeded');
  return d.toISOString().slice(0,10);
}
// Experimental mirror; not a ratified reflection cadence.
export function mirror(n) { if (!Number.isSafeInteger(n)) throw new RangeError('Expected integer day'); return n === 0 ? 0 : -n; }
