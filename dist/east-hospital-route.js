/* East hospital: branching rooms, welded door openings and viewable misted glass. */
(function(host){
'use strict';
const spawn=[0,5.67],bounds={x0:-19.7,x1:19.7,z0:-47.94,z1:11.34};
const rooms=[
 {id:'reception',label:'Приёмная',x0:-12.25,x1:12.25,z0:-4.7,z1:9.78,h:4.84},
 {id:'hall',label:'Клинический коридор',x0:-3.22,x1:3.22,z0:-33.5,z1:-4.7,h:4.02},
 {id:'wards',label:'Палаты',x0:-17.53,x1:-3.22,z0:-18.18,z1:-6.72,h:4.47},
 {id:'diag',label:'Диагностика',x0:3.22,x1:16.87,z0:-18.54,z1:-6.43,h:4.42},
 {id:'surgery',label:'Операционная',x0:-18.55,x1:-3.22,z0:-33.5,z1:-18.18,h:4.82},
 {id:'biology',label:'Биологическая лаборатория',x0:3.22,x1:18.28,z0:-33.5,z1:-18.54,h:4.64},
 {id:'archives',label:'Архив наблюдений',x0:-12.24,x1:12.5,z0:-46.60,z1:-33.5,h:4.33}
];
const doors=[
 {id:'lobbyHall',axis:'z',at:-4.7,lo:-2.42,hi:2.42},
 {id:'wards',axis:'x',at:-3.22,lo:-13.21,hi:-9.03},
 {id:'diag',axis:'x',at:3.22,lo:-14.17,hi:-9.66},
 {id:'surgery',axis:'x',at:-3.22,lo:-27.31,hi:-23.34},
 {id:'biology',axis:'x',at:3.22,lo:-27.52,hi:-22.86},
 {id:'archives',axis:'z',at:-33.5,lo:-2.51,hi:2.51},
 {id:'medicine',axis:'z',at:-18.18,lo:-13.34,hi:-9.76},
 {id:'innerLab',axis:'z',at:-18.54,lo:9.61,hi:13.21}
];
const fixtures=[
 {id:'desk',kind:'reception',x:4.13,z:.13,w:5.48,d:1.75,h:1.15},
 {id:'admit',kind:'terminal',x:-4.41,z:1.73,w:.85,d:.61,h:1.41},
 {id:'benchA',kind:'seats',x:-8.5,z:5.85,w:4.47,d:1.10,h:1.07},
 {id:'benchB',kind:'seats',x:8.07,z:5.86,w:4.39,d:1.11,h:1.07},
 {id:'medicalKiosk',kind:'terminal',x:-6.68,z:-2.95,w:1.27,d:.63,h:1.52},
 {id:'wardA',kind:'bed',x:-13.72,z:-10.63,w:2.24,d:3.49,h:1.17},
 {id:'wardB',kind:'bed',x:-8.13,z:-10.45,w:2.23,d:3.49,h:1.17},
 {id:'wardC',kind:'bed',x:-15.25,z:-15.51,w:2.26,d:3.51,h:1.17},
 {id:'wardCart',kind:'cart',x:-7.18,z:-15.40,w:1.07,d:1.40,h:.97},
 {id:'diagnoser',kind:'diagnostic',x:12.02,z:-13.56,w:4.64,d:4.04,h:2.31},
 {id:'diagScreen',kind:'terminal',x:8.67,z:-10.1,w:1.2,d:.69,h:1.44},
 {id:'op',kind:'surgery',x:-12.52,z:-25.55,w:2.52,d:4.12,h:1.33},
 {id:'opCart',kind:'cart',x:-6.99,z:-25.22,w:1.42,d:1.13,h:1.40},
 {id:'wash',kind:'cabinet',x:-17.11,z:-26.15,w:1.36,d:5.54,h:2.15},
 {id:'scope',kind:'microscope',x:11.55,z:-28.57,w:5.06,d:1.94,h:1.38},
 {id:'samples',kind:'samples',x:14.94,z:-23.8,w:3.69,d:2.02,h:1.45},
 {id:'archiveVault',kind:'archive',x:0,z:-42.26,w:5.72,d:1.56,h:2.78},
 {id:'arcWest',kind:'cabinet',x:-8.56,z:-40.93,w:1.37,d:4.85,h:2.70},
 {id:'arcEast',kind:'cabinet',x:9.01,z:-41.13,w:1.43,d:4.7,h:2.70}
];
const interaction={
 iris:[1.71,1.72,'ИРИС-04'],scope:[11.26,-26.96,'Микроскопия'],archive:[2.37,-40.79,'Архивный образец Б-08'],
 kit:[3.66,1.52,'Медицинский комплект'],scanner:[4.55,1.51,'Научный сканер'],exit:[.04,-45.42,'Выход к «Маяку»'],
 scanWard:[-10.89,-9.16,'Статус палаты'],scanDiag:[10.48,-10.51,'Панель диагностики'],scanArt:[-5.17,-40.11,'Архивный маркер']
};
const iris=[ [3.58,-1.31],[4.8,-1.91],[2.0,-2.16],[-1.95,-3.18],[-1.51,-7.47],[-1.6,-11.5],[-4.8,-11.55],[-5.19,-13.53],[-9.85,-13.53],[-5.19,-13.53],[-4.8,-11.55],[-1.6,-11.5],[-1.51,-7.47],[-1.95,-3.18],[1.22,-1.70],[3.58,-1.31] ];
function partitions(){
 const edges=[];
 for(const a of rooms){
  for(const [axis,at,s,e] of [['z',a.z0,a.x0,a.x1],['z',a.z1,a.x0,a.x1],['x',a.x0,a.z0,a.z1],['x',a.x1,a.z0,a.z1]]){
   const spans=doors.filter(x=>x.axis===axis&&x.at===at&&x.lo<e&&x.hi>s).sort((a,b)=>a.lo-b.lo);
   const add=(l,h)=>{if(h-l<.012)return;const w=h-l,u=(h+l)*.5;
    const duplicate=edges.find(o=>o.axis===axis&&o.at===at&&o.lo===l&&o.hi===h);
    if(duplicate){duplicate.h=Math.max(duplicate.h,a.h);return;}
    edges.push({axis,at,lo:l,hi:h,z:axis==='x'?u:at,x:axis==='x'?at:u,w:axis==='x'?.29:w,d:axis==='x'?w:.29,h:a.h});
   };
   let p=s;for(const q of spans){add(p,Math.min(e,q.lo));p=Math.min(e,q.hi);}add(p,e);
  }
 }
 return edges;
}
const edges=partitions();
function area(x,z,r=.001){return rooms.find(a=>x>=a.x0-r&&x<=a.x1+r&&z>=a.z0-r&&z<=a.z1+r);}
function pass(x,z,r=.32,unlocked=false){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!area(x,z))return false;
 const blocked=(p)=>Math.abs(p.x-x)<p.w*.5+r&&Math.abs(p.z-z)<p.d*.5+r;
 return !edges.some(blocked)&&!fixtures.some(blocked)&&(unlocked||!(Math.abs(z+33.5)<.2+r&&Math.abs(x)<2.57+r));
}
const terrain=()=>0,walk=(ax,az,x,z,r=.32,unlocked=false)=>pass(x,z,r,unlocked);
const api={spawn,bounds,rooms,doors,edges,fixtures,interaction,iris,area,pass,walk,terrain};
host.EdenEastHospitalRoute=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
