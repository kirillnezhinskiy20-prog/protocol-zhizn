/* Arrival timeline, six real route interactions, and re-entrant checkpoint serialization. */
(function(host){
'use strict';
const cues=[
 {id:'genesisVectorHuman',time:1.13},
 {id:'genesisVectorBody',time:4.80},
 {id:'genesisVectorQuestion',time:10.45},
 {id:'genesisAtlasArrive',time:17.52}
];
const min=0,duration=22.3,phases=['drive','arrived','gate','recorded'];
const known=['scan','pod','cable'];
const notes={
 scan:['Органическая структура','ЭВА: «Обнаружена биологическая активность в строительных материалах». Вектор: «Материалы не живые. По крайней мере, не должны быть». Свойство вымышлено.'],
 pod:['Пустые исследовательские капсулы','На стекле сохранились идентификаторы модулей. На поверхности металла видны незнакомые волокна, но записи о содержимом отсутствуют.'],
 cable:['Панель восточной галереи','Повреждение затронуло основные линии. Резервный контур ещё передаёт показания. Три лаборатории ждут проверки.']
};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const point=(p,n)=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.hypot(n[0]-p[0],n[1]-p[1])<2.35;
function normalize(raw){
 const phase=phases.includes(raw?.phase)?raw.phase:'drive',landed=phase!=='drive',opened=['gate','recorded'].includes(phase);
 const visited=opened?known.filter(id=>Array.isArray(raw?.visited)&&raw.visited.includes(id)):[];
 if(phase==='recorded'&&!visited.includes('scan'))visited.unshift('scan');
 return {phase,landed,opened,visited,ready:phase==='recorded'};
}
function motion(s,reduced=false){
 const t=clamp(Number(s)||0,min,duration);
 return {t,progress:t/duration,speed:Math.max(.4,4.2*(1-ease((t-16.5)/5.5))),door:ease((t-18.2)/2.9),dark:1-ease(t/1.26),
  rock:reduced?0:Math.sin(t*7.9)*.010+Math.cos(t*2.7)*.008,tunnel:-2.1*t-.025*t*t};
}
function mount(R,initial,options={}){
 let state=normalize(initial),elapsed=0,raised=0;
 const snapshot=()=>normalize(state),emit=(type,q={})=>options.event?.({type,...q,state:snapshot()}),save=()=>options.checkpoint?.(snapshot());
 function set(name){state=normalize({...state,phase:name});save();}
 function arrive(skipped=false){
  if(state.phase!=='drive')return false;
  set('arrived');emit('arrive',{skipped});return true;
 }
 function tick(dt){
  dt=clamp(Number(dt)||0,0,.24);
  if(state.phase==='drive'){
   const old=elapsed;elapsed=Math.min(duration,elapsed+dt);
   for(const e of cues)if(e.time>old&&e.time<=elapsed)emit('voice',{id:e.id});
   if(elapsed>=duration)arrive();
  }else if(state.opened)raised=Math.min(1,raised+dt/1.3);
  return motion(elapsed,options.reduced);
 }
 function act(id,p){
  const v=R.zones[id];
  if(!v||!point(p,v))return false;
  if(id==='gate'&&state.phase==='arrived'){set('gate');emit('gate');return {title:v[2],fresh:true};}
  if(id==='iris'&&state.landed)return {title:v[2],fresh:false,body:'Обратная связь с «Маяком» есть. Не закрывай резервный транспортный маршрут.'};
  if(id==='wing'&&state.opened&&state.visited.includes('scan')&&state.visited.length>=2){
   const fresh=state.phase!=='recorded';if(fresh){set('recorded');emit('wing');}
   return {title:v[2],fresh,body:'Допуск получен. Крылья Б, С и М открыты. Зафиксируй результаты на трёх местных стендах.'};
  }
  if(state.opened&&notes[id]){
   const fresh=!state.visited.includes(id);
   if(fresh){state.visited.push(id);save();emit('study',{id});}
   return {title:notes[id][0],body:notes[id][1],fresh};
  }
  return false;
 }
 if(state.opened)raised=1;
 return {tick,snapshot,act,skip(){elapsed=duration;return arrive(true);},gate:()=>raised};
}
const api={cues,duration,motion,normalize,mount,notes};
host.EdenGenesisState=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
