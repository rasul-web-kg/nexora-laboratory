;(() => {
  const assistant = document.querySelector('#assistant')
  const get = selector => assistant.querySelector(selector)
  const chat = get('#chat'), ask = get('#ask'), mode = get('#mode')
  const messages = get('#messages'), form = get('form'), input = get('input')
  const fold = get('#foldNexora')
  const scene = get('.nxScene')
  const scenery = get('#scenery')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const lite = navigator.hardwareConcurrency <= 4 || navigator.connection?.saveData
  function particles(parent, count) {
    for(let i=0;i<count;i++){
      const point=document.createElement('i')
      point.className='nxPoint'
      point.style.cssText=`left:${(i*37+7)%98}%;top:${(i*61+13)%96}%;animation-delay:-${i*.73}s`
      parent.append(point)
    }
  }
  particles(scene,lite?8:28)
  particles(ask,lite?3:8)
  scenery.onclick=()=>{
    const off=chat.classList.toggle('plain')
    scenery.setAttribute('aria-pressed',String(!off))
    scenery.title=off?'Показать фон':'Скрыть фон'
    scenery.setAttribute('aria-label',scenery.title)
  }
  chat.addEventListener('pointermove',e=>{
    if(lite || motion.matches || e.pointerType!=='mouse')return
    const box=chat.getBoundingClientRect()
    scene.style.setProperty('--pan',((e.clientX-box.x)/box.width-.5)*10+'px')
    scene.style.setProperty('--lift',((e.clientY-box.y)/box.height-.5)*8+'px')
  })
  function fitViewport(){
    const viewport=window.visualViewport
    if(!viewport)return
    chat.style.setProperty('--vh',viewport.height+'px')
    chat.style.setProperty('--kb',Math.max(0,innerHeight-viewport.height-viewport.offsetTop)+'px')
    chat.classList.toggle('short',viewport.height<525)
  }
  window.visualViewport?.addEventListener('resize',fitViewport)
  window.visualViewport?.addEventListener('scroll',fitViewport)
  fitViewport()
  let greetingTimer
  function afterGenesis(){
    clearTimeout(greetingTimer)
    ask.classList.remove('greet')
    if(document.documentElement.matches('.playing,.pending'))return
    greetingTimer=setTimeout(()=>{
      if(!chat.hidden || assistant.classList.contains('folded'))return
      ask.classList.add('greet')
      greetingTimer=setTimeout(()=>ask.classList.remove('greet'),5500)
    },5800)
  }
  new MutationObserver(afterGenesis).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
  window.addEventListener('load',afterGenesis,{once:true})
  function setFolded(value) {
    assistant.classList.toggle('folded', value)
    fold.setAttribute('aria-expanded', String(!value))
    fold.title = value ? 'Развернуть Нексору' : 'Свернуть Нексору'
    fold.setAttribute('aria-label', fold.title)
    fold.textContent = value ? '✦' : '−'
  }
  fold.onclick = () => {
    ask.classList.remove('greet')
    setFolded(!assistant.classList.contains('folded'))
  }
  function view(state) {
    clearTimeout(greetingTimer)
    if(!state)complete?.()
    chat.inert=!state
    ask.classList.remove('greet')
    setFolded(false)
    const full = state==='full'
    chat.hidden = !state
    chat.classList.toggle('full',full)
    chat.classList.remove('compact')
    document.body.classList.toggle('chatFull',full)
    for(const el of document.querySelectorAll('main,footer,#menu,#nav')) el.inert=full
    ask.setAttribute('aria-expanded',String(!!state))
    mode.textContent=full?'Сбоку':'На весь экран'
    if(state) {
      if(!nav.hidden)toggle(false)
      messages.scrollTop=messages.scrollHeight
      get('#dismiss').focus({preventScroll:true})
    } else ask.focus({preventScroll:true})
  }
  function go(target) {
    view('side')
    chat.classList.add('compact')
    if(target==='parts')return listParts()
    tab(target)
    launch[target]()
  }
  const fast=document.createElement('button')
  fast.id='showReply'
  fast.textContent='Показать сразу'
  fast.hidden=true
  form.before(fast)
  const splitter=typeof Intl.Segmenter==='function'
    ? new Intl.Segmenter('ru',{granularity:'grapheme'}) : null
  let complete=null
  fast.onclick=()=>complete?.()
  motion.addEventListener('change',()=>{if(motion.matches)complete?.()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)complete?.()})

  function message(text, links=[], mine=false) {
    const line=document.createElement('div')
    line.className=mine?'mine':'reply'
    const content=document.createElement('span')
    line.append(content)
    messages.append(line)
    function finish(){
      const follow=messages.scrollHeight-messages.scrollTop-messages.clientHeight<48
      content.textContent=text
      for(const [label,target] of links) {
        const action=document.createElement('button')
        action.textContent='Идти - '+label
        action.onclick=()=>go(target)
        line.append(action)
      }
      if(follow || mine)messages.scrollTop=messages.scrollHeight
    }
    if(mine || chat.hidden || motion.matches || document.hidden){
      finish()
      return
    }
    const chars=splitter?Array.from(splitter.segment(text),part=>part.segment):Array.from(text)
    let cursor=0, timer
    line.className='thinking'
    content.textContent='Нексора печатает'
    line.setAttribute('aria-hidden','true')
    fast.hidden=false
    messages.scrollTop=messages.scrollHeight
    complete=()=>{
      clearTimeout(timer)
      complete=null
      if(document.activeElement===fast)input.focus({preventScroll:true})
      fast.hidden=true
      line.className='reply'
      finish()
      line.removeAttribute('aria-hidden')
    }
    function tick(){
      if(cursor===chars.length)return complete()
      const follow=messages.scrollHeight-messages.scrollTop-messages.clientHeight<48
      if(!cursor){
        line.className='reply writing'
        content.textContent=''
      }
      const char=chars[cursor++]
      content.textContent+=char
      if(follow)messages.scrollTop=messages.scrollHeight
      const pause=/[.!?]/.test(char)?220:/[,;:]/.test(char)?105:0
      timer=setTimeout(tick,18+Math.random()*26+pause)
    }
    timer=setTimeout(tick,480+Math.random()*280)
  }
  function respond(raw) {
    const q=raw.trim().toLowerCase().replaceAll('ё','е').replace(/[?!.,]/g,'')
    if(!q)return
    complete?.()
    message(raw,[],true)
    answer(q)
  }
  const introduction='Здравствуйте! Я Нексора. Подскажу, с чего начать проверку ПК и как выбрать детали. Я отвечаю по локальному справочнику Tech Lab.'
  function profileReply(q) {
    const text=q.toLowerCase().replace(/[^а-яёa-z0-9]+/g,' ').trim()
    const creator=/расул|rasul|создател|разработчик|автор(?:а|е|у)?(?: |$)/.test(text)
    if(creator && /личн|телефон|номер|адрес|почт|контакт|связаться|соцсет|фамил|живёт|живет|сколько лет|возраст|где работа/.test(text))
      return 'Я не раскрываю личные сведения и контакты создателя.'
    if(/манас|manas|сайт|куб|лаборатори[юя] nexora|nexora laboratory/.test(text)) return
    if(/расул|rasul/.test(text) || (creator && /расскажи|кем работает|чем занимается|професси/.test(text)))
      return 'Rasul - мой создатель. Он преподаватель. Это всё, чем я могу поделиться о нём.'
    const self=/теб[яе]|вас|вам|тво|ваш|нексор|nexora/.test(text)
    if(self && /сколько .*лет|возраст/.test(text)) return 'Мне один год 😊'
    if(self && /когда.*(?:созда|появил|родил|разработа)|дат[ау] создания|день рождения/.test(text))
      return 'Мне один год. Точную дату моего создания я не знаю.'
    if((self && /созда[нл]|создател|разработа|придумал|сделал|написал|автор|разработчик/.test(text)) || /^кто (разработчик|создатель|автор)$/.test(text))
      return 'Меня создал Rasul в лаборатории NOVA и NEXUS.'
    if(/характер|какая ты|какая вы/.test(text))
      return 'Я ответственная и стараюсь отвечать точно. Если чего-то не знаю, скажу об этом прямо.'
    if(/^(пошути|расскажи(?:те)? шутку|умеешь шутить)$/.test(text))
      return 'У нашего куба восемь блоков, а у лаборатории восемь направлений. Вот что я называю объёмным подходом! 😊'
    if(/^(привет|здравствуйте|добрый (день|вечер)|доброе утро|спасибо)( нексора)?$/.test(text))
      return text.startsWith('спасибо')?'Пожалуйста! Рада была помочь 😊':introduction
    if(/кто (ты|вы|такая нексора)|как (тебя|вас) зовут|о себе|представься|что (ты умеешь|вы умеете)/.test(text)) return introduction
  }
  function answer(q) {
    const profile=profileReply(q)
    if(profile)return message(profile)
    const topics=[
      [/перегрев|горяч|температур/,symptoms[4][1],0],
      [/выключается/,symptoms[5][1],0],
      [/не включается/,symptoms[0][1],0],
      [/изображен|черный экран/,symptoms[2][1],0],
      [/тормоз|медлен|зависа/,symptoms[1][1],0],
      [/видеокарт|gpu/,upgrades[1][1],1],
      [/процессор|cpu/,upgrades[0][1],1],
      [/оператив|озу|ram/,parts[4][1]+' '+upgrades[2][1],1],
      [/ssd|накопител/,upgrades[3][1],1],
      [/совместим/,upgrades[6][1]+' '+upgrades[7][1],2],
      [/linux|линукс/,systems[1][1],3],
      [/windows|виндов/,systems[0][1],3],
      [/производител|ускор|оптимиз/,'Сравните нагрузку на процессор, память и диск во время работы. Проверьте фоновые приложения и свободное место. Защиту оставьте включённой.',3],
      [/сбор|собра|игр/,'Выберите задачу и запишите модели деталей в конструкторе. Сверьте размеры, питание и совместимость с платой.',2],
      [/диагност|ремонт|ошиб/,'Укажите симптомы. Я предложу возможные причины без удалённого сканирования компьютера.',0]
    ]
    const match=topics.find(([re])=>re.test(q))
    if(match)return message(match[1],[[tools[match[2]][0],match[2]]])
    message('Могу объяснить устройство ПК, помочь с диагностикой или выбором деталей. О чём вы хотите узнать?',[['Устройство ПК','parts'],['Диагностика',0]])
  }
  form.onsubmit=e=>{e.preventDefault();respond(input.value);input.value='';input.focus()}
  get('#suggestions').onclick=e=>{if(e.target.matches('button'))respond(e.target.textContent)}
  mode.onclick=()=>view(chat.classList.contains('full')?'side':'full')
  get('#dismiss').onclick=()=>view(null)
  get('#dockChat').onclick=()=>view('side')
  ask.onclick=()=>{if(chat.hidden)view('full')}
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!chat.hidden&&!dialog.open&&!document.documentElement.classList.contains('playing'))view(null)
  })
  let start
  document.addEventListener('pointerdown',e=>{
    start=null
    if(!e.isPrimary || !chat.hidden || dialog.open || document.documentElement.classList.contains('playing'))return
    if(ask.contains(e.target)||innerWidth-e.clientX<48) start=e
  })
  document.addEventListener('touchmove',e=>{
    if(!start || e.touches.length!==1) return
    const touch=e.touches[0]
    if(start.clientX-touch.clientX>Math.abs(start.clientY-touch.clientY) && e.cancelable) e.preventDefault()
  },{passive:false})
  document.addEventListener('pointercancel',()=>{start=null})
  document.addEventListener('pointerup',e=>{
    if(!start || start.pointerId!==e.pointerId)return
    const dx=start.clientX-e.clientX,dy=Math.abs(start.clientY-e.clientY)
    start=null
    if(dx>48 && dx>dy*1.5)view('side')
  })

  message(introduction)
  document.addEventListener('nx:report',event=>{
    view('side')
    complete?.()
    message(event.detail.summary,[],true)
    message(event.detail.advice,[['Диагностика',0],['Оптимизация',3]])
  })
  assistant.hidden=false
})()
