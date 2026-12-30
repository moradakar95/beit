import {useEffect,useRef,useState} from 'react'
import {Stage,Layer,Line,Circle,Text,Group,Rect} from 'react-konva'
import type Konva from 'konva'
import {useStore} from './store'
import {detectRooms} from './rooms'
import {straight,dist,snap,inside,labelPoint} from './geometry'
import {floors,tones,paints} from './style3d'
import {useMemo} from 'react'
import {shareFile} from './persist'
import {Projects} from './Projects'
import {addRoom,moveCorner,pushWall,sizeRoom,wallOn,bounds,deleteRoom,moveRoom} from './edit'
import View3D from './View3D'
import Present from './Present'
import {project} from './geometry'
import {catalog,cats,type Cat} from './catalog'
import {collides,snapToWall,hangInside} from './furniture'
import {uid,type Pt,type RoomMeta,type Project} from './model'
const T={ar:{draw:'رسم',select:'تحديد',undo:'تراجع',redo:'إعادة',done:'إنهاء الجدار',len:'الطول',th:'السُمك',h:'الارتفاع',del:'حذف الجدار',room:'غرفة',name:'اسم الغرفة',hint:'اضغط لتحديد بداية الجدار ثم نهايته، أو اسحب',lang:'English',m:'م²',cm:'سم',w:'العرض',sill:'ارتفاع الجلسة',door:'إضافة باب',win:'إضافة شباك',delOp:'حذف',furn:'أثاث',d:'العمق',rot:'الدوران',dup:'تكرار',overlap:'تنبيه: القطعة متداخلة مع جدار أو أثاث آخر',walk:'تجول',exit:'خروج من التجول',paint:'لون الحائط',floor:'الأرضية',tone:'لون الإضاءة',light:'الإضاءة',move:'تحريك',size:'تغيير الحجم',place:'اضغط على المكان الجديد',cancel:'إلغاء',joined:'الغرفة متصلة بحيطان تانية ومينفعش تتحرك لوحدها',share:'مشاركة',pres:'عرض الغرف',exitpres:'خروج من العرض',hideNames:'إخفاء الأسماء',showNames:'إظهار الأسماء',saved:'المشاركة المباشرة مش متاحة هنا، فاتحفظت الصورة على جهازك',noshare:'معرفتش أشارك الصورة',nofit:'لا توجد مساحة كافية على هذا الجدار',orbit:'اسحب للتدوير، واقرص للتكبير',color:'اللون',hang:'ارتفاع عن الأرض',nowall:'ارسم حيطة الأول عشان تعلّق اللوحة'},
 en:{draw:'Draw',select:'Select',undo:'Undo',redo:'Redo',done:'Finish wall',len:'Length',th:'Thickness',h:'Height',del:'Delete wall',room:'Room',name:'Room name',hint:'Tap a start point then an end point, or drag',lang:'عربي',m:'m²',cm:'cm',w:'Width',sill:'Sill height',door:'Add door',win:'Add window',delOp:'Delete',furn:'Furniture',d:'Depth',rot:'Rotation',dup:'Duplicate',overlap:'Warning: overlaps a wall or other furniture',walk:'Walk',exit:'Exit walk',paint:'Wall colour',floor:'Floor',tone:'Light tone',light:'Brightness',move:'Move',size:'Resize',place:'Tap the new place',cancel:'Cancel',joined:'This room is joined to other walls, so it cannot move alone',share:'Share',pres:'Room show',exitpres:'Exit show',hideNames:'Hide names',showNames:'Show names',saved:'Direct sharing is not available here, so the image was downloaded',noshare:'Could not share the image',nofit:'Not enough room on this wall',orbit:'Drag to rotate, pinch to zoom',color:'Colour',hang:'Height above floor',nowall:'Draw a wall first to hang the painting'}}
const useBad=(p:Project)=>useMemo(()=>new Set(p.furniture.filter(f=>collides(f,p.furniture,p.walls)).map(f=>f.id)),[p.furniture,p.walls])
const palette=['#e8e2d6','#c9c4ba','#8fa3c4','#6b8f8a','#a8765a','#9a7048','#54463a','#3f5873','#b23b3b','#d9a13b','#5f8f4e','#2f2f2f']
export function App(){
 const{p,past,future,undo,redo,commit,addWall,editWall,removeWall,addOpening,editOpening,removeOpening,putF,removeF}=useStore()
 const[lib,setLib]=useState<Cat|null>(null)
 const[is3d,set3d]=useState(false),[walk,setWalk]=useState<number|null>(null),[here,setHere]=useState(0),[present,setPresent]=useState<number|null>(null),[labels,setLabels]=useState(true)
 const[lang,setLang]=useState<'ar'|'en'>(()=>{try{return localStorage.getItem('beit-lang')==='en'?'en':'ar'}catch{return'ar'}}),t=T[lang]
 const[mode,setMode]=useState<'draw'|'select'>('draw')
 const[start,setStart]=useState<Pt|null>(null),[cur,setCur]=useState<Pt|null>(null)
 const[sel,setSel]=useState<{wall?:string;room?:number;op?:string;f?:string}>({})
 const[view,setView]=useState({x:40,y:40,s:.4})
 const[size,setSize]=useState({w:300,h:300})
 const box=useRef<HTMLDivElement>(null),pinch=useRef(0),multi=useRef(false)
 useEffect(()=>{const o=new ResizeObserver(([e])=>setSize({w:e.contentRect.width,h:e.contentRect.height}));o.observe(box.current!);return()=>o.disconnect()},[])
 useEffect(()=>{try{localStorage.setItem('beit-lang',lang)}catch{};document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr'},[lang])
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){setStart(null);setSel({})}
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();e.shiftKey?redo():undo()}};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[undo,redo])
 const rooms=useMemo(()=>detectRooms(p.walls),[p.walls])
 const[files,setFiles]=useState(false),[note,setNote]=useState('')
 const stage=useRef<Konva.Stage>(null),shot3=useRef<(()=>Promise<Blob|null>)|null>(null)
 const shot=()=>{if(is3d)return shot3.current!();const s=stage.current!.toCanvas({pixelRatio:2}),c=document.createElement('canvas');c.width=s.width;c.height=s.height
  const g=c.getContext('2d')!;g.fillStyle='#f5f9fc';g.fillRect(0,0,c.width,c.height);g.drawImage(s,0,0);return new Promise<Blob|null>(r=>c.toBlob(r))}
 const meta=(i:number)=>p.rooms.find(r=>inside(r.anchor,rooms[i].points))
 const roomName=(i:number)=>meta(i)?.name||`${t.room} ${i+1}`
 const rename=(i:number,name:string)=>restyle(i,{name})
 const restyle=(i:number,v:Partial<RoomMeta>)=>{const old=meta(i);commit({...p,rooms:[...p.rooms.filter(r=>r!==old),{...old,id:old?.id??uid(),anchor:old?.anchor??labelPoint(rooms[i].points),name:old?.name??'',...v}]})}
 const at=(e:Konva.KonvaEventObject<Event>)=>{const q=e.target.getStage()!.getRelativePointerPosition()!;return start?straight(start,q,p.walls,18/view.s):snap(q,p.walls,18/view.s)}
 const finish=(q:Pt)=>{if(!start){setStart(q);return}if(dist(start,q)<10)return;addWall(start,q);
  const closes=p.walls.some(w=>dist(w.a,q)<1||dist(w.b,q)<1);setStart(closes?null:q)}
 const zoom=(c:Pt,k:number)=>setView(v=>{const s=Math.max(.1,Math.min(4,v.s*k)),r=s/v.s;return{s,x:c.x-(c.x-v.x)*r,y:c.y-(c.y-v.y)*r}})
 const down=useRef<Pt|null>(null)
 const wall=p.walls.find(w=>w.id===sel.wall),op=p.openings.find(o=>o.id===sel.op),px=1/view.s
 const fur=p.furniture.find(f=>f.id===sel.f),bad=useBad(p)
 const place=(model:string)=>{const it=catalog[model],[w,d,h]=it.size,id=uid()
  let q={x:Math.round((size.w/2-view.x)*px),y:Math.round((size.h/2-view.y)*px)}
  if(rooms.length&&!rooms.some(r=>inside(q,r.points)))q=labelPoint(rooms[0].points)
  const base={id,model,w,d,h,rotation:0,color:it.color,...q}
  if(it.art){if(!p.walls.length){setNote(t.nowall);return}
   putF({...hangInside(base,p.walls,rooms.map(r=>r.points)),z:120})}
  else putF(snapToWall(base,p.walls))
  setLib(null);setMode('select');setStart(null);setSel({f:id})}
 const grid=[],step=100,x0=Math.floor(-view.x*px/step)*step,y0=Math.floor(-view.y*px/step)*step
 for(let x=x0;x<x0+size.w*px+step;x+=step)grid.push(<Line key={'x'+x} points={[x,y0,x,y0+size.h*px+step]} stroke="#c9d8e6" strokeWidth={px}/>)
 for(let y=y0;y<y0+size.h*px+step;y+=step)grid.push(<Line key={'y'+y} points={[x0,y,x0+size.w*px+step,y]} stroke="#c9d8e6" strokeWidth={px}/>)
 const label=(key:string,q:Pt,text:string,color='#17324d')=><Text key={key} x={q.x-150*px} y={q.y-16*px} width={300*px} align="center" text={text} fontSize={13*px} lineHeight={1.25} fill={color} listening={false}/>
 const mid=(a:Pt,b:Pt)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2})
 const num=(key:string,name:string,v:number,set:(n:number)=>void,min=1,unit=t.cm)=><label>{name} ({unit})<input key={key+v} type="number" inputMode="numeric" defaultValue={Math.round(v*10)/10}
  onBlur={e=>{const n=+e.target.value;if(e.target.value&&n>=min&&Math.abs(n-v)>.05)set(n);e.target.value=String(Math.round(v*10)/10)}} onKeyDown={e=>e.key==='Enter'&&e.currentTarget.blur()}/></label>
 const add=(k:'door'|'window')=>{const id=addOpening(k,wall!.id);if(id){setSel({op:id});setNote('')}else setNote(t.nofit)}
 const newRoom=()=>{const r=addRoom(p);commit(r.p);const all=detectRooms(r.p.walls);setSel({room:all.findIndex(x=>inside(r.at,x.points))});setMode('select');set3d(false);setWalk(null);setStart(null);setLib(null)
  setView(v=>({...v,x:size.w/2-r.at.x*v.s,y:size.h/2-r.at.y*v.s}))}
 const handle=(key:string,q:Pt,square:boolean,done:(n:Pt)=>void)=><Circle key={key+q.x+','+q.y} x={q.x} y={q.y} radius={(square?9:12)*px} fill={square?'#fff':'#d9480f'} stroke="#d9480f" strokeWidth={3*px} hitStrokeWidth={24*px} draggable onDragEnd={e=>{const n={x:e.target.x(),y:e.target.y()};e.target.position(q);done(n)}}/>
 const push=(key:string,id:string,q:Pt)=>handle(key,q,true,n=>commit(pushWall(p,id,n.x-q.x,n.y-q.y)))
 const picked=sel.room!==undefined?rooms[sel.room]:undefined
 type Hit={kind:string;id:string;x:number;y:number}
 const[menu,setMenu]=useState<Hit|null>(null),[moving,setMoving]=useState<Hit|null>(null),hold=useRef(0),from=useRef<Pt>({x:0,y:0})
 const unhold=()=>clearTimeout(hold.current)
 const press=(e:Konva.KonvaEventObject<PointerEvent|MouseEvent>,delay:number)=>{unhold();let n:Konva.Node|null=e.target;while(n&&!n.name().includes(':'))n=n.getParent()
  if(!n||is3d)return;const node=n,st=e.target.getStage()!,[kind,id]=n.name().split(':'),q=st.getPointerPosition()!;from.current={x:e.evt.clientX,y:e.evt.clientY}
  const open=()=>{st.stopDrag();node.stopDrag();down.current=null;setStart(null);setMode('select');setLib(null)
   setSel(kind==='room'?{room:+id}:kind==='wall'?{wall:id}:kind==='op'?{op:id}:{f:id});setMenu({kind,id,x:Math.max(0,Math.min(q.x,size.w-160)),y:Math.max(0,Math.min(q.y,size.h-170))})}
  if(delay)hold.current=window.setTimeout(open,delay);else open()}
 const act=(a:'del'|'move'|'size')=>{const h=menu!;setMenu(null)
  if(a==='move')setMoving(h)
  else if(a==='size')setTimeout(()=>(document.querySelector('footer input[type=number]') as HTMLInputElement|null)?.focus(),50)
  else{if(h.kind==='room')commit(deleteRoom(p,+h.id));else if(h.kind==='wall')removeWall(h.id);else if(h.kind==='op')removeOpening(h.id);else removeF(h.id);setSel({})}}
 const drop=(q:Pt)=>{const h=moving!;setMoving(null);setNote('')
  if(h.kind==='room'){const r=moveRoom(p,+h.id,q);r?commit(r):setNote(t.joined);setSel({})}
  else if(h.kind==='wall'){const w=p.walls.find(w=>w.id===h.id);if(w)commit(pushWall(p,w.id,q.x-(w.a.x+w.b.x)/2,q.y-(w.a.y+w.b.y)/2))}
  else if(h.kind==='op'){const w=p.walls.find(w=>w.id===p.openings.find(o=>o.id===h.id)?.wallId);if(w)editOpening(h.id,{offset:dist(w.a,project(q,w.a,w.b))})}
  else{const f=p.furniture.find(f=>f.id===h.id);if(f)putF(snapToWall({...f,x:Math.round(q.x),y:Math.round(q.y)},p.walls))}}
 const share=async()=>{setNote('');try{const b=await shot();if(!b)throw new Error();if(await shareFile('beit.png',b,'image/png')==='saved')setNote(t.saved)}catch{setNote(t.noshare)}}
 const lang2=lang==='ar'?0:1
 const styleBar=(i:number)=>{const m=meta(i);return <details><summary>{lang==='ar'?'مظهر الغرفة':'Room style'}</summary><div className="styles">
  <div className="row">{paints.map(c=><button key={c} className="swatch" aria-label={t.paint+' '+c} aria-pressed={(m?.wallColor??paints[0])===c} style={{background:c}} onClick={()=>restyle(i,{wallColor:c})}/>)}</div>
  <label>{t.floor}<select value={m?.floor??'wood'} onChange={e=>restyle(i,{floor:e.target.value})}>{Object.entries(floors).map(([k,v])=><option key={k} value={k}>{v[lang2]}</option>)}</select></label>
  <label>{t.tone}<select value={m?.tone??'neutral'} onChange={e=>restyle(i,{tone:e.target.value})}>{Object.entries(tones).map(([k,v])=><option key={k} value={k}>{v[lang2+1]}</option>)}</select></label>
  <label>{t.light}<select value={m?.light??1} onChange={e=>restyle(i,{light:+e.target.value})}>{[.5,.75,1,1.25].map(v=><option key={v} value={v}>{v*100}%</option>)}</select></label></div></details>}
 return <main>
  <nav>
   <button onClick={()=>setFiles(true)}>{lang==='ar'?'المشاريع':'Projects'}</button>
   {(['draw','select'] as const).map(m=><button key={m} aria-pressed={mode===m} onClick={()=>{setLib(null);setMode(m);setStart(null);setSel({})}}>{t[m]}</button>)}
   <button aria-pressed={is3d} onClick={()=>{set3d(!is3d);setWalk(null);setPresent(null);setLib(null);setStart(null);setSel({})}}>{is3d?'2D':'3D'}</button>
   <button onClick={newRoom}>{lang==='ar'?'+ غرفة':'+ Room'}</button>
   <button aria-pressed={!!lib} onClick={()=>{set3d(false);setStart(null);setSel({});setMode('select');setLib(lib?null:'living')}}>{t.furn}</button>
   <button onClick={share}>{t.share}</button>
   <button onClick={undo} disabled={!past.length}>{t.undo}</button><button onClick={redo} disabled={!future.length}>{t.redo}</button>
   <button onClick={()=>setLang(lang==='ar'?'en':'ar')}>{t.lang}</button>
  </nav>
  <div ref={box} className="board" dir="ltr">
   {present!==null&&rooms.length?<Present p={p} rooms={rooms} styles={rooms.map((_,i)=>meta(i))} index={Math.min(present,rooms.length-1)} names={rooms.map((_,i)=>roomName(i))} onIndex={setPresent} onClose={()=>setPresent(null)} lang={lang} labels={labels} onLabels={setLabels} t={{present:t.pres,exit:t.exitpres,cm:t.cm,m:t.m,room:t.room,hide:t.hideNames,show:t.showNames}}/>:is3d?<View3D key={'v'+walk} p={p} styles={rooms.map((_,i)=>meta(i))} walk={walk} onRoom={setHere} shot={shot3}/>:<Stage ref={stage} width={size.w} height={size.h} x={view.x} y={view.y} scaleX={view.s} scaleY={view.s} draggable={mode==='select'}
    onDragEnd={e=>{if(e.target===e.target.getStage())setView(v=>({...v,x:e.target.x(),y:e.target.y()}))}}
    onWheel={e=>{e.evt.preventDefault();zoom(e.target.getStage()!.getPointerPosition()!,e.evt.deltaY<0?1.1:.9)}}
    onContextMenu={e=>{e.evt.preventDefault();press(e,0)}}
    onPointerDown={e=>{if(!e.evt.isPrimary){unhold();multi.current=true;down.current=null;return}multi.current=false;setMenu(null)
     if(moving){drop(e.target.getStage()!.getRelativePointerPosition()!);return}if(e.evt.button===0)press(e,500);else return
     if(mode==='draw'){const q=at(e);down.current=q;setCur(q);if(!start)setStart(q)}else if(e.target===e.target.getStage())setSel({})}}
    onPointerMove={e=>{if(Math.hypot(e.evt.clientX-from.current.x,e.evt.clientY-from.current.y)>10)unhold();if(mode==='draw'&&!multi.current)setCur(at(e))}}
    onPointerUp={e=>{unhold();if(mode!=='draw'||multi.current||!down.current)return;const q=at(e);down.current=null
     if(start&&dist(start,q)>=10)finish(q)}}
    onTouchMove={e=>{const[a,b]=e.evt.touches;if(!b)return;e.evt.preventDefault();multi.current=true;e.target.getStage()!.stopDrag();setStart(null)
     const r=box.current!.getBoundingClientRect(),d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
     if(pinch.current)zoom({x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top},d/pinch.current);pinch.current=d}}
    onTouchEnd={()=>{pinch.current=0}}>
    <Layer>
     {grid}
     {rooms.map((r,i)=><Line key={'r'+i} name={'room:'+i} closed points={r.points.flatMap(q=>[q.x,q.y])} fill={sel.room===i?'#f6d58a':'#dcebd9'} onClick={()=>mode==='select'&&setSel({room:i})} onTap={()=>mode==='select'&&setSel({room:i})}/>)}
     {p.walls.map(w=><Line key={w.id} name={'wall:'+w.id} points={[w.a.x,w.a.y,w.b.x,w.b.y]} stroke={sel.wall===w.id?'#d9480f':'#17324d'} strokeWidth={w.thickness} lineCap="square" hitStrokeWidth={Math.max(w.thickness,28*px)}
       onClick={()=>mode==='select'&&setSel({wall:w.id})} onTap={()=>mode==='select'&&setSel({wall:w.id})}/>)}
     {p.openings.map(o=>{const w=p.walls.find(w=>w.id===o.wallId)!,L=dist(w.a,w.b),at2=(d:number)=>[w.a.x+(w.b.x-w.a.x)*d/L,w.a.y+(w.b.y-w.a.y)*d/L]
       const pick=()=>mode==='select'&&setSel({op:o.id})
       return <Line key={o.id+o.offset} name={'op:'+o.id} points={[...at2(Math.max(0,o.offset-o.width/2)),...at2(Math.min(L,o.offset+o.width/2))]} stroke={sel.op===o.id?'#d9480f':o.kind==='door'?'#b7791f':'#2b8fd6'} strokeWidth={w.thickness+2} hitStrokeWidth={Math.max(w.thickness,32*px)}
        draggable={mode==='select'} onClick={pick} onTap={pick} onDragStart={pick}
        onDragEnd={e=>{const q=e.target.getStage()!.getRelativePointerPosition()!;e.target.position({x:0,y:0});editOpening(o.id,{offset:dist(w.a,project(q,w.a,w.b))})}}/>})}
     {p.furniture.map(f=>{const pick=()=>mode==='select'&&setSel({f:f.id}),red=bad.has(f.id),art=!!catalog[f.model].art
       const drop=(x:number,y:number)=>putF(art?hangInside({...f,x:Math.round(x),y:Math.round(y)},p.walls,rooms.map(r=>r.points)):snapToWall({...f,x:Math.round(x),y:Math.round(y)},p.walls))
       return <Group key={f.id+f.x+','+f.y} name={'f:'+f.id} x={f.x} y={f.y} draggable={mode==='select'} onClick={pick} onTap={pick} onDragStart={pick}
        onDragEnd={e=>drop(e.target.x(),e.target.y())}>
        <Group rotation={f.rotation}>
         <Rect x={-f.w/2} y={-f.d/2} width={f.w} height={f.d} fill={f.color??catalog[f.model].color} opacity={.85} stroke={red?'#e00':sel.f===f.id?'#d9480f':'#17324d'} strokeWidth={(red||sel.f===f.id?3:1)*px}/>
         <Line points={[-f.w/2,-f.d/2+6,f.w/2,-f.d/2+6]} stroke="#17324d" strokeWidth={5} listening={false}/>
        </Group>
        <Text x={art?-45*px:-f.w/2} y={-7*px} width={art?90*px:f.w} align="center" text={catalog[f.model][lang]} fontSize={12*px} fill="#000" listening={false}/></Group>})}
     {p.walls.map(w=>label('l'+w.id,((m,L)=>({x:m.x+(w.a.y-w.b.y)/L*24*px,y:m.y+(w.b.x-w.a.x)/L*18*px}))(mid(w.a,w.b),dist(w.a,w.b)),`${Math.round(dist(w.a,w.b))}`,'#a23b0a'))}
     {rooms.map((r,i)=>label('n'+i,labelPoint(r.points),`${roomName(i)}\n${lang==='ar'?'\u200F':''}${r.area.toFixed(2)} ${t.m}`))}
     {mode==='select'&&wall&&<>{push('m',wall.id,mid(wall.a,wall.b))}{[wall.a,wall.b].map((c,i)=>handle('e'+i,c,false,n=>commit(moveCorner(p,c,n))))}</>}
     {mode==='select'&&picked&&picked.points.map((a,i)=>{const b=picked.points[(i+1)%picked.points.length],w=wallOn(p.walls,a,b);return w&&dist(a,b)>60?push('s'+i,w.id,mid(a,b)):null})}
     {mode==='draw'&&start&&cur&&<><Line points={[start.x,start.y,cur.x,cur.y]} stroke="#d9480f" strokeWidth={3*px} dash={[10*px,6*px]}/>{label('live',{x:cur.x,y:cur.y-24*px},`${Math.round(dist(start,cur))} ${t.cm}`,'#d9480f')}</>}
     {mode==='draw'&&start&&<Circle x={start.x} y={start.y} radius={6*px} fill="#d9480f"/>}
    </Layer>
   </Stage>}
   {menu&&!is3d&&<div className="menu" role="menu" dir={lang==='ar'?'rtl':'ltr'} style={{left:menu.x,top:menu.y}}>{(['del','move','size'] as const).map(a=><button role="menuitem" key={a} onClick={()=>act(a)}>{t[a==='del'?'delOp':a]}</button>)}</div>}
   {!is3d&&<div className="zoom"><button aria-label="zoom in" onClick={()=>zoom({x:size.w/2,y:size.h/2},1.3)}>+</button><button aria-label="zoom out" onClick={()=>zoom({x:size.w/2,y:size.h/2},1/1.3)}>−</button></div>}
  </div>
  <footer>{note&&<p className="warn" role="alert" onClick={()=>setNote('')}>{note}</p>}
   {moving?<><p>{t.place}</p><button onClick={()=>setMoving(null)}>{t.cancel}</button></>:present!==null?<><button onClick={()=>setPresent(null)}>{t.exitpres}</button>{rooms[present]&&<p>{roomName(present)}</p>}</>:is3d?walk===null?<><p>{t.orbit}</p><div className="row">{rooms.map((_,i)=><button key={i} onClick={()=>{setHere(i);setWalk(i)}}>{t.walk}: {roomName(i)}</button>)}</div>{rooms.length>0&&<button onClick={()=>setPresent(0)}>{t.pres}</button>}</>
    :<><button onClick={()=>setWalk(null)}>{t.exit}</button>{rooms[here]&&<><p>{roomName(here)}</p>{styleBar(here)}</>}</>:lib?<><div className="row">{(Object.keys(cats) as Cat[]).map(c=><button key={c} aria-pressed={c===lib} onClick={()=>setLib(c)}>{cats[c][lang==='ar'?0:1]}</button>)}</div><div className="row">{Object.entries(catalog).filter(([,i])=>i.cat===lib).map(([k,i])=><button key={k} onClick={()=>place(k)}>{i[lang]}</button>)}</div></>
   :fur?<>{bad.has(fur.id)&&<p className="warn" role="alert">{t.overlap}</p>}{num(fur.id+'w',t.w,fur.w,n=>putF({...fur,w:n}),10)}{num(fur.id+'d',t.d,fur.d,n=>putF({...fur,d:n}),10)}{num(fur.id+'h',t.h,fur.h,n=>putF({...fur,h:n}),10)}{num(fur.id+'r',t.rot,fur.rotation,n=>putF({...fur,rotation:n%360}),0,'°')}<button onClick={()=>putF({...fur,rotation:(fur.rotation+45)%360})}>+45°</button><div className="row">{palette.map(c=><button key={c} className="swatch" aria-label={t.color+' '+c} aria-pressed={(fur.color??catalog[fur.model].color)===c} style={{background:c}} onClick={()=>putF({...fur,color:c})}/>)}</div>{catalog[fur.model].art&&num(fur.id+'z',t.hang,fur.z??120,n=>putF({...fur,z:n}),0)}<button onClick={()=>{const id=uid();putF({...fur,id,x:fur.x+30,y:fur.y+30});setSel({f:id})}}>{t.dup}</button><button onClick={()=>{removeF(fur.id);setSel({})}}>{t.delOp}</button></>
   :op?<>{num(op.id+'w',t.w,op.width,n=>editOpening(op.id,{width:n}),30)}{num(op.id+'h',t.h,op.height,n=>editOpening(op.id,{height:n}),30)}{op.kind==='window'&&num(op.id+'s',t.sill,op.sill,n=>editOpening(op.id,{sill:n}),0)}<button onClick={()=>{removeOpening(op.id);setSel({})}}>{t.delOp}</button></>
   :wall?<>{num(wall.id+'l',t.len,dist(wall.a,wall.b),n=>editWall(wall.id,{length:n}),10)}{num(wall.id+'t',t.th,wall.thickness,n=>editWall(wall.id,{thickness:n}))}{num(wall.id+'h',t.h,wall.height,n=>editWall(wall.id,{height:n}),50)}<button onClick={()=>add('door')}>{t.door}</button><button onClick={()=>add('window')}>{t.win}</button><button onClick={()=>{removeWall(wall.id);setSel({})}}>{t.del}</button></>
   :sel.room!==undefined&&rooms[sel.room]?<><label>{t.name}<input key={roomName(sel.room)} defaultValue={roomName(sel.room)} onBlur={e=>e.target.value!==roomName(sel.room!)&&rename(sel.room!,e.target.value)} onKeyDown={e=>e.key==='Enter'&&e.currentTarget.blur()}/></label>{(['x','y'] as const).map(k=>{const b=bounds(rooms[sel.room!].points),v=k==='x'?b.x1-b.x0:b.y1-b.y0;return <span className="field" key={k}>{num('r'+sel.room+k,k==='x'?t.w:t.d,v,n=>commit(sizeRoom(p,rooms[sel.room!].points,k,n)),100)}</span>})}{styleBar(sel.room)}</>
   :start?<button onClick={()=>setStart(null)}>{t.done}</button>:<p>{t.hint}</p>}
  </footer>
  <Projects lang={lang} show={files} onClose={()=>setFiles(false)} shot={shot} onSwitch={()=>{setSel({});setStart(null);setWalk(null);setLib(null);setNote('');setView({x:40,y:40,s:.4})}}/>
 </main>
}
