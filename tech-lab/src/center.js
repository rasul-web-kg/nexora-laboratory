// Web adapter. Manual profiles affect guidance only.
const deviceWeb={
  async battery(){try{return await navigator.getBattery()}catch{return null}},
  async storage(){try{return await navigator.storage.estimate()}catch{return null}},
  sample(){
    return [navigator.hardwareConcurrency||null,navigator.deviceMemory||null,
      typeof WebGL2RenderingContext==='function'?'WebGL 2 API':null,null,null,
      navigator.onLine?'Есть сеть':'Офлайн',screen.width+' × '+screen.height,null]
  }
}
const dcNames=['Процессор','Оперативная память','Графика','Хранилище','Аккумулятор','Интернет','Экран','Браузер']
const dcOS=[['Windows','Linux','macOS','ChromeOS'],['Android','Xiaomi HyperOS','Xiaomi MIUI','Samsung One UI','iOS'],['Android','Xiaomi HyperOS','Xiaomi MIUI','Samsung One UI','iPadOS']]
const dcAuto=device.name.startsWith('Планшет')?2:device.mobile?1:0
const dcProfiles=dcOS.map((list,i)=>({os:i===dcAuto?device.name.split(' • ')[1]:list[0],brand:'',model:''}))
let dcType=dcAuto
const dcBytes=n=>{
  if(!n)return '0 Б'
  const k=Math.min(4,Math.floor(Math.log(n)/Math.log(1024)))
  return +(n/1024**k).toFixed(2)+' '+['Б','КиБ','МиБ','ГиБ','ТиБ'][k]
}
function diagnose(){openCenter(-1)}
function optimize(){openCenter(8)}
function openCenter(initial){
  skipIntro()
  const body=modal('NEXORA Device Center')
  dialog.classList.add('dc')
  const btn=(p,t,f,c='')=>{const b=button(p,t,f);b.className=c;return b}
  const row=p=>element('div',p,'dcRow')
  const tabs=row(body)
  const shell=element('div',body,'dcShell')
  const profile=element('div',shell,'dcProfile')
  const pane=element('div',shell,'dcPane')
  const values=deviceWeb.sample()
  const samples=[]
  const results={}
  let quota,battery,view=initial,version=0,raf,previous,frames=0
  const alive=()=>dialog.open&&shell.isConnected
  const selected=()=>dcProfiles[dcType]
  const android=()=>dcType&&!/^i(Pad)?OS/.test(selected().os)
  const nav=['Диагностика','Оптимизация','Файлы','RAM'].map((label,i)=>btn(tabs,label,()=>show([-1,8,3,1][i])))
  nav.push(btn(tabs,'Симптомы',()=>show(9)))
  function drawProfile(){
    profile.replaceChildren()
    const types=row(profile)
    ;['ПК','Смартфон','Планшет'].forEach((name,i)=>{
      const b=btn(types,name,()=>{dcType=i;drawProfile();show(view)})
      b.setAttribute('aria-pressed',i===dcType)
    })
    const stage=element('div',profile,'dcStage')
    stage.setAttribute('aria-hidden','true')
    const orbit=element('div',stage,'dcOrbit')
    element('i',orbit)
    const pivot=element('div',stage,'dcModel')
    if(document.body.classList.contains('dcLite')){
      element('span',stage,'dcQuiet','Экономный режим • 3D отключено')
    }else if(!dcType){
      for(const u of units){
        const clone=u.cloneNode(true)
        clone.style.transform='none';clone.classList.remove('selected')
        pivot.append(clone)
      }
    }else{
      pivot.classList.add(dcType===2?'tablet':'phone')
      const w=dcType===2?65:42
      box(pivot,0,0,0,w,84,5,'frame','dcGlass')
      const glass=pivot.querySelector('.dcGlass')
      element('span',glass,'dcLens')
      element('span',glass,'dcMark','N')
      for(let i=0;i<3;i++)element('i',glass).style.width=(60-i*12)+'%'
      box(pivot,w/2,-11,0,1,16,2,'rgb')
    }
    stage.onpointermove=e=>{
      if(reduce.matches||document.body.classList.contains('paused'))return
      const r=stage.getBoundingClientRect()
      pivot.style.transform='rotateX('+((e.clientY-r.top)/r.height*22-13)+'deg) rotateY('+((e.clientX-r.left)/r.width*80-40)+'deg)'
    }
    stage.onpointerleave=()=>pivot.style.transform=''
    const p=selected()
    const name=element('strong',profile)
    const title=()=>name.textContent=[p.brand,p.model].filter(Boolean).join(' ')||p.os
    title()
    const settings=element('details',profile)
    element('summary',settings,'','Изменить профиль')
    const os=element('select',element('label',settings,'','Система'))
    for(const s of new Set([...dcOS[dcType],p.os]))os.add(new Option(s,s,false,p.os===s))
    const brand=fieldFor(settings,'Производитель',p,'brand')
    const model=fieldFor(settings,'Модель',p,'model')
    for(const input of [brand,model])input.addEventListener('input',()=>{title();show(view)})
    os.onchange=()=>{p.os=os.value;title();show(view)}
    paragraph(profile,'Измерения • '+device.name+' (оценка). Профиль меняет только подсказки.')
    if(device.windows)btn(profile,'Монитор Windows',()=>{
      dialog.close();$('#monitor').scrollIntoView({block:'center'});$('#source').focus({preventScroll:true})
    })
  }
  function summary(i){
    const v=values[i]
    return v==null?(i===7?'Замер...':'Нет данных'):v+[' потоков',' ГиБ (оценка)','',' сайта','%','','',' FPS'][i]
  }
  function paint(){
    pane.querySelectorAll('[data-meter]').forEach(el=>{
      const i=+el.dataset.meter
      el.textContent=summary(i)
      const ratio=i===4?values[i]:i===3&&quota?.quota?100*quota.usage/quota.quota:null
      el.parentNode.style.setProperty('--arc',ratio==null?'0%':Math.min(100,ratio)+'%')
    })
    const graph=pane.querySelector('polyline')
    if(graph)graph.setAttribute('points',samples.map((n,i)=>[i*400/Math.max(1,samples.length-1),76-70*n/Math.max(60,...samples)].join(',')).join(' '))
  }
  function frame(t){
    if(!alive())return
    if(previous==null)previous=t
    else frames++
    if(t-previous>=1000){
      values[7]=Math.round(1000*frames/(t-previous))
      samples.push(values[7]);if(samples.length>30)samples.shift()
      previous=t;frames=0;paint()
    }
    raf=requestAnimationFrame(frame)
  }
  function reset(){previous=null;frames=0}
  document.addEventListener('visibilitychange',reset)
  dialog.addEventListener('close',()=>{
    cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',reset)
    if(!dialog.open)dialog.classList.remove('dc')
    shell.remove();tabs.remove()
  },{once:true})
  function meter(parent,i){
    const el=element('span',parent,'dcMeter')
    el.dataset.meter=i
  }
  function chart(){
    const chart=element('div',pane,'dcChart')
    element('span',chart,'','Кадры вкладки • до 30 замеров')
    meter(chart,7)
    chart.innerHTML+='<svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="#59edff" stroke-width="2"/></svg>'
  }
  function show(id){
    if(view===3)delete results[3]
    view=id
    const token=++version
    const valid=()=>alive()&&token===version
    pane.replaceChildren()
    nav.forEach((b,i)=>b.setAttribute('aria-pressed',[-1,8,3,1,9][i]===id))
    const {brand,model}=selected()
    const os=selected().os
    if(os==='Android'&&/xiaomi|redmi|poco|samsung|сяоми|самсунг/i.test(brand+' '+model)){
      const family=/samsung|самсунг/i.test(brand+' '+model)?'Samsung One UI':'Xiaomi MIUI или Xiaomi HyperOS'
      paragraph(pane,'Для точных подсказок выберите '+family+' в профиле, если эта система установлена.')
    }
    const apple=/i(Pad)?OS/.test(os)
    const path=dcType?(apple?'Настройки → Основные → Об этом устройстве':'Настройки → О телефоне или планшете'):
      os==='Windows'?'Диспетчер задач → Производительность':os==='macOS'?'Мониторинг системы':os==='Linux'?'Системный монитор':'Диспетчер задач браузера'
    if(id===-1){
      const grid=element('div',pane,'dcGrid')
      dcNames.forEach((name,i)=>{
        const card=btn(grid,name,()=>show(i),'dcCard')
        element('i',card,'','≡ ◫ ◇ ▤ ϟ ◎ ▣ ∿'.split(' ')[i])
        meter(card,i)
      })
      chart()
      paragraph(pane,'Кольца показывают заряд и долю квоты сайта, когда они доступны. Остальные значки открывают модули.')
    }else{
      const head=row(pane)
      btn(head,'← Все',()=>show(-1))
      element('h3',head,'',dcNames[id]|| (id===8?'Оптимизация':'Симптомы'))
      if(id<8){
        meter(head,id)
        const info=[
          'Число логических потоков, доступных браузеру. Загрузка и температура процессора скрыты.',
          'RAM хранит работающие программы, накопитель хранит файлы. Браузер может округлить объём RAM или скрыть его. Свободная RAM не видна.',
          'Наличие API не гарантирует аппаратного ускорения. Тест измеряет отрисовку Canvas, а не загрузку GPU.',
          'Браузер оценивает занятое место только для этого сайта. Квота не равна ёмкости диска.',
          'Браузер может скрывать заряд. Износ и ёмкость здесь не измеряются.',
          'Состояние сети браузера не подтверждает доступ в интернет. Скорость до сервера не измеряется.',
          'Размер экрана в CSS-пикселях. Это не аппаратное разрешение панели.',
          'FPS отражает вызовы отрисовки вкладки. Сравнивайте при одинаковых настройках и видимой странице.'
        ][id]
        paragraph(pane,info)
        const route=id===5?'Настройки сети → Активное подключение':id===4?'Настройки → Батарея или питание':id===6?'Настройки → Экран':id===3?(dcType?'Настройки → Хранилище':'Свойства накопителя в файловом менеджере'):path
        element('div',pane,'dcHint',os+' • '+route)
        if(id===3){
          const label=paragraph(pane,'')
          deviceWeb.storage().then(q=>{if(valid())label.textContent=q?.quota?'Квота сайта • '+dcBytes(q.quota):'Квота скрыта браузером'})
          storagePanel(pane,valid,value=>results[3]=value)
        }
        if(id===4)paragraph(pane,'Показание 100% может быть стандартным ответом браузера даже без батареи.')
        if(id===5)paragraph(pane,navigator.connection?.effectiveType?'Класс соединения по оценке браузера • '+navigator.connection.effectiveType:'Тип соединения скрыт браузером.')
        if(id===6)paragraph(pane,'Масштаб пикселей • '+devicePixelRatio)
        if([0,1,2,6,7].includes(id)){
          chart()
          const test=btn(pane,id===0?'Тест JavaScript':id===2?'Тест Canvas':'Замер плавности • 2 с',async()=>{
            test.disabled=true;test.textContent='Идёт замер...'
            const result=await runDeviceTest(id,valid)
            if(valid()){results[id]=result;if(id===1&&results.before)results.after=result;show(id)}
          },'primary')
          if(results[id])paragraph(pane,'Последний замер • '+results[id])
        }
        if(id===1){
          paragraph(pane,'Сохраните работу. Проверьте фоновые приложения в системе и закройте ненужные вкладки. Не завершайте системные процессы.')
          btn(pane,document.body.classList.contains('dcLite')?'Вернуть 3D':'Облегчить страницу',()=>{
            const lite=document.body.classList.toggle('dcLite')
            if(lite){
              if(!document.body.classList.contains('paused'))document.body.dataset.dcResume='yes'
              pause(true)
            }else{
              if(document.body.dataset.dcResume&&!reduce.matches)pause(false)
              delete document.body.dataset.dcResume
            }
            drawProfile();show(1)
          })
          btn(pane,'Запомнить замер до',()=>{results.before=results[1];delete results.after;show(1)}).disabled=!results[1]
          if(results.before){
            paragraph(pane,'До • '+results.before)
            paragraph(pane,results.after?'После • '+results.after:'Повторите замер после изменений. Сравнение касается только вкладки.')
          }
        }
        btn(pane,'Объяснить в Нексоре',()=>{
          const summaryText='Вкладка • '+device.name+' • '+dcNames[id]+' • '+summary(id)+' '+(results[id]||'')
          if(!confirm('Передать в локальный чат только этот результат?\n'+summaryText))return
          dialog.close()
          document.dispatchEvent(new CustomEvent('nx:report',{detail:{summary:summaryText,advice:info+' Для проверки откройте '+route+'.'}}))
        })
      }else if(id===8)optimizationPanel(pane,os,android(),show)
      else symptomPanel(pane,dcType>0)
    }
    paint()
    dialog.scrollTop=0
  }
  drawProfile();show(initial)
  deviceWeb.storage().then(q=>{quota=q;if(q&&Number.isFinite(q.usage))values[3]=dcBytes(q.usage);paint()})
  deviceWeb.battery().then(b=>{battery=b;refresh()})
  function refresh(){
    values[5]=navigator.onLine?'Есть сеть':'Офлайн'
    values[6]=screen.width+' × '+screen.height
    if(battery)values[4]=Math.round(100*battery.level)
    paint()
  }
  const timer=setInterval(refresh,3000)
  dialog.addEventListener('close',()=>clearInterval(timer),{once:true})
  raf=requestAnimationFrame(frame)
}

async function runDeviceTest(id,valid){
  const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  if(id===0){
    let sum=1
    const start=performance.now()
    for(let i=0;i<1000000;i++)sum=Math.imul(sum^i,16777619)
    return 'Миллион итераций • '+(performance.now()-start).toFixed(2)+' мс. Контроль '+(sum>>>0)
  }
  const canvas=document.createElement('canvas')
  canvas.width=320;canvas.height=180
  const ctx=id===2?canvas.getContext('2d'):null
  if(id===2&&!ctx)return 'Canvas недоступен'
  let count=0
  const start=await wait()
  let t=start
  while(t-start<2000){
    if(!valid()||document.hidden||t-start>3000)return 'Замер прерван'
    if(ctx){
      for(let j=0;j<500;j++)ctx.fillRect(j%320,(j+count)%180,4,4)
      ctx.getImageData(0,0,1,1)
    }
    count++
    t=await wait()
  }
  canvas.width=0
  return t-start>3000?'Повторите в активной вкладке':(ctx?'Canvas • 500 фигур за кадр':'Плавность')+' • '+Math.round(count*1000/(t-start))+' FPS'
}

function optimizationPanel(p,os,android,show){
  const xiaomi=/MIUI|HyperOS/.test(os)
  const apps=xiaomi?'Настройки → Приложения → Все приложения':os.includes('Samsung')?'Настройки → Приложения → Выберите приложение':'Настройки → Приложения'
  const storage=xiaomi?'Настройки → О телефоне → Хранилище':os.includes('Samsung')?'Настройки → Обслуживание устройства → Хранилище':'Настройки → Хранилище'
  const guides=android?[
    ['Кэш приложений',apps,'Откройте карточку приложения и раздел памяти. На Xiaomi пункт «Очистить» может открыть выбор.','Только если есть отдельная команда очистки кэша. Очистка данных может удалить локальные документы, настройки и вход в аккаунт. При сомнениях отмените.'],
    ['Остаточные файлы',storage,'Откройте штатную очистку, просмотрите категории без подтверждения.','Оставьте неизвестные файлы и системные каталоги без изменений.'],
    ['Архивы','Файловый менеджер → Загрузки','Отсортируйте ZIP и RAR по размеру.','Сверьте распакованные копии и резервные архивы.'],
    ['Старые APK','Файловый менеджер → Загрузки','Найдите .apk и сравните даты. Не запускайте неизвестные установщики.','Дата файла не доказывает, что версия устарела.'],
    ['Большие видео','Галерея → Видео','Сравните размеры роликов в свойствах.','Проверьте сохранность резервных копий и синхронизацию.'],
    ['Дубликаты','В центре откройте «Файлы».','Выберите доступную папку и дождитесь сверки содержимого.','Проверьте назначение копий перед любыми действиями.'],
    ['Мессенджеры','Откройте настройки самого мессенджера.','Найдите «Данные и память» и использование хранилища.','Проверьте офлайн-вложения и резервные копии. Не очищайте данные приложения целиком.'],
    ['Другие данные',storage,'Сравните объёмы приложений и загрузок. Категория может включать служебные файлы.','Не изменяйте системные папки. Если объём необъясним, обратитесь в поддержку производителя.']
  ]:[
    ['Фоновые приложения',systems.find(x=>x[0]===os)?.[1]||(os==='macOS'?'Мониторинг системы → Память':os==='ChromeOS'?'Диспетчер задач Chrome':'Настройки → Аккумулятор → Активность приложений'),'Сохраните работу. Проверьте ненужные программы и вкладки.','Снова измерьте плавность вкладки.'],
    ['Свободное место',/^i/.test(os)?'Настройки → Основные → Хранилище устройства':'Проверьте свободное место в свойствах диска.','Выберите личные файлы в анализаторе.','Проверьте резервные копии. Не меняйте системные файлы.']
  ]
  paragraph(p,os+' • Названия пунктов зависят от версии системы.')
  const grid=element('div',p,'dcGrid')
  const guide=element('div',p,'dcHint')
  function step(i,k){
    guide.replaceChildren()
    element('strong',guide,'',guides[i][0]+' • '+k+' / 3')
    paragraph(guide,guides[i][k])
    if(k>1)button(guide,'Назад',()=>step(i,k-1))
    if(k<3)button(guide,'Далее',()=>step(i,k+1))
    else button(guide,'К файлам',()=>show(3))
  }
  guides.forEach(([name],i)=>button(grid,name,()=>{step(i,1);guide.scrollIntoView({block:'nearest'})}))
  step(0,1)
  button(p,'Нагрузка страницы',()=>show(1))
}



if(location.hash==='#device-center')diagnose()

