/* State and locomotion requests for the fictional first encounter. */
(function(host){
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
const speed={idle:0,search:.93,walk:1.75,run:2.72,lunge:3.18,prepare:0,strike:0,recover:0,hit:0,defeat:0};
function brain(){
 let mode='idle',age=0,last=null,reached=0,blind=0,alert=false,lock=0,hit=0,dead=false,strikeDone=false;
 function set(value){if(value!==mode){mode=value;age=0;strikeDone=false;}}
 function tick(dt,{distance,visible,position,hop=false,waypoint=null,arrived=false}){
  age+=dt;blind=visible?0:blind+dt;lock=Math.max(0,lock-dt);hit=Math.max(0,hit-dt);
  if(dead)return {mode,age,speed:0,damage:false};
  if(visible){last={x:position.x,z:position.z};alert=true;reached=0;}
  if(hit>0){set('hit');return {mode,age,speed:0,damage:false};}
  if(mode==='prepare'){if(age>=.35)set('strike');}
  else if(mode==='strike'){
   if(!strikeDone&&age>=.11){strikeDone=true;return {mode,age,speed:0,damage:visible&&distance<1.46};}
   if(age>=.27){lock=.44;set('recover');}
  }else if(mode==='lunge'){
   if(age>=.43){lock=.75;set('recover');}
  }else if(mode==='recover'&&age<.38){}
  else if(visible&&distance<1.39&&!lock)set('prepare');
  else if(visible&&hop&&alert&&!lock&&distance>2.65&&distance<3.45){lock=1.5;set('lunge');}
  else if(visible)set(distance>3.6?'run':distance>1.17?'walk':'idle');
  else if(waypoint)set('walk');
  else if(last&&blind<4.2){
   if(arrived)reached+=dt;
   set(reached>.22?'idle':'search');
  }else set('idle');
  const goal=visible?position:waypoint||last;
  return {mode,age,speed:speed[mode],goal,damage:false};
 }
 function impact(deadNow=false,strong=false){
  if(deadNow){dead=true;set('defeat');return;}
  hit=strong?.34:.24;lock=Math.max(lock,hit+.17);set('hit');
 }
 return {tick,impact};
}
function animation(mode,age,travel,time,reduced=false){
 const step=travel*Math.PI/.62,idle=reduced?0:Math.sin(time*3.1), run=mode==='run'||mode==='lunge';
 const power=mode==='run'?1:mode==='walk'?.72:mode==='search'?.50:0;
 const attack=mode==='prepare'?-clamp(age/.35)*.38:mode==='strike'?Math.sin(clamp(age/.27)*Math.PI)*1.15:0;
 const knock=mode==='hit'?Math.sin(clamp(age/.34)*Math.PI)*.52:0;
 const fall=mode==='defeat'?clamp(age/.73):0;
 const leap=mode==='lunge'?Math.sin(clamp(age/.43)*Math.PI)*.27:0;
 return {
  breath:idle*.014, sway:Math.sin(step)*power*(reduced?.015:.045),
  thigh:Math.sin(step)*power*(run?.40:.29),
  footL:Math.max(0,Math.cos(step))*power*.062,footR:Math.max(0,-Math.cos(step))*power*.062,
  arms:Math.cos(step)*power*.31,scan:mode==='search'||mode==='idle'?Math.sin(time*1.6)*.18:0,
  attack,knock,fall:fall*fall*(3-2*fall),leap
 };
}
host.EdenIntruder={brain,animation,lerp};
if(typeof module==='object'&&module.exports)module.exports=host.EdenIntruder;
})(typeof window==='undefined'?globalThis:window);
