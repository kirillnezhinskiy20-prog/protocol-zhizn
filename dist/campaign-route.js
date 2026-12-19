/* Canonical Act I travel. Legacy chapter checkpoints remain independent. */
(function(host){
'use strict';
const key='eden-campaign-route-01',format=1;
const phases=Object.freeze(['eden','hangar','mayak','earth']);
const registry=host.EdenSceneRegistry??(typeof module==='object'&&module.exports?require('./scene-registry.js'):null);
if(!registry)return; // A missing catalog is handled by the scene's existing recovery path.
const {nodes,anchors:{events}}=registry;
const transitions=Object.freeze({
 [events.edenExit]:{from:0,to:1,node:'hangar'},
 [events.hangarExit]:{from:1,to:2,node:'mayak'},
 [events.mayakToCity]:{from:2,to:3,node:'earth'}
});
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const nextPhase=x=>phases.includes(x)?x:null;
const atLeast=(phase,need)=>phases.indexOf(phase)>=phases.indexOf(need);
function inspect(storage){
 if(!storage)return {status:'unavailable',phase:'eden'};
 try{
  const raw=storage.getItem(key);
  if(raw==null)return {status:'empty',phase:'eden'};
  let value;try{value=JSON.parse(raw);}catch{return {status:'protected',phase:'eden'};}
  if(!object(value)||value.format!==format||!object(value.data)||!nextPhase(value.data.phase))return {status:'protected',phase:'eden'};
  return {status:'valid',phase:value.data.phase,raw,value};
 }catch{return {status:'unavailable',phase:'eden'};}
}
function travelVitals(input,cap=24){
 if(!object(input)||!Number.isFinite(input.hp)||!Number.isFinite(input.ammo)||input.hp<=0)return null;
 return {hp:Math.min(100,Math.max(1,Math.floor(input.hp))),ammo:Math.min(cap,Math.max(0,Math.floor(input.ammo)))};
}
function open(storage){
 const get=()=>inspect(storage);
 function step(event,departure=null){
  const edge=Object.prototype.hasOwnProperty.call(transitions,event)?transitions[event]:null,s=get();
  if(!edge)return {ok:false,reason:'unknown'};
  if(s.status==='unavailable'||s.status==='protected')return {ok:false,reason:s.status};
  const i=phases.indexOf(s.phase);
  if(i<edge.from)return {ok:false,reason:'locked'};
  if(i>=edge.to)return {ok:true,href:nodes[edge.node].href,phase:s.phase};
  try{
   const ready=event===events.edenExit?travelVitals(departure):null;
   const next=JSON.stringify({...s.value,format,data:{...s.value?.data,phase:phases[edge.to],...(ready?{hangarEntryVitals:ready}:{})}});
   if(storage.getItem(key)!==(s.raw??null))return {ok:false,reason:'changed'};
   storage.setItem(key,next);
   if(storage.getItem(key)!==next)return {ok:false,reason:'unavailable'};
   return {ok:true,href:nodes[edge.node].href,phase:phases[edge.to]};
  }catch{return {ok:false,reason:'unavailable'};}
 }
 function unlocked(node){
  const phase=get().phase;
  return node==='eden'||(['hangar','mayak','earth'].includes(node)&&atLeast(phase,node));
 }
 function resume(){
  const phase=get().phase;
  return phase==='eden'?null:nodes[phase];
 }
 return {get,step,unlocked,resume,entryVitals:()=>travelVitals(get().value?.data?.hangarEntryVitals)};
}
const api={key,format,phases,nodes,open,travelVitals};host.EdenCampaignRoute=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
