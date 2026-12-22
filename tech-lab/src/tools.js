
// Тип устройства - оценка по признакам браузера, без запроса уникальных идентификаторов.
function deviceProfile(n=navigator){
  const ua=n.userAgent||''
  const ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&n.maxTouchPoints>1)
  const android=/Android/.test(ua)
  const tablet=ipad||(android&&!/Mobile/.test(ua)&&!n.userAgentData?.mobile)
  const phone=!tablet&&(/iPhone|iPod|Mobile/.test(ua)||n.userAgentData?.mobile)
  const os=ipad?'iPadOS':android?'Android':/iPhone|iPod/.test(ua)?'iOS':
    /Windows/.test(ua)?'Windows':/CrOS/.test(ua)?'ChromeOS':/Macintosh/.test(ua)?'macOS':
    /Linux/.test(ua)?'Linux':'ОС не определена'
  const type=tablet?'Планшет':phone?'Телефон':os==='ОС не определена'?'Устройство':'ПК'
  return {mobile:tablet||phone,windows:!phone&&!tablet&&os==='Windows',name:type+' • '+os}
}
const device=deviceProfile()
const mobileSymptoms=[
  ['Приложения тормозят','Сравните несколько приложений. Если медленно работает только сайт, проверьте соединение и повторите проверку в другой вкладке.'],
  ['Быстро падает заряд','Посмотрите расход по приложениям в разделе батареи в настройках устройства. Процент заряда не показывает износ аккумулятора.'],
  ['Мало места','Откройте хранилище в настройках устройства. Перед очисткой сделайте резервную копию важных файлов.'],
  ['Нет связи','Сравните Wi-Fi и мобильную сеть. Проверьте, открываются ли другие сайты.']
]
const tools=[
 ['Диагностика','Проверка системы','Диагностика системы','Посмотрите доступные характеристики этого устройства и проверьте симптомы.','Проверить устройство','M1 12h6l3-9 4 18 3-9h6'],
 ['Модернизация','Апгрейд компонентов','План модернизации','Укажите текущие компоненты и бюджет. Составьте список проверок до покупки.','Подобрать улучшение','M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5'],
 ['Сборка ПК','Подбор конфигурации','Конструктор ПК','Выберите сценарий использования и соберите список компонентов под свою задачу.','Собрать конфигурацию','M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5M12 12v10'],
 ['Оптимизация','Память и файлы','Оптимизация устройства','Проверьте фоновые процессы и найдите источник замедления в своей системе.','Открыть центр','M3 18a10 10 0 1 1 18 0zM12 15l5-7']
]
const symptoms=[
 ['Компьютер не включается','Возможны неполадки питания. Проверьте положение внешнего выключателя и осмотрите отключённый кабель. Не вскрывайте блок питания.'],
 ['Компьютер работает медленно','Возможны фоновые задачи или нехватка памяти. Сравните загрузку процессора, памяти и диска в системном мониторе во время замедления.'],
 ['Нет изображения','Возможен неверный вход монитора. Проверьте источник сигнала и подключение дисплея при выключенной технике.'],
 ['Система зависает','Причиной может быть приложение, драйвер или память. Запишите, когда возник сбой и какая программа была открыта. Проверьте журнал событий.'],
 ['Компьютер перегревается','Возможен недостаточный обдув. Выключите компьютер, дайте ему остыть и проверьте, свободны ли вентиляционные отверстия.'],
 ['Компьютер неожиданно выключается','Возможны проблемы питания или охлаждения. Прекратите нагрузку. При повторении обратитесь в сервис.'],
 ['Ошибки операционной системы','Возможен конфликт драйвера или обновления. Сохраните код ошибки и резервную копию важных данных перед изменениями.']
]
const upgrades=[
 ['Процессор','Сверьте сокет, чипсет, список поддерживаемых процессоров и минимальную версию BIOS на сайте производителя платы. Проверьте крепление кулера.'],
 ['Видеокарта','Выберите задачи и разрешение экрана. Сравните тесты в нужных программах, требования к видеопамяти, длину карты, толщину, питание и доступные видеовыходы.'],
 ['Оперативная память','Проверьте поколение DDR, форм-фактор, число свободных слотов, предел объёма и список проверенных комплектов платы.'],
 ['SSD','Сравните интерфейс SATA или PCIe, протокол, размеры и поддержку конкретного слота. Разъём M.2 сам по себе не гарантирует совместимость.'],
 ['Охлаждение','Сверьте сокет, высоту радиатора и зазоры над модулями памяти. Проверьте места крепления вентиляторов.'],
 ['Блок питания','Учтите рекомендации производителей процессора и видеокарты, габариты, доступные разъёмы и запас по мощности. Не смешивайте кабели разных моделей.'],
 ['Материнская плата','Проверьте формат корпуса, сокет, поддержку памяти, версию BIOS и число доступных портов.'],
 ['Корпус','Сравните размеры платы, блока питания, видеокарты и радиаторов с допустимыми размерами в спецификации корпуса.']
]
const scenarios=[
 ['Учёба и офис','Тихая сборка с SSD. Если процессор поддерживает встроенную графику, отдельная карта может не понадобиться.',[0,2,3]],
 ['Игры','Начните с разрешения и частоты монитора. Сопоставьте тесты видеокарты и процессора в выбранных играх.',[1,0,5]],
 ['Программирование','Для параллельных сборок важны процессор и память. Учтите виртуальные машины и размер проектов.',[0,2,3]],
 ['Графический дизайн','Сверьте требования редактора, размер макетов и поддержку ускорения на видеокарте.',[2,1,3]],
 ['Монтаж видео','Проверьте поддержку кодеков, объём исходников и место для временных файлов.',[1,3,0]],
 ['Искусственный интеллект','Сначала выясните объём модели и требования среды вычислений к видеопамяти и драйверам.',[1,2,5]],
 ['Серверные задачи','Оцените одновременные подключения, резервное копирование и требования к непрерывной работе.',[2,3,4]]
]
const systems=[
 ['Windows','Откройте диспетчер задач и сравните процессы по нагрузке. Закройте ненужные приложения после сохранения работы. В автозагрузке проверьте только знакомые пользовательские приложения. Обновления проверяйте через Центр обновления Windows.'],
 ['Linux','Откройте системный монитор или top. Сравните загрузку процессов и расход памяти. Команда df -h показывает заполнение разделов. Проверьте пользовательский автозапуск и обновления в штатном менеджере дистрибутива.']
]
function paragraph(el,text){return element('p',el,'',text)}
function section(el,title,text){element('h3',el,'',title);paragraph(el,text)}
function symptomPanel(body,mobile){
  const options=mobile?mobileSymptoms:symptoms
  paragraph(body,'Можно отметить несколько симптомов. Данные остаются на этом устройстве.')
  const checks=options.map(([name])=>{
    const label=element('label',body)
    const input=element('input',label);input.type='checkbox';label.append(name)
    return input
  })
  const run=button(body,'Показать рекомендации',()=>{
    const selected=options.filter((_,i)=>checks[i].checked)
    result.replaceChildren()
    paragraph(result,selected.length?'Возможные причины. Это предварительная оценка по вашим ответам.':'Выберите хотя бы один симптом.')
    selected.forEach(row=>section(result,...row))
    result.scrollIntoView({block:'nearest'})
  })
  run.className='primary'
  const result=element('div',body);result.setAttribute('aria-live','polite')
  checks.forEach(input=>input.onchange=()=>result.replaceChildren())
}
const plan={purpose:0,part:0,current:'',budget:'',estimate:'',models:[]}
function choose(parent,title,options,key,change){
  const select=element('select',element('label',parent,'',title))
  options.forEach(([name],i)=>select.add(new Option(name,i)))
  select.value=plan[key]
  select.onchange=()=>{plan[key]=+select.value;change()}
  return select
}
function fieldFor(parent,label,obj,key,numeric=false){
  const input=element('input',element('label',parent,'',label))
  if(numeric){input.type='number';input.min='0';input.step='any'}
  input.maxLength=180;input.value=obj[key]||''
  input.oninput=()=>{obj[key]=input.value.trim()}
  return input
}
const replacements=upgrades.map(()=>({name:'',price:''}))
const related=[[6,4,2],[5,7,6],[6,4],[6],[7,6],[7,1],[0,2,7],[6,1,4]]
function upgrade(){
  const body=modal('План модернизации')
  const form=element('form',body,'upgradeForm')
  const current=fieldFor(form,'01 / Текущая конфигурация ПК',plan,'current')
  current.maxLength=2000
  current.placeholder='Плата, процессор, память, видеокарта...'
  current.required=true
  paragraph(form,'Введите данные вручную или выберите «В план модернизации» в окне «Комплектующие» подключённого монитора Windows.')
  const pair=element('div',form,'upgradePair')
  choose(pair,'Основная задача',scenarios,'purpose',suggest)
  const target=choose(pair,'Что улучшить?',upgrades,'part',suggest)
  const tip=element('div',form,'upgradeTip')
  function suggest(){
    tip.replaceChildren()
    const [,reason,order]=scenarios[plan.purpose]
    paragraph(tip,reason)
    element('strong',tip,'','Сначала проверьте')
    order.forEach(i=>button(tip,upgrades[i][0],()=>{
      target.value=i;plan.part=i;suggest();result.replaceChildren()
      target.focus({preventScroll:true})
    }))
    paragraph(tip,upgrades[plan.part][1])
  }
  suggest()
  const money=element('div',form,'upgradePair')
  const budget=fieldFor(money,'02 / Бюджет',plan,'budget',true)
  budget.required=true;budget.min='0.01'
  const labor=fieldFor(money,'Работа и прочие расходы',plan,'estimate',true)
  labor.placeholder='0'
  const details=element('details',form,'upgradeList')
  element('summary',details,'','03 / Выбрать новые детали и указать цены')
  paragraph(details,'Заполните только замены. Все цены укажите в одной валюте. Пустая цена означает, что стоимость пока неизвестна.')
  const rows=replacements.map((item,i)=>{
    const row=element('div',details,'upgradePair')
    const name=fieldFor(row,upgrades[i][0],item,'name')
    name.placeholder='Новая модель'
    const price=fieldFor(row,'Цена',item,'price',true)
    price.setAttribute('aria-label','Цена - '+upgrades[i][0])
    return {name,price}
  })
  const total=element('output',form,'upgradeTotal')
  const submit=element('button',form,'primary','Составить план')
  submit.type='submit'
  const result=element('div',body,'upgradeResult')
  result.setAttribute('aria-live','polite')
  const amount=v=>Math.round(Number(v)*100)
  const format=v=>(v/100).toLocaleString('ru-RU')
  function calculate(){
    const chosen=[]
    let cost=amount(plan.estimate),missing=0
    replacements.forEach(({name,price},i)=>{
      rows[i].name.required=price!==''
      if(!name)return
      chosen.push(i)
      cost+=amount(price)
      if(!price)missing++
    })
    const diff=amount(plan.budget)-cost
    const status=diff<0?'Превышение бюджета':missing?'Доступно до учёта остальных цен':'Остаток бюджета'
    total.classList.toggle('over',diff<0&&!!plan.budget)
    total.textContent='Учтено '+format(cost)+(plan.budget?' • '+status+' '+format(Math.abs(diff)):'')+(missing?' • Без цены '+missing:'')
    return chosen
  }
  form.querySelectorAll('input[type=number]').forEach(input=>{input.step='0.01';input.max='99999999999'})
  form.addEventListener('input',()=>{result.replaceChildren();calculate()})
  form.addEventListener('invalid',e=>{if(details.contains(e.target))details.open=true},true)
  calculate()
  form.onsubmit=e=>{
    e.preventDefault()
    result.replaceChildren()
    if(!plan.current)return paragraph(result,'Опишите текущую конфигурацию.')
    const chosen=calculate()
    const checks=new Set([plan.part,...chosen])
    for(const i of [plan.part,...chosen])related[i].forEach(j=>checks.add(j))
    section(result,scenarios[plan.purpose][0]+' • '+upgrades[plan.part][0],plan.current)
    paragraph(result,total.textContent)
    for(const i of chosen)paragraph(result,upgrades[i][0]+' → '+replacements[i].name)
    section(result,'Перед покупкой','Сверьте характеристики по документации производителей. Отметки ниже ставите вы. Автоматической проверки совместимости нет.')
    for(const i of checks){
      const label=element('label',result)
      element('input',label).type='checkbox'
      label.append(upgrades[i][0]+'. '+upgrades[i][1])
    }
    if(chosen.length){
      const conflicts=chosen.filter(i=>plan.models[i]&&plan.models[i]!==replacements[i].name)
      if(conflicts.length)paragraph(result,'Будут заменены записи конструктора - '+conflicts.map(i=>plan.models[i]).join(', '))
      button(result,conflicts.length?'Заменить в конструкторе':'Перенести в сборку',()=>{
        chosen.forEach(i=>plan.models[i]=replacements[i].name)
        build()
      }).className='primary'
    }else button(result,'Добавить модели',()=>{details.open=true;rows[plan.part].name.focus()})
    result.scrollIntoView({block:'nearest'})
  }
}
function build(){
  const body=modal('Конструктор ПК')
  choose(body,'Сценарий',scenarios,'purpose',build)
  paragraph(body,scenarios[plan.purpose][1])
  paragraph(body,'Впишите выбранные модели. Список хранится до перезагрузки страницы.')
  const order=[...new Set([...scenarios[plan.purpose][2],...upgrades.keys()])]
  for(const i of order)fieldFor(body,upgrades[i][0],plan.models,i)
  button(body,'Показать сборку',()=>{
    const output=modal('Ваша сборка')
    paragraph(output,scenarios[plan.purpose][0]+' • Выбрано '+plan.models.filter(Boolean).length+' из 8')
    upgrades.forEach(([name,tip],i)=>section(output,name+' - '+(plan.models[i]||'не выбрано'),plan.models[i]?tip:''))
    paragraph(output,'Это список для проверки. Физическая и электрическая совместимость автоматически не подтверждается.')
    button(output,'Редактировать',build)
    assemblyLink(output)
  })
}
const launch=[()=>diagnose(),upgrade,build,()=>optimize()]
function graphic(parent,i){
  const art=element('span',parent,'graphic')
  art.setAttribute('aria-hidden','true')
  const node=element('span',art,'mini')
  if(i===0){
    box(node,0,0,0,48,9,48,'metal')
    box(node,0,-6,0,39,5,39,'frame')
    box(node,0,-9,0,33,33,2,'rgb','badge','rotateX(90deg)')
    for(let j=-20;j<=20;j+=4)box(node,j,4,26,1,8,6,'rgb')
  }
  if(i===1)for(let j=-1;j<=1;j++){box(node,0,j*16,0,56,8,32,'frame');box(node,0,j*16,17,52,2,2,'rgb')}
  if(i===2)fan(node,0,0,0,52)
  if(i===3)for(const a of [-1,1])for(const b of [-1,1])box(node,a*13,b*13,0,24,24,5,'rgb')
  if(i===4){box(node,0,0,0,40,55,32,'wall');fan(node,0,-11,0,23);box(node,0,13,0,35,7,28,'metal')}
  if(i===5)for(let j=-1;j<=1;j++){box(node,j*14,0,0,10,58,5,'board');box(node,j*14,0,3,2,48,1,'rgb')}
  if(i===6){box(node,0,0,0,64,44,8,'frame','board');box(node,0,28,0,30,4,16,'metal');box(node,0,0,6,9,25,3,'rgb')}
  if(i===7){box(node,0,0,0,58,45,25,'metal');fan(node,0,0,14,38)}
}
function tab(i){
  const [title,,heading,description,action]=tools[i]
  Array.from($('#tabs').children).forEach((el,k)=>el.setAttribute('aria-pressed',i===k))
  const panel=$('#panel');panel.replaceChildren();graphic(panel,i)
  const copy=element('div',panel)
  element('h2',copy,'',heading);paragraph(copy,description)
  button(copy,action,launch[i]).className='primary'
  if(i===2)assemblyLink(copy)
}
tools.forEach(([title,caption,,,action,d],i)=>{
  const el=button($('#tabs'),'',()=>tab(i))
  el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg><span>'+title+'<small>'+caption+'</small></span>'
})
tab(0)
$('#begin').onclick=()=>{tab(0);diagnose()}
$('#overview').onclick=()=>{
  const body=modal('Обзор Tech Lab')
  paragraph(body,'Поверните ПК мышью, пальцем или стрелками. Нажмите на деталь или разберите корпус. Показатели демо не описывают ваш компьютер.')
  tools.forEach(([name,,,desc],i)=>{button(body,name,()=>{tab(i);launch[i]()});paragraph(body,desc)})
}
const articles=[
 ['Как выбрать комплектующие','Начните с самой требовательной программы. Запишите её требования, разрешение экрана и нужные порты.','Сопоставьте требования с несколькими конфигурациями. Для каждой проверьте совместимость и итоговую стоимость с учётом работ.'],
 ['Модернизация без лишних затрат','Повторите медленную задачу и отметьте, какой ресурс занят сильнее всего. Высокая загрузка сама по себе не означает неисправность.','Сравните стоимость точечного обновления с заменой платформы. Включите в расчёт новую память, крепления и блок питания, если они понадобятся.'],
 ['Охлаждение компьютера','Воздух должен свободно проходить через решётки. Поставьте ноутбук на твёрдую ровную поверхность.','Сравнивайте температуры только с документацией конкретной модели. При перегреве остановите работу и дайте устройству остыть.'],
 ['Оптимизация Windows',systems[0][1],'Сравните время запуска одной программы в одинаковых условиях. Верните прежние параметры, если улучшений нет.'],
 ['Основы устройства ПК','Процессор выполняет инструкции, оперативная память хранит рабочие данные, SSD сохраняет файлы после выключения.','Материнская плата связывает узлы. Видеокарта формирует изображение, а блок питания обеспечивает компоненты энергией. Рассмотрите детали в модели.'],
 ['Совместимость компонентов',upgrades[6][1],upgrades[7][1]+' '+upgrades[5][1]],
 ['Распространённые неисправности','Различайте отсутствие питания и отсутствие изображения. Запишите, горят ли индикаторы, слышны ли вентиляторы и появляется ли логотип при запуске.','Запишите точное сообщение об ошибке и предшествующие изменения. По этим признакам выберите симптомы в диагностике.'],
 ['Правильный уход за компьютером','Следите за свободным пространством у вентиляционных отверстий. Перед внешней очисткой выключите устройство и отсоедините питание.','Следуйте инструкции производителя. Не наносите жидкость прямо на корпус. Для внутреннего обслуживания обратитесь к специалисту.']
]
articles.forEach(([name,...text],i)=>{
  const card=button($('#articles'),'',()=>{
    const body=modal(name);text.forEach(p=>paragraph(body,p))
    button(body,'Открыть инструмент',launch[[2,1,0,3,2,2,0,0][i]])
  })
  card.className='article';graphic(card,i);element('span',card,'',name)
})

// Пошаговая сборка. Модели из конфигуратора используются как подписи.
let assemblyStep=0
function assembly(){
  skipIntro()
  const steps=[
    ['Подготовьте стол',6,'Выключите ПК, отключите сетевой кабель питания и периферию. Работайте на сухом столе с защитой от статики. Держите плату за края и положите на её коробку.','Сверьте совместимость по инструкциям. Пример рассчитан на LGA, M.2 и воздушный кулер.'],
    ['Процессор',0,'Откройте рычаг и рамку сокета. Совместите треугольник на CPU с меткой сокета и проверьте вырезы. Опустите процессор без давления.','Чип лежит ровно. Закройте рамку и рычаг по инструкции платы. Не касайтесь контактов.'],
    ['Накопитель M.2',3,'Подготовьте стойку под длину SSD. Вставьте модуль ключом в разъём под углом около 30°, затем опустите свободный край и закрепите.','Плата SSD не изгибается. Если есть радиатор, снимите плёнку с термопрокладки перед его установкой.'],
    ['Оперативная память',2,'Откройте подвижные защёлки. Для двух планок в примере выбраны A2 и B2. Совместите прорези с ключами и нажмите равномерно на оба края.','Проверьте порядок слотов в руководстве. Обе планки на одной высоте, защёлки закрыты.'],
    ['Кулер процессора',4,'Установите крепление под сокет. Снимите защитную плёнку с основания. Если пасты нет, нанесите её по инструкции кулера.','Закрепите кулер равномерно и подключите вентилятор к CPU_FAN. Не включайте ПК без охлаждения.'],
    ['Подготовьте корпус',7,'Отложите собранную плату. Снимите боковые панели и положите корпус на бок. Установите стойки только напротив монтажных отверстий платы.','Уберите лишние стойки. Если заглушка портов отдельная, установите её до платы.'],
    ['Блок питания',5,'Не подключая сеть, направьте вентилятор к свободной решётке корпуса. Установите блок в нижний отсек и закрепите штатными винтами.','Не вскрывайте блок. Используйте только совместимые с этой моделью кабели. Заранее проложите кабель питания CPU.'],
    ['Плата в корпусе',6,'Держите плату за края. Совместите задние порты с окном корпуса и отверстия со стойками. Аккуратно опустите плату.','Наживите все винты, затем подтяните без перетяжки. Подключите питание CPU (EPS) и основной разъём ATX.'],
    ['Видеокарта',1,'Снимите нужные заглушки корпуса и откройте фиксатор основного PCIe x16. Совместите контакты карты со слотом и установите ровно.','Защёлка закрыта, планка прикручена. При встроенной графике отдельную карту можно пропустить.'],
    ['Подключения',-1,'Проверьте ATX и EPS. Подключите требуемое питание видеокарты, корпусные вентиляторы, USB, звук и кнопки по схеме платы.','Линии условны. Не путайте EPS с PCIe. Разъёмы вставлены до конца, провода не задевают лопасти.'],
    ['Первый запуск',-1,'Уберите инструмент и свободные винты. Закройте корпус. Подключите монитор к видеокарте, клавиатуру и только затем питание. Включите блок и нажмите кнопку корпуса.','В UEFI проверьте CPU, объём памяти, SSD и охлаждение. При запахе гари или быстром перегреве выключите ПК и отключите питание.']
  ]
  const body=modal('Сборка ПК в 3D')
  dialog.classList.add('workshop')
  dialog.addEventListener('close',()=>{
    if(!dialog.open){dialog.classList.remove('workshop');layout.remove()}
  },{once:true})
  const layout=element('div',body,'bench')
  const left=element('div',layout)
  const stage=element('div',left,'workstage')
  stage.tabIndex=0
  stage.setAttribute('aria-label','Вращение модели мышью, касанием или стрелками')
  const pivot=element('div',stage,'pivot')
  const group=()=>element('div',pivot,'unit')
  const frameGroup=group(),power=group(),tray=group(),card=group(),leads=group()
  const piece=()=>element('div',tray,'unit')
  const chip=piece(),disk=piece(),memory=piece(),cooler=piece()
  const solid=(node,x,y,z,w,h,d,face='frame')=>box(node,x,y,z,w,h,d,'metal',face)
  const port=(x,y,w,h)=>solid(tray,x,y,2,w,h,2,'connector')
  solid(tray,0,0,0,59,57,2,'board')
  solid(tray,-26,-13,5,6,28,8)
  port(-6,-10,17,17)
  solid(chip,-6,-10,4,15,15,2,'badge')
  solid(chip,-12,-16,5.3,2,2,.2,'keymark')
  solid(tray,-16,-20,1.5,3,3,.2,'keymark')
  disk.style.transformOrigin='-19em 4em 3em'
  for(let i=0;i<4;i++){
    const x=9+i*4
    port(x,-10,2.7,29)
    if(i%2){
      solid(memory,x,-10,8,2,28,10)
      solid(memory,x,-10,13.5,2,28,1,'rgb')
    }
  }
  port(-20,4,3,6)
  solid(disk,-8,4,3,22,5,1,'board')
  for(let i=0;i<4;i++)solid(disk,-16+5*i,4,4,4,4,1)
  port(-6,12,39,3)
  port(27,-9,3,17)
  port(-15,-26,8,3)
  solid(cooler,-6,-10,9,20,20,8,'metal')
  fan(cooler,-6,-10,15,19)
  for(const k of [-1,1]){
    solid(frameGroup,0,k*43,0,78,3,40)
    solid(frameGroup,k*38,0,-18,2,84,3)
    for(const y of [-37,15])solid(frameGroup,-5+k*26,y,-15,2,2,5,'rgb')
  }
  solid(frameGroup,0,0,-19,76,83,1,'board')
  for(const y of [-25,0,25])fan(frameGroup,36,y,0,23,'rotateY(90deg)')
  solid(power,-16,32,0,40,17,34,'metal')
  solid(power,-16,34,18,30,1,1,'rgb')
  solid(card,-6,1,5,62,10,29)
  solid(card,-6,1,20,58,1,1,'rgb')
  for(const [x,y,w,h] of [[26,11,1,46],[24,-12,5,1],[11,34,30,1],[24,5,1,9],[21,1,6,1]]){
    solid(leads,x,y,21,w,h,1,'rgb')
  }
  const controls=element('div',left,'benchTools')
  let angle,tilt,drag
  function rotate(a,t){
    angle=Math.max(-82,Math.min(82,a))
    tilt=Math.max(-45,Math.min(45,t))
    pivot.style.transform='rotateX('+tilt+'deg) rotateY('+angle+'deg)'
  }
  function resetView(){rotate(assemblyStep>=5?-28:-24,-12)}
  button(controls,'↶',()=>rotate(angle-20,tilt)).ariaLabel='Повернуть влево'
  button(controls,'Ракурс',resetView)
  button(controls,'↷',()=>rotate(angle+20,tilt)).ariaLabel='Повернуть вправо'
  stage.onpointerdown=e=>{
    drag=[e.clientX,e.clientY,angle,tilt]
    stage.setPointerCapture(e.pointerId)
  }
  stage.onpointermove=e=>{
    if(drag)rotate(drag[2]+(e.clientX-drag[0])*.55,drag[3]-(e.clientY-drag[1])*.4)
  }
  stage.onlostpointercapture=stage.onpointercancel=()=>{drag=null}
  stage.onkeydown=e=>{
    const change={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key]
    if(change){e.preventDefault();rotate(angle+change[0],tilt+change[1])}
  }
  const info=element('div',layout,'benchInfo')
  const count=element('small',info)
  const progress=element('progress',info)
  progress.max=steps.length
  progress.ariaLabel='Этап сборки'
  const title=element('h3',info)
  title.setAttribute('aria-live','polite')
  const model=element('div',info,'chosen')
  const how=paragraph(info,'')
  const check=paragraph(info,'')
  check.className='verifyPart'
  const install=button(info,'',()=>position(!installed))
  const actions=element('div',info,'benchTools')
  const back=button(actions,'Назад',()=>show(assemblyStep-1))
  const next=button(actions,'',()=>show((assemblyStep+1)%steps.length))
  next.className='primary'
  let current,installed
  function position(done){
    installed=done
    if(!current)return
    const offset=current===disk?'rotateY(-30deg)':place(0,0,current===power?25:21)
    current.style.transform=done?place(0,0,0):offset
    install.textContent=done?'Показать до установки':'Установить в 3D'
    install.setAttribute('aria-pressed',done)
    next.disabled=!done
  }
  function show(i){
    assemblyStep=i
    const [name,key,instruction,verify]=steps[i]
    count.textContent='ШАГ '+(i+1)+' / '+steps.length
    progress.value=i+1
    title.textContent=name
    model.textContent=plan.models[key]||''
    how.textContent=instruction
    check.textContent=verify
    back.disabled=i===0
    next.textContent=i===steps.length-1?'Начать заново':'Далее →'
    next.disabled=false
    const inCase=i>=5
    pivot.classList.toggle('wide',inCase)
    frameGroup.hidden=!inCase
    tray.hidden=i===5||i===6
    tray.style.left=inCase?'-5em':'0'
    tray.style.top=inCase?'-11em':'0'
    tray.style.translate=inCase?'0 0 -11em':'none'
    current=[null,chip,disk,memory,cooler,null,power,tray,card,leads,null][i]
    for(const [part,from] of [[chip,1],[disk,2],[memory,3],[cooler,4],[power,6],[card,8],[leads,9],[tray,0]]){
      if(part!==tray)part.hidden=i<from
      part.style.transform=place(0,0,0)
      part.classList.toggle('selected',part===current)
    }
    install.hidden=!current
    position(false)
    resetView()
    dialog.scrollTop=0
  }
  show(assemblyStep)
}
function assemblyLink(parent){
  button(parent,'Лаборатория сборки ПК',()=>location.assign('build.html')).className='simLink'
  button(parent,assemblyStep?'Продолжить сборку в 3D':'Сборка по шагам в 3D',assembly).className='assemblyLink'
}








