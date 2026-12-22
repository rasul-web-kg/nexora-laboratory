// Optional WebGL viewer. The CSS scene remains available without a context.
;(()=>{
 let bootStart=performance.now()
 document.addEventListener('DOMContentLoaded',()=>bootStart=performance.now(),{once:true})
 const T=window.THREE,host=$('.scene')
 if(!T)return
 const canvas=document.createElement('canvas')
 let renderer
 try{
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:!lightMode,powerPreference:'low-power'})
 }catch{return}
 const world=new T.Scene(),eye=new T.PerspectiveCamera(32,1,.5,1400)
 const V=(...a)=>new T.Vector3(...a)
 const rig=buildTower(T,world)
 const {parts,names,rotors,details,rgb,air,aio,head,layer,cracks}=rig
 const offsets=[[0,0,0],[-97,29,-16],[-93,34,44],[-78,-17,47],[88,36,34],[-10,-39,61],[61,-21,36],[-72,-28,25],[0,56,22],[-93,34,45],[115,4,4],[70,6,54],[84,0,-116]]
 const tips=[...window.Array(13)].map((_,i)=>[
  'Каркас, пылевые сетки и опоры. Поверните корпус для осмотра портов.',
  'Сокет, питание VRM, CMOS, PCIe и память. Разъёмы находятся слева.',
  'Металлическая крышка распределяет тепло по основанию кулера.',
  'Три вентилятора снизу направляют воздух через пластины и тепловые трубки.',
  'Четыре модуля в отдельных слотах с защёлками.',
  'Планка NVMe подключена к слоту M.2 под видеокартой.',
  'Жёсткий диск в нижнем отсеке. Интерфейс SATA и отдельное питание.',
  'Внешний осмотр блока питания. Корпус блока остаётся закрытым.',
  'Сравните башенный кулер с водоблоком и верхним радиатором AIO.',
  'Виртуальный разрез. Паста заполняет микронеровности между крышкой CPU и кулером.',
  'ATX питает плату, EPS питает CPU, PCIe питает GPU. SATA соединяет диски с платой. Отдельные линии идут к вентиляторам, подсветке и портам.',
  'Тонкий SATA SSD в отдельном отсеке. Два разъёма для данных и питания.',
  'Переднее и боковое стекло с отражениями и креплениями.'
 ][i])
 const env=document.createElement('canvas');env.width=512;env.height=256
 const ctx=env.getContext('2d');ctx.fillStyle='#29273e';ctx.fillRect(0,0,512,256)
 for(const x of [18,168,292,433]){
   ctx.fillStyle=x===168?'#9c82ff':'#dddfff';ctx.fillRect(x,40,26,112)
 }
 const map=new T.CanvasTexture(env);map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace
 world.environment=map
 world.add(new T.HemisphereLight(0xf8ebff,0x706298,1.15))
 for(const [x,y,z,color,n] of [[-50,110,100,0xfffaff,2.4],[90,25,60,0x87bcff,2],[-70,-10,24,0xad53ff,2.5]]){
   const l=new T.DirectionalLight(color,n);l.position.set(x,y,z);world.add(l)
   if(x===-50){
     l.castShadow=true
     l.shadow.mapSize.set(1024,1024)
     Object.assign(l.shadow.camera,{left:-80,right:80,top:80,bottom:-80,near:5,far:280})
     l.shadow.normalBias=.19
     l.shadow.bias=-.00035
   }
 }
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 world.traverse(o=>{
   if(o.isMesh&&!o.material.transparent&&o.material.isMeshStandardMaterial){
     o.castShadow=true;o.receiveShadow=true
   }
 })
 const glow=new T.PointLight(0x9c4dff,1850,75);glow.position.set(12,20,18);world.add(glow)
 const shadowMap=document.createElement('canvas');shadowMap.width=shadowMap.height=128
 const c=shadowMap.getContext('2d'),g=c.createRadialGradient(64,64,2,64,64,64)
 g.addColorStop(0,'#000');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)
 const shadow=new T.Mesh(new T.PlaneGeometry(148,92),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowMap),transparent:true,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=-51;world.add(shadow)
 const centers=parts.map(o=>new T.Box3().setFromObject(o).getCenter(V()))
 const guides=centers.map((p,i)=>{
   const line=new T.Line(new T.BufferGeometry().setFromPoints([p,p.clone().add(V(...offsets[i]))]),new T.LineDashedMaterial({color:0xb1deff,dashSize:2,gapSize:2}))
   line.computeLineDistances();world.add(line);return line
 })
 const mist=new T.BufferGeometry(),points=new Float32Array(360*3),colors=new Float32Array(points.length)
 mist.setAttribute('position',new T.BufferAttribute(points,3));mist.setAttribute('color',new T.BufferAttribute(colors,3))
 const flow=new T.Points(mist,new T.PointsMaterial({size:2.25,vertexColors:true,transparent:true,opacity:.92,depthWrite:false}))
 flow.frustumCulled=false;world.add(flow)
 const highlight=new T.Box3Helper(new T.Box3(),0x75faff);world.add(highlight)
 const rim=new T.PointLight(0x6254ff,1100,66)
 rim.position.set(47,10,9);world.add(rim)
 const base=[.56,.082,227]
 let [az,el,distance]=base,goal=base.slice(),target=V(),focus=V()
 let part=-1,spread=0,separate=false,glass=true,wind=false,speed=1,quality=lightMode?1:2
 let heat=0,t=0,visible=false,dirty=true,disposed=false,last=0,id,selectedWire=null
 
 const bar=element('div',host,'engineBar')
 const b=(p,label,fn)=>button(p,label,fn)
 const selector=element('select',bar);selector.ariaLabel='Выбор компонента'
 selector.add(new Option('Все компоненты','-1'))
 names.forEach((name,i)=>selector.add(new Option(name,i)))
 selector.onchange=()=>look(+selector.value)
 const expand=b(bar,'На весь экран',()=>{
   const full=host.classList.toggle('theater')
   document.body.classList.toggle('viewPC',full)
   expand.textContent=full?'Свернуть':'На весь экран'
   resize()
 })
 const card=element('div',host,'engineCard')
 const title=element('strong',card)
 const description=element('p',card)
 const walk=element('div',card,'tour')
 const prev=b(walk,'← Назад',()=>look((part+names.length-1)%names.length))
 const next=b(walk,'Далее →',()=>look((part+1)%names.length))
 const close=b(card,'×',()=>{wind=false;look(-1)});close.ariaLabel='К компьютеру'
 const tools=element('div',host,'engineTools')
 function settings(open){tools.hidden=!open;card.hidden=open||(part<0&&!wind&&!rear)}
 const tune=b(bar,'Режимы',()=>settings(tools.hidden))
 tools.hidden=true;card.hidden=true
 const options=element('div',tools,'engineOptions')
 const zoom=n=>{goal[2]=Math.max(28,Math.min(610,goal[2]*n));wake()}
 b(options,'Приблизить',()=>zoom(.8));b(options,'Отдалить',()=>zoom(1.25))
 const glassBtn=b(options,'Скрыть стекло',()=>{
   glass=!glass;glassBtn.textContent=glass?'Скрыть стекло':'Вернуть стекло';look(-1)
 })
 const flowBtn=b(options,'Воздушный поток',()=>{
   wind=!wind;flowBtn.setAttribute('aria-pressed',wind);look(-1)
   if(wind){card.hidden=false;title.textContent='Схема потока';description.textContent='Бирюзовый • приток спереди. Оранжевый • выход сзади и сверху.';goal[2]=253}
 })
 b(options,'Показать кабели',()=>look(10))
 b(options,'Термопаста',()=>look(9))
 const switcher=b(options,'Охлаждение • AIO',()=>{
   air.visible=!air.visible;aio.visible=!air.visible
   switcher.textContent=air.visible?'Охлаждение • воздух':'Охлаждение • AIO';look(8)
 })
 air.visible=false
 function input(label,type){
   const input=element(type==='select'?'select':'input',element('label',tools,'',label))
   if(type!=='select')input.type=type
   return input
 }
 const rpm=input('Вентиляторы • виртуальная скорость','range')
 rpm.max=200;rpm.value=100;rpm.oninput=()=>{speed=rpm.value/100;wake()}
 const tone=input('RGB','color');tone.value='#cd83ff'
 tone.oninput=()=>{rgb.color.set(tone.value);glow.color.copy(rgb.color);wake()}
 const level=input('Качество','select')
 for(const v of ['Low','Medium','High','Ultra'])level.add(new Option(v))
 level.selectedIndex=quality;level.onchange=()=>{quality=level.selectedIndex;resize()}
 b(tools,'Готово',()=>settings(false))
 const modes=element('div',card,'engineOptions')
 function thermal(n){
   heat=n;layer.scale.x=n===1?2:5.6;layer.scale.z=n===1?2:5.6
   layer.material.color.set(n===2?0x81756a:0xc3bac6);cracks.visible=n===2
   description.textContent=['Паста заполняет микронеровности. Тепло переходит от CPU к основанию кулера.','Малая площадь контакта мешает передаче тепла.','Условное высыхание. Разрывы слоя ухудшают теплопередачу.'][n]+' Учебная схема.'
   Array.from(modes.children).forEach((v,i)=>v.setAttribute('aria-pressed',n===i));wake()
 }
 ;['Контакт','Недостаток','Высыхание'].forEach((label,i)=>b(modes,label,()=>thermal(i)))
 const cablePick=element('select',card);cablePick.ariaLabel='Маршрут кабеля'
 cablePick.add(new Option('Все маршруты',''))
 for(const name of new Set(rig.routes.map(o=>o.name)))cablePick.add(new Option(name,name))
 cablePick.onchange=()=>{selectedWire=cablePick.value;wake()}
 const portPick=element('select',card)
 portPick.ariaLabel='Порт задней панели'
 portPick.hidden=true
 portPick.add(new Option('Общий вид сзади',''))
 rig.ports.forEach(({name},i)=>portPick.add(new Option(name,i)))
 selector.add(new Option('Подключения','13'))
 let rear=false
 const marker=new T.Box3Helper(new T.Box3(),0x62ffed)
 world.add(marker)
 let connectedPort=false
 const plugButton=b(card,'Показать подключение',()=>{
   connectedPort=!connectedPort
   plugButton.textContent=connectedPort?'Отсоединить':'Показать подключение'
   goal=connectedPort?[-.84,.28,56]:[-Math.PI/2,.015,42]
   wake()
 })
 plugButton.hidden=true
 function portView(){
   connectedPort=false
   plugButton.hidden=!portPick.value
   plugButton.textContent='Показать подключение'
   for(const port of rig.ports)port.plug.position.x=-58
   const socket=rig.ports[portPick.value]
   marker.visible=!!socket
   title.textContent=socket?.name||'Задняя панель'
   description.textContent=socket?.help||'Выберите разъём из списка. Сверху находятся порты платы, ниже выходы видеокарты и питание.'
   focus=socket?socket.center.clone():V(-44,0,0)
   goal=[-Math.PI/2,.015,socket?42:186]
   if(socket){
     marker.box.setFromCenterAndSize(focus,V(3,socket.h+1.8,socket.w+1.8))
     marker.material.depthTest=false
     marker.renderOrder=20
   }
   wake()
 }
 portPick.onchange=portView
 b(options,'Подключения',()=>look(13))
 function look(i){
   rear=i===13
   portPick.hidden=!rear
   plugButton.hidden=true
   marker.visible=false
   if(rear){
     separate=false;wind=false;flowBtn.ariaPressed=false;part=-1
     selector.value='13';portPick.value=''
     card.hidden=false;tools.hidden=true;walk.hidden=true;modes.hidden=true;cablePick.hidden=true
     syncLabel();portView();return
   }
   part=i;selector.value=i;tools.hidden=true;card.hidden=i<0
   separate=false;wind=i===-1&&wind
   if(i>=0){title.textContent=names[i];description.textContent=tips[i]}
   walk.hidden=i<0;flowBtn.ariaPressed=wind
   modes.hidden=i!==9;cablePick.hidden=i!==10
   if(i===9)thermal(heat)
   goal=i<0?base.slice():[.38,.18,[210,156,43,142,90,54,86,113,178,76,208,74,210][i]]
   if(i===3)goal=[.2,-1.18,148]
   if(i===9)goal=[-.64,.28,82]
   focus=i<0?V():i===9?V(-12,15,0):centers[i].clone()
   if(i===10)goal[0]=-.48
   syncLabel();wake()
 }
 function syncLabel(){
   $('#explode').textContent=separate?'Собрать ПК':'Разобрать ПК'
   $('#explode').setAttribute('aria-pressed',separate)
 }
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const density=Math.min(devicePixelRatio,[.75,1,1.5,2][quality])
   if(renderer.getPixelRatio()!==density)renderer.setPixelRatio(density)
   if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
   eye.aspect=w/h;eye.updateProjectionMatrix()
   renderer.shadowMap.enabled=quality>1
   details.forEach(o=>o.visible=quality>0)
   mist.setDrawRange(0,[90,180,270,360][quality])
   const bounds=canvas.getBoundingClientRect()
   visible=bounds.bottom>0&&bounds.top<innerHeight
   cancelAnimationFrame(id);dirty=true;draw(performance.now())
 }

 const pointer=new Map(),ray=new T.Raycaster()
 let moved=false
 const pinch=()=>{const [a,b]=pointer.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=pointer.size>1
 }
 canvas.onpointermove=e=>{
   const old=pointer.get(e.pointerId)
   if(!old)return
   const dx=e.clientX-old.x,dy=e.clientY-old.y
   const d=pointer.size===2?pinch():0
   if(!moved&&!d&&Math.hypot(dx,dy)<4)return
   moved=true;old.x=e.clientX;old.y=e.clientY
   if(d)zoom(d/Math.max(1,pinch()))
   else{goal[0]-=dx*.012;goal[1]=T.MathUtils.clamp(goal[1]+dy*.012,-1.53,1.53);wake()}
 }
 canvas.onpointercancel=e=>pointer.delete(e.pointerId)
 canvas.onpointerup=e=>{
   pointer.delete(e.pointerId)
   if(moved)return
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},eye)
   const hit=ray.intersectObjects(parts.slice(0,12)).find(({object})=>{
     for(let o=object;o;o=o.parent)if(!o.visible)return false
     return true
   })
   if(hit){
     let o=hit.object;while(o.parent!==world)o=o.parent
     let component=hit.object
     while(component&&component!==o){
       const index=rig.ports.findIndex(p=>p.o===component)
       if(index>=0){
         look(13);portPick.value=index;portView();return
       }
       component=component.parent
     }
     if(!rear)look(parts.indexOf(o))
   }
 }
 canvas.onwheel=e=>{if(host.classList.contains('theater')||e.shiftKey){e.preventDefault();zoom(e.deltaY>0?1.12:.88)}}
 canvas.tabIndex=0;canvas.ariaLabel='Поворот стрелками, масштаб плюс и минус'
 canvas.onkeydown=e=>{
   if(e.key==='+'||e.key==='-')zoom(e.key==='+'?.8:1.25)
   if(e.key.startsWith('Arrow')){
     e.preventDefault()
     goal[0]+=e.key==='ArrowLeft'?-.2:e.key==='ArrowRight'?.2:0
     goal[1]=T.MathUtils.clamp(goal[1]+(e.key==='ArrowUp'?.15:e.key==='ArrowDown'?-.15:0),-1.53,1.53);wake()
   }
 }
 function escape(e){
   if(e.key!=='Escape'||dialog.open)return
   if(!tools.hidden)settings(false)
   else if(!card.hidden)look(-1)
   else if(host.classList.contains('theater'))expand.click()
 }
 document.addEventListener('keydown',escape)
 const colorsIn=new T.Color(0x42ffff),colorsOut=new T.Color(0xff893f)
 function particles(){
   for(let i=0;i<360;i++){
     const f=(t*.37+i*.618)%1,stream=i%3,y=27-stream*24+5*Math.sin(i*47)
     const thermal=part===9,up=i%2===0&&aio.visible&&stream===0
     const x=thermal?-12+11.55*f*(heat===2?.29:1)+Math.sin(i*17)*(heat===1?1.6:4):up?69-86*Math.min(f*1.5,1):69-132*f
     points[i*3]=x
     points[i*3+1]=thermal?15+Math.cos(i*13)*(heat===1?1.6:4):up?y+(61-y)*f*f:y+(21-y)*f
     points[i*3+2]=thermal?-9+f*(heat===2?6:21):Math.sin(i*13)*8
     ;(thermal||f>.53?colorsOut:colorsIn).toArray(colors,i*3)
   }
   mist.attributes.position.needsUpdate=true;mist.attributes.color.needsUpdate=true
 }
 const wireLight=new T.MeshStandardMaterial({color:0x58eaff,emissive:0x156899,roughness:.4})
 const lines=[]
 rig.routes.forEach(o=>o.traverse(m=>{if(m.geometry?.isBufferGeometry&&m.geometry.type==='TubeGeometry')lines.push([m,m.material])}))
 const destinations=offsets.map(a=>V(...a))
 function wake(){dirty=true;if(!id&&visible&&!disposed)id=requestAnimationFrame(draw)}
 function draw(now){
   id=0
   if(!visible||disposed||document.hidden||dialog.open)return
   const stop=reduce.matches||document.body.classList.contains('paused')
   const dt=Math.min(.055,(now-last)/1000)
   if(!dirty&&dt<1/[20,28,40,60][quality]){id=requestAnimationFrame(draw);return}
   renderer.shadowMap.needsUpdate=dirty||spread!==(separate?1:0)||head.position.z!==(part===9?21:0)
   last=now;dirty=false
   if(!stop)t+=dt
   if(root.classList.contains('playing')){
     const phase=Math.max(0,Math.min(1,(now-bootStart-1930)/1120))
     az=base[0]+.95*(1-phase)**3
     el=base[1]+.22*(1-phase)**3
   }
   const k=stop?1:1-Math.exp(-10*dt)
   const move=(a,b)=>Math.abs(a-b)<.001?b:a+(b-a)*k
   az=move(az,goal[0]);el=move(el,goal[1]);distance=move(distance,goal[2])
   target.lerp(focus,k)
   spread=move(spread,separate?1:0)
   const d=distance*Math.max(1,(separate?1.23:1)/eye.aspect)
   eye.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(d).add(target)
   eye.lookAt(target)
   parts.forEach((o,i)=>{
     o.visible=part<0?(i!==12||glass):part===9?[2,8,9].includes(i):part===10?[1,3,6,7,10,11].includes(i):i===part
     o.position.copy(destinations[i]).multiplyScalar(spread)
     guides[i].visible=part<0&&spread>.05&&o.visible
   })
   for(const port of rig.ports){
     const plug=port.plug
     plug.visible=rear&&rig.ports[portPick.value]===port&&(connectedPort||plug.position.x> -57.95)
     if(plug.visible)plug.position.x=move(plug.position.x,connectedPort?-45.2:-58)
   }
   shadow.visible=part<0&&!separate
   for(const route of rig.routes)route.visible=part!==10||!selectedWire||route.name===selectedWire
   for(const [o,m] of lines)o.material=part===10?wireLight:m
   if(part===10){
     for(const i of [1,3,6,7,11])parts[i].visible=!selectedWire
   }
   for(const rotor of rotors)if(!stop)rotor.rotation.z-=dt*speed*5
   const lift=part===9?21:0
   for(const o of [head,air]){
     o.position.z=move(o.position.z,lift)
     o.position.x=move(o.position.x,lift*.55)
   }
   for(const o of aio.children)if(o!==head)o.visible=part!==9
   highlight.visible=part>=0&&part!==9&&part!==10
   if(highlight.visible)highlight.box.copy(new T.Box3().setFromObject(parts[part])).expandByScalar(.7)
   flow.visible=wind||part===9
   if(flow.visible)particles()
   renderer.render(world,eye)
   if(!stop)id=requestAnimationFrame(draw)
 }
 const controls=['reset','explode','parts']
 const old=controls.map(n=>$('#'+n).onclick)
 const listeners=[]
 function attach(){
   camera.before(canvas);canvas.id='tower'
   host.classList.add('engine')
   $('#reset').onclick=()=>{wind=false;flowBtn.ariaPressed=false;glass=true;glassBtn.textContent='Скрыть стекло';look(-1)}
   $('#explode').onclick=()=>{
     const open=!separate;look(-1);separate=open;wind=false;flowBtn.ariaPressed=false
     goal[2]=open?492:base[2];syncLabel()
   }
   $('#parts').onclick=()=>{
     const p=modal('Все детали • 3D')
     names.forEach((name,i)=>b(p,name,()=>{dialog.close();look(i)}))
     b(p,'Подключения',()=>{dialog.close();look(13)})
     assemblyLink(p)
   }
   const obs=new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()})
   obs.observe(canvas)
   const ro=new ResizeObserver(resize);ro.observe(canvas)
   const mo=new MutationObserver(wake);mo.observe(document.body,{attributes:true,attributeFilter:['class']})
   document.addEventListener('visibilitychange',wake);dialog.addEventListener('close',wake)
   listeners.push(()=>{obs.disconnect();ro.disconnect();mo.disconnect();document.removeEventListener('visibilitychange',wake);dialog.removeEventListener('close',wake);document.removeEventListener('keydown',escape)})
   resize()
 }
 function dispose(){
   if(disposed)return
   disposed=true;cancelAnimationFrame(id);listeners.forEach(f=>f())
   const resources=new Set([map,wireLight,...lines.map(pair=>pair[1]),...rig.textures,shadow.material.map])
   world.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material);if(o.isInstancedMesh)resources.add(o)})
   resources.forEach(o=>o.dispose());renderer.dispose()
   host.classList.remove('engine','theater');document.body.classList.remove('viewPC')
   for(const o of [canvas,bar,tools,card])o.remove()
   controls.forEach((n,i)=>$('#'+n).onclick=old[i]);spreadFallback()
 }
 function spreadFallback(){old[0]()}
 canvas.addEventListener('webglcontextlost',dispose)
 window.addEventListener('pagehide',e=>{if(!e.persisted)dispose()})
 attach()
 if(location.hash==='#tower')expand.click()
})()
