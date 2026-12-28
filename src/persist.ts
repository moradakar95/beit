import {Capacitor} from '@capacitor/core'
import {Filesystem,Directory} from '@capacitor/filesystem'
import {Share} from '@capacitor/share'
import type {Project} from './model'
import {catalog} from './catalog'
export type Saved={id:string;name:string;updated:number;data:Project}
let db:Promise<IDBDatabase>|null=null
const open=()=>db??=new Promise((ok,no)=>{const r=indexedDB.open('beit',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('projects',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
async function run<T>(mode:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest){const d=await open()
 return new Promise<T>((ok,no)=>{const t=d.transaction('projects',mode),r=f(t.objectStore('projects'));t.oncomplete=()=>ok(r.result as T);t.onerror=t.onabort=()=>no(t.error)})}
export const listAll=async()=>(await run<Saved[]>('readonly',s=>s.getAll())).sort((a,b)=>b.updated-a.updated)
export const putOne=(x:Saved)=>run('readwrite',s=>s.put(x))
export const delOne=(id:string)=>run('readwrite',s=>s.delete(id))
const num=(...v:unknown[])=>v.every(n=>typeof n==='number'&&Number.isFinite(n))
/** Validate an imported file; throws on anything the editor cannot safely draw. */
export function parseFile(text:string):{name:string;data:Project}{
 const j=JSON.parse(text),d=j?.data
 const ok=j?.app==='beit'&&[d?.walls,d?.openings,d?.furniture,d?.rooms].every(Array.isArray)
  &&d.walls.every((w:any)=>num(w.a?.x,w.a?.y,w.b?.x,w.b?.y,w.thickness,w.height))
  &&d.openings.every((o:any)=>num(o.offset,o.width,o.height,o.sill)&&['door','window'].includes(o.kind)&&d.walls.some((w:any)=>w.id===o.wallId))
  &&d.furniture.every((f:any)=>num(f.x,f.y,f.w,f.d,f.h,f.rotation)&&Object.prototype.hasOwnProperty.call(catalog,f.model))
  &&d.rooms.every((r:any)=>num(r.anchor?.x,r.anchor?.y))
 if(!ok)throw new Error('invalid')
 return{name:String(j.name??'').slice(0,60),data:d}}
/** Inside a claude.ai artifact downloads go through the platform; elsewhere a normal link. */
export async function saveFile(filename:string,data:Blob){
 if(Capacitor.isNativePlatform()){ // Android: write to cache, then let the user save or send it
  const url=await new Promise<string>((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result as string);r.onerror=()=>no(r.error);r.readAsDataURL(data)})
  const{uri}=await Filesystem.writeFile({path:filename,data:url.split(',')[1],directory:Directory.Cache});await Share.share({files:[uri]});return}
 const c=(window as any).claude
 if(c?.use){const d=await c.use('downloads');if(!d)throw new Error('unavailable');await d.save({filename,data});return}
 const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
/** Opens the phone's share sheet; falls back to a download where sharing files is not allowed. */
export async function shareFile(filename:string,data:Blob,type:string):Promise<'shared'|'saved'|'cancelled'>{
 if(!Capacitor.isNativePlatform()){const files=[new File([data],filename,{type})]
  if(navigator.canShare?.({files}))try{await navigator.share({files});return'shared'}catch(e){if((e as Error).name==='AbortError')return'cancelled'}}
 await saveFile(filename,data);return Capacitor.isNativePlatform()?'shared':'saved'}
