/* Landing hillside, autonomous expedition camp and its service branches. */
(function(host){
'use strict';
const spawn=[0,17.1],bounds={x0:-36,x1:37,z0:-71,z1:24};
const rooms=[
 {id:'approach',label:'Подход по гребню',x0:-18.5,x1:19,z0:-6.2,z1:24,h:0},
 {id:'yard',label:'Двор экспедиции',x0:-30,x1:30,z0:-34,z1:-6.2,h:0},
 {id:'hall',label:'Командный модуль',x0:-10,x1:10,z0:-51,z1:-34,h:5.86},
 {id:'clinic',label:'Биосенсорный модуль',x0:10,x1:31,z0:-51.5,z1:-34,h:5.66},
 {id:'workshop',label:'Полевая мастерская',x0:-31,x1:-10,z0:-50.5,z1:-34,h:6.25},
 {id:'lock',label:'Разведывательный тамбур',x0:-8,x1:8,z0:-70,z1:-51,h:6.1}
];
const openings=[
 {axis:'z',at:-6.2,lo:-4.6,hi:4.6}, {axis:'z',at:-34,lo:-4.1,hi:4.1},
 {axis:'z',at:-34,lo:-22.1,hi:-17.9},{axis:'z',at:-34,lo:17.9,hi:22.1},
 {axis:'z',at:-51,lo:-3.3,hi:3.3}
];
const stops={
 scanner:{x:1.75,z:9.55,label:'Автоматический сторожевой датчик'},
 commander:{x:1.4,z:-44.9,label:'ОРИОН-12'},
 biosense:{x:21.35,z:-45.55,label:'Стенд биологической сети'},
 relay:{x:13.9,z:-42.3,label:'Пассивный датчик'},
 repair:{x:-22.6,z:-40.1,label:'Инженерный робот'},
 archive:{x:-17.15,z:-45.7,label:'Журнал экспедиции'},
 locker:{x:3.9,z:-55.1,label:'Защищённый комплект'},
 pulse:{x:0,z:-60.25,label:'Голографическая мишень'},
 field:{x:-.1,z:-66.22,label:'Разведывательный шлюз'}
};
const props=[
 {kind:'rock',x:-9.73,z:13.8,w:7.2,d:6.8,h:4.18}, {kind:'rock',x:10.22,z:5.4,w:6.1,d:8.1,h:5.26},
 {kind:'rack',x:-23.63,z:-14.8,w:7.5,d:4.7,h:4.73},{kind:'probe',x:22,z:-18.1,w:6.6,d:4.3,h:6.3},
 {kind:'cargo',x:-9.2,z:-25.2,w:6.1,d:3.1,h:3.06},{kind:'cargo',x:9.3,z:-26.3,w:4.5,d:3.0,h:2.55},
 {kind:'screen',x:1.5,z:-48.33,w:6.6,d:1.59,h:4.21},{kind:'shelf',x:-7.62,z:-42.31,w:2.4,d:6.7,h:3.16},
 {kind:'shelf',x:26.52,z:-45.5,w:2.99,d:8.7,h:3.71},{kind:'control',x:21.32,z:-47.71,w:4.9,d:1.58,h:1.72},
 {kind:'control',x:-23.2,z:-42.25,w:5.8,d:2.2,h:1.92},{kind:'shelf',x:-25.89,z:-47.81,w:3.1,d:3.1,h:4.48},
 {kind:'cargo',x:5.89,z:-54.73,w:2.8,d:3.3,h:2.61}
];
const patrols=[
 {id:'lumen',kind:'service',loop:[[-20,-21],[-13,-18],[-7,-23],[-15,-26]],pace:1.61},
 {id:'picket',kind:'guard',loop:[[22,-10],[17,-20],[22,-26],[25,-29]],pace:1.27},
 {id:'repairer',kind:'repair',loop:[[-23.2,-40.38],[-19.8,-40.06],[-18.4,-45.04],[-21.08,-45.6]],pace:.75}
];
const room=(x,z)=>rooms.find(q=>x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1);
function terrain(x,z){return z<-6.2?0:Math.min(1.82,Math.max(0,(z+6.2)*.061))+.124*Math.sin(x*.71)*Math.min(1,(z+6.2)/5);}
const spans=[];
for(const q of rooms){
 for(const axis of ['x','z'])for(const at of [q[axis+'0'],q[axis+'1']]){
  const other=axis==='x'?'z':'x',lo=q[other+'0'],hi=q[other+'1'];
  const holes=openings.filter(o=>o.axis===axis&&o.at===at&&o.lo>lo&&o.hi<hi).sort((a,b)=>a.lo-b.lo);
  let u=lo;
  for(const g of holes){spans.push({axis,at,lo:u,hi:g.lo,room:q.id});u=g.hi;}
  spans.push({axis,at,lo:u,hi,room:q.id});
 }
}
function pass(x,z,r=.37,permissions={}){
 if(!room(x,z)||props.some(a=>Math.abs(x-a.x)<a.w*.5+r&&Math.abs(z-a.z)<a.d*.5+r))return false;
 if(!permissions.entry&&Math.abs(z+6.2)<r+.15)return false;
 if(!permissions.lab&&Math.abs(z+51)<r+.15&&Math.abs(x)<4)return false;
 return !spans.some(a=>{const t=a.axis==='z'?z:x,v=a.axis==='z'?x:z;return Math.abs(t-a.at)<r+.10&&v+r>a.lo&&v-r<a.hi;});
}
function walk(x,z,nx,nz,r,permissions){
 if(pass(nx,nz,r,permissions))return [nx,nz];
 if(pass(nx,z,r,permissions))return [nx,z];
 if(pass(x,nz,r,permissions))return [x,nz];
 return [x,z];
}
const api={spawn,bounds,rooms,openings,spans,room,stops,props,patrols,terrain,pass,walk};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenOrionExpeditionRoute=api;
})(typeof globalThis==='undefined'?window:globalThis);
