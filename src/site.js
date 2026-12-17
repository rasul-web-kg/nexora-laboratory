const menu=document.querySelector('#menu'),nav=document.querySelector('nav')
function toggle(open){
  nav.inert=!open
  nav.hidden=!open
  menu.setAttribute('aria-expanded',open)
  if(open)nav.firstElementChild.focus()
  else menu.focus({preventScroll:true})
}
menu.onclick=()=>toggle(nav.hidden)
nav.onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden)toggle(false)})
document.addEventListener('pointerdown',e=>{
  if(!nav.hidden&&!nav.contains(e.target)&&!menu.contains(e.target))toggle(false)
})
nav.addEventListener('focusout',e=>{
  if(e.relatedTarget&&!nav.contains(e.relatedTarget)&&e.relatedTarget!==menu){
    nav.hidden=true;menu.setAttribute('aria-expanded',false)
  }
})
const labs=[
 ['Tech Lab','Компьютерная техника','Диагностика компьютеров и подбор компонентов. Сначала выясняем, что ограничивает скорость работы, затем сравниваем варианты модернизации.'],
 ['OS Lab','Операционные системы','Установка и настройка ОС, подбор драйверов и проверка совместимости оборудования. Отдельная тема - восстановление системы после сбоя.'],
 ['Web Lab','Сайты и сервисы','Проектирование сайтов от карты страниц до работающего интерфейса. Проверяем навигацию с клавиатуры, читаемость и скорость загрузки.'],
 ['App Lab','Мобильные приложения','Прототипы на Flutter для Android. Изучаем, как сохранить данные при потере связи и адаптировать экран к управлению одной рукой.'],
 ['MANAS AI','Искусственный интеллект','Локальные языковые модели и инструменты для работы с текстом. Исследуем, как проверять ответы модели на одном наборе вопросов.'],
 ['Music Lab','Музыка и видео','Работа со звуком и клипами. Проектируем плеер с очередью треков, субтитрами и управлением с клавиатуры.'],
 ['Design Lab','Графика и презентации','Визуальный язык проектов. Подбираем шрифты, цвет и композицию, проверяем их на экранах и в презентациях.'],
 ['Design Playground','Эксперименты','Площадка для отдельных опытов с геометрией, освещением и движением. Здесь можно сравнивать визуальные решения до внедрения на основной сайт.']
]
const dialog=document.querySelector('dialog')
let selected=0
function show(i){
  if(i===0){
    location.assign(new URL(location.protocol==='file:'?'./tech-lab/index.html':'./tech-lab/',location.href))
    return
  }
  selected=i
  const [name,topic,text]=labs[i]
  dialog.querySelector('small').textContent='0'+(i+1)+' / '+topic
  dialog.querySelector('h2').textContent=name
  dialog.querySelector('p').textContent=text
  if(!dialog.open)dialog.showModal()
}
dialog.querySelector('button').onclick=()=>dialog.close()
document.querySelector('#next').onclick=()=>show(selected===labs.length-1?1:selected+1)
const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){ entry.target.classList.toggle("onscreen",entry.isIntersecting); if(!entry.isIntersecting) continue
    entry.target.classList.remove('wait')

  }
})
labs.forEach(([name,topic],i)=>{
  const button=document.createElement('button')
  button.className='card wait'
  button.onfocus=()=>button.classList.remove('wait')
  button.innerHTML = labArtwork(i)
  const number = document.createElement('small')
  number.textContent = '0' + (i+1)
  button.prepend(number)
  const title = document.createElement('strong')
  title.textContent = name
  const subtitle = document.createElement('span')
  subtitle.textContent = topic
  button.append(title, subtitle)
  button.onpointermove = event => {
    if (event.pointerType !== 'mouse') return
    const box = button.getBoundingClientRect()
    button.style.setProperty('--ry', ((event.clientX-box.left)/box.width-.5)*9+'deg')
    button.style.setProperty('--rx', (.5-(event.clientY-box.top)/box.height)*9+'deg')
  }
  button.onclick=()=>show(i)
  document.querySelector('#grid').append(button)
  reveal.observe(button)
})

;(() => {
  const assistant = document.querySelector('#assistant')
  const get = selector => assistant.querySelector(selector)
  const chat = get('#chat'), ask = get('#ask'), mode = get('#mode')
  const messages = get('#messages'), form = get('form'), input = get('input')
  const sections = [...document.querySelectorAll('#about p')]
  const aliases = [
    /tech|техник|компьют|ноутбук|желез|ремонт|диагност|модерниз|процессор|видеокарт|сборк/,
    /\bos\b|операцион|драйвер|виндов|windows|linux|линукс|систем[уы]|^ос$/,
    /web|веб|сайтодел|лендинг|интернет.магазин|сайт.*(созда|разработ)|(?:созда|разраб|сдела|заказ|нужен).*сайт/,
    /\bapp\b|прилож|мобильн|flutter|android|андроид/,
    /manas|манас|нейросет|искусствен|модел|^ии$/,
    /music|музык|звук|трек|песн|аудио|клип/,
    /design|дизайн|график|презентац|шрифт|логотип/,
    /playground|плейграунд|эксперимент|опыт|песочниц/
  ]
  const destinations = labs.map(([name],i)=>[name,i])
  // Вес термина зависит от частоты в описании и числа разделов, где он встречается.
  const hints=[
    'ремонт ноутбук компьютер железо диагностика видеокарта процессор',
    'драйверы виндовс windows linux установка восстановление',
    'лендинг веб сайт интернет магазин разработка браузер',
    'приложение андроид смартфон flutter мобильная разработка',
    'нейросеть нейросети чатбот интеллект',
    'музыка песни треки аудио звук видео',
    'дизайн презентации логотип графика фирменный стиль',
    'эксперименты песочница опыты геометрия освещение'
  ]
  function words(text){
    return text.toLowerCase().replaceAll('ё','е').match(/[а-яa-z]{4,}/g)||[]
  }
  const dictionary=new Set()
  const stem=word=>word.slice(0,6)
  const index=labs.map((row,i)=>{
    const counts=new Map()
    for(const word of words(row.join(' ')+' '+hints[i])){
      dictionary.add(word)
      const term=stem(word)
      counts.set(term,(counts.get(term)||0)+1)
    }
    return counts
  })
  function oneTypo(a,b){
    if(Math.abs(a.length-b.length)>1)return false
    if(a.length>b.length)return oneTypo(b,a)
    let i=0
    while(i<a.length && a[i]===b[i])i++
    if(a.length!==b.length)return a.slice(i)===b.slice(i+1)
    return a.slice(i+1)===b.slice(i+1) ||
      (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2))
  }
  function baseForm(word){
    return word.length>=7 ? word.replace(/(иями|иям|иях|ией|ии|ию|ия|ами|ах|ов|ы|а|у)$/,'') : word
  }
  function lookup(word){
    const key=stem(word)
    if(word.length<5 || index.some(doc=>doc.has(key)))return key
    const options=new Set()
    const base=baseForm(word)
    for(const candidate of dictionary){
      if(oneTypo(word,candidate) || (base.length>=5 && oneTypo(base,baseForm(candidate))))options.add(stem(candidate))
    }
    return options.size===1?[...options][0]:key
  }
  function findLabs(q) {
    const named=destinations.filter(([,i])=>aliases[i].test(q) && !(i===6 && aliases[7].test(q)))
    if(named.length)return named
    if(/направлен|раздел|каталог|о лаборатории|о сайте|ядро|контакт|портфолио|анимац|главн/.test(q))return []
    const scores=index.map(()=>0)
    for(const term of new Set(words(q).map(lookup))){
      const count=index.filter(doc=>doc.has(term)).length
      if(!count || count>3)continue
      const weight=Math.log((index.length+1)/(count+1))
      index.forEach((doc,i)=>{
        scores[i]+=Math.log1p(doc.get(term)||0)*weight
      })
    }
    const best=Math.max(...scores)
    return destinations.filter(([,i])=>best>.7 && scores[i]>=best*.8)
  }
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
    },700)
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
    const card = typeof target==='number'
    const el = card ? document.querySelectorAll('#grid .card')[target] : document.querySelector(target)
    el.scrollIntoView({block:'center'})
    el.focus({preventScroll:true})
    if(card) show(target)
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
    answer(q,findLabs(q))
  }
  const introduction='Здравствуйте! Я Нексора AI, виртуальная помощница NEXORA Laboratory. Помогу вам выбрать направление и найти нужный раздел.'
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
  function answer(q,matches) {
    const reply=profileReply(q)
    if(reply) return message(reply)
    if(matches.length===1) {
      const [name,i]=matches[0]
      message(name+'. '+labs[i][2],matches)
    } else if(matches.length) message('Какое направление открыть?',matches)
    else if(/направлен|раздел|каталог|список|лабы|куда|что есть/.test(q))
      message('Выберите одно из восьми направлений.',[['Весь каталог','#labs'],...destinations])
    else if(/куб|ядр|3d|главн|начал|наверх/.test(q)) message(sections[1].textContent,[['К ядру','#home']])
    else if(/контакт|связ|телефон|команд|портфолио|цен|стоим|демо|новост/.test(q)) message(sections[2].textContent,[['О лаборатории','#about']])
    else if(/анимац|заставк|вступлен|genesis/.test(q)) message('Внизу страницы есть кнопка «Повторить вступление». Она доступна, если в системе разрешена анимация.',[['Вниз','footer']])
    else if(/лаборатор|nexora|нексор|о сайте|занимает/.test(q)) message(sections[0].textContent,[['О лаборатории','#about']])
    else message('Я Нексора AI, помощница по этому сайту. Могу подсказать, где найти нужное направление. Например, напишите «Хочу создать приложение».',[['Направления','#labs']])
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
  assistant.hidden=false
})()


