// Local studio lighting: linear HDR softboxes and directional brushed surfaces.
function studioMaterials(T,k){
 const pixels=new Uint16Array(512*256*4)
 for(let j=0;j<256;j++)for(let i=0;i<512;i++){
   const idx=(j*512+i)*4
   let v=.018+.045*j/256
   if(j>196&&j<228)v=1.22
   if(j>96&&j<184&&(i%128<13||i%128>122))v=2.8
   if(j>54&&j<65)v=1
   ;[v*.92,v,v*1.14,1].forEach((x,b)=>pixels[idx+b]=T.DataUtils.toHalfFloat(x))
 }
 const env=new T.DataTexture(pixels,512,256,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 for(const m of [k.alu,k.steel,k.ink]){
   const grain=k.surface(256,256,c=>{
     for(let i=0;i<4096;i++){
       const v=125+Math.round(31*Math.sin(i*326.7))
       c.fillStyle='rgb('+v+','+v+','+v+')'
       c.fillRect(i%16*16,i>>4,16,1)
     }
   })
   grain.colorSpace=T.NoColorSpace;m.roughnessMap=grain;m.roughness=m===k.ink?1:.72
 }
 return env
}

function buildHardware(T,k,parent,stage,d){
 const {group,mesh,material,cylinder,steel,alu,ink,rubber,copper,block,wire,fan,tag,ice,surface}=k
 const part=group(parent,...d.position)
 const anchors={}
 part.name=d.brand+' '+d.name
 const gold=material(0xffc455,.68,.31),black=material(0x242736,.55,.38)
 const green=material(0x115456,.18,.58),white=material(0xd6d6e1,.27,.36)
 const [length,width,height]=d.dimensions
 const bevel=(p,x,y,z,w,h,b,m,r=.6)=>{
   const s=new T.Shape()
   s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r)
   s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2)
   s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r)
   s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2)
   return mesh(p,new T.ExtrudeGeometry(s,{depth:b,bevelSize:.22,bevelThickness:.18,bevelSegments:2}),m,x,y,z-b/2)
 }
 const torus=(p,x,y,z,r,t,m)=>mesh(p,new T.TorusGeometry(r,t,6,48),m,x,y,z)
 const bolt=(p,x,y,z)=>{
   cylinder(p,x,y,z,2.6,2,alu)
   for(const a of [0,1.57])block(p,x,y,z+1,3.4,.6,.3,ink).rotation.z=a
 }
 const poses=[]
 const slide=(obj,dist,start=0,end=1,axis='z')=>{
   const at=obj.position[axis]
   poses.push(t=>obj.position[axis]=at+dist*(1-blend(t,start,end)))
 }
 if(stage===2){
   bevel(part,0,0,.43,37,37,.8,green,1.2)
   const bottom=k.fine(part)
   const pad=new T.CylinderGeometry(.36,.36,.2,8)
   for(let x=0;x<36;x++)for(let y=0;y<36;y++)if(x<13||x>22||y<13||y>22)mesh(bottom,pad,gold,x-17.5,y-17.5,-.03).rotation.x=Math.PI/2
   for(let j=-3;j<4;j++)for(let i=-3;i<4;i++)block(bottom,i*1.1,j*1.1,-.09,.82,.43,.3,black)
   bevel(part,0,0,1.47,33,34,.74,alu,2)
   bevel(part,0,0,2.65,29,31,1.85,alu,2)
   const map=surface(512,512,c=>{
     c.fillStyle='#d5d7db';c.fillRect(0,0,512,512)
     for(let i=0;i<512;i++){c.fillStyle='rgba(22,15,61,'+(.065+.05*Math.sin(i*97))+')';c.fillRect(0,i,512,1)}
     c.fillStyle='#060611';c.font='bold 49px Arial';c.fillText('intel',53,122);c.font='bold 38px Arial'
     c.fillText('CORE  '+d.name.slice(5,7),53,186);c.font='bold 35px monospace'
     c.fillText(d.name.slice(5),53,252);c.fillText(d.frequency.split(' ')[0]+' GHz',53,310)
   })
   mesh(part,new T.PlaneGeometry(28,30),material(0xb1b3c8,.35,.65,{map}),0,0,3.8)
   const arrow=mesh(part,new T.CircleGeometry(1.42,3),new T.MeshBasicMaterial({color:0xffd335}),-17,-17,1.2)
   arrow.rotation.z=-.78
   for(const a of [-1,1])cylinder(part,a*18.4,9,1,.8,1,ink)
   slide(part,45,.18,.68)
   poses.push(t=>{part.rotation.x=-.11*(1-blend(t,0,.43));part.position.x=-120+6*(1-blend(t,0,.37))})
 }
 if(stage===3&&d.id!=='factory'){
   const syringe=group(part),plastic=material(d.color,.26,.31)
   syringe.rotation.y=.81
   for(const [z,r,h,m] of [[3,.85,6,steel],[8,2,4,black],[27,4.5,34,white],[26,4.7,25,plastic],[45,7,2,ink],[56,2.9,21,black],[67,6,2,ink]])cylinder(syringe,0,0,z,r,h,m)
   tag(syringe,d.name,-4.7,0,26,20,4).rotation.set(0,-Math.PI/2,Math.PI/2,'YXZ')
   for(let i=0;i<7;i++)block(syringe,-4.7,-1,14+i*3,.3,1.3,.25,white)
   const box=group(part,-32,2,24);box.rotation.y=.3
   bevel(box,0,0,0,21,53,8,plastic)
   tag(box,d.brand,0,17,4.3,20,5);tag(box,d.name,0,-7,4.3,19,6)
   const paste=material(0x9697a4,.22,.38)
   const drop=mesh(part,new T.LatheGeometry([[0,0],[1.7,0],[1.83,.54],[1.5,1.3],[.65,2],[0,3.1]].map(a=>new T.Vector2(...a)),32),paste)
   drop.rotation.x=Math.PI/2
   const spread=bevel(part,0,0,.09,26,28,.15,paste)
   const spatula=block(part,0,0,1,27,3,1,white)
   poses.push(t=>{
     syringe.visible=t<.72;box.visible=t<.65
     syringe.position.z=9*(1-blend(t,0,.28))+34*blend(t,.47,.76)
     drop.scale.setScalar(Math.max(.001,blend(t,.24,.55)));drop.visible=d.id!=='tg'||t<.67
     const f=blend(t,.55,.97)
     spread.visible=d.id==='tg'&&f>0;spread.scale.y=Math.max(.01,f);spread.position.y=14*(1-f)
     spatula.visible=spread.visible&&t<.98;spatula.position.y=14-28*f
   })
 }
 if(stage===4){
   const sink=group(part),fasteners=group(part)
   const base=group(part)
   for(const a of [-1,1]){
     block(base,a*37.5,0,4,7,82,3,steel)
     for(const b of [-1,1])cylinder(base,a*37.5,b*37.5,0,3.4,12,steel)
   }
   slide(base,24,0,.26)
   bevel(sink,0,0,2,37,38,4,copper)
   for(const x of [-37.5,37.5]){
     block(sink,x/2,0,6,39,8,3,alu)
     for(const y of [-37.5,37.5]){
       bolt(fasteners,x,y,8)
       torus(fasteners,x,y,6,3,.45,alu)
     }
   }
   if(d.id==='stock'){
     for(let i=0;i<64;i++){
       const a=i*Math.PI/32
       block(sink,26*Math.cos(a),26*Math.sin(a),11,34,1,19,alu).rotation.z=a
     }
     fan(sink,0,0,33,43,'z',false,false);cylinder(sink,0,0,44,11,1,black);tag(sink,'intel',0,0,45,16,5)
   }else if(d.id==='h60'){
     bevel(sink,0,0,19,58,58,33,black,12);torus(sink,0,0,36,23,1.5,ice)
     tag(sink,'CORSAIR',0,0,36,37,10)
     const radiator=group(part,-84,47,99);radiator.rotation.y=Math.PI/2
     block(radiator,0,0,0,120,144,26,ink)
     for(let i=-56;i<=56;i+=3)block(radiator,i,0,13,1,122,2,steel)
     fan(radiator,0,0,26,58,'z',true,false)
     for(const a of [-10,10])wire(sink,rubber,5,[-27,a,20],[-42,a,45],[-34,22+a,127],[-53,105,112+a],[-84,111,99+a])
   }else{
     const h=height,w=width-28
     for(const i of [-15,-5,5,15]){
       wire(sink,copper,3,[i*.6,-42,h-1],[i*.6,-42,28],[i,-20,4],[i,20,4],[i*.6,42,28],[i*.6,42,h-1])
       for(const a of [-42,42])cylinder(sink,i*.6,a,h-1,3.3,3,steel)
     }
     for(let z=31;z<h-4;z+=2.4)block(sink,-10,0,z,w,119,.57,alu)
     bevel(sink,-10,0,h-4,w,119,2,d.id==='ak'?black:steel,3)
     const top=tag(sink,d.brand,-10,0,h-2,45,12);top.rotation.z=Math.PI/2
     fan(sink,w/2+2,0,h-63,58,'x',d.id==='halo',false)
     for(const y of [-56,56])wire(sink,alu,1,[-8,y,42],[w/2+20,y,42],[w/2+20,y,h-9],[-8,y,h-9])
   }
   slide(sink,d.id==='h60'?24:53,.24,.78);slide(fasteners,82,.58,1)
   poses.push(t=>fasteners.visible=t>.5)
 }
 if(stage===5){
   const {key,notch,depth,spacing}=dimmFit
   const edge=new T.Shape()
   edge.moveTo(-31,-length/2)
   for(const [x,y] of [[-8,0],[-8,1.7],[-5.2,1.7],[-5.2,0]])edge.lineTo(x,-length/2+y)
   edge.lineTo(0,-length/2)
   edge.lineTo(0,key-notch/2)
   edge.lineTo(-depth,key-notch/2)
   edge.lineTo(-depth,key+notch/2)
   edge.lineTo(0,key+notch/2)
   edge.lineTo(0,length/2)
   for(const [x,y] of [[-5.2,0],[-5.2,1.7],[-8,1.7],[-8,0]])edge.lineTo(x,length/2-y)
   edge.lineTo(-31,length/2)
   edge.closePath()
   const pcb=new T.ExtrudeGeometry(edge,{depth:1.35,bevelEnabled:false})
   pcb.translate(0,0,-.675).rotateY(Math.PI/2)
   for(let i=0;i<2;i++){
     const dimm=group(part,i*spacing,0,0);dimm.name='DIMM '+(i?'B1':'A1')
     mesh(dimm,pcb,d.id==='crucial'?green:ink)
     for(const side of [-1,1]){
       const count=side<0?68:76
       const pitch=(length/2-side*key-notch/2-1.2)/count
       for(let j=0;j<count;j++)block(dimm,0,key+side*(notch/2+.5+j*pitch),2,1.6,.65,4,gold)
     }
     if(i===1)anchors.bank=group(dimm,2.9,0,width*.58)
     for(let j=0;j<8;j++)block(dimm,1.4,-54+j*15,17,1.5,12,15,black)
     if(d.id!=='crucial'){
       for(const a of [-1,1])block(dimm,a*2,0,width/2+3,1.8,129.5,width-8,black)
       for(let j=-60;j<=60;j+=5)block(dimm,0,j,width-4,6.5,3,7+(d.id==='rip'?Math.cos(j)*4:0),steel)
       const badge=tag(dimm,d.brand,3.1,0,19,57,12);badge.rotation.set(0,Math.PI/2,Math.PI/2)
     }
     const start=i*.43
     poses.push(t=>{
       dimm.position.x=i*spacing+(i?24:0)*(1-blend(t,.36,.62))
       dimm.position.z=(55+i*62)*(1-blend(t,start,start+.34))+8*(1-blend(t,start+.38,start+.51))
     })
   }
 }
 if(stage===6){
   const gpu=group(part)
   block(gpu,length/2,0,width/2+4,length-6,1.7,width-12,green)
   for(let i=0;i<82;i++)if(i!==14)block(gpu,50+i,0,2,.8,1.7,6,gold)
   bevel(gpu,length/2,3,width/2+4,length-7,width-14,2,black,5).rotation.x=Math.PI/2
   for(let i=12;i<length-4;i+=2.5)block(gpu,i,-10,width/2+4,.56,16,width-15,alu)
   for(const z of [18,width-12])wire(gpu,copper,2.6,[15,-10,z],[51,-4,z],[length-29,-6,z],[length-10,-11,z])
   for(const side of [-1,1]){
     bevel(gpu,length/2,-height+12,width/2+side*(width/2-9),length-11,15,7,black,3)
     for(let i=0;i<6;i++)block(gpu,length-16-i*4,-height+11,width/2+side*(width/2-5),1.3,13,1,steel).rotation.z=.42
   }
   block(gpu,length/2,-16,width-1,length-8,24,4,black)
   tag(gpu,d.type==='NVIDIA'?'GEFORCE RTX':d.type==='AMD'?'RADEON':'intel ARC',length*.41,-15,width+1.2,85,15)
   const mounts=[gpuMount(d,false),gpuMount(d,true)]
   const socket=anchors.power=group(gpu,...mounts[0].socket)
   socket.name='Питание PCIe 8-pin'
   block(socket,0,0,-3,19,10,4,ink)
   for(let i=0;i<5;i++)block(socket,-8+i*4,0,-.5,.7,9,1,steel)
   for(const y of [-4,0,4])block(socket,0,y,-.5,16,.7,1,steel)
   for(let i=0;i<8;i++)block(socket,-6+i%4*4,i<4?-2:2,-.72,1.1,1.1,.56,gold)
   for(let i=0;i<d.fans;i++)fan(gpu,(i+.5)*length/d.fans,-height+13,width/2+3,Math.min(51,length/d.fans*.46),'down',false,false)
   const bracket=group(gpu,-1,-15,width/2);bracket.rotation.y=-Math.PI/2
   block(bracket,0,0,0,width,37,2,steel);block(bracket,0,-9,1,width-6,11,1,k.vent)
   for(let i=0;i<4;i++){
     block(bracket,i*23-36,6,2,17,7,4,alu);block(bracket,i*23-36,6,4,14,5,1,ink)
     block(bracket,i*23-36,6,5,i<d.hdmi?10:13,1,.7,steel)
   }
   const screws=group(part,-6,0,width-3);screws.rotation.y=-Math.PI/2
   for(const [i,y] of [-4,-24].entries()){
     const screw=group(screws,0,y,0),start=.76+i*.11
     bolt(screw,0,0,0)
     poses.push(t=>{
       const turn=blend(t,start,start+.11)
       screw.visible=t>=start
       screw.position.z=26*(1-turn)
       screw.rotation.z=turn*Math.PI*4
     })
   }
   poses.push((t,box)=>{
     part.rotation.x=box.vertical?-Math.PI/2:0
     part.position.set(...mounts[box.vertical?1:0].origin)
     // A vertical card enters through the open side, below the CPU cooler.
     gpu.position.y=box.vertical?-9*(1-blend(t,0,.35)):0
     gpu.position.z=(box.vertical?10:78)*(1-blend(t,0,.53))+10*(1-blend(t,.57,.76))
   })
 }
 if(stage===7){
   const drive=group(part);drive.rotation.y=Math.PI
   if(d.hdd)drive.rotation.x=Math.PI/2
   bevel(drive,0,0,0,width,length,height,black,4)
   bevel(drive,0,0,height/2,width-4,length-4,1,d.hdd?alu:steel,4)
   tag(drive,d.brand,0,9,height/2+1,width*.8,15)
   tag(drive,d.name,0,-11,height/2+1,width*.84,13)
   for(const a of [-1,1])for(const b of [-1,1])bolt(drive,a*(width/2-6),b*(length/2-8),height/2+1)
   for(const [x,w] of [[-13,22],[10,13]]){block(drive,x,-length/2,0,w,5,6,ink);block(drive,x,-length/2-3,0,w-2,2,1,gold)}
   poses.push((t,box)=>{
     drive.rotation.x=box.layout.driveBay||d.hdd&&!box.dual?Math.PI/2:0
     if(box.layout.driveBay)part.position.set(...driveMount(box,d))
     else if(box.dual)part.position.set(-146,99,d.hdd?-126:-115)
     else part.position.set(...d.position)
     part.position.z-=130*(1-blend(t))
   })
 }
 if(stage===8){
   block(part,0,0,0,140,86,150,black)
   const grill=group(part,0,-43,0);grill.rotation.x=Math.PI/2
   fan(grill,0,0,-14,58,'z',false,false)
   cylinder(grill,0,0,1,59,1,ink)
   for(let i=10;i<60;i+=5)torus(grill,0,0,2,i,.8,steel)
   block(part,-71,0,0,1,81,144,k.vent);block(part,-72,-12,31,4,25,31,ink);block(part,-73,16,31,4,19,17,steel)
   for(const a of [-1,1])tag(part,d.brand+' '+d.watts+'W',0,0,76*a,109,29).rotation.y=a===1?0:Math.PI
   if(d.modular)for(let i=0;i<8;i++)block(part,71,11-i%2*21,-51+Math.floor(i/2)*33,5,14,26,ink)
   else wire(part,rubber,8,[70,0,-44],[81,0,-54],[87,22,-70])
   poses.push((t,box)=>{
     part.rotation.x=box.dual?Math.PI/2:0
     if(box.topPsu)part.position.set(...box.layout.upperPSU)
     else if(box.dual)part.position.set(-150,-115,-131)
     else part.position.set(...d.position)
     part.position.z+=(box.topPsu?167:-187)*(1-blend(t))
   })
 }
 batchMeshes(T,part)
 part.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=o.receiveShadow=true})
 return {part,anchors,pose:(t,box)=>poses.forEach(fn=>fn(t,box))}
}
function blend(t,a=0,b=1){
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
