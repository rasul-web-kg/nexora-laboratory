// Сеанс ограничен открытой страницей. В историю попадают только числа.
;(()=>{
  const local=location.origin==='http://127.0.0.1:8765'
  const source=$('#source'), notice=$('#notice'), actions=$('#liveActions')
  source.hidden=!device.windows
  const profile=button($('#monitor .row'),device.name+' • Проверить',diagnose)
  profile.className='profileLink'
  const labels=['CPU','GPU','RAM','SSD','FPS','Кадр','Темп.']
  const units=['%','%','%','%','',' мс',' °C']
  const colors=['#bd79ff','#62adff','#47f4d1','#ed83ff','#9dafef','#5eddef','#ffc278']
  const history=labels.map(()=>[])
  const readings=labels.map(()=>null)
  let connected=false, hardware=null, selected=4, visible=false, pollTimer, controller
  let frameId, startTime, frames=0
  const finite=Number.isFinite
  const valid=(x,max=100)=>finite(x)&&x>=0&&x<=max?x:null
  const fmt=(v,i)=>finite(v)?Math.round(v)+units[i]:'нет'
  const drive=()=>hardware?.disks.find(d=>d.type==='SSD')

  const gauges=labels.map((label,i)=>{
    const control=button($('#gauges'),'',()=>{selected=i;render()})
    const dial=element('span',control,'dial')
    dial.style.setProperty('--tone',colors[i])
    const value=element('b',dial)
    control.append(label)
    return {control,dial,value}
  })
  function record(i,v){
    readings[i]=v
    history[i].push(v)
    if(history[i].length>30)history[i].shift()
  }
  function render(){
    const notes=[
      'Загрузка всех логических процессоров по счётчику Windows.',
      'Самый занятый графический движок среди всех GPU, сумма по процессам Windows.',
      'Занято физической памяти'+(hardware?.total?' из '+hardware.total+' ГиБ.':'.'),
      'Активное время первого SSD'+(drive()?' • '+drive().model:'')+'. Это не износ.',
      'Частота кадров этой вкладки, не FPS игры.',
      'Среднее время между кадрами вкладки. Меньше означает быстрее.',
      hardware?.sensor?'Температура GPU • '+hardware.sensor+'. Не температура CPU.':'Нет доступного датчика температуры GPU.'
    ]
    gauges.forEach(({control,dial,value},i)=>{
      const v=readings[i]
      control.hidden=!connected&&i!==4&&i!==5
      control.setAttribute('aria-pressed',selected===i)
      control.setAttribute('aria-label',labels[i]+' '+fmt(v,i))
      control.title=notes[i]
      value.textContent=fmt(v,i)
      const scale=[100,100,100,100,120,50,120][i]
      dial.style.setProperty('--level',(finite(v)?Math.min(100,v*100/scale):0)+'%')
    })
    const series=history[selected]
    const values=series.filter(finite)
    const max=Math.max(1,...values,selected<4?100:0)
    const lastGap=series.lastIndexOf(null)
    const points=series.slice(lastGap+1)
    $('#metric').textContent=notes[selected]+(points.length>1?' Диапазон: '+fmt(Math.min(...points),selected)+' - '+fmt(Math.max(...points),selected):'')
    $('#chart polyline').setAttribute('points',points.map((v,i)=>i*300/Math.max(1,points.length-1)+','+(40-38*v/max)).join(' '))
    actions.hidden=!hardware
  }
  function clearHardware(){
    hardware=null
    for(const i of [0,1,2,3,6]){history[i]=[];readings[i]=null}
    render()
  }
  function active(){return visible&&!document.hidden}
  async function poll(){
    if(!connected||!active()||controller)return
    const request=new AbortController()
    controller=request
    const timeout=setTimeout(()=>request.abort(),18000)
    try{
      const res=await fetch('/tech-lab/api/sample',{
        method:'POST',headers:{'X-Nexora-Monitor':'read'},credentials:'omit',
        signal:request.signal,cache:'no-store',redirect:'error',mode:'same-origin'
      })
      if(!res.ok)throw Error()
      const data=await res.json()
      if(controller!==request)return
      if(!Array.isArray(data.disks)||!finite(data.time)||Math.abs(Date.now()-data.time)>12000)throw Error()
      hardware=data
      ;['cpu','gpu','ram','ssd'].forEach((key,i)=>record(i,valid(data[key])))
      record(6,valid(data.temperature,200))
      const time=new Date(data.time).toLocaleTimeString('ru-RU')
      notice.textContent='ПК • '+time+' • Последние 30 замеров. «нет» - данные недоступны.'
      render()
    }catch{
      if(controller!==request)return
      clearHardware()
      notice.textContent='Нет свежих данных. Проверьте NEXORA System Monitor. Повтор через 3 секунды.'
    }finally{
      clearTimeout(timeout)
      if(controller===request){
        controller=null
        if(connected&&active())pollTimer=setTimeout(poll,3000)
      }
    }
  }
  function measure(now){
    if(!startTime)startTime=now
    else frames++
    const elapsed=now-startTime
    if(elapsed>=1000&&frames){
      record(4,frames*1000/elapsed)
      record(5,elapsed/frames)
      frames=0;startTime=now;render()
    }
    frameId=requestAnimationFrame(measure)
  }
  function sync(){
    clearTimeout(pollTimer)
    cancelAnimationFrame(frameId)
    controller?.abort();controller=null
    frames=startTime=0
    source.textContent=connected?'Отключить ПК':'Подключить ПК'
    source.setAttribute('aria-pressed',connected)
    if(!active()){
      notice.textContent='Измерения на паузе. Отображаются последние значения.'
      actions.hidden=true
      return
    }
    frameId=requestAnimationFrame(measure)
    if(connected){
      notice.textContent='Чтение счётчиков Windows...'
      if(!hardware||Date.now()-hardware.time>12000)clearHardware()
      poll()
    }else{
      notice.textContent=device.windows?'Для показателей оборудования подключите локальный монитор.':'Измеряем плавность вкладки на этом устройстве.'
    }
  }
  source.onclick=()=>{
    if(connected){
      connected=false;clearHardware();selected=4;sync();render()
      return
    }
    const body=modal('NEXORA System Monitor')
    if(!local){
      paragraph(body,'Запустите system-monitor/start.cmd на компьютере Windows с Node.js. Откройте http://127.0.0.1:8765/tech-lab/ на этом компьютере.')
      return
    }
    paragraph(body,'Разрешить этой странице читать модели комплектующих, статус дисков, загрузку и доступные датчики Windows? Опрос идёт, пока панель видна. Данные остаются на этом ПК.')
    paragraph(body,'Нексора получит только выбранную вами сводку после отдельного подтверждения. Для отключения нажмите «Отключить ПК».')
    button(body,'Подключить',()=>{
      connected=true;selected=0;dialog.close()
      const rect=$('#monitor').getBoundingClientRect()
      visible=rect.bottom>0 && rect.top<innerHeight

      sync();render()
    }).className='primary'
    button(body,'Отмена',()=>dialog.close())
  }
  function fresh(){
    if(connected&&hardware&&Date.now()-hardware.time<12000&&active())return true
    notice.textContent='Дождитесь нового замера.'
    return false
  }
  $('#hardware').onclick=()=>{
    if(!fresh())return
    const body=modal('Комплектующие этого ПК')
    section(body,'Процессор',hardware.model||'Не определён')
    section(body,'Материнская плата',hardware.board||'Не определена')
    section(body,'Графика',hardware.graphics.join(' • ')||'Не определена')
    section(body,'Оперативная память',hardware.modules.join(' • ')||'Модель неизвестна')
    hardware.disks.forEach(d=>section(body,d.type+' • '+d.model,'Статус Windows: '+d.health))
    paragraph(body,'Статус относится к началу сеанса. Это не полный SMART-тест и не гарантия исправности. Температура CPU недоступна.')
    const inventory=[hardware.board,hardware.model,...hardware.graphics,...hardware.modules,...hardware.disks.map(d=>d.model)].filter(Boolean).join(' • ')
    if(inventory){
      paragraph(body,'Модели можно перенести в план на этой странице до перезагрузки. В чат они не отправляются.')
      button(body,'В план модернизации',()=>{
        if(plan.current && plan.current!==inventory){
          const confirmBody=modal('Заменить описание ПК?')
          section(confirmBody,'Ваше описание',plan.current)
          section(confirmBody,'Из монитора',inventory)
          button(confirmBody,'Заменить описание',()=>{plan.current=inventory;upgrade()})
          button(confirmBody,'Оставить своё',upgrade)
          return
        }
        plan.current=inventory
        upgrade()
      }).className='primary'
    }
  }
  function report(){
    const lines=[],tips=[]
    const suggestions=[
      'CPU: сравните процессы по загрузке в диспетчере задач.',
      'GPU: проверьте, какое приложение использует графический движок. Сама 3D-страница тоже может создавать нагрузку.',
      'RAM: проверьте потребление памяти приложениями. Сохраните работу перед закрытием ненужных программ.',
      'SSD: проверьте текущие операции чтения и записи. Активность не означает износ.'
    ]
    for(const i of [0,1,2,3]){
      const recent=history[i].slice(-5)
      if(!finite(readings[i]))continue
      const high=recent.length===5 && recent.every(v=>finite(v)&&v>=90)
      lines.push((i===1?'Наиболее занятый движок GPU':i===3?'Активность SSD':labels[i])+': '+fmt(readings[i],i)+(high?' (5 замеров подряд от 90%)':''))
      if(high)tips.push(suggestions[i])
    }
    if(finite(readings[6]))lines.push('Температура GPU: '+fmt(readings[6],6))
    const warning=hardware.disks.some(d=>['Warning','Unhealthy'].includes(d.health))
    if(warning){
      lines.push('Windows сообщает о проблеме накопителя.')
      tips.unshift('Проверьте резервные копии важных файлов и обратитесь к специалисту для проверки диска.')
    }
    if(!lines.length)return null
    if(!tips.length)tips.push('По доступным замерам пока нет сигнала об устойчивой высокой нагрузке. Повторите измерения во время замедления. Для оценки нужны пять последовательных замеров.')
    if(finite(readings[6]))tips.push('Температуру GPU сравните с пределами производителя конкретной модели.')
    return {summary:lines.join('\n'),advice:tips.join(' ')+' Это предварительная оценка, не диагноз.'}
  }
  $('#review').onclick=()=>{
    if(!fresh())return
    const body=modal('Передать сводку Нексоре?')
    const snapshot=report()
    if(!snapshot){paragraph(body,'Нет доступных показателей для оценки.');return}
    paragraph(body,'Один снимок за '+new Date(hardware.time).toLocaleTimeString('ru-RU')+'. В чат попадут только следующие сведения, без моделей и серийных номеров.')
    paragraph(body,snapshot.summary).className='summary'
    paragraph(body,'Оценка выполняется локально по правилам. Сообщение останется в диалоге до перезагрузки страницы.')
    button(body,'Передать один раз',()=>{
      dialog.close()
      if(fresh())document.dispatchEvent(new CustomEvent('nx:report',{detail:snapshot}))
    }).className='primary'
    button(body,'Отмена',()=>dialog.close())
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe($('#monitor'))
  document.addEventListener('visibilitychange',sync)
  render();sync()
})()




