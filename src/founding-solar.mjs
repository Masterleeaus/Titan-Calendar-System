// Approximate civil dawn using NOAA solar geometry. No network or location permission needed.
const rad=Math.PI/180;
export function civilDawn(iso,latitude,longitude){
 if(!Number.isFinite(latitude)||Math.abs(latitude)>90||!Number.isFinite(longitude)||Math.abs(longitude)>180)throw new RangeError('Invalid location');
 const midnight=Date.parse(iso+'T00:00:00Z');
 if(!Number.isFinite(midnight)||new Date(midnight).toISOString().slice(0,10)!==iso)throw new RangeError('Invalid date');
 const year=new Date(midnight).getUTCFullYear();
 const start=new Date(midnight);start.setUTCMonth(0,1);
 const day=(midnight-Number(start))/86400000+1;
 const daysInYear=year%4===0&&(year%100!==0||year%400===0)?366:365;
 const g=2*Math.PI/daysInYear*(day-1);
 const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
 const dec=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
 const c=(Math.cos(96*rad)-Math.sin(latitude*rad)*Math.sin(dec))/(Math.cos(latitude*rad)*Math.cos(dec));
 if(!Number.isFinite(c)||Math.abs(c)>1)return null;
 return new Date(midnight+(720-4*longitude-eq-4*Math.acos(c)/rad)*60000);
}
export function civilLabel(now,zone){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));
 return p.year+'-'+p.month+'-'+p.day;
}
export function solarLabel(now,zone,latitude,longitude){
 const date=civilLabel(now,zone);
 const midnight=Date.parse(date+'T00:00:00Z');
 const previous=new Date(midnight-86400000).toISOString().slice(0,10);
 // Choose the calculated UTC-anchored dawn belonging to the local civil date.
 let dawn=civilDawn(date,latitude,longitude);
 if(!dawn||civilLabel(dawn,zone)!==date){
  dawn=null;
  const next=new Date(midnight+86400000).toISOString().slice(0,10);
  for(const candidateDate of [previous,next]){
   if(!/^\d{4}-\d{2}-\d{2}$/.test(candidateDate))continue;
   const candidate=civilDawn(candidateDate,latitude,longitude);
   if(candidate&&civilLabel(candidate,zone)===date){dawn=candidate;break;}
  }
 }
 if(!dawn)return {date,dawn:null,fallback:true};
 return {date:now<dawn?previous:date,dawn,fallback:false};
}
