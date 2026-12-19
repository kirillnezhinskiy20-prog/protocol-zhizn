/* Fictional descent timeline and walkable hangar / landing checkpoint. */
(function(host){
'use strict';
const hangar={
 rooms:{
  lock:{x0:-4,x1:4,z0:-4,z1:6,label:'Вход в транспортный ангар'},
  service:{x0:-4,x1:4,z0:-13,z1:-4,label:'Мост обслуживания'},
  bay:{x0:-12,x1:12,z0:-36,z1:-13,label:'Транспортный ангар'},
  heavy:{x0:-19,x1:-12,z0:-32,z1:-18,label:'Тяжёлый модуль АТЛАСА'},
  prep:{x0:12,x1:19,z0:-32,z1:-18,label:'Пост подготовки капсул'}
 },
 edges:[
  ['lock','service','z',-4,-2.5,2.5],['service','bay','z',-13,-2.95,2.95],
  ['bay','heavy','x',-12,-26.4,-21.6],['bay','prep','x',12,-28.3,-23.8]
 ],
 spawn:[0,3.8],
 anchors:{capsule:[1.22,-21.58,'Посадочная капсула 07'],atlas:[-10.12,-24.4,'Пост АТЛАСА'],check:[14.33,-25.15,'Пульт телеметрии']},
 stuff:[
  {id:'capsule',x:1.22,z:-26.17,w:5.72,d:7.08,h:3.72},
  {id:'heavy',x:-15.91,z:-25.08,w:4.15,d:8.60,h:4.16},
  {id:'rack',x:16.5,z:-26.52,w:2.84,d:4.65,h:2.19},
  {id:'toolboxLeft',x:-5.91,z:-17.63,w:2.24,d:1.11,h:.92},
  {id:'toolboxRight',x:7.67,z:-30.61,w:2.13,d:1.16,h:1.13}
 ]
};
const landing={
 rooms:{
  apron:{x0:-9,x1:9,z0:-5,z1:9,label:'Посадочная площадка 07'},
  airlock:{x0:-3,x1:3,z0:-11,z1:-5,label:'Тамбур'},
  receiver:{x0:-7,x1:7,z0:-23,z1:-11,label:'Приёмная станция 07'}
 },
 edges:[['apron','airlock','z',-5,-2.14,2.14],['airlock','receiver','z',-11,-2.1,2.1]],
 spawn:[2.86,5.2],
 anchors:{checkIn:[0,-17.35,'Пост связи на поверхности'],city:[0,-22.08,'Переход в город']},
 stuff:[
  {id:'landedPod',x:-2.3,z:2.12,w:5.67,d:6.93,h:3.53},
  {id:'landingRack',x:5.41,z:-4.15,w:1.94,d:1.06,h:1.38},
  {id:'terminal',x:0,z:-18.66,w:2.48,d:1.27,h:1.12},
  {id:'gear',x:4.16,z:-20.27,w:2.72,d:1.06,h:1.69}
 ]
};
const steps=['hangar','seated','flight','landed','logged'];
const duration=29;
const phaseTimes=[0,3.5,8,12.5,16.9,22.2,27.15,duration];
const captions=[
 'ГЕРМЕТИЗАЦИЯ','ОТДЕЛЕНИЕ ОТ «ЭДЕМА»','ОРБИТАЛЬНЫЙ ГОРИЗОНТ','ВХОД В АТМОСФЕРУ','ПОДХОД К ГОРОДУ','ПОСАДОЧНАЯ ТРАЕКТОРИЯ','КАСАНИЕ ПЛОЩАДКИ','ПОСАДКА ЗАВЕРШЕНА'
];
const signals=[{at:4.84,id:'descentDepart'},{at:19.2,id:'descentCity'},{at:23.6,id:'descentDoubt'},{at:27.5,id:'descentTouch'}];
const clip=(x,l=0,h=1)=>Math.max(l,Math.min(h,Number(x)||0));
const ease=x=>{x=clip(x);return x*x*(3-2*x)};
function frame(t,reduced=false){
 const elapsed=clip(t,0,duration);
 let i=0;for(let j=1;j<phaseTimes.length&&elapsed>=phaseTimes[j];j++)i=j;
 const gone=elapsed===duration,next=phaseTimes[i+1]??duration;
 const part=gone?1:(elapsed-phaseTimes[i])/(next-phaseTimes[i]);
 const atmosphere=ease((elapsed-9.2)/5.7),night=ease((elapsed-13.4)/6.4),ground=ease((elapsed-18)/10.5);
 const tail=ease((elapsed-10.9)/2.0)*(1-ease((elapsed-14.1)/3.2));
 const rain=night*.86;
 const glint=reduced?0:tail*.57;
 return {elapsed,part,phase:i,label:captions[i],atmosphere,night,ground,heat:glint,rain,
  roll:reduced?0:Math.sin(elapsed*.67)*((.015+.040*tail)*(1-ground)),
  lean:reduced?0:.05*Math.sin(elapsed*.42)*atmosphere*(1-ground),
  shade:Math.max(1-ease(elapsed/.6),ease((elapsed-28.0)/.95)),
  complete:gone};
}
function clean(raw){
 const phase=steps.includes(raw?.phase)?raw.phase:'hangar';
 return {phase,atlas:raw?.atlas===true,checked:raw?.checked===true,landed:phase==='landed'||phase==='logged',logged:phase==='logged'};
}
function layout(geo){
 function construct(config){
  const walls=geo.wallSegments(config.rooms,config.edges);
  const items=[...walls,...config.stuff];
  return {...config,walls,pass(x,z,r=.32){
   return Number.isFinite(x)&&Number.isFinite(z)&&Object.values(config.rooms).some(q=>x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1)&&!items.some(b=>Math.abs(x-b.x)<b.w*.5+r&&Math.abs(z-b.z)<b.d*.5+r);
  }};
 }
 return {hangar:construct(hangar),landing:construct(landing)};
}
function create(initial={},options={}){
 let state=clean(initial),elapsed=0;
 if(state.phase==='flight')state.phase='seated';
 const progress=()=>clean(state),emit=(t,fields={})=>options.event?.({type:t,...fields,state:progress()});
 function set(name){state=clean({...state,phase:name});options.checkpoint?.(progress());emit(name);return state.phase;}
 return {
  stage:()=>state.phase,save:progress,shot:()=>frame(elapsed,options.reduced),
  atlas(){if(state.atlas||!['hangar','seated'].includes(state.phase))return false;state.atlas=true;options.checkpoint?.(progress());emit('atlas');return true;},
  check(){if(state.checked||state.phase!=='hangar')return false;state.checked=true;options.checkpoint?.(progress());emit('check');return true;},
  board(){return state.phase==='hangar'?(set('seated'),true):false;},
  leave(){return state.phase==='seated'?(set('hangar'),true):false;},
  launch(){if(state.phase!=='seated')return false;elapsed=0;set('flight');return true;},
  tick(dt){
   if(state.phase!=='flight'||!(dt>0)||!Number.isFinite(dt))return frame(elapsed,options.reduced);
   const from=elapsed;elapsed=clip(elapsed+Math.min(dt,.29),0,duration);
   for(const cue of signals)if(cue.at>from&&cue.at<=elapsed)emit('cue',{id:cue.id});
   if(elapsed>=duration)set('landed');
   return frame(elapsed,options.reduced);
  },
  skip(){if(state.phase!=='flight')return false;elapsed=duration;set('landed');return true;},
  log(){return state.phase==='landed'?(set('logged'),true):false;}
 };
}
const api={layout,frame,create,clean,duration,phaseTimes,captions,signals};
host.EdenDescent=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
