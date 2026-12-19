/* Passive animal behavior, held observations and versioned research records. */
(function(host){
'use strict';
const topics={
 spectrum:{name:'Свет в низине',code:'Б-04',samples:['glow','glowControl'],order:['own','reflected'],options:[['reflected','Только при свете сканера'],['own','Светится и в темноте'],['heated','Нагрето сканером']],facts:'Биолюминесценция — свет, возникающий в организме в результате химической реакции. Отражение света — другой процесс.',fiction:'Пигмент и частота вспышек этого микроорганизма вымышлены.'},
 adaptation:{name:'Два варианта растения',code:'Б-09',samples:['root','crown'],order:['wide','compact'],options:[['compact','Компактная форма на открытом ветру'],['wide','Широкие листья в укрытии'],['same','Условия одинаковые']],facts:'Строение растения влияет на его способность переносить ветер и потерю влаги. Сравнение двух образцов показывает связь, но не доказывает её причину.',fiction:'Два варианта чужого вида существуют только в игре.'},
 chain:{name:'Кто чем питается',code:'Б-11',samples:['producer','grazer','predator'],order:['plant','grazer','predator'],options:[['grazer','Раковинник'],['predator','Парящий охотник'],['plant','Ковровое растение']],facts:'Стрелки пищевой цепи показывают перенос вещества и энергии от пищи к потребителю. Продуцент находится в начале цепи.',fiction:'Наблюдаемые организмы и порядок питания относятся к вымышленной экосистеме.'}
};
const values={
 glow:{label:'Живой образец',lit:47,dark:37,hint:'В темноте сохранились ритмичные вспышки.'},
 glowControl:{label:'Минеральный контроль',lit:36,dark:0,hint:'Свет исчез, когда источник сканера погас.'},
 root:{label:'Защищённая низина',lit:2,dark:78,hint:'Широкие мягкие листья. Ветер слабый: 2 м/с в симуляции.'},
 crown:{label:'Ветровой гребень',lit:12,dark:29,hint:'Низкая форма, короткие плотные листья. Ветер: 12 м/с в симуляции.'},
 producer:{label:'Ковровое растение',lit:72,dark:44,hint:'Поверхность растения поглощает свет.'},
 grazer:{label:'Раковинник',lit:63,dark:28,hint:'Следы кормления совпадают с повреждениями коврового растения.'},
 predator:{label:'Парящий охотник',lit:82,dark:56,hint:'Его пищевые следы содержат частицы панциря раковинника.'}
};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const animals=[
 {id:'grazer',x:-10.7,z:-81.6,kind:'shell',phase:.31},
 {id:'predator',x:16.1,z:-88.2,kind:'glider',phase:1.04},
 {id:'low-a',x:-21.81,z:-30.23,kind:'shell',phase:2.23},
 {id:'low-b',x:-25.71,z:-27.28,kind:'shell',phase:3.85},
 {id:'reef-a',x:24.51,z:-54.98,kind:'glider',phase:4.22},
 {id:'reef-b',x:2.41,z:-80.68,kind:'shell',phase:5.53}
];
function mount(R,data={},events={}){
 const completed=new Set((Array.isArray(data.studies)?data.studies:[]).filter(k=>Object.hasOwn(topics,k)));
 const scanned=new Set((Array.isArray(data.scanned)?data.scanned:[]).filter(k=>Object.hasOwn(values,k)));
 let phase=data.phase==='signal'&&completed.size===3?'signal':'survey',seen=data.arrived===true,time=0,scan=null;
 const fauna=animals.map(a=>({...a,originX:a.x,originZ:a.z,direction:a.phase,pace:0,hidden:0}));
 for(const t of completed)for(const id of topics[t].samples)scanned.add(id);
 const snapshot=()=>({phase,arrived:seen,studies:[...completed],scanned:[...scanned],artifacts:[...completed].map(t=>topics[t].code)});
 const emit=(key,data)=>events.emit?.(key,data);
 const save=()=>events.checkpoint?.(snapshot());
 function arrive(){if(!seen){seen=true;save();emit('arrive');}}
 function near(p){
  if(!p)return null;
  let best=null,dd=Infinity;
  for(const [id,q] of Object.entries(R.stops)){
   if(id==='gate')continue;
   const d=dist(q,p);if(d<dd&&d<(id==='beacon'?3.0:2.25)&&Math.abs(R.height(q.x,q.z)-R.height(p.x,p.z))<1.6){dd=d;best={...q,id};}
  }
  return best;
 }
 function use(p){
  const q=near(p);if(!q)return null;
  if(q.id==='beacon'){
   if(completed.size===3&&phase!=='signal'){phase='signal';save();emit('beacon');}
   return {id:q.id,open:phase==='signal'};
  }
  if(scanned.has(q.id))return {id:q.id,review:true,topic:q.step};
  if(scan?.id===q.id)return {id:q.id,scan:true};
  scan={id:q.id,time:0,duration:q.step==='spectrum'?2.65:1.86};emit('scan',q.id);return {id:q.id,scan:true};
 }
 function step(dt,p){
  dt=Math.max(0,Math.min(Number(dt)||0,.16));time+=dt;
  for(const a of fauna){
   const f=a.kind==='glider',phi=a.phase+time*(f?.244:.31);
   const alarm=dist(a,p)<(f?3.9:4.8)?1:0;
   a.hidden+=(alarm-a.hidden)*(1-Math.exp(-dt*(alarm?2.3:.9)));
   const x=a.originX+Math.cos(phi)*(1.32+a.hidden*1.72),z=a.originZ+Math.sin(phi)*(1.14+a.hidden*1.21),
    [nx,nz]=R.walk(a.x,a.z,a.x+(x-a.x)*Math.min(1,dt*1.9),a.z+(z-a.z)*Math.min(1,dt*1.9),.28);
   a.pace=Math.min(1,Math.hypot(nx-a.x,nz-a.z)/Math.max(dt,.00001)*.6);if(a.pace>.025)a.direction=Math.atan2(nx-a.x,nz-a.z);
   a.x=nx;a.z=nz;a.y=R.height(nx,nz)+(f?.80+(1-a.hidden)*.9+Math.sin(phi*2)*.24:0);
  }
  if(!scan)return;
  const item=R.stops[scan.id];
  if(dist(item,p)>2.70){scan=null;emit('cancel');return;}
  scan.time+=dt;
  if(scan.time>=scan.duration){
   const id=scan.id;scan=null;scanned.add(id);save();emit('sample',{id,topic:item.step});
  }
 }
 function submit(id,order){
  const t=topics[id];if(!t||!t.samples.every(s=>scanned.has(s)))return false;
  if(!Array.isArray(order)||order.length!==t.order.length||!order.every((a,k)=>a===t.order[k]))return false;
  if(!completed.has(id)){completed.add(id);save();emit('study',id);}return true;
 }
 function visual(){return {scan:scan?{id:scan.id,progress:scan.time/scan.duration}:null,fauna,phase,idle:time};}
 const topic=id=>topics[id]?{...topics[id],done:completed.has(id),observations:topics[id].samples.filter(s=>scanned.has(s)).map(s=>({id:s,...values[s]})),ready:topics[id].samples.every(s=>scanned.has(s))}:null;
 return {arrive,near,use,step,snapshot,visual,topic,submit};
}
const api={mount,topics,values};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenOtherWorldState=api;
})(typeof globalThis==='undefined'?window:globalThis);
