import {describe,it,expect} from 'vitest'
import {roomWalls,pickDir} from './Present'
import {detectRooms} from './rooms'
import type {Project,Wall} from './model'

const wall=(id:string,ax:number,ay:number,bx:number,by:number):Wall=>({id,a:{x:ax,y:ay},b:{x:bx,y:by},thickness:12,height:280})
// 400x300 room, plus a second room to the east so the middle wall is shared
const walls:Wall[]=[
 wall('n',0,0,400,0),wall('e1',400,0,700,0),wall('e2',700,0,700,300),
 wall('s2',700,300,400,300),wall('mid',400,0,400,300),wall('s1',400,300,0,300),wall('w',0,300,0,0)]
const base:Project={walls,openings:[],furniture:[],rooms:[]}
const rooms=detectRooms(walls)
const room0=rooms.find(r=>r.points.some(q=>q.x===0&&q.y===0))!
const room1=rooms.find(r=>r.points.some(q=>q.x===700&&q.y===0))!

describe('room show',()=>{
 it('finds the four walls around a room',()=>{
  const ids=roomWalls(room0,walls).map(w=>w.id).sort()
  expect(ids).toEqual(['mid','n','s1','w'])
 })
 it('finds the walls of the neighbouring room too',()=>{
  const ids=roomWalls(room1,walls).map(w=>w.id).sort()
  expect(ids).toEqual(['e1','e2','mid','s2'])
 })
 it('looks from a corner, never straight down an axis',()=>{
  const d=pickDir(base,room0,{x0:0,x1:400,y0:0,y1:300})
  expect(Math.abs(d[0])).toBe(1)
  expect(Math.abs(d[1])).toBe(1)
 })
 it('keeps a painting out of the near walls: camera moves to the other side',()=>{
  // painting on the north wall (y = 0)
  const p:Project={...base,furniture:[{id:'a',model:'artBig',x:200,y:7.5,rotation:0,w:140,d:3,h:90,z:130}]}
  const d=pickDir(p,room0,{x0:0,x1:400,y0:0,y1:300})
  const northNear=d[1]>0 // camera at +y means the north wall is the far one
  expect(northNear).toBe(true)
 })
 it('turns away from a tall wardrobe standing near a wall',()=>{
  const p:Project={...base,furniture:[{id:'w1',model:'wardrobe',x:200,y:26,rotation:0,w:180,d:60,h:220}]}
  const d=pickDir(p,room0,{x0:0,x1:400,y0:0,y1:300})
  expect(d[1]).toBe(1)
 })
})
