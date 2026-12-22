// Coordinates in 5 mm units. +X intake side, +Y roof, +Z window.
function towerKit(T){
 const V=(...a)=>new T.Vector3(...a)
 function add(parent,obj,x=0,y=0,z=0){
   obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const group=(p,...a)=>add(p,new T.Group(),...a)
 const material=(color,metalness=.3,roughness=.48,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra})
 const steel=material(0x39384b,.78,.34),alu=material(0xa5a7bd,.85,.28),ink=material(0x10101b,.12,.63)
 const rubber=material(0x12111a,0,.92),copper=material(0xe99554,.82,.27),pcb=material(0x171829,.18,.66)
 const glass=material(0x9fb4ed,.65,.12,{transparent:true,opacity:.047,depthWrite:false,side:T.DoubleSide})
 const rgb=new T.MeshBasicMaterial({color:0xe286ff}),ice=new T.MeshBasicMaterial({color:0x99faff})
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,24)
 function mesh(p,g,m,...a){return add(p,new T.Mesh(g,m),...a)}
 function block(p,x,y,z,w,h,d,m=steel){
   const o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o
 }
 function cylinder(p,x,y,z,r,h,m){
   const o=mesh(p,round,m,x,y,z);o.scale.set(r,h,r);o.rotation.x=Math.PI/2;return o
 }
 function wire(p,m,r,...points){
   const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)))
   return mesh(p,new T.TubeGeometry(curve,points.length*5,r,8,false),m)
 }
 const textures=[]
 function surface(w,h,draw){
   const c=document.createElement('canvas');c.width=w;c.height=h
   draw(c.getContext('2d'),w,h)
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);return t
 }
 function tag(p,text,x,y,z,w,h){
   const map=surface(512,128,c=>{
     c.fillStyle='#10101d';c.fillRect(0,0,512,128)
     c.fillStyle='#eeeaff';c.font=text==='N'?'italic bold 96px Arial':'bold 62px Arial';c.textAlign='center';if(text==='N')c.scale(4,1);c.fillText(text,text==='N'?64:256,91,470)
   })
   return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
 }
 const sheen=surface(256,256,c=>{
   const g=c.createLinearGradient(0,0,225,115)
   for(const [a,b] of [[0,'#ffffff44'],[.25,'#ffffff00'],[.26,'#ffffff88'],[.35,'#ffffff00'],[.72,'#ffffff00'],[1,'#ffffff99']])g.addColorStop(a,b)
   c.fillStyle=g;c.fillRect(0,0,256,256)
 })

 const grille=surface(512,128,c=>{
   c.fillStyle='#484557';c.fillRect(0,0,512,128)
   c.globalCompositeOperation='destination-out'
   for(let y=4;y<128;y+=8)for(let x=4;x<512;x+=8){c.beginPath();c.arc(x,y,3,0,7);c.fill()}
 })
 const vent=material(0xffffff,.7,.6,{map:grille,alphaTest:.5,side:T.DoubleSide})
 const rotors=[],details=[]
 const fine=p=>{const o=group(p);details.push(o);return o}
 const screw=(p,x,y,z)=>{
   cylinder(p,x,y,z,.65,.45,alu);block(p,x,y,z+.25,.85,.18,.06,ink).rotation.z=.6
 }
 // Swept, twisted blade with closed leading and trailing edges.
 function airfoil(){
   const pos=[],idx=[]
   for(let i=0;i<=10;i++){
     const u=i/10,r=.25+.68*u,a=.55*u*u-.18*u
     for(const s of [-1,1])for(const v of [-1,1]){
       const t=a+s*(.26+.12*Math.sin(u*3)-.08*u)
       pos.push(r*Math.cos(t),r*Math.sin(t),s*(.105-.052*u)+v*.018+.05*Math.sin(u*3))
     }
     if(i)for(const [a,b] of [[0,1],[1,3],[3,2],[2,0]]){
       const j=i*4;idx.push(j+a,j+b,j+b-4,j+a,j+b-4,j+a-4)
     }
   }
   idx.push(0,1,2,1,3,2,40,42,41,41,42,43)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g
 }
 const blade=airfoil(),bladeMat=material(0x57516a,.52,.34,{side:T.DoubleSide})
 const halo=surface(128,128,c=>{
   const gradient=c.createRadialGradient(64,64,15,64,64,64)
   gradient.addColorStop(0,'#ffffff00')
   gradient.addColorStop(.66,'#ffffff30')
   gradient.addColorStop(.74,'#ffffffcc')
   gradient.addColorStop(1,'#ffffff00')
   c.fillStyle=gradient;c.fillRect(0,0,128,128)
 })
 const bloom=new T.MeshBasicMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
 bloom.color=rgb.color
 const ring=new T.TorusGeometry(1,.05,7,48)
 function fan(p,x,y,z,r,axis='z',lit=true,monogram=true){
   const o=group(p,x,y,z)
   if(axis==='x')o.rotation.y=Math.PI/2
   if(axis==='up')o.rotation.x=-Math.PI/2
   if(axis==='down')o.rotation.x=Math.PI/2
   o.scale.setScalar(r)
   for(const s of [-1,1]){
     block(o,s*.98,0,0,.09,2,.36,ink)
     block(o,0,s*.98,0,2,.09,.36,ink)
     for(const t of [-1,1]){
       cylinder(o,s*.88,t*.88,0,.13,.36,steel)
       cylinder(o,s*.88,t*.88,.19,.065,.03,ink)
     }
     block(o,0,0,-.18,2,.07,.06,ink).rotation.z=s*.8
   }
   if(lit)mesh(o,new T.PlaneGeometry(2.52,2.52),bloom,0,0,.21)
   const rotor=group(o);rotors.push(rotor)
   for(let i=0;i<9;i++)mesh(rotor,blade,bladeMat).rotation.z=i*2*Math.PI/9
   cylinder(o,0,0,0,.31,.41,steel);cylinder(o,0,0,.22,.255,.04,ink)
   mesh(o,ring,lit?rgb:alu,0,0,.18).scale.setScalar(.964)
   mesh(o,ring,lit?rgb:alu,0,0,-.2).scale.setScalar(.954)
   mesh(o,ring,alu,0,0,.24).scale.setScalar(.27)
   if(monogram){
   for(const s of [-1,1])block(o,s*.08,0,.252,.025,.2,.01,lit?ice:alu)
   block(o,0,0,.252,.025,.25,.01,lit?ice:alu).rotation.z=.68
   }else cylinder(o,0,0,.251,.19,.015,steel)
   wire(o,rubber,.02,[0,0,-.22],[.52,-.48,-.23],[1,-.94,-.22])
 }
 return {V,add,group,material,steel,alu,ink,rubber,copper,pcb,glass,rgb,ice,mesh,block,cylinder,wire,textures,surface,tag,sheen,vent,rotors,details,fine,screw,fan}
}
function buildTower(T,world){
 const {V,add,group,material,steel,alu,ink,rubber,copper,pcb,glass,rgb,ice,mesh,block,cylinder,wire,textures,surface,tag,sheen,vent,rotors,details,fine,screw,fan}=towerKit(T)
 const names=['Корпус','Материнская плата','CPU','GPU','RAM','SSD M.2','HDD','PSU','Охлаждение','Термопаста','Кабели','SSD SATA','Стекло']
 const parts=names.map(name=>{const o=group(world);o.name=name;return o})
 const [frame,board,cpu,gpu,ram,ssd,hdd,psu,cool,paste,cables,sata,windows]=parts
 mesh(windows,new T.PlaneGeometry(87,90),new T.MeshBasicMaterial({map:sheen,opacity:.2,transparent:true,depthWrite:false}),0,0,23.9)
 for(const s of [-1,1]){
   for(const t of [-1,1]){
     block(frame,s*44,0,t*22,2,94,2)
     block(frame,0,s*46,t*22,88,2,2)
     block(frame,s*44,t*46,0,2,2,44)
     block(frame,s*36,-49,t*16,11,4,8,rubber)
     screw(windows,s*43,t*44,23.9)
   }
   block(frame,0,s*46,0,84,1,42,vent)
   block(frame,0,s*45,22.9,84,.25,.3,alu)
   block(frame,s*43,0,23,.32,88,.3,alu)
   block(frame,0,s*45,21,84,.3,.6,rgb)
 }
 block(windows,0,0,23.45,88,91,.8,glass)
 block(windows,45.6,0,0,.8,91,43,glass)
 block(frame,0,0,-22,87,90,1,steel)
 block(frame,-44,-15,0,1,58,41,steel)
 block(frame,-44,29,-14,1,30,13,steel)
 block(frame,-44,39,6,1,10,27,steel)
 block(frame,-44.6,21,6,26,28,.44,vent).rotation.y=Math.PI/2
 block(frame,-44.6,-35,-9,.5,16,21,vent)
 for(let y=-21;y<=27;y+=24)fan(frame,39,y,0,11.4,'x')
 fan(frame,-40,21,1,10,'x')
  for(const s of [-1,1])block(frame,42,0,s*17,1,86,7,vent)
 for(const y of [35,30])block(frame,44,y,23.3,1.6,3,.4,ink)
 cylinder(frame,44,40,23.3,.97,.4,rgb)
 cylinder(frame,44,25,23.3,.8,.4,rubber)
 for(const y of [-17,10,32])block(frame,26,y,-20,6,11,3,rubber)
 const traces=surface(512,512,c=>{
   c.fillStyle='#141422';c.fillRect(0,0,512,512);c.strokeStyle='#48415f'
   for(let i=0;i<90;i++){
     const x=i*6,y=100+(i%11)*28
     c.beginPath();c.moveTo(x,0);c.lineTo(x,y);c.lineTo(x-50,y+50);c.lineTo(x-50,512);c.stroke()
   }
 })
 block(board,-10,5,-15,60,61,1.3,pcb)
 mesh(board,new T.PlaneGeometry(60,61),material(0xffffff,.26,.45,{map:traces}),-10,5,-14.3)
 const bits=fine(board)
 for(let i=0;i<13;i++){
   cylinder(bits,-26,4+i*2.1,-12, .85,4,steel)
   cylinder(bits,-26,4+i*2.1,-9.9,.75,.25,alu)
   block(bits,-27+i*2.8,-20,-13,2,3,2,ink)
   block(bits,-24+i*1.9,31,-11,1.35,6,6)
   block(bits,-30,3+i*2,-11,5,1.5,6)
 }
 for(const y of [-23,-9,6])for(const x of [-37,17])screw(bits,x,y,-14)
 for(const y of [-6,-16,-22])block(board,-17,y,-13,38,2,2,ink)
 block(board,-12,15,-13,17,17,2,alu)
 block(cpu,-12,15,-11.5,14,14,1,pcb)
 block(cpu,-12,15,-10.4,12,12,1.2,alu)
 cylinder(board,12,-18,-13,2.6,1.6,alu)
 for(let i=0;i<6;i++){


   block(board,18,-19+i*2,-12,4,1.7,4,ink)
 }
 block(board,19,14,-12,3,14,4,ink)
 block(board,-31,34,-12,8,3,4,ink)
 for(let i=0;i<4;i++){
   const stick=group(ram,3+i*3.65,15,-13)
   block(board,stick.position.x,15,-13,2.6,28,2,ink)
   block(stick,0,0,5,.55,26,10,pcb)
   block(stick,0,0,1,.72,24,1,copper)
   for(let j=0;j<8;j++)block(stick,.5,j*3-10,4,.5,2,4,ink)
   block(stick,0,0,7,2,26,5,steel)
   block(stick,0,0,10,1.75,25,1.4,rgb)
   for(const s of [-1,1])block(board,stick.position.x,14*s+15,-12,2,2,3,alu)
 }

 block(board,-24,-12,-13,2,4,2,ink)
 block(ssd,-13,-12,-11.5,22,5,1,pcb)
 for(let i=0;i<4;i++)block(ssd,-21+i*5,-12,-10,4,4,2,ink)
 tag(ssd,'NVMe',-13,-12,-8.9,10,2.6)
 block(gpu,-8,-5,-13,35,2,.8,copper)
 block(gpu,-8,-5,2,67,1,30,pcb)
 block(gpu,-8,-3.9,2,67,1,30,steel)
 block(gpu,-8,-8,2,66,5,28,ink)
 for(let i=0;i<63;i++)block(gpu,-40+i,-8,2,.38,5,29,alu)
 for(let i=0;i<3;i++){
   fan(gpu,-30+i*22,-12.8,2,10.45,'down',false)
   wire(gpu,copper,.48,[-38,-7-i,15],[-31,-7-i,17],[5,-7-i,17],[20,-7-i,15])
 }
 block(gpu,-8,-10,18,67,7,1,steel)
 block(gpu,-8,-7,18.6,66,.55,.4,rgb)
 tag(gpu,'NEXORA   /   GPU',-14,-10,18.6,22,4)
 block(gpu,-43,-9,2,1,13,31,alu)

 block(gpu,18,-6,18,7,3,3,ink)
 block(psu,-20,-35,0,42,17,39,ink)
 block(psu,-20,-35,19.6,40,15,.4,steel)
 tag(psu,'NEXORA PSU',-20,-35,20,23,6)
 fan(psu,-20,-41,0,11,'down',false)
 block(psu,-20,-43.6,0,29,.3,29,vent)
 block(psu,-42,-35,0,3,15,38,vent)
 block(psu,-44,-35,9,1,6,10,ink)
 for(let i=0;i<5;i++)block(psu,1,-34,-14+i*5,2,4,4,ink)
 for(const y of [-43,-36,-28])block(frame,23,y,-2,29,.7,34)
 block(hdd,23,-40,-2,23,5,30,alu)
 block(hdd,23,-40,13,22,4,1,ink)
 tag(hdd,'HDD',23,-40,13.6,11,3)
 block(sata,23,-32,-2,18,2.5,26,steel)
 tag(sata,'SATA',23,-32,11.4,9,2)
 const aio=group(cool),air=group(cool),head=group(aio)
 block(head,-12,15,-8.9,13,13,1,copper)
 block(head,-12,15,-5,15,15,7,steel)
 block(head,-12,15,-1,13,13,1,ink)
 tag(head,'N',-12,15,-.3,10,10)
 for(const s of [-1,1]){
   block(head,-12,15+s*6.6,-.4,13.4,.32,.3,rgb)
   block(head,-12+s*6.6,15,-.4,.32,13,.3,rgb)
   wire(aio,rubber,1.12,[-5,14+3*s,-4],[0,14+3*s,6],[14+s*2,21,12],[23+s*2,32,8],[23+s*2,42,4])
 }
 block(aio,-5,42,1,68,5,25,steel)
 for(let i=0;i<3;i++)fan(aio,-27+i*22,37,1,10.6,'down')
 block(air,-12,15,-8.9,13,13,1,copper)
 for(let i=0;i<25;i++)block(air,-12,15,-6+i*.78,21,21,.36,alu)
 for(const x of [-19,-15,-9,-5])cylinder(air,x,15,3,.65,22,copper)
 fan(air,-12,15,16,10)
 const compound=material(0xc3bac6,.34,.66)
 const layer=cylinder(paste,-12,15,-9.6,5.6,.38,compound)
 const cracks=group(paste)
 for(let i=0;i<8;i++){
   const a=i*2.4
   block(cracks,-12+Math.cos(a)*3,15+Math.sin(a)*3,-9.38,3,.4,.08,steel).rotation.z=a+.35
 }
 const routes=[]
 function loom(name,n,points){
   const o=group(cables);o.name=name;routes.push(o)
   for(let i=0;i<n;i++){
     const offset=(i-(n-1)/2)*.68
     wire(o,i%3?rubber:steel,.31,...points.map(([x,y,z])=>[x,y+offset,z]))
   }
   for(const [x,y,z] of [points[0],points.at(-1),points[2]]){
     block(o,x,y,z,1.5,n*.72+1,1.8,ink)
     block(o,x,y,z+.94,.48,n*.72+1,.14,steel)
   }
 }
 loom('ATX 24-pin',9,[[1,-34,-14],[5,-32,-18],[7,-24,-18],[24,8,-18],[26,12,-3],[23,14,0],[19,14,-9]])
 loom('EPS',4,[[1,-34,-10],[4,-29,-18],[-33,-21,-18],[-34,37,-18],[-31,37,-8],[-31,34,-10]])
 loom('PCIe',6,[[1,-34,6],[6,-32,14],[17,-26,20],[20,-15,21],[18,-6,20]])
 for(const [y,z] of [[-32,11],[-40,13]]){
   loom('SATA',2,[[18,y,z],[15,y,16],[9,-26,16],[7,-21,7],[18,-18,-9]])
   loom('Питание диска',3,[[1,-34,1],[6,-34,9],[9,y,15],[14,y,16],[23,y,z]])
 }
 for(const y of [-21,3,27])loom('Вентилятор',1,[[36.5,y-10.7,-11.4],[34,y-10,-16],[30,y,-18],[27,30,-18],[19,33,-12]])
 loom('Вентилятор',1,[[-42.2,11.6,-9],[-42,10,-16],[-42,35,-18],[-37,36,-15],[-37,32,-12]])
 block(board,-37,32,-13,2,2,3,ink)
 loom('RGB',2,[[38,45,20],[32,44,14],[32,43,-16],[25,36,-17],[16,33,-12]])
 loom('Передняя панель',2,[[44,31,21],[43,30,17],[42,-24,17],[32,-24,4],[18,-23,-12]])
 for(const [x,y] of [[19,33],[16,33],[18,-23]])block(board,x,y,-13,2,2,3,ink)
 // Local +Z faces out of the rear panel. Each connector follows its own component.
 const ports=[]
 const blue=material(0x265dcc,.18,.42),gold=material(0xffcc66,.75,.23)
 function socket(parent,name,y,z,w,h,help,shape){
   const o=group(parent,-45.2,y,z)
   o.rotation.y=-Math.PI/2
   o.name=name
   block(o,0,0,-.42,w+.65,h+.6,.75,steel)
   const outline=shape||[[-1,-1],[1,-1],[1,1],[-1,1]]
   const path=new T.Shape(outline.map(([x,y])=>new T.Vector2(x*w/2,y*h/2)))
   mesh(o,new T.ExtrudeGeometry(path,{depth:.34,bevelEnabled:false}),alu)
   const hole=mesh(o,new T.ExtrudeGeometry(path,{depth:.37,bevelEnabled:false}),rubber)
   hole.scale.set(.88,.8,1)
   const plug=group(world,-45.2,y,z)
   plug.rotation.y=-Math.PI/2
   plug.visible=false
   const jack=name==='Наушники'||name==='Микрофон'||name==='Линейный вход'
   const wide=name==='VGA'
   const size=jack?2.5:w
   if(jack){
     cylinder(plug,0,0,-.5,.49,2.8,gold)
     cylinder(plug,0,0,3,1.25,4.5,ink)
   }else{
     const tip=mesh(plug,new T.ExtrudeGeometry(path,{depth:2.3,bevelEnabled:false}),wide?blue:alu,0,0,-1)
     tip.scale.set(.86,.8,1)
     block(plug,0,0,3.4,w+.25,h+.25,4.3,wide?blue:ink)
     block(plug,0,h*.5+.15,3.4,w*.7,.16,1,ice)
     if(wide)for(const k of [-1,1])cylinder(plug,k*4.6,0,3.4,.69,5,steel)
   }
   for(let k=0;k<5;k++)cylinder(plug,0,0,5.6+k*.52,size*.2*(1-k*.08),.4,steel)
   wire(plug,rubber,Math.min(.8,size*.14),[0,0,7],[0,0,10],[1,-2,15],[5,-13,20],[5,-45,24])
   ports.push({name,o,w,h,help,plug,center:V(-45.2,y,z)})
   return o
 }
 const hdmi=[[-1,1],[1,1],[1,-.25],[.67,-1],[-.67,-1],[-1,-.25]]
 const dp=[[-1,1],[1,1],[1,-.4],[.74,-1],[-1,-1]]
 block(board,-43,17,-12,3.4,36,13,alu)
 for(let j=0;j<4;j++){
   const o=socket(gpu,j?'DisplayPort '+j:'HDMI',-8,-9+7*j,5.4,2.5,
     j?'Кабель DisplayPort от монитора подключите к видеокарте. Скошенный угол задаёт ориентацию.':'Подключите монитор или телевизор к HDMI видеокарты. На дисплее выберите соответствующий вход HDMI.',j?dp:hdmi)
   block(o,0,.12,.42,3.9,.4,.13,ink)
   for(let i=0;i<12;i++)block(o,-1.65+i*.3,.12,.5,.13,.25,.04,gold)
 }
 const vga=socket(board,'VGA',29,-12,7,3.6,'Аналоговый монитор подключают к синему порту платы, если доступна встроенная графика. Для цифрового выхода видеокарты нужен активный адаптер на VGA.',[[-1,1],[1,1],[.82,-1],[-.82,-1]])
 block(vga,0,0,.39,5.9,2.8,.16,blue)
 for(let y=-1;y<=1;y++)for(let i=0;i<5;i++)cylinder(vga,i-2+(y===0?.33:0),y*.8,.51,.21,.12,ink)
 for(const s of [-1,1])screw(vga,s*4.6,0,.4)
 for(let j=0;j<2;j++){
   const usb=socket(board,'USB-A '+(j+1),22,-15+6*j,4.6,2.5,'Сюда подключаются клавиатура, мышь или внешний накопитель с прямоугольным штекером USB-A.')
   block(usb,0,-.4,.44,3.9,.72,.15,blue)
   for(let k=0;k<4;k++)block(usb,k-.15-1.35,-.3,.55,.34,.3,.1,gold)
 }
 const net=socket(board,'LAN',15,-12,5.4,4.8,'Подключите Ethernet-кабель от роутера в разъём RJ45 до фиксации защёлки.')
 for(let i=0;i<8;i++)block(net,i*.48-1.68,1,.42,.18,1.4,.2,gold)
 block(net,0,-2,.4,2,1,.25,rubber)
 for(const s of [-1,1])block(net,s*2.2,2,.5,.7,.42,.2,ice)
 for(let j=0;j<3;j++){
   const jack=socket(board,['Линейный вход','Наушники','Микрофон'][j],6,-16+4*j,2.8,2.8,
     ['Синий вход для линейного аудиосигнала.','Зелёный выход для наушников или активных колонок.','Розовый вход для микрофона.'][j])
   cylinder(jack,0,0,.65,1.32,.68,material([0x3a85ff,0x47e9a5,0xff5794][j]))
   cylinder(jack,0,0,1,.72,.12,rubber)
 }
 const inlet=socket(psu,'Питание',-35,9,10,7,'Кабель питания подключается к блоку питания после завершения сборки. Не вскрывайте блок.',[[-1,-1],[1,-1],[1,.45],[.6,1],[-.6,1],[-1,.45]])
 for(const s of [-1,0,1])block(inlet,s*2.6,s?-1:1,.85,.5,1.8,1.1,alu)
 block(psu,-45.3,-35,-2,1.4,6,5,ink)
 for(let j=0;j<3;j++)block(frame,-45,-16-j*3,2,.8,2,31,steel)

 batchMeshes(T,world)
 return {ports,parts,names,rotors,details,rgb,ice,air,aio,head,layer,cracks,routes,textures}
}

function batchMeshes(T,world){
 // Batch identical primitives within each moving parent.
 world.updateMatrixWorld(true)
 const parents=[]
 world.traverse(o=>{if(o.isGroup)parents.push(o)})
 for(const p of parents){
   const bins=new Map()
   for(const o of p.children)if(o.isMesh&&!o.material.transparent){
     const key=o.geometry.uuid+o.material.uuid
     if(!bins.has(key))bins.set(key,[])
     bins.get(key).push(o)
   }
   for(const bin of bins.values())if(bin.length>=3){
     const a=bin[0],batch=new T.InstancedMesh(a.geometry,a.material,bin.length)
     bin.forEach((o,i)=>{batch.setMatrixAt(i,o.matrix);p.remove(o)})
     p.add(batch)
   }
 }
}

