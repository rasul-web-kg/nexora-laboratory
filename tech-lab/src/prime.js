// Relative to the top left of the PCB, traced from ASUS E21869, page 1-2.
const primeHoles=[[33,6],[165,6],[10,163],[165,163],[10,209],[165,209]]
// Local distances along the DDR4 slot, in mm. Both the slot and the module use this datum.
const dimmFit={key:-4,keyWidth:2,notch:3.2,depth:6,spacing:9}
function primeR2(T,k,root,holes){
 const {group,block,cylinder,wire,mesh,steel,alu,copper,ink,material,ice,surface,tag,fine}=k
 const board=group(root,-214,179,-70),marks=group(board),bolts=[]
 board.name='ASUS PRIME H510M-R R2.0'
 const part=(name,x,y,z=1.6)=>{const g=group(board,x,-y,z);g.name=name;return g}
 const slate=material(0x444550,.28,.59),gold=material(0xeab66e,.58,.28)
 const s=new T.Shape();s.moveTo(0,0);s.lineTo(188,0);s.lineTo(188,-218);s.lineTo(0,-218);s.closePath()
 for(const [x,y] of holes){
   const cut=new T.Path();cut.absarc(x,-y,1.9,0,2*Math.PI);s.holes.push(cut)
   mesh(board,new T.RingGeometry(1.9,4,40),gold,x,-y,1.63)
   mesh(marks,new T.TorusGeometry(5,.52,6,36),ice,x,-y,2.1)
   const bolt=part('Винт платы',x,y);bolts.push(bolt)
   cylinder(bolt,0,0,1,3.1,2,alu);cylinder(bolt,0,0,-2,1.35,5,steel)
   for(const r of [0,1.57])block(bolt,0,0,2,4,1,.2,ink).rotation.z=r
 }
 const map=surface(1128,1308,c=>{
   c.scale(6,6);c.fillStyle='#1e2027';c.fillRect(0,0,188,218)
   c.strokeStyle='#565767';c.lineWidth=.17
   for(let i=0;i<170;i++){
     const x=25+i*.86,y=(i*31)%190
     c.beginPath();c.moveTo(x,y);c.lineTo(x,y+12);c.lineTo(x+14,y+26);c.lineTo(x+14,y+49);c.stroke()
     c.fillStyle='#aa9275';c.fillRect(x,y,.55,.55)
   }
   // Baked contact occlusion under the sockets, controllers and VRM.
   for(const [x,y,w,h] of [[94,91,47,56],[152,88,20,134],[85,161,88,9],[135,186,26,26],[8,82,16,154],[64,181,21,21],[43,85,18,64],[92,35,78,14]]){
     for(let j=6;j>=0;j--){c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x-w/2-j,y-h/2-j,w+j*2,h+j*2)}
   }
   c.strokeStyle='#9698aa'
   for(let i=0;i<12;i++){
     c.lineWidth=i%4===0?2:.55
     c.beginPath();c.moveTo(-14+i*4,218);c.lineTo(60+i*4,144);c.lineTo(60+i*4,131);c.lineTo(161+i*4,30);c.stroke()
   }
   c.fillStyle='white';c.font='italic bold 7px Arial';c.fillText('ASUS',73,148)
   c.font='bold 4px Arial';c.fillText('PRIME H510M-R R2.0',48,155)
   c.font='3px monospace'
   for(const [t,x,y] of [['ATX_12V',39,23],['PCIEX16',47,171],['SATA6G',115,209],['AAFP',18,207],['USB',74,208],['F_PANEL',167,201],['CPU_FAN',131,10]])c.fillText(t,x,y)
 })
 const geo=new T.ExtrudeGeometry(s,{depth:1.6,bevelEnabled:false}),uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/188,1+uv.getY(i)/218)
 mesh(board,geo,material(0xffffff,.21,.63,{map}))
 const latches=[]
 for(const z of [.17,.93,1.3])for(const x of [0,188])block(board,x,-109,z,.08,218,.09,copper)
 const cpu=part('LGA1200 - рамка и рычаг',94,91)
 block(cpu,0,0,1,43,57,2,ink)
 const lid=group(cpu,0,25,5),lever=group(cpu,0,29,5)
 lid.name='Прижимная рамка';lever.name='Рычаг LGA1200'
 const rim=new T.Shape()
 rim.moveTo(-21,0);rim.lineTo(21,0);rim.lineTo(21,-45);rim.lineTo(14,-50);rim.lineTo(-14,-50);rim.lineTo(-21,-45);rim.closePath()
 const hole=new T.Path();hole.moveTo(-15,-9);hole.lineTo(-15,-41);hole.lineTo(15,-41);hole.lineTo(15,-9);hole.closePath();rim.holes.push(hole)
 mesh(lid,new T.ExtrudeGeometry(rim,{depth:1,bevelThickness:.3,bevelSize:.5,bevelSegments:3}),alu)
 for(const a of [-1,1]){
   block(lid,a*18,-24,1.3,2,31,1,alu)
   block(cpu,0,a*27,3,42,6,2,steel)
   cylinder(cpu,a*15,26,5,3,2,alu);cylinder(cpu,a*15,26,6,1,.3,ink)
   for(const b of [-1,1])mesh(cpu,new T.RingGeometry(2,3.2,20),alu,a*37.5,b*37.5,.1)
 }
 cylinder(cpu,0,-27,5,3,3,alu)
 const pins=group(cpu)
 for(let x=0;x<32;x++)for(let y=0;y<34;y++)if(x<10||x>21||y<10||y>23)block(pins,x-15.5,y-16.5,2.45,.45,.63,.88,gold)
 wire(lever,alu,.98,[-20,0,0],[19,0,0],[23,-4,0],[23,-41,0],[27,-47,1],[22,-57,2])
 const mark=mesh(cpu,new T.CircleGeometry(2,3),new T.MeshBasicMaterial({color:0xffce45}),-21,-23,6)
 mark.rotation.z=-.78
 const vrm=part('Питание процессора',0,0)
 for(let i=0;i<6;i++)for(const [x,y] of [[42,61+i*10],[61+i*14,36]]){
   const v=group(vrm,x,-y,0)
   block(v,0,0,3.5,8,8,7,slate);block(v,-8,-4,1,5,3,2,ink);block(v,0,0,7.1,4,.65,.2,steel)
   cylinder(v,8,0,4,3.3,8,steel);cylinder(v,8,0,8,3.1,.4,alu);cylinder(v,8,0,1,3.7,1,ink);block(v,8,0,8.4,2,.28,.1,steel)
   block(v,8,1.8,8.3,4,.7,.1,ink)
   for(const o of [...v.children]){o.position.add(v.position);vrm.add(o)}
   vrm.remove(v)
 }
 const dimmKeys=[]
 function slot(name,x,y,len,vertical){
   const g=part(name,x,y);if(vertical)g.rotation.z=Math.PI/2
   block(g,0,0,2,len,7,4,ink)
   for(const a of [-1,1]){
     block(g,0,a*2.6,6,len,2,10,slate)
     if(vertical||a===1){
       const clip=group(g,a*(len/2+1),0,4)
       block(clip,0,0,4,3,7,10,slate);block(clip,-a,0,9,5,6,2,alu)
       latches.push({clip,a,vertical,x})
     }
   }
   const key=vertical?dimmFit.key:-len*.32
   block(g,key,0,6,vertical?dimmFit.keyWidth:2,4,10,slate)
   if(vertical)dimmKeys.push(group(g,key,0,11))
   const contact=group(g)
   for(let i=1;i<len;i++){
     const u=i-len/2
     if(vertical){
       if(Math.abs(u-key)<dimmFit.notch/2+.2)continue
       for(const side of [-1,1])block(contact,u,side*1.2,6,.38,.8,4,gold)
     }else block(contact,u,0,6,.38,2,4,gold)
   }
 }
 for(const x of [148,148+dimmFit.spacing])slot('DIMM DDR4',x,88,135.5,true)
 slot('PCIe x16',85,161,82,false);slot('PCIe x1',56,201,22,false)
 const bat=part('Батарейка CMOS',64,181)
 cylinder(bat,0,0,2,11,4,ink);cylinder(bat,0,0,4,9.8,1,alu)
 for(const a of [0,1.57])block(bat,0,0,4.6,5,.45,.1,steel).rotation.z=a
 const chip=part('Чипсет Intel H470',135,186)
 block(chip,0,0,1,25,25,2,slate);block(chip,0,0,2,22,22,1.2,ink);tag(chip,'H470',0,0,2.7,16,5)
 function header(name,x,y,n,turn=false){
   const h=part(name,x,y);if(turn)h.rotation.z=Math.PI/2
   block(h,0,0,4,n*4.2+1,9,8,slate)
   for(let j=0;j<n;j++)for(const a of [-2,2])block(h,(j-(n-1)/2)*4.2,a,8,3.3,3.3,.25,ink)
 }
 header('ATX 24-pin',181,81,12,true);header('ATX 12 В',48,13,2)
 for(const [x,y,r] of [[117,214,0],[133,214,0],[149,214,0],[185,143,1]]){
   const g=part('SATA 6 Гбит/с',x,y);g.rotation.z=r*Math.PI/2
   block(g,0,0,4,14,7,8,slate);block(g,0,-3.5,4,11,.3,4,ink);block(g,0,-3.7,4,8,.4,1,alu)
 }
 for(const [x,y,n] of [[138,3,4],[53,144,4],[26,214,10],[50,214,10],[82,214,10],[97,214,10],[179,214,10],[182,120,20],[181,190,14]]){
   const g=part('Контакты платы',x,y)
   if(y===120||y===190)g.rotation.z=Math.PI/2
   block(g,0,0,1,Math.min(10,n/2)*2.54,5,2,ink)
   for(let j=0;j<n;j++)block(g,(Math.floor(j/2)-n/4)*2.54,1.25*(-1)**j,4,.55,.55,6,gold)
 }
 const smd=fine(board)
 for(const [x,y,n] of [[31,46,27],[57,48,18],[130,54,21],[162,53,21],[57,168,20],[110,174,16],[27,191,8],[75,178,10]]){
   for(let i=0;i<n;i++){
     const a=x+i%2*2,b=-y-Math.floor(i/2)*3
     block(smd,a,b,2,1,1.85,.6,i%3===0?copper:slate)
     for(const sign of [-1,1])block(smd,a,b+sign*.82,2,1,.35,.75,alu)
   }
 }
 for(const [x,y] of [[28,174],[35,189],[26,114],[103,177],[92,190],[65,12],[117,16],[18,202],[102,201],[171,139],[171,120]]){
   block(smd,x,-y,2.5,7,7,1.8,ink)
   for(let i=0;i<9;i++)for(const a of [-1,1])block(smd,x+a*4,i*.72-y-3,2.2,1.5,.35,1,alu)
 }
 const blue=material(0x217de4),green=material(0x45bd8e),rose=material(0xea85b2)
 for(const [y,name,w,h] of [[10,'PS/2',15,30],[38,'VGA',27,13],[67,'HDMI',16,9],[89,'USB 3.2',15,16],[132,'LAN и USB 2.0',19,31],[151,'Аудио',13,32]]){
   const io=part(name,0,y);io.rotation.y=-Math.PI/2;io.position.z+=h;io.position.x-=6
   block(io,-h/2,0,-8,h,w,16,alu)
   if(y===10||y===151){
     const colors=y===10?[green,slate]:[blue,green,rose]
     colors.forEach((m,i)=>{const a=-h*(i+.5)/colors.length;cylinder(io,a,0,1,w*.36,2,m);cylinder(io,a,0,2,w*.18,.5,ink)})
   }else if(y===38){
     block(io,-6,0,1,8,17,2,blue)
     for(const a of [-11,11])cylinder(io,-6,a,1,2,3,steel)
     for(let j=0;j<15;j++)cylinder(io,-8+j%3*2,Math.floor(j/3)*3-6,2,.55,1,ink)
   }else{
     for(const a of y===67?[-4]:[-4,-12]){
       block(io,a,0,0,5,13,1,ink);block(io,a,0,.6,1.5,11,.5,y===89?blue:slate)
     }
     if(y===132)block(io,-23,0,0,12,14,1,ink)
   }
 }
 return {board,bolts,marks,lid,lever,latches,mark,dimmKeys}
}
