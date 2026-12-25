import {useLayoutEffect,useState} from 'react';
import {Button} from 'react-aria-components';
import {nativeDate,nativeOffset,civilDate,formatNative} from './core.mjs';
type Props={offset:number;onSelect:(offset:number)=>void};
export default function NativeGrid({offset,onSelect}:Props){
 const selected=nativeDate(offset);
 const [view,setView]=useState({year:selected.year,month:selected.month});
 // Keep day buttons mounted so keyboard activation retains focus; external date changes reveal their month.
 useLayoutEffect(()=>{const next=nativeDate(offset);setView(prior=>prior.year===next.year&&prior.month===next.month?prior:{year:next.year,month:next.month});},[offset]);
 function move(delta:number){const n=nativeOffset({...view,day:1})+delta*28;const d=nativeDate(n);setView({year:d.year,month:d.month});}
 return <section aria-label="Native calendar">
 <div className="native-toolbar"><Button onPress={()=>move(-1)}>Previous month</Button><h2>Month {view.month} · Year {view.year}</h2><Button onPress={()=>move(1)}>Next month</Button><Button onPress={()=>setView({year:selected.year,month:selected.month})}>Selected date</Button></div>
 <div className="native-grid">{Array.from({length:7},(_,i)=><span key={'w'+i}>Day {i+1}</span>)}
 {Array.from({length:28},(_,i)=>{const d={...view,day:i+1};const n=nativeOffset(d);let civil:string;try{civil=civilDate(n)}catch{return <span key={i}>—</span>};return <Button key={i} aria-label={formatNative(d)+'; civil '+civil} aria-pressed={n===offset} onPress={()=>onSelect(n)}>{i+1}<small>{civil.slice(5)}</small></Button>})}</div>
 </section>;
}
