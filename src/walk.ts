import type {Project,Pt} from './model'
import {dist,project,inside} from './geometry'
import {pieces} from './openings'
import type {Room} from './rooms'
export const R=20 // body radius, cm
export function blocked(q:Pt,p:Project){
 for(const w of p.walls){const L=dist(w.a,w.b),at=(d:number)=>({x:w.a.x+(w.b.x-w.a.x)*d/L,y:w.a.y+(w.b.y-w.a.y)*d/L})
  for(const s of pieces(w,p.openings))if(s.y0<100&&dist(q,project(q,at(s.from),at(s.to)))<w.thickness/2+R)return true}
 return p.furniture.some(f=>{const a=f.rotation*Math.PI/180,dx=q.x-f.x,dy=q.y-f.y
  return Math.abs(dx*Math.cos(a)+dy*Math.sin(a))<f.w/2+R&&Math.abs(dy*Math.cos(a)-dx*Math.sin(a))<f.d/2+R})}
/** Move in small steps, sliding along whatever is hit. */
export function move(q:Pt,dx:number,dy:number,p:Project):Pt{
 const n=Math.ceil(Math.hypot(dx,dy)/5)||1
 for(let i=0;i<n;i++){const x={x:q.x+dx/n,y:q.y},y0=blocked(x,p)?q:x,y={x:y0.x,y:y0.y+dy/n};q=blocked(y,p)?y0:y}
 return q}
export function freeSpot(c:Pt,poly:Pt[],p:Project):Pt{
 for(let r=0;r<600;r+=20)for(let a=0;a<6.28;a+=.4){const q={x:c.x+r*Math.cos(a),y:c.y+r*Math.sin(a)};if(inside(q,poly)&&!blocked(q,p))return q}
 return c}
/** Inner-face panels of one room, so a shared wall can differ on each side. Lengths in cm. */
export function skin(room:Room,p:Project){
 return room.points.flatMap((a,i)=>{const b=room.points[(i+1)%room.points.length],L=dist(a,b),ux=(b.x-a.x)/L,uy=(b.y-a.y)/L
  const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2},w=p.walls.find(w=>dist(m,project(m,w.a,w.b))<2);if(!w)return[]
  const wl=dist(w.a,w.b),off=w.thickness/2+.5
  return pieces(w,p.openings).filter(s=>!s.glass).flatMap(s=>{
   const t=[s.from,s.to].map(d=>(w.a.x+(w.b.x-w.a.x)*d/wl-a.x)*ux+(w.a.y+(w.b.y-w.a.y)*d/wl-a.y)*uy).sort((x,y)=>x-y)
   const from=Math.max(0,t[0]),to=Math.min(L,t[1]);if(to-from<.1)return[]
   const c=(from+to)/2
   return[{x:a.x+ux*c-uy*off,y:a.y+uy*c+ux*off,len:to-from,y0:s.y0,y1:s.y1,angle:Math.atan2(uy,ux)}]})})}
