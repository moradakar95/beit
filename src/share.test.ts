import {it,expect,vi} from 'vitest'
import {shareFile} from './persist'
it('uses the share sheet when files can be shared, and respects cancel',async()=>{
 const share=vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(Object.assign(new Error(),{name:'AbortError'}))
 vi.stubGlobal('navigator',{canShare:()=>true,share})
 expect(await shareFile('a.png',new Blob(['x']),'image/png')).toBe('shared')
 expect(await shareFile('a.png',new Blob(['x']),'image/png')).toBe('cancelled')})
