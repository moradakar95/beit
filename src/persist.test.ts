import {describe,it,expect} from 'vitest'
import {parseFile} from './persist'
const good={app:'beit',name:'x',data:{walls:[{id:'w',a:{x:0,y:0},b:{x:9,y:0},thickness:15,height:280}],openings:[],furniture:[],rooms:[]}}
describe('import',()=>{
 it('accepts an exported file',()=>expect(parseFile(JSON.stringify(good)).data.walls).toHaveLength(1))
 it('rejects broken or foreign files',()=>{for(const bad of['nope','{}',JSON.stringify({...good,data:{...good.data,walls:[{}]}}),JSON.stringify({...good,data:{...good.data,furniture:[{model:'constructor',x:0,y:0,w:1,d:1,h:1,rotation:0}]}})])expect(()=>parseFile(bad)).toThrow()})
})
