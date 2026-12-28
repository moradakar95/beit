import {useEffect,useRef,useState} from 'react'
import {useStore} from './store'
import {empty,uid} from './model'
import {listAll,putOne,delOne,parseFile,saveFile,shareFile,type Saved} from './persist'
const T={ar:['المشاريع','إغلاق','مشروع جديد','تصدير ملف المشروع','استيراد ملف','حفظ صورة PNG','حذف','تأكيد الحذف','مشروع','تعذر الحفظ على هذا الجهاز','الملف غير صالح','لم يتم تنزيل الملف','اسم المشروع'],
 en:['Projects','Close','New project','Export project file','Import file','Save PNG image','Delete','Confirm delete','Project','Could not save on this device','Invalid file','The file was not downloaded','Project name']}
export function Projects({lang,show,onClose,onSwitch,shot}:{lang:'ar'|'en';show:boolean;onClose:()=>void;onSwitch:()=>void;shot:()=>Promise<Blob|null>}){
 const t=T[lang],[list,setList]=useState<Saved[]>([]),[cur,setCur]=useState<{id:string;name:string}|null>(null)
 const[msg,setMsg]=useState(''),[sure,setSure]=useState('')
 const ref=useRef(cur),timer=useRef(0),pending=useRef<(()=>Promise<unknown>)|null>(null)
 const flush=async()=>{clearTimeout(timer.current);const f=pending.current;pending.current=null;await f?.()}
 const refresh=()=>listAll().then(setList)
 const select=(x:Saved)=>{ref.current={id:x.id,name:x.name};setCur(ref.current);useStore.setState({p:x.data,past:[],future:[]});onSwitch()
  try{localStorage.setItem('beit-last',x.id)}catch{}}
 const create=async(name='',data=empty)=>{await flush();const n=(await listAll()).length+1,x={id:uid(),name:name||`${t[8]} ${n}`,updated:Date.now(),data};await putOne(x);select(x);await refresh()}
 const fail=()=>setMsg(t[9])
 useEffect(()=>{listAll().then(all=>{let last='';try{last=localStorage.getItem('beit-last')??''}catch{}
   setList(all);const x=all.find(a=>a.id===last)??all[0];return x?select(x):create('',useStore.getState().p)}).catch(fail)
  const stop=useStore.subscribe((s,prev)=>{const c=ref.current;if(!c||s.p===prev.p)return
   pending.current=()=>putOne({...ref.current!.id===c.id?ref.current!:c,updated:Date.now(),data:s.p}).catch(fail)
   clearTimeout(timer.current);timer.current=window.setTimeout(flush,400)})
  const hide=()=>{flush()};addEventListener('pagehide',hide);document.addEventListener('visibilitychange',hide)
  return()=>{stop();removeEventListener('pagehide',hide);document.removeEventListener('visibilitychange',hide)}},[])
 useEffect(()=>{if(show){setMsg('');setSure('');flush().then(refresh).catch(fail)}},[show])
 if(!show)return msg===t[9]?<div className="toast" role="alert">{msg}</div>:null
 const rename=async(name:string)=>{if(!cur||!name||name===cur.name)return;ref.current={id:cur.id,name};setCur(ref.current);await flush();await putOne({id:cur.id,name,updated:Date.now(),data:useStore.getState().p});await refresh()}
 const del=async(id:string)=>{if(sure!==id){setSure(id);return}
  await flush();await delOne(id);const all=await listAll();setList(all);if(cur?.id===id){ref.current=null;all[0]?select(all[0]):await create()}}
 const out=(ext:string,b:Blob|null)=>b&&saveFile(`${(cur?.name||'beit').replace(/[\\/:*?"<>|]/g,'-')}.${ext}`,b).catch(()=>setMsg(t[11]))
 return <div className="sheet" role="dialog" aria-label={t[0]}>
  <div className="row"><button onClick={onClose}>{t[1]}</button><button onClick={()=>create().catch(fail)}>{t[2]}</button></div>
  {msg&&<p className="warn" role="alert">{msg}</p>}
  {cur&&<label>{t[12]}<input key={cur.id} defaultValue={cur.name} onBlur={e=>rename(e.target.value.trim()).catch(fail)}/></label>}
  <button onClick={()=>out('json',new Blob([JSON.stringify({app:'beit',version:1,name:cur?.name,data:useStore.getState().p})]))}>{t[3]}</button>
  <button onClick={()=>shareFile(`${cur?.name||'beit'}.json`,new Blob([JSON.stringify({app:'beit',version:1,name:cur?.name,data:useStore.getState().p})]),'application/json').catch(()=>setMsg(t[11]))}>{lang==='ar'?'مشاركة ملف المشروع':'Share project file'}</button>
  <label className="file">{t[4]}<input type="file" accept=".json,application/json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return
    try{const x=parseFile(await f.text());await create(x.name,x.data)}catch{setMsg(t[10])}}}/></label>
  <button onClick={async()=>out('png',await shot())}>{t[5]}</button>
  {list.map(x=><div className="row" key={x.id}><button aria-pressed={x.id===cur?.id} onClick={async()=>{await flush();const f=(await listAll()).find(a=>a.id===x.id);if(f){select(f);onClose()}}}>{x.id===cur?.id?cur.name:x.name}</button>
   <button className="small" onClick={()=>del(x.id).catch(fail)}>{sure===x.id?t[7]:t[6]}</button></div>)}
 </div>}
