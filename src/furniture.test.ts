import {describe,it,expect} from 'vitest'
import {corners,overlap,snapToWall,collides} from './furniture'
const wall={id:'w',a:{x:0,y:0},b:{x:400,y:0},thickness:20,height:280}
const f={id:'f',model:'sofa',x:200,y:65,rotation:90,w:200,d:90,h:80}
describe('furniture',()=>{
 it('detects overlap but not touching',()=>{const a=corners(0,0,100,100,0);expect(overlap(a,corners(50,0,100,100,45))).toBe(true);expect(overlap(a,corners(100,0,100,100,0))).toBe(false)})
 it('snaps flush with back to the wall',()=>expect(snapToWall(f,[wall])).toMatchObject({x:200,y:55,rotation:0}))
 it('faces the other way below the wall',()=>expect(snapToWall({...f,y:-60},[wall])).toMatchObject({y:-55,rotation:180}))
 it('stays put far from walls',()=>expect(snapToWall({...f,y:200},[wall]).y).toBe(200))
 it('flush is not a collision, inside the wall is',()=>{expect(collides({...f,y:55,rotation:0},[],[wall])).toBe(false);expect(collides({...f,y:30,rotation:0},[],[wall])).toBe(true)})
})
