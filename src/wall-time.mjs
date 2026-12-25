// Exhaustive minute-offset search for IANA wall times in the supported modern range.
export function wallTimeInstants(day,startTime,endTime,zone){
 if(!/^20\d\d-\d\d-\d\d$/.test(day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime)||endTime<=startTime)throw new RangeError('Choose times on the same local day between years 2000 and 2099.');
 if(typeof zone!=='string'||!zone.trim()||!zone.includes('/')||zone.startsWith('Etc/'))throw new RangeError('Choose an IANA region/city time zone.');
 let format;
 const options={calendar:'iso8601',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'};
 try{format=new Intl.DateTimeFormat('en-GB',{...options,timeZone:zone});}catch{throw new RangeError('Choose a valid IANA time zone.');}
 const utc=new Intl.DateTimeFormat('en-GB',{...options,timeZone:'UTC'});
 const midnight=Date.parse(day+'T00:00:00Z');
 if(!Number.isFinite(midnight)||new Date(midnight).toISOString().slice(0,10)!==day)throw new RangeError('Invalid local date.');
 const startWall=utc.format(Date.parse(day+'T'+startTime+':00Z')),endWall=utc.format(Date.parse(day+'T'+endTime+':00Z'));
 const starts=[],ends=[];
 // All modern IANA offsets are minute-aligned within +/-24 hours.
 for(let ms=midnight-86400000;ms<midnight+172800000;ms+=60000){
  const label=format.format(ms);
  if(label===startWall)starts.push(ms);
  if(label===endWall)ends.push(ms);
 }
 if(starts.length!==1||ends.length!==1)throw new RangeError(day+': a local time is missing or ambiguous because of a clock change. Choose another time or use UTC.');
 return {start:new Date(starts[0]).toISOString(),end:new Date(ends[0]).toISOString()};
}
