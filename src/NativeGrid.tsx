import {useLayoutEffect,useRef,useState,type KeyboardEvent} from 'react';
import {Button} from 'react-aria-components';
import {nativeDate,nativeOffset,civilDate,formatNative} from './core.mjs';
import {gridMonth,gridKeyTarget} from './native-grid-navigation.mjs';
type Props={offset:number;onSelect:(offset:number)=>void};
const navigationKeys=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End']);
export default function NativeGrid({offset,onSelect}:Props){
 const selected=nativeDate(offset);
 const [view,setView]=useState({year:selected.year,month:selected.month});
 const grid=useRef<HTMLDivElement>(null),pendingFocus=useRef<number|null>(null);
 useLayoutEffect(()=>{const next=nativeDate(offset);setView(prior=>prior.year===next.year&&prior.month===next.month?prior:{year:next.year,month:next.month});},[offset]);
 function focusDay(n:number){grid.current?.querySelector<HTMLButtonElement>(`button[data-native-offset="${n}"]`)?.focus();}
 useLayoutEffect(()=>{if(pendingFocus.current!==null){focusDay(pendingFocus.current);pendingFocus.current=null;}},[view.year,view.month]);
 const previous=gridMonth(view,-1),next=gridMonth(view,1);
 function keyDown(event:KeyboardEvent<HTMLDivElement>){
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||!navigationKeys.has(event.key))return;
  const button=(event.target as HTMLElement).closest<HTMLButtonElement>('button[data-native-offset]');
  if(!button)return;
  event.preventDefault();event.stopPropagation();
  const target=gridKeyTarget(Number(button.dataset.nativeOffset),event.key);
  if(target===null)return;
  const date=nativeDate(target);
  if(date.year===view.year&&date.month===view.month)focusDay(target);
  else{pendingFocus.current=target;setView({year:date.year,month:date.month});}
 }
 return <section aria-label="Native calendar">
 <div className="native-toolbar"><Button isDisabled={!previous} onPress={()=>{if(previous)setView(previous)}}>Previous month</Button><h2 aria-live="polite">Month {view.month} · Year {view.year}</h2><Button isDisabled={!next} onPress={()=>{if(next)setView(next)}}>Next month</Button><Button onPress={()=>setView({year:selected.year,month:selected.month})}>Selected date</Button></div>
 <p>Use arrow keys to move between dates, Home or End for the first or last day of a week, and Enter or Space to select.</p>
 <div ref={grid} onKeyDownCapture={keyDown} className="native-grid">{Array.from({length:7},(_,i)=><span key={'w'+i}>Day {i+1}</span>)}
 {Array.from({length:28},(_,i)=>{const d={...view,day:i+1};const n=nativeOffset(d);let civil:string;try{civil=civilDate(n)}catch{return <span key={i}>—</span>};return <Button key={i} data-native-offset={n} aria-label={formatNative(d)+'; civil '+civil} aria-pressed={n===offset} onPress={()=>onSelect(n)}>{i+1}<small>{civil.slice(5)}</small></Button>})}</div>
 </section>;
}
