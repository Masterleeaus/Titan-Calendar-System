import {civilDate,civilOffset,nativeDate,nativeOffset} from './core.mjs';
const first=civilOffset('0000-01-01'),last=civilOffset('9999-12-31');
const monthOf=n=>{const {year,month}=nativeDate(n);return {year,month};};
export function gridMonth(view,delta){
 if(![-1,1].includes(delta))return null;
 const start=nativeOffset({...view,day:1})+delta*28;
 if(start>last||start+27<first)return null;
 return monthOf(start);
}
export function gridKeyTarget(offset,key){
 if(!Number.isSafeInteger(offset)||offset<first||offset>last)return null;
 const weekDay=(nativeDate(offset).day-1)%7;
 const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-weekDay,End:6-weekDay};
 if(!Object.hasOwn(delta,key))return null;
 const target=offset+delta[key];
 if(target<first||target>last)return null;
 civilDate(target);
 return target;
}
