(() => {
  const root = document.documentElement
  const $ = selector => document.querySelector(selector)
  const badge = $('#menu'), veil = $('#veil'), energy = $('#energy')
  const skip = $('#skip'), replay = $('#replay')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const timing = {appear:200, spin:700, reveal:1360, fly:2570, land:3320, end:3660}
  const ease = 'cubic-bezier(.2,.78,.22,1)'
  const running = [], restore = []
  let timer, width, height
  function finish() {
    root.classList.remove('pending','playing')
    clearTimeout(timer)
    running.splice(0).forEach(animation => animation.cancel())
    restore.splice(0).forEach(reset => reset())
    energy.querySelectorAll('b').forEach(p => p.remove())
    veil.hidden = energy.hidden = skip.hidden = true
    badge.classList.remove('dock')
    badge.inert = $('main').inert = $('footer').inert = false
    replay.hidden = reduce.matches
  }
  function play(el, frames, delay, duration, easing = ease, fill = 'both') {
    const animation = el.animate(frames,{delay,duration,easing,fill})
    running.push(animation)
    return animation
  }
  function letters(node) {
    const original = [...node.childNodes]
    const label = node.getAttribute('aria-label')
    node.setAttribute('aria-label', label || 'NEXORA Laboratory')
    restore.push(() => {
      node.replaceChildren(...original)
      if (!label) node.removeAttribute('aria-label')
    })
    const result = []
    function split(text) {
      return Array.from(text, char => {
        const glyph = document.createElement('em')
        glyph.textContent = char
        glyph.setAttribute('aria-hidden','true')
        result.push(glyph)
        return glyph
      })
    }
    node.replaceChildren(...original.flatMap(child => {
      if (child.nodeType === 3) return split(child.textContent)
      if (child.tagName === 'BR') return child
      const wrapper = child.cloneNode(false)
      wrapper.append(...split(child.textContent))
      return wrapper
    }))
    return result
  }
  function start() {
    if (running.length) finish()
    if (reduce.matches || !badge.animate) return finish()
    try {
      try { sessionStorage.setItem('nx-genesis','1') } catch {}
      scrollTo({top:0,behavior:'instant'})
      const dockWidth = badge.offsetWidth
      root.classList.add('playing')
      veil.hidden = energy.hidden = skip.hidden = false
      badge.inert = $('main').inert = $('footer').inert = true
      timer = setTimeout(finish,timing.end+500)
      width=innerWidth; height=innerHeight
      const cx = innerWidth/2, cy = innerHeight/2
      const delta = el => {
        const r = el.getBoundingClientRect()
        return [cx-r.left-r.width/2,cy-r.top-r.height/2]
      }
      const [dx,dy] = delta(badge)
      const size = Math.min(3.8,innerWidth/155)
      const pose = (x,y,s,angle=0) =>
        'translate('+x+'px,'+y+'px) perspective(750px) rotateY('+angle+'deg) scale('+s+')'
      const at = (ms,transform,opacity=1,easing=ease) =>
        ({offset:ms/timing.end,transform,opacity,easing})
      const ratio = dockWidth / badge.offsetWidth
      const badgePose = (x,y,s,angle) => pose(x,y,s*ratio,angle)
      const arc = u => badgePose(dx*(1-u),dy*(1-u)+Math.sin(Math.PI*u)*cy*.32,
        size+(1-size)*u,360+Math.sin(Math.PI*u)*32)
      const flight = Array.from({length:25},(_,i)=>{
        const f=i/24, u=f*f*(3-2*f)
        return at(timing.fly+(timing.land-timing.fly)*f,arc(u),1,'linear')
      })
      play(badge,[
        at(0,badgePose(dx,dy,.01),0),
        at(timing.appear,badgePose(dx,dy,.01),0),
        at(timing.spin,badgePose(dx,dy,size),'1','ease-in-out'),
        at(1590,badgePose(dx,dy,size*1.08,360)),
        ...flight,at(3400,badgePose(-2,-2,.91,360)),at(3500,badgePose(0,0,1.055,360)),
        at(timing.end,badgePose(0,0,1,360))
      ],0,timing.end,'linear').onfinish=finish
      play(veil,[{'--opening':'-140px'},{'--opening':Math.hypot(cx,cy)+'px'}],timing.reveal,1040,'ease-in-out')
      play(skip,[{opacity:0},{opacity:1}],430,300)
      energy.querySelectorAll('i').forEach((el,i)=>{
        play(el,[{opacity:0,transform:'scale(.2)'},{opacity:.88,transform:'rotate(150deg) scale(1)'},
          {opacity:0,transform:'rotate(340deg) scale(2.4)'}],640+170*i,1760,'ease-in-out')
      })
      const count = innerWidth<700 || navigator.hardwareConcurrency<=4 ? 24 : 64
      for(let i=0;i<count;i++){
        const p = document.createElement('b')
        energy.append(p)
        const ray = 'rotate('+i*137.5+'deg) '
        play(p,[{opacity:0,transform:ray+'translateX(20px)'},{opacity:.95,offset:.38},
          {opacity:0,transform:ray+'translateX('+(22+i%29)+'vmin) scaleX(5)'}],780+i%11*65,960+i%5*140,'ease-in')
        if(i<13){
          const trail = document.createElement('b')
          energy.append(trail)
          const u=(i+1)/14
          const move='translate('+-dx*u+'px,'+(-dy*u+Math.sin(Math.PI*u)*cy*.32)+'px)'
          play(trail,[{opacity:0,transform:move},{opacity:1,transform:move},{opacity:0,transform:move+' scale(.1)'}],
            timing.fly+(timing.land-timing.fly)*Math.acos(1-2*u)/Math.PI,290)
        }
      }
      const targets = [...letters($('h1')),...letters($('.logo')),
        ...document.querySelectorAll('.caption small,.intro p,.cta,.about,#pause')]
      const positions = targets.map(delta)
      targets.forEach((el,i)=>{
        const [x,y] = positions[i]
        play(el,[{opacity:0,transform:pose(x,y,.04,65)},{opacity:1,transform:pose(0,0,1)}],
          1640+i*18,730)
      })
      for(const selector of ['canvas','.camera']){
        const el=$(selector),[x,y]=delta(el)
        play(el,[{opacity:0,transform:pose(x,y,.02)},{opacity:1,transform:pose(0,0,1)}],1470,1040)
      }
      document.querySelectorAll('.block').forEach((block,i)=>{
        play(block,[{opacity:0,transform:'rotateX(135deg) rotateY(160deg) scale(.05)'},
          {opacity:1,transform:block.style.transform}],1540+i*61,740)
      })
      play(badge,[{boxShadow:'0 0 160px 30px #b17bff'},{boxShadow:'0 0 75px #824aff55'}],
        timing.land,340,ease,'none')
      const pulse=play(badge,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(2.3)'}],
        timing.land,330,ease,'none')
      pulse.effect.pseudoElement='::after'
      root.classList.remove('pending')
    } catch(error) {
      finish()
      console.error(error)
    }
  }
  skip.onclick=finish
  replay.onclick=start
  document.addEventListener('keydown',event=>{
    if(root.classList.contains('playing') && ['Escape','Tab'].includes(event.key)) finish()
  })
  window.addEventListener('resize',()=>{
    if(!running.length || (width===innerWidth && height===innerHeight)) return
    const elapsed = running[0].currentTime || 0
    if(elapsed > timing.fly) return finish()
    start()
    running.forEach(animation => {animation.currentTime = elapsed})
  })
  window.addEventListener('pagehide',finish)
  reduce.addEventListener('change',finish)
  if(root.classList.contains('pending')) start()
  else finish()
})()
