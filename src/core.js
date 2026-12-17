const stage=document.querySelector('#stage'), assembly=document.querySelector('#assembly')
const core=document.querySelector('#core'), pause=document.querySelector('#pause')
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let stopped=reduced.matches,visible=true,frame=0,last=0,t=0,w,h,px=0,py=0,x=0,y=0,spread=false
function part(type,parent=assembly){
  const el=document.createElement('div')
  el.className=type
  parent.append(el)
  return el
}
const spark=part('spark'),blocks=[],faces=[]
for(const i of [-1,1]) for(const j of [-1,1]) for(const k of [-1,1]){
  const block=part('block')
  blocks.push({block,i,j,k})
  for(let n=0;n<6;n++){
    const face=part('face',block)
    face.style.transform=(n<4?'rotateY('+90*n+'deg)':'rotateX('+(n===4?90:-90)+'deg)')+' translateZ(calc(var(--a)*.5))'
    face.style.setProperty('--x',(n===1?k:n===3?-k:-i)>0?'100%':'0%')
    face.style.setProperty('--y',(n===4?-k:n===5?k:-j)>0?'100%':'0%')
    faces.push({face,n})
  }
}
const rings=[part('ring',stage.querySelector('.camera')),part('ring',stage.querySelector('.camera'))]
function arrange(){
  const d=spread?.99:.65
  for(const {block,i,j,k} of blocks)
    block.style.transform='translate3d('+[i,j,k].map(v=>'calc(var(--a)*'+v*d+')').join(',')+')'
  core.setAttribute('aria-pressed',spread)
  core.setAttribute('aria-label',spread?'Собрать ядро':'Раскрыть ядро')
}
core.onclick=()=>{spread=!spread;arrange()}
arrange()
const stars=Array.from({length:850},()=>[Math.random(),Math.random(),Math.random()])
function field(){
  ctx.clearRect(0,0,w,h)
  ctx.globalCompositeOperation='lighter'
  const count=w<600 || navigator.hardwareConcurrency<=4 ? 280 : 850
  for(let i=0;i<count;i++){
    const [u,v,q]=stars[i],r=q*q*1.55+.3
    ctx.fillStyle='rgba(155,148,255,'+(.36+.3*Math.sin(t*q+u*66))+')'
    ctx.fillRect((u*w+x*q*32+w)%w,(v*h-t*q*3%h+h)%h,r,r)
  }
  // Пучки света с общей точкой схождения
  for(let j=0;j<48;j++){
    const f=j/48
    ctx.beginPath()
    for(let a=-1;a<=1.01;a+=.015){
      const b=a*(.24*Math.sin(4*a+t*.33+f*2)+.22*(f-.5)+.1*Math.cos(6*a-t*.22))
      const X=w*(.5+a*.52),Y=h*(.5+b)+py*a*14
      ctx.lineTo(X,Y)
      if(j%4===0 && Math.sin(114*a+j*56)>.87){
        ctx.fillStyle='#bdb4ff88'
        ctx.fillRect(X,Y,1.6,1.6)
      }
    }
    ctx.strokeStyle=j%9?'#6545ff18':'#858aff55'
    ctx.lineWidth=j%9?1:1.3
    ctx.stroke()
  }
}
function draw(){
  const a=-.33+.13*Math.sin(t*.45)+y*.36,b=.58+t*.19+x*.56,c=-.24+.1*Math.sin(t*.36)
  assembly.style.transform='rotateZ('+c+'rad) rotateX('+a+'rad) rotateY('+b+'rad)'
  spark.style.transform='rotateY('+-b+'rad) rotateX('+-a+'rad) rotateZ('+-c+'rad)'
  // Свет в локальных координатах сборки
  const L=-.65*Math.cos(a)+.7*Math.sin(a),Z=.7*Math.cos(a)+.65*Math.sin(a)
  const F=Z*Math.cos(b)-.3*Math.sin(b),R=-.3*Math.cos(b)-Z*Math.sin(b)
  const light=[F,R,-F,-R,-L,L]
  for(const {face,n} of faces) face.style.filter='brightness('+(1+.32*light[n]).toFixed(2)+')'
  rings.forEach((r,i)=>r.style.transform='rotateZ('+(i?.6:-.42)+'rad) rotateX('+(1.24+y*.16+i*.09)+'rad) rotateZ('+(t*(i?-.42:.36)+i*3+x)+'rad)')
  field()
}
function tick(now){
  const dt=Math.min(.05,(now-last)/1000)
  if(dt>=.025){
    t+=dt;last=now;x+=(px-x)*.12;y+=(py-y)*.12
    draw()
  }
  frame=requestAnimationFrame(tick)
}
function sync(){
  document.body.classList.toggle('paused',stopped)
  cancelAnimationFrame(frame)
  pause.classList.toggle('off',stopped)
  pause.setAttribute('aria-label',stopped?'Включить анимацию':'Остановить анимацию')
  if(!stopped && visible && !document.hidden) frame=requestAnimationFrame(tick)
}
pause.onclick=()=>{stopped=!stopped;sync()}
reduced.onchange=()=>{stopped=reduced.matches;sync()}
document.addEventListener('visibilitychange',sync)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(stage)
stage.onpointermove=e=>{
  if(stopped)return
  const box=stage.getBoundingClientRect()
  px=2*(e.clientX-box.left)/w-1;py=2*(e.clientY-box.top)/h-1
}
stage.onpointercancel=stage.onpointerleave=()=>{px=py=0}
new ResizeObserver(()=>{
  const d=Math.min(devicePixelRatio,1.5)
  w=stage.clientWidth;h=stage.clientHeight
  canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
  draw()
}).observe(stage)
sync()
