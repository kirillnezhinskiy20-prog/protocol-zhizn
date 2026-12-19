/* Post-evacuation medical wing physically separated from active base systems. */
(function(host){
'use strict';
const bounds={x0:-32,x1:32,z0:-65,z1:12};
const rooms=[
 {id:'dock',name:'Приёмная экспедиции',x0:-12,x1:12,z0:-6,z1:12,h:6.16},
 {id:'ward',name:'Медицинское крыло «Маяка»',x0:-25,x1:25,z0:-39,z1:-6,h:8.28},
 {id:'seventh',name:'Наблюдательная С‑07',x0:-17,x1:17,z0:-51,z1:-39,h:5.94},
 {id:'radio',name:'Пост дальней связи',x0:-21,x1:21,z0:-65,z1:-51,h:7.09}
];
const openings=[{z:-6,w:8.6},{z:-39,w:10.1},{z:-51,w:10.7}],gates=[];
const rack=[];
for(let n=0;n<29;n++){
 const side=n%2?-1:1,band=n>>1,col=band%3,row=Math.floor(band/3);
 rack.push({id:'m'+n,x:side*(8.1+col*5.45),z:-11.3-row*5.41,patient:true,turn:-side*.22});
}
rack.push({id:'seventh',x:3.85,z:-45.81,patient:true,named:'lifeC',turn:-.5});
const spots={
 iris:{x:-2.93,z:-9.48,label:'ИРИС‑04 · список эвакуации'},
 seventh:{x:1.55,z:-44.63,label:'Капсула С‑07'},
 signal:{x:1.67,z:-57.92,label:'Пост дальней связи'},
 archive:{x:13.05,z:-58.96,label:'Расширенный научный архив'},
 exit:{x:.08,z:5.76,label:'Переход в основную часть «Маяка»'}
};
const fixtures=[
 {kind:'power',x:-6.45,z:-10.44,w:2.59,d:2.09,h:2.84},
 {kind:'terminal',x:1.67,z:-59.12,w:4.08,d:1.01,h:1.47},
 {kind:'terminal',x:14.71,z:-59.1,w:1.23,d:2.97,h:1.58},
 {kind:'cargo',x:-12.85,z:-41.48,w:2.78,d:3.13,h:1.65},
 {kind:'cargo',x:-8.05,z:3.2,w:2.33,d:2.25,h:2.77}
];
const room=(x,z)=>rooms.find(q=>x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1),terrain=()=>0;
const spans=[];
for(const a of rooms)for(const axis of ['x','z'])for(const at of [a[axis+'0'],a[axis+'1']]){
 const k=axis==='x'?'z':'x',lo=a[k+'0'],hi=a[k+'1'],gap=axis==='z'?openings.find(q=>q.z===at):null;
 if(gap)spans.push({axis,at,lo,hi:-gap.w*.5,room:a.id},{axis,at,lo:gap.w*.5,hi,room:a.id});
 else spans.push({axis,at,lo,hi,room:a.id});
}
function pass(x,z,r=.36){
 if(!room(x,z)||rack.some(p=>((x-p.x)/(1.46+r))**2+((z-p.z)/(1.52+r))**2<1)||fixtures.some(q=>Math.abs(x-q.x)<q.w*.5+r&&Math.abs(z-q.z)<q.d*.5+r))return false;
 return !spans.some(a=>{const t=a.axis==='z'?z:x,v=a.axis==='z'?x:z;return Math.abs(t-a.at)<r+.12&&v+r>a.lo&&v-r<a.hi;});
}
function walk(x,z,nx,nz,r=.36){if(pass(nx,nz,r))return [nx,nz];if(pass(nx,z,r))return [nx,z];if(pass(x,nz,r))return [x,nz];return [x,z];}
const api={bounds,rooms,openings,gates,spots,rack,fixtures,room,spans,terrain,pass,walk,spawn:[0,8.75],free:[0,-55.72]};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenMayakEpilogueRoute=api;
})(typeof globalThis==='undefined'?window:globalThis);
