// Kenney Furniture Kit 2.0 (CC0), embedded so the app works offline.
import {useEffect,useState} from 'react'
import {useThree} from '@react-three/fiber'
import {Box3,Group,Mesh,Vector3} from 'three'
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
const urls:Record<string,string>={sofa,armchair,coffee,tv,bed2,bed1,wardrobe,night,counter,fridge,stove,dining,toilet,basin,bathtub,desk,chair,shelf,plant,lamp,washer}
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
export function Model({kind,w,d,h}:{kind:string;w:number;d:number;h:number}){
 const[obj,set]=useState<Group|null>(null),invalidate=useThree(s=>s.invalidate)
 useEffect(()=>{let live=true;load(kind).then(g=>{if(live){set(g.clone());invalidate()}}).catch(e=>console.error(e));return()=>{live=false}},[kind,invalidate])
 return obj&&<primitive object={obj} scale={[w/100,h/100,d/100]}/>}
