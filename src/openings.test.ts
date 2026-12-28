import {describe,it,expect} from 'vitest'
import {fit,pieces} from './openings'
const w={id:'w',a:{x:0,y:0},b:{x:400,y:0},thickness:20,height:280}
const door={id:'d',kind:'door' as const,wallId:'w',offset:200,width:90,height:210,sill:0}
describe('openings',()=>{
 it('clamps inside the wall',()=>expect(fit(w,[],90,0)).toBe(45))
 it('avoids overlap',()=>expect(fit(w,[door],90,210)).toBe(290))
 it('refuses when full',()=>expect(fit(w,[door],200,200)).toBeNull())
 it('door leaves two sides and a lintel',()=>expect(pieces(w,[door]).map(p=>[p.from,p.to,p.y0,p.y1])).toEqual([[-10,155,0,280],[155,245,210,280],[245,410,0,280]]))
 it('window adds sill and glass',()=>{const r=pieces(w,[{...door,kind:'window',sill:90,height:120}]);expect(r).toHaveLength(5);expect(r.filter(p=>p.glass)).toHaveLength(1)})
})
