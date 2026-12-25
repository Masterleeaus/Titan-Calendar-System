// Local event validation and serialization; no network or AI dependency.
export function validateEvent(event) {
 if (!event || typeof event.id !== 'string' || !event.id || typeof event.title !== 'string' || !event.title.trim()) throw new TypeError('Invalid event');
 if (typeof event.start !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(event.start) || !Number.isFinite(Date.parse(event.start+'T00:00:00Z')) || new Date(event.start+'T00:00:00Z').toISOString().slice(0,10)!==event.start) throw new RangeError('Invalid civil date');
 return {id:event.id,title:event.title.trim(),start:event.start,allDay:true};
}
export function decodeEvents(raw) {
 if(raw===null) return [];
 const data=JSON.parse(raw);
 if(!Array.isArray(data)) throw new TypeError('Invalid event store');
 const events=data.map(validateEvent);
 if(new Set(events.map(e=>e.id)).size!==events.length) throw new TypeError('Duplicate event ID');
 return events;
}
export function encodeEvents(events) { return JSON.stringify(decodeEvents(JSON.stringify(events))); }
