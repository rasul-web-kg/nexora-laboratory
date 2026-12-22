const $=s=>document.querySelector(s)
const menu=$('#menu'), nav=$('#nav'), dialog=$('dialog'), pc=$('#pc'), camera=$('#camera')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const root=document.documentElement, illumination=$('#illumination')
function element(tag,parent,cls='',text=''){
  const el=document.createElement(tag)
  el.className=cls;el.textContent=text;parent.append(el)
  return el
}
function button(parent,text,fn){
  const el=element('button',parent,'',text)
  el.type='button';el.onclick=fn
  return el
}
function modal(title){
  $('#heading').textContent=title
  const body=$('#body')
  body.replaceChildren()
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  $('#close').focus()
  return body
}
$('#close').onclick=()=>dialog.close()
function toggle(open){
  nav.hidden=!open
  menu.setAttribute('aria-expanded',open)
  if(open)nav.firstElementChild.focus()
  else menu.focus({preventScroll:true})
}
menu.onclick=()=>toggle(nav.hidden)
nav.onclick=e=>{if(e.target.closest('a'))toggle(false)}
document.addEventListener('pointerdown',e=>{if(!nav.hidden&&!menu.contains(e.target)&&!nav.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!nav.hidden)toggle(false)
  if(e.key==='Escape')skipIntro()
})
nav.onfocusout=e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget)&&e.relatedTarget!==menu){nav.hidden=true;menu.setAttribute('aria-expanded','false')}}
for(const name of ['OS Lab','Web Lab','App Lab','MANAS AI','Music Lab','Design Lab','Design Playground']){
  element('em',element('span',nav,'',name),'','В разработке')
}
const lightMode=navigator.hardwareConcurrency<=4 || innerWidth<600
for(let i=0;i<(lightMode?9:21);i++){
  const wave=document.createElementNS('http://www.w3.org/2000/svg','path')
  wave.setAttribute('d','M0 '+(290+i*3)+' Q380 '+(120+i*6)+' 660 263 T1000 '+(170+i*4)+' T1260 '+(165+i*4))
  wave.setAttribute('opacity',i%6===0?.6:.14)
  $('#waves').append(wave)
}
const parts=[
 ['Корпус','Каркас удерживает детали. При выборе важны формат платы, длина видеокарты и высота кулера.',0,0,-22],
 ['Материнская плата','Соединяет процессор, память и периферию. Проверьте сокет, версию прошивки и доступные слоты.',-22,-4,-14],
 ['Процессор','Выполняет команды программ. Светящийся блок показывает место процессора под системой охлаждения.',-18,-20,30],
 ['Видеокарта','Обрабатывает графику и параллельные вычисления. Учитывайте объём видеопамяти, габариты и питание.',-20,13,34],
 ['Оперативная память','Временно хранит данные запущенных программ. Модули устанавливают в совместимые слоты платы.',25,-18,18],
 ['Накопители SSD','Хранят систему и файлы после выключения. Для M.2 проверьте длину модуля и интерфейс слота.',35,10,19],
 ['Блок питания','Преобразует питание для узлов компьютера. Сравните мощность и разъёмы с требованиями производителей.',-12,14,17],
 ['Радиатор','Рёбра увеличивают площадь отвода тепла. Для радиатора требуется подходящее крепление и место в корпусе.',0,-14,0],
 ['Вентиляторы','Поддерживают поток воздуха через корпус и радиатор. Важны направление потока и свободные решётки.',28,0,4],
 ['Кабели','Соединяют питание и сигнальные разъёмы. Применяйте только кабели, совместимые с конкретной моделью блока питания.',-32,0,15],
 ['RGB-подсветка','Световые полосы выделяют контуры корпуса. Совместимость контроллера зависит от напряжения и распиновки.',0,17,0]
]
const units=parts.map(([name],i)=>{
  const el=element('div',pc,'unit')
  el.dataset.part=i;el.title=name
  el.style.setProperty('--delay',(i?0.35+i*.065:.08)+'s')
  return el
})
const place=(x,y,z)=>'translate3d('+x+'em,'+y+'em,'+z+'em)'
function box(parent,x,y,z,w,h,d,material='',front=material,angle=''){
  const el=element('div',parent,'box')
  el.style.transform=place(x,y,z)+' '+angle
  const planes=[[w,h,d,'Y',0],[w,h,d,'Y',180],[d,h,w,'Y',90],[d,h,w,'Y',-90],[w,d,h,'X',90],[w,d,h,'X',-90]]
  planes.forEach(([a,b,c,axis,deg],i)=>{
    if(material==='wall' && i>0)return
    if(lightMode && !parent.closest('#pc') && [1,3,5].includes(i))return
    const face=element('div',el,'side '+(i?material:front))
    face.style.cssText='inset:auto;left:'+(-a/2)+'em;top:'+(-b/2)+'em;width:'+a+'em;height:'+b+'em;transform:rotate'+axis+'('+deg+'deg) translateZ('+c/2+'em)'
  })
  return el
}
function fan(parent,x,y,z,r,angle=''){
  box(parent,x,y,z,r,r,3,'metal','',angle)
  const shell=element('div',parent,'fan')
  shell.style.cssText='inset:auto;width:'+r+'em;height:'+r+'em;left:'+(-r/2)+'em;top:'+(-r/2)+'em;transform:'+place(x,y,z)+' '+angle+' translateZ(2em)'
  const rotor=element('div',shell,'rotor')
  for(let i=0;i<9;i++)element('i',rotor).style.transform='rotate('+i*40+'deg)'
}
const [frame,board,cpu,gpu,ram,ssd,psu,sink,fans,wires,lights]=units
for(const sign of [-1,1]){
  box(frame,0,sign*43,0,78,3,40,'frame')
  for(const z of [-19,19])box(frame,sign*38,0,z,2,85,2,'frame')
  box(frame,sign*29,46,0,9,4,32,'metal')
  box(lights,0,sign*41,19,75,.9,1,'rgb')
  box(lights,sign*37,0,19,.6,82,.6,'rgb')
}
box(frame,0,0,-19,76,84,1,'')
box(frame,0,0,20,76,84,.5,'wall')
box(frame,39,0,0,38,84,.6,'wall','wall','rotateY(90deg)')
box(board,-5,-6,-16,62,64,3,'','board')
for(let i=0;i<7;i++)box(board,-27+i*7,16,-13,5,5,2,'metal')
box(cpu,-7,-14,-10,19,20,6,'metal')
box(cpu,-5,-14,-3,17,17,3,'frame','badge')
box(gpu,-4,8,1,64,10,29,'metal','frame')
box(gpu,-4,7,16,62,1.5,1,'rgb')
box(gpu,4,10,16,46,.55,1,'rgb')
box(gpu,-24,8,17,17,4,1,'frame')
for(let i=0;i<4;i++){
  box(ram,8+i*3.6,-13,-10,2.6,31,10,'metal')
  box(ram,8+i*3.6,-13,-4,1.2,30,1,'rgb')
}
for(let y of [21,29])box(ssd,14,y,12,25,6,4,'frame','board')
box(psu,-16,32,0,40,17,34,'metal')
box(psu,-15,32,17,30,10,1,'metal')
box(psu,-15,35,18,26,.6,1,'rgb')
box(sink,0,-38,0,68,5,30,'metal')
for(let y of [-26,0,26])fan(fans,34,y,0,24,'rotateY(90deg)')
fan(fans,-26,-22,-4,20)
for(let i=0;i<3;i++){
  box(wires,23+i*2,17,3,1.6,27,2,'','frame','rotateZ(-14deg)')
  box(wires,15+i*2,30,3,24,1.6,2,'frame')
}
function inspect(i){
  units.forEach((el,k)=>el.classList.toggle('selected',i===k))
  const body=modal(parts[i][0])
  element('p',body,'',parts[i][1])
  button(body,'Другая деталь',listParts)
  button(body,'Рассмотреть',()=>dialog.close())
}
function listParts(){
  const body=modal('Устройство ПК')
  parts.forEach(([name],i)=>button(body,name,()=>inspect(i)))
  assemblyLink(body)
}
$('#parts').onclick=listParts
;['CPU','GPU','RAM','SSD'].forEach((name,i)=>button($('#shortcuts'),name,()=>inspect(i+2)))
let exploded=false,yaw=-31,pitch=-10,drag=null,hover=0,phase=0,last=0,active=true,raf=0
function paint(){
  const a=yaw+Math.sin(phase)*4+hover
  pc.style.transform='rotateX('+pitch+'deg) rotateY('+a+'deg)'

  illumination.style.transform='translateX('+Math.round(22*Math.sin(a*.07+phase))+'%)'
}
function spread(open){
  exploded=open
  pc.style.scale=open?'0.72':'1'
  units.forEach((el,i)=>el.style.transform=place(...parts[i].slice(2).map(n=>open?n:0)))
  $('#explode').textContent=open?'Собрать ПК':'Разобрать ПК'
  $('#explode').setAttribute('aria-pressed',open)
  paint()
}
$('#explode').onclick=()=>spread(!exploded)
$('#reset').onclick=()=>{
  yaw=-31;pitch=-10;phase=hover=0;units.forEach(el=>el.classList.remove('selected'));spread(false)
}
function rotate(dx,dy){
  yaw+=dx;pitch=Math.min(60,Math.max(-60,pitch-dy));paint()
}
camera.onpointerdown=e=>{
  if(!e.isPrimary)return
  drag={x:e.clientX,y:e.clientY,part:e.target.closest('.unit'),moved:false}
  if(e.isTrusted)camera.setPointerCapture(e.pointerId)
}
camera.onpointermove=e=>{
  if(!drag){
    if(!document.body.classList.contains('paused'))hover=6*(e.clientX/innerWidth-.5)
    return
  }
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved && Math.hypot(dx,dy)<5)return
  drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;rotate(dx*.5,dy*.35)
}
camera.onpointerup=()=>{if(drag?.part&&!drag.moved)inspect(+drag.part.dataset.part);drag=null}
camera.onpointercancel=()=>{drag=null}
camera.onpointerleave=()=>{hover=0}
camera.onkeydown=e=>{
  const step={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key]
  if(step){e.preventDefault();rotate(...step)}
  if(e.key==='Enter')listParts()
}
function tick(now){
  if(!drag && now-last>=(lightMode?48:32)){phase+=Math.min(64,now-last)*.00055;last=now;paint()}
  raf=requestAnimationFrame(tick)
}
function sync(){
  cancelAnimationFrame(raf)
  document.body.classList.toggle('sleep',!active||document.hidden)
  if(active&&!document.hidden&&!document.body.classList.contains('paused'))raf=requestAnimationFrame(tick)
}
function pause(value){
  document.body.classList.toggle('paused',value)
  $('#pause').textContent=value?'▷':'Ⅱ'
  $('#pause').setAttribute('aria-label',value?'Включить анимацию':'Остановить анимацию')
  sync()
}
$('#pause').onclick=()=>pause(!document.body.classList.contains('paused'))
document.addEventListener('visibilitychange',sync)
new IntersectionObserver(([e])=>{active=e.isIntersecting;sync()}).observe(camera)
// Старт после инициализации движка или выбора резервной сцены.
const invitation=$('#buildInvite')
let introTimer,inviteTimer
function skipIntro(){
  clearTimeout(introTimer)
  root.classList.remove('pending','playing')
  if(!invitation.hidden)return
  invitation.hidden=false
  if(!location.hash){
    invitation.classList.add('asking')
    inviteTimer=setTimeout(()=>invitation.classList.remove('asking'),5000)
  }
}

reduce.addEventListener('change',()=>{skipIntro();pause(reduce.matches)})
paint();pause(reduce.matches)
document.addEventListener('DOMContentLoaded',()=>{
  if(!root.classList.contains('pending')||reduce.matches||location.hash||dialog.open)return skipIntro()
  root.classList.replace('pending','playing')
  introTimer=setTimeout(skipIntro,3650)
},{once:true})

