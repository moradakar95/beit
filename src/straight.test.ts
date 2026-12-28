import {it,expect} from 'vitest'
import {straight} from './geometry'
const a={x:0,y:0}
it('locks horizontal and vertical, leaves real diagonals',()=>{
 expect(straight(a,{x:398,y:37},[])).toEqual({x:400,y:0})
 expect(straight(a,{x:-22,y:301},[])).toEqual({x:0,y:300})
 expect(straight(a,{x:200,y:200},[])).toEqual({x:200,y:200})})
it('lines up with an existing corner',()=>expect(straight(a,{x:404,y:5},[{id:'w',a:{x:397,y:300},b:{x:0,y:300},thickness:15,height:280}]).x).toBe(397))
