
async function fileSignature(file,valid){
  // SHA-256 of ordered SHA-256 chunk digests, bounded working set.
  const chunks=[]
  for(let offset=0;offset<file.size;offset+=4194304){
    if(!valid())throw Error('cancel')
    const block=await file.slice(offset,offset+4194304).arrayBuffer()
    chunks.push(...new Uint8Array(await crypto.subtle.digest('SHA-256',block)))
  }
  return new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(chunks))).join('.')
}
function storagePanel(p,valid,report){
  const text=paragraph(p,'Только выбранные файлы. Анализ на устройстве без отправки и удаления. Новая выборка заменяет предыдущую.')
  const controls=element('div',p,'dcRow')
  const output=element('div',p,'dcFiles')
  let run=0
  for(const name of ['Файлы','Папка','Загрузки']){
    const input=element('input',controls)
    input.type='file';input.multiple=true;input.hidden=true
    if(name==='Папка'){
      if(!('webkitdirectory' in input))continue
      input.webkitdirectory=true
    }
    button(controls,name,()=>{
      if(name==='Загрузки')text.textContent='Выберите файлы из папки загрузок. Анализ локальный, без удаления.'
      input.click()
    })
    input.onchange=()=>{
      const files=Array.from(input.files)
      input.value=''
      if(files.length)analyze(files,name,++run)
    }
  }
  button(controls,'Сброс',()=>{run++;report('');output.replaceChildren()})
  async function analyze(files,name,id){
    output.replaceChildren()
    report('')
    const current=()=>valid()&&id===run
    const status=paragraph(output,'Подготовка...')
    const bySize=new Map(), hashes=new Map(), groups=new Map()
    const rows=files.map(f=>{
      const ext=f.name.split('.').pop().toLowerCase()
      const type=/^(zip|rar|7z|tar|gz|bz2|xz)$/.test(ext)?'Архивы':ext==='apk'?'APK':
        f.type.startsWith('video/')||/^(mp4|mov|mkv|avi|webm)$/.test(ext)?'Видео':
        f.type.startsWith('image/')||/^(jpg|png|heic|jpeg|webp)$/.test(ext)?'Фото':'Прочее'
      groups.set(type,(groups.get(type)||0)+f.size)
      bySize.set(f.size,(bySize.get(f.size)||0)+1)
      return {f,type,duplicate:false}
    }).sort((a,b)=>b.f.size-a.f.size)
    const total=rows.reduce((s,r)=>s+r.f.size,0)
    for(const [type,size] of groups){
      const line=element('div',output,'dcBar',type+' • '+dcBytes(size))
      line.style.setProperty('--size',100*size/(total||1)+'%')
    }
    let saved=0,failed=0,done=0,group=0
    const candidates=rows.filter(r=>bySize.get(r.f.size)>1)
    for(const r of candidates){
      if(!current())return
      status.textContent='Сверка содержимого • '+(++done)+' / '+candidates.length
      try{
        const key=r.f.size+'-'+await fileSignature(r.f,current)
        const other=hashes.get(key)
        if(other){
          if(!other.duplicate)other.duplicate=++group
          r.duplicate=other.duplicate;saved+=r.f.size
        }else hashes.set(key,r)
      }catch{failed++}
    }
    if(!current())return
    status.textContent=name+' • '+rows.length+' шт. • '+dcBytes(total)+' • Групп совпадений '+group+' • Потенциально '+dcBytes(saved)+(failed?' • Не проверено '+failed:'')
    report(status.textContent)
    paragraph(output,'Оценка при сохранении одной копии каждой группы. Проверьте пути и резервные копии. Типы по расширению и MIME, архивы не распаковываются.')
    const filter=element('select',output)
    filter.ariaLabel='Категория файлов'
    for(const key of ['Все','Дубликаты','От 100 МиБ',...groups.keys()])filter.add(new Option(key,key))
    const list=element('div',output)
    let desc=true
    const sort=button(output,'Сначала крупные',()=>{desc=!desc;sort.textContent=desc?'Сначала крупные':'Сначала мелкие';display()})
    function display(){
      list.replaceChildren()
      const key=filter.value
      const visible=rows.filter(r=>key==='Все'||key===r.type||(key==='Дубликаты'&&r.duplicate)||(key==='От 100 МиБ'&&r.f.size>=104857600))
      if(!desc)visible.reverse()
      if(!visible.length)paragraph(list,'Нет совпадений')
      let offset=0
      function more(){
        list.querySelector('button')?.remove()
        for(const {f,duplicate} of visible.slice(offset,offset+40)){
          paragraph(list,(duplicate?'№'+duplicate+' • ':'')+(f.webkitRelativePath||f.name)+' • '+dcBytes(f.size)+' • '+new Date(f.lastModified).toLocaleDateString('ru'))
        }
        offset+=40
        if(offset<visible.length)button(list,'Ещё',more)
      }
      more()
    }
    filter.onchange=display;display()
  }
}


