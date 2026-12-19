/* Command-deck geometry and fictional encounter checkpoints. */
(function(host){
'use strict';
const zones=Object.freeze({
 dock:{x0:-5,x1:5,z0:-4,z1:6,label:'Вход в центр управления'},
 transit:{x0:-3,x1:3,z0:-16,z1:-4,label:'Галерея связи'},
 bridge:{x0:-15,x1:15,z0:-51,z1:-16,label:'Центр управления'},
 west:{x0:-23,x1:-15,z0:-37,z1:-25,label:'Антенный переход'},
 east:{x0:15,x1:23,z0:-37,z1:-25,label:'Переход питания'},
 viewport:{x0:-11,x1:11,z0:-60,z1:-51,label:'Орбитальная обзорная галерея'},
 transport:{x0:-5,x1:5,z0:-69,z1:-60,label:'Транспортный шлюз'}
});
const edges=[
 ['dock','transit','z',-4,-2.2,2.2],['transit','bridge','z',-16,-2.45,2.45],
 ['bridge','west','x',-15,-31.85,-27.8],['bridge','east','x',15,-31.85,-27.8],
 ['bridge','viewport','z',-51,-8.7,8.7],['viewport','transport','z',-60,-2.2,2.2]
];
const terraces=[
 {id:'omegaWest',x0:-12.50,x1:-8.05,zNear:-21.22,topNear:-26.02,topFar:-41.50,zFar:-46.90,height:1.75},
 {id:'omegaEast',x0:8.05,x1:12.50,zNear:-21.22,topNear:-26.02,topFar:-41.50,zFar:-46.90,height:1.75}
];
const fixtures=[
 {id:'tWest',x:-10.63,z:-32.4,w:1.8,d:1.1,h:1.17},
 {id:'tEast',x:10.63,z:-32.4,w:1.8,d:1.1,h:1.17},
 {id:'tLower',x:0,z:-29.78,w:2.14,d:1.05,h:1.21},
 {id:'tContact',x:0,z:-55.11,w:2.85,d:1.28,h:1.26},
 {id:'holo',x:0,z:-45.95,w:2.6,d:2.1,h:.81},
 ...[-1,1].flatMap(s=>[
  {id:s<0?'shieldW':'shieldE',x:s*4.91,z:-25.32,w:1.61,d:2.61,h:1.27},
  {id:s<0?'rackW':'rackE',x:s*4.73,z:-38.0,w:2.26,d:2.88,h:1.57},
  {id:s<0?'windowW':'windowE',x:s*6.53,z:-55.45,w:2.86,d:.92,h:1.16}
 ])
];
const gates=[
 {id:'contactGate',x:0,z:-51,w:17.4,d:.32,h:3.85,openAt:'signal'},
 {id:'transportDoor',x:0,z:-60,w:4.4,d:.33,h:3.85,openAt:'launch'}
];
const stations={
 west:[-10.63,-31.35,'Западная антенна'],
 east:[10.63,-31.35,'Восточная сеть питания'],
 lower:[0,-28.76,'Нижний декодер'],
 contact:[0,-54.0,'Пульт связи с «Маяком»']
};
const spawn=[0,3.8],waveSpawns=[
 [
  {id:'ac1',x:-17.1,z:-28.9,kind:'scuttler',hp:3},
  {id:'ac2',x:17.2,z:-29.3,kind:'scuttler',hp:3}
 ],
 [
  {id:'bc1',x:-10.6,z:-40.1,kind:'husk',hp:4},
  {id:'bc2',x:10.5,z:-38.99,kind:'scuttler',hp:4},
  {id:'bc3',x:-2.6,z:-44.0,kind:'husk',hp:5}
 ],
 [
  {id:'cc1',x:-16.9,z:-30.36,kind:'husk',hp:5},
  {id:'cc2',x:2.95,z:-45.3,kind:'sentinel',hp:8},
  {id:'cc3',x:11.03,z:-39.86,kind:'scuttler',hp:4}
 ]
];
const stationKeys=['west','east','lower'],stages=['arrival','arming','fight','regroup','signal','received'];
const allFoes=waveSpawns.flat().map(x=>x.id);
function terrain(x,z){
 const t=terraces.find(p=>x>=p.x0&&x<=p.x1&&z<=p.zNear&&z>=p.zFar);
 if(!t)return 0;
 return t.height*Math.min(1,(t.zNear-z)/(t.zNear-t.topNear),(z-t.zFar)/(t.topFar-t.zFar));
}
function layout(geo){
 const walls=geo.wallSegments(zones,edges),solid=[...fixtures,...walls],withSignal=[...solid,gates[1]],preSignal=[...withSignal,gates[0]];
 function pass(state,x,z,r=.32){
  if(!Number.isFinite(x)||!Number.isFinite(z)||!Object.values(zones).some(p=>x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1))return false;
  const b=['signal','received'].includes(state?.phase)?withSignal:preSignal;
  return !b.some(p=>Math.abs(p.x-x)<p.w*.5+r&&Math.abs(p.z-z)<p.d*.5+r);
 }
 function walk(state,ax,az,x,z,r){return pass(state,x,z,r)&&Math.abs(terrain(ax,az)-terrain(x,z))<.24;}
 return {zones,edges,walls,gates,fixtures,terraces,stations,spawn,waveSpawns,steps:stages,pass,walk,terrain};
}
function clean(raw){
 const terminals=[...new Set((Array.isArray(raw?.terminals)?raw.terminals:[]).filter(x=>stationKeys.includes(x)))];
 const defeated=[...new Set((Array.isArray(raw?.defeated)?raw.defeated:[]).filter(x=>allFoes.includes(x)))];
 const complete=terminals.length===stationKeys.length;
 const full=complete&&waveSpawns.every(w=>w.every(e=>defeated.includes(e.id)));
 let wave=0,phase='arrival';
 if(complete){
  if(full){phase=raw?.phase==='received'?'received':'signal';wave=waveSpawns.length-1;}
  else {
   wave=waveSpawns.findIndex(w=>w.some(e=>!defeated.includes(e.id)));
   phase=raw?.phase==='arming'&&wave===0?'arming':raw?.phase==='regroup'&&wave>0?'regroup':'fight';
  }
 }
 const value=(n,f,min,max)=>typeof n==='number'&&Number.isFinite(n)?Math.min(max,Math.max(min,Math.trunc(n))):f;
 return {terminals,defeated:complete?defeated:[],phase,wave,signal:phase==='received',hp:value(raw?.hp,100,1,100),energy:value(raw?.energy,32,0,99),credits:value(raw?.credits,0,0,999999)};
}
function create(initial={},on=()=>{}){
 let s=clean(initial),age=0;
 const rounds=[2.5,4.0,4.0];
 function emit(type,fields={}){on({type,...fields,state:save()});}
 function save(){return clean(s);}
 function enable(k){
  if(s.phase!=='arrival'||!stationKeys.includes(k)||s.terminals.includes(k))return false;
  s.terminals.push(k);
  if(s.terminals.length===stationKeys.length){s.phase='arming';age=0;}
  emit('terminal',{id:k,on:s.terminals.length});return true;
 }
 function tick(dt){
  if(!['arming','regroup'].includes(s.phase)||!Number.isFinite(dt)||dt<=0)return false;
  age+=dt;
  if(age<rounds[s.wave])return false;
  age=0;s.phase='fight';emit('wave',{wave:s.wave,foes:active()});return true;
 }
 function active(){
  if(s.phase!=='fight')return [];
  return waveSpawns[s.wave].filter(e=>!s.defeated.includes(e.id));
 }
 function cleared(id,from='player'){
  if(!active().some(x=>x.id===id)||from==='atlas'&&id==='cc2')return false;
  s.defeated.push(id);
  if(active().length===0){
   if(s.wave===waveSpawns.length-1){s.phase='signal';emit('carrier');}
   else{s.wave++;s.phase='regroup';age=0;emit('breather',{wave:s.wave});}
  }else emit('defeat',{id});
  return true;
 }
 function recover(){
  if(s.phase!=='signal')return false;
  s.phase='received';s.signal=true;emit('journal');return true;
 }
 function markResources(r){
  const next=clean({...s,...Object.fromEntries(['hp','energy','credits'].filter(k=>Number.isFinite(r?.[k])).map(k=>[k,r[k]]))});
  s.hp=next.hp;s.energy=next.energy;s.credits=next.credits;
 }
 return {enable,tick,active,cleared,recover,save,markResources,get phase(){return s.phase},get wave(){return s.wave},get elapsed(){return age}};
}
const api={zones,edges,fixtures,stations,waveSpawns,stages,terrain,layout,clean,create};
host.EdenCommandDeck=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
