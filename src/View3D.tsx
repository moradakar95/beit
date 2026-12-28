import {useEffect,useMemo,useRef,type MutableRefObject} from 'react'
import {Canvas,useThree} from '@react-three/fiber'
import {OrbitControls} from '@react-three/drei'
import {Model} from './Model'
import {catalog} from './catalog'
import {Object3D,DoubleSide,Shape,Vector2} from 'three'
import type {Project,Pt,RoomMeta} from './model'
import {dist} from './geometry'
import {pieces} from './openings'
import {skin,freeSpot} from './walk'
import {floorTex,lit} from './style3d'
import {Walker,type Input} from './Walker'
import {inside,labelPoint} from './geometry'
import {detectRooms} from './rooms'
type Shot=MutableRefObject<(()=>Promise<Blob|null>)|null>
function Snap({shot}:{shot:Shot}){const{gl,scene,camera}=useThree()
 useEffect(()=>{shot.current=()=>new Promise(r=>{gl.render(scene,camera);gl.domElement.toBlob(r)})},[gl,scene,camera,shot]);return null}
export default function View3D({shot,p,styles,walk,onRoom}:{p:Project;styles:(RoomMeta|undefined)[];walk:number|null;onRoom:(i:number)=>void;shot:Shot}){
 const rooms=useMemo(()=>detectRooms(p.walls),[p.walls]),input=useRef<Input>({x:0,y:0,yaw:0,pitch:-.3,keys:new Set()})
 const start=useRef(walk!==null&&rooms[walk]?freeSpot(labelPoint(rooms[walk].points),rooms[walk].points,p):null).current
 const sun=useMemo(()=>new Object3D(),[])
 const look=useRef<Pt|null>(null),stick=useRef<Pt|null>(null),knob=useRef<HTMLSpanElement>(null)
 const push=(x:number,y:number)=>{input.current.x=x;input.current.y=y;knob.current!.style.transform=`translate(${x*36}px,${y*36}px)`}
 const release=()=>{stick.current=null;push(0,0)}
 const pts=p.walls.flatMap(w=>[w.a,w.b]),xs=pts.map(q=>q.x/100),zs=pts.map(q=>q.y/100)
 const cx=pts.length?(Math.min(...xs)+Math.max(...xs))/2:0,cz=pts.length?(Math.min(...zs)+Math.max(...zs))/2:0
 const r=pts.length?Math.max(4,Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs)):4
 return <div className="view" onPointerDown={e=>{look.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}
   onPointerMove={e=>{const l=look.current;if(!start||!l||!e.isPrimary&&!stick.current)return;const i=input.current;i.yaw+=(e.clientX-l.x)*.006;i.pitch=Math.max(-1,Math.min(1,i.pitch+(e.clientY-l.y)*.004));look.current={x:e.clientX,y:e.clientY}}}
   onPointerUp={()=>look.current=null}>
  <Canvas shadows dpr={[1,1.5]} frameloop={start?'always':'demand'} camera={start?{fov:70,near:.1}:{position:[cx+r*.12,r*2.4,cz+r*1.75],fov:45}}>
  <Snap shot={shot}/>
  <color attach="background" args={['#dbe8f3']}/>
  <hemisphereLight args={['#ffffff','#8a7f72',1.3]}/><primitive object={sun} position={[cx,0,cz]}/>
  <directionalLight castShadow target={sun} position={[cx+r*.5,r+5,cz+r*.35]} intensity={1.8} shadow-mapSize={[1024,1024]} shadow-bias={-.0005} shadow-normalBias={.02}
   shadow-camera-left={-r} shadow-camera-right={r} shadow-camera-top={r} shadow-camera-bottom={-r} shadow-camera-far={r*3+20}/>
  {rooms.map((room,i)=><group key={i}><mesh receiveShadow rotation-x={Math.PI/2} position-y={.005}>
    <shapeGeometry args={[new Shape(room.points.map(q=>new Vector2(q.x/100,q.y/100)))]}/><meshStandardMaterial map={floorTex(styles[i]?.floor)} color={lit('#ffffff',styles[i])} side={DoubleSide}/></mesh>
   {skin(room,p).map((s,j)=><mesh receiveShadow key={j} position={[s.x/100,(s.y0+s.y1)/200,s.y/100]} rotation-y={-s.angle}><planeGeometry args={[s.len/100,(s.y1-s.y0)/100]}/><meshStandardMaterial color={lit(styles[i]?.wallColor??'#f3efe8',styles[i])} side={DoubleSide}/></mesh>)}
  </group>)}
  {p.walls.map(w=><group key={w.id} position={[w.a.x/100,0,w.a.y/100]} rotation-y={-Math.atan2(w.b.y-w.a.y,w.b.x-w.a.x)}>
   {dist(w.a,w.b)>0&&pieces(w,p.openings).map((s,i)=><mesh receiveShadow castShadow={!s.glass} key={i} position={[(s.from+s.to)/200,(s.y0+s.y1)/200,0]}>
    <boxGeometry args={[(s.to-s.from)/100,(s.y1-s.y0)/100,(s.glass?3:w.thickness)/100]}/>
    <meshStandardMaterial color={s.glass?'#4aa3df':'#f3efe8'} transparent={s.glass} opacity={s.glass?.4:1}/></mesh>)}
  </group>)}
  {p.furniture.map(f=>{const it=catalog[f.model]
   if(it?.art){const z=(f.z??120)/100,W=f.w/100,H=f.h/100
    return <group key={f.id} position={[f.x/100,0,f.y/100]} rotation-y={-f.rotation*Math.PI/180}>
     <mesh position-y={z+H/2} castShadow receiveShadow><boxGeometry args={[W+.07,H+.07,.02]}/><meshStandardMaterial color={it.frame??'#8a6a45'}/></mesh>
     <mesh position={[0,z+H/2,.014]}><boxGeometry args={[W,H,.06]}/><meshStandardMaterial color={f.color??it.color} roughness={.65}/></mesh>
    </group>}
   return <group key={f.id} position={[f.x/100,0,f.y/100]} rotation-y={-f.rotation*Math.PI/180}>
   <Model kind={f.model} w={f.w} d={f.d} h={f.h} color={f.color}/>
  </group>})}
  {start?<Walker p={p} start={start} input={input} onPos={q=>{const i=rooms.findIndex(r=>inside(q,r.points));if(i>=0)onRoom(i)}}/>:<OrbitControls target={[cx,0,cz]} maxPolarAngle={Math.PI/2.05}/>}
 </Canvas>
  {start&&<div className="stick" aria-label="joystick" onPointerDown={e=>{e.stopPropagation();e.currentTarget.setPointerCapture(e.pointerId);const b=e.currentTarget.getBoundingClientRect();stick.current={x:b.x+b.width/2,y:b.y+b.height/2}}}
    onPointerMove={e=>{e.stopPropagation();const c=stick.current;if(!c)return;const dx=(e.clientX-c.x)/36,dy=(e.clientY-c.y)/36,l=Math.max(1,Math.hypot(dx,dy));push(dx/l,dy/l)}}
    onPointerUp={release} onPointerCancel={release}><span ref={knob}/></div>}
 </div>
}
