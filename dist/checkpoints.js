/* A versioned codec for independent browser checkpoints. No DOM, renderer or gameplay dependencies. */
(function(host){
'use strict';
const version=1,keys={prologue:'eden-checkpoint-2089',expedition:'eden-expedition-1'};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const int=(x,fallback,min,max)=>typeof x==='number'&&Number.isFinite(x)?Math.max(min,Math.min(max,Math.trunc(x))):fallback;
const flags='shattered portalReady earthArrived earthRead knifeFound breachInspected shieldKit lensChem lensBio streetGrid waterA waterB shiftA shiftB lightRun relaySignal lightTrial darkTrial filterTrial waterTrial chargeReady hasSample bioDone analyzed reactor grant'.split(' ');
const knownNumbers={wake:[0,0,5],stage:[0,0,5],phase:[0,0,4],relay:[0,0,4],aux:[0,0,4],breachState:[0,0,2],hp:[100,1,100],ammo:[24,0,99],credits:[0,0,999999],weapon:[1,1,3]};
function normalize(kind,raw,schema={}){
 if(!object(raw))return null;
 if(own(raw,'saveVersion')&&raw.saveVersion!==0&&raw.saveVersion!==version)return null;
 if(kind==='expedition'){
  if(!Object.keys(schema).some(k=>own(raw,k)))return null;
  const state={...raw};for(const key of Object.keys(schema))state[key]=raw[key]===true;return state;
 }
 if(kind!=='prologue'||!['wake','stage','relay','edenRoute','shattered','suitWorn'].some(k=>own(raw,k)))return null;
 const state={...raw};
 for(const [key,[fallback,min,max]] of Object.entries(knownNumbers))state[key]=int(raw[key],fallback,min,max);
 if(raw.hp===0)state.hp=100;
 for(const key of flags)state[key]=raw[key]===true;
 state.capsuleDamage=Number.isInteger(raw.capsuleDamage)&&raw.capsuleDamage>=0&&raw.capsuleDamage<=2?raw.capsuleDamage:state.shattered?2:0;
 state.shattered=state.capsuleDamage>0;
 if(typeof raw.suitWorn!=='boolean')delete state.suitWorn;
 const plant=o=>object(o)&&[5,10,15].includes(o.minutes)&&['normal','low'].includes(o.water)?{minutes:o.minutes,water:o.water}:null;
 state.plantDraft=plant(raw.plantDraft);
 state.plantRecord=state.wake>=2?plant(raw.plantRecord):null;
 // Old finished prologues have no route marker, but their stage is still authoritative.
 state.edenRoute=raw.edenRoute==='orbital'||raw.edenRoute==='legacy'?raw.edenRoute:state.wake>=5||state.stage>=1?'legacy':'orbital';
 if(state.edenRoute==='legacy'&&state.stage>=1)state.wake=5;
 if(state.edenRoute==='legacy'){state.breachState=0;state.knifeFound=false;state.portalReady=false;state.earthArrived=false;state.earthRead=false;}
 if(state.earthArrived){state.wake=Math.max(3,state.wake);state.portalReady=true;if(state.breachState===1)state.breachState=2;}
 if(state.wake<3||!state.portalReady)state.earthRead=false;
 if(state.breachState!==2)state.breachInspected=false;
 if(state.weapon===3&&!state.knifeFound)state.weapon=1;
 for(const key of ['walletClaims','logsFound'])state[key]=object(raw[key])?raw[key]:{};
 return state;
}
function decode(raw){
 if(raw==null)return {state:'empty',value:null};
 try{
  const value=JSON.parse(raw);
  if(!object(value))return {state:'invalid',value:null};
  if(own(value,'saveVersion')&&value.saveVersion!==version&&value.saveVersion!==0)return {state:'unsupported',value:null};
  return {state:'valid',value};
 }catch{return {state:'invalid',value:null};}
}
function open(storage,kind,schema={}){
 function get(key){
  try{if(typeof storage?.getItem!=='function')return {ok:false,raw:null};return {ok:true,raw:storage.getItem(key)??null};}
  catch{return {ok:false,raw:null};}
 }
 function put(key,v){
  try{
   if(typeof storage?.setItem!=='function')return false;
   storage.setItem(key,v);const verification=get(key);
   return verification.ok&&verification.raw===v;
  }catch{return false;}
 }
 const key=keys[kind],previous=key+'.previous';
 function inspect(){
  const current=get(key);
  if(!current.ok)return {data:null,status:'unavailable'};
  const data=decode(current.raw),value=normalize(kind,data.value,schema);
  if(data.state==='unsupported')return {data:null,status:'unsupported'};
  if(value)return {data:value,status:'current'};
  const backup=get(previous);if(!backup.ok)return {data:null,status:'unavailable'};
  const saved=decode(backup.raw);
  if(saved.state==='unsupported')return {data:null,status:'unsupported'};
  const recovered=normalize(kind,saved.value,schema);
  return {data:recovered,status:recovered?'recovered':data.state==='empty'&&saved.state==='empty'?'empty':'invalid'};
 }
 function save(state,{fresh=false}={}){
  const before=get(key),backup=get(previous);
  if(!before.ok||!backup.ok||!object(state))return false;
  const parsed=decode(before.raw),fallback=decode(backup.raw);
  if(parsed.state==='unsupported'||fallback.state==='unsupported')return false;
  const old=normalize(kind,parsed.value,schema);
  const next=normalize(kind,{...(fresh?null:old),...state,saveVersion:version},schema);
  if(!next)return false;
  const raw=JSON.stringify(next),unchanged=()=>{const check=get(key);return check.ok&&check.raw===before.raw;};
  if(raw===before.raw)return true;
  if(!unchanged()||(old&&!put(previous,before.raw))||!unchanged())return false;
  return put(key,raw);
 }
 return {inspect,load:()=>inspect().data,save};
}
const api={version,open,normalize};
host.EdenCheckpoints=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
