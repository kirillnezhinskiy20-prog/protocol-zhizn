/* Fictional Earth district for the main campaign; not the historic expedition city. */
(function(host){
'use strict';
const bounds={x0:-61.5,x1:61.5,z0:-107,z1:15};
const spawn=[.4,9.52],squareExit=[33.19,-92.29];
const speed=Object.freeze({walk:4.08,run:6.01});
const buildings=[
 {id:'gatehouse',x:-14.8,z:6.14,w:14.5,d:10.4,h:6.4,type:'service'},
 {id:'arrivalEast',x:19.1,z:5.82,w:18.2,d:13.9,h:14.4,type:'office'},
 {id:'westBlockA',x:-43.6,z:-13.94,w:20.3,d:19.6,h:23.0,type:'office'},
 {id:'eastBlockA',x:43.9,z:-17.3,w:20.7,d:21.3,h:29.3,type:'residential'},
 {id:'eastShopFront',x:17.1,z:-23.11,w:12.42,d:18.5,h:13.74,type:'residential'},
 {id:'westBlockB',x:-45.7,z:-51.16,w:19.26,d:22.3,h:19.73,type:'residential'},
 {id:'eastBlockB',x:46.3,z:-53.22,w:19.9,d:21.2,h:32.7,type:'office'},
 {id:'midCenter',x:8.7,z:-68.77,w:19.1,d:13.2,h:17.4,type:'office'},
 {id:'eastTall',x:45.7,z:-88.34,w:20.1,d:24.73,h:39.28,type:'residential'},
 {id:'westTall',x:-46.8,z:-88.37,w:19.67,d:22.17,h:33.69,type:'office'},
 {id:'galleryTower',x:19.2,z:-103.9,w:14.7,d:3.64,h:18.9,type:'service'}
];
const tower=buildings.find(b=>b.id==='galleryTower');
const polarBeacon={name:'Мачта «Полюс»',x:tower.x,z:tower.z+1.12,base:tower.h,high:7.15,halfSpan:2.05};
const interiors={
 market:{x0:-26.69,x1:-9.40,z0:-42.72,z1:-23.43,h:4.85,label:'Магазин · «Север»'},
 station:{x0:12.18,x1:31.54,z0:-61.34,z1:-45.33,h:5.92,label:'Транспортный зал'},
 utility:{x0:-29.88,x1:-16.61,z0:-81.9,z1:-63.7,h:4.81,label:'Служебное депо'},
 gallery:{x0:5.84,x1:29.64,z0:-101.66,z1:-87.34,h:8.6,label:'Торговый комплекс «Полюс»'}
};
const transitCircuit=Object.freeze({
 diagram:{x:22.67,z:-49.72},panel:{x:28.28,z:-56.83},
 gate:{x:27.68,z:interiors.station.z0,w:2.66,d:.23},
 clue:'На схеме линия указателей зала уже зелёная. Питание северной стрелки погасло; от неё кабель ведёт к двери. На пульте свободен один резервный выход.',
 unlocked:'Резерв подан на северную стрелку. Открыта служебная дверь к северному кварталу.'
});
const entries=[
 {id:'market',axis:'x',at:-9.40,lo:-36.22,hi:-31.73},
 {id:'market',axis:'x',at:-26.69,lo:-39.25,hi:-35.01},
 {id:'station',axis:'x',at:12.18,lo:-56.25,hi:-51.15},
 {id:'station',axis:'x',at:31.54,lo:-54.02,hi:-49.42},
 {id:'station',axis:'z',at:transitCircuit.gate.z,lo:transitCircuit.gate.x-transitCircuit.gate.w*.5,hi:transitCircuit.gate.x+transitCircuit.gate.w*.5},
 {id:'utility',axis:'x',at:-16.61,lo:-75.5,hi:-71.5},
 {id:'utility',axis:'z',at:-63.7,lo:-25.3,hi:-21.3},
 {id:'gallery',axis:'z',at:-87.34,lo:15.10,hi:20.55},
 {id:'gallery',axis:'x',at:29.64,lo:-97.35,hi:-93.17}
];
const thresholdStyles={
 market:{name:'Тамбур магазина',depth:1.55,head:2.86,frame:'dark',light:'warm',floor:'coal'},
 station:{name:'Вход в транспортный зал',depth:2.32,head:3.74,frame:'steel',light:'ice',floor:'pale'},
 utility:{name:'Грузовой порог депо',depth:1.86,head:3.24,frame:'frame',light:'teal',floor:'dark'},
 gallery:{name:'Шлюз галереи',depth:2.68,head:3.99,frame:'blue',light:'white',floor:'slab'}
};
function transitionAt(x,z){
 for(const e of entries){
  const u=e.axis==='x'?z:x,v=e.axis==='x'?x:z,cfg=thresholdStyles[e.id],dist=Math.abs(v-e.at);
  if(u>e.lo+.15&&u<e.hi-.15&&dist<cfg.depth*.5)return {name:cfg.name,span:e.hi-e.lo,depth:cfg.depth,progress:1-Math.min(1,dist/(cfg.depth*.5))};
 }
 return null;
}
const roads=[
 {id:'avenue',axis:'z',at:.8,width:13.9,from:-103,until:13},
 {id:'front',axis:'x',at:-12.88,width:12.21,from:-60.66,until:60.62},
 {id:'cross',axis:'x',at:-46.91,width:10.62,from:-59.9,until:12.12},
 {id:'north',axis:'x',at:-83.88,width:10.2,from:-58.0,until:58.0},
 {id:'eastWalk',axis:'z',at:35.0,width:5.7,from:-102.1,until:-11.8},
 {id:'westWalk',axis:'z',at:-32.9,width:6.3,from:-100.9,until:-11.8}
];
const terrace={x0:-14.8,x1:-10.04,start:-57.69,topStart:-63.54,topEnd:-78.19,end:-84.23,high:2.28};
const terraceAccess={x0:terrace.x1,x1:-4.24,z0:-71.74,z1:-68.64,high:terrace.high};
const mallRamps=[
 {x0:20.57,x1:24.83,start:-89.02,topStart:-94.64,topEnd:-100.9,end:-100.91,high:2.6},
 {x0:24.83,x1:28.2,start:-94.64,topStart:-94.65,topEnd:-97.82,end:-100.90,high:2.6}
];
// The upper landing is supported by a broad podium. Only the two sloped axes connect it to grade.
const galleryBalcony={x0:17.23,x1:mallRamps[0].x0,z0:-97.88,z1:-94.96,high:mallRamps[0].high};
// This is a solid elevated podium; the lower public aisle runs beside, not underneath it.
const fixtures=[
 {id:'vanA',x:4.31,z:-17.4,w:2.39,d:4.62,h:1.75,kind:'car',facing:0},
 {id:'bus',x:6.11,z:-36.89,w:2.87,d:9.11,h:3.26,kind:'bus',facing:0},
 {id:'vanB',x:-33.17,z:-26.43,w:2.13,d:4.16,h:1.62,kind:'car',facing:0},
 {id:'vanC',x:35.51,z:-31.62,w:2.35,d:4.61,h:1.70,kind:'car',facing:0},
 {id:'vanD',x:33.8,z:-66.19,w:2.25,d:4.66,h:1.68,kind:'car',facing:0},
 {id:'shelter',x:7.92,z:-24.31,w:2.05,d:4.88,h:2.63,kind:'shelter'},
 {id:'planter',x:-6.37,z:-15.3,w:2.24,d:2.20,h:.94,kind:'planter'},
 {id:'rack',x:-24.01,z:-31.43,w:1.01,d:5.0,h:1.61,kind:'shelf'},
 {id:'counter',x:-17.94,z:-26.51,w:4.25,d:1.32,h:1.14,kind:'counter'},
 {id:'marketShelf',x:-17.1,z:-37.98,w:4.81,d:1.17,h:1.54,kind:'shelf'},
 {id:'ticket',x:24.64,z:-55.1,w:3.12,d:1.49,h:1.41,kind:'counter'},
 {id:'seat',x:17.32,z:-47.34,w:4.11,d:1.41,h:.89,kind:'seats'},
 {id:'service',x:-24.14,z:-78.71,w:1.42,d:3.87,h:1.32,kind:'terminal'},
 {id:'cargo',x:-27.92,z:-68.64,w:1.86,d:4.5,h:1.67,kind:'cargo'},
 {id:'galleryBench',x:14.61,z:-91.44,w:3.25,d:.90,h:.83,kind:'seats'},
 {id:'galleryDisplayA',x:8.44,z:-91.15,w:1.94,d:3.12,h:1.55,kind:'display'},
 {id:'galleryDisplayB',x:16.98,z:-99.23,w:3.67,d:1.07,h:1.45,kind:'display'},
 {id:'gallerySecurityN',x:11.85,z:-98.0,w:.34,d:4.7,h:2.8,kind:'armourWall'},
 {id:'gallerySecurityS',x:10.34,z:-95.66,w:3.33,d:.34,h:2.8,kind:'armourWall'},
 {id:'gallerySecurityDesk',x:7.71,z:-99.73,w:1.18,d:2.38,h:1.28,kind:'terminal'},
 {id:'northFenceA',x:-4.87,z:-106.27,w:8.2,d:.55,h:2.34,kind:'fence'},
 {id:'northFenceB',x:4.83,z:-106.27,w:8.3,d:.55,h:2.34,kind:'fence'}
];
const landmarks={
 stop:{x:6.10,z:-23.64,name:'Табло маршрутов',clue:'Рейс 07 до сих пор отмечается в расписании. Пассажиров на остановке нет.'},
 market:{x:-17.51,z:-28.11,name:'Платёжный терминал магазина',clue:'Последняя завершённая покупка: 02:58, 1 октября. Касса всё ещё открыта.'},
 station:{x:22.27,z:-53.45,name:'Диспетчерский пост',clue:'Сеть исправна. Транспорт работает, но с 03:17 никто не подтвердил ни один рейс.'},
 utility:{x:-22.37,z:-77.0,name:'Служебный акт',clue:'Двери района обслуживаются автоматикой. Пункт встречи с АТЛАСОМ лежит за городским переходом.'},
 overlook:{x:-12.40,z:-73.55,name:'Обзорный переход',clue:'Справа на севере — бирюзовая мачта с развилкой. Это крыша галереи «Полюс». Восточная рампа спускается обратно к проспекту.'}
};
const branchFinds={
 relayReceipt:{zone:'station',x:27.43,z:-48.17,w:1.09,d:.63,name:'Диспетчерский лист',clue:'Рейс 07 двигался по расписанию без пассажиров. Диспетчер просил проверить приёмную площадку, не зная, что уже никто не ответит.'},
 sealedManifest:{zone:'utility',x:-27.06,z:-77.38,w:1.09,d:.63,requires:'depotOpen',name:'Копия складской ведомости',clue:'АТЛАС снял копию журнала, прежде чем отойти к площади. Если искать кассету, смотри на северную стену: решётка с двумя насечками не такая, как соседние.'}
};
const hiddenCache=Object.freeze({
 x:-26.68,z:-81.63,width:1.04,
 name:'Кассета с пометкой 03:16',
 text:'Служебное депо остановило приём в 03:16, но вентиляторы и журнал продолжили работать. На кассете карандашом: «Если никто не пришёл, оставьте записи будущей смене».'
});
function cacheAt(x,z,dx,dz){
 const c=hiddenCache,D=Math.hypot(c.x-x,c.z-z),V=Math.hypot(dx,dz);
 return Number.isFinite(D)&&Number.isFinite(V)&&V>.4&&D>.40&&D<1.73&&z>c.z+.41&&
  ((c.x-x)*dx+(c.z-z)*dz)/(D*V)>.82;
}
function nearBranch(id,x,z,record={}){
 const b=branchFinds[id],i=b&&interiors[b.zone];
 return !!(i&&pass(x,z)&&x>i.x0&&x<i.x1&&z>i.z0&&z<i.z1&&Math.hypot(x-b.x,z-b.z)<1.9&&
  (!b.requires||record[b.requires]===true)&&!record.branchFinds?.includes(id));
}
const order=Object.keys(landmarks);
const clamp=(t,a,b)=>Math.max(a,Math.min(b,t));
const titanArena={
 island:{x:30.36,z:-78.08,w:2.44,d:3.72,h:2.05},
 cover:{x:33.92,z:-84.3,w:1.04,d:1.64,h:1.38},
 deck:{x0:21.96,x1:26.34,z0:-81.86,z1:-79.18,ramp:1.48,high:.67},
 aid:{x:26.83,z:-83.72,id:'outer-yard'},
 ingress:[28.14,-83.58],escape:[33.02,-86.84]
};
function terrainDeck(x,z){
 const d=titanArena.deck;
 if(x<d.x0||x>d.x1||z<d.z0||z>d.z1)return null;
 return d.high*Math.max(0,Math.min(1,(x-d.x0)/d.ramp,(d.x1-x)/d.ramp));
}
function terrain(x,z){
 const pad=terrainDeck(x,z);if(pad!==null)return pad;
 const a=terraceAccess;
 if(x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1)return a.high*(a.x1-x)/(a.x1-a.x0);
 const wing=galleryBalcony;
 if(x>=wing.x0&&x<=wing.x1&&z>=wing.z0&&z<=wing.z1)return wing.high;
 const t=[terrace,...mallRamps].find(q=>x>=q.x0&&x<=q.x1&&z<=q.start&&z>=q.end);
 if(!t)return 0;
 return t.high*Math.min(1,(t.start-z)/(t.start-t.topStart),(z-t.end)/(t.topEnd-t.end));
}
function walls(){
 const out=[];
 for(const [id,p] of Object.entries(interiors)){
  for(const [axis,at,a,b] of [['x',p.x0,p.z0,p.z1],['x',p.x1,p.z0,p.z1],['z',p.z0,p.x0,p.x1],['z',p.z1,p.x0,p.x1]]){
   const holes=entries.filter(e=>e.id===id&&e.axis===axis&&e.at===at).sort((a,b)=>a.lo-b.lo);
   let pos=a;
   const band=(s,e)=>{if(e<=s+.006)return;out.push(axis==='x'?{zone:id,x:at,z:(s+e)*.5,w:.33,d:e-s,h:p.h}:{zone:id,x:(s+e)*.5,z:at,w:e-s,d:.33,h:p.h});};
   for(const e of holes){band(pos,e.lo);pos=e.hi;}
   band(pos,b);
  }
 }
 return out;
}
const assayRoom={x0:interiors.gallery.x0,x1:11.49,z0:-94.19,z1:interiors.gallery.z1,height:3.38};
const assayGate={x:10.04,z:assayRoom.z0,w:2.31,d:.22};
const assayBench={x:13.33,z:-94.36,w:1.04,d:.64,h:1.15};
const assayCase={x:7.09,z:-89.02,w:.95,d:.55};
const assayMemo='В 03:16 оператор сопоставил цвет С-04 с цветом его черты и открыл оптическое хранилище. В 03:17 журнал перестал получать ответы. Образец остался на месте.';
const assayWalls=[];
function assayWall(x,z,w,d){
 assayWalls.push({zone:'assay',x,z,w,d,h:assayRoom.height});
}
assayWall(assayRoom.x1,(assayRoom.z0+assayRoom.z1)*.5,.23,assayRoom.z1-assayRoom.z0);
for(const [lo,hi] of [[assayRoom.x0,assayGate.x-assayGate.w*.5],[assayGate.x+assayGate.w*.5,assayRoom.x1]]){
 assayWall((lo+hi)*.5,assayRoom.z0,hi-lo,.23);
}
const recoveryBay={x0:13.12,x1:18.66,z0:-60.34,z1:-56.24,door0:15.10,door1:17.44,point:[15.63,-58.56],bed:{x:14.19,z:-58.59,w:.91,d:1.88},h:2.88};
const bayWalls=[];
for(const [x,z,w,d] of [
 [(recoveryBay.x0+recoveryBay.x1)*.5,recoveryBay.z0,recoveryBay.x1-recoveryBay.x0,.22],
 [recoveryBay.x0,(recoveryBay.z0+recoveryBay.z1)*.5,.22,recoveryBay.z1-recoveryBay.z0],
 [recoveryBay.x1,(recoveryBay.z0+recoveryBay.z1)*.5,.22,recoveryBay.z1-recoveryBay.z0]
])bayWalls.push({zone:'recovery',x,z,w,d,h:recoveryBay.h});
for(const [a,b] of [[recoveryBay.x0,recoveryBay.door0],[recoveryBay.door1,recoveryBay.x1]])bayWalls.push({zone:'recovery',x:(a+b)*.5,z:recoveryBay.z1,w:b-a,d:.22,h:recoveryBay.h});
function inRecovery(x,z){
 const p=recoveryBay;return x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1;
}
const partitions=[...walls(),...assayWalls,...bayWalls],obstacles=[...buildings,...fixtures,...partitions,...Object.values(branchFinds),assayBench,assayCase,recoveryBay.bed,titanArena.island,titanArena.cover];
const gates=entries.filter(e=>e.id==='gallery').map(e=>{const a=e.axis==='x',p=(e.lo+e.hi)*.5,w=e.hi-e.lo;return {x:a?e.at:p,z:a?p:e.at,w:a?.18:w,d:a?w:.18};});
const practiceBeam={x:-4.6,z:2.08,w:2.24,d:.31,h:.24,approach:.94};
const overlaps=(p,x,z,r)=>Math.abs(p.x-x)<p.w*.5+r&&Math.abs(p.z-z)<p.d*.5+r;
const archiveDoor={x:11.85,z:-100.8,w:.23,d:1.8};
const depotEntry=entries.find(e=>e.id==='utility'&&e.axis==='x');
const depotShortcut={x:depotEntry.at,z:(depotEntry.lo+depotEntry.hi)*.5,w:.21,d:depotEntry.hi-depotEntry.lo,releaseX:depotEntry.at-.92,releaseZ:depotEntry.lo+.28};
function nearDepotRelease(x,z){
 const q=depotShortcut;
 return x<q.x-.28&&Math.hypot(x-q.releaseX,z-q.releaseZ)<1.76;
}
const accessKinds=Object.freeze({
 depot:{title:'МЕХАНИЧЕСКАЯ ЗАЩЁЛКА',hint:'Зайди в депо с южной стороны. Защёлка на внутренней стене.',color:'#ffc582',glyph:'bars'},
 gallery:{title:'КОД ДОСТУПА',hint:'Найди аварийный контейнер за автобусом: в нём код для входа в галерею.',color:'#7adcf5',glyph:'key'},
 archive:{title:'ПОДТВЕРЖДЕНИЕ ЗАПИСИ',hint:'Прочитай журнал охраны в главном зале галереи.',color:'#c6a9f4',glyph:'file'},
 assay:{title:'АНАЛИЗ ОБРАЗЦА С-04',hint:'Забери С-04 из комнаты охраны. На стенде в зале измерь цвет черты и запиши результат.',color:'#a9e3aa',glyph:'sample'},
 transit:{title:'НЕТ РЕЗЕРВНОГО ПИТАНИЯ',hint:'Сверь схему и показания пульта внутри транспортного зала.',color:'#eee1ad',glyph:'power'},
 square:{title:'ПЕРЕХОД ПО ЗАДАНИЮ',hint:'Прочитай журнал охраны и обезопась восточный выход.',color:'#ffc296',glyph:'flag'}
});
const accessPoints=[
 {kind:'depot',...depotShortcut},...gates.map(p=>({kind:'gallery',...p})),
 {kind:'archive',...archiveDoor},{kind:'assay',...assayGate},{kind:'transit',...transitCircuit.gate},{kind:'square',x:squareExit[0],z:squareExit[1],w:.25,d:2.55}
];
function lockedAccess(x,z,state={}){
 if(!Number.isFinite(x)||!Number.isFinite(z)||terrain(x,z)>.71)return null;
 const closed={depot:!state.depotOpen,gallery:!state.open,archive:state.open&&!state.security,square:!state.cleared,assay:state.open&&!state.assayOpen,transit:!state.transitOpen};
 let best=2.27,chosen=null;
 for(const p of accessPoints){
  if(!closed[p.kind])continue;
  const dx=Math.max(0,Math.abs(p.x-x)-p.w*.5),dz=Math.max(0,Math.abs(p.z-z)-p.d*.5),d=Math.hypot(dx,dz);
  if(d<best){best=d;chosen={kind:p.kind,...accessKinds[p.kind]};}
 }
 return chosen;
}
function nearTransit(kind,x,z){
 const p=transitCircuit[kind],q=interiors.station;
 return !!(p&&x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&Math.hypot(p.x-x,p.z-z)<1.76);
}
function pass(x,z,r=.32){

 if(!Number.isFinite(x)||!Number.isFinite(z)||x<bounds.x0+r||x>bounds.x1-r||z<bounds.z0+r||z>bounds.z1-r)return false;
 return !obstacles.some(p=>Math.abs(p.x-x)<p.w*.5+r&&Math.abs(p.z-z)<p.d*.5+r);
}
function canEnter(x,z,r,open=false,security=false,depotOpen=false,skipPractice=false,assayOpen=false,transitOpen=false){
 if(!pass(x,z,r))return false;
 const locked=open?(security?[]:[archiveDoor]):gates;
 const hits=p=>overlaps(p,x,z,r);
 return (skipPractice||!hits(practiceBeam))&&(depotOpen||!hits(depotShortcut))&&(assayOpen||!hits(assayGate))&&(transitOpen||!hits(transitCircuit.gate))&&!locked.some(hits);
}
function walkOpen(ax,az,x,z,r,open,security,depotOpen,lift=0,assayOpen=false,transitOpen=false){
 const q=practiceBeam;
 // A missed takeoff lands on clear pavement. If the arc expired above the beam, let the player step out.
 const clears=Number.isFinite(lift)&&lift>=q.h+.035;
 const escape=overlaps(q,ax,az,r)&&Math.abs(z-q.z)>Math.abs(az-q.z);
 return canEnter(x,z,r,open,security,depotOpen,clears||escape,assayOpen,transitOpen)&&Math.abs(terrain(ax,az)-terrain(x,z))<.24;
}
function walk(ax,az,x,z,r=.32){return pass(x,z,r)&&Math.abs(terrain(ax,az)-terrain(x,z))<.24;}
function clean(raw){
 const items=[...new Set((Array.isArray(raw?.items)?raw.items:[]).filter(a=>order.includes(a)))];
 let checkpoint=Array.isArray(raw?.checkpoint)?raw.checkpoint:null;
 if(!checkpoint||checkpoint.length!==2||!pass(...checkpoint))checkpoint=[...spawn];else checkpoint=checkpoint.slice();
 const transit=['checked','open'].includes(raw?.transit)?raw.transit:null;
 const depotOpen=raw?.depotOpen===true,found=Array.isArray(raw?.branchFinds)?raw.branchFinds:[];
 const branches=Object.keys(branchFinds).filter(id=>found.includes(id)&&(!branchFinds[id].requires||depotOpen));
 return {items,checkpoint,...(depotOpen?{depotOpen:true}:{}),...(transit?{transit}:{}),...(raw?.cacheOpen===true?{cacheOpen:true,...(raw?.cacheTaken===true?{cacheTaken:true}:{})}:{}),...(branches.length?{branchFinds:branches}:{})};
}
function signal(t,offset=0){
 const s=((t+offset)%37+37)%37;
 return s<15?'avenue':s<18?'holdA':s<34?'cross':'holdB';
}
function streetAt(x,z){
 if(inRecovery(x,z))return 'Комната восстановления';
 const t=transitionAt(x,z);if(t)return t.name;
 const room=assayRoom;if(x>room.x0&&x<room.x1&&z>room.z0&&z<room.z1)return 'Оптическое хранилище';
 const b=galleryBalcony;if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)return 'Балкон «Полюс»';
 const inside=Object.entries(interiors).find(([,p])=>x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1)?.[0];
 const a=terraceAccess;
 if(!inside&&x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1)return 'Восточная рампа';
 return inside?interiors[inside].label:terrain(x,z)>.51?'Надземный переход':x>30?'Восточный обход':x< -27?'Западный проезд':z< -59?'Северный квартал':z< -12?'Центральный проспект':'Выход со станции 07';
}
function create(initial={},options={}){
 const q=clean(initial),snapshot=()=>clean(q);
 return {snapshot,hiddenCache(x,z,dx,dz){
  if(q.cacheTaken||!cacheAt(x,z,dx,dz))return false;
  const found=q.cacheOpen;
  q.cacheOpen=true;if(found)q.cacheTaken=true;
  options.checkpoint?.(snapshot());return found?'take':'open';
 },readTransit(x,z){
  if(!nearTransit('diagram',x,z))return false;
  if(!q.transit){q.transit='checked';options.checkpoint?.(snapshot());}
  return transitCircuit.clue;
 },switchTransit(line,x,z){
  if(q.transit!=='checked'||!nearTransit('panel',x,z)||line!=='north')return false;
  q.transit='open';options.checkpoint?.(snapshot());return true;
 },collectBranch(id,x,z){
  if(!nearBranch(id,x,z,q))return false;
  q.branchFinds=[...(q.branchFinds??[]),id];options.checkpoint?.(snapshot());return branchFinds[id];
 },unlockDepot(x,z){
  if(q.depotOpen||!nearDepotRelease(x,z))return false;
  q.depotOpen=true;options.checkpoint?.(snapshot());return true;
 },visit(id,x,z){
  const n=landmarks[id];if(!n||Math.hypot(n.x-x,n.z-z)>2.35||Math.abs(terrain(x,z)-terrain(n.x,n.z))>.56)return false;
  const fresh=!q.items.includes(id);if(fresh){q.items.push(id);q.checkpoint=[x,z];options.checkpoint?.(snapshot());}
  return {fresh,...n};
 }};
}
const api={bounds,speed,spawn,squareExit,roads,buildings,interiors,entries,thresholdStyles,transitionAt,transitCircuit,nearTransit,fixtures,terrace,terraceAccess,mallRamps,galleryBalcony,gates,archiveDoor,titanArena,depotShortcut,nearDepotRelease,accessKinds,accessPoints,lockedAccess,polarBeacon,practiceBeam,assayRoom,assayGate,assayBench,assayCase,assayMemo,recoveryBay,inRecovery,partitions,landmarks,branchFinds,nearBranch,hiddenCache,cacheAt,terrain,walk,pass,canEnter,walkOpen,signal,streetAt,clean,create};
host.EdenNightCityRoute=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
