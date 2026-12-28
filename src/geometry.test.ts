import {describe,it,expect} from 'vitest'
import {detectRooms} from './rooms'
import {snap,labelPoint,inside} from './geometry'
import {useStore} from './store'
const w=(x1:number,y1:number,x2:number,y2:number)=>({id:`${x1},${y1},${x2},${y2}`,a:{x:x1,y:y1},b:{x:x2,y:y2},thickness:15,height:280})
const box=[w(0,0,400,0),w(400,0,400,300),w(400,300,0,300),w(0,300,0,0)]
const areas=(x:ReturnType<typeof w>[])=>detectRooms(x).map(r=>r.area).sort((a,b)=>a-b)
describe('rooms',()=>{
 it('closed box',()=>expect(areas(box)).toEqual([12]))
 it('open shape',()=>expect(areas(box.slice(0,3))).toEqual([]))
 it('T-junction divider',()=>expect(areas([...box,w(100,0,100,300)])).toEqual([3,9]))
 it('crossing walls',()=>expect(areas([...box,w(200,-50,200,350),w(-50,150,450,150)])).toEqual([3,3,3,3]))
 it('dangling wall ignored',()=>expect(areas([...box,w(0,0,100,100)])).toEqual([12]))
 it('label inside U shape',()=>{const u=[[0,0],[100,0],[100,300],[200,300],[200,0],[300,0],[300,400],[0,400]].map(([x,y])=>({x,y}));expect(inside(labelPoint(u),u)).toBe(true)})
})
describe('snap and store',()=>{
 it('endpoint, then wall, then grid',()=>{expect(snap({x:8,y:6},box)).toEqual({x:0,y:0});expect(snap({x:203,y:9},box)).toEqual({x:203,y:0});expect(snap({x:203,y:148},box)).toEqual({x:200,y:150})})
 it('exact length keeps corners joined; undo',()=>{const s=useStore.getState();s.commit({walls:box,openings:[],furniture:[],rooms:[]})
  useStore.getState().editWall(box[0].id,{length:500});expect(useStore.getState().p.walls[1].a.x).toBe(500)
  useStore.getState().undo();expect(useStore.getState().p.walls[1].a.x).toBe(400)})
})
