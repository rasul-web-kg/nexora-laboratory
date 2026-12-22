// Coordinates are in the assembled case, relative to the chassis centre.
function caseWiring(c){
 const box=c[0],liquid=c[4].id==='h60'
 const fans=box.layout.fans.filter(f=>!liquid||f.place!=='rear')
 const node=box.model==='airflow',argb=!node&&box.model!=='ds1113'&&fans.some(f=>f.lit)
 const hub=fans.length>0
 const extras=[]
 if(hub)extras.push('Отдельный хаб вентиляторов с питанием SATA')
 if(box.model==='ds1113')extras.push('Учебная схема RGB со встроенной подсветкой вентиляторов')
 if(node)extras.push('Lighting Node PRO и RGB-хаб Corsair')
 if(argb)extras.push('Автономный контроллер ARGB 5 В с питанием SATA')
 if(box.vertical)extras.push('Райзер PCIe для вертикальной установки')
 if(fans.length<box.layout.fans.length)extras.push('Задний вентилятор снят для установки H60x')
 return {fans,node,argb,hub,extras}
}
function harness(c){
 const box=c[0],{fans,node,argb,hub:hasHub}=caseWiring(c)
 const liquid=c[4].id==='h60',gpu=c[6],disk=c[7],fixed=!c[8].modular
 const {driveBay,upperPSU}=box.layout
 const plug=(y,z)=>upperPSU?[upperPSU[0]+72,upperPSU[1]+(fixed?0:y),upperPSU[2]+(fixed?-44:z)]:
   box.dual?[-78,-115-(fixed?-44:z),-131+(fixed?0:y)]:[-78,fixed?-164:-166+y,fixed?-44:z]
 const mount=driveBay&&driveMount(box,disk)
 const drive=x=>mount?[mount[0]-x,mount[1],mount[2]-disk.dimensions[0]/2-3]:
   box.dual?[-146-x,99-disk.dimensions[0]/2-3,disk.hdd?-126:-115]:disk.hdd?[55-x,-175,-80]:[-84-x,-99,-95]
 const hub=box.model==='ds1113'?[39,39,-89]:[86,39,-100]
 const lines=[]
 function lead(id,name,target,pins,path,reverse=false){
   if(upperPSU){
     const paths={
       atx:[[-47,219,-42],[11,165,-32],[14,98,-27],[-33,98,-25]],
       eps:[[-50,200,-53],[-101,172,-29],[-166,167,-33]],
       pci:[[-44,202,0],[19,145,14],[38,62,51],[path.at(-1)[0],20,76]],
       sata:[[-46,200,-59],[25,159,-68],[50,-23,-75],[86,-66,-81]],
       data:[[57,-76,-79],[-45,-71,-74],[-81,-53,-64]],
       usb:[[115,163,-55],[35,9,-68],[-11,-70,-67],[-117,-60,-39]]
     }
     if(paths[id])path=[path[0],...paths[id],path.at(-1)]
   }
   if(driveBay){
     const {front,back,windowZ,bottom}=box.layout
     path=path.map(([x,y,z])=>[Math.min(x,front-8),Math.max(y,bottom+8),Math.max(back+6,Math.min(windowZ-7,z))])
   }
   lines.push({id,name,target,pins,path,reverse,vertical:id==='pci'&&!!box.vertical,flatDrive:!!driveBay})
 }
 lead('atx','ATX 24-pin','Основное питание платы',24,[plug(11,-51),[-44,-150,-83],[49,-68,-93],[50,80,-92],[40,98,-18],[-33,98,-22],[-33,98,-60]])
 lead('eps','EPS 4+4','ATX_12V - одна половина EPS, 4 контакта. Не PCIe.',4,[plug(-10,-51),[-68,-130,-97],[-193,83,-96],[-167,198,-96],[-166,195,-31],[-166,166,-60]])
 const {power}=gpuMount(gpu,box.vertical),[gx,gy,gz]=power
 if(box.vertical){
   lead('pci','PCIe 6+2','Питание вертикальной видеокарты',8,[plug(11,-18),[-42,-97,-114],[46,-69,-92],[45,-65,22],[gx,gy+29,gz],power])
 }else lead('pci','PCIe 6+2','Видеокарта - все 8 контактов',8,[plug(11,-18),[-48,-110,-92],[47,-35,-97],[46,-37,52],[gx,-24,gz+29],[gx,gy,gz+23],power])
 lead('data','SATA Data','От накопителя к нижнему порту SATA платы',7,[drive(10),box.dual?[-91,-12,-109]:[-68,-116,-94],[-65,-88,-88],[-81,-65,-62],[-81,-40,-64]])
 lead('sata','SATA Power','Питание накопителя от штатного жгута БП',15,[plug(-10,-18),[-52,-164,-87],box.dual?[-50,6,-111]:[-61,-119,-99],drive(-13)],true)
 const start=liquid?[-118,116,-38]:c[4].id==='stock'?[-85,100,-33]:[-81,144,21]
 lead('cpu','CPU_FAN',liquid?'Трёхконтактный провод помпы H60x':'PWM вентилятора процессора',liquid?3:4,[start,[-71,157,-10],[-63,193,-30],[-76,176,-62]])
 if(hasHub){
   lead('sys','SYS FAN','CHA_FAN - сигнал для отдельного хаба вентиляторов',4,[hub,[42,0,-94],[-133,-93,-97],[-152,-81,-38],[-153,34,-33],[-161,35,-62]])
   lead('hub','Питание хаба','Отвод SATA от кабеля БП',15,[plug(-10,-18),[-52,-164,-87],[66,-108,-96],hub],true)
 }
 function fanPath(f){
   const [x,y,z]=f.position,r=f.size*.4
   if(f.place==='rear')return [[x,y+r,z-r],[x+6,199,-34],[-161,199,-98],[52,173,-99]]
   if(f.place==='bottom')return [[x+r,y,z-r],[x+r,-174,-69],[28,-133,-94]]
   return [[x-11,y-r,z-r],[x-20,y-r,-80],[137,y-r,-94]]
 }
 fans.forEach((f,i)=>lead('fan'+i,f.name,'Вентилятор корпуса в хаб',4,[...fanPath(f),[hub[0]+40,54-i*11,hub[2]+1]],true))
 if(liquid){
   const path=hasHub?[[-174,174,-8],[-163,202,-90],[62,196,-96],[126,15,-99]]:[[-174,174,-8],[-153,111,42],[-153,34,-33],[-161,35,-62]]
   lead('rad','Вентилятор H60x',hasHub?'Вентилятор радиатора в хаб':'Вентилятор радиатора в CHA_FAN',4,path,hasHub)
 }
 for(const [id,name,desc,pins,end] of [
   ['front','Front Panel','F_PANEL - кнопки и индикаторы',9,[-35,-35,-62]],
   box.topPsu?['usb','USB 2.0','Передние USB-A в колодку USB 2.0',9,[-117,-35,-61]]:['usb','USB-A','USB 3.2 Gen 1 корпуса',19,[-32,59,-62]],
   ['audio','HD Audio','AAFP - передняя аудиопанель',9,[-188,-35,-62]]
 ]){
   const [x,y]=end,top=y>0
   const start=box.layout.io
   lead(id,name,desc,pins,[start,[start[0]-34,start[1]*.88,-94],[51,start[1]*.65,-96],[top?50:-97,top?64:-92,-95],[x,top?60:-69,-30],end])
 }
 if(argb){
   lead('ledPower','Контроллер ARGB · SATA','Отдельный контроллер подсветки 5 В',15,[plug(-10,-18),[-48,-142,-92],[62,-108,-94],[89,-36,-96]],true)
   fans.forEach((f,i)=>lead('led'+i,'ARGB · '+(i+1),'Подсветка вентилятора в контроллер ARGB 5 В',3,[...fanPath(f).map(([x,y,z])=>[x,y+6,z]),[141,-21-i*10,-99]],true))
 }
 if(!node)return lines
 lead('node','USB 2.0','Lighting Node PRO в колодку USB 2.0',9,[[87,118,-99],[65,-80,-94],[-115,-92,-95],[-117,-70,-39],[-117,-35,-61]])
 lead('lighting','RGB корпуса','RGB-хаб Corsair в Lighting Node PRO. Только фирменный разъём.',3,[[138,-36,-96],[144,60,-94],[126,105,-95],[104,118,-99]],true)
 for(let i=0;i<3;i++)lead('led'+i,'RGB AF120 · '+(i+1),'Вход RGB-хаба Corsair по порядку',4,[[168,96-i*120,-50],[161,70-i*120,-91],[166,-25-i*11,-96],[144,-25-i*11,-99]],true)
 for(const [id,name,point] of [['nodeP','Lighting Node PRO',[73,116,-97]],['rgbP','RGB-хаб',[89,-36,-96]]])
   lead(id,name+' · SATA','Питание контроллера от жгута SATA',15,[plug(-10,-18),[-52,-164,-87],[66,-108,-96],point],true)
 return lines
}
function wireCaption(line,c){
 const drive=c[7].hdd?'HDD':'SSD'
 const names={
   atx:['БП','Плата'],eps:['БП','ATX_12V'],pci:['БП','Видеокарта'],
   data:[drive,'SATA на плате'],sata:['БП',drive],
   cpu:[c[4].id==='h60'?'Помпа':'Кулер','CPU_FAN'],sys:['Хаб','CHA_FAN'],
   hub:['БП','Хаб'],rad:['Радиатор',line.reverse?'Хаб':'CHA_FAN'],
   front:['Корпус','F_PANEL'],usb:['Корпус',c[0].topPsu?'USB 2.0':'USB 3.2'],audio:['Корпус','AAFP'],
   ledPower:['БП','ARGB'],node:['Node PRO','USB 2.0'],lighting:['RGB-хаб','Node PRO'],
   nodeP:['БП','Node PRO'],rgbP:['БП','RGB-хаб']
 }
 const [a,b]=names[line.id]||['Вентилятор',line.id.startsWith('fan')?'Хаб':c[0].model==='airflow'?'RGB-хаб':'ARGB']
 return '1. '+a+'   →   2. '+b
}
function routeWires(T,k,root,lines){
 const bundle=k.group(root),controllers=k.group(bundle)
 const ids=new Set(lines.map(l=>l.id))
 const [hx,hy,hz]=lines.find(l=>l.id==='hub')?.path.at(-1)||[86,39,-100]
 for(const [id,x,y,w,h] of [['hub',hx,hy,86,55],['node',87,118,42,27],['led0',114,-36,53,43]]){
   if(!ids.has(id))continue
   const z=id==='hub'?hz+4:-96
   k.block(controllers,x,y,z,w,h,14,k.ink)
   for(let i=0;i<4;i++)k.block(controllers,x+w/2,y+(.5-i/3)*h*.72,z-3,6,8,7,k.steel)
 }
 const selected=new T.MeshBasicMaterial({color:0x59ffff}),halo=new T.TorusGeometry(11,1,8,36)
 const routes=lines.map(l=>{
   const g=k.group(bundle),path=l.path
   g.name=l.name
   const ends=k.group(bundle),curve=new T.CatmullRomCurve3(path.map(p=>k.V(...p)))
   const samples=curve.getSpacedPoints(64)
   const bounds=new T.Box3().setFromPoints(samples).getBoundingSphere(new T.Sphere())
   let plug
   const strands=l.pins>15?6:l.pins>=7?3:1
   for(let j=0;j<strands;j++){
     const offset=(j-(strands-1)/2)*2.45
     k.wire(g,j===1?k.steel:k.rubber,1.23,...path.map(([x,y,z])=>[x,y+offset,z]))
   }
   for(const i of [0,path.length-1]){
     const p=k.group(g,...path[i])
     const count=l.pins===15||l.pins===7||l.pins<=4&&l.id!=='eps'?l.pins:Math.ceil(l.pins/2)
     const pitch=l.pins===15||l.pins===7?1.4:l.id==='atx'||l.id==='pci'||l.id==='eps'?4:2.4
     if(l.flatDrive&&((!i&&l.id==='data')||(i&&l.id==='sata')))p.rotation.y=Math.PI
     else if(!i){p.rotation.y=Math.PI/2}
     else if(l.vertical)p.rotation.x=-Math.PI/2
     else if(l.id==='atx'||l.id==='usb'&&l.pins===19)p.rotation.z=Math.PI/2
     else if(l.id==='data'||l.id==='sata')p.rotation.x=-Math.PI/2
     k.block(p,0,0,3,count*pitch+1,7,7,k.ink)
     k.block(p,0,3.7,4,4,1.5,6,k.steel)
     for(let j=0;j<l.pins;j++)k.block(p,(j%count-(count-1)/2)*pitch,j<count?-1.4:1.4,-.4,pitch*.57,1.4,2,k.copper)
     const ring=k.mesh(ends,halo,selected,...path[i])
     ring.rotation.copy(p.rotation)
     if(i)plug=p
   }
   const seated=plug.quaternion.clone(),axis=k.V(0,0,1),tangent=k.V()
   const tubes=g.children.filter(o=>o.geometry?.type==='TubeGeometry')
   let previous=-1
   function show(t){
     if(previous===t)return
     previous=t
     for(const o of tubes)o.geometry.setDrawRange(0,Math.floor(o.geometry.index.count*t/3)*3)
     plug.visible=t>.02
     curve.getPointAt(t,plug.position)
     curve.getTangentAt(t,tangent)
     plug.quaternion.setFromUnitVectors(axis,tangent.negate()).slerp(seated,blend(t,.78,.98))
   }
   return {g,ends,l,show,samples,bounds,tip:plug.position}
 })
 batchMeshes(T,bundle)
 return {bundle,routes}
}
