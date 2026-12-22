function studio(T,ui,initialCase,onLoss){
 const el=ui.stage,k=towerKit(T),world=new T.Scene(),root=k.group(world)
 const cam=new T.PerspectiveCamera(34,1,2,6000)
 const gpu=new T.WebGLRenderer({alpha:true,antialias:true})
 el.append(gpu.domElement)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const mb=primeR2(T,k,root,primeHoles)
 batchMeshes(T,root)
 world.environment=studioMaterials(T,k)
 world.add(new T.HemisphereLight(0xeceaff,0x787293,.66))
 function lamp(x,y,z,color,power){
   return k.add(world,new T.DirectionalLight(color,power),x,y,z)
 }
 lamp(-1,2,2,0xf1eaff,1.27)
 const rim=lamp(-2,1,-1,0xb761ff,4),fill=lamp(2,.4,.4,0x73dfff,2.6)
 const key=lamp(270,420,260,0xffeeff,1.45)
 key.castShadow=true
 Object.assign(key.shadow.camera,{left:-355,right:355,top:355,bottom:-355,near:5,far:1250})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=1.3
 gpu.shadowMap.type=T.PCFSoftShadowMap
 root.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
 const emissives=new Map()
 let tower,shell,caseKit,chassis,fans=[]
 // The chassis owns its textures, geometry and instanced meshes.
 function changeCase(next){
   if(next===chassis)return
   if(shell){
     root.remove(shell)
     const resources=new Set(caseKit.textures)
     shell.traverse(o=>{
       if(o.isInstancedMesh)resources.add(o)
       if(o.geometry&&!o.isSprite)resources.add(o.geometry)
       if(o.material)resources.add(o.material)
     })
     resources.forEach(o=>o.dispose())
     emissives.clear()
   }
   chassis=next
   const floorY=next.topPsu?next.layout.bottom-12:-233
   floor.position.y=floorY-1
   grid.position.y=floorY-2
   shell=k.group(root)
   caseKit=towerKit(T)
   tower=buildChassis(T,caseKit,shell,chassis,primeHoles)
   tower.opacity=caseKit.glass.opacity
   batchMeshes(T,shell)
   shell.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=o.receiveShadow=true})
   for(const {p} of tower.moving){
     const m=p.children.find(o=>o.isMesh&&o.material.emissive&&!o.material.transparent)
     if(m){m.material=m.material.clone();m.material.userData.panel=true}
   }
   tower.fans.forEach(f=>f.traverse(o=>{
     if(o.material?.emissive)emissives.set(o.material,o.material.emissiveIntensity)
   }))
   fans=tower.fans.map((f,i)=>{
     if(!chassis.layout.fans[i].lit)return null
     const light=k.add(f,new T.PointLight(f.userData.light||(i===1?0x419bff:0xc153ff),18000,162),24,0,10)
     light.visible=lights&&qualityLevel>1
     return light
   }).filter(Boolean)
   updateLights()
 }
 function updateLights(){
   emissives.forEach((v,m)=>m.emissiveIntensity=lights?v:0)
   for(const kit of [caseKit,k])kit.rgb.color.set(lights?0xe286ff:0x444450)
 }
 const pool=k.add(world,new T.PointLight(0xad43ff,47000,380),-220,141,86)
 const accent=k.add(world,new T.PointLight(0x307eff,24900,315),-5,-51,56)
 const shadow=k.surface(256,256,c=>{
   const g=c.createRadialGradient(128,128,0,128,128,127)
   g.addColorStop(0,'#01010a');g.addColorStop(.56,'#03020bd0');g.addColorStop(1,'#4f19a000')
   c.fillStyle=g;c.fillRect(0,0,256,256)
 })
 const floor=k.mesh(world,new T.PlaneGeometry(836,494),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),0,-234,0)
 floor.rotation.x=-Math.PI/2
 const grid=k.add(world,new T.GridHelper(1250,25,0x9977ff,0x7353c1),0,-235,0)
 grid.material.transparent=true;grid.material.opacity=.26;grid.visible=false
 const box=new T.Box3(),outline=new T.Box3Helper(box,0x67fdff)
 world.add(outline);outline.visible=false
 let view=[.74,.29,1140,0,-14,0],goal=view.slice(),open=0,windowOpen=0,expanded=false,hidden=false
 let step=0,flight=0,screws=0,clock=0,tour=null,spin=false,paused=false,pan=false,lights=true
 let frame=0,last=0,fps=60,inView=true,lost=false
 const press=(id,value)=>ui[id].setAttribute('aria-pressed',String(value))
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
 function overview(){
   const {front,cap,back,windowZ}=chassis.layout
   if(chassis.topPsu)return [.84,.33,986,-24,62,-2]
   if(chassis.model==='ds1113')return [.83,.34,1010,-52,-10,-2]
   const angle=chassis.model==='td500'?.89:.74
   return [angle,.29,1140+Math.max(0,cap-233)*2,(front-224)/2,(cap-233)/2-14,(back+windowZ)/2]
 }
 function home(){
   goal=step===2?[.24,.14,540,-120,70,-66]:step===1?[.09,.06,475,77,63,207]:
     expanded?[-.07,.15,1770,-162,28,0]:overview()
   view[0]=goal[0]+Math.atan2(Math.sin(view[0]-goal[0]),Math.cos(view[0]-goal[0]))
   outline.visible=false;ui.part.hidden=true
 }
  const cache=new Map(),accessories=k.group(root)
 let opening=1 ,routeProgress=1,layout=[],current=0,finished=false,progress=0,loom,wireKey='',wireIndex=-1,wired=new Set(),xray=false
 const beacon=k.group(root)
 for(const [x,y] of [[-137,71],[-141,65]])k.mesh(beacon,new T.TorusGeometry(3,.27,6,32),k.ice,x,y,-56)
 const views=[
   [.74,.29,1140,0,-14,0],[.24,.14,540,-120,70,-66],
   [.52,-.49,185,-119,91,-48],[.26,-.42,129,-118,88,-54],
   [.86,.31,480,-110,91,33],[.72,.24,362,-48,92,-4],
   [.46,-.45,607,-83,4,24],[3.41,.18,440,-85,-46,-102],
   [2.59,-.38,696,-112,-147,-80],[.45,.18,880,0,0,0],[.71,.22,1160,0,-12,0]
 ]
 function macro(){
   if(current===7&&chassis.layout.driveBay){
     const [x,y]=chassis.layout.driveBay
     return [3.62,.39,505,x,y,-61]
   }
   if(current===8&&chassis.topPsu)return [.42,-.31,655,-128,214,76]
   if(current===6&&chassis.vertical)return [.33,.12+.29*blend(progress,.45,.91),layout[6].dimensions[0]*2+166,-220+layout[6].dimensions[0]/2,-32,49]
   if(current===7&&chassis.dual)return [3.46,.11,468,-146,99,-161]
   if(current===8&&chassis.dual)return [2.64,.22,705,-134,-115,-192]
   if(current===7&&layout[7].hdd)return [2.71,-.26,508,55,-155,-30]
   if(current===4&&layout[4].id==='stock')return [.37,.2,303,-120,88,-29]
   if(current===6)return [.32,-.58,layout[6].dimensions[0]*2.1+147,-220+layout[6].dimensions[0]/2,4,31]
   if(current===9&&wireIndex>=0){
     const line=loom.routes[wireIndex].l
     const [x,y,z]=line.path.at(-1)
     if(line.id==='data')return [.52,-.35,306,x,y,z]
     return [line.reverse?3.42:.29,y<0?-.28:.25,403,x,y,z]
   }
   return views[current].slice()
 }
 let notes=[],custom=false
 function routeView(){
   const {bounds,l}=loom.routes[wireIndex]
   const [yaw,pitch]=l.id==='data'?[.83,-.31]:[l.reverse?3.52:.39,.22]
   return [yaw,pitch,Math.max(290,bounds.radius*4.4),...bounds.center.toArray()]
 }
 // Draw the active path through opaque panels without changing the materials of the case.
 const projected=k.V()
 function traceRoute(){
   const visible=current===9&&wireIndex>=0&&ui.cameraMode.value==='route'
   ui.wireMap.style.display=visible?'':'none'
   if(!visible)return
   const {samples,l,tip}=loom.routes[wireIndex]
   const fraction=tour?.type==='lead'?routeProgress:wired.has(l.id)?1:0
   const w=el.clientWidth/2,h=el.clientHeight/2
   cam.updateMatrixWorld()
   function project(p){
     projected.copy(p).project(cam)
     return [(1+projected.x)*w,(1-projected.y)*h]
   }
   const points=samples.map(project)
   const line='M'+points.join(' L')
   ui.wireLine.setAttribute('d',line)
   const end=fraction?project(tip):points[0]
   const drawn=points.slice(0,1+Math.floor(fraction*(points.length-1)))
   ui.wireDone.setAttribute('d',fraction?'M'+drawn.join(' L')+' L'+end:'')
   ui.wireTip.setAttribute('transform','translate('+end+')')
   ui.wireStart.setAttribute('transform','translate('+points[0]+')')
   ui.wireEnd.setAttribute('transform','translate('+points.at(-1)+')')
 }
 function annotate(){
   const mounting=current===5||current===6
   const on=notes.length&&!custom&&!spin&&ui.cameraMode.value==='macro'&&
     (mounting?(!finished||current===6):!tour&&!finished&&innerWidth>1110)
   ui.notes.hidden=!on
   if(!on)return
   const w=el.clientWidth,h=el.clientHeight
   cam.updateMatrixWorld()
   const anchors=cache.get(layout[current]?.id)?.anchors
   notes.forEach(({label,path,dot,point,anchor},i)=>{
     const target=anchor==='key'?mb.dimmKeys[progress<.54?0:1]:anchors?.[anchor]
     if(target)target.getWorldPosition(point)
     const v=point.clone().project(cam),x=(1+v.x)*w/2,y=(1-v.y)*h/2
     const hide=Math.abs(v.x)>.98||Math.abs(v.y)>.98||Math.abs(v.z)>1||
       (current===6&&i===1&&progress>(chassis.vertical?.25:.36))||(current===5&&(anchor==='bank'?progress>.55:progress>.91))
     label.hidden=hide;path.parentNode.style.display=hide?'none':''
     if(hide)return
     const startX=label.offsetLeft+(i?label.offsetWidth:0),startY=label.offsetTop+label.offsetHeight/2
     dot.setAttribute('cx',x);dot.setAttribute('cy',y)
     path.setAttribute('d','M'+startX+' '+startY+' H'+(startX+(i?1:-1)*18)+' L'+x+' '+y)
   })
 }
 function focus(){
   custom=false
   const mode=ui.cameraMode.value
   outline.visible=false;ui.part.hidden=true
   xray=mode==='clear'
   goal=mode==='route'&&current===9?routeView():mode==='macro'?macro():mode==='front'?[1.57,.06,1010,0,0,0]:
     mode==='rear'?[-1.57,.04,1010,0,0,0]:mode==='wires'?[3.3,.14,975,0,0,0]:overview()
   if(mode==='wires'){expanded=true;hidden=false}
   if(mode==='clear')goal=[.35,.18,1020,0,0,0]
   if(chassis.topPsu&&['front','rear','wires','clear'].includes(mode))goal[4]=65
   if(!current||current===1&&step===1){
     if(mode==='macro')home()
   }
   view[0]=goal[0]+Math.atan2(Math.sin(view[0]-goal[0]),Math.cos(view[0]-goal[0]))
 }
 function configure(index,config,settled,connections,active){
   changeCase(config[0])
   opening=index===2&&!settled&&!reduced.matches&&!paused?0:1;current=index;layout=config;custom=false
   ui.notes.replaceChildren()
   notes=labels(index,config[index],tower,chassis).map(([text,...coords])=>{
     const label=document.createElement('span')
     label.textContent=text
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
     svg.innerHTML='<path/><circle r="4"/>'
     ui.notes.append(svg,label)
     const anchor=typeof coords[0]==='string'?coords[0]:null
     return {label,path:svg.firstChild,dot:svg.lastChild,anchor,point:anchor?k.V():k.V(...coords)}
   })
   routeProgress=1;finished=settled;progress=+settled;wireIndex=active;wired=connections
   ui.routeOption.hidden=ui.routeOption.disabled=index!==9
   ui.cameraMode.value=index===9?'route':'macro'
   ui.replayWire.hidden=true
   for(const {part} of cache.values())part.visible=false
   for(let i=2;i<=Math.min(index,8);i++){
     const d=config[i]
     if(!cache.has(d.id))cache.set(d.id,buildHardware(T,k,accessories,i,d))
     const m=cache.get(d.id)
     m.part.visible=i!==3||index===3||index===4&&!settled
     m.pose(i<index?1:progress,chassis)
   }
   k.details.forEach(g=>g.visible=qualityLevel>=2)
   if(index>=9){
     const id=chassis.id+':'+config.slice(4,9).map(d=>d.id).join(':')
     if(id!==wireKey){
       if(loom){
         accessories.remove(loom.bundle)
         loom.bundle.traverse(o=>{
           if(o.geometry?.type==='TubeGeometry'||o.geometry?.type==='TorusGeometry')o.geometry.dispose()
           if(o.isInstancedMesh)o.dispose()
           if(o.geometry?.type==='TorusGeometry')o.material.dispose()
         })
       }
       loom=routeWires(T,k,accessories,harness(config));wireKey=id
     }
     loom.routes.forEach(({g,ends,l,show},i)=>{
       show(1);g.visible=connections.has(l.id);ends.visible=i===active&&index===9
       if(i===active&&index===9)ui.replayWire.hidden=!g.visible
     })
   }
   if(loom)loom.bundle.visible=index>=9
   set(index===0?0:index===1&&!settled?1:2,index<10?settled:index===10&&!settled)
   expanded=index===10?!settled:index>0||settled
   focus();sync()
 }
 const guides=k.group(root)
 const cyan=new T.MeshBasicMaterial({color:0x5dfaff,transparent:true,opacity:.82,depthWrite:false})
 const arrows=[]
 for(let i=0;i<4;i++){
   const g=k.group(guides)
   k.cylinder(g,0,0,8,.52,16,cyan)
   k.mesh(g,new T.ConeGeometry(2.4,6,16),cyan,0,0,0).rotation.x=-Math.PI/2
   arrows.push(g)
 }
 const slotGlow=k.block(guides,0,0,0,1,1,1,cyan)
 function pose(){
   const t=progress,install=current===2
   const up=install?blend(opening,.28,1)*(1-blend(t,.69,.94)):0
   mb.lid.rotation.x=-1.65*up;mb.lever.rotation.x=-1.23*(install?blend(opening,0,.43)*(1-blend(t,.88,1)):0)
   beacon.visible=install&&t<.7
   guides.visible=!finished&&[2,4,5,6].includes(current)&&t<.67
   guides.rotation.x=current===6&&chassis.vertical?-Math.PI/2:0
   if(current===6&&chassis.vertical)guides.position.set(0,-64,60)
   else guides.position.set(0,0,0)
   if(guides.visible){
     const anchors={
       2:[[-136,72],[-104,104]],
       4:[[-157.5,50.5],[-82.5,50.5],[-157.5,125.5],[-82.5,125.5]],
       5:[[-66,49],[-66,134],[-57,49],[-57,134]],
       6:[[-159,18],[-102,18]]
     }[current]
     arrows.forEach((g,i)=>{
       g.visible=i<anchors.length&&(current!==5||t<(i<2?.32:.67))
       if(g.visible)g.position.set(...anchors[i],-49)
     })
     slotGlow.visible=current===6
     slotGlow.position.set(-129,18,-56);slotGlow.scale.set(82,3,.7)
   }
   tower.glows.forEach(s=>s.visible=lights&&qualityLevel>1&&(current===0||current===10&&windowOpen<.18))
   if(loom&&current===9&&wireIndex>=0){
     const cable=loom.routes[wireIndex]
     cable.ends.visible=ui.cameraMode.value!=='route'
     cable.show(routeProgress)
   }
   for(const {a,clip,vertical,x} of mb.latches){
     const end=vertical?(x===148?.52:.95):.76
     clip.rotation.y=current===(vertical?5:6)?a*.74*(1-blend(t,end-.07,end+.06)):0
   }
   if(current>=2&&current<=8){
     cache.get(layout[current].id).pose(t,chassis)
     if(current===4)cache.get(layout[3].id).part.visible=t<.76
   }
   tower.fans.forEach((obj,i)=>obj.visible=!(current>=4&&layout[4].id==='h60'&&chassis.layout.fans[i].place==='rear'))
   tower.slots.forEach((obj,i)=>obj.visible=current<6||i>=2)
   const routing=current===9&&(ui.cameraMode.value==='route'||ui.cameraMode.value==='macro')
   tower.psu.visible=!routing&&current!==8&&!(current===7&&layout[7].hdd)&&!xray
   for(const {p} of tower.moving)p.visible=!xray&&ui.cameraMode.value!=='wires'&&!(open>.99&&current>=2&&current<10&&ui.cameraMode.value!=='explode')
 }
 ui.cameraMode.onchange=()=>{
   spin=false
   if(ui.cameraMode.value==='explode'){expanded=true;hidden=false;home();xray=false;goal=[-.07,.15,1770,-162,chassis.topPsu?93:28,0]}
   else{expanded=current===10?false:current>0||finished;focus()}
   sync()
 }

 function draw(){
   const [a,b,r,x,y,z]=view,d=r*Math.max(1,1/cam.aspect)
   cam.position.set(x+d*Math.sin(a)*Math.cos(b),y+d*Math.sin(b),z+d*Math.cos(a)*Math.cos(b))
   cam.lookAt(x,y,z)
   for(const {p,start,delta,key} of tower.moving){
     const glass=key==='glass'||key==='bolt',bolt=key.endsWith('Bolt')||key==='bolt'
     const t=glass?windowOpen:open
     const f=bolt?ease(t*2):ease((t-.25)/.75)
     p.position.copy(start).addScaledVector(delta,f)
     if(bolt){p.rotation.x=f*6;p.position.z=start.z+delta.z*ease((t-.25)/.75)}
     if(glass)p.position.x-=f*438
   }
   tower.marks.visible=windowOpen>.9&&flight<.95
   mb.board.visible=step>0
   mb.board.position.set(-214+177*(1-ease(flight*2))+20*(1-ease((flight-.8)*5)),179,-70+277*(1-ease(flight*2-1)))
   mb.marks.visible=screws<.95
   mb.bolts.forEach((o,i)=>{
     const t=ease(screws*2-i*.2)
     o.visible=screws>0;o.position.z=1.6+57*(1-t);o.rotation.z=t*12
   })
   pose();annotate();traceRoute();gpu.render(world,cam)
 }
 let qualityLevel=1,autoLimit=3,sampleTime=0,samples=0,previousFrame=0
 function monitorFrame(now){
   // Measure animation callbacks before the render cap. Ignore idle gaps and paused tabs.
   const gap=now-previousFrame
   previousFrame=now
   if(ui.quality.selectedIndex||qualityLevel<=1||paused||reduced.matches||!inView||gap>300){
     sampleTime=samples=0
     return
   }
   sampleTime+=gap;samples++
   if(sampleTime<1800)return
   if(sampleTime/samples>(qualityLevel===3?29:36)){
     autoLimit=qualityLevel-1
     quality()
   }
   sampleTime=samples=0
 }
 function quality(){
   if(lost)return
   const manual=ui.quality.selectedIndex
   const q=manual||(innerWidth<800||navigator.hardwareConcurrency<=4?1:autoLimit)
   ui.quality.dataset.level=ui.quality.options[q].text
   ui.quality.title=(manual?'':'Auto - ')+ui.quality.dataset.level
   const ratio=Math.min([0,1,1.4,2,2.6][q],devicePixelRatio*(manual&&q>=3?1.45:1))
   if(gpu.getPixelRatio()!==ratio)gpu.setPixelRatio(ratio)
   qualityLevel=q;fps=[0,24,30,48,60][q];k.details.forEach(g=>g.visible=q>=2)
   gpu.shadowMap.enabled=q>=3
   accent.visible=pool.visible=q>1&&lights
   fans.forEach(l=>l.visible=q>1&&lights)
   const w=el.clientWidth,h=el.clientHeight
   if(!w||!h)return
   gpu.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw()
 }
 function play(t){
   if(tour.type==='lead'){routeProgress=ease(t/1.65)}else if(tour.type==='case'){
     const u=ease(t/6)
     goal=[.63+Math.PI*2*u-.32*ease((t-6)/3),.22+.19*Math.sin(Math.PI*u),1100-130*Math.sin(Math.PI*u)+285*ease((t-6)/3),0,12,0]
     caseKit.glass.opacity=tower.opacity+.24*Math.sin(Math.PI*ease((t-5)/2))
     tower.moving.forEach(({p})=>p.traverse(o=>{
       if(o.material?.emissive&&o.material.userData.panel)o.material.emissive.setRGB(.22,.06,.44).multiplyScalar(Math.sin(Math.PI*ease((t-5)/2)))
     }))
     windowOpen=ease((t-6)/1.7);open=ease((t-7.2)/1.9)
     if(t>=9.2){
       const blend=ease((t-9.2)/1.5)
       goal=[Math.PI*2+.31-.265*blend,.22-.04*blend,1385-185*blend,-25*blend,12-12*blend,0]
     }
     if(chassis.topPsu)goal[4]+=62
   }else if(tour.type==='mount'){
     progress=ease(t/tour.duration);goal=macro();goal[2]*=1-.1*progress
   }else if(tour.type==='finish'){
     open=1-ease(t/1.7);windowOpen=1-ease((t-1)/1.8)
     progress=ease(t/7)
     goal=[.71+Math.PI*2*ease((t-2.4)/4.6),.22+.16*Math.sin(progress*Math.PI),1160+115*Math.sin(Math.PI*progress),0,-12,0]
     if(chassis.topPsu)goal[4]=62
   }else{
     flight=ease(t/3);screws=ease((t-3)/2)
     goal=[.12,.09,490+310*Math.sin(Math.PI*flight),77-197*ease(flight*2),70,207-277*ease(flight*2-1)]
   }
   if(t>=tour.duration){
     if(tour.type==='case'){goal[0]-=Math.PI*2;view[0]-=Math.PI*2}
     if(tour.type==='finish'){goal[0]-=Math.PI*2;view[0]-=Math.PI*2}
     const done=tour.done;expanded=tour.type!=='finish';tour=null;step=step?2:0;finished=true;done();sync()
   }
 }
 function tick(now){
   frame=0
   if(lost||document.hidden||(!inView&&!tour))return
   monitorFrame(now)
   const dt=Math.min(.25,Math.max(0,(now-last)/1000))
   if(!paused&&!reduced.matches&&dt<.96/fps){frame=requestAnimationFrame(tick);return}
   last=now;opening=Math.min(1,opening+dt*1.4)
   if(tour&&!paused){clock+=dt;play(inView?clock:tour.duration)}
   if(spin&&!paused&&!tour)goal[0]+=dt*.4
   if(!tour){
     open+=(+expanded-open)*Math.min(1,dt*5)
     windowOpen+=(+(expanded||hidden)-windowOpen)*Math.min(1,dt*5)
   }
   view=view.map((v,i)=>v+(goal[i]-v)*(1-Math.exp(-dt*8)))
   if(inView&&!paused&&!reduced.matches&&(current===0||current===10&&windowOpen<.1)){
     for(const rotor of caseKit.rotors)rotor.rotation.z-=dt*3.6
     if(current===10)for(const rotor of k.rotors)rotor.rotation.z-=dt*3.6
   }
   draw()
   const changing=view.some((v,i)=>Math.abs(goal[i]-v)>.0001)||Math.abs(open-Number(expanded))>.0001||Math.abs(windowOpen-Number(expanded||hidden))>.0001
   const rotating=current===10&&windowOpen<.1||current===0&&caseKit.rotors.length>0
   if(!frame&&!paused&&!reduced.matches&&(tour||spin||changing||opening<1||rotating))frame=requestAnimationFrame(tick)
 }
 function wake(){
   if(lost||document.hidden||!inView&&!tour&&!reduced.matches&&!paused)return
   if(reduced.matches||paused){
     cancelAnimationFrame(frame);frame=0
     opening=1;if(!tour){open=+expanded;windowOpen=+(expanded||hidden);view=goal.slice()}
     draw()
   }else if(!frame){previousFrame=last=performance.now();frame=requestAnimationFrame(tick)}
 }
 function sync(){
   for(const b of ui.bar.querySelectorAll('button'))b.disabled=!!tour&&!['light','grid','size'].includes(b.id)
   ui.spin.disabled=!!tour||reduced.matches
   ui.split.textContent=expanded?'Собрать':'Разобрать'
   ui.cameraMode.disabled=!!tour
   for(const id of ['split','glass'])ui[id].disabled=!!tour||current>0&&current<10
   press('glass',hidden||expanded);press('pan',pan);press('spin',spin);press('light',lights);press('grid',grid.visible)
   press('size',!ui.dimensions.hidden);press('pause',paused)
   ui.pause.textContent=paused?'▶':'Ⅱ'
   ui.pause.title=paused?'Продолжить':'Пауза';ui.pause.setAttribute('aria-label',ui.pause.title)
   wake()
 }
 function set(n,opened=false){
   step=n;flight=screws=+(n===2);expanded=opened||!!n;hidden=spin=false
   home();sync()
 }
 function run(type,done){
   if(type==='lead'){
     const cable=loom.routes[wireIndex]
     cable.g.visible=true;routeProgress=0
   }
   spin=false;clock=0;paused=false;
   if(type==='finish'){
     ui.cameraMode.value='macro';xray=false
     if(!lights)controls.light()
   }else if(type!=='lead'){
     ui.cameraMode.value='macro';focus()
   }
   outline.visible=false;ui.part.hidden=true
   tour={type,done,duration:type==='lead'?2.1:type==='case'?11:type==='mount'?3.4:type==='finish'?7:5.4}
   if(reduced.matches)play(tour.duration)
   else last=performance.now()
   sync()
 }
 const zoom=f=>{custom=true;goal[2]=Math.max(88,Math.min(2300,goal[2]*f))}
 function move(dx,dy,shift){
   custom=true
   if(shift){
     const scale=goal[2]*.62/Math.min(el.clientWidth,el.clientHeight)
     goal[3]-=dx*scale*Math.cos(goal[0]);goal[4]+=dy*scale;goal[5]+=dx*scale*Math.sin(goal[0])
   }else{
     goal[0]-=dx*.009;goal[1]=Math.max(-1.48,Math.min(1.48,goal[1]+dy*.008))
   }
 }
 function pick(e){
   const b=el.getBoundingClientRect(),ray=new T.Raycaster()
   ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam)
   const hit=ray.intersectObject(root,true).find(({object:o})=>{
     if(o.material.transparent)return false
     for(;o;o=o.parent)if(!o.visible)return false
     return true
   })
   let obj=hit?.object
   while(obj&&!obj.name)obj=obj.parent
   if(!obj){focus();return}
   custom=true;box.setFromObject(obj);outline.visible=true;spin=false
   ui.part.hidden=false;ui.part.textContent=obj.name
   const center=box.getCenter(k.V()),size=box.getSize(k.V()).length()
   goal=[view[0],view[1],Math.min(1390,Math.max(165,size*2)),...center.toArray()]
 }
 const pointers=new Map()
 let dragged=false
 const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 el.onpointerdown=e=>{
   if(tour)return
   el.setPointerCapture(e.pointerId);dragged=pointers.size>0
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 el.onpointermove=e=>{
   const p=pointers.get(e.pointerId)
   if(!p||tour)return
   const dx=e.clientX-p.x,dy=e.clientY-p.y,multi=pointers.size===2
   if(!dragged&&Math.hypot(dx,dy)<4)return
   const old=multi?distance():0
   dragged=true;p.x=e.clientX;p.y=e.clientY
   if(multi)zoom((old||1)/(distance()||1));else move(dx,dy,pan||e.shiftKey||e.buttons===2)
   spin=false
   wake()
 }
 el.onpointerup=e=>{if(pointers.delete(e.pointerId)&&!dragged&&!tour){pick(e);sync()}}
 el.onpointercancel=e=>pointers.delete(e.pointerId)
 el.oncontextmenu=e=>e.preventDefault()
 el.onwheel=e=>{e.preventDefault();if(!tour){zoom(Math.exp(e.deltaY*.001));wake()}}
 el.onkeydown=e=>{
   if(tour||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key))return
   e.preventDefault()
   if(e.key.startsWith('Arrow'))move(({ArrowLeft:-20,ArrowRight:20})[e.key]||0,({ArrowUp:-20,ArrowDown:20})[e.key]||0,e.shiftKey)
   else zoom(e.key==='-'?1.2:.83)
   wake()
 }
 const controls={
   spin:()=>spin=!spin,pan:()=>pan=!pan,home:()=>{spin=false;ui.cameraMode.value=current===9?'route':'macro';focus()},zoom:()=>zoom(.8),out:()=>zoom(1.25),
   glass:()=>{custom=true;hidden=!(expanded||hidden);expanded=false;home()},split:()=>{custom=true;expanded=!expanded;hidden=false;home()},
   light:()=>{lights=!lights;updateLights();rim.intensity=lights?4:.3;fill.intensity=lights?2.6:1;quality()},
   grid:()=>grid.visible=!grid.visible,size:()=>ui.dimensions.hidden=!ui.dimensions.hidden,
   pause:()=>{paused=!paused}
 }
 for(const [id,fn] of Object.entries(controls))ui[id].onclick=()=>{
   if(tour&&!['pause','light','grid','size'].includes(id))return
   fn();sync()
 }
 ui.quality.onchange=()=>{
   autoLimit=3;sampleTime=samples=0
   quality()
 }
 document.addEventListener('visibilitychange',wake)
 reduced.onchange=()=>{if(reduced.matches&&tour)play(tour.duration);sync()}
 const resize=new ResizeObserver(quality)
 resize.observe(el)
 const visibility=new IntersectionObserver(([entry])=>{
   inView=entry.isIntersecting
   if(inView)wake()
 })
 visibility.observe(el)
 gpu.domElement.addEventListener('webglcontextlost',()=>{
   lost=true
   cancelAnimationFrame(frame)
   visibility.disconnect();resize.disconnect()
   document.removeEventListener('visibilitychange',wake)
   reduced.onchange=null
   const pending=tour
   tour=null
   onLoss()
   pending?.done()
   gpu.dispose()
 },{once:true})
 changeCase(initialCase)
 quality();sync()
 return {configure,run}
}
