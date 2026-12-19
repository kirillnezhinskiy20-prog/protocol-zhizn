/* Habitation deck layout and the deterministic evidence state of surveillance 04. */
(function(host){
'use strict';
const zones=Object.freeze({
 dock:{x0:-4,x1:4,z0:-4,z1:6,label:'Шлюз жилого сектора'},
 spine:{x0:-3,x1:3,z0:-35,z1:-4,label:'Жилой коридор'},
 galley:{x0:-14,x1:-3,z0:-17,z1:-5,label:'Столовая экипажа'},
 lounge:{x0:3,x1:13,z0:-18,z1:-7,label:'Комната отдыха'},
 cabinA:{x0:-10,x1:-3,z0:-25,z1:-19,label:'Каюта 08'},
 cabinB:{x0:3,x1:10,z0:-26,z1:-19,label:'Каюта 12'},
 cabinC:{x0:-10,x1:-3,z0:-34,z1:-26,label:'Каюта 17'},
 watch:{x0:-8,x1:8,z0:-46,z1:-35,label:'Пост наблюдения'},
 archive:{x0:-4,x1:4,z0:-53,z1:-46,label:'Архив экипажа'}
});
const edges=[
 ['dock','spine','z',-4,-2,2],
 ['spine','galley','x',-3,-14,-9],
 ['spine','lounge','x',3,-15,-11],
 ['spine','cabinA','x',-3,-23.4,-21.4],
 ['spine','cabinB','x',3,-23.6,-21.6],
 ['spine','cabinC','x',-3,-31.2,-28.9],
 ['spine','watch','z',-35,-2.14,2.14],
 ['watch','archive','z',-46,-1.85,1.85]
];
const fixtures=[
 {id:'counter',x:-12.85,z:-10.7,w:1.55,d:9.6,h:1.26},
 ...[-8.5,-12.5].map(z=>({id:'mess'+z,x:-8.32,z,w:3.34,d:1.21,h:.84})),
 {id:'vending',x:11.95,z:-8.2,w:1.25,d:1.14,h:1.95},
 {id:'sofa',x:10.8,z:-15.95,w:3.09,d:1.18,h:.86},
 {id:'planter',x:4.08,z:-8.15,w:1.03,d:.84,h:.77},
 {id:'table',x:8.7,z:-12.3,w:1.55,d:1.09,h:.59},
 {id:'bed08',x:-8.85,z:-21.44,w:1.30,d:2.48,h:.68},
 {id:'desk08',x:-5.05,z:-24.24,w:2.32,d:1.02,h:1.04},
 {id:'bed12',x:8.86,z:-21.33,w:1.27,d:2.5,h:.65},
 {id:'desk12',x:6.25,z:-25.30,w:2.55,d:.91,h:.97},
 {id:'bed17',x:-8.82,z:-28.05,w:1.34,d:2.45,h:.66},
 {id:'desk17',x:-6.53,z:-33.08,w:2.12,d:1.1,h:.94},
 {id:'dispatch',x:.1,z:-42.34,w:3.87,d:1.31,h:1.24},
 {id:'records',x:6.13,z:-43.4,w:1.7,d:3.09,h:1.88},
 {id:'storage',x:-6.7,z:-43.0,w:1.45,d:3.41,h:1.89},
 {id:'resCabinet',x:-2.65,z:-51.22,w:1.63,d:1.03,h:1.27},
 {id:'resBench',x:1.33,z:-51.12,w:2.96,d:1.10,h:1.19},
 {id:'commandLift',x:.01,z:-52.70,w:1.52,d:.28,h:2.63}
];
const stations=Object.freeze({
 needle:{x:-7.02,z:-11.12,label:'Чашка сменного инженера',log:'Посуду оставили посреди перекуса. На крышке дата: 01.10.2089.'},
 family:{x:-4.55,z:-23.19,label:'Семейный рисунок · каюта 08',log:'«Мама, я нарисовал твой корабль. Тут столько окон, чтобы звёзд хватило всем».'},
 letter:{x:-5.92,z:-32.08,label:'Незаконченное сообщение · каюта 17',log:'«Спущусь на пересменку в столовую. За занятиями по связи вернусь минут через десять». Черновик, не отправлено.'},
 board:{x:4.5,z:-24.03,label:'График дежурств · каюта 12',log:'02:50 — первая смена, лаборатория; 03:15 — перерыв; 03:30 — проверка датчиков.'},
 film:{x:.78,z:-41.30,label:'Камера 04 · запись столовой'},
 archive:{x:0,z:-45.29,label:'Служебный архив'},
 pickup:{x:-2.64,z:-50.29,label:'Контейнер · С-01 «Резонанс»'},
 resonance:{x:1.35,z:-50.14,label:'Стенд анализа С-01'},
 command:{x:.01,z:-52.17,label:'Лифт · центр управления'}
});
const optional=['needle','family','letter','board'];
function form(layout,{archiveOpen=false}={}){
 const walls=layout.wallSegments(zones,edges);
 const gate={x:0,z:-46,w:3.7,d:.28,h:3.7,id:'archiveGate'};
 const chairBounds=fixtures.flatMap(({id,x,z,d})=>{
  if(id.startsWith('mess'))return [-1,1].flatMap(a=>[-1,1].map(side=>({x:x+side*.71,z:z+a*.96,w:.51,d:.49})));
  if(id.startsWith('desk')||id==='dispatch')return [{x:x-.15,z:z+d*.66,w:.50,d:.48}];
  return [];
 });
 const colliders=[...walls,...fixtures,...chairBounds],closed=[...colliders,gate];
 function pass(x,z,clearance=.31){
  return Number.isFinite(x)&&Number.isFinite(z)&&Object.values(zones).some(q=>x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1)&&!(archiveOpen?colliders:closed).some(p=>Math.abs(p.x-x)<p.w/2+clearance&&Math.abs(p.z-z)<p.d/2+clearance);
 }
 return {zones,edges,fixtures,walls,stations,pass,gate,spawn:[0,3.8],openArchive(){archiveOpen=true;},get archiveOpen(){return archiveOpen;}};
}
const clip=Object.freeze({fps:18,frames:270,cut:143,safeBefore:129,safeAfter:163,secondsAtFirstFrame:11812});
function frame(number){
 const n=Math.max(0,Math.min(clip.frames,Number.isFinite(number)?Math.floor(number):0));
 // The last intact frame is 03:16:59. The timestamp jumps over the lost frames.
 const t=n<clip.cut?clip.secondsAtFirstFrame+Math.floor(n/clip.fps):clip.secondsAtFirstFrame+8+Math.floor((n-clip.cut)/clip.fps);
 const pad=d=>String(d).padStart(2,'0');
 const clock=pad(Math.floor(t/3600)%24)+':'+pad(Math.floor(t/60)%60)+':'+pad(t%60);
 const image=n<clip.cut?'before':n<clip.safeAfter?'interference':'after';
 return {number:n,clock,image,crew:image==='before',snow:image==='interference',evidence:n<=clip.safeBefore?'prior':n>=clip.safeAfter?'later':null};
}
function clean(raw){
 const permitted=new Set([...optional,'film']);
 const items=Array.isArray(raw?.items)?raw.items:[];
 const heard=Array.isArray(raw?.heard)?raw.heard:[];
 return {items:[...new Set(items.filter(id=>permitted.has(id)))],heard:[...new Set(heard.filter(id=>['atlasTime','evaUnknown','evaFilm','evaResonance','atlasResonance'].includes(id)))]};
}
function measure(raw){
 const state=clean(raw);
 let progress={prior:false,later:false},loc=0,playing=false,ticks=0;
 function seek(n,inspect=true){const f=frame(n);loc=f.number;if(inspect&&f.evidence)progress[f.evidence]=true;return f;}
 return {
  seek,play(){if(loc>=clip.frames)seek(0);playing=true;},
  pause(){playing=false;ticks=0;},
  tick(delta){
   if(playing){
    ticks+=Math.max(0,Math.min(.4,delta||0))*clip.fps;
    while(ticks>=1&&loc<clip.frames){seek(loc+1);ticks--;}
    if(loc>=clip.frames){playing=false;ticks=0;}
   }
   return frame(loc);
  },
  archive(){
   if(!progress.prior||!progress.later)return false;
   if(!state.items.includes('film'))state.items.push('film');return true;
  },
  remember(id){
   if(!optional.includes(id)||state.items.includes(id))return false;
   state.items.push(id);return true;
  },
  once(id){const next=clean({...state,heard:[...state.heard,id]});if(next.heard.length===state.heard.length)return false;state.heard=next.heard;return true;},
  data:()=>clean(state),get evidence(){return {...progress}},get running(){return playing}
 };
}
const api={form,frame,measure,clean,clip,stations};
host.EdenHabitation=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
