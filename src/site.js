const menu=document.querySelector('#menu'),nav=document.querySelector('nav')
function toggle(open){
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
  selected=i
  const [name,topic,text]=labs[i]
  dialog.querySelector('small').textContent='0'+(i+1)+' / '+topic
  dialog.querySelector('h2').textContent=name
  dialog.querySelector('p').textContent=text
  if(!dialog.open)dialog.showModal()
}
dialog.querySelector('button').onclick=()=>dialog.close()
document.querySelector('#next').onclick=()=>show((selected+1)%labs.length)
const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    entry.target.classList.remove('wait')
    reveal.unobserve(entry.target)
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
