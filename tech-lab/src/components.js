// External links are references only. Mesh dimensions are teaching approximations in mm.
const literature={
 "0": "https://www.asus.com/ie/motherboards-components/motherboards/prime/prime-h510m-r-r2-0/techspec/",
 "1": "https://www.intel.com/content/www/us/en/products/sku/199271/intel-core-i510400-processor-12m-cache-up-to-4-30-ghz/specifications.html",
 "2": "https://www.asus.com/supportonly/prime%20h510m-r%20r2.0/helpdesk_cpu/",
 "3": "https://www.arctic.de/en/mx-6",
 "4": "https://noctua.at/pub/media/blfa_files/manual/noctua_nt_h2_3.5g_manual_en_web_1.pdf#page=1",
 "5": "https://www.thermal-grizzly.com/en/kryonaut/s-tg-k-001-rs",
 "6": "https://www.msi.com/Graphics-Card/GeForce-RTX-4060-VENTUS-2X-BLACK-8G-OC/Specification",
 "7": "https://www.asus.com/motherboards-components/graphics-cards/dual/dual-rtx3060-12g-v2/techspec/",
 "8": "https://www.gigabyte.com/Graphics-Card/GV-R66EAGLE-8GD/sp",
 "9": "https://asrock.com/Graphics-Card/Intel/Intel%20Arc%20A380%20Challenger%20ITX%206GB%20OC/",
 "10": "https://global.deepcool.com/products/Cooling/cpuaircoolers/AK400-Performance-CPU-Cooler-1700-AM5/2021/15222.shtml",
 "11": "https://sfcc.coolermaster.com/en-global/products/hyper-212-halo-black.html",
 "12": "https://www.bequiet.com/en/cpucooler/1841",
 "13": "https://www.corsair.com/us/en/p/cpu-coolers/cw-9060064-ww2/icue-h60x-rgb-elite-liquid-cpu-cooler-cw-9060064-ww2",
 "16": "https://seasonic.com/product/focus-gx/",
 "17": "https://www.coolermaster.com/en-global/products/mwe-550-bronze-v2-230v.html",
 "20": "https://cwsmgmt.corsair.com/documents/coolers/H60x_H100x_RGB_ELITE_SERIES_AB_WW.pdf#page=9",
 "25": "https://www.arctic.de/en/Case-Fan-Hub",
 "28": "https://www.corsair.com/ru/en/explorer/diy-builder/power-supply-units/corsair-rme-series-2025/",
 "29": "https://www.kingston.com/datasheets/KF432C16BBK2_16.pdf#page=1",
 "30": "https://www.corsair.com/us/en/p/memory/cmk16gx4m2e3200c16/vengeancea-lpx-16gb-2-x-8gb-ddr4-dram-3200mhz-c16-memory-kit-black-cmk16gx4m2e3200c16",
 "31": "https://www.gskill.com/products/17/165/184/Ripjaws-V",
 "32": "https://bequiet.com/en/powersupply/5924",
 "33": "https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_SSD_870_EVO_Data_Sheet_Rev1.1_230509_10129500071091.pdf#page=3",
 "34": "https://www.kingston.com/datasheets/snv2s_en.pdf#page=2",
 "35": "https://www.kingston.com/en/ssd/a400-solid-state-drive",
 "36": "https://www.westerndigital.com/products/internal-drives/wd-blue-desktop-sata-hdd",
 "37": "https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_NVMe_SSD_980_Data_Sheet_Rev.1.1_10129514071718.pdf#page=4",
 "38": "https://www.asus.com/supportonly/prime%20h510m-r%20r2.0/helpdesk_cpu/",
 "39": "https://content.crucial.com/content/dam/crucial/ssd-products/mx500/flyer/crucial-mx500-ssd-productflyer-letter-en.pdf#page=4",
 "40": "https://www.crucial.com/memory/ddr4/ct2k8g4dfra32a",
 "41": "https://www.amd.com/en/support/downloads/drivers.html/processors/ryzen/ryzen-5000-series/amd-ryzen-5-5600.html",
 "44": "https://www.intel.com/content/www/us/en/gaming/resources/how-to-apply-thermal-paste.html"
}
const mountData={
 2:['LGA1200',[-120,88,-65]],3:['IHS',[-120,88,-61]],4:['CPU_FAN',[-120,88,-61]],
 5:['DIMM A1 + B1',[-66,91,-62]],6:['PCIEX16',[-220,18,-62]],
 7:['SATA',[-84,-46,-95]],8:['ATX',[-150,-166,0]]
}
function gpuMount(card,vertical){
 const [length,width]=card.dimensions
 const origin=vertical?[-220,-126,42]:card.position
 const socket=[length-34,-6,width+5]
 const [x,y,z]=socket
 const offset=vertical?[x,z,-y]:socket
 return {origin,socket,power:origin.map((v,i)=>v+offset[i])}
}
function product(stage,id,brand,name,type,size,ref,data){
 const [mount,position]=mountData[stage]
 return {stage,id,brand,name,type,dimensions:size,size:size.join(' × '),source:literature[ref],mount,position,...data}
}
const hardware=[
 [
 product(2,'10400','Intel','Core i5-10400','LGA1200',[37.5,37.5],1,{threads:'6 / 12',rate:2666,tdp:65,frequency:'2.9 - 4.3'}),
 product(2,'10700','Intel','Core i7-10700','LGA1200',[37.5,37.5],2,{threads:'8 / 16',rate:2933,tdp:65,frequency:'2.9 - 4.8'}),
 product(2,'5600','AMD','Ryzen 5 5600','AM4',[40,40],41,{threads:'6 / 12',rate:3200,tdp:65,frequency:'3.5 - 4.4'})
 ],
 [
 product(3,'mx6','ARCTIC','MX-6','Шприц',[],3,{tip:'Капля по центру. Вязкую MX-6 распределяет давление кулера, без шпателя.',color:0x1387a2}),
 product(3,'nt','Noctua','NT-H2','Шприц',[],4,{tip:'Для LGA1200 нужна одна капля диаметром 3-4 мм по центру. Не размазывайте её.',color:0x99563c}),
 product(3,'tg','Thermal Grizzly','Kryonaut','Шпатель',[],5,{tip:'Распределите пасту шпателем тонким равномерным слоем по крышке.',color:0xb11c31}),
 product(3,'factory','Intel / OEM','Заводской слой','На кулере',[],44,{tip:'Выберите кулер с готовым слоем. Не добавляйте пасту поверх него.'})
 ],
 [
 ['ak','DeepCool','AK400',[127,97,155],10,true],
 ['stock','Intel','Stock Cooler LGA1200',[95,95,47],44,true],
 ['halo','Cooler Master','Hyper 212 Halo Black',[124,73,154],11,false],
 ['rock','be quiet!','Pure Rock 2',[121,87,155],12,true],
 ['h60','Corsair','H60x RGB ELITE',[120],13,true]
 ].map(([id,brand,name,size,ref,paste])=>product(4,id,brand,name,id==='h60'?'Жидкостное':'Воздушное',size,ref,{paste,sockets:['LGA1200'],mount:id==='h60'?'CPU_FAN + PWM-хаб':'CPU_FAN'})),
 [
 ['beast','Kingston','FURY Beast',34,29],['lpx','Corsair','Vengeance LPX',34,30],
 ['rip','G.SKILL','Ripjaws V',42,31],['crucial','Crucial','DDR4 UDIMM',31,40]
 ].map(([id,brand,name,h,ref])=>product(5,id,brand,name,'DDR4',[133.35,h],ref,{rate:3200,gb:8,count:2})),
 [
 ['4060','MSI','RTX 4060 VENTUS 2X BLACK 8G OC','NVIDIA',[199,120,41],2,550,8,8,6],
 ['3060','ASUS','Dual RTX 3060 12G V2','NVIDIA',[200,123,38],2,650,16,12,7],
 ['6600','GIGABYTE','RX 6600 EAGLE 8G','AMD',[282,113,41],3,500,8,8,8],
 ['a380','ASRock','Arc A380 Challenger ITX OC','Intel',[190,124,39],1,500,8,6,9]
 ].map(([id,brand,name,type,size,fans,watts,lanes,vram,ref])=>product(6,id,brand,name,type,size,ref,{fans,watts,lanes,vram,plug:'PCIe 6+2',hdmi:id==='6600'?2:1})),
 [
 ['870','Samsung','870 EVO 1 ТБ',0,33],['mx','Crucial','MX500 1 ТБ',0,39],['a400','Kingston','A400 480 ГБ',0,35],
 ['blue','WD','Blue WD10EZEX 1 ТБ',1,36],['mx2','Crucial','MX500 CT1000MX500SSD4',2,39],
 ['980','Samsung','980 1 ТБ',3,37],['nv2','Kingston','NV2 1 ТБ',3,34]
 ].map(([id,brand,name,i,ref])=>product(7,id,brand,name,['SATA SSD 2.5"','HDD 3.5"','M.2 SATA','M.2 NVMe'][i],[[100,70,7],[147,102,26],[80,22],[80,22]][i],ref,{mount:i>=2?'M.2':'SATA',hdd:i===1,position:i===1?[55,-175,-4]:[-84,-46,-95]})),
 [
 ['rm','Corsair','RM650e 2025',650,true,28],['gx','Seasonic','FOCUS GX-750',750,true,16],
 ['mwe','Cooler Master','MWE Bronze V2 230V',550,false,17],['sp','be quiet!','System Power 11',450,false,32]
 ].map(([id,brand,name,watts,modular,ref])=>product(8,id,brand,name,modular?'Модульный':'Несъёмные кабели',[140,150,86],ref,{watts,modular,ports:['ATX 24','EPS 4+4','PCIe 6+2','SATA']}))
]
// Positions use the motherboard tray as the reference for the entire assembly.
function chassisLayout(box){
 const [depth,width,height]=box.size.split(' × ').map(Number)
 const front=depth-224,top=box.topPsu?274:height-233
 const back=box.topPsu?-90:box.model==='ds1113'?-102:box.dual?-180:-112,windowZ=back+width
 const bottom=box.topPsu?top-height+12:-214
 const cap=box.model==='gt502'?top-23:top
 const fans=[]
 function add(name,position,size,place,lit=false){
   fans.push({name,position,size,place,lit})
 }
 function intake(count,size,y,name,lit=false){
   for(let i=0;i<count;i++)add(name+' · '+(i+1),[front-(box.model==='td500'?43:35),y-size*i,0],size,'front',lit)
 }
 const rear=(size,lit=false)=>add('Задний · '+size+' мм',[-206,131,31],size,'rear',lit)
 switch(box.model){
 case 'ds1113':
   for(let i=0;i<3;i++)add('DELUX RGB · '+(i+1),[front-31,133-i*122,0],120,'front',true)
   break
 case 'airflow':
   for(let i=0;i<3;i++)add('AF120 · '+(i+1),[178,137-i*120,0],120,'front',true)
   break
 case 'h5':intake(1,120,4,'F120Q');rear(120);break
 case 'lancool':intake(2,160,109,'160 мм');rear(140);break
 case 'ch560':intake(3,140,150,'140 мм ARGB',true);rear(120,true);break
 case 'north':intake(2,140,115,'Aspect 14');break
 case 'td500':intake(3,120,138,'CF120',true);break
 case 'y60':
   for(const x of [-125,-5])add('Нижний · '+(fans.length+1),[x,-192,13],120,'bottom')
   rear(120);break
 }
 const driveBay=box.topPsu?[99,-82,-2]:box.model==='ds1113'?[0,-175,-2]:null
 const upperPSU=box.topPsu?[-150,225,-2]:null
 return {depth,width,front,top,back,windowZ,cap,bottom,fans,driveBay,upperPSU,
   io:box.topPsu?[front,cap-80,-2]:box.vertical?[front-32,-151,windowZ-32]:box.dual?[front-4,112,-119]:[front-29,cap-4,-41]}
}
function driveMount(box,disk){
 const [x,y,z]=box.layout.driveBay
 return [x,y-13+disk.dimensions[2]/2,z]
}
function checkPart(d,c){
 const board=c[1],box=c[0]
 switch(d.stage){
 case 1:if(!box.formats.includes(d.type))return 'Формат платы не подходит';break
 case 2:if(d.type!==board.socket||d.tdp>65||!['10400','10700'].includes(d.id))return 'Требуется процессор из списка ASUS для LGA1200 до 65 Вт';break
 case 4:
   if(!d.sockets.includes(board.socket)||d.dimensions[2]>box.coolerMax)return 'Проверьте сокет и высоту кулера до '+box.coolerMax+' мм'
   if(d.id==='h60'&&box.rearRadiator===false)return 'Для задней стенки не заявлен радиатор 120 мм. Выберите воздушное охлаждение.'
   if(c[3].id==='factory'&&!d.paste)return 'Вернитесь к выбору термопасты. Для этого варианта нужен отдельный слой'
   break
 case 5:if(d.type!==board.ram||d.count>board.dimm||d.count*d.gb>board.maxGB)return 'Допустимо до 64 ГБ в двух слотах DDR4';break
 case 6:
   if(d.dimensions[0]>box.gpuMax||d.lanes>board.lanes)return 'Не подходит по длине или интерфейсу'
   if(box.gpuThickness&&d.dimensions[2]>box.gpuThickness)return 'Карта слишком толстая для вертикальной установки'
   break
 case 7:if(!board.drives.includes(d.mount))return 'На плате нет M.2. Выберите SATA SSD или HDD';break
 case 8:
   if(d.mount!=='ATX'||d.dimensions[0]>box.psuMax||box.psuExclusive&&d.dimensions[0]===box.psuMax)return 'Не подходит по габаритам'
   if(!['ATX 24','EPS 4+4',c[6].plug,'SATA'].every(p=>d.ports.includes(p)))return 'Нужны дополнительные разъёмы'
   if(d.watts<c[6].watts)return 'Ниже рекомендации для видеокарты: '+c[6].watts+' Вт'
 }
 return ''
}
function facts(d,c){
 switch(d.stage){
 case 0:return [d.version,d.glass,d.fans,(d.estimatedLimits?'В модели · ':'')+'Кулер до '+String(d.coolerMax).replace('.',',')+' мм · GPU до '+d.gpuMax+' мм',
   (d.topPsu?'БП сверху · в модели ':d.estimatedLimits?'БП снизу · в модели ':'БП ')+(d.psuExclusive?'короче ':'до ')+d.psuMax+' мм'+(d.model==='north'?' без нижних лотков':''),
   ...(d.vertical?['Вертикальный монтаж · до '+d.gpuThickness+' мм по толщине']:[])]
 case 1:return [d.chipset,d.memory,d.power,d.slots,d.storage,d.rear,'Нет колодки USB-C для корпуса']
 case 2:return ['Ядра / потоки: '+d.threads,d.frequency+' ГГц · '+d.tdp+' Вт','DDR4 до '+d.rate+' МТ/с']
 case 3:return [d.tip]
 case 4:return [d.id==='h60'?'Радиатор 120 мм сзади · помпа':d.id==='stock'?'Габариты условные':'4 тепловые трубки · вентилятор 120 мм',d.paste?'Предусмотрен заводской слой':'Паста отдельно']
 case 5:return [d.count+' × '+d.gb+' ГБ · '+d.rate+' МТ/с','Два канала · до '+Math.min(c[2].rate,d.rate)+' МТ/с с этим CPU','Реальная скорость зависит от SPD и BIOS']
 case 6:return [d.vram+' ГБ · PCIe 4.0 x'+d.lanes+' в режиме Gen 3',d.fans+' вент. · 1 × 8-pin','Рекомендация для БП: '+d.watts+' Вт',...(d.id==='a380'?['Для Arc проверьте поддержку ReBAR в BIOS']:[])]
 case 7:return [d.mount==='SATA'?'SATA Data + SATA Power':'Нужен разъём M.2']
 case 8:return [d.watts+' Вт · ATX',d.ports.join(', '),'Ориентир по GPU: '+c[6].watts+' Вт']
 }
}
