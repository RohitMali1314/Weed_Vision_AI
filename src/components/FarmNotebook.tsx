import { FormEvent, useState } from "react";
import { CalendarDays, CheckCircle2, ClipboardList, Download, Leaf, Plus, Pencil, Trash2, Sprout, ExternalLink, BookOpen, Landmark, FlaskConical, Coins } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NOTEBOOK_KEY, SEASONS, STAGES, Crop, FarmTask, Notebook, emptyNotebook, readNotebook, removeCrop, sortTasks, taskStatus, todayLocal, validCrop, validTask } from "@/lib/farmNotebook";

const newDraft = () => ({name:"", area:"", sowingDate:todayLocal(), season:"other" as Crop["season"], stage:"growing" as Crop["stage"], soilPH:"", notes:""});
const selectClass = "w-full h-10 rounded-md border border-input bg-background px-3 text-sm";
const formatDate = (date: string, lang: string) => new Date(date + "T12:00:00").toLocaleDateString(lang, {day:"numeric",month:"short",year:"numeric"});

export function FarmNotebook() {
  const { t, i18n } = useTranslation();
  const [initial] = useState(() => {
    try { return { notebook: readNotebook(localStorage.getItem(NOTEBOOK_KEY)), readable: true }; }
    catch { return { notebook: emptyNotebook(), readable: false }; }
  });
  const [notebook, setNotebook] = useState(initial.notebook);
  const [draft, setDraft] = useState(newDraft);
  const [editing, setEditing] = useState<string | null>(null);
  const [task, setTask] = useState({ cropId: "", title:"", date:todayLocal() });
  const [filter, setFilter] = useState<"all" | "pending" | "done">("pending");
  const [error, setError] = useState(initial.readable ? "" : "notebook.readError");
  const [notice, setNotice] = useState("");
  const lang = i18n.resolvedLanguage || "en";
  const today = todayLocal();

  function save(next: Notebook) {
    // Do not overwrite unreadable pre-existing records.
    if (!initial.readable) { setError("notebook.readError"); return false; }
    try {
      localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("wv-notebook-change"));
      setNotebook(next); setError(""); setNotice("notebook.saved"); return true;
    } catch { setError("notebook.storageError"); return false; }
  }
  function addCrop(e: FormEvent) {
    e.preventDefault();
    const crop: Crop = { ...draft, id: editing || crypto.randomUUID(), name: draft.name.trim(),
      area: Number(draft.area), soilPH: draft.soilPH === "" ? null : Number(draft.soilPH), notes: draft.notes.trim() };
    if (!validCrop(crop)) { setError("notebook.invalidCrop"); return; }
    const crops = editing ? notebook.crops.map(c => c.id === editing ? crop : c) : [...notebook.crops, crop];
    if (save({...notebook,crops})) {
      setEditing(null); setDraft(newDraft());
      if (!task.cropId) setTask(v=>({...v,cropId:crop.id}));
    }
  }
  function editCrop(c: Crop) {
    setEditing(c.id); setNotice(""); setDraft({name:c.name,area:String(c.area),sowingDate:c.sowingDate,season:c.season,stage:c.stage,soilPH:c.soilPH===null?"":String(c.soilPH),notes:c.notes});
    document.getElementById("crop-name")?.focus();
  }
  function deleteCrop(c: Crop) {
    if (!window.confirm(t("notebook.deleteCropConfirm", {name:c.name}))) return;
    if (save(removeCrop(notebook,c.id))) {
      if (editing === c.id) { setEditing(null); setDraft(newDraft()); }
      if (task.cropId === c.id) setTask(v=>({...v,cropId:""}));
    }
  }
  function addTask(e: FormEvent) {
    e.preventDefault();
    const entry: FarmTask = {...task,id:crypto.randomUUID(),title:task.title.trim(),done:false};
    if (!validTask(entry) || !notebook.crops.some(c=>c.id===entry.cropId)) { setError("notebook.invalidTask"); return; }
    if(save({...notebook,tasks:[...notebook.tasks,entry]})) {setTask(v=>({...v,title:"",date:todayLocal()}));setFilter("pending");}
  }
  function toggleTask(entry: FarmTask) {
    save({...notebook,tasks:notebook.tasks.map(t=>t.id===entry.id?{...t,done:!t.done}:t)});
  }
  function removeTask(entry: FarmTask) {
    if(window.confirm(t("notebook.deleteTaskConfirm"))) save({...notebook,tasks:notebook.tasks.filter(t=>t.id!==entry.id)});
  }
  function exportBackup() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(notebook,null,2)],{type:"application/json"}));
    const el = document.createElement("a"); el.href=url; el.download=`weedvision-farm-notebook-${today}.json`;
    document.body.appendChild(el); el.click(); el.remove(); window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const visibleTasks = sortTasks(notebook.tasks).filter(x => filter==="all" || (filter==="done"? x.done : !x.done));
  const currentCrops = notebook.crops.filter(c=>c.stage!=="harvested");
  const activeArea = currentCrops.reduce((total,c)=>total+c.area,0);
  return (
    <section id="crops" aria-labelledby="crops-heading" className="wv-segment wv-section">
      <div className="wv-wrap space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><h2 id="crops-heading" className="wv-section-heading">{t("notebook.title")}</h2><p className="mt-1.5 text-sm text-muted-foreground max-w-3xl">{t("notebook.description")}</p></div>
          <Button variant="outline" onClick={exportBackup} disabled={!initial.readable||notebook.crops.length===0}><Download className="h-4 w-4 mr-2"/>{t("notebook.backup")}</Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            {icon:Sprout,label:"notebook.activeCrops",value:currentCrops.length},
            {icon:Leaf,label:"notebook.totalArea",value:activeArea.toLocaleString(lang,{maximumFractionDigits:2})},
            {icon:CalendarDays,label:"notebook.pendingTasks",value:notebook.tasks.filter(x=>!x.done).length},
            {icon:CheckCircle2,label:"notebook.completedTasks",value:notebook.tasks.filter(x=>x.done).length}
          ].map(({icon:Icon,label,value})=><div key={label} className="wv-panel p-4">
            <Icon className="w-5 h-5 text-primary mb-2"/><div className="text-2xl font-bold break-words">{value}</div><p className="text-sm text-muted-foreground">{t(label)}</p>
          </div>)}
        </div>
        {error && <p role="alert" className="p-3 rounded-xl bg-destructive/10 text-destructive text-sm">{t(error)}</p>}
        {notice && !error && <p role="status" className="text-xs text-primary">{t(notice)}</p>}
        <div className="grid lg:grid-cols-[.86fr_1.14fr] gap-5 items-start">
          <div className="wv-panel p-5 sm:p-6 min-w-0">
            <div className="flex items-center gap-3 mb-5"><span className="wv-icon-tile"><Sprout className="w-5 h-5"/></span><h3 className="text-xl font-bold">{t(editing?"notebook.editCrop":"notebook.addCrop")}</h3></div>
            <form onSubmit={addCrop} className="space-y-4">
              <div className="space-y-1.5"><Label htmlFor="crop-name">{t("notebook.cropName")}</Label><Input id="crop-name" required maxLength={80} value={draft.name} onChange={e=>setDraft(v=>({...v,name:e.target.value}))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0 space-y-1.5"><Label htmlFor="crop-area">{t("notebook.area")}</Label><Input id="crop-area" type="number" required min="0.01" step="any" value={draft.area} onChange={e=>setDraft(v=>({...v,area:e.target.value}))}/></div>
                <div className="min-w-0 space-y-1.5"><Label htmlFor="crop-sowing">{t("notebook.sowingDate")}</Label><Input id="crop-sowing" required type="date" value={draft.sowingDate} onChange={e=>setDraft(v=>({...v,sowingDate:e.target.value}))}/></div>
                <div className="space-y-1.5"><Label htmlFor="crop-season">{t("notebook.season")}</Label><select id="crop-season" className={selectClass} value={draft.season} onChange={e=>setDraft(v=>({...v,season:e.target.value as Crop["season"]}))}>{SEASONS.map(s=><option value={s} key={s}>{t("notebook."+s)}</option>)}</select></div>
                <div className="space-y-1.5"><Label htmlFor="crop-stage">{t("notebook.stage")}</Label><select id="crop-stage" className={selectClass} value={draft.stage} onChange={e=>setDraft(v=>({...v,stage:e.target.value as Crop["stage"]}))}>{STAGES.map(s=><option value={s} key={s}>{t("notebook."+s)}</option>)}</select></div>
              </div>
              <div className="space-y-1.5"><Label htmlFor="crop-ph">{t("notebook.soilPH")}</Label><Input id="crop-ph" type="number" min="0" max="14" step="0.1" value={draft.soilPH} onChange={e=>setDraft(v=>({...v,soilPH:e.target.value}))}/></div>
              <div className="space-y-1.5"><Label htmlFor="crop-notes">{t("notebook.notes")}</Label><Textarea id="crop-notes" maxLength={300} rows={2} value={draft.notes} onChange={e=>setDraft(v=>({...v,notes:e.target.value}))}/></div>
              <div className="flex gap-2 flex-wrap"><Button type="submit" disabled={!initial.readable}><Plus className="w-4 h-4 mr-2"/>{t(editing?"notebook.saveChanges":"notebook.addCrop")}</Button>{editing && <Button type="button" variant="outline" onClick={()=>{setDraft(newDraft());setEditing(null);}}>{t("notebook.cancel")}</Button>}</div>
            </form>
          </div>
          <div className="space-y-5 min-w-0">
            <div className="wv-panel p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-4"><span className="wv-icon-tile"><Leaf className="w-5 h-5"/></span><h3 className="text-xl font-bold">{t("notebook.myCrops")}</h3></div>
              {!notebook.crops.length ? <p className="text-sm text-muted-foreground border rounded-xl p-4">{t("notebook.emptyCrops")}</p> : <div className="grid sm:grid-cols-2 gap-3">{notebook.crops.map(c=><article key={c.id} className="p-4 rounded-xl border min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2"><h4 className="font-bold break-all">{c.name}</h4><span className="text-xs bg-primary/10 text-primary rounded-full px-2 py-1">{t("notebook."+c.stage)}</span></div>
                <p className="text-sm text-muted-foreground mt-2">{c.area.toLocaleString(lang)} {t("notebook.acres")} · {t("notebook."+c.season)}</p>
                <p className="text-xs text-muted-foreground mt-1">{t("notebook.sowingDate")}: {formatDate(c.sowingDate,lang)}</p>
                {c.soilPH!==null && <p className="text-xs mt-2">pH: {c.soilPH}</p>}
                {c.notes && <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap break-words">{c.notes}</p>}
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" onClick={()=>editCrop(c)}><Pencil className="w-3.5 h-3.5 mr-1"/>{t("notebook.edit")}</Button>
                  <Button size="sm" variant="ghost" aria-label={t("notebook.deleteCrop",{name:c.name})} onClick={()=>deleteCrop(c)}><Trash2 className="w-4 h-4 text-destructive"/></Button>
                </div>
              </article>)}</div>}
            </div>
            <div className="wv-panel p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-2"><span className="wv-icon-tile"><ClipboardList className="w-5 h-5"/></span><h3 className="text-xl font-bold">{t("notebook.planner")}</h3></div>
              <p className="text-sm text-muted-foreground mb-4">{t("notebook.plannerDescription")}</p>
              {notebook.crops.length>0 && <form onSubmit={addTask} className="grid sm:grid-cols-2 gap-3 mb-5">
                <div className="space-y-1.5"><Label htmlFor="task-crop">{t("notebook.cropName")}</Label><select id="task-crop" required className={selectClass} value={task.cropId} onChange={e=>setTask(v=>({...v,cropId:e.target.value}))}><option value="">{t("notebook.selectCrop")}</option>{notebook.crops.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div className="space-y-1.5 min-w-0"><Label htmlFor="task-date">{t("notebook.dueDate")}</Label><Input id="task-date" type="date" required value={task.date} onChange={e=>setTask(v=>({...v,date:e.target.value}))}/></div>
                <div className="sm:col-span-2 space-y-1.5"><Label htmlFor="task-title">{t("notebook.taskName")}</Label><Input id="task-title" required maxLength={100} value={task.title} onChange={e=>setTask(v=>({...v,title:e.target.value}))} placeholder={t("notebook.taskPlaceholder")}/></div>
                <Button type="submit" disabled={!initial.readable} className="sm:col-span-2"><Plus className="h-4 w-4 mr-2"/>{t("notebook.addTask")}</Button>
              </form>}
              <div className="flex flex-wrap gap-2 mb-4">{(["pending","done","all"] as const).map(f=><Button key={f} size="sm" variant={filter===f?"default":"outline"} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{t("notebook."+f)}</Button>)}</div>
              {!visibleTasks.length ? <p className="text-sm text-muted-foreground rounded-xl border p-4">{t("notebook.emptyTasks")}</p> : <ul className="space-y-2">{visibleTasks.map(entry=>{
                const status=taskStatus(entry,today); const crop=notebook.crops.find(c=>c.id===entry.cropId);
                return <li key={entry.id} className="rounded-xl border p-3 flex items-start gap-3">
                  <input type="checkbox" className="mt-1 h-5 w-5 accent-primary shrink-0" checked={entry.done} aria-label={t("notebook.toggleTask",{name:entry.title})} onChange={()=>toggleTask(entry)}/>
                  <div className="min-w-0 flex-1"><div className={entry.done?"line-through text-muted-foreground break-words":"font-medium break-words"}>{entry.title}</div><div className="text-xs text-muted-foreground mt-1">{crop?.name} · {formatDate(entry.date,lang)}</div><span className={status==="overdue"?"text-xs text-destructive":"text-xs text-primary"}>{t("notebook."+status)}</span></div>
                  <Button size="icon" variant="ghost" aria-label={t("notebook.deleteTask")} onClick={()=>removeTask(entry)}><Trash2 className="h-4 w-4"/></Button>
                </li>;
              })}</ul>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FarmResources() {
  const {t}=useTranslation();
  const links=[
    {icon:FlaskConical,url:"https://soilhealth.dac.gov.in/",title:"notebook.soilCard",desc:"notebook.soilCardDesc"},
    {icon:Landmark,url:"https://pmkisan.gov.in/",title:"notebook.pmKisan",desc:"notebook.pmKisanDesc"},
    {icon:Coins,url:"https://enam.gov.in/",title:"notebook.enam",desc:"notebook.enamDesc"},
    {icon:BookOpen,url:"https://agmarknet.gov.in/",title:"notebook.agmarknet",desc:"notebook.agmarknetDesc"},
  ];
  return <section id="resources" aria-labelledby="resources-title" className="wv-wrap wv-section">
    <h2 id="resources-title" className="wv-section-heading">{t("notebook.resources")}</h2><p className="mt-1 text-sm text-muted-foreground mb-5">{t("notebook.resourcesDesc")}</p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">{links.map(({icon:Icon,url,title,desc})=><a href={url} target="_blank" rel="noopener noreferrer" key={url} className="wv-panel p-5 hover:border-primary flex flex-col gap-3">
      <div className="flex justify-between items-start"><span className="wv-icon-tile"><Icon className="w-5 h-5"/></span><ExternalLink className="h-4 w-4 text-muted-foreground"/></div>
      <h3 className="font-bold">{t(title)}</h3><p className="text-sm text-muted-foreground">{t(desc)}</p>
    </a>)}</div>
  </section>;
}
