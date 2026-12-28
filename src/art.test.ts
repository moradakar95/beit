import {describe,it,expect} from 'vitest'
import {hangInside,snapToWall,collides,isArt} from './furniture'
import {inside} from './geometry'
import type {Furniture,Pt,Wall} from './model'

// 400x400 cm room, walls 20 cm thick on the centrelines, so the inner faces are at 10 cm.
const T=20
const walls:Wall[]=[
 {id:'n',a:{x:0,y:0},b:{x:400,y:0},thickness:T,height:280},
 {id:'s',a:{x:0,y:400},b:{x:400,y:400},thickness:T,height:280},
 {id:'w',a:{x:0,y:0},b:{x:0,y:400},thickness:T,height:280},
 {id:'e',a:{x:400,y:0},b:{x:400,y:400},thickness:T,height:280},
]
const room:Pt[]=[{x:0,y:0},{x:400,y:0},{x:400,y:400},{x:0,y:400}]
const rooms=[room]
const reach=T/2+1.5 // wall half thickness + half the 3 cm art depth
const art=(x:number,y:number,rotation=0):Furniture=>({id:'a',model:'artBig',x,y,rotation,w:150,d:3,h:100,z:120})

describe('wall art hangs on the room side',()=>{
 it('pulls a painting dropped outside the top wall back inside',()=>{
  const p=hangInside(art(200,-60),walls,rooms)
  expect(p.y).toBeCloseTo(reach,6)
  expect(p.rotation).toBe(0)
  expect(inside({x:p.x,y:p.y},room)).toBe(true)
 })
 it('keeps a painting dropped inside the top wall inside',()=>{
  const p=hangInside(art(200,40),walls,rooms)
  expect(p.y).toBeCloseTo(reach,6)
  expect(inside({x:p.x,y:p.y},room)).toBe(true)
 })
 it('handles the bottom wall from outside',()=>{
  const p=hangInside(art(200,470),walls,rooms)
  expect(p.y).toBeCloseTo(400-reach,6)
  expect(p.rotation).toBe(180)
  expect(inside({x:p.x,y:p.y},room)).toBe(true)
 })
 it('handles the left wall from outside',()=>{
  const p=hangInside(art(-70,200),walls,rooms)
  expect(p.x).toBeCloseTo(reach,6)
  expect(inside({x:p.x,y:p.y},room)).toBe(true)
 })
 it('handles the right wall from outside',()=>{
  const p=hangInside(art(470,200),walls,rooms)
  expect(p.x).toBeCloseTo(400-reach,6)
  expect(inside({x:p.x,y:p.y},room)).toBe(true)
 })
 it('stays inside near a corner approached from outside',()=>{
  const p=hangInside(art(390,-55),walls,rooms)
  expect(inside({x:p.x,y:p.y},room)).toBe(true)
  expect(p.y).toBeCloseTo(reach,6)
 })
 it('sits flush at the wall face for every approach',()=>{
  for(const a of [art(200,-60),art(200,40),art(470,200),art(-70,200),art(200,470)]){
   const p=hangInside(a,walls,rooms)
   const d=Math.min(...walls.map(w=>Math.hypot(p.x-((w.a.x+w.b.x)/2),p.y-((w.a.y+w.b.y)/2))))
   expect(d).toBeGreaterThanOrEqual(reach-1)
   expect(d).toBeLessThanOrEqual(reach+200)
   expect(inside({x:p.x,y:p.y},room)).toBe(true)
  }
 })
 it('keeps the piece size and hanging height',()=>{
  const p=hangInside(art(470,200),walls,rooms)
  expect(p).toMatchObject({w:150,d:3,h:100,z:120,model:'artBig'})
 })
 it('falls back to the old snap when no room is detected',()=>{
  expect(hangInside(art(470,200),walls,[])).toMatchObject({x:400+reach,y:200})
 })
 it('knows which catalog entries are art',()=>{
  expect(isArt({model:'artBig'})).toBe(true)
  expect(isArt({model:'sofa'})).toBe(false)
 })
 it('does not collide art with the wall it hangs on',()=>{
  const p=hangInside(art(470,200),walls,rooms)
  expect(collides(p,[],[...walls])).toBe(false)
 })
})
