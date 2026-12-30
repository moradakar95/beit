import {useMemo} from 'react'
import {Canvas} from '@react-three/fiber'
import {ContactShadows,OrbitControls} from '@react-three/drei'
import {DoubleSide,ExtrudeGeometry,Shape,Vector2} from 'three'
import type {Project,Pt,RoomMeta,Wall} from './model'
import type {Room} from './rooms'
import {catalog} from './catalog'
import {dist,inside,project} from './geometry'
import {bounds} from './edit'
import {pieces} from './openings'
import {floorTex,lit} from './style3d'
import {Model} from './Model'


/** The walls that trace this room's outline. */
export function roomWalls(room:Room,walls:Wall[]){
 const out:Wall[]=[]
 room.points.forEach((a,i)=>{const b=room.points[(i+1)%room.points.length],m={x:(a.x+b.x)/2,y:(a.y+b.y)/2}
  const w=walls.find(w=>!out.includes(w)&&dist(m,project(m,w.a,w.b))<2)
  if(w)out.push(w)})
 return out
}

/** Pick the corner to look from: the one where the tall things (art, wardrobes) end up at the back. */
export function pickDir(p:Project,room:Room,b:{x0:number;x1:number;y0:number;y1:number}){
 const walls=roomWalls(room,p.walls),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2
 const dirs=[[1,1],[1,-1],[-1,1],[-1,-1]]
 let best=dirs[0],bs=Infinity
 for(const d of dirs){let s=0
  for(const w of walls){
   const mx=(w.a.x+w.b.x)/2,my=(w.a.y+w.b.y)/2
   if((mx-cx)*d[0]+(my-cy)*d[1]<=0)continue
   const near=(f:{x:number;y:number})=>dist({x:f.x,y:f.y},project({x:f.x,y:f.y},w.a,w.b))
   s+=p.furniture.filter(f=>catalog[f.model]?.art&&near(f)<25).reduce((m,f)=>m+(f.z??120)+f.h,0)*20
   s+=p.furniture.filter(f=>!catalog[f.model]?.art&&near(f)<70).reduce((m,f)=>m+f.h,0)
  }
  if(s<bs){bs=s;best=d}}
 return best
}

function Slab({points}:{points:Pt[]}){
 const geo=useMemo(()=>{const s=new Shape(points.map(q=>new Vector2(q.x/100,-q.y/100)))
  return new ExtrudeGeometry(s,{depth:.18,bevelEnabled:false})},[points])
 return <mesh geometry={geo} rotation-x={-Math.PI/2} position-y={-.18} castShadow receiveShadow>
  <meshStandardMaterial color="#c2a884" roughness={.8} side={DoubleSide}/>
 </mesh>
}

function Room3D({p,room,style}:{p:Project;room:Room;style?:RoomMeta}){
 const walls=useMemo(()=>roomWalls(room,p.walls),[room,p.walls])
 const fur=p.furniture.filter(f=>inside({x:f.x,y:f.y},room.points))
 const b=useMemo(()=>bounds(room.points),[room])
 const cx=(b.x0+b.x1)/200,cz=(b.y0+b.y1)/200,r=Math.max((b.x1-b.x0)/100,(b.y1-b.y0)/100)
 const wallColor=lit(style?.wallColor??'#f3efe8',style)
 // Dollhouse cut: the walls facing the camera stay low so you can see in, the far ones stay tall.
 // A wall that carries a painting is always tall enough for it, so nothing hangs in mid air.
 const dir=pickDir(p,room,b)
 const cut=(w:Wall)=>{
  const mx=(w.a.x+w.b.x)/2,my=(w.a.y+w.b.y)/2
  const near=(mx-(b.x0+b.x1)/2)*dir[0]+(my-(b.y0+b.y1)/2)*dir[1]>0
  const top=p.furniture.filter(f=>catalog[f.model]?.art&&dist({x:f.x,y:f.y},project({x:f.x,y:f.y},w.a,w.b))<25)
   .reduce((m,f)=>Math.max(m,(f.z??120)+f.h),0)
  return Math.max(near?45:235,top+8)
 }
 return <>
  <Slab points={room.points}/>
  <mesh receiveShadow rotation-x={Math.PI/2} position-y={.006}>
   <shapeGeometry args={[new Shape(room.points.map(q=>new Vector2(q.x/100,q.y/100)))]}/>
   <meshStandardMaterial map={floorTex(style?.floor)} color={lit('#ffffff',style)} side={DoubleSide}/>
  </mesh>
  {walls.map(w=><group key={w.id} position={[w.a.x/100,0,w.a.y/100]} rotation-y={-Math.atan2(w.b.y-w.a.y,w.b.x-w.a.x)}>
   {dist(w.a,w.b)>0&&pieces(w,p.openings).map((s,i)=>{
    const h=cut(w),y0=Math.min(s.y0,h),y1=Math.min(s.y1,h);if(y1-y0<.5)return null
    return <mesh key={i} castShadow receiveShadow position={[(s.from+s.to)/200,(y0+y1)/200,0]}>
     <boxGeometry args={[(s.to-s.from)/100,(y1-y0)/100,(s.glass?3:w.thickness)/100]}/>
     <meshStandardMaterial color={s.glass?'#a8d4ef':wallColor} transparent={s.glass} opacity={s.glass?.5:1} roughness={.95}/>
    </mesh>})}
  </group>)}
  {fur.map(f=>{const it=catalog[f.model]
   if(it?.art){const z=(f.z??120)/100,W=f.w/100,H=f.h/100
    return <group key={f.id} position={[f.x/100,0,f.y/100]} rotation-y={-f.rotation*Math.PI/180}>
     <mesh position-y={z+H/2} castShadow receiveShadow><boxGeometry args={[W+.07,H+.07,.02]}/><meshStandardMaterial color={it.frame??'#8a6a45'}/></mesh>
     <mesh position={[0,z+H/2,.014]}><boxGeometry args={[W,H,.06]}/><meshStandardMaterial color={f.color??it.color} roughness={.65}/></mesh>
    </group>}
   return <group key={f.id} position={[f.x/100,0,f.y/100]} rotation-y={-f.rotation*Math.PI/180}>
    <Model kind={f.model} w={f.w} d={f.d} h={f.h} color={f.color}/>
   </group>})}
  <ContactShadows position={[cx,-.181,cz]} opacity={.42} scale={Math.max(r*2.6,6)} blur={2.6} far={1.2} resolution={512} color="#6d5843"/>
 </>
}

function Stage({p,room,style}:{p:Project;room:Room;style?:RoomMeta}){
 const b=useMemo(()=>bounds(room.points),[room])
 const cx=(b.x0+b.x1)/200,cz=(b.y0+b.y1)/200,r=Math.max((b.x1-b.x0)/100,(b.y1-b.y0)/100)
 const dir=pickDir(p,room,b)
 const d=Math.max(7.2,r*2.85)
 return <Canvas shadows dpr={[1,2]} gl={{alpha:true,antialias:true}} camera={{position:[cx+d*.6*dir[0],d*.9,cz+d*.6*dir[1]],fov:42,near:.1,far:d*6}}>
  <hemisphereLight args={['#ffffff','#e4d6c2',1.25]}/>
  <directionalLight castShadow position={[cx-r*.8,r*1.5+3.2,cz-r*.4]} intensity={2.1} shadow-mapSize={[1024,1024]} shadow-bias={-.0006} shadow-normalBias={.02}
   shadow-camera-left={-r} shadow-camera-right={r} shadow-camera-top={r} shadow-camera-bottom={-r} shadow-camera-far={r*4+12}/>
  <directionalLight position={[cx+r, r*.9, cz+r]} intensity={.5} color="#fff3e2"/>
  <Room3D p={p} room={room} style={style}/>
  <OrbitControls target={[cx,.12,cz]} enablePan={false} minPolarAngle={.5} maxPolarAngle={1.25} minDistance={r*.9} maxDistance={r*4.5}/>
 </Canvas>
}

const ar=(n:number)=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[+x])

export default function Present({p,rooms,styles,index,names,onIndex,onClose,t}:{
 p:Project;rooms:Room[];styles:(RoomMeta|undefined)[];index:number;names:string[];onIndex:(i:number)=>void;onClose:()=>void
 t:{present:string;exit:string;cm:string;m:string;room:string}}){
 const room=rooms[Math.min(index,rooms.length-1)]
 const b=useMemo(()=>room?bounds(room.points):null,[room])
 if(!room||!b)return null
 const w=Math.round(b.x1-b.x0),d=Math.round(b.y1-b.y0)
 const go=(k:number)=>onIndex((index+k+rooms.length)%rooms.length)
 return <div className="present" dir="auto">
  <div className="pstage"><Stage key={index} p={p} room={room} style={styles[index]}/></div>
  <div className="pbar">{rooms.map((_,i)=><span key={i} className={i===index?'on':''} onClick={()=>onIndex(i)}/>)}</div>
  <div className="pbadge"><b>{ar(index+1)}</b><span>{names[index]}</span></div>
  <button className="pclose" aria-label={t.exit} onClick={onClose}>✕</button>
  <div className="pcard">
   <p className="ptitle">{names[index]}</p>
   <p className="psub">{w} × {d} {t.cm} · {room.area.toFixed(1)} {t.m}</p>
  </div>
  {rooms.length>1&&<div className="pnav">
   <button aria-label="prev" onClick={()=>go(-1)}>‹</button>
   <button aria-label="next" onClick={()=>go(1)}>›</button>
  </div>}
 </div>
}
