/* Frame pacing for the WebGL canvas. HUD and input always stay at display resolution. */
(function(host){
 'use strict';
 const profiles={
  low:{cap:.85,factors:[1,.88,.76,.66]},
  medium:{cap:1.28,factors:[1,.87,.75,.66]},
  high:{cap:2,factors:[1,.90,.80,.72]},
  ultra:{cap:2.25,factors:[1,.88,.76,.66]},
  cinema:{cap:2.45,factors:[1,.86,.74,.62]}
 };
 function effects(mode,tier,touch){
  const enhanced=mode==='high'||mode==='ultra'||mode==='cinema';
  return {post:mode==='low'||tier>=2?'low':enhanced&&tier===0?'high':'medium',
   shadows:enhanced&&tier===0,
   samples:touch?0:enhanced&&tier===0?(mode==='cinema'?4:2):0,
   world:mode==='low'||tier>=2?'low':enhanced&&tier===0?'high':'medium'};
 }
 const sceneTier=Object.freeze({
  low:Object.freeze({particles:0,reflection:0,name:'Минимальная'}),
  medium:Object.freeze({particles:24,reflection:0,name:'Средняя'}),
  high:Object.freeze({particles:48,reflection:320,name:'Высокая'}),
  ultra:Object.freeze({particles:69,reflection:384,name:'Ультра'}),
  cinema:Object.freeze({particles:69,reflection:384,name:'Кинематографическая'})
 });
 function scenePreset(mode,tier,touch){
  const q=Object.hasOwn(sceneTier,mode)?mode:'medium',base=effects(q,tier,touch);
  const level=base.world==='high'?q:base.world,conf=sceneTier[level];
  return {...base,mode:q,level,label:conf.name,particles:touch?Math.min(26,conf.particles):conf.particles,
   reflection:touch?0:conf.reflection};
 }
 function bufferPlan(cssWidth,cssHeight,requested,touch=false,maxDimension=8192){
  const w=Math.max(1,Math.floor(Number.isFinite(cssWidth)?cssWidth:1)),
   h=Math.max(1,Math.floor(Number.isFinite(cssHeight)?cssHeight:1));
  const asked=Number.isFinite(requested)&&requested>0?requested:1;
  const pxBudget=touch?2400000:8294400;
  const dimension=Number.isFinite(maxDimension)&&maxDimension>=128?Math.min(8192,maxDimension):8192;
  const ratio=Math.min(asked,Math.sqrt(pxBudget/(w*h)),dimension/Math.max(w,h));
  return {cssWidth:w,cssHeight:h,width:Math.max(1,Math.floor(w*ratio)),height:Math.max(1,Math.floor(h*ratio)),
   ratio,capped:ratio<asked-.00001};
 }
 function make(onChange,{touch=false}={}){
  let mode='medium',enabled=true,dpr=1,tier=0,previous=null,samples=[],elapsed=0,fast=0,slow=0,fps=null;
  function resetSampling(){previous=null;samples=[];elapsed=0;fast=slow=0}
  function state(){const conf=profiles[mode],base=Math.min(dpr,conf.cap);return {mode,enabled,fps,tier,factor:enabled?conf.factors[tier]:1,ratio:base*(enabled?conf.factors[tier]:1)}}
  const signal=()=>onChange?.(state());
  function setup(q,adaptive,pixelRatio){
   if(!Object.prototype.hasOwnProperty.call(profiles,q))q='medium';
   const newDpr=Number.isFinite(pixelRatio)&&pixelRatio>0?pixelRatio:1;
   if(q!==mode||adaptive!==enabled||dpr!==newDpr){mode=q;enabled=adaptive;dpr=newDpr;tier=0;fps=null;resetSampling();}
   signal();
  }
  function monitor(now){
   if(!Number.isFinite(now))return;
   const last=previous;previous=now;if(last===null)return;
   const dt=now-last;
   // Timer gaps when switching apps or sleeping aren't slow game frames.
   if(dt<=0||dt>900){resetSampling();previous=now;return;}
   elapsed+=dt;samples.push(dt);
   if(elapsed<1200||samples.length<5)return;
   const sorted=samples.slice().sort((a,b)=>a-b);
   const p75=sorted[Math.ceil(sorted.length*.75)-1];
   fps=Math.min(240,Math.round(1000*samples.length/elapsed));
   const unhealthy=touch?p75>35&&fps<30:p75>27&&fps<40;
   const severe=touch?p75>52&&fps<23:p75>42&&fps<25;
   const recover=touch?p75<24&&fps>=43:p75<20&&fps>=52;
   if(enabled){
    slow=unhealthy?slow+1:0;fast=recover?fast+1:0;
    if((severe||slow>=2)&&tier<profiles[mode].factors.length-1){tier++;fast=slow=0;}
    else if(fast>=(touch?6:4)&&tier>0){tier--;fast=slow=0;}
   }
   samples=[];elapsed=0;signal();
  }
  return {setup,monitor,pause:resetSampling,state};
 }
 // At 20 Hz speed should match 60 Hz. Do not fast-forward movement after a stalled tab.
 function travelTime(dt){return Number.isFinite(dt)&&dt>0&&dt<=1.2?Math.min(dt,.10):0;}
 function travelSlices(x,z){return Math.max(1,Math.min(8,Math.ceil(Math.max(Math.abs(x),Math.abs(z))/.105)));}
 const fixturePower=Object.freeze({
  practical:Object.freeze([.36,1.08]),
  task:Object.freeze([.23,.90]),
  signal:Object.freeze([.10,.66])
 });
 function cabinLightPower(role,intensity){
  if(!Number.isFinite(intensity)||intensity<=0)return 0;
  const envelope=Object.hasOwn(fixturePower,role)?fixturePower[role]:null;
  return envelope?Math.max(envelope[0],Math.min(envelope[1],intensity)):intensity;
 }
 function cabinLights(defs,eye,cap){
  const ranked=defs.map((light,i)=>({light,i,d:(light.x-eye.x)**2+(light.z-eye.z)**2})).sort((a,b)=>a.d-b.d||a.i-b.i);
  const zone=eye.z>=26.25&&eye.z<36.25?'medbay':eye.z>=17.17&&eye.z<26.25?'lab':null;
  if(!zone)return ranked.slice(0,cap).map(x=>x.light);
  // Keep the room's authored fixtures anchored to the source even when
  // a nearby lamp behind the bulkhead would otherwise take their budget.
  const inside=ranked.filter(x=>x.light.zone===zone);
  if(!inside.length)return ranked.slice(0,cap).map(x=>x.light);
  const chosen=[];
  const take=(role,n)=>{for(const x of inside)if(chosen.length<cap&&n>0&&x.light.role===role&&!chosen.includes(x)){chosen.push(x);n--;}};
  take('practical',2);
  if(cap>=3)take('task',1);
  if(cap>=4&&inside.some(x=>x.light.role==='signal'&&x.d<14))take('signal',1);
  for(const x of inside)if(chosen.length<cap&&!chosen.includes(x)&&x.light.role!=='signal')chosen.push(x);
  return chosen.map(x=>x.light);
 }
 const bounceProfiles=Object.freeze({
  medReserve:Object.freeze({sky:0xbac7d3,ground:0x48515b,gain:.39}),
  medOnline:Object.freeze({sky:0xc2e0ed,ground:0x536d78,gain:.42}),
  labReserve:Object.freeze({sky:0xc2dce7,ground:0x52636c,gain:.42}),
  labOnline:Object.freeze({sky:0xc9e6f4,ground:0x5d7881,gain:.46}),
  labOptics:Object.freeze({sky:0xc8e8ec,ground:0x5f7c7c,gain:.48})
 });
 function cabinBounce(z,wake,lit=false,offShip=false){
  if(offShip||!Number.isFinite(z))return null;
  if(z>=26.25&&z<36.25)return wake>=1?bounceProfiles.medOnline:bounceProfiles.medReserve;
  if(z>=17.17&&z<26.25)return wake<1?bounceProfiles.labReserve:lit?bounceProfiles.labOptics:bounceProfiles.labOnline;
  return null;
 }
 const shadowStatic=Object.freeze({
  outside:Object.freeze({key:'outside',z:0,h:22,top:25,bottom:-20,near:.5,far:500,bias:-.0005,normalBias:0,resolution:1024}),
  lab:Object.freeze({key:'lab',z:21.42,h:11.2,top:8.6,bottom:-7.9,near:.48,far:33,bias:-.00028,normalBias:.022,resolution:1024}),
  medbay:Object.freeze({key:'medbay',z:31.17,h:11.4,top:8.8,bottom:-8.5,near:.48,far:35,bias:-.00030,normalBias:.024,resolution:1024})
 });
 function cabinShadow(z,enabled,offShip=false){
  if(!enabled)return null;
  if(offShip||!Number.isFinite(z)||z<17.17||z>=36.25)return shadowStatic.outside;
  return z>=26.25?shadowStatic.medbay:shadowStatic.lab;
 }
 function exposureRamp(){
  let from=1,elapsed=0,seconds=.72;
  return {
   begin(level=.77,duration=.72){from=Number.isFinite(level)?Math.max(.70,Math.min(1,level)):1;seconds=Number.isFinite(duration)?Math.max(.28,Math.min(1.05,duration)):.72;elapsed=0;},
   reset(){from=1;elapsed=0;},
   take(dt,reduce=false){
    if(reduce){from=1;return 1;}
    if(from===1)return 1;
    const t=Math.min(1,elapsed/seconds),v=from+(1-from)*t*t*(3-2*t);
    if(t===1){from=1;return 1;}
    elapsed+=Number.isFinite(dt)?Math.max(0,Math.min(.10,dt)):0;
    return v;
   }
  };
 }
 function glowStrength(quality,mode,reduce=false){
  if(reduce||quality==='low'||mode==='off')return 0;
  const high=['high','ultra','cinema'].includes(quality);
  if(mode==='gentle')return high?.072:.042;
  return high?.147:.087;
 }
 function sectorVisibility(z,closed,earth=false){
  if(earth)return {medbay:false,lab:false,beyond:false};
  if(!Number.isFinite(z))return {medbay:true,lab:true,beyond:true};
  const insideMedClosed=closed&&z>=26.65,insideLabClosed=closed&&z<=25.56;
  return {medbay:z>21&&!insideLabClosed,lab:z>14&&z<29.4&&!insideMedClosed,beyond:!insideMedClosed};
 }
 const labOutput=Object.freeze({
  reserve:Object.freeze({mode:'reserve',gain:.34,colors:[0xb2aaa9,0xc3b4a1]}),
  work:Object.freeze({mode:'work',gain:1,colors:[0xd6e8f4,0xe7f4ff]}),
  dim:Object.freeze({mode:'dim',gain:.50,colors:[0x8097ae,0x948fa6]})
 });
 function labLighting(wake,dim){return wake<1?labOutput.reserve:dim?labOutput.dim:labOutput.work;}
 const gradeProfiles=Object.freeze({
  eden:Object.freeze([.985,1.008,1.023]),
  hangar:Object.freeze([1.028,.989,.965]),
  mayak:Object.freeze([1.031,1.023,.984]),
  earth:Object.freeze([.978,1.011,1.036]),
  neutral:Object.freeze([1,1,1])
 });
 function chapterGrade(zone){return Object.hasOwn(gradeProfiles,zone)?gradeProfiles[zone]:gradeProfiles.neutral;}
 host.EdenPerformance={make,effects,travelTime,travelSlices,cabinLightPower,cabinLights,cabinBounce,cabinShadow,exposureRamp,glowStrength,scenePreset,bufferPlan,sectorVisibility,labLighting,chapterGrade};
})(typeof window==='undefined' ? globalThis : window);
