import {fromNativeOffset,toNativeOffset,reflectOffset} from './native-chronology.mjs';
import {toOffset,fromOffset} from './coordinates.mjs';
export const civilOffset=toOffset;
export const civilDate=fromOffset;
export function pairedOffsets(n) {
 if (!Number.isSafeInteger(n)) throw new RangeError('Invalid offset');
 return {forward:n,reflection:Number(reflectOffset(BigInt(n)))};
}
export const nativeObservances=Object.freeze([]);

// Native years use astronomical numbering internally: year 1 starts at offset 0,
// year 0 immediately precedes it. Display convention remains subject to ratification.
export const DAYS_PER_YEAR=364;
export const DAYS_PER_MONTH=28;
export function nativeDate(n) {
 if (!Number.isSafeInteger(n)) throw new RangeError('Invalid offset');
 const d=fromNativeOffset(BigInt(n));
 return {...d,year:Number(d.year)};
}
export function nativeOffset({year,month,day}) {
 if (![year,month,day].every(Number.isSafeInteger)||month<1||month>13||day<1||day>28) throw new RangeError('Invalid native date');
 const n=toNativeOffset({year:BigInt(year),month,day});
 if(n>BigInt(Number.MAX_SAFE_INTEGER)||n<BigInt(Number.MIN_SAFE_INTEGER)) throw new RangeError('Outside native range');
 return Number(n);
}
export function formatNative(date) {
 nativeOffset(date);
 const {year,month,day}=date;
 const y=(year<0?'-':'')+String(Math.abs(year)).padStart(2,'0');
 return [String(day).padStart(2,'0'),String(month).padStart(2,'0'),y].join('.');
}
export function parseNative(s) {
 const m=/^(\d{2})\.(\d{2})\.(-?\d{2,})$/.exec(s);
 if(!m) throw new RangeError('Expected DD.MM.YY');
 const d={day:Number(m[1]),month:Number(m[2]),year:Number(m[3])};
 nativeOffset(d);
 if(formatNative(d)!==s) throw new RangeError('Noncanonical native date');
 return d;
}
export function cyclePhase(n,length,origin=0) {
 if(![n,length,origin].every(Number.isSafeInteger)||length<1) throw new RangeError('Invalid cycle');
 const l=BigInt(length), delta=BigInt(n)-BigInt(origin);
 return Number((delta%l+l)%l);
}

// Keep valid native coordinates usable when only the reflected civil label exceeds the adapter.
export function nativePairForCivilDate(date) {
 const p=pairedOffsets(civilOffset(date));
 let civil=null;
 try { civil=civilDate(p.reflection); } catch (error) {
  if (!(error instanceof RangeError)) throw error;
 }
 return {forward:formatNative(nativeDate(p.forward)),reverse:formatNative(nativeDate(p.reflection)),civil};
}
