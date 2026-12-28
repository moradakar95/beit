import {uid,type Project,type Pt,type Wall} from './model'
import {dist,project,labelPoint,inside} from './geometry'
import {detectRooms} from './rooms'
/** Keep openings inside their walls and room names inside their rooms after walls move. */
function settle(p:Project,walls:Wall[]):Project{
 const a=detectRooms(p.walls),b=detectRooms(walls)
 return{...p,walls,openings:p.openings.map(o=>{const w=walls.find(w=>w.id===o.wallId)!,L=dist(w.a,w.b),width=Math.min(o.width,L)
   return{...o,width,offset:Math.max(width/2,Math.min(L-width/2,o.offset))}}),
  rooms:p.rooms.map(m=>{const i=a.findIndex(r=>inside(m.anchor,r.points));return i>=0&&a.length===b.length?{...m,anchor:labelPoint(b[i].points)}:m})}}
export function moveCorner(p:Project,from:Pt,to:Pt):Project{
 const q={x:Math.round(to.x/10)*10,y:Math.round(to.y/10)*10},f=(e:Pt)=>dist(e,from)<1?q:e
 const walls=p.walls.map(w=>({...w,a:f(w.a),b:f(w.b)}))
 return walls.some(w=>dist(w.a,w.b)<30)?p:settle(p,walls)}
/** Slide a wall sideways by the sideways part of (dx,dy); joined walls stretch with it. */
export function pushWall(p:Project,id:string,dx:number,dy:number,grid=10):Project{
 const w=p.walls.find(w=>w.id===id);if(!w)return p
 const L=dist(w.a,w.b),nx=-(w.b.y-w.a.y)/L,ny=(w.b.x-w.a.x)/L,d=Math.round((dx*nx+dy*ny)/grid)*grid
 const f=(e:Pt)=>dist(e,project(e,w.a,w.b))<1?{x:e.x+nx*d,y:e.y+ny*d}:e
 const walls=p.walls.map(o=>({...o,a:f(o.a),b:f(o.b)}))
 return!d||walls.some(o=>dist(o.a,o.b)<30)?p:settle(p,walls)}
export const wallOn=(walls:Wall[],a:Pt,b:Pt)=>{const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};return walls.find(w=>dist(m,project(m,w.a,w.b))<2)}
export const bounds=(pts:Pt[])=>{const x=pts.map(q=>q.x),y=pts.map(q=>q.y);return{x0:Math.min(...x),x1:Math.max(...x),y0:Math.min(...y),y1:Math.max(...y)}}
/** Set a room's width ('x') or depth ('y') by sliding its right or bottom wall. */
export function sizeRoom(p:Project,points:Pt[],axis:'x'|'y',size:number):Project{
 const b=bounds(points),max=axis==='x'?b.x1:b.y1,min=axis==='x'?b.x0:b.y0
 for(let i=0;i<points.length;i++){const s=points[i],t=points[(i+1)%points.length]
  if(Math.abs(s[axis]-max)<1&&Math.abs(t[axis]-max)<1){const w=wallOn(p.walls,s,t),d=size-(max-min)
   if(w)return pushWall(p,w.id,axis==='x'?d:0,axis==='y'?d:0,1)}}
 return p}
/** A 400×300 room: shares the right-most vertical wall if there is one, else stands alone. */
export function addRoom(p:Project):{p:Project;at:Pt}{
 const b=p.walls.length?bounds(p.walls.flatMap(w=>[w.a,w.b])):null
 const side=b&&p.walls.find(w=>Math.abs(w.a.x-b.x1)<1&&Math.abs(w.b.x-b.x1)<1)
 const x=side?b!.x1:b?b.x1+100:0,y0=side?Math.min(side.a.y,side.b.y):b?b.y0:0,y1=side?Math.max(side.a.y,side.b.y):y0+300
 const c=[{x,y:y0},{x:x+400,y:y0},{x:x+400,y:y1},{x,y:y1}]
 const walls=c.slice(0,side?3:4).map((a,i)=>({id:uid(),a,b:c[(i+1)%4],thickness:15,height:280}))
 return{p:{...p,walls:[...p.walls,...walls]},at:{x:x+200,y:(y0+y1)/2}}}
const edges=(p:Project,pts:Pt[])=>pts.flatMap((a,i)=>wallOn(p.walls,a,pts[(i+1)%pts.length])?.id??[])
/** Delete a room's walls, keeping any it shares with a neighbour. */
export function deleteRoom(p:Project,i:number):Project{
 const rooms=detectRooms(p.walls),others=new Set(rooms.flatMap((r,j)=>j===i?[]:edges(p,r.points)))
 const gone=new Set(edges(p,rooms[i].points).filter(id=>!others.has(id)))
 return{...p,walls:p.walls.filter(w=>!gone.has(w.id)),openings:p.openings.filter(o=>!gone.has(o.wallId)),rooms:p.rooms.filter(m=>!inside(m.anchor,rooms[i].points))}}
/** Move a free-standing room with its furniture; null if it is joined to other walls. */
export function moveRoom(p:Project,i:number,to:Pt):Project|null{
 const pts=detectRooms(p.walls)[i].points,own=new Set(edges(p,pts)),mine=p.walls.filter(w=>own.has(w.id))
 const touches=(a:Wall,b:Wall)=>[a.a,a.b].some(e=>dist(e,project(e,b.a,b.b))<1)
 if(p.walls.some(o=>!own.has(o.id)&&mine.some(w=>touches(o,w)||touches(w,o))))return null
 const c=labelPoint(pts),dx=Math.round((to.x-c.x)/10)*10,dy=Math.round((to.y-c.y)/10)*10
 const f=<T extends Pt>(e:T):T=>({...e,x:e.x+dx,y:e.y+dy})
 return{...p,walls:p.walls.map(w=>own.has(w.id)?{...w,a:f(w.a),b:f(w.b)}:w),
  furniture:p.furniture.map(x=>inside(x,pts)?f(x):x),rooms:p.rooms.map(m=>inside(m.anchor,pts)?{...m,anchor:f(m.anchor)}:m)}}
