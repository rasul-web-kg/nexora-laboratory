// Координаты объектов заданы относительно центра сцены.
function labArtwork(index) {
  const id = 'lab' + index
  const paint = name => 'url(#' + id + name + ')'
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('')
  const gradient = (key, colors, radial = false) => {
    const tag = radial ? 'radialGradient' : 'linearGradient'
    const axis = radial ? 'cx="34%" cy="24%" r="80%"' : 'x2="75%" y2="100%"'
    return `<${tag} id="${id+key}" ${axis}>${colors.map((color,i) =>
      `<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</${tag}>`
  }
  const glass = paint('glass'), rim = paint('rim'), dark = paint('dark')
  const pearl = paint('pearl'), edge = paint('edge')
  const defs = gradient('glass',['#fafaff','#9a9aff','#5950f8','#282084','#7953ff']) +
    gradient('rim',['#ffffff','#8de5ff','#745bff','#e4caff']) +
    gradient('dark',['#5149b7','#100c46','#231683']) +
    gradient('edge',['#3625bf','#a894ff','#3622ab','#190961','#655fff']) +
    gradient('pearl',['#ffffff','#afaaff','#6551fa','#1b0e83','#ad86ff'],true)
  const group = (transform,body) => `<g transform="${transform}">${body}</g>`
  const path = (d,stroke=rim,width=1,fill='none') =>
    `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}"/>`
  const rect = (w,h,r,fill,stroke=rim) =>
    `<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`
  const dot = (x,y,r,fill=pearl) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
  const plate = (w,h,r,depth,front) =>
    group('translate(0 '+depth+')',rect(w,h,r,edge)) +
    group('translate(0 '+depth/2+')',rect(w,h,r,edge,'none')) + rect(w,h,r,front)
  const iso = (y,content) => group(`translate(0 ${y}) scale(1 .55) rotate(-38)`,content)
  const glow = body => `<g class="lum">${body}</g>`
  const shapes = [
    // Процессор с четырьмя рядами контактов
    () => iso(2,repeat(4,k=>group('rotate('+k*90+')',repeat(10,j=>
      path(`M${j*10-45} 51v19`,"#bdbaff",4)))) + plate(112,112,10,11,dark)) +
      iso(-9,plate(87,87,8,7,glass)+rect(71,71,4,dark)+
      repeat(4,k=>group('rotate('+k*90+')',path('M-28 -15v-13h13','#aaaaff',2)))+
      glow(path('M-17 16v-32l34 32v-32','#fff',6))),
    // Слои системы
    () => repeat(3,k=>iso(34-k*34,plate(100,100,13,9,k===2?glass:dark)+
      rect(88,88,9,'none')+(k===2?repeat(4,n=>group(`translate(${n%2?14:-14} ${n<2?14:-14})`,rect(24,24,4,'#eeeaff'))):
      glow(path('M-35 37h44','#9ffaff',3))))),
    // Сетка меридианов под стеклом
    () => group('rotate(22)',dot(0,0,59)+
      repeat(5,j=>`<ellipse rx="${10+j*11}" ry="59" stroke="${rim}" opacity=".8"/>`)+
      repeat(5,j=>`<ellipse cy="${(j-2)*21}" rx="${Math.sqrt(3481-441*(j-2)**2)}" ry="8" stroke="${rim}"/>`)+
      path('M-59 0a59 59 0 1 0 118 0a59 59 0 1 0 -118 0',rim,2))+
      group('rotate(-26)',path('M-53 -17C-134 2 -63 33 18 24S109 -4 54 -18',rim,2)+glow(dot(55,17,6,'white'))),
    // Телефон с вынесенными панелями
    () => group('rotate(19) skewY(-10)',plate(77,136,15,6,edge)+rect(70,129,12,dark)+
      group('translate(0 -56)',rect(21,4,2,'#080528','none'))+
      repeat(6,k=>group(`translate(${k%3*19-19} ${Math.floor(k/3)*19+17})`,rect(13,13,4,glass)))+
      path('M-11 57h22','white',2)+group('translate(-15 -19)',plate(83,42,7,4,glass)+
      dot(-26,0,9)+path('M-8 -5h36M-8 5h23','white',3)))+
      group('translate(42 8) rotate(-9)',plate(36,36,10,4,glass)+path('M-8 0l6 6 11-13','white',3)),
    // Пространственная сеть с общим центром
    () => {
      const nodes=Array.from({length:10},(_,k)=>[65*Math.cos(.628*k+.2),62*Math.sin(.628*k+.2)])
      return dot(0,0,44,dark)+repeat(10,k=>path(`M${nodes[k]}L${nodes[(k+3)%10]} 0 0Z`,rim,1.3))+
        repeat(10,k=>dot(...nodes[k],k%2?6:9))+glow(dot(0,0,26))+
        path('M-18 0Q0 -3 0 -20Q3 0 18 0Q0 3 0 20Q-3 0 -18 0','white',1,'white')
    },
    // Наушники
    () => group('rotate(-12)',path('M-55 13V-6a55 55 0 0 1 110 0v19',edge,16)+
      path('M-61 7V-7a61 61 0 0 1 122 0v14',rim,4)+
      repeat(2,k=>group(`scale(${k?1:-1} 1) translate(50 28) rotate(15)`,
        rect(40,66,17,dark)+group('translate(11 0)',rect(30,60,14,glass))+
        group('translate(17 0)',rect(19,46,10,pearl))))+
      glow(repeat(7,k=>group('translate('+(k-3)*7+' 10)',rect(3,[10,24,44,28,50,22,12][k],2,'white'))))),
    // Перо и кривая Безье
    () => path('M-80 36Q-55 -78 71 -44',rim,2)+path('M-80 -20L-7 -65 74 -42','#babaff')+
      dot(-80,-20,5)+dot(-7,-65,5)+dot(74,-42,5)+
      group('rotate(33)',path('M0 -62L42 8 23 39H-23L-42 8Z',rim,2,glass)+
        path('M0 -62L42 8 23 39 0 13Z',rim,1,edge)+path('M0 -60V-6','#19145f',4)+
        dot(0,0,10,dark)+group('translate(0 44)',plate(64,20,6,5,glass))+
        group('translate(0 62)',rect(45,13,3,dark))),
    // Переплетённые торы
    () => {
      const arc='M-48 0a48 26 0 1 1 96 0'
      const tube=d=>path(d,edge,21)+path(d,glass,16)+group('translate(0 -4)',path(d,rim,3))
      return repeat(3,k=>group('rotate('+(k*120+20)+') translate(0 -23)',tube(arc+'a48 26 0 1 1 -96 0')))+
        group('rotate(20) translate(0 -23)',tube(arc))+glow(dot(0,0,12))
    }
  ]
  const platform = repeat(4,k=>
    '<ellipse cy="73" rx="'+(53+k*13)+'" ry="'+(6+k*2.5)+'" stroke="'+rim+'" opacity="'+(.75-k*.15)+'"/>')
  const traces = index===0 ? iso(2,repeat(4,k=>group('rotate('+k*90+')',
    repeat(8,j=>path('M'+(j*12-42)+' 60v14l'+(j-4)*4+' 9v18',j%3?'#7370db':'#d790ff',1.1))))) : ''
  const sound = index===5 ? repeat(41,j=>group('translate('+(j-20)*5.4+' 0)',
    rect(1.4,5+32*Math.abs(Math.sin(j*.77)),1,glass,'none'))) : ''
  const dust=repeat(42,k=>dot((k*71)%230-115,Math.sin(k*41+index)*82,k%7?.6:1.35,'#bbbaff'))
  return `<svg aria-hidden="true" viewBox="-120 -94 240 188" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <defs>${defs}</defs>
    <g opacity=".65">${dust}<ellipse rx="112" ry="43" transform="rotate(-22)" stroke="#9a95ff55"/>
    <circle r="83" stroke="#a39fff66" stroke-dasharray="1 7"/></g>
    <ellipse cy="76" rx="52" ry="5" fill="#040320" style="filter:blur(5px)"/>
    <g opacity=".72">${platform}${traces}${sound}</g>
    <g opacity=".8">
      <ellipse cy="73" rx="58" ry="6" stroke="${rim}" stroke-width="3" style="filter:blur(3px)"/>
      <ellipse cy="73" rx="58" ry="6" stroke="${rim}"/>
      ${repeat(3,k=>group('translate('+(k===1?86:-89)+' '+(k*43-48)+')',path('M-7 0H7M0 -7V7','#b296ff',.8)+dot(0,0,1.6,'white')))}
    </g>
    <g class="model">${shapes[index]()}</g>
    <path d="M-105 52h12m-6 -6v12M90 -50h10m-5 -5v10" stroke="#dddfff"/>
  </svg>`
}
