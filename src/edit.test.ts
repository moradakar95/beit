import {describe,it,expect} from 'vitest'
import {addRoom,sizeRoom,moveCorner} from './edit'
import {detectRooms} from './rooms'
import {empty} from './model'
const areas=(p:typeof empty)=>detectRooms(p.walls).map(r=>r.area).sort((a,b)=>a-b)
describe('rooms at once',()=>{
 const one=addRoom(empty).p
 it('adds a closed room',()=>expect(areas(one)).toEqual([12]))
 it('second room shares a wall',()=>{const two=addRoom(one).p;expect(two.walls).toHaveLength(7);expect(areas(two)).toEqual([12,12])})
 it('resizes width and depth, keeping it closed',()=>{const r=detectRooms(one.walls)[0].points,w=sizeRoom(one,r,'x',500);expect(areas(w)).toEqual([15]);expect(areas(sizeRoom(w,detectRooms(w.walls)[0].points,'y',400))).toEqual([20])})
 it('drags a corner with both walls attached',()=>expect(areas(moveCorner(one,{x:400,y:300},{x:500,y:300}))).toEqual([13.5]))
})
import {deleteRoom,moveRoom} from './edit'
describe('long press actions',()=>{
 const one=addRoom(empty).p,two=addRoom(one).p
 it('deletes a room but keeps the shared wall',()=>{const r=deleteRoom(two,0);expect(r.walls).toHaveLength(4);expect(areas(r)).toEqual([12])})
 it('moves a free room',()=>{const r=moveRoom(one,0,{x:1000,y:1000})!;expect(areas(r)).toEqual([12]);expect(Math.min(...r.walls.map(w=>w.a.x))).toBe(800)})
 it('refuses to tear a joined room away',()=>expect(moveRoom(two,0,{x:1000,y:1000})).toBeNull())
})
