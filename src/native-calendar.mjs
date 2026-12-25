import {toOffset,fromOffset,mirror} from './coordinates.mjs';
import {fromNativeOffset as canonicalDate,toNativeOffset as canonicalOffset} from './native-chronology.mjs';
export const DAYS_PER_YEAR=364, DAYS_PER_MONTH=28;
const min=toOffset('0000-01-01'),max=toOffset('9999-12-31');
function check(n){if(!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError('Unsupported day offset');return n;}
export function fromNativeOffset(n){
 check(n); const d=canonicalDate(BigInt(n)); const y=Number(d.year);
 return {...d,year:y<=0?y-1:y,weekday:((n%7)+7)%7+1};
}
export function toNativeOffset({year,month,day}){
 if(!Number.isSafeInteger(year)||year===0||!Number.isInteger(month)||month<1||month>13||!Number.isInteger(day)||day<1||day>28)throw new RangeError('Invalid Titan date');
 return check(Number(canonicalOffset({year:BigInt(year<0?year+1:year),month,day})));
}
export const fromGregorian=iso=>fromNativeOffset(toOffset(iso));
export const toGregorian=date=>fromOffset(toNativeOffset(date));
export const reflect=date=>fromNativeOffset(mirror(toNativeOffset(date)));
export function formatNative(date){toNativeOffset(date);return [String(date.day).padStart(2,'0'),String(date.month).padStart(2,'0'),(date.year<0?'-':'')+String(Math.abs(date.year)).padStart(2,'0')].join('.');}
export function parseNative(value){const m=/^(\d{2})\.(\d{2})\.(-?\d{2,})$/.exec(value);if(!m)throw new RangeError('Invalid notation');return fromNativeOffset(toNativeOffset({day:Number(m[1]),month:Number(m[2]),year:Number(m[3])}));}
export function phase(offset,length,anchor=0){if(![offset,length,anchor].every(Number.isSafeInteger)||length<1)throw new RangeError('Invalid cycle');const l=BigInt(length);return Number(((BigInt(offset)-BigInt(anchor))%l+l)%l);}
