const ui=Object.fromEntries([...document.querySelectorAll('[id]')].map(e=>[e.id,e]))
const {cases,boards}=JSON.parse(ui.catalog.textContent)
const steps=['Выбор корпуса','Материнская плата','Процессор','Термопаста','Охлаждение','Оперативная память','Видеокарта','Накопители','Блок питания','Кабели','Завершение']
function toggleMenu(open){
 ui.nav.hidden=!open
 ui.menu.setAttribute('aria-expanded',open)
 ;(open?ui.mainLink:ui.menu).focus({preventScroll:true})
}
ui.menu.onclick=()=>toggleMenu(ui.nav.hidden)
document.addEventListener('keydown',e=>{if(!ui.nav.hidden&&e.key==='Escape')toggleMenu(false)})
function outsideMenu(e){
 if(!ui.nav.hidden&&!ui.nav.contains(e.target)&&!ui.menu.contains(e.target)){
   ui.nav.hidden=true;ui.menu.setAttribute('aria-expanded',false)
 }
}
document.addEventListener('pointerdown',outsideMenu)
document.addEventListener('focusin',outsideMenu)
const title=d=>d.brand+" "+d.name
function thumb(d){
 if(d.stage>=2)return glyph(d)
 if(d.model==='ds1113'||d.model==='dw605'){
   const face=d.topPsu?
     '<path d="M-8 -25H8V-19H-8Z M-8 15H8V26H-8Z" fill="#12131b" stroke="#686d80"/><path d="M-6 -15h3m1 0h3M-7 18h14M-7 21h14M-7 24h14" stroke="#868fa3"/><circle cx="5" cy="-15" r="1.8" fill="#78d5fc"/>':
     ['#82ecff','#aa92ff','#ff80aa'].map((color,i)=>'<g transform="translate(0 '+(i*18-18)+')"><circle r="8" fill="#171526" stroke="'+color+'" stroke-width="2"/><circle r="3" fill="'+color+'"/></g>').join('')
   const side=d.topPsu?
     '<path d="M8 17l26 4v46L8 62Z" fill="#383847" stroke="#555665"/><path d="M13 30l15 2v19l-15-2Z" fill="#161621"/><path d="M14 33l13 2m-13 2 13 2m-13 2 13 2m-13 2 13 2" stroke="#737686" stroke-dasharray="1 1"/>':
     '<path d="M7 15l29 5v43L7 56Z" fill="#302954"/><path d="M7 15l28 5L7 42Z" fill="#928ed2" opacity=".32"/><path d="M36 21v42" stroke="#76def6" stroke-width="2"/>'
   return '<svg viewBox="0 0 70 84" aria-hidden="true"><path fill="#44455e" d="M4 10 28 3 65 9 40 16Z"/><path fill="#14141e" stroke="#76748b" d="M4 10 40 16V80L4 72Z"/>'+side+'<path fill="#252436" stroke="#85849c" d="M40 16 65 9V72L40 80Z"/><g transform="translate(52 45) skewY(-17)">'+face+'</g></svg>'
 }
 const i=cases.indexOf(d),accent=['#ce80ff','#73c4ff','#d17afa','#67ebff','#deb182','#79ffed','#9094c9','#fd849b'][i]
 if(i<0)return '<svg aria-hidden="true" viewBox="0 0 68 80"><rect x="3" y="4" width="62" height="72" fill="#242534" stroke="#9698b9"/><path stroke="#fff" d="M45 7v44m4-44v44M13 56h33M13 67h13"/><path fill="#adb6cc" d="M2 6h9v42H2zM21 21h17v17H21zM43 60h11v11H43z"/><circle cx="21" cy="61" r="3" fill="silver"/></svg>'
 const w=[22,19,24,23,21,23,30,31][i],x=64-w
 const count=[3,1,2,3,2,3,0,0][i]
 return `<svg viewBox="0 0 70 84" aria-hidden="true"><g stroke="#797495" stroke-width=".8" stroke-linejoin="round"><path fill="#363449" d="M4 10 27 3 64 9 ${x} 16Z"/><path fill="#100f1f" d="M4 10 ${x} 16V80L4 72Z"/><path fill="#222234" d="M${x} 16 64 9V72L${x} 80Z"/></g><path fill="#514c6e" d="M7 14l${x-10} 5v38L7 51Z"/><path fill="#131324" d="M9 16l${x-14} 5v34L9 49Z"/><path stroke="${accent}" opacity=".65" d="M6 58l${x-7} 6M7 16v35"/><g transform="translate(${x+w/2} 43) skewY(-17)" stroke="${accent}" fill="#111220">
 ${i===4?Array.from({length:6},(_,j)=>`<path stroke-width="2" d="M${-8+j*3} -28v56"/>`).join(''):
 Array.from({length:count},(_,j)=>`<ellipse cx="0" cy="${(j-(count-1)/2)*19}" rx="7" ry="${count===2?11:8}" stroke-width="2"/>`).join('')}
 ${i===5?'<path fill="none" d="M-9 -30 9 0-9 30"/>':i===6?'<path d="M-9 -29v58M9 -29v58"/>':i===7?'<path d="M-14 20H14M-6 -29v48"/>':''}</g></svg>`
}
function glyph(d){
 const fan='<circle r="10" fill="#15142c"/>'+Array.from({length:7},(_,i)=>'<path transform="rotate('+i*51.43+')" d="M0 0 Q-4-6 0-9 L5-7Z" fill="#b79fff"/>').join('')+'<circle r="3" fill="#473b72"/>'
 const path=[
  '<rect x="11" y="6" width="42" height="42" rx="4" fill="#245664"/><rect x="16" y="11" width="32" height="32" rx="4" fill="#d7d8ea"/><path d="M12 47h6l-6-6" fill="gold"/>',
  '<path d="M4 46 46 5M39 3l12 12M11 40 37 14" stroke="#abddff" stroke-width="4"/><path d="M17 36 39 14" stroke="#8971ee" stroke-width="10"/>',
  '<rect x="11" y="7" width="36" height="41" fill="#55506e"/><g transform="translate(37 25) scale(1.7)">'+fan+'</g>',
  '<path d="M2 14H61V37H2Z" fill="#423c70"/><path d="M4 37h28m4 0h24" stroke="#fed27f" stroke-width="4"/><path d="M7 19h49" stroke="#ac9bff" stroke-dasharray="4" stroke-width="7"/>',
  '<rect x="0" y="10" width="64" height="30" rx="4" fill="#393851"/>'+Array.from({length:d.fans||1},(_,i)=>'<g transform="translate('+(64*(i+.5)/(d.fans||1))+' 25)">'+fan+'</g>').join(''),
  d.mount==='M.2'?'<path d="M0 19H61V35H0Z" fill="#495672"/><path d="M4 27H53" stroke="#141426" stroke-width="10" stroke-dasharray="14 3"/>':'<rect x="11" y="3" width="40" height="50" rx="5" fill="#333247"/><path d="M16 18h29" stroke="#aa93ff" stroke-width="6"/>',
  '<path d="M3 13H51L61 6V37L51 45H3Z" fill="#444761"/><g transform="translate(24 29) scale(1.4)">'+fan+'</g>'
 ]
 return '<svg viewBox="0 0 64 56" aria-hidden="true"><g transform="rotate(-10 32 28)" stroke="#b9b3de" stroke-width=".6">'+path[d.stage-2]+'</g></svg>'
}
const lists=[cases,boards,...hardware]
cases.forEach((c,i)=>Object.assign(c,{stage:0,id:'case'+i,layout:chassisLayout(c)}))

Object.assign(boards[0],{stage:1,id:'prime',lanes:16,dimm:2,maxGB:64,drives:['SATA']})
let config=lists.map(list=>list[0]),index=0,count=0,busy=false,scene,filters=[],active=0
const wired=new Set()
const speech=[
 '',
 'Совместите задние порты с окном в корпусе. Шесть отверстий должны попасть на стойки. Под платой не должно быть лишних стоек.',
 'Совместите золотой треугольник с меткой на сокете LGA1200. Опустите процессор без усилия, затем закройте рамку и рычаг.',
 'Наносите пасту только на чистые поверхности. Если на кулере есть заводской слой, не дублируйте его.',
 'Совместите крепления с отверстиями LGA1200. Прижим должен быть равномерным. Не забудьте подключить охлаждение.',
 'Совместите вырез с ключом DIMM. Установите обе планки в A1 и B1 и проверьте фиксаторы.',
 'Снимите две заглушки. Совместите контакты с PCIe x16 и крепёжную планку с корпусом. Зафиксируйте карту винтами.',
 'Выберите SATA-накопитель. SSD крепится за поддоном платы, HDD в нижней корзине. Понадобятся питание и кабель данных.',
 'Установите блок вентилятором к нижнему фильтру. Для модульного БП используйте только его штатные кабели.',
 'Линия показывает путь кабеля сквозь детали корпуса. Для крупного плана выберите «Макро». Подключаем при отключённом питании.',
 'Проверьте список справа. Вернём панели на место и запустим виртуальный компьютер.'
]
const verbs=['Изучить корпус','Установить плату','Установить CPU','Нанести пасту','Установить кулер','Установить память','Установить карту','Закрепить диск','Установить БП','Подключить','Завершить сборку']
const doneText=['Панели сняты. Бирюзовые кольца показывают шесть стоек для платы.','Плата закреплена. Следующий шаг - установка процессора.','Процессор зафиксирован.','Тепловой интерфейс выбран. Не наносите второй слой.','Охлаждение установлено. Проверьте зазор до памяти.','Оба слота заняты. Доступен двухканальный режим.','Видеокарта закреплена. Подключим питание на этапе кабелей.','Накопитель закреплён.','Блок установлен. Теперь проложим кабели.','Все обязательные линии подключены.','Поздравляю! Вы завершили виртуальную сборку. Сохраните конфигурацию или экспортируйте список. Это учебная проверка, без диагностики реального ПК.']
function say(text){
 ui.speech.textContent=text
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)ui.speech.animate([{opacity:.1,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:320})
}
function button(text,fn){
 const b=document.createElement('button');b.textContent=text;b.onclick=fn;return b
}
function status(){
 for(const b of [ui.prevCase,ui.nextCase]){
   b.hidden=index!==0
   b.disabled=busy||!scene||ui.cards.children.length<2
 }
 ui.count.textContent='Прогресс '+count+' / 11 · '+Math.round(100*count/11)+'%'
 document.querySelector('progress').value=count
 ui.next.textContent=busy?'Идёт показ...':count>index?index===10?'Повторить сборку':'Далее - '+steps[index+1]:index===3&&config[3].id==='factory'?'Оставить заводской слой':verbs[index]
 ui.next.disabled=busy||!scene||index===9&&count===9&&wired.has(harness(config)[active].id)
 ui.back.hidden=index===0;ui.back.disabled=busy
 ui.sequence.replaceChildren()
 steps.forEach((s,i)=>{
   const b=button(s,()=>go(i))
   b.disabled=busy||i>count||!scene
   b.className='step'+(i<count?' done':'')+(i===index?' active':'')
   const mark=document.createElement('i');mark.textContent=i<count?'✓':String(i+1).padStart(2,'0');b.prepend(mark)
   ui.sequence.append(b)
 })
 revealStep()
 ui.actions.hidden=count!==11||index!==10
 ui.resume.hidden=index!==0||count!==0||busy||!saved()
}
function revealStep(){
 const row=ui.sequence.children[index]
 if(!row)return
 if(innerWidth<=1000)ui.steps.scrollLeft=row.offsetLeft-ui.sequence.children[0].offsetLeft
 else ui.steps.scrollTop=Math.max(0,row.offsetTop-ui.steps.offsetTop-ui.steps.clientHeight+70)
}
new ResizeObserver(revealStep).observe(ui.steps)
function report(text,warning=false){
 ui.report.className=warning?'warning':''
 ui.report.textContent=text
}
function showAssembly(){
 if(innerWidth<=1000)ui.workspace.scrollTop=0
}
ui.bar.addEventListener('focusin',event=>{
 if(ui.bar.scrollWidth<=ui.bar.clientWidth)return
 const frame=ui.bar.getBoundingClientRect(),button=event.target.getBoundingClientRect()
 if(button.left<frame.left+4)ui.bar.scrollLeft+=button.left-frame.left-4
 else if(button.right>frame.right-4)ui.bar.scrollLeft+=button.right-frame.right+4
})
function choose(d){
 if(busy||!scene)return
 const err=checkPart(d,config)
 if(err){say(err);report(err,true);return}
 if(config[index]!==d){
   if(count>index&&!confirm('Заменить деталь и повторить установку с этого этапа?'))return
   count=index;wired.clear();config[index]=d
   if(index===0&&checkPart(config[4],config))config[4]=lists[4].find(cooler=>!checkPart(cooler,config))
   if(index===3&&d.id==='factory'&&!config[4].paste)config[4]=hardware[2][0]
   if(index===6&&checkPart(config[8],config))config[8]=hardware[6][0]
   go(index,false)
   const chosen=ui.cards.querySelector('.chosen')
   if(chosen){
     ui.cards.scrollTop=Math.max(0,chosen.offsetTop-4)
     chosen.firstChild.focus({preventScroll:true})
   }
   if(index===0&&innerWidth<=1000){
     showAssembly()
     ui.stage.focus({preventScroll:true})
   }
 }
}
function visibleParts(){
 return lists[index].filter(d=>title(d).toLowerCase().includes(ui.query.value.trim().toLowerCase())&&
   filters.every(([sel,test])=>!sel.value||test(d,sel.value)))
}
function cycleCase(delta,button){
 if(index||busy)return
 const choices=visibleParts()
 const i=choices.indexOf(config[0])
 if(choices.length)choose(choices[i<0?0:(i+delta+choices.length)%choices.length])
 button.focus({preventScroll:true})
}
ui.prevCase.onclick=()=>cycleCase(-1,ui.prevCase)
ui.nextCase.onclick=()=>cycleCase(1,ui.nextCase)
function cards(){
 const list=visibleParts()
 ui.cards.replaceChildren()
 if(index===0)ui.prevCase.disabled=ui.nextCase.disabled=busy||list.length<2
 for(const d of list){
   const item=document.createElement('article'),chosen=config[index]===d,err=checkPart(d,config)
   item.className='item'+(chosen?' chosen':'')
   const desc=[d.type,d.socket||d.formats?.join(', ')||d.watts&&index===8&&d.watts+' Вт'].filter(Boolean).join(' · ')
   item.innerHTML=`<button aria-expanded="${chosen}">${thumb(d)}<div><strong>${title(d)}</strong><span>${desc}</span><em class="${err?'warn':''}">${err?'ⓘ '+err:chosen?'✓ Выбрано':'Выбрать'}</em></div></button><div class="spec" ${chosen?'':'hidden'}>${[...facts(d,config),d.size&&'≈ '+d.size+' мм'].filter(Boolean).join('<br>')}<br><a rel="noopener noreferrer" target="_blank" href="${d.source}">Характеристики ↗</a>${d.guide?' · <a rel="noopener noreferrer" target="_blank" href="'+d.guide+'">Справка ↗</a>':''}</div>`
   const btn=item.firstChild
   btn.onclick=()=>{
     if(busy)return
     if(err||chosen){
       item.lastChild.hidden=!item.lastChild.hidden;btn.setAttribute('aria-expanded',!item.lastChild.hidden)
       if(err)say(err)
     }else choose(d)
   }
   ui.cards.append(item)
 }
 if(!ui.cards.children.length)ui.cards.textContent='Совпадений нет. Измените поиск или фильтры.'
}
function catalog(){
 const list=lists[index]
 ui.query.value='';filters=[];ui.filters.replaceChildren()
 function filter(label,options,fn){
   const sel=document.createElement('select');sel.setAttribute('aria-label',label)
   sel.add(new Option(label,''))
   for(const v of new Set(options))sel.add(new Option(v,v))
   sel.onchange=cards;filters.push([sel,fn]);ui.filters.append(sel)
 }
 const prop=(key,label,values)=>filter(label,values||list.map(d=>d[key]),(d,v)=>d[key]===v)
 prop('brand','Производитель')
 if(index===1){
   prop('socket','Сокет');prop('chipset','Чипсет');prop('type','Форм-фактор');prop('ram','Память',['DDR4','DDR5'])
 }else if(index===0){
   filter('Компоновка',['Одна камера','Две камеры'],(d,v)=>!!d.dual===(v==='Две камеры'))
   filter('Формат платы',list.flatMap(c=>c.formats),(d,v)=>d.formats.includes(v))
   filter('Фасад',['Сетка','Дерево','Стекло','Глянцевый'],(d,v)=>(d.frontType||(d.dual?'Стекло':d.model==='north'?'Дерево':'Сетка'))===v)
 }else prop('type','Тип')
 if(index)filter('Все модели',['Совместимые'],d=>!checkPart(d,config))
 else filter('Вентиляторы',['С подсветкой','Без подсветки'],(d,v)=>d.layout.fans.some(f=>f.lit)===(v==='С подсветкой'))
 ui.filters.append(button('Сбросить',catalog))
 cards();ui.cards.scrollTop=0
}

function connections(){
 const lines=harness(config)
 ui.cards.replaceChildren()
 lines.forEach((l,i)=>{
   const b=button((wired.has(l.id)?'✓ ':'')+l.name,()=>{
     if(busy)return
     active=i;go(9,false)
     showAssembly()
     ui.stage.focus({preventScroll:true})
   })
   b.className='line';b.setAttribute('aria-pressed',i===active);ui.cards.append(b)
 })
 for(const name of ['USB-C','RGB 12 В','ARGB 5 В']){
   const blocked=button(name+' · нет колодки',null)
   blocked.disabled=true;blocked.className='line';ui.cards.append(blocked)
 }
 for(const text of caseWiring(config).extras){
   const p=document.createElement('p');p.className='spec';p.textContent=text;ui.cards.append(p)
 }
 const help=document.createElement('p')
 help.className='spec'
 help.textContent='У платы нет колодок USB-C, RGB 12 В и ARGB 5 В. Не подключайте эти кабели к другим портам.'
 if(config[4].id==='h60')help.textContent+=' Для подсветки H60x нужен совместимый контроллер.'
 ui.cards.append(help)
 const line=lines[active]
 ui.name.textContent=line.name
 ui.wireCaption.textContent=wireCaption(line,config)
 report(wired.size+' / '+lines.length+' · '+line.target)
 ui.cards.scrollTop=ui.cards.children[active].offsetTop-ui.cards.offsetTop-50
}
function summary(){
 return [...config.map((d,i)=>steps[i]+' - '+title(d)+' · '+facts(d,config).join(' / ')),
 ...caseWiring(config).extras.map(t=>'В сборке - '+t),
 'Кабели - '+harness(config).filter(l=>wired.has(l.id)).map(l=>l.name).join(', '),
 'USB-C и прямой RGB/ARGB недоступны. Виртуальная проверка, без аппаратной диагностики.']
}
function go(n,reset=true){
 if(busy||n>count||n<0||n>10)return
 index=n
 const d=config[n],done=count>n
 if(reset){
   ui.filters.hidden=true;ui.toggle.setAttribute('aria-expanded',false)
   active=Math.max(0,harness(config).findIndex(l=>!wired.has(l.id)))
 }
 ui.amount.hidden=n!==3||d.id==='factory'
 if(!ui.amount.hidden){
   const area=d.id==='tg'?'--w:86%;--h:84%;--r:4px':'--w:22%;--h:28%'
   ui.amount.innerHTML='<span><i style="--w:7%;--h:10%"></i>Мало</span><span><i style="'+area+'"></i>Ориентир</span><span><i style="--w:108%;--h:109%;--r:12px"></i>Избыток</span>'
 }
 ui.search.hidden=n>=9;ui.catalogTitle.textContent=n===10?'Ваша конфигурация':steps[n]
 ui.wireCaption.hidden=n!==9
 ui.number.textContent=n===0?'КОРПУС '+String(cases.indexOf(d)+1).padStart(2,'0')+' / '+String(cases.length).padStart(2,'0'):String(n+1).padStart(2,'0')+' / '+steps[n].toUpperCase()
 ui.name.textContent=d?title(d):'NEXORA · Tech Lab'
 ui.dimensions.textContent=d?.size?'≈ '+d.size+' мм':'Корпус · '+config[0].size+' мм'
 if(n<9){
   if(reset)catalog();else cards()
   const checks=['Подходит для '+config[1].type+' · '+(config[0].dual?'две камеры':'одна камера'),'Подходит по формату · H470','LGA1200 · BIOS от 0401','Только один слой пасты',
     d.paste&&config[3].id!=='factory'?'Учебный режим замены: заводской слой снят до нанесения новой пасты.':d.mount,
     'Два канала · до '+config[2].rate+' МТ/с',(config[0].vertical?'Райзер':'Слот')+' PCIe x16 · до '+config[0].gpuMax+' мм','Плата поддерживает только SATA','БП от '+config[6].watts+' Вт по рекомендации для GPU']
   report('✓ '+checks[n]+(n===6&&config[0].estimatedLimits?' в учебной модели':''))
 }else if(n===9)connections()
 else{
   ui.cards.replaceChildren()
   summary().forEach(t=>{const p=document.createElement('p');p.className='spec';p.textContent=t;ui.cards.append(p)})
   ui.cards.scrollTop=0
   report(config.some(d=>checkPart(d,config))?'Проверьте компоненты':'✓ Основные разъёмы и габариты проверены в модели')
 }
 const box=config[0]
 ui.glass.textContent=box.topPsu?'Крышка':'Стекло'
 const tip=n===0?box.feature:
   n===6&&box.vertical?'Установите видеокарту вертикально в разъём райзера. Его шлейф соединяет карту со слотом PCIe x16 на плате.':
   n===7&&box.layout.driveBay?'Установите накопитель в нижнюю корзину разъёмами к кабельной стороне. Понадобятся SATA Data и SATA Power.':
   n===7&&box.dual?'Накопитель ставится в лоток за поддоном, над блоком питания. Подключите питание и кабель SATA.':
   n===8&&box.topPsu?'Установите блок питания над платой вентилятором вниз. Совместите сетевую розетку с верхним проёмом задней стенки.':
   n===8&&box.dual?'Блок питания ставится во вторую камеру. Вентилятор обращён к боковой решётке.':
   n===4&&d.id==='h60'&&box.layout.fans.some(f=>f.place==='rear')?'Снимите задний вентилятор. На его место встанет радиатор H60x с вентилятором. '+speech[n]:null
 say(done?doneMessage(n):tip?tip:n===3?config[3].tip+' '+speech[n]:n===4&&d.paste&&config[3].id!=='factory'?ui.report.textContent+' '+speech[n]:speech[n])
 scene?.configure(index,config,done,wired,n===9?active:-1)
 status()
 if(reset||n===9)ui.bar.scrollLeft=0
 if(reset)showAssembly()
}
function doneMessage(n){
 if(n===0&&ui.stage.classList.contains('flat'))return 'Корпус выбран. Следующий этап - установка материнской платы.'
 return doneText[n]
}
function complete(){
 busy=false;count=Math.max(count,index+1);status();say(doneMessage(index))
}
ui.replayWire.onclick=()=>{
 if(busy||index!==9||!wired.has(harness(config)[active].id))return
 busy=true;status();showAssembly()
 scene.run('lead',()=>{busy=false;go(9,false)})
}
ui.next.onclick=()=>{
 if(!scene||busy)return
 showAssembly()
 if(count>index){
   if(index===10){count=0;config=lists.map(l=>l[0]);wired.clear();go(0)}
   else go(index+1)
   return
 }
 if(index===9){
   const lines=harness(config)
   busy=true;status()
   scene.run('lead',()=>{
     busy=false;wired.add(lines[active].id)
     if(wired.size===lines.length)count=10
     else active=lines.findIndex(l=>!wired.has(l.id))
     go(9,false)
   });return
 }
 const reason=config.slice(0,index+1).map(d=>checkPart(d,config)).find(Boolean)
 if(reason){say(reason);return}
 busy=true;status()
 say(['Повернём корпус и снимем панели, чтобы открыть доступ к стойкам платы.','Совмещаем шесть отверстий и фиксируем плату винтами.','Опускаем процессор по меткам и закрываем фиксатор.',config[3].tip,'Совмещаем крепления кулера.','Устанавливаем планки по очереди.',config[0].vertical?'Опускаем карту в райзер и закрепляем на задней стенке.':'Закрепляем карту в слоте и на задней стенке.','Фиксируем накопитель в лотке.',config[0].topPsu?'Поднимаем блок питания на верхние направляющие.':config[0].dual?'Монтируем блок питания во второй камере.':'Заводим блок за кожух со стороны кабелей.','','Закрываем панели и запускаем демонстрацию.'][index])
 scene.run(index===0?'case':index===1?'board':index===10?'finish':'mount',complete)
}
const storageKey='nexora.build.v1'
function saved(){try{return localStorage.getItem(storageKey)}catch{return null}}
ui.save.onclick=()=>{
 try{localStorage.setItem(storageKey,JSON.stringify(config.map(d=>d.id)));say('Сборка сохранена в этом браузере. При следующем запуске выберите «Продолжить».')}
 catch{say('Нет доступа к локальному хранилищу. Используйте экспорт.')}
}
ui.resume.onclick=()=>{
 try{
   const ids=JSON.parse(saved()),next=lists.map((l,i)=>l.find(d=>d.id===ids[i]))
   if(next.some(d=>!d||checkPart(d,next)))throw Error()
   config=next;wired.clear();harness(config).forEach(l=>wired.add(l.id));count=11;go(10)
 }catch{say('Не удалось прочитать конфигурацию. Проверьте версии моделей.')}
}
ui.export.onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+summary().join('\n')],{type:'text/plain;charset=utf-8'}))
 a.download='NEXORA-PC.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
ui.back.onclick=()=>go(index-1)
ui.face.onclick=()=>ui.face.setAttribute('aria-expanded',!ui.guide.classList.toggle('folded'))
ui.query.oninput=cards
ui.toggle.onclick=()=>{ui.filters.hidden=!ui.filters.hidden;ui.toggle.setAttribute('aria-expanded',!ui.filters.hidden)}
ui.full.hidden=!document.fullscreenEnabled
ui.full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function flatView(){
 ui.bar.hidden=true
 ui.pause.disabled=ui.quality.disabled=true
 ui.stage.classList.add('flat')
 for(const event of ['pointerdown','pointermove','pointerup','pointercancel','contextmenu','keydown','wheel'])ui.stage['on'+event]=null
 ui.stage.removeAttribute('tabindex')
 ui.stage.setAttribute('aria-label','Упрощённый просмотр без WebGL')
 return {
   configure(n,parts,settled,connections,active){
     const part=parts[n]||parts[0]
     const text=n===9?harness(parts)[active].target:n===10?title(parts[0]):facts(part,parts).join(' · ')
     const info=document.createElement('p')
     info.textContent=text
     ui.stage.innerHTML=thumb(part)+'<small>Упрощённый просмотр без WebGL</small>'
     ui.stage.append(info)
   },
   run(type,done){done()}
 }
}
try{
 scene=studio(THREE,ui,cases[0],()=>{
   scene=flatView()
   scene.configure(index,config,count>index,wired,active)
 })
}catch(error){
 console.warn('Не удалось запустить 3D',error)
 scene=flatView()
}
go(0)
function labels(n,d,tower,box){
 if(n===7&&box.layout.driveBay){
   const [x,y,z]=driveMount(box,d)
   return [['Корзина',x+53,y,z],[d.hdd?'HDD':'SSD',x,y,z-130]]
 }
 if(n===8&&box.topPsu)return [['Верхний отсек',-93,218,33],['Блок питания',-150,225,165]]
 if(n===6&&box.vertical)return [['8-pin','power'],['Райзер PCIe',-128,-128,42]]
 if(n===7&&box.dual)return [['Лоток',-155,142,-106],[d.hdd?'HDD':'SSD',-146,99,-255]]
 if(n===8&&box.dual)return [['Кабели БП',-78,-94,-306],['Вентилятор',-150,-115,-361]]
 const notes=[
   tower.notes,
   [['DDR4',134,87,216],['LGA1200',77,88,214]],
   [['Крышка процессора',-112,87,-16],['Метка сокета',-141,65,-57]],
   [['Термопаста',-119,88,-51],['Теплораспределитель',-129,77,-61]],
   d?.id==='h60'?[['Помпа',-120,88,-3],['Радиатор',-205,111,39]]:[['Вентилятор',-87,100,60],['Основание',-121,88,-8]],
   [['Ключ DIMM','key'],['DIMM B1','bank']],
   [['8-pin','power'],['Слот PCIe x16',-134,18,-56]],
   d?.hdd?[['Корзина',50,-151,-61],['HDD',55,-175,-134]]:[['Лоток SSD',-75,-46,-87],['Разъёмы SATA',-85,-94,-225]],
   [['Кабели БП',-79,-155,-189],['Вентилятор',-151,-210,-187]]
 ][n]
 if(!notes||d?.id==='stock'||d?.id==='factory')return []
 return notes
}
