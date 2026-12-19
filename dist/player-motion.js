(function(host){
'use strict';
const jumpSpec=Object.freeze({height:.76,duration:.62,buffer:.115});
function jumping(){
 const {height,duration,buffer}=jumpSpec;
 const gravity=8*height/(duration*duration),impulse=4*height/duration;
 let time=duration,offset=0,pending=null;
 return {
  launch(grounded=true){if(!grounded||time<duration)return false;pending=null;time=0;offset=0;return true;},
  queue(source){
   const remaining=duration-time;
   if(!source||remaining<=0||remaining>buffer)return false;
   pending=source;return true;
  },
  takeBuffered(){if(time<duration)return null;const item=pending;pending=null;return item;},
  tick(dt){if(time>=duration)return false;time=Math.min(duration,time+Math.max(0,Number.isFinite(dt)?dt:0));
   offset=time===duration?0:Math.max(0,impulse*time-.5*gravity*time*time);
   return time===duration;
  },
  reset(){time=duration;offset=0;pending=null;},
  get active(){return time<duration;},get offset(){return offset;}
 };
}
const edgeGraceSeconds=.085;
function edgeJumpWindow(){
 let grace=0,queued=null;
 return {
  tick(dt,onLedge){
   grace=onLedge?edgeGraceSeconds:Math.max(0,grace-(Number.isFinite(dt)?Math.max(0,dt):0));
  },
  take(){if(grace<=0)return false;grace=0;queued=null;return true;},
  queue(source,secondsToGround){
   if(source&&Number.isFinite(secondsToGround)&&secondsToGround>0&&secondsToGround<=jumpSpec.buffer)queued=source;
  },
  land(){const source=queued;queued=null;grace=0;return source;},
  reset(){queued=null;grace=0;}
 };
}
function ledgeOverlap(ledge,x,z,r=ledge?.r){
 return !!ledge&&[x,z,r].every(Number.isFinite)&&Math.abs(x-ledge.x)<ledge.w*.5+r&&Math.abs(z-ledge.z)<ledge.d*.5+r;
}
function ledgeMount(ledge,x,z,forward,clear){
 if(!ledge||!Number.isFinite(forward)||forward<.54||Math.abs(x-ledge.x)>ledge.w*.33)return null;
 const edge=z-ledge.z-ledge.d*.5;
 if(edge<ledge.r-.005||edge>ledge.r+.49||!clear(x,z,0))return null;
 const to={x:Math.min(ledge.x+ledge.w*.24,Math.max(ledge.x-ledge.w*.24,x)),z:ledge.z};
 if(!clear(to.x,to.z,ledge.h))return null;
 return {from:{x,z},to,h:ledge.h,age:0};
}
function traversePlayer(position,dx,dz,pass,afterSlice){
 if(![position?.x,position?.z,dx,dz].every(Number.isFinite)||typeof pass!=='function')return false;
 const limit=.09,maximum=16*limit;
 const distance=Math.hypot(dx,dz),ratio=distance>maximum?maximum/distance:1;
 if(!ratio||distance===0)return false;dx*=ratio;dz*=ratio;
 const slices=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/limit));
 const xStep=dx/slices,zStep=dz/slices;
 for(let i=0;i<slices;i++){
  const from=position.z;
  if(xStep&&pass(position.x+xStep,position.z))position.x+=xStep;
  if(zStep&&pass(position.x,position.z+zStep))position.z+=zStep;
  if(afterSlice?.(from,position))return true;
 }
 return false;
}
// Short time-based filter for jitter during analog turns. No coasting.
function analogSteering(){
 let x=0,forward=0;
 function reset(){x=forward=0;}
 return {reset,tick(dt,raw,keyboard=false){
  if(keyboard||!(raw.x||raw.forward)){reset();return raw;}
  const dot=x*raw.x+forward*raw.forward;
  const blend=dot<=0?1:-Math.expm1(-Math.min(.1,Math.max(0,dt||0))*39);
  x+=(raw.x-x)*blend;forward+=(raw.forward-forward)*blend;
  return {x,forward};
 }};
}
function gaitSpeed(){
 let speed=0;
 return {
  tick(dt,target,engaged){
   if(!engaged||!Number.isFinite(target)||target<=0){speed=0;return speed;}
   dt=Math.min(.12,Math.max(0,Number.isFinite(dt)?dt:0));
   if(!dt)return speed;
   const rate=target>speed?16:27;
   // Responsive first step, then accelerate only while intentional input remains.
   if(!speed)speed=target*.70;
   speed+=(target-speed)*-Math.expm1(-dt*rate);
   return speed;
  },
  reset(){speed=0;}
 };
}
// Keep the lived-in camera movement separate from input and collision.
function walkingView(){
 let phase=0, amplitude=0, landingAge=1, offset=0;
 const tau=2*Math.PI;
 return {
  tick(dt,distance,running,airHeight=0,landed=false){
   dt=Math.min(.10,Math.max(0,dt||0));
   if(!dt)return offset;
   const speed=Math.max(0,distance)/dt;
   const engagement=Math.min(1,speed/(running?7.4:4.5));
   const target=(running?.023:.012)*engagement;
   amplitude+=(target-amplitude)*-Math.expm1(-dt*(target>amplitude?15:19));
   phase=(phase+Math.max(0,distance)*tau/(running?1.52:1.16))%tau;
   landingAge=landed?0:Math.min(1,landingAge+dt);
   const p=Math.min(1,landingAge/.23);
   const dip=.020*Math.sin(Math.PI*p)*Math.exp(-1.9*p);
   const grounded=Math.max(0,1-airHeight/.14);
   offset=(Math.cos(phase)*.8-Math.sin(phase*2)*.2)*amplitude*grounded-dip;
   return offset;
  },
  reset(){phase=amplitude=offset=0;landingAge=1;},
  get offset(){return offset;}
 };
}
function guardLook(surface,playing,viewport=()=>host.innerWidth){
 if(!surface)return;
 const edgePx=28;
 surface.addEventListener('touchstart',event=>{
  if(!playing()||!event.cancelable)return;
  const w=viewport();if(!Number.isFinite(w)||w<=edgePx*2)return;
  const edge=Array.from(event.changedTouches||[]).some(t=>t.clientX<=edgePx||t.clientX>=w-edgePx);
  if(edge)event.preventDefault();
 },{passive:false});
 surface.addEventListener('touchmove',event=>{
  if(playing()&&event.cancelable)event.preventDefault();
 },{passive:false});
}
function guardSceneGestures(surface,playing){
 if(!surface||typeof playing!=='function')return;
 function cancel(e){if(playing()&&e.cancelable)e.preventDefault();}
 // WebKit exposes pinch as a separate gesture stream; never suppress it in menus.
 for(const type of ['gesturestart','gesturechange'])surface.addEventListener(type,cancel,{passive:false});
 surface.addEventListener('touchmove',e=>{if(e.touches?.length>1)cancel(e);},{passive:false});
}
// Radial dead zone: preserves the stick direction and has no speed jump at its edge.
function radialStick(x=0,y=0,dead=.19){
 const length=Math.hypot(x,y);
 if(!Number.isFinite(length)||length<=dead)return [0,0];
 const scale=(Math.min(1,length)-dead)/((1-dead)*length);
 return [x*scale,y*scale];
}
// World units are metres. Preserve the existing view offsets for each established setting.
const eyeHeights=Object.freeze({eden:1.70,deck:1.68,city:1.67,base:1.66});
function eyeHeight(zone,terrain=0){return (Object.hasOwn(eyeHeights,zone)?eyeHeights[zone]:eyeHeights.deck)+(Number.isFinite(terrain)?terrain:0);}
const scale=Object.freeze({units:'metres',eyeHeights,eyeHeight});
function movementAxes(keys,{touchX=0,touchForward=0,padX=0,padForward=0}={}){
 const pressed=k=>typeof keys?.has==='function'?keys.has(k):!!keys?.[k];
 const sane=x=>Number.isFinite(x)?x:0;
 // Raw combined intent is normalized once by each scene's existing movement clock.
 return {x:Number(pressed('KeyD'))-Number(pressed('KeyA'))+sane(touchX)+sane(padX),
  forward:Number(pressed('KeyW'))-Number(pressed('KeyS'))+sane(touchForward)+sane(padForward)};
}
const pitchLimit=1.15,tau=Math.PI*2;
function cameraMove(strafe,forward,yaw,distance=1){
 if(![strafe,forward,yaw,distance].every(Number.isFinite)||distance<=0)return {x:0,z:0};
 const scale=distance/Math.max(1,Math.hypot(strafe,forward)),sin=Math.sin(yaw),cos=Math.cos(yaw);
 return {x:(strafe*cos-forward*sin)*scale,z:(-strafe*sin-forward*cos)*scale};
}
function cameraStep(yaw,pitch,dx,dy,gain=1,inverted=false){
 const clamp=(n,m)=>Math.max(-m,Math.min(m,n));
 const sane=n=>Number.isFinite(n)?n:0;
 const x=clamp(sane(dx)*sane(gain),Math.PI),y=clamp(sane(dy)*sane(gain),2*pitchLimit);
 yaw=sane(yaw);pitch=clamp(sane(pitch),pitchLimit);
 const newYaw=((yaw-x+Math.PI)%tau+tau)%tau-Math.PI;
 const newPitch=clamp(pitch-y*(inverted?-1:1),pitchLimit);
 return {yaw:newYaw,pitch:newPitch,distance:Math.hypot(x,newPitch-pitch)};
}
// Soft near center, linear at full stick; no smoothing queue behind pointer aim.
function touchAimGain(dot,range){
 if(!Number.isFinite(dot)||!Number.isFinite(range)||range<1.5||range>13)return 1;
 const inner=Math.cos(.019),outer=Math.cos(.057);
 const t=Math.max(0,Math.min(1,(dot-outer)/(inner-outer)));
 return 1-.22*t*t*(3-2*t);
}
function lookStick(value){const n=Math.max(-1,Math.min(1,Number.isFinite(value)?value:0));return n*(.55+.45*Math.abs(n));}
function touchStick(x,y,width){
 if(![x,y,width].every(Number.isFinite)||width<=20)return {x:0,y:0,dx:0,dy:0};
 const radius=width*.32,distance=Math.hypot(x,y);
 if(!distance)return {x:0,y:0,dx:0,dy:0};
 const ux=x/distance,uy=y/distance,shown=Math.min(radius,distance);
 const dead=Math.min(radius*.33,Math.max(3,radius*.14));
 const linear=Math.max(0,Math.min(1,(distance-dead)/(radius-dead)));
 const strength=linear*(.80+.20*linear*linear);
 return {x:ux*strength,y:uy*strength,dx:ux*shown,dy:uy*shown};
}

host.EdenMotion={analogSteering,jumpSpec,jumping,edgeJumpWindow,ledgeOverlap,ledgeMount,traversePlayer,gaitSpeed,walkingView,guardLook,guardSceneGestures,radialStick,scale,movementAxes,touchStick,cameraMove,cameraStep,lookStick,touchAimGain};
if(typeof module==='object'&&module.exports)module.exports=host.EdenMotion;
})(typeof window==='undefined'?globalThis:window);
