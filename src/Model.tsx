// Kenney Furniture Kit 2.0 (CC0), embedded so the app works offline.
import {useEffect,useState} from 'react'
import {useThree} from '@react-three/fiber'
import {Box3,Group,Mesh,Vector3,type Material} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import sofa from './models/sofa.glb?inline'
import armchair from './models/armchair.glb?inline'
import coffee from './models/coffee.glb?inline'
import tv from './models/tv.glb?inline'
import bed2 from './models/bed2.glb?inline'
import bed1 from './models/bed1.glb?inline'
import wardrobe from './models/wardrobe.glb?inline'
import night from './models/night.glb?inline'
import counter from './models/counter.glb?inline'
import fridge from './models/fridge.glb?inline'
import stove from './models/stove.glb?inline'
import dining from './models/dining.glb?inline'
import toilet from './models/toilet.glb?inline'
import basin from './models/basin.glb?inline'
import bathtub from './models/bathtub.glb?inline'
import desk from './models/desk.glb?inline'
import chair from './models/chair.glb?inline'
import shelf from './models/shelf.glb?inline'
import plant from './models/plant.glb?inline'
import lamp from './models/lamp.glb?inline'
import washer from './models/washer.glb?inline'
import loungeSofa from './models/loungeSofa.glb?inline'
import loungeSofaCorner from './models/loungeSofaCorner.glb?inline'
import loungeChair from './models/loungeChair.glb?inline'
import loungeChairRelax from './models/loungeChairRelax.glb?inline'
import coffeeGlass from './models/coffeeGlass.glb?inline'
import tableRound from './models/tableRound.glb?inline'
import sideTable from './models/sideTable.glb?inline'
import tvModern from './models/tvModern.glb?inline'
import rug from './models/rug.glb?inline'
import plantBig from './models/plantBig.glb?inline'
import lampFloor from './models/lampFloor.glb?inline'
import radio from './models/radio.glb?inline'
import speaker from './models/speaker.glb?inline'
import bookcaseWide from './models/bookcaseWide.glb?inline'
import bookcaseOpen from './models/bookcaseOpen.glb?inline'
import bench from './models/bench.glb?inline'
import kitchenBar from './models/kitchenBar.glb?inline'
import kitchenCabinet from './models/kitchenCabinet.glb?inline'
import kitchenSink from './models/kitchenSink.glb?inline'
import kitchenStoveE from './models/kitchenStoveE.glb?inline'
import microwave from './models/microwave.glb?inline'
import fridgeBig from './models/fridgeBig.glb?inline'
import coffeeMachine from './models/coffeeMachine.glb?inline'
import stoolBar from './models/stoolBar.glb?inline'
import bathSink from './models/bathSink.glb?inline'
import bathCabinet from './models/bathCabinet.glb?inline'
import bathMirror from './models/bathMirror.glb?inline'
import shower from './models/shower.glb?inline'
import washerStacked from './models/washerStacked.glb?inline'
import deskCorner from './models/deskCorner.glb?inline'
import chairDesk from './models/chairDesk.glb?inline'
import screen from './models/screen.glb?inline'
import laptop from './models/laptop.glb?inline'
import bookcaseClosed from './models/bookcaseClosed.glb?inline'
const urls:Record<string,string>={sofa,armchair,coffee,tv,bed2,bed1,wardrobe,night,counter,fridge,stove,dining,toilet,basin,bathtub,desk,chair,shelf,plant,lamp,washer,loungeSofa,loungeSofaCorner,loungeChair,loungeChairRelax,coffeeGlass,tableRound,sideTable,tvModern,rug,plantBig,lampFloor,radio,speaker,bookcaseWide,bookcaseOpen,bench,kitchenBar,kitchenCabinet,kitchenSink,kitchenStoveE,microwave,fridgeBig,coffeeMachine,stoolBar,bathSink,bathCabinet,bathMirror,shower,washerStacked,deskCorner,chairDesk,screen,laptop,bookcaseClosed}
const cache=new Map<string,Promise<Group>>()
/** Re-centres a model on the floor and scales it to a 1×1×1 box. */
function load(kind:string){
 let p=cache.get(kind);if(p)return p
 const bytes=Uint8Array.from(atob(urls[kind].split(',')[1]),c=>c.charCodeAt(0))
 p=new GLTFLoader().parseAsync(bytes.buffer,'').then(({scene})=>{
  const box=new Box3().setFromObject(scene),s=box.getSize(new Vector3()),c=box.getCenter(new Vector3())
  scene.position.set(-c.x,-box.min.y,-c.z);scene.traverse(o=>{if(o instanceof Mesh)o.castShadow=o.receiveShadow=true})
  const unit=new Group(),root=new Group();unit.add(scene);unit.scale.set(1/s.x,1/s.y,1/s.z);root.add(unit);return root})
 cache.set(kind,p);return p}
/** A per-piece colour: the model's own material colour is multiplied, so the texture stays. */
function tint(m:Material,color:string){
 const c=(m as Material&{color?:{set:(v:string)=>void}}).clone() as Material&{color?:{set:(v:string)=>void}}
 c.color?.set(color);return c}
export function Model({kind,w,d,h,color}:{kind:string;w:number;d:number;h:number;color?:string}){
 const[obj,set]=useState<Group|null>(null),invalidate=useThree(s=>s.invalidate)
 useEffect(()=>{let live=true;load(kind).then(g=>{if(live){const c=g.clone()
  if(color)c.traverse(o=>{if(o instanceof Mesh)o.material=Array.isArray(o.material)?o.material.map(m=>tint(m,color)):tint(o.material,color)})
  set(c);invalidate()}}).catch(e=>console.error(e));return()=>{live=false}},[kind,color,invalidate])
 return obj&&<primitive object={obj} scale={[w/100,h/100,d/100]}/>}
