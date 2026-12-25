export function validateAppointment(record){
 if(!record||typeof record.id!=='string'||!record.id||typeof record.title!=='string'||!record.title.trim()||typeof record.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(record.date))throw new RangeError('Invalid appointment');
 const d=new Date(record.date+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==record.date)throw new RangeError('Invalid date');
 return {id:record.id,title:record.title.trim(),date:record.date};
}
export function readAppointments(storage){const raw=storage.getItem('horizon.appointments.v1');if(raw===null)return [];const records=JSON.parse(raw);if(!Array.isArray(records))throw new RangeError('Invalid store');return records.map(validateAppointment);}
export function writeAppointments(storage,records){storage.setItem('horizon.appointments.v1',JSON.stringify(records.map(validateAppointment)));}
