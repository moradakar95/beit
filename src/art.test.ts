import {describe,it,expect} from 'vitest'
import {hangInside} from './furniture'
import {inside} from './geometry'
import type {Wall,Pt,Furniture} from './model'
const room:Pt[]=[{x:0,y:0},{x:400,y:0},{x:400,y:400},{x:0,y:400}]
const walls:Wall[]=[
 {id:'top',a:{x:0,y:0},b:{x:400,y:0},thickness:15,height:280},
 {id:'right',a:{x:400,y:0},b:{x:400,y:400},thickness:15,height:280},
 {id:'bottom',a:{x:400,y:400},b:{x:0,y:400},thickness:15,height:280},
 {id:'left',a:{x:0,y:400},b:{x:0,y:0},thickness:15,height:280},
]
const art=(x:number,y:number):Furniture=>({id:'a',model:'artBig',x,y,w:160,d:3,h:90,rotation:0,z:120,color:'#d9a13b'})
describe('wall art hangs on the room side',()=>{
 const spots=[[200,-40],[200,440],[-40,200],[440,200],[200,20],[200,380],[30,200],[370,200],[210,60],[60,210]]
 it.each(spots)('from (%i,%i) it ends up inside the room',(x,y)=>{
  const f=hangInside(art(x,y),walls,[room])
  expect(inside({x:f.x,y:f.y},room)).toBe(true)
 })
 it('keeps the frame against the wall face, not floating in the room',()=>{
  const f=hangInside(art(200,-40),walls,[room])
  expect(f.y).toBeCloseTo(9,0)
  expect(f.rotation).toBe(0)
 })
})
