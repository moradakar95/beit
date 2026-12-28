import type {Opening,Wall} from './model'
import {dist} from './geometry'
/** Nearest free centre position to `want` (cm from wall.a), or null if it cannot fit. */
export function fit(wall:Wall,all:Opening[],width:number,want:number,selfId=''):number|null{
 const len=dist(wall.a,wall.b),h=width/2
 const others=all.filter(o=>o.wallId===wall.id&&o.id!==selfId)
 const ok=(c:number)=>c>=h&&c<=len-h&&others.every(o=>Math.abs(o.offset-c)>=(o.width+width)/2-.01)
 const c=[Math.max(h,Math.min(len-h,want)),h,len-h,...others.flatMap(o=>[o.offset-o.width/2-h,o.offset+o.width/2+h])].filter(ok)
 return c.length?c.sort((a,b)=>Math.abs(a-want)-Math.abs(b-want))[0]:null
}
export type Piece={from:number;to:number;y0:number;y1:number;glass?:boolean}
/** Solid boxes (and glass panes) left after cutting openings out of a wall. */
export function pieces(wall:Wall,all:Opening[]):Piece[]{
 const len=dist(wall.a,wall.b),H=wall.height,e=wall.thickness/2,out:Piece[]=[]
 let cur=-e
 for(const o of all.filter(o=>o.wallId===wall.id).sort((a,b)=>a.offset-b.offset)){
  const from=Math.max(0,cur,o.offset-o.width/2),to=Math.min(len,o.offset+o.width/2)
  if(to<=from)continue
  const sill=Math.min(o.sill,H),top=Math.min(o.sill+o.height,H)
  if(from>cur)out.push({from:cur,to:from,y0:0,y1:H})
  if(sill>0)out.push({from,to,y0:0,y1:sill})
  if(top<H)out.push({from,to,y0:top,y1:H})
  if(o.kind==='window'&&top>sill)out.push({from,to,y0:sill,y1:top,glass:true})
  cur=to
 }
 out.push({from:cur,to:len+e,y0:0,y1:H})
 return out
}
