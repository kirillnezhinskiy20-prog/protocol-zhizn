/* Campaign progress only. Combat geometry and input must call these gates, not mutate flags. */
(function(host){
'use strict';
const phases=['quiet','hunt','resupply','gallery','titan','clear'];
const order=['container','archive','mineral','shell'];
const points=Object.freeze({
 start:[5.51,-24.12], container:[8.78,-43.27],
 gallery:[17.74,-86.34], archive:[13.83,-99.1], mineral:[9.38,-98.62], titan:[29.79,-82.34], shell:[29.79,-82.34]
});
const at=(point,player,range=2.1)=>Array.isArray(player)&&player.length===2&&Number.isFinite(player[0])&&Number.isFinite(player[1])&&Math.hypot(player[0]-point[0],player[1]-point[1])<=range;
function clean(raw){
 const idx=phases.indexOf(raw?.phase),phase=idx===-1?'quiet':phases[idx];
 const i=phases.indexOf(phase);
 const pick=(which,min)=>i>=min&&Array.isArray(raw?.items)&&raw.items.includes(which);
 const items=order.filter(key=>key==='container'?i>=3:key==='archive'?i>=4||pick(key,3):key==='mineral'?pick(key,3):pick(key,5));
 const sample=items.includes('mineral'),assay=sample&&['observed','logged','memo'].includes(raw?.assay)?raw.assay:null;
 return {phase,items,...(assay?{assay}:{}),...(raw?.bayUsed===true&&i>=2?{bayUsed:true}:{})};
}
function missionCue(state,R,x,z){
 const q=clean(state),p=R.interiors.gallery;
 const inside=x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1;
 if(q.phase==='quiet')return {title:'Проверь остановку на проспекте',point:points.start};
 if(q.phase==='hunt')return {title:'Уйди с линии прыжка и отбейся от Охотника',point:null};
 if(q.phase==='resupply')return {title:'Найди аварийный контейнер за автобусом',point:points.container};
 if(q.phase==='gallery'){
  if(q.items.includes('archive'))return {title:'Выйди из галереи к восточному переходу',point:points.titan};
  if(inside)return {title:'В главном зале прочитай запись охраны 03:17',point:points.archive};
  const approaches=[points.gallery,[30.52,-95.24]];
  const approach=approaches.reduce((a,b)=>Math.hypot(x-a[0],z-a[1])<=Math.hypot(x-b[0],z-b[1])?a:b);
  return {title:'Войди в «Полюс», чтобы найти запись охраны',point:approach};
 }
 if(q.phase==='titan')return {title:'Переживи встречу с Титаном',point:null};
 return {title:'Иди на центральную площадь. За образцами можно вернуться.',point:R.squareExit};
}
function create(initial={},options={}){
 let state=clean(initial);const snapshot=()=>clean(state),emit=(type,detail={})=>options.event?.({type,...detail,state:snapshot()});
 function set(phase,items=state.items,assay=state.assay){
  state=clean({phase,items,assay,bayUsed:state.bayUsed});options.checkpoint?.(snapshot());return state;
 }
 function claim(id,player,point=points[id]){
  if(!point||state.items.includes(id)||!at(point,player))return false;
  const phase=state.phase;
  if(id==='container'&&phase==='resupply'){
   set('gallery',[...state.items,id]);emit('weapon');return true;
  }
  if(id==='archive'&&phase==='gallery'){set(phase,[...state.items,id]);emit('archive');return true;}
  if(id==='mineral'&&phases.indexOf(phase)>=3){set(phase,[...state.items,id]);emit('mineral');return true;}
  if(id==='shell'&&phase==='clear'){set(phase,[...state.items,id]);emit('shell');return true;}
  return false;
 }
 return {snapshot,claim,recover(player,point){
  if(state.bayUsed||(state.phase!=='resupply'&&state.phase!=='gallery')||!point||!at(point,player,1.51))return false;
  state=clean({...state,bayUsed:true});options.checkpoint?.(snapshot());return true;
 },assay(id,player,point){
  if(!state.items.includes('mineral')||!point||!at(point,player,1.59))return false;
  const from=state.assay??null,next=({measure:'observed',record:'logged',memo:'memo'})[id];
  const need=({measure:null,record:'observed',memo:'logged'})[id];
  if(!next||from!==need)return false;
  set(state.phase,state.items,next);return true;
 },combat:()=>state.phase==='hunt'?'hunter':state.phase==='titan'?'titan':null,
  trigger(id,player,point=points[id]){
   if(!point||!at(point,player,id==='start'?4.35:2.1))return false;
   if(id==='start'&&state.phase==='quiet'){set('hunt');emit('combat',{id:'hunter'});return true;}
   if(id==='titan'&&state.phase==='gallery'&&state.items.includes('archive')){set('titan');emit('combat',{id:'titan'});return true;}
   return false;
  },
  defeated(id){
   if(id==='hunter'&&state.phase==='hunt'){set('resupply');emit('quiet',{id});return true;}
   if(id==='titan'&&state.phase==='titan'){set('clear');emit('quiet',{id});return true;}
   return false;
  }
 };
}
const api={phases,points,clean,missionCue,create};
host.EdenNightCityEncounter=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
