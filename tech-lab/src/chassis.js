function casePlate(T,mesh,p,w,h,d,m,cuts=[]){
   const s=new T.Shape()
   s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath()
   for(const [x,y,a,b,r=3] of cuts){
     const q=new T.Path(),l=x-a/2,t=y-b/2
     q.moveTo(l+r,t);q.lineTo(l+a-r,t);q.quadraticCurveTo(l+a,t,l+a,t+r)
     q.lineTo(l+a,t+b-r);q.quadraticCurveTo(l+a,t+b,l+a-r,t+b)
     q.lineTo(l+r,t+b);q.quadraticCurveTo(l,t+b,l,t+b-r)
     q.lineTo(l,t+r);q.quadraticCurveTo(l,t,l+r,t);s.holes.push(q)
   }
   return mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelSize:.65,bevelThickness:.55,bevelSegments:2}),m,0,0,-d/2)
 }

// Millimetres. Front +X, window +Z. Each movable part has its own pivot.
function case4000(T,k,root,holes){
 const {group,block,material,steel,ink,alu,copper,rubber,glass,vent,mesh,wire,cylinder,surface,fan,ice}=k
 const moving=[],marks=group(root),fans=[],frame=group(root)
 frame.name='Стальной каркас'
 function part(name,x,y,z,delta,key='panels'){
   const p=group(root,x,y,z);p.name=name
   if(delta)moving.push({p,start:p.position.clone(),delta:new T.Vector3(...delta),key})
   return p
 }
 const graphite=material(0x242536,.59,.39),edge=material(0x59576a,.78,.24)
 const plate=casePlate.bind(null,T,mesh)
 for(const z of [-108,108]){
   for(const y of [-209,223])block(frame,-15,y,z,416,16,9,graphite)
   for(const x of [-219,189])block(frame,x,7,z,10,416,9,steel)
   for(const x of [-180,161]){block(frame,x,-224,z*.78,59,14,36);block(frame,x,-232,z*.78,47,2,31,rubber)}
 }
 block(frame,-14,-215,0,418,3,213)
 const tray=part('Поддон платы и кабельные окна',-19,44,-80)
 plate(tray,395,342,2,graphite,[[-106,67,121,116],[70,34,36,185],[144,56,48,52],[144,-44,48,52],[-145,154,54,19],[-47,154,81,19],[-87,-136,120,27]])
 for(const x of [-169,-84]){
   const sled=group(tray,x+19,-65,-5);sled.name='Лоток SSD'
   block(sled,0,0,0,74,104,2)
   for(const a of [-35,35])block(sled,a,0,-4,3,103,9)
 }
 const loom=part('Канал укладки кабелей',15,19,-96)
 block(loom,0,0,9,31,324,3,steel)
 for(const y of [-110,0,110])block(loom,0,y,-6,38,15,6,rubber)
 for(const x of [-7,0,7])wire(loom,rubber,2.8,[151,190,x],[45,185,x],[x,140,1],[x,0,1],[x,-139,1],[33,-170,28])
 for(const x of [-209,169])for(const y of [-97,179]){
   cylinder(tray,x+19,y-44,2,3.6,2,steel)
   cylinder(tray,x+19,y-44,3,1.6,1,ink)
 }
 const channel=part('Вертикальная планка для кабелей',94,58,-56)
 block(channel,0,0,0,51,313,4);block(channel,24,0,-13,4,313,24)
 for(let i=0;i<3;i++){
   const f=part('AF120 RGB ELITE '+(i+1),178,137-120*i,0)
   fan(f,0,0,0,58,'x',true,false);fans.push(f)
   const shell=f.children[0],blade=k.rotors[i].children[0].material.clone()
   for(const mesh of k.rotors[i].children)mesh.material=blade
   blade.color.setHex(0x8174aa);blade.metalness=.27
   const led=material(0x8888bc,.18,.34,{emissive:0x7833dc})
   blade.emissive.setHex(0x29165e)
   for(const s of [-1,1]){
     mesh(shell,new T.TorusGeometry(.86,.012,8,64),led,0,0,.19*s)
     mesh(shell,new T.TorusGeometry(.33,.024,8,48),ice,0,0,.22*s)
   }
   for(const child of shell.children)if(child.material?.transparent)child.renderOrder=2

 }
 const glows=[]
 const spill=surface(128,128,c=>{
   const g=c.createRadialGradient(64,64,4,64,64,64)
   g.addColorStop(0,'#bd67ff96');g.addColorStop(.6,'#853aff40');g.addColorStop(1,'#6c10ff00')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 for(const [i,f] of fans.entries()){
   const sprite=new T.Sprite(new T.SpriteMaterial({map:spill,blending:T.AdditiveBlending,depthWrite:false,color:i===1?0x34deff:0xff9aff}))
   glows.push(sprite);f.add(sprite);sprite.position.x=-21;sprite.scale.set(195,195,1)
 }
 const psu=part('Кожух блока питания',-44,-161,16)
 block(psu,0,0,88,351,104,3,graphite)
 block(psu,0,52,0,351,2,175,vent)
 for(let i=0;i<20;i++)block(psu,36+i*6,-17,89.7,3,35,1,ink).rotation.z=-.45
 for(const a of [-1,1]){
   block(psu,0,48*a,90,349,1,1,edge)
   for(const x of [-161,162])cylinder(psu,x,38*a,90,3,1,steel)
 }
 const emblem=group(psu,-126,0,90)
 for(let j=0;j<6;j++)block(emblem,j*4,0,0,2,14+j*3,1,alu).rotation.z=-.45
 for(const y of [-190,-150]){
   const cage=part('Корзина накопителя',55,y,-4)
   block(cage,0,0,0,134,4,145)
   for(const a of [-63,63])block(cage,a,16,0,4,32,145)
 }
 const slots=[]
 const rear=part('Задняя стенка',-222,7,0);rear.rotation.y=-Math.PI/2
 plate(rear,213,431,2,graphite,[[-46,92,49,154],[41,128,110,119],[-11,-55,127,138],[80,-69,39,132],[0,-171,150,86]])
 block(rear,41,128,2,111,120,1,vent)
 for(let i=0;i<9;i++){
   const s=group(rear,i<7?-11:70+(i-7)*20,i<7?5-i*20:-69,3);s.name='Заглушка PCIe '+(i+1)
   slots.push(s);if(i>=7)s.rotation.z=Math.PI/2
   block(s,0,0,0,129,18,2,vent);block(s,0,9,0,129,2,3)
   cylinder(s,60,0,2,3,2,alu)
 }
 const roof=part('Верхняя вентиляция',-14,227,0);roof.rotation.x=-Math.PI/2
 plate(roof,413,215,2,graphite,[[-24,0,319,152]])
 block(roof,-24,0,2,322,155,1,vent)
 const dust=part('Магнитный фильтр',-38,232,0,[0,72,0])
 block(dust,0,0,0,337,1,168,vent)
 for(const s of [-1,1])block(dust,0,0,82*s,337,2,5,ink)
 const io=group(roof,183,0,2);io.name='Питание, USB-A, USB-C, аудио и сброс'
 for(const [y,w] of [[-33,8],[4,5]]){
   block(io,0,y,0,w,16,2,alu);block(io,0,y,1,w-2,14,1,ink);block(io,0,y,2,1,10,1,ice)
 }
 for(const [y,r] of [[-74,9],[36,4],[67,5]]){cylinder(io,0,y,0,r,2,edge);cylinder(io,0,y,1,r-1,1,ink)}
 const front=part('AIRFLOW - перфорированный металл',224,7,0,[103,0,0])
 front.rotation.y=Math.PI/2
 const map=surface(512,1024,c=>{
   c.fillStyle='#363745';c.fillRect(0,0,512,1024);c.globalCompositeOperation='destination-out'
   for(let y=2;y<1020;y+=17)for(let x=-4;x<520;x+=12){
     const d=((x+4)/12%2)?1:-1
     c.beginPath();c.moveTo(x,y+8+d*7);c.lineTo(x-9,y+8-d*7);c.lineTo(x+9,y+8-d*7);c.fill()
   }
 })
 const grille=material(0x9999af,.58,.46,{map,transparent:true,opacity:.69,depthWrite:false,side:T.DoubleSide})
 plate(front,211,438,2,graphite,[[0,0,193,418]])
 mesh(front,new T.PlaneGeometry(195,420),grille).renderOrder=4
 const filter=part('Передний пылевой фильтр',202,7,0,[57,0,0])
 const screen=vent.clone();screen.transparent=true;screen.opacity=.22;screen.alphaTest=0;screen.depthWrite=false
 block(filter,0,0,0,1,403,173,screen).renderOrder=3
 for(const a of [-1,1]){
   block(frame,205,7,106*a,35,440,10,graphite)
   block(frame,215,7,111*a,4,437,2,edge)
   block(filter,0,0,a*86,4,409,6,ink)
   block(frame,205,7+a*214,0,36,15,208)
 }
 const pane=part('Боковое закалённое стекло',-14,7,114,[-84,0,146],'glass')
 glass.opacity=.069
 const shine=new T.MeshBasicMaterial({map:k.sheen,opacity:.19,transparent:true,depthWrite:false})
 mesh(pane,new T.PlaneGeometry(391,415),shine,0,0,1.1).renderOrder=5
 block(pane,0,0,0,418,446,2,glass)
 const side=part('Правая стальная панель',-14,7,-113,[-27,0,-123])
 plate(side,414,442,2,graphite)
 for(const s of [-1,1]){
   block(pane,201*s,0,0,15,446,2,ink);block(pane,0,215*s,0,388,16,2,ink)
   block(pane,208*s,0,1,1,445,1,alu);block(pane,0,222*s,1,416,1,1,alu)
   for(const z of [106,-106]){
     const bolt=part('Винт боковой панели',-225,7+188*s,z,[-62,0,z>0?146:-123],z>0?'bolt':'rearBolt')
     bolt.rotation.y=-Math.PI/2;cylinder(bolt,0,0,0,5,5,steel);cylinder(bolt,0,0,-8,2,12,alu)
     for(const r of [0,1.57])block(bolt,0,0,2.6,6,1,.4,ink).rotation.z=r
   }
 }
 const mount=part('Стойки Micro-ATX',-214,179,-78)
 for(const [x,y] of holes){
   cylinder(mount,x,-y,4,3.2,8,copper);cylinder(mount,x,-y,8,1.65,.2,ink)
   mesh(marks,new T.TorusGeometry(6,.96,6,36),ice,x-214,179-y,-69)
 }
 return {moving,marks,pane,fans,slots,psu,glows,notes:[['Передняя сетка',225,122,0],['Боковое стекло',-195,-76,114]]}
}

// Dimensions vary about the fixed rear I/O, motherboard and PCIe mounting points.
function buildChassis(T,k,root,box,holes){
 if(box.model==='airflow')return case4000(T,k,root,holes)
 const {group,block,mesh,material,steel,alu,ink,rubber,copper,vent,glass,cylinder,wire,ice}=k
 const {front,back,windowZ:z,cap,width,fans:spec,io,bottom,driveBay,upperPSU}=box.layout
 const {dual,vertical:y60,model}=box
 const office=box.topPsu,gaming=model==='ds1113'
 const h5=model==='h5',north=model==='north',deep=model==='ch560'
 const lancool=model==='lancool',td=model==='td500',tuf=model==='gt502'
 const h=cap-bottom,cy=(cap+bottom)/2,cz=(back+z)/2
 const trim=office?28:gaming?10:td?32:north?45:dual?0:23,cut=y60?66:0
 const end=front-trim-cut,span=end+222,mid=(end-222)/2
 const fans=[],moving=[],slots=[],glows=[],marks=group(root)
 const plate=casePlate.bind(null,T,mesh)
 const dark=material(office?0x252731:gaming?0x1e202c:north?0x272425:tuf?0x222932:0x222433,.58,.38)
 const edge=material(north?0xb68452:0x77788c,.7,.29)
 const tint=material(tuf?0xe9ae38:deep?0x36eee3:north?0xc98d55:0x99afc6,.56,.29)
 function part(name,x=0,y=0,z=0,delta,key='panels'){
   const p=group(root,x,y,z);p.name=name
   if(delta)moving.push({p,start:p.position.clone(),delta:new T.Vector3(...delta),key})
   return p
 }
 function rim(p,w,h,b,m,offset=0){
   for(const s of [-1,1]){
     block(p,s*(w-b)/2,0,offset,b,h,3,m)
     block(p,0,s*(h-b)/2,offset,w-2*b,b,3,m)
   }
 }
 function screw(p,x,y,z){
   cylinder(p,x,y,z,3.6,2,steel)
   for(const a of [0,1.57])block(p,x,y,z+1.1,4.4,.9,.35,ink).rotation.z=a
 }
 // Chamfered deck for the Y60. The other floors extend straight to the fascia.
 function deck(p,y,thickness,m){
   const s=new T.Shape()
   s.moveTo(-222,-back);s.lineTo(front,-back);s.lineTo(front,-z+cut)
   s.lineTo(front-cut,-z);s.lineTo(-222,-z);s.closePath()
   const g=new T.ExtrudeGeometry(s,{depth:thickness,bevelEnabled:false})
   mesh(p,g,m,0,y,0).rotation.x=-Math.PI/2
 }
 const frame=part('Стальной каркас')
 for(const side of [back+6,z-6]){
   for(const y of [bottom+8,cap-10])block(frame,mid,y,side,span,15,10,dark)
   block(frame,-218,cy,side,9,h-8,10,steel)
   if(!dual||side<0)block(frame,end-6,cy,side,12,h-8,10,dark)
   for(const x of [-178,Math.min(end-24,front-64)]){
     const foot=group(frame,x,bottom-(office?5:8),side+(side>0?-19:19))
     if(office){
       block(foot,0,0,0,46,10,28,ink);block(foot,0,-6,0,41,2,25,rubber)
     }else if(north){
       foot.rotation.x=Math.PI/2
       cylinder(foot,0,0,0,18,17,edge);cylinder(foot,0,0,9,16,4,rubber)
     }else{
       block(foot,0,0,0,54,18,34,ink);block(foot,0,-10,0,49,2,31,rubber)
       if(tuf)block(foot,0,1,side>0?17:-17,28,3,1,tint)
     }
   }
 }
 deck(frame,bottom,3,dark)
 const tray=part('Поддон платы и кабельные окна',-22,43,-80)
 if(driveBay){
   const compact=group(tray,-64,0,0)
   plate(compact,258,280,2,dark,[[-48,46,112,92],[99,43,26,68],[99,-47,26,66],[-48,-111,93,17]])
   for(const y of [74,0,-60])block(compact,99,y,2,26,4,3,rubber)
 }else plate(tray,388,338,2,dark,[[-105,65,123,113],[46,30,32,190],[99,43,44,80],[99,-58,44,61],
   [-145,155,56,17],[-48,155,88,17],[-88,-135,122,24]])
 for(const y of [67,17,-33])block(tray,46,y,2,36,5,3,rubber)
 for(const [x,y] of holes){
   cylinder(tray,x-192,136-y,6,3.3,8,copper)
   cylinder(tray,x-192,136-y,10,1.5,.4,ink)
   mesh(marks,new T.TorusGeometry(6,.96,6,36),ice,x-214,179-y,-69)
 }
 if(!driveBay){
   const channel=part('Кабельный канал',12,36,-91)
   for(const a of [-10,0,10])wire(channel,rubber,3,[145,155,a*.25],[32,147,a*.35],[a,96,0],[a,-83,0],[21,-146,-4])
   for(const y of [-88,-20,52,113])block(channel,0,y,-6,39,12,5,steel)
   const sled=dual?part('Лоток SSD',-146,99,-105):part('Лоток SSD',-84,-46,-84)
   block(sled,0,0,0,74,104,2)
   for(const s of [-1,1])block(sled,s*36,0,-5,2,104,11)
 }else{
   const rack=part('Корзина SATA 2.5 / 3.5',...driveBay)
   block(rack,0,-16,0,112,3,152,steel)
   for(const a of [-1,1]){
     block(rack,a*55,-4,0,3,43,152,dark)
     for(const b of [-1,1])block(rack,a*50,-13,b*52,10,3,28,steel)
     block(rack,a*48,bottom-driveBay[1]+8,0,10,16,144,dark)
   }
 }
 const psu=part(dual?'Вторая камера':'Кожух блока питания')
 if(office){
   const rails=part('Верхние направляющие БП',...upperPSU)
   for(const s of [-1,1])block(rails,0,-44,s*70,143,2,12,steel)
   const optical=part('Отсек 5.25',end-79,cap-36,cz)
   for(const a of [-1,1]){
     block(optical,0,0,a*75,158,44,2,steel)
     block(optical,0,a*22,0,158,2,150,dark)
   }
 }else if(dual){
   block(psu,-24,-169,-80,389,87,3,dark)
   block(psu,-145,-192,-133,153,2,99,steel)
   const cage=part('Лоток HDD за платой',-146,99,-101)
   block(cage,0,0,0,119,157,3,steel)
   for(const a of [-1,1])block(cage,a*55,0,-16,3,154,34,ink)
   const rack=part('Боковая решётка для охлаждения',102,8,-67)
   block(rack,0,0,-6,136,363,3,ink)
   for(let i=-1;i<=1;i++){
     const bay=group(rack,0,119*i,0)
     block(bay,0,0,0,115,115,2,vent)
     rim(bay,120,120,5,steel)
     for(const a of [-1,1])for(const b of [-1,1])screw(bay,a*52,b*52,2)
   }
   if(tuf)for(let i=0;i<3;i++)block(frame,-137+i*120,-207,15,117,4,151,vent)
 }else{
   const len=gaming?281:Math.min(span-36,371),x=len/2-220
   block(psu,x,-107,14,len,3,z*2-36,vent)
   block(psu,x,-161,z-12,len,103,3,h5||lancool?vent:dark)
   block(psu,x,-111,z-10,len,2,2,edge)
   if(deep)for(let i=0;i<4;i++)block(psu,97+i*9,-154,z-9,4,30,1,tint).rotation.z=-.36
   if(td){
     const cover=group(psu,-140,-163,z-8);cover.name='Крышка отсека БП'
     rim(cover,138,81,4,steel)
     for(let i=0;i<8;i++)block(cover,-47+i*13,0,0,5,53,2,ink).rotation.z=-.4
   }
   if(!driveBay){
     const cage=part('Корзина HDD',55,-191,-4)
     block(cage,0,0,0,120,3,150)
     for(const a of [-1,1])block(cage,58*a,17,0,3,35,149)
   }
 }
 const rear=part('Задняя стенка',-222,0,0)
 rear.rotation.y=-Math.PI/2
 const rearVent=office?[29,122,76,76]:gaming?[32,131,104,113]:[37,131,110,119]
 const cuts=[[-46,92,49,154],rearVent]
 if(dual)cuts.push([-130,-115,87,153],[-133,99,92,142])
 else if(office)cuts.push([upperPSU[2],upperPSU[1],151,87])
 else cuts.push([0,-166,151,87])
 if(y60)cuts.push([-30,-44,68,131],[53,-63,61,136])
 else cuts.push(gaming?[0,-24,130,76]:office?[0,-51,130,129]:[0,-53,130,139])
 const wall=group(rear,cz,cy,0)
 plate(wall,width-6,h-8,2,dark,cuts.map(([x,y,w,h])=>[x-cz,y-cy,w,h]))
 block(rear,rearVent[0],rearVent[1],1,rearVent[2]+1,rearVent[3]+1,1,vent)
 if(dual)block(rear,-133,99,1,94,144,1,vent)
 for(let i=0;i<(gaming?4:7);i++){
   const upright=y60&&i<3
   const s=group(rear,upright?43+i*19:y60?-30:0,upright?-64:6-(office?18.5:20)*(y60?i-3:i),3)
   s.name='Заглушка PCIe '+(i+1);slots.push(s)
   if(upright)s.rotation.z=Math.PI/2
   const w=y60&&!upright?65:129
   block(s,0,0,0,w,18,2,vent);block(s,0,8,0,w,2,3)
   screw(s,w/2-5,0,2)
 }
 if(y60){
   const riser=part('Райзер PCIe x16',-129,-132,42)
   block(riser,0,0,0,113,10,14,steel);block(riser,0,6,0,92,4,6,ink)
   for(let i=-4;i<=4;i++)wire(riser,rubber,4.4,[i*10,0,-5],[i*10,0,-46],[i*10,104,-67],[i*10,148,-79],[i*10,149,-103])
   const floor=part('Вентиляция под видеокартой')
   for(let i=0;i<26;i++)block(floor,-27,-168,-68+6.5*i,377,4,3,steel)
   block(floor,-27,-189,z-5,377,48,9,dark)
 }

 const roof=part(office?'Стальная крышка':'Верхняя решётка',mid,cap-6,cz,[0,74,0])
 roof.rotation.x=-Math.PI/2
 const roofLength=span-(dual?22:52)
 if(office){
   block(roof,0,0,0,span-8,width-10,3,dark)
   for(const a of [-1,1])block(roof,0,a*72,2,span-36,2,1,steel)
 }else block(roof,dual?0:-14,0,0,roofLength,width-18,3,vent)
 rim(roof,span,width-4,10,dark)
 if(y60){
   block(roof,0,-width/2+8,-14,span,14,30,dark)
   for(let i=0;i<5;i++)block(roof,0,-width/2,-3-i*5,span-6,2,2,steel)
 }
 if(tuf){
   for(const x of [-135,135]){
     const handle=group(roof,x,0,0);handle.name='Ручка для переноски'
     block(handle,0,0,20,37,164,6,rubber)
     for(const a of [-1,1]){
       block(handle,0,a*91,12,37,30,6,rubber).rotation.x=-a*.6
       block(handle,0,a*108,4,48,18,10,steel)
       for(const b of [-1,1])screw(handle,b*16,a*108,10)
     }
     for(const b of [-1,1])block(handle,b*15,0,23,1,160,1,tint)
     k.tag(handle,'TUF GAMING',0,0,23.2,93,20).rotation.z=Math.PI/2
   }
 }
 if(gaming){
   const controls=part('USB 3.0, USB 2.0 и аудио',...io)
   controls.rotation.x=-Math.PI/2
   block(controls,0,-34,0,26,141,4,ink)
   cylinder(controls,0,17,3,9,3,steel)
   mesh(controls,new T.TorusGeometry(7,.8,6,32),ice,0,17,5)
   for(const y of [-13,-38]){
     block(controls,0,y,2,8,16,3,alu);block(controls,0,y,4,6,14,1,ink)
     block(controls,1,y,5,2,12,1,y===-13?ice:steel)
   }
   for(const y of [-62,-78])cylinder(controls,0,y,3,4,3,steel)
 }else if(!office){
   const ports=part('Кнопка питания, USB и аудио',...io)
   if(y60)ports.rotation.set(0,Math.PI/4,0)
   else if(tuf)ports.rotation.y=Math.PI/2
   else ports.rotation.x=-Math.PI/2
   block(ports,0,0,0,y60?22:34,y60?85:155,4,dark)
   if(y60)ports.rotation.z=Math.PI/2
   for(const [y,r] of [[y60?-30:-54,y60?6:9],[y60?33:56,4]]){
     cylinder(ports,0,y,3,r,2,north?edge:alu);cylinder(ports,0,y,4,r-1.8,1,ink)
   }
   for(const y of (y60?[-13,4,20]:[-24,0,25])){
     block(ports,0,y,3,8,14,2,alu);block(ports,0,y,4,6,12,1,ink);block(ports,0,y,5,2,9,1,north?edge:ice)
   }
 }
 const side=part('Крышка кабельного отсека',mid,cy,back+1,[-22,0,-146])
 if(dual){
   plate(side,span-4,h-6,2,dark,[[-130,-86,126,164],[114,12,132,355]])
   block(side,-130,-86,0,127,166,1,vent);block(side,114,12,0,133,357,1,vent)
 }else plate(side,span-4,h-6,2,dark)
 for(const a of [-1,1])for(const b of [-1,1])screw(side,a*(span/2-14),b*(h/2-19),-2)
 const pane=part(office?'Стальная боковая стенка':'Боковое стекло',mid,cy,z-1,[-38,0,145],'glass')
 const reflection=new T.MeshBasicMaterial({map:k.sheen,opacity:dual?.29:.19,transparent:true,depthWrite:false,side:T.DoubleSide})
 glass.opacity=dual?.12:.085
 function sheet(p,w,height,thick=7){
   mesh(p,new T.PlaneGeometry(w,height),glass).renderOrder=4
   mesh(p,new T.PlaneGeometry(w-4,height-6),reflection,0,0,1.4).renderOrder=5
   rim(p,w,height,thick,ink)
   for(const a of [-1,1])block(p,a*(w/2-1),0,1.7,1.5,height,1,edge)
 }
 const lower=deep?136:lancool||h5?103:gaming?102:y60?57:0
 const upper=y60?32:0
 const windowWidth=span-(north?59:0)
 if(office){
   const panel=material(0x292b33,.5,.47)
   plate(pane,span-4,h-4,2,panel,[[-64,8,111,213,15]])
   const holes=k.surface(256,512,c=>{
     c.fillStyle='#555964';c.fillRect(0,0,256,512)
     c.globalCompositeOperation='destination-out'
     for(let j=0;j<32;j++)for(let i=0;i<16;i++){
       c.beginPath();c.arc(6+i*16+j%2*5,8+j*16,5.6,0,Math.PI*2);c.fill()
     }
   })
   const grille=material(0xdadce6,.44,.57,{map:holes,alphaTest:.4,side:T.DoubleSide})
   mesh(pane,new T.PlaneGeometry(113,215),grille,-64,8,-.3)
   block(pane,-64,8,-2,115,217,1,ink)
   for(const a of [-1,1]){
     for(const b of [-1,1])screw(pane,-64+a*61,8+b*105,1)
     block(pane,0,a*(h/2-22),1.2,span-51,3,1,steel)
   }
   block(pane,-span/2+19,26,2,13,72,3,ink)
   block(pane,-span/2+16,26,4,5,68,2,steel)
 }else sheet(group(pane,north?-29:0,(lower-upper)/2),windowWidth,h-lower-upper-4,dual?4:9)
 if(lower&&!y60){
   const band=group(pane,0,(lower-h)/2,0)
   band.name=gaming?'Нижняя вставка':'Сетчатая вставка'
   block(band,0,0,0,span-4,lower-4,2,gaming?dark:vent)
   if(gaming){
     k.tag(band,'DELUX',span/2-58,0,2,73,19)
     for(let j=0;j<14;j++)block(band,-span/2+26+j*6,0,1.3,3,47,1,ink).rotation.z=-.4
   }
   rim(band,span-2,lower,6,dark)
   if(deep)block(band,span/2-28,lower/2-5,2,24,3,1,tint)
 }
 if(north){
   block(pane,span/2-29,0,1,58,h-5,4,dark)
   block(pane,span/2-56,0,3,1,h-8,1,edge)
 }
 if(td){
   for(const [a,b] of [[-1,1],[1,-1]]){
     block(pane,a*(span/2-54),b*(h/2-50),2,122,2,1,edge).rotation.z=.74
     block(pane,a*(span/2-42),b*(h/2-67),2,138,2,1,steel).rotation.z=1.04
   }
 }
 for(const a of [-1,1]){
   const bolt=part(office?'Винт боковой стенки':'Фиксатор стекла',-218,cy+a*(h-lower-upper-54)/2+(lower-upper)/2,z-1,[-48,0,145],'bolt')
   bolt.rotation.y=-Math.PI/2
   cylinder(bolt,0,0,5,5,6,steel);cylinder(bolt,0,0,-4,2,13,alu)
 }
 const ledColors=gaming?[0x43dfff,0x9656ff,0xff528c]:deep?[0x4bf4e1,0x4ca2ff,0xb584ff,0x46dbee]:[0xfe6179,0xffae55,0xba79ff]
 for(const [i,info] of spec.entries()){
   const {position,size,name,place,lit}=info
   const f=part(name,...position)
   fans.push(f)
   k.fan(f,0,0,0,size*.48,place==='bottom'?'up':'x',lit,false)
   const shell=f.children[0],rotor=k.rotors.at(-1)
   const blades=material(lit?0xa5adc3:0x555971,.35,.36,{side:T.DoubleSide})
   if(lit){
     const color=ledColors[i]
     blades.emissive.setHex(color);blades.emissiveIntensity=.42
     const ring=material(color,.18,.28,{emissive:color,emissiveIntensity:1.18})
     for(const o of shell.children){
       if(o.material===k.rgb)o.material=ring
       if(o.material?.transparent){o.material=o.material.clone();o.material.color.setHex(color);glows.push(o)}
     }
     mesh(shell,new T.TorusGeometry(.31,.022,6,42),ring,0,0,.24)
     f.userData.light=color
   }
   for(const blade of rotor.children)blade.material=blades
 }

 const nose=part(dual||gaming?'Переднее стекло':'Передняя панель',front-2,cy,cz-cut/2,[112,0,0])
 nose.rotation.y=Math.PI/2
 let feature
 if(gaming){
   sheet(nose,width-3,h-4,8)
   for(const a of [-1,1]){
     block(nose,a*82,0,-6,16,h-17,9,dark)
     block(nose,a*74,0,-2,1,h-24,2,edge)
     for(const b of [-1,1])screw(nose,a*82,b*(h/2-18),2)
   }
   block(nose,0,-h/2+21,-3,width-21,34,5,dark)
   k.tag(nose,'DELUX',0,-h/2+21,1,70,19)
   feature=['3 × 120 мм RGB',front-18,133,0]
 }else if(office){
   const finish=k.surface(128,256,c=>{
     const light=c.createLinearGradient(0,0,120,49)
     for(const [stop,tone] of [[0,'#11131a'],[.36,'#242837'],[.45,'#464b5e'],[.46,'#303341'],[.85,'#1a1d26'],[1,'#111219']])light.addColorStop(stop,tone)
     c.fillStyle=light;c.fillRect(0,0,128,256)
   })
   const gloss=material(0xffffff,.23,.16,{map:finish})
   const w=width-3
   block(nose,0,0,-trim/2,w,h-3,trim-3,dark)
   block(nose,0,0,0,w-12,h-9,4,gloss)
   for(const a of [-1,1]){
     block(nose,a*(w/2-7),0,3,3,h-10,2,steel)
     block(nose,a*(w/2-10),0,2.2,1,h-24,1,edge)
   }
   const bay=group(nose,0,h/2-36,3)
   bay.name='Заглушка отсека 5.25'
   block(bay,0,0,0,150,44,3,ink);block(bay,0,0,2,147,40,2,dark)
   const ioPanel=group(nose,0,io[1]-cy,3)
   ioPanel.name='Питание, 2 × USB и аудио'
   block(ioPanel,0,0,0,150,30,4,ink)
   for(const x of [-57,-32]){
     block(ioPanel,x,0,2,16,8,3,alu);block(ioPanel,x,0,4,14,6,1,ink)
     block(ioPanel,x,1,5,12,2,1,steel)
   }
   for(const x of [-5,11]){
     cylinder(ioPanel,x,0,2,4,3,alu);cylinder(ioPanel,x,0,4,2.7,2,ink)
   }
   cylinder(ioPanel,51,0,2,11,4,steel)
   mesh(ioPanel,new T.TorusGeometry(8,.8,8,40),ice,51,0,4.5)
   k.tag(nose,'DELUX',0,-52,2.6,84,22)
   block(nose,0,-h/2+59,3,146,85,3,vent)
   for(let j=0;j<10;j++)block(nose,0,-h/2+22+j*8,6,150,3,5,dark).rotation.x=-.3
   feature=['Отсек 5.25',front,cap-36,cz]
 }else if(dual){
   const strip=tuf?100:95
   sheet(group(nose,-strip/2,(lower-upper)/2,0),width-cut-strip,h-lower-upper-4,4)
   block(nose,(width-cut-strip)/2,0,0,strip,h,4,dark)
   if(tuf){
     for(let i=0;i<6;i++)block(nose,122-i*6,-118,2,3,49,2,edge).rotation.z=.36
     k.tag(nose,'TUF',96,-166,3,58,21)
     block(nose,46,0,2,3,h-10,2,tint)
     for(let i=0;i<4;i++)screw(nose,128,-28+i*63,3)
   }else{
     const corner=part('Угловое стекло',front-cut/2,cy,z-cut/2,[77,0,78])
     corner.rotation.y=Math.PI/4
     sheet(group(corner,0,(lower-upper)/2),cut*Math.SQRT2,h-lower-upper-4,3)
     for(const [p,w] of [[nose,width-cut],[corner,cut*Math.SQRT2]]){
       block(p,0,(h-upper)/2,0,w,upper,5,ink)
       block(p,0,(lower-h)/2,0,w,lower,5,dark)
       for(let i=0;i<4;i++)block(p,0,h/2-6-i*6,3,w,2,1,steel)
     }
     k.tag(nose,'HYTE',52,-168,3,64,22)
   }
   feature=y60?['Угловое стекло',front-cut/2,109,z-cut/2]:['Ручки',121,cap+17,-15]
 }else{
   const perforation=k.surface(384,768,c=>{
     c.fillStyle=deep?'#545964':'#5c5d70';c.fillRect(0,0,384,768)
     c.globalCompositeOperation='destination-out'
     const n=deep?14:lancool?11:8
     for(let y=0;y<768;y+=n)for(let x=0;x<384;x+=n){
       if(deep)c.fillRect(x+1,y+1,n-3,n-3)
       else {c.beginPath();c.arc(x+((y/n)%2)*n/2,y,.42*n,0,Math.PI*2);c.fill()}
     }
   })
   const grille=material(0xaaaabf,.5,.47,{map:perforation,transparent:true,opacity:north?.45:h5?.9:.72,side:T.DoubleSide,depthWrite:false})
   const filter=north?part('Пылевой фильтр',front-17,cy,cz,[59,0,0]):nose
   if(north)filter.rotation.y=Math.PI/2
   const w=width-4
   rim(nose,w,h-4,h5?5:11,dark)
   for(const a of [-1,1]){
     block(frame,front-trim/2,cy,cz+a*(width/2-6),trim,h-3,10,dark)
     block(frame,front-trim/2,cy+a*(h/2-6),cz,trim,11,width-12,dark)
     block(frame,front-trim-5,cy,cz+a*86,6,h-9,11,steel)
   }
   if(!td)mesh(filter,new T.PlaneGeometry(w-8,h-12),grille).renderOrder=3
   if(north){
     rim(filter,w-8,h-12,4,ink)
     const walnut=material(0x422719,.03,.73)
     const woods=Array.from({length:3},(_,i)=>{
       const wood=k.surface(32,512,c=>{
         c.fillStyle=['#975932','#945532','#b57243','#a7673d'][i%4];c.fillRect(0,0,32,512)
         for(let j=0;j<28;j++){
           c.strokeStyle=j%3?'#4c220f59':'#ffd49b52'
           c.beginPath();c.moveTo(j,0)
           for(let y=0;y<=512;y+=4)c.lineTo(j+2.5*Math.sin(y*.024+j*.23+i)+2*Math.cos(y*.012+i),y)
           c.stroke()
         }
       })
       return material(0xffffff,.015,.68,{map:wood})
     })
     for(let i=0;i<11;i++){
       const x=(i-5)*17.8
       block(nose,x,0,-5,10,h-16,12,walnut)
       block(nose,x,0,1.7,10,h-16,1.5,woods[i%3])
     }
     block(roof,-span/2+19,-12,4,45,27,7,material(0x965830,.05,.8))
     feature=['Деревянные рейки',front,103,20]
   }else if(td){
     // Fold a continuous UV grid along the alternating ridges of the mesh.
     const geom=new T.PlaneGeometry(w-10,h-10,4,6)
     const pos=geom.attributes.position
     for(let j=0;j<7;j++)for(let i=0;i<5;i++){
       const v=j*5+i,edge=i===0||i===4||j===0||j===6
       pos.setZ(v,edge?-20:((i+j)%2?-24:0))
       if(!edge)pos.setX(v,pos.getX(v)+12*Math.sin(j*4+i))
     }
     geom.computeVertexNormals()
     mesh(nose,geom,grille).renderOrder=3
     for(const a of [-1,1]){
       block(nose,a*(w/2-5),0,-11,10,h-3,23,dark)
       block(nose,0,a*(h/2-5),-11,w,10,23,dark)
     }
     const folds=new T.EdgesGeometry(geom,19)
     k.add(nose,new T.LineSegments(folds,new T.LineBasicMaterial({color:0xb7c4da,transparent:true,opacity:.52})),0,0,1).renderOrder=4
     mesh(nose,new T.CylinderGeometry(15,15,3,6),ink,0,-153,0).rotation.x=Math.PI/2
     mesh(nose,new T.TorusGeometry(13,1,4,6),alu,0,-153,2)
     feature=['Гранёная сетка',front-15,105,0]
   }else if(lancool){
     for(const a of [-1,1]){
       block(nose,95*a,0,4,6,h-30,9,steel)
       for(let i=0;i<3;i++)block(nose,a*95,-186+i*7,9,6,2,1,edge)
     }
     k.tag(nose,'LIAN LI',0,-195,4,46,12)
     feature=['2 × 160 мм',front,108,0]
   }else if(deep){
     for(let i=0;i<3;i++)block(nose,82+i*5,-191,3,3,17-i*4,2,tint)
     feature=['3 × 140 мм',front,150,0]
   }else{
     k.tag(nose,'NZXT',0,-193,3,44,12)
     feature=['Сетчатый фасад',front,85,0]
   }
 }
 const second=office?['Вентиляция',mid-64,cy+8,z]:deep||h5||lancool?['Боковая сетка',-133,-160,z]:y60?['Райзер PCIe',-126,-126,43]:['Боковое стекло',-184,-69,z]
 return {moving,marks,pane,fans,slots,psu,glows,notes:[feature,second]}
}
