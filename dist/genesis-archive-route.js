/* Large but bounded secret archive and the containment gallery below Genesis. */
(function(host){
'use strict';
const spawn=[0,12.2],bounds={x0:-25.8,x1:25.8,z0:-65,z1:16};
const rooms=[
 {id:'archive',label:'Секретный архив',x0:-12.25,x1:12.25,z0:-3.67,z1:15.74,h:5.82},
 {id:'security',label:'Линия доступа',x0:-9.40,x1:9.40,z0:-14.75,z1:-3.67,h:5.12},
 {id:'arena',label:'Зал центральной установки',x0:-25.25,x1:25.25,z0:-46.34,z1:-14.75,h:11.62},
 {id:'portal',label:'Экспериментальный портал',x0:-12.42,x1:12.42,z0:-63.96,z1:-46.34,h:8.25}
];
const doors=[
 {id:'security',axis:'z',at:-3.67,lo:-4.41,hi:4.41},
 {id:'arena',axis:'z',at:-14.75,lo:-4.25,hi:4.25},
 {id:'portal',axis:'z',at:-46.34,lo:-4.75,hi:4.75}
];
const platforms=[
 {id:'left',x0:-18.40,x1:-11.65,z0:-42.49,z1:-18.36,c0:-25.37,c1:-35.71,h:2.41},
 {id:'right',x0:11.65,x1:18.40,z0:-42.49,z1:-18.36,c0:-25.37,c1:-35.71,h:2.41}
];
const boss={x:0,z:-34.31,rail:[-2.0,2.0],r:3.64,height:7.18};
const targets={
 archive:[2.01,3.98,'Терминал секретного архива'],
 architect:[-5.43,-1.23,'Документ «Архитектор»'],
 gate:[.1,-13.21,'Открыть зал установки'],
 start:[.12,-17.28,'Войти в зону сдерживания'],
 left:[-14.89,-30.33,'Стабилизатор А'],
 right:[14.86,-31.79,'Стабилизатор Б'],
 inner:[5.37,-39.38,'Стабилизатор В'],
 vector:[5.98,-52.13,'Доктор Вектор'],
 portal:[.0,-56.91,'Активировать экспериментальный портал'],
 beyond:[.0,-61.01,'Войти в портал']
};
const props=[
 {id:'archiveBench',kind:'terminal',x:2.13,z:2.35,w:4.20,d:1.55,h:1.62},
 {id:'archiveBoard',kind:'archive',x:-5.55,z:-2.91,w:4.90,d:1.36,h:2.98},
 {id:'archiveSideA',kind:'towers',x:-10.81,z:3.4,w:1.33,d:7.31,h:3.87},
 {id:'archiveSideB',kind:'towers',x:10.59,z:1.13,w:1.48,d:5.65,h:3.7},
 {id:'securityRack',kind:'towers',x:-7.7,z:-9.12,w:1.43,d:5.82,h:3.11},
 {id:'arenaLeft1',kind:'machine',x:-6.70,z:-23.18,w:3.25,d:2.69,h:2.11},
 {id:'arenaRight1',kind:'machine',x:6.62,z:-24.38,w:3.49,d:2.62,h:2.22},
 {id:'backLeft',kind:'machine',x:-9.04,z:-40.02,w:2.58,d:3.14,h:2.08},
 {id:'backRight',kind:'machine',x:9.5,z:-39.86,w:2.55,d:2.71,h:1.79},
 {id:'coreBase',kind:'core',x:0,z:boss.z,w:6.4,d:6.53,h:2.12},
 {id:'pillarLeft',kind:'reactor',x:-22.54,z:-35.69,w:2.88,d:4.95,h:7.65},
 {id:'pillarRight',kind:'reactor',x:22.45,z:-26.77,w:3.09,d:4.17,h:7.19},
 {id:'portalConsole',kind:'terminal',x:2.1,z:-57.14,w:1.53,d:1.11,h:1.51},
 {id:'portalRack',kind:'towers',x:-9.22,z:-56.13,w:2.4,d:4.16,h:3.7}
];
const pickups=[
 {id:'aidWest',x:-16.53,z:-34.38,kind:'health',amount:47},
 {id:'aidEast',x:16.68,z:-25.59,kind:'health',amount:39},
 {id:'cell',x:0,z:-21.22,kind:'energy',amount:54}
];
const checkpoint={archive:spawn,gate:[.12,-11.76],fight0:[0,-18.54],fight1:[-2.23,-21.42],fight2:[2.68,-20.4],portal:[2.31,-49.20],crossed:[.0,-61.0]};
function terrain(x,z){
 const p=platforms.find(a=>a.x0<=x&&x<=a.x1&&a.z0<=z&&z<=a.z1);
 if(!p)return 0;
 return p.h*Math.min(1,(p.z1-z)/(p.z1-p.c0),(z-p.z0)/(p.c1-p.z0));
}
function walls(){
 const out=[];
 for(const a of rooms)for(const [axis,at,s,e] of [['z',a.z0,a.x0,a.x1],['z',a.z1,a.x0,a.x1],['x',a.x0,a.z0,a.z1],['x',a.x1,a.z0,a.z1]]){
  const ds=doors.filter(x=>x.axis===axis&&x.at===at&&x.lo<e&&x.hi>s).sort((a,b)=>a.lo-b.lo);
  const piece=(lo,hi)=>{if(hi-lo<.005)return;const w=hi-lo,u=(hi+lo)*.5;
   const o=out.find(q=>q.axis===axis&&q.at===at&&q.lo===lo&&q.hi===hi);if(o){o.h=Math.max(o.h,a.h);return;}
   out.push({axis,at,lo,hi,x:axis==='x'?at:u,z:axis==='x'?u:at,w:axis==='x'?.35:w,d:axis==='x'?w:.35,h:a.h});
  };
  let x=s;for(const q of ds){piece(x,Math.min(e,q.lo));x=Math.min(e,q.hi);}piece(x,e);
 }
 return out;
}
const partitions=walls();
const gates=doors.slice(1).map(a=>({id:a.id,x:(a.lo+a.hi)*.5,z:a.at,w:a.hi-a.lo,d:.32,h:3.95}));
const area=(x,z)=>rooms.find(q=>q.x0<=x&&x<=q.x1&&q.z0<=z&&z<=q.z1)??null;
const b=(x,z,r,q)=>Math.abs(q.x-x)<q.w*.5+r&&Math.abs(q.z-z)<q.d*.5+r;
function pass(x,z,r=.32,access=false,exit=false){
 return Number.isFinite(x)&&Number.isFinite(z)&&!!area(x,z)&&!partitions.some(q=>b(x,z,r,q))&&!props.some(q=>b(x,z,r,q))&&
 !gates.some(q=>(q.id==='arena'?!access:!exit)&&b(x,z,r,q));
}
function walk(ax,az,x,z,r=.32,access=false,exit=false){
 return pass(x,z,r,access,exit)&&Math.abs(terrain(ax,az)-terrain(x,z))<.24;
}
function clearShot(p,q,access,exit){
 const n=Math.max(1,Math.ceil(Math.hypot(p.x-q.x,p.z-q.z)/.18)),poles=[...partitions,...props,...gates.filter(q=>q.id==='arena'?!access:!exit)];
 for(let i=1;i<=n;i++){
  const t=i/n,x=p.x+(q.x-p.x)*t,y=p.y+(q.y-p.y)*t,z=p.z+(q.z-p.z)*t,g=terrain(x,z);
  if(!area(x,z)||y<g+.035||poles.some(q=>q.id!=='coreBase'&&b(x,z,0,q)&&y>=g&&y<=g+q.h))return false;
 }
 return true;
}
const api={spawn,bounds,rooms,doors,gates,area,platforms,boss,targets,props,pickups,checkpoint,partitions,terrain,walk,pass,clearShot};
host.EdenGenesisArchiveRoute=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
