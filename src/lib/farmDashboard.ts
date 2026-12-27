import { todayLocal, type Notebook } from "./farmNotebook.ts";
export function calendarDays(year:number,month:number) {
  const first = new Date(year,month,1,12);
  const offset = (first.getDay()+6)%7;
  return Array.from({length:42},(_,i)=>{
    const day=new Date(year,month,i-offset+1,12);
    return {date:todayLocal(day),day:day.getDate(),inMonth:day.getMonth()===month};
  });
}
export function cropAge(sowing:string,today:string) {
  return Math.round((Date.parse(today+"T00:00:00Z")-Date.parse(sowing+"T00:00:00Z"))/86400000);
}
export function lifecycleSummary(book:Notebook) {
  return {planned:book.crops.filter(x=>x.stage==="planned").length,growing:book.crops.filter(x=>x.stage==="growing").length,harvested:book.crops.filter(x=>x.stage==="harvested").length};
}
export const SOIL_KEY="weedvision-soil-reports-v1";
export type SoilReport={id:string;field:string;date:string;ph:number;ec:number|null;nitrogen:number|null;phosphorus:number|null;potassium:number|null;unit:string;notes:string};
export function validSoil(x:unknown): x is SoilReport {
  if(!x||typeof x!=="object")return false;
  const r=x as SoilReport;
  return typeof r.id==="string"&&!!r.id&&typeof r.field==="string"&&!!r.field.trim()&&r.field.length<=80&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Number.isFinite(Date.parse(r.date))&&new Date(r.date+"T00:00:00Z").toISOString().slice(0,10)===r.date&&Number.isFinite(r.ph)&&r.ph>=0&&r.ph<=14&&[r.ec,r.nitrogen,r.phosphorus,r.potassium].every(v=>v===null||(typeof v==="number"&&Number.isFinite(v)&&v>=0))&&["mg/kg","kg/ha"].includes(r.unit)&&typeof r.notes==="string"&&r.notes.length<=500;
}
export function parseSoil(raw:string|null):SoilReport[]{
  if(!raw)return [];
  const v=JSON.parse(raw);
  if(!Array.isArray(v)||!v.every(validSoil)||new Set(v.map(x=>x.id)).size!==v.length)throw new Error("Invalid soil reports");
  return v;
}
