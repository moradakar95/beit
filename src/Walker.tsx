import {useFrame} from '@react-three/fiber'
import {useEffect,useRef,type MutableRefObject} from 'react'
import type {Project,Pt} from './model'
import {move} from './walk'
export type Input={x:number;y:number;yaw:number;pitch:number;keys:Set<string>}
export function Walker({p,start,input,onPos}:{p:Project;start:Pt;input:MutableRefObject<Input>;onPos:(q:Pt)=>void}){
 const pos=useRef(start)
 useEffect(()=>{const keys=input.current.keys,d=(e:KeyboardEvent)=>keys.add(e.code),u=(e:KeyboardEvent)=>keys.delete(e.code)
  addEventListener('keydown',d);addEventListener('keyup',u);return()=>{keys.clear();removeEventListener('keydown',d);removeEventListener('keyup',u)}},[input])
 useFrame(({camera},dt)=>{const i=input.current,k=(...c:string[])=>c.some(x=>i.keys.has(x))?1:0
  const f=-i.y+k('KeyW','ArrowUp')-k('KeyS','ArrowDown'),s=i.x+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),v=150*Math.min(dt,.05)
  if(f||s){const sin=Math.sin(i.yaw),cos=Math.cos(i.yaw);pos.current=move(pos.current,(-sin*f+cos*s)*v,(-cos*f-sin*s)*v,p);onPos(pos.current)}
  camera.position.set(pos.current.x/100,1.6,pos.current.y/100);camera.rotation.set(i.pitch,i.yaw,0,'YXZ')})
 return null}
