import type {Furniture,Pt,Wall} from './model'
import {dist,project,inside} from './geometry'
import {catalog} from './catalog'
/** Wall-hung pieces (paintings, mirrors) sit inside the wall line by design. */
export const isArt=(f:{model:string})=>!!catalog[f.model]?.art
export function corners(x:number,y:number,w:number,d:number,deg:number):Pt[]{
 const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
 return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>({x:x+i*w/2*c-j*d/2*s,y:y+i*w/2*s+j*d/2*c}))}
/** Separating-axis test; touching within 1 cm is not an overlap. */
export function overlap(p:Pt[],q:Pt[]){
 return![p,q].some(poly=>poly.some((a,i)=>{const b=poly[(i+1)%4],l=dist(a,b)||1,n={x:(a.y-b.y)/l,y:(b.x-a.x)/l}
  const pr=(s:Pt[])=>s.map(v=>v.x*n.x+v.y*n.y),u=pr(p),v=pr(q)
  return Math.min(Math.max(...u),Math.max(...v))-Math.max(Math.min(...u),Math.min(...v))<=1}))}
const rect=(f:Furniture)=>corners(f.x,f.y,f.w,f.d,f.rotation)
const wallRect=(w:Wall)=>corners((w.a.x+w.b.x)/2,(w.a.y+w.b.y)/2,dist(w.a,w.b),w.thickness,Math.atan2(w.b.y-w.a.y,w.b.x-w.a.x)*180/Math.PI)
export const collides=(f:Furniture,all:Furniture[],walls:Wall[])=>
 all.some(o=>o.id!==f.id&&!(isArt(f)&&isArt(o))&&overlap(rect(f),rect(o)))||(!isArt(f)&&walls.some(w=>overlap(rect(f),wallRect(w))))
/** Turn the back to a nearby wall and sit flush against it. */export function snapToWall<T extends Furniture>(f:T,walls:Wall[],tol=25):T{
 let best=f,bd=tol
 for(const w of walls){const q=project(f,w.a,w.b),l=dist(f,q);if(!l)continue
  const reach=f.d/2+w.thickness/2,gap=Math.abs(l-reach),nx=(f.x-q.x)/l,ny=(f.y-q.y)/l
  if(gap<=bd){bd=gap;best={...f,x:q.x+nx*reach,y:q.y+ny*reach,rotation:(Math.round(Math.atan2(-nx,ny)*180/Math.PI)+360)%360}}}
 return best}

/** Hang a piece on the room side of the nearest wall, never on its outer face. */
export function hangInside<T extends Furniture>(f:T,walls:Wall[],rooms:Pt[][]):T{
 const snapped=snapToWall(f,walls,1e9)
 if(!rooms.length)return snapped
 let best=snapped,bd=Infinity
 for(const w of walls){const q=project(snapped,w.a,w.b),l=dist(snapped,q);if(!l)continue
  const reach=snapped.d/2+w.thickness/2,nx=(snapped.x-q.x)/l,ny=(snapped.y-q.y)/l
  for(const s of [1,-1]){const c={x:q.x+nx*reach*s,y:q.y+ny*reach*s}
   if(!rooms.some(r=>inside({x:c.x+nx*20*s,y:c.y+ny*20*s},r)))continue
   const gap=Math.hypot(c.x-snapped.x,c.y-snapped.y)
   if(gap<bd){bd=gap;best={...snapped,x:c.x,y:c.y,rotation:(Math.round(Math.atan2(-nx*s,ny*s)*180/Math.PI)+360)%360}}}}
 return best}
