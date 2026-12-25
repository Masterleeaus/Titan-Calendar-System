import {civilOffset} from './core.mjs';
export function validateReview(r){civilOffset(r.date);if(!Array.isArray(r.commitments)||r.commitments.length>3||r.commitments.some(x=>typeof x.text!=='string'||typeof x.done!=='boolean')||['intention','outcome','lesson','tomorrow'].some(k=>typeof r[k]!=='string'))throw new RangeError('Invalid review');return r;}
export function emptyReview(date){return {date,intention:'',commitments:[],outcome:'',lesson:'',tomorrow:''};}
export function loadReview(storage,date){const raw=storage.getItem('ih.review.v1.'+date);return raw===null?emptyReview(date):validateReview(JSON.parse(raw));}
export function saveReview(storage,r){storage.setItem('ih.review.v1.'+r.date,JSON.stringify(validateReview(r)));}
