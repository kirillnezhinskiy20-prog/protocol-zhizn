/* Fictional underground complex, separate playable segment with genuine openings and persisted visits. */
(function(host){
'use strict';
const spawn=[.27,9.37],bounds={x0:-25,x1:25,z0:-68.39,z1:17.2};
const rooms=[
 {id:'pad',label:'Площадка прибытия',x0:-15.3,x1:15.3,z0:-2.42,z1:16.68,h:8.39},
 {id:'lobby',label:'Предшлюзовой зал',x0:-11.2,x1:11.2,z0:-14.50,z1:-2.42,h:6.14},
 {id:'link',label:'Переход А',x0:-6.72,x1:6.72,z0:-26.43,z1:-14.50,h:5.11},
 {id:'control',label:'Лабораторный контур',x0:-12.50,x1:12.50,z0:-41.13,z1:-26.43,h:6.49},
 {id:'west',label:'Смотровая и капсулы',x0:-22.17,x1:-12.50,z0:-40.56,z1:-27.28,h:5.61},
 {id:'east',label:'Резервная галерея',x0:12.50,x1:22.54,z0:-40.9,z1:-26.73,h:5.28},
 {id:'crossover',label:'Нижний центральный переход',x0:-6.42,x1:6.42,z0:-50.92,z1:-41.13,h:4.75},
 {id:'labBio',label:'Крыло Б · биологический узел',x0:-22.17,x1:-6.42,z0:-61.50,z1:-41.13,h:5.55},
 {id:'labCrystal',label:'Крыло С · кристаллография',x0:6.42,x1:22.54,z0:-61.50,z1:-41.13,h:5.42},
 {id:'labMembrane',label:'Крыло М · мембранный контур',x0:-6.42,x1:6.42,z0:-67.92,z1:-50.92,h:6.29}
];
const doors=[
 {id:'arrival',axis:'z',at:-2.42,lo:-4.51,hi:4.51},
 {id:'gate',axis:'z',at:-14.50,lo:-4.33,hi:4.33},
 {id:'control',axis:'z',at:-26.43,lo:-4.84,hi:4.84},
 {id:'west',axis:'x',at:-12.50,lo:-34.84,hi:-29.57},
 {id:'east',axis:'x',at:12.50,lo:-35.28,hi:-30.18},
 {id:'lower',axis:'z',at:-41.13,lo:-4.17,hi:4.17},
 {id:'labBio',axis:'x',at:-6.42,lo:-48.96,hi:-45.45},
 {id:'labCrystal',axis:'x',at:6.42,lo:-48.96,hi:-45.30},
 {id:'labMembrane',axis:'z',at:-50.92,lo:-2.81,hi:2.81}
];
const items=[
 {kind:'vehicle',id:'transport',x:-8.46,z:8.86,w:4.84,d:7.85,h:3.34},
 {kind:'supply',id:'arrivalCrates',x:10.81,z:-.46,w:3.41,d:2.63,h:2.1},
 {kind:'terminal',id:'entryTerminal',x:6.90,z:-10.44,w:1.55,d:1.17,h:1.65},
 {kind:'supply',id:'leftPallet',x:-6.69,z:-9.46,w:2.18,d:3.15,h:1.64},
 {kind:'broken',id:'spillA',x:-3.86,z:-21.39,w:1.49,d:2.49,h:1.19},
 {kind:'rack',id:'ventA',x:5.85,z:-24.16,w:1.08,d:2.69,h:2.71},
 {kind:'capsule',id:'cap1',x:-18.64,z:-30.60,w:2.95,d:2.61,h:2.86},
 {kind:'capsule',id:'cap2',x:-17.87,z:-37.98,w:3.35,d:2.68,h:3.21},
 {kind:'capsule',id:'cap3',x:-8.88,z:-38.45,w:2.74,d:2.46,h:3.12},
 {kind:'capsule',id:'cap4',x:17.91,z:-38.67,w:2.61,d:2.41,h:2.88},
 {kind:'terminal',id:'controlScan',x:-8.93,z:-31.89,w:1.43,d:.87,h:1.55},
 {kind:'broken',id:'downed',x:3.88,z:-31.43,w:1.43,d:3.40,h:.84},
 {kind:'supply',id:'eastStorage',x:19.1,z:-28.63,w:2.76,d:2.10,h:2.13},
 {kind:'rack',id:'lowerCool',x:4.44,z:-45.34,w:1.60,d:2.31,h:2.83},
 {kind:'counter',id:'lowerConsole',x:-3.63,z:-49.42,w:2.45,d:1.10,h:1.28}
];
const researchFixtures=[
 {id:'bioConsole',kind:'bioConsole',x:-14.08,z:-54.61,w:6.25,d:1.75,h:1.24},
 {id:'bioRack',kind:'bioRack',x:-18.64,z:-55.44,w:2.60,d:4.15,h:1.9},
 {id:'bioChamber',kind:'specimen',x:-14.83,z:-59.18,w:4.45,d:2.69,h:2.45},
 {id:'crystalConsole',kind:'crystalConsole',x:14.42,z:-54.78,w:6.07,d:1.89,h:1.24},
 {id:'crystalRack',kind:'crystalRack',x:18.85,z:-56.44,w:2.36,d:3.88,h:2.22},
 {id:'crystalChamber',kind:'specimen',x:12.03,z:-58.67,w:3.64,d:2.29,h:2.48},
 {id:'membraneConsole',kind:'membraneConsole',x:.13,z:-60.64,w:6.06,d:1.89,h:1.23},
 {id:'membraneRackA',kind:'membraneRack',x:-4.98,z:-61.25,w:1.71,d:4.77,h:2.14},
 {id:'membraneRackB',kind:'membraneRack',x:4.98,z:-62.44,w:1.69,d:3.56,h:2.14},
 {id:'membraneChamber',kind:'specimen',x:.23,z:-65.69,w:4.16,d:2.04,h:2.16}
];
items.push(...researchFixtures);
const locked=new Set(['labBio','labCrystal','labMembrane']);
const gates=doors.filter(x=>x.id==='gate'||locked.has(x.id)).map(q=>{
 const mid=(q.lo+q.hi)*.5,w=q.hi-q.lo,is=q.axis==='x';
 return {...q,x:is?q.at:mid,z:is?mid:q.at,w:is?.31:w,d:is?w:.31,h:3.54};
});
const zones={
 iris:[5.47,7.89,'Связь с «Маяком»'],gate:[5.47,-10.51,'Пульт грузовых ворот'],
 scan:[-5.62,-30.47,'Сканировать органическое волокно'],pod:[-17.26,-34.24,'Осмотреть медицинские капсулы'],
 cable:[15.45,-33.5,'Сканировать повреждённую панель'],wing:[-2.52,-47.44,'Получить допуск в лаборатории']
};
const companions={
 atlas:[[4.41,6.51],[3.77,-1.23],[2.98,-8.08],[1.68,-13.08],[1.87,-21.5],[1.52,-27.86],[2.51,-33.93],[1.64,-40.17],[.53,-45.79]],
 vector:[[-2.63,6.09],[-2.74,-1.12],[-3.26,-7.52],[-2.02,-13.18],[-1.53,-21.45],[-1.63,-28.43],[-3.67,-32.32],[-3.33,-39.09],[-2.45,-44.3]]
};
const tendrils=[
 {x:-5.85,y:1.69,z:-20.81,side:1,span:3.45,s:61140},
 {x:5.97,y:2.76,z:-24.98,side:-1,span:4.31,s:42131},
 {x:-8.36,y:1.95,z:-32.54,side:1,span:4.67,s:75516},
 {x:-13.49,y:2.65,z:-35.39,side:1,span:5.38,s:82919},
 {x:14.11,y:1.97,z:-32.93,side:-1,span:4.49,s:95214},
 {x:8.26,y:2.81,z:-38.36,side:-1,span:3.62,s:74539},
 {x:5.76,y:2.28,z:-45.5,side:-1,span:3.47,s:84627},
 {x:-5.68,y:2.34,z:-46.63,side:1,span:3.35,s:36692}
];
function sections(){
 const out=[];
 for(const a of rooms)for(const [axis,at,s,e] of [['z',a.z0,a.x0,a.x1],['z',a.z1,a.x0,a.x1],['x',a.x0,a.z0,a.z1],['x',a.x1,a.z0,a.z1]]){
  const ds=doors.filter(x=>x.axis===axis&&x.at===at&&x.lo<e&&x.hi>s).sort((a,b)=>a.lo-b.lo);
  const piece=(lo,hi)=>{if(hi-lo<.005)return;const w=hi-lo,u=(hi+lo)*.5;
   const o=out.find(q=>q.axis===axis&&q.at===at&&q.lo===lo&&q.hi===hi);if(o){o.h=Math.max(o.h,a.h);return;}
   out.push({axis,at,lo,hi,x:axis==='x'?at:u,z:axis==='x'?u:at,w:axis==='x'?.32:w,d:axis==='x'?w:.32,h:a.h});
  };
  let p=s;for(const q of ds){piece(p,Math.min(e,q.lo));p=Math.min(e,q.hi);}piece(p,e);
 }
 return out;
}
const walls=sections(),activeRooms=rooms.filter(q=>!locked.has(q.id));
const area=(x,z)=>rooms.find(q=>q.x0<=x&&x<=q.x1&&q.z0<=z&&z<=q.z1)??null;
const b=(x,z,r,q)=>Math.abs(q.x-x)<q.w*.5+r&&Math.abs(q.z-z)<q.d*.5+r;
function pass(x,z,r=.32,unlocked=false,research=false){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!area(x,z))return false;
 return !walls.some(q=>b(x,z,r,q))&&!items.some(q=>b(x,z,r,q))&&!gates.some(q=>(q.id==='gate'?!unlocked:!research)&&b(x,z,r,q));
}
const terrain=()=>0,walk=(ax,az,x,z,r=.32,gate=false,research=false)=>pass(x,z,r,gate,research);
const api={spawn,bounds,rooms,activeRooms,doors,walls,items,researchFixtures,gates,zones,companions,tendrils,area,pass,walk,terrain};
host.EdenGenesisRoute=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
