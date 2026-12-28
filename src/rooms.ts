import type {Pt,Wall} from './model'
import {area,dist,project} from './geometry'
export type Room={points:Pt[];area:number} // area in m², to wall centrelines
export function detectRooms(walls:Wall[],tol=1):Room[]{
 const nodes:Pt[]=[]
 const node=(p:Pt)=>{let i=nodes.findIndex(n=>dist(n,p)<=tol);if(i<0)i=nodes.push(p)-1;return i}
 const adj=new Map<number,Set<number>>()
 const link=(a:number,b:number)=>{if(a===b)return;(adj.get(a)??adj.set(a,new Set()).get(a)!).add(b);(adj.get(b)??adj.set(b,new Set()).get(b)!).add(a)}
 // split each wall at crossings and T-junctions
 for(const w of walls){
  const cuts=[w.a,w.b]
  for(const o of walls){if(o===w)continue
   for(const e of[o.a,o.b])if(dist(e,project(e,w.a,w.b))<=tol)cuts.push(e)
   const r={x:w.b.x-w.a.x,y:w.b.y-w.a.y},s={x:o.b.x-o.a.x,y:o.b.y-o.a.y},den=r.x*s.y-r.y*s.x
   if(!den)continue
   const q={x:o.a.x-w.a.x,y:o.a.y-w.a.y},t=(q.x*s.y-q.y*s.x)/den,u=(q.x*r.y-q.y*r.x)/den
   if(t>0&&t<1&&u>0&&u<1)cuts.push({x:w.a.x+t*r.x,y:w.a.y+t*r.y})}
  cuts.sort((p,q)=>dist(w.a,p)-dist(w.a,q))
  const ids=cuts.map(node);ids.slice(1).forEach((b,i)=>link(ids[i],b))
 }
 // prune dangling walls
 for(let again=true;again;){again=false
  for(const[n,s]of adj)if(s.size<2){s.forEach(m=>adj.get(m)!.delete(n));adj.delete(n);again=true}}
 const order=new Map([...adj].map(([n,s])=>[n,[...s].sort((a,b)=>
  Math.atan2(nodes[a].y-nodes[n].y,nodes[a].x-nodes[n].x)-Math.atan2(nodes[b].y-nodes[n].y,nodes[b].x-nodes[n].x))]))
 const seen=new Set<string>(),rooms:Room[]=[]
 for(const[start,ns]of order)for(const first of ns){
  let u=start,v=first;const face:Pt[]=[]
  while(!seen.has(u+'>'+v)){seen.add(u+'>'+v);face.push(nodes[u])
   const o=order.get(v)!;const next=o[(o.indexOf(u)-1+o.length)%o.length];u=v;v=next}
  const a=area(face);if(a>100)rooms.push({points:face,area:a/10000})
 }
 return rooms
}
