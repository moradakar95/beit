import {create} from 'zustand'
import {empty,uid,type Project,type Pt,type Wall,type Opening,type Furniture} from './model'
import {fit} from './openings'
import {dist} from './geometry'
type S={p:Project;past:Project[];future:Project[]
 commit:(p:Project)=>void;undo:()=>void;redo:()=>void
 addWall:(a:Pt,b:Pt)=>void;editWall:(id:string,v:{length?:number;thickness?:number;height?:number})=>void
 removeWall:(id:string)=>void
 addOpening:(kind:Opening['kind'],wallId:string)=>string|null
 editOpening:(id:string,v:Partial<Pick<Opening,'offset'|'width'|'height'|'sill'>>)=>void
 removeOpening:(id:string)=>void
 putF:(f:Furniture)=>void;removeF:(id:string)=>void}
const same=(a:Pt,b:Pt)=>dist(a,b)<1
export const useStore=create<S>((set,get)=>({p:empty,past:[],future:[],
 commit:p=>set(s=>({p,past:[...s.past,s.p].slice(-100),future:[]})),
 undo:()=>set(s=>s.past.length?{p:s.past[s.past.length-1],past:s.past.slice(0,-1),future:[s.p,...s.future]}:s),
 redo:()=>set(s=>s.future.length?{p:s.future[0],past:[...s.past,s.p],future:s.future.slice(1)}:s),
 addWall:(a,b)=>{if(dist(a,b)<10)return;const{p,commit}=get()
  commit({...p,walls:[...p.walls,{id:uid(),a,b,thickness:15,height:280}]})},
 editWall:(id,v)=>{const{p,commit}=get(),w=p.walls.find(w=>w.id===id);if(!w)return
  let walls:Wall[]=p.walls.map(x=>x.id===id?{...x,thickness:v.thickness??x.thickness,height:v.height??x.height}:x)
  if(v.length&&v.length>=10){const k=v.length/dist(w.a,w.b),old=w.b,nb={x:w.a.x+(w.b.x-w.a.x)*k,y:w.a.y+(w.b.y-w.a.y)*k}
   walls=walls.map(x=>({...x,a:same(x.a,old)?nb:x.a,b:same(x.b,old)?nb:x.b}))}
  commit({...p,walls})},
 addOpening:(kind,wallId)=>{const{p,commit}=get(),w=p.walls.find(w=>w.id===wallId);if(!w)return null
  const d=kind==='door'?{width:90,height:210,sill:0}:{width:120,height:120,sill:90}
  const offset=fit(w,p.openings,d.width,dist(w.a,w.b)/2);if(offset===null)return null
  const id=uid();commit({...p,openings:[...p.openings,{id,kind,wallId,offset,...d}]});return id},
 editOpening:(id,v)=>{const{p,commit}=get(),o=p.openings.find(o=>o.id===id),w=p.walls.find(w=>w.id===o?.wallId);if(!o||!w)return
  const n={...o,...v},offset=fit(w,p.openings,n.width,n.offset,id);if(offset===null)return
  commit({...p,openings:p.openings.map(x=>x.id===id?{...n,offset}:x)})},
 removeOpening:id=>{const{p,commit}=get();commit({...p,openings:p.openings.filter(o=>o.id!==id)})},
 putF:f=>{const{p,commit}=get();commit({...p,furniture:p.furniture.some(x=>x.id===f.id)?p.furniture.map(x=>x.id===f.id?f:x):[...p.furniture,f]})},
 removeF:id=>{const{p,commit}=get();commit({...p,furniture:p.furniture.filter(f=>f.id!==id)})},
 removeWall:id=>{const{p,commit}=get();commit({...p,walls:p.walls.filter(w=>w.id!==id),openings:p.openings.filter(o=>o.wallId!==id)})}
}))
