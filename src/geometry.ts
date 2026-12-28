import type {Pt,Wall} from './model'
export const dist=(a:Pt,b:Pt)=>Math.hypot(b.x-a.x,b.y-a.y)
export const project=(p:Pt,a:Pt,b:Pt)=>{const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy
 const t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l)):0;return{x:a.x+t*dx,y:a.y+t*dy}}
export function snap(p:Pt,walls:Wall[],tol=20,grid=10):Pt{
 let best:Pt|null=null,d=tol
 for(const w of walls)for(const e of[w.a,w.b])if(dist(p,e)<=d){d=dist(p,e);best=e}
 if(best)return{...best}
 d=tol
 for(const w of walls){const q=project(p,w.a,w.b);if(dist(p,q)<=d){d=dist(p,q);best=q}}
 if(best)return{x:Math.round(best.x),y:Math.round(best.y)}
 return{x:Math.round(p.x/grid)*grid,y:Math.round(p.y/grid)*grid}
}
export const area=(p:Pt[])=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.y-b.x*a.y},0)/2
export function inside(p:Pt,poly:Pt[]){let r=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j]
  if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)r=!r}
 return r}
/** A point guaranteed to be inside the polygon (works for L shapes). */
export function labelPoint(poly:Pt[]):Pt{
 const c={x:poly.reduce((s,p)=>s+p.x,0)/poly.length,y:poly.reduce((s,p)=>s+p.y,0)/poly.length}
 if(inside(c,poly))return c
 const y=c.y+0.37,xs:number[]=[]
 poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length];if((a.y>y)!==(b.y>y))xs.push(a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y))})
 xs.sort((a,b)=>a-b)
 let best={x:c.x,y},w=0
 for(let i=0;i+1<xs.length;i+=2)if(xs[i+1]-xs[i]>w){w=xs[i+1]-xs[i];best={x:(xs[i]+xs[i+1])/2,y}}
 return best}
/** Like snap, but locks a wall drawn within ~12° of horizontal or vertical. */
export function straight(a:Pt,p:Pt,walls:Wall[],tol=20):Pt{
 const ends=walls.flatMap(w=>[w.a,w.b]),end=ends.find(e=>dist(p,e)<=tol/2)
 if(end)return{...end}
 const dx=Math.abs(p.x-a.x),dy=Math.abs(p.y-a.y),k=Math.tan(12*Math.PI/180)
 const axis=dy<=dx*k?'x':dx<=dy*k?'y':null
 if(!axis)return snap(p,walls,tol)
 const near=ends.map(e=>e[axis]).filter(v=>Math.abs(v-p[axis])<=tol).sort((m,n)=>Math.abs(m-p[axis])-Math.abs(n-p[axis]))[0]
 const v=near??Math.round(p[axis]/10)*10
 return axis==='x'?{x:v,y:a.y}:{x:a.x,y:v}}
