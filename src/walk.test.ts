import {describe,it,expect} from 'vitest'
import {move,skin} from './walk'
import {detectRooms} from './rooms'
const w=(id:string,x1:number,y1:number,x2:number,y2:number)=>({id,a:{x:x1,y:y1},b:{x:x2,y:y2},thickness:20,height:280})
const p={walls:[w('t',0,0,400,0),w('r',400,0,400,300),w('b',400,300,0,300),w('l',0,300,0,0)],openings:[],furniture:[],rooms:[]}
const door={id:'d',kind:'door' as const,wallId:'r',offset:150,width:90,height:210,sill:0}
const mid={x:200,y:150}
describe('walk',()=>{
 it('stops at a wall',()=>{const q=move(mid,500,0,p);expect(q.x).toBeGreaterThan(360);expect(q.x).toBeLessThanOrEqual(370)})
 it('passes through a door',()=>expect(move(mid,500,0,{...p,openings:[door]}).x).toBeGreaterThan(600))
 it('is stopped by a window',()=>expect(move(mid,500,0,{...p,openings:[{...door,kind:'window' as const,sill:90,height:120}]}).x).toBeLessThanOrEqual(370))
 it('is stopped by furniture',()=>expect(move(mid,150,0,{...p,furniture:[{id:'f',model:'sofa',x:300,y:150,rotation:0,w:60,d:60,h:80}]}).x).toBeLessThanOrEqual(250))
 it('paints inner faces',()=>{const s=skin(detectRooms(p.walls)[0],p);expect(s).toHaveLength(4);for(const q of s){expect(q.x).toBeGreaterThan(0);expect(q.x).toBeLessThan(400);expect(q.y).toBeGreaterThan(0);expect(q.y).toBeLessThan(300)}})
})
