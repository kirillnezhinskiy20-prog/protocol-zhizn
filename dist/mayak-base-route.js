/* Campaign Mayak. Compact but traversable rooms, not the legacy expedition base. */
(function(host){
'use strict';
const spawn=[0,12.42],bounds={x0:-25,x1:25,z0:-56.3,z1:18};
const rooms=[
 {id:'hangar',label:'Транспортный зал',x0:-14.17,x1:14.17,z0:4.85,z1:17.98,h:8.10},
 {id:'spine',label:'Центральная галерея',x0:-6.15,x1:6.15,z0:-41.80,z1:4.85,h:6.32},
 {id:'quarters',label:'Личная комната',x0:-21.22,x1:-6.15,z0:-4.8,z1:4.85,h:3.98},
 {id:'chem',label:'Химическая лаборатория',x0:-21.95,x1:-6.15,z0:-17.63,z1:-4.8,h:4.72},
 {id:'bio',label:'Биологическая лаборатория',x0:-22.54,x1:-6.15,z0:-29.88,z1:-17.63,h:4.68},
 {id:'workshop',label:'Ремонтная мастерская',x0:-23.62,x1:-6.15,z0:-41.8,z1:-29.88,h:5.63},
 {id:'medical',label:'Медицинский отсек',x0:6.15,x1:21.52,z0:-4.8,z1:4.85,h:4.19},
 {id:'armoury',label:'Оружейная',x0:6.15,x1:20.06,z0:-14.78,z1:-4.8,h:4.24},
 {id:'shop',label:'Магазин снабжения',x0:6.15,x1:20.9,z0:-24.61,z1:-14.78,h:4.33},
 {id:'storage',label:'Склад и погрузка',x0:6.15,x1:24.11,z0:-41.8,z1:-24.61,h:6.18},
 {id:'archive',label:'Архив исследований',x0:-23.62,x1:-6.15,z0:-55.98,z1:-41.8,h:4.67},
 {id:'command',label:'Командный центр',x0:-6.15,x1:24.11,z0:-55.98,z1:-41.8,h:7.09}
];
const doors=[
 {id:'hangar',axis:'z',at:4.85,lo:-4.86,hi:4.86},
 {id:'quarters',axis:'x',at:-6.15,lo:-1.55,hi:2.48},
 {id:'chem',axis:'x',at:-6.15,lo:-12.69,hi:-8.02},
 {id:'bio',axis:'x',at:-6.15,lo:-24.94,hi:-20.34},
 {id:'workshop',axis:'x',at:-6.15,lo:-38.94,hi:-32.52},
 {id:'medical',axis:'x',at:6.15,lo:-2.89,hi:1.75},
 {id:'armoury',axis:'x',at:6.15,lo:-12.56,hi:-8.26},
 {id:'shop',axis:'x',at:6.15,lo:-22.17,hi:-17.12},
 {id:'storage',axis:'x',at:6.15,lo:-35.61,hi:-29.23},
 {id:'repairLink',axis:'z',at:-41.8,lo:-17.82,hi:-12.0},
 {id:'command',axis:'z',at:-41.8,lo:-4.56,hi:4.56},
 {id:'archive',axis:'x',at:-6.15,lo:-51.48,hi:-46.77},
 {id:'loadingLink',axis:'z',at:-41.8,lo:12.42,hi:17.72}
];
const items=[
 {id:'airship',kind:'shuttle',x:8.58,z:11.67,w:6.44,d:8.31,h:3.43},
 {id:'dispatch',kind:'travel',x:-8.48,z:7.15,w:1.53,d:1.1,h:1.53},
 {id:'hangarCargo',kind:'container',x:-11.17,z:14.71,w:3.31,d:2.73,h:2.01},
 {id:'galley',kind:'counter',x:-3.86,z:-16.53,w:1.32,d:2.11,h:.98},
 {id:'spineParse',kind:'map',x:2.3,z:-18.66,w:.65,d:.64,h:1.31},
 {id:'bench',kind:'seat',x:4.87,z:-25.3,w:1.29,d:3.53,h:.92},
 {id:'bunk',kind:'bunk',x:-17.39,z:-1.73,w:2.31,d:3.51,h:1.10},
 {id:'closet',kind:'wardrobe',x:-19.7,z:2.82,w:1.91,d:1.21,h:2.53},
 {id:'weaponSlot',kind:'rack',x:-12.7,z:-3.78,w:3.53,d:.82,h:2.11},
 {id:'personalDesk',kind:'terminal',x:-12.37,z:2.46,w:1.56,d:.74,h:1.5},
 {id:'cabinet',kind:'catalog',x:-15.84,z:2.7,w:2.29,d:1.04,h:1.85},
 {id:'chemTable',kind:'chemist',x:-14.5,z:-12.80,w:5.32,d:2.24,h:1.23},
 {id:'hood',kind:'cabinet',x:-20.48,z:-12.11,w:1.61,d:5.27,h:2.49},
 {id:'bioTable',kind:'biology',x:-15.51,z:-22.19,w:4.67,d:2.39,h:1.26},
 {id:'greenhouse',kind:'plants',x:-14.58,z:-27.68,w:7.55,d:2.61,h:2.50},
 {id:'serviceBench',kind:'repair',x:-19.46,z:-36.79,w:4.42,d:2.79,h:1.51},
 {id:'servoDock',kind:'repair',x:-10.69,z:-39.63,w:3.22,d:1.47,h:1.69},
 {id:'wardBed',kind:'bunk',x:15.3,z:-1.30,w:2.25,d:3.46,h:1.18},
 {id:'wardBed2',kind:'bunk',x:18.8,z:-.85,w:2.31,d:3.54,h:1.18},
 {id:'health',kind:'terminal',x:11.66,z:1.70,w:1.61,d:1.13,h:1.49},
 {id:'equipment',kind:'rack',x:17.73,z:-7.48,w:2.81,d:1.44,h:2.42},
 {id:'upgrade',kind:'repair',x:13.12,z:-11.10,w:4.57,d:1.76,h:1.37},
 {id:'seller',kind:'counter',x:13.43,z:-21.43,w:5.07,d:1.27,h:1.22},
 {id:'display',kind:'cabinet',x:18.86,z:-20.53,w:1.39,d:4.81,h:2.39},
 {id:'crateB',kind:'container',x:19.2,z:-36.28,w:4.14,d:3.28,h:2.34},
 {id:'crateC',kind:'container',x:17.34,z:-29.38,w:3.44,d:2.76,h:1.65},
 {id:'machineBay',kind:'container',x:22.64,z:-31.89,w:1.75,d:4.4,h:2.07},
 {id:'records',kind:'catalog',x:-15.21,z:-48.2,w:3.33,d:1.46,h:2.42},
 {id:'archivePartition',kind:'cabinet',x:-21.58,z:-49.88,w:1.58,d:6.48,h:2.56},
 {id:'commandDesk',kind:'terminal',x:9.18,z:-49.47,w:4.12,d:1.43,h:1.33},
 {id:'holoComm',kind:'hologram',x:1.09,z:-51.74,w:4.64,d:3.23,h:2.82},
 {id:'operations',kind:'terminal',x:19.42,z:-52.99,w:2.89,d:1.58,h:1.43}
];
const targets={
 travel:[-7.11,7.17,'Транспортный терминал'],personal:[-12.31,1.52,'Личный терминал'],color:[-18.04,2.4,'Панели костюма'],
 artefacts:[-15.29,1.27,'Защищённое хранилище'],chem:[-14.51,-11.10,'Химический стенд'],bio:[-14.93,-20.56,'Биологический стенд'],
 repair:[-16.5,-35.26,'Мастерская'],ward:[10.17,1.7,'Пост диагностики'],kit:[13.02,-9.41,'Терминал улучшений'],
 shop:[13.48,-20.22,'Пункт снабжения'],storage:[14.85,-33.16,'Складская ведомость'],
 archive:[-14.75,-46.68,'Архив исследований'],command:[8.77,-48.12,'Ретранслятор «Маяка»']
};
const robots=[
 {id:'welder',role:'engineer',name:'РЕМ-12',route:[[-15.98,-36.64],[-15.98,-34.18],[-13.73,-34.18],[-11.47,-36.28],[-11.47,-38.41],[-11.47,-36.28],[-13.73,-34.18],[-15.98,-34.18]],work:[0,4],message:'Проверяю привод грузового шлюза. Сначала закончу ремонт, потом верну платформу в строй.'},
 {id:'analyst',role:'science',name:'АНАЛИТИК-06',route:[[-13.84,-20.32],[-11.13,-20.33],[-10.39,-22.95],[-10.48,-25.17],[-12.68,-25.66],[-10.48,-25.17],[-10.39,-22.95],[-11.13,-20.33]],work:[0,4],message:'Сверяю состояние контрольных культур. Необычные образцы хранятся отдельно.'},
 {id:'medic',role:'medical',name:'МЕД-02',route:[[11.6,2.83],[14.68,2.70],[17.01,2.31],[17.01,.55],[17.01,2.31],[14.68,2.70]],work:[0,3],message:'Пост готов принять пациентов. Палаты пока свободны.'},
 {id:'carrier',role:'transport',name:'ГРУЗ-05',route:[[10.15,-29.85],[12.72,-31.12],[15.07,-31.17],[14.94,-36.05],[14.72,-39.09],[14.94,-36.05],[15.07,-31.17],[12.72,-31.12]],work:[0,4],message:'Контейнеры распределяются по маркировке. Погрузочный коридор должен оставаться свободным.'},
 {id:'patrol',role:'guard',name:'ДОЗОР-08',route:[[1.6,3.8],[5.01,.14],[4.12,-6.58],[4.12,-14.55],[3.49,-21.31],[3.71,-32.86],[2.43,-40.11],[.68,-43.1],[-3.1,-40.14],[-4.74,-32.67],[-5.37,-21.2],[-5.37,-12.52],[-3.67,-4.24]],work:[0,7],message:'База в безопасном режиме. К выходу и обратно можно пройти через транспортный терминал.'}
];
function buildWalls(){
 const out=[];
 for(const a of rooms)for(const [axis,at,s,e] of [['z',a.z0,a.x0,a.x1],['z',a.z1,a.x0,a.x1],['x',a.x0,a.z0,a.z1],['x',a.x1,a.z0,a.z1]]){
  const ds=doors.filter(x=>x.axis===axis&&x.at===at&&x.lo<e&&x.hi>s).sort((a,b)=>a.lo-b.lo);
  const piece=(lo,hi)=>{if(hi-lo<.005)return;const w=hi-lo,u=(hi+lo)*.5;
   const o=out.find(q=>q.axis===axis&&q.at===at&&q.lo===lo&&q.hi===hi);if(o){o.h=Math.max(o.h,a.h);return;}
   out.push({axis,at,lo,hi,x:axis==='x'?at:u,z:axis==='x'?u:at,w:axis==='x'?.29:w,d:axis==='x'?w:.29,h:a.h});
  };
  let p=s;for(const q of ds){piece(p,Math.min(e,q.lo));p=Math.min(e,q.hi);}piece(p,e);
 }
 return out;
}
const walls=buildWalls();
function area(x,z){return rooms.find(q=>q.x0<=x&&x<=q.x1&&q.z0<=z&&z<=q.z1)||null;}
function blocked(x,z,r,q){return Math.abs(q.x-x)<q.w*.5+r&&Math.abs(q.z-z)<q.d*.5+r;}
function pass(x,z,r=.32){return Number.isFinite(x)&&Number.isFinite(z)&&!!area(x,z)&&!walls.some(q=>blocked(x,z,r,q))&&!items.some(q=>blocked(x,z,r,q));}
const terrain=()=>0,walk=(ax,az,x,z,r=.32)=>pass(x,z,r);
const api={spawn,bounds,rooms,doors,walls,items,targets,robots,pass,walk,area,terrain};
host.EdenMayakRoute=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
