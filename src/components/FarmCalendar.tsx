import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Sprout, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useLocalNotebook, PageHeading } from "./FarmWorkspace";
import { NOTEBOOK_KEY, todayLocal, taskStatus, validTask, type FarmTask } from "@/lib/farmNotebook";
import { calendarDays, cropAge, lifecycleSummary } from "@/lib/farmDashboard";

export function FarmCalendar(){
  const {t,i18n}=useTranslation();const lang=i18n.resolvedLanguage||"en";
  const {data,ok}=useLocalNotebook();const today=todayLocal();
  const [month,setMonth]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1,12));
  const [selected,setSelected]=useState(today);
  const [title,setTitle]=useState("");const [cropId,setCropId]=useState("");const [error,setError]=useState(false);
  const days=calendarDays(month.getFullYear(),month.getMonth()),summary=lifecycleSummary(data);
  const dateFmt=(s:string)=>new Date(s+"T12:00:00").toLocaleDateString(lang,{day:"numeric",month:"short",year:"numeric"});
  const save=(tasks:FarmTask[])=>{if(!ok)return;try{localStorage.setItem(NOTEBOOK_KEY,JSON.stringify({...data,tasks}));window.dispatchEvent(new Event("wv-notebook-change"));setError(false);}catch{setError(true);}};
  const add=()=>{const task={id:crypto.randomUUID(),cropId:cropId||data.crops[0]?.id,title:title.trim(),date:selected,done:false};if(!validTask(task)||!data.crops.some(c=>c.id===task.cropId)){setError(true);return;}save([...data.tasks,task]);setTitle("");};
  const selectDay=(date:string)=>{setSelected(date);const d=new Date(date+"T12:00:00");setMonth(new Date(d.getFullYear(),d.getMonth(),1,12));};
  return <><PageHeading title={t("v2.calendar")} description={t("v2.calendarDesc")} action={<a className="wv2-inline-link" href="#crops">{t("notebook.myCrops")}<ArrowRight size={16}/></a>}/>
    {!ok&&<p role="alert" className="text-destructive">{t("notebook.readError")}</p>}
    <div className="grid grid-cols-3 gap-3 mb-5">{(["planned","growing","harvested"] as const).map(k=><div className="wv-panel p-4" key={k}><span className="text-xs text-muted-foreground">{t("notebook."+k)}</span><div className="text-2xl font-bold text-primary">{ok?summary[k]:"—"}</div></div>)}</div>
    <div className="grid xl:grid-cols-[1.45fr_1fr] gap-4 items-start">
      <section className="wv-panel p-3 sm:p-5"><div className="flex items-center justify-between mb-4 gap-2"><Button variant="outline" size="icon" aria-label={t("v2.previousMonth")} onClick={()=>setMonth(m=>new Date(m.getFullYear(),m.getMonth()-1,1,12))}><ChevronLeft size={18}/></Button><h2 className="font-bold text-center">{month.toLocaleDateString(lang,{month:"long",year:"numeric"})}</h2><Button variant="outline" size="icon" aria-label={t("v2.nextMonth")} onClick={()=>setMonth(m=>new Date(m.getFullYear(),m.getMonth()+1,1,12))}><ChevronRight size={18}/></Button></div>
        <div className="wv2-calendar mb-2">{Array.from({length:7},(_,i)=><div key={i} className="text-xs text-center text-muted-foreground font-semibold">{new Date(2024,0,i+1).toLocaleDateString(lang,{weekday:"short"})}</div>)}</div>
        <div className="wv2-calendar">{days.map(d=>{const count=data.tasks.filter(x=>x.date===d.date&&!x.done).length;const sow=data.crops.filter(c=>c.sowingDate===d.date).length;return <button type="button" key={d.date} onClick={()=>selectDay(d.date)} aria-pressed={selected===d.date} aria-label={dateFmt(d.date)+", "+count+" "+t("notebook.pendingTasks")} className={"wv2-day "+(!d.inMonth?"opacity-40 ":"")+(selected===d.date?"active ":"")+(today===d.date?"today":"")}><span>{d.day}</span>{count>0&&<span className="wv2-day-count">{count} <CalendarDays className="inline" size={10}/></span>}{sow>0&&<Sprout size={12} className="text-primary"/>}</button>})}</div>
        <Button variant="ghost" size="sm" className="mt-2" onClick={()=>selectDay(today)}>{t("v2.today")}</Button>
      </section>
      <section className="wv-panel p-4 sm:p-5 space-y-4"><h2 className="font-bold text-lg">{dateFmt(selected)}</h2>
        {data.crops.filter(c=>c.sowingDate===selected).map(c=><div key={c.id} className="text-sm rounded-lg bg-primary/10 p-3"><Sprout size={16} className="inline mr-2"/>{c.name} · {t("notebook.sowingDate")}</div>)}
        {data.tasks.filter(x=>x.date===selected).length===0&&<p className="text-sm text-muted-foreground">{t("v2.noDayTasks")}</p>}
        {data.tasks.filter(x=>x.date===selected).map(x=><label key={x.id} className="flex items-start gap-3 border rounded-lg p-3"><input type="checkbox" checked={x.done} className="accent-primary w-5 h-5 mt-0.5" disabled={!ok} onChange={()=>save(data.tasks.map(y=>y.id===x.id?{...y,done:!y.done}:y))}/><span className="min-w-0"><strong className={x.done?"line-through text-sm":"text-sm"}>{x.title}</strong><small className="block text-muted-foreground">{data.crops.find(c=>c.id===x.cropId)?.name} · {t("notebook."+taskStatus(x,today))}</small></span></label>)}
        {data.crops.length>0?<form className="space-y-2 border-t pt-4" onSubmit={e=>{e.preventDefault();add()}}><Label htmlFor="calendar-crop">{t("notebook.cropName")}</Label><select id="calendar-crop" className="w-full border rounded-md bg-background h-10 px-2" value={cropId||data.crops[0]?.id} onChange={e=>setCropId(e.target.value)}>{data.crops.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><Label htmlFor="calendar-title">{t("notebook.taskName")}</Label><Input id="calendar-title" required maxLength={100} value={title} onChange={e=>setTitle(e.target.value)}/><Button type="submit" className="w-full" disabled={!ok}><Plus size={16} className="mr-2"/>{t("notebook.addTask")}</Button></form>:<a href="#crops" className="wv2-inline-link">{t("notebook.addCrop")}<ArrowRight size={15}/></a>}
        {error&&<p className="text-xs text-destructive" role="alert">{t("notebook.invalidTask")}</p>}
      </section>
    </div>
    <section className="wv-panel p-5 mt-4"><h2 className="font-bold text-lg mb-4">{t("v2.lifecycle")}</h2>{data.crops.length===0?<p className="text-sm text-muted-foreground">{t("notebook.emptyCrops")}</p>:<div className="grid md:grid-cols-2 gap-3">{data.crops.map(c=>{const age=cropAge(c.sowingDate,today);return <article key={c.id} className="border rounded-lg p-4 min-w-0"><div className="flex justify-between gap-2"><strong className="break-words">{c.name}</strong><span className="text-sm text-primary">{t("notebook."+c.stage)}</span></div><p className="text-xs text-muted-foreground mt-2">{t("notebook.sowingDate")}: {dateFmt(c.sowingDate)} · {age>=0?t("v2.daysSince",{count:age}):t("v2.sowingFuture")}</p><div className="grid grid-cols-3 gap-1 mt-3">{(["planned","growing","harvested"] as const).map((k,i)=><div key={k} className="min-w-0"><div className={"h-1.5 rounded-full "+(i<=(["planned","growing","harvested"].indexOf(c.stage))?"bg-primary":"bg-secondary")}/><p className="text-[10px] mt-1 break-words">{t("notebook."+k)}</p></div>)}</div></article>})}</div>}<p className="text-xs text-muted-foreground mt-4">{t("notebook.plannerDescription")}</p></section>
  </>
}
