/* Observation corridors, real capsule racks and two sliding emergency gates. */
(function(host){
'use strict';
const bounds={x0:-35,x1:35,z0:-110,z1:18};
const rooms=[
 {id:'entry',name:'Шлюз комплекса',x0:-8.5,x1:8.5,z0:-5.5,z1:17,h:6.34},
 {id:'walkway',name:'Верхняя галерея',x0:-15.2,x1:15.2,z0:-20,z1:-5.5,h:8.27},
 {id:'rackA',name:'Секция А · Жизнеобеспечение',x0:-23.9,x1:23.9,z0:-46.8,z1:-20,h:10.45},
 {id:'rackB',name:'Секция Б · Энергоконтур',x0:-27,x1:27,z0:-73.7,z1:-46.8,h:10.98},
 {id:'rackC',name:'Секция В · Капсулы',x0:-24,x1:24,z0:-91,z1:-73.7,h:10.17},
 {id:'dispatch',name:'Эвакуационный терминал',x0:-13.2,x1:13.2,z0:-107.7,z1:-91,h:8.59}
];
const openings=[
 {z:-5.5,w:8.4},{z:-20,w:10.6},{z:-46.8,w:12.0},{z:-73.7,w:12.0},{z:-91,w:10.3}];
const gates=[{z:-5.5,w:8.4,id:'back'},{z:-91,w:10.3,id:'ward'}];
const spots={
 calibration:{x:4.7,z:-16.1,label:'Калибровка · пустая капсула'},
 lifeA:{x:-7.68,z:-29.57,label:'А‑03 · диагностика'},
 lifeB:{x:11.75,z:-58.04,label:'Б‑08 · диагностика'},
 lifeC:{x:-8.47,z:-78.16,label:'В‑02 · диагностика'},
 supplyA:{x:-23.34,z:-48.48,label:'Резервная линия А'},
 supplyB:{x:18.01,z:-68.91,label:'Резервная линия Б'},
 cargo:{x:10.66,z:-85.9,label:'Стыковка эвакуационной платформы'},
 nodule:{x:-13.67,z:-81.36,label:'Узел биосети Б‑12'},
 terminal:{x:-.5,z:-98.75,label:'Терминал эвакуации'},
 blocked:{x:.08,z:-8.40,label:'Аварийный выход'}
};
const rack=[];
for(const [r,a,count] of [['A',-25.3,12],['B',-52.8,12],['C',-76.3,6]]){
 for(let i=0;i<count;i++){
  const side=i%2?-1:1,band=i>>1;
  rack.push({id:r+i,x:side*(r==='B'?14.8:11.6)+(Math.floor(band/3)%2)*side*5.25,z:a-(band%3)*6.43,patient:true,turn:side*-.49});
 }
}
rack.push({id:'empty',x:6.9,z:-16.85,patient:false,turn:-.48});
const anchors={lifeA:{x:-10.6,z:-29.75},lifeB:{x:14.94,z:-58.91},lifeC:{x:-11.65,z:-77.95}};
for(const [id,index] of [['lifeA',3],['lifeB',14],['lifeC',25]])Object.assign(rack[index],anchors[id],{named:id});
const fixtures=[
 {kind:'power',x:-23.48,z:-50.75,w:2.55,d:2.29,h:3.72},
 {kind:'power',x:21.75,z:-68.58,w:3.3,d:2.57,h:4.60},
 {kind:'cargo',x:14.36,z:-86.4,w:3.49,d:2.34,h:2.4},
 {kind:'terminal',x:-.46,z:-100.47,w:4.58,d:1.04,h:1.62},
 {kind:'root',x:-16.08,z:-81.36,w:2.02,d:3.54,h:4.55},
 {kind:'cargo',x:-6.16,z:-95.47,w:2.50,d:2.17,h:1.89},
 {kind:'cargo',x:7.6,z:-103.96,w:2.96,d:2.27,h:2.52}
];
const room=(x,z)=>rooms.find(q=>x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1);
function terrain(x,z){
 const t=Math.max(0,Math.min(1,(z+22)/20));return 1.65*t*t*(3-2*t);
}
const spans=[];
for(const a of rooms){
 for(const axis of ['x','z'])for(const at of [a[axis+'0'],a[axis+'1']]){
  const other=axis==='x'?'z':'x',lo=a[other+'0'],hi=a[other+'1'];
  const holes=axis==='z'?openings.filter(o=>Math.abs(o.z-at)<.01):[];
  let u=lo;
  for(const g of holes){spans.push({axis,at,lo:u,hi:-g.w*.5,room:a.id});u=g.w*.5;}
  spans.push({axis,at,lo:u,hi,room:a.id});
 }
}
function pass(x,z,r=.36,locked=false){
 if(!room(x,z)||z<-107+r)return false;
 if(locked&&z>-5.5-r-.13&&z< -5.5+r+.13&&Math.abs(x)<4.4)return false;
 if(rack.some(p=>((x-p.x)/(1.46+r))**2+((z-p.z)/(1.52+r))**2<1))return false;
 if(fixtures.some(q=>Math.abs(x-q.x)<q.w*.5+r&&Math.abs(z-q.z)<q.d*.5+r))return false;
 return !spans.some(a=>{const t=a.axis==='z'?z:x,v=a.axis==='z'?x:z;return Math.abs(t-a.at)<r+.12&&v+r>a.lo&&v-r<a.hi;});
}
function walk(x,z,nx,nz,r=.36,locked=false){
 if(pass(nx,nz,r,locked))return [nx,nz];
 if(pass(nx,z,r,locked))return [nx,z];
 if(pass(x,nz,r,locked))return [x,nz];
 return [x,z];
}
const api={bounds,rooms,openings,gates,spots,rack,fixtures,room,spans,terrain,pass,walk,spawn:[0,12.5],sealed:[-.46,-95.31]};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenCapsuleComplexRoute=api;
})(typeof globalThis==='undefined'?window:globalThis);
