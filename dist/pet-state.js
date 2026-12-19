/* State shared by the pet panel and companion simulation. No campaign writes. */
(function(host){
'use strict';
const key='eden-pet-choice-1';
const ids=new Set(['jordan','chico','rabbit','cat']);
const valid=id=>ids.has(id);
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const signals=Object.freeze({standard:0x9feeff,amber:0xffc284,violet:0xc2a5ff});
function cosmetic(value){
 const raw=typeof value?.name==='string'?value.name.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'').trim():'';
 return {name:Array.from(raw).slice(0,20).join(''),signal:Object.hasOwn(signals,value?.signal)?value.signal:'standard'};
}
function profiles(value){
 if(!value||typeof value!=='object')return {};
 const out={};
 for(const id of ids)if(Object.hasOwn(value,id))out[id]=cosmetic(value[id]);
 return out;
}
const FORMAT=1;
function decode(data){
 if(data?.format!==FORMAT)return null;
 const fields=data;
 return {selected:valid(fields.selected)?fields.selected:null,
  volume:Number.isFinite(fields.volume)?clamp(fields.volume,0,1):.7,
  enabled:fields.enabled!==false,profiles:profiles(fields.profiles)};
}
function open(storage){
 function read(){
  try{return decode(JSON.parse(storage?.getItem(key)||'null'))??{selected:null,volume:.7,enabled:true,profiles:{}};}
  catch{return {selected:null,volume:.7,enabled:true,profiles:{}};}
 }
 function save({selected,volume,enabled=true,profiles:options}){
  if((selected!==null&&!valid(selected))||!Number.isFinite(volume)||!storage?.setItem)return false;
  try{
   const previous=JSON.parse(storage.getItem(key)||'null');
   if(previous&&previous.format!==FORMAT)return false;
   storage.setItem(key,JSON.stringify({format:FORMAT,selected,volume:clamp(volume,0,1),
    enabled:enabled!==false,profiles:profiles(options??decode(previous)?.profiles)}));return true;
  }catch{return false;}
 }
 return {read,save};
}
const cues={
 jordan:{greet:'yo-chico',special:'jordan-sequence',rare:['sanasa','gold']},
 chico:{greet:'yo-jordan',special:'fashion-3d',rare:['profile','chico-yell']}
};
function actions(id,emit,random=Math.random){
 const cue=cues[id],animal=id==='rabbit'||id==='cat';let looking=false,greeted=false,elapsed=0,fired=false,rest=animal?0:19,specialRest=0;
 const repeat=id==='jordan'?32:17;
 let pendingRare=null,retryRare=0,previousRare=null;
 function resetLook(){looking=false;elapsed=0;fired=false;}
 function tick({dt=0,sees=false,appeared=false,eva=false,enabled=true,quiet=true,greetingActive=false}={}){
  if(!cue&&!animal)return;
  const delta=Number.isFinite(dt)?clamp(dt,0,.25):0;
  if(!enabled||!sees||greetingActive)resetLook();
  if(!enabled||greetingActive)return;
  if(animal||greeted)rest=Math.max(0,rest-delta);
  specialRest=Math.max(0,specialRest-delta);retryRare=Math.max(0,retryRare-delta);
  if(cue&&!greeted){
   // First appearance arms the line even when the crosshair is not directly on the pet.
   if((appeared||sees)&&!eva&&emit(cue.greet)!==false){greeted=true;rest=19;}
   return;
  }
  if(sees){
   if(!looking){looking=true;elapsed=0;}
   if(animal){
    elapsed+=delta;
    if(!fired&&!eva&&elapsed>=.72&&rest<=0&&emit(id==='cat'?'meow':'rabbit-hop')!==false){fired=true;rest=9;}
    return;
   }
   elapsed+=delta;
   if(!fired&&elapsed+1e-8>=10&&specialRest<=0&&!eva&&emit(cue.special)!==false){
    fired=true;specialRest=repeat;rest=Math.max(rest,repeat);
   }
   return;
  }
  if(!animal&&rest<=0&&!eva&&quiet&&retryRare<=0){
   // Keep the selected line until it loads instead of swapping it each frame.
   if(!pendingRare){
    const choices=cue.rare.filter(line=>line!==previousRare);
    pendingRare=choices[clamp(Math.floor(random()*choices.length),0,choices.length-1)];
   }
   if(emit(pendingRare)!==false){previousRare=pendingRare;pendingRare=null;rest=26+random()*30;}
   else retryRare=.45;
  }
 }
 return {tick,resetLook};
}
host.EdenPetState={key,open,actions,valid,cosmetic,signals};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetState;
})(typeof window==='undefined'?globalThis:window);
