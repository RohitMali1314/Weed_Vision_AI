import { useState,useEffect,useRef } from "react";
import { Send,Loader2,Mic,MicOff,Volume2,VolumeX,Sprout,MessageCircle,RefreshCw } from "lucide-react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { useTranslation } from "react-i18next";
import { PageHeading } from "./FarmWorkspace";
import { localHelp } from "@/lib/localAssistant";
type Message={role:"user"|"assistant";content:string;local?:boolean};
export function SupportChat(){
 const {t,i18n}=useTranslation();
 const [messages,setMessages]=useState<Message[]>([]),[input,setInput]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[listening,setListening]=useState(false),[speaking,setSpeaking]=useState(false);
 const request=useRef<AbortController|null>(null),recognition=useRef<any>(null),scroll=useRef<HTMLDivElement>(null);
 const lang=(i18n.resolvedLanguage||"en").split("-")[0];
 const speechLang=({en:"en-IN",hi:"hi-IN",mr:"mr-IN"} as Record<string,string>)[lang]||"en-IN";
 const Speech=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
 useEffect(()=>{scroll.current?.scrollTo({top:scroll.current.scrollHeight,behavior:"auto"})},[messages,busy]);
 useEffect(()=>()=>{request.current?.abort();recognition.current?.abort();window.speechSynthesis?.cancel()},[]);
 useEffect(()=>{recognition.current?.abort();window.speechSynthesis?.cancel();setListening(false);setSpeaking(false)},[speechLang]);
 const listen=()=>{
   if(listening){recognition.current?.stop();return;}
   if(!Speech){setError("v2.voiceUnavailable");return;}
   setError("");try{const rec=new Speech();recognition.current=rec;rec.lang=speechLang;rec.continuous=false;rec.interimResults=true;rec.onstart=()=>setListening(true);rec.onend=()=>setListening(false);rec.onerror=()=>{setListening(false);setError("v2.voiceError")};rec.onresult=(e:any)=>{setInput(Array.from(e.results as ArrayLike<any>).map((x:any)=>x[0].transcript).join(" ").slice(0,1000))};rec.start();}catch{setError("v2.voiceError");}
 };
 const speak=(value:string)=>{if(!window.speechSynthesis){setError("v2.voiceUnavailable");return;}window.speechSynthesis.cancel();if(speaking){setSpeaking(false);return;}const u=new SpeechSynthesisUtterance(value);u.lang=speechLang;u.rate=.9;const voice=window.speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith(lang));if(voice)u.voice=voice;u.onend=()=>setSpeaking(false);u.onerror=()=>setSpeaking(false);setSpeaking(true);window.speechSynthesis.speak(u);};
 async function send(text:string){
   const question=text.trim().slice(0,1000);if(!question||request.current)return;
   recognition.current?.stop();setError("");setInput("");setBusy(true);
   const prior=[...messages.filter(m=>m.content),{role:"user" as const,content:question}];
   setMessages(prior);const controller=new AbortController();request.current=controller;const timeout=setTimeout(()=>controller.abort(),45000);
   try{
     const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:prior.filter(m=>!m.local).slice(-10).map(m=>({role:m.role,content:m.content.slice(0,4000)})),language:lang}),signal:controller.signal});
     if(!response.ok||!response.body)throw Error("unavailable");
     const reader=response.body.getReader(),decoder=new TextDecoder();let buffer="",answer="";
     const line=(s:string)=>{if(!s.startsWith("data:"))return;const v=s.slice(5).trim();if(v==="[DONE]")return;try{const delta=JSON.parse(v).choices?.[0]?.delta?.content;if(typeof delta==="string"){answer+=delta;setMessages([...prior,{role:"assistant",content:answer}]);}}catch{}};
     while(true){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const lines=buffer.split("\n");buffer=lines.pop()||"";lines.forEach(line);if(answer.length>12000){await reader.cancel();break;}}
     buffer+=decoder.decode();if(buffer.trim())line(buffer);if(!answer.trim())throw Error("empty");
   }catch{if(request.current===controller){setMessages([...prior,{role:"assistant",content:localHelp(question,lang),local:true}]);setError("v2.chatUnavailable");}}
   finally{clearTimeout(timeout);if(request.current===controller)request.current=null;setBusy(false);}
 }
 return <><PageHeading title={t("v2.assistant")} description={t("v2.assistantDesc")} action={<Button variant="outline" onClick={()=>{request.current?.abort();setMessages([]);setInput("");setError("");window.speechSynthesis?.cancel();setSpeaking(false)}} disabled={busy}><RefreshCw size={15} className="mr-2"/>{t("v2.newChat")}</Button>}/>
 <div className="grid xl:grid-cols-[1fr_300px] gap-4 items-start">
 <section className="wv-panel overflow-hidden flex flex-col"><div className="flex items-center gap-3 p-4 border-b"><span className="wv-icon-tile"><Sprout size={23}/></span><div><h2 className="font-bold">{t("v2.assistant")}</h2><p className="text-xs text-muted-foreground">{t("v2.voiceNote")}</p></div></div>
 <div ref={scroll} className="min-h-[290px] max-h-[52vh] overflow-y-auto p-4 space-y-3" role="log" aria-live="polite">
 {messages.length===0?<div className="wv2-empty"><MessageCircle size={34}/><h3>{t("v2.askAnything")}</h3><div className="grid sm:grid-cols-2 gap-2 w-full mt-2">{["chat.preQuestion1","chat.preQuestion2","chat.preQuestion3","chat.preQuestion4"].map(k=><Button key={k} variant="outline" className="whitespace-normal h-auto text-left justify-start py-3" onClick={()=>setInput(t(k))}>{t(k)}</Button>)}</div></div>:messages.map((m,i)=><div key={i} className={"flex "+(m.role==="user"?"justify-end":"justify-start")}><div className={"max-w-[92%] sm:max-w-[88%] rounded-xl p-3 text-sm whitespace-pre-wrap break-words "+(m.role==="user"?"bg-primary text-primary-foreground":"bg-secondary")}>{m.content}{m.role==="assistant"&&m.content&&!busy&&<Button variant="ghost" size="sm" className="mt-2 flex" onClick={()=>speak(m.content)}>{speaking?<VolumeX size={16}/>:<Volume2 size={16}/>}<span className="ml-2">{t(speaking?"v2.stopSpeaking":"v2.listen")}</span></Button>}</div></div>)}
 {busy&&<p role="status" className="flex gap-2 items-center text-sm text-muted-foreground"><Loader2 size={16} className="animate-spin"/>{t("v2.thinking")}</p>}
 </div>
 <form className="p-4 border-t" onSubmit={e=>{e.preventDefault();send(input)}}>{error&&<p role="alert" className="text-xs text-destructive mb-3">{t(error)}</p>}<Textarea aria-label={t("chat.placeholder")} placeholder={t("chat.placeholder")} rows={3} maxLength={1000} value={input} onChange={e=>setInput(e.target.value)} disabled={busy}/><div className="flex items-center justify-between gap-3 mt-3"><Button type="button" variant={listening?"default":"outline"} disabled={busy||!Speech} onClick={listen}>{listening?<MicOff size={17}/>:<Mic size={17}/>}<span className="ml-2">{t(listening?"v2.stopMic":"v2.mic")}</span></Button><Button disabled={busy||!input.trim()} type="submit"><Send size={16} className="mr-2"/>{t("v2.send")}</Button></div>{!Speech&&<p className="text-xs text-muted-foreground mt-2">{t("v2.voiceUnavailable")}</p>}</form>
 </section><aside className="wv-panel p-5 space-y-3"><h2 className="font-bold">{t("v2.assistantHelp")}</h2><p className="text-sm text-muted-foreground">{t("v2.aiCaution")}</p><p className="text-xs text-muted-foreground">{t("v2.chatPrivacy")}</p><div className="border-t pt-3 space-y-2">{["scan","weather","market","schemes"].map(id=><a className="wv2-inline-link block" key={id} href={"#"+id}>{t("v2."+id)} →</a>)}</div></aside></div></>
}
