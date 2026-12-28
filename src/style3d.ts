import {CanvasTexture,Color,RepeatWrapping,SRGBColorSpace} from 'three'
import type {RoomMeta} from './model'
export const floors={wood:['خشب','Wood'],tile:['بلاط','Tile'],marble:['رخام','Marble'],carpet:['سجاد','Carpet']} as const
export const tones={neutral:['#ffffff','أبيض','Neutral'],warm:['#ffdfae','دافئ','Warm'],cool:['#d5e6ff','بارد','Cool']} as const
export const paints=['#f3efe8','#e6d3b3','#b9cdbb','#a9c3d9','#dcb0a2','#8d8f98']
export const lit=(hex:string,m?:RoomMeta)=>new Color(hex).multiply(new Color(tones[(m?.tone??'neutral') as keyof typeof tones][0])).multiplyScalar(m?.light??1)
const cache=new Map<string,CanvasTexture>()
/** One texture tile covers 1 m × 1 m. */
export function floorTex(kind='wood'){
 let t=cache.get(kind);if(t)return t
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!
 const fill=(col:string,x=0,y=0,w=256,h=256)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 if(kind==='wood'){fill('#b58a5a');for(let i=0;i<6;i++){fill(i%2?'#a97e50':'#bd9363',0,i*43,256,42);fill('#7d5a37',(i*97)%256,i*43,2,42)}}
 else if(kind==='tile'){fill('#9aa0a3');for(const x of[0,128])for(const y of[0,128])fill('#d9dcdb',x+2,y+2,124,124)}
 else if(kind==='marble'){fill('#e9e6e1');g.strokeStyle='#b7b2ab';for(let i=0;i<5;i++){g.beginPath();g.moveTo(0,i*60);g.bezierCurveTo(80,i*20,160,i*90,256,i*60);g.stroke()}}
 else{fill('#7b6f8c');for(let i=0;i<1800;i++)fill(i%2?'#877b98':'#6f6480',(i*89)%256,(i*151)%251,3,3)}
 t=new CanvasTexture(c);t.wrapS=t.wrapT=RepeatWrapping;t.colorSpace=SRGBColorSpace;cache.set(kind,t);return t}
