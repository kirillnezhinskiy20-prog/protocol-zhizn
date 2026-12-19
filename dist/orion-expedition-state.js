/* Expedition survey progression, robot schedules and a fictional training instrument. */
(function(host){
'use strict';
const beats=['orionSignature','orionLink','evaExplain','orionDays','evaDays','orionTime','orionNetwork'];
const recordKeys=['relay','control','pair'];
const correct='common-signal';
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const itemNames={signalScanner:'БИОСКАНЕР МК‑II',pulseTool:'ИМПУЛЬСНЫЙ ИЗЛУЧАТЕЛЬ'};
function clean(raw){
 const entry=raw?.entry===true,greet=entry&&raw?.greet===true,records=greet?recordKeys.filter(k=>raw?.records?.includes?.(k)):[],
  study=greet&&records.length===3&&raw?.study===true,gear=study&&raw?.gear===true,marks=gear?clamp(Math.round(Number(raw?.marks)||0),0,3):0,
  ready=marks===3&&raw?.ready===true;
 return {entry,greet,records,study,gear,marks,ready,phase:ready?'outbound':gear?'practice':study?'equipment':greet?'survey':entry?'camp':'approach',
  items:gear?{signalScanner:2,pulseTool:1}:{}};
}
function mount(R,raw,events={}){
 let state=clean(raw),now=0,lastShot=-9;
 const robots=R.patrols.map(({id,kind,loop,pace})=>({id,kind,loop,pace,i:0,x:loop[0][0],z:loop[0][1],yaw:0,speed:0,work:0,wait:kind==='repair'?.8:0}));
 const publish=(t,data)=>events.emit?.(t,data);
 const save=()=>events.checkpoint?.(snapshot()),snapshot=()=>clean(state),patch=q=>{state=clean({...state,...q});save();};
 const permissions=()=>({entry:state.entry,lab:state.study});
 const at=(p,id,r=2.2)=>p&&R.stops[id]&&dist(p,R.stops[id])<r;
 function near(p){
  let q=null,d=3.0;
  for(const [id,v] of Object.entries(R.stops)){
   const here=dist(p,v);
   if(here<d&&(id!=='pulse'||state.gear)){q={...v,id};d=here;}
  }
  return q;
 }
 function act(id,p){
  if(!at(p,id,id==='field'?2.9:2.55))return null;
  if(id==='scanner'){
   if(!state.entry){patch({entry:true});publish('entry');}
   return {id};
  }
  if(id==='commander'&&state.entry){
   return {id,greet:state.greet,lines:beats};
  }
  if(id==='biosense'&&state.greet)return {id,records:[...state.records],study:state.study};
  if(id==='relay'&&state.greet){
   if(!state.records.includes('relay')){patch({records:[...state.records,'relay']});publish('record','relay');}
   return {id};
  }
  if(id==='repair'||id==='archive')return state.entry?{id}:null;
  if(id==='locker'&&state.study){
   if(!state.gear){patch({gear:true});publish('gear');}
   return {id,gear:state.gear};
  }
  if(id==='pulse'&&state.gear)return {id,marks:state.marks};
  if(id==='field'){
   if(state.marks===3&&!state.ready){patch({ready:true});publish('ready');}
   return {id,ready:state.ready};
  }
  return null;
 }
 function greet(p){
  if(!state.entry||state.greet||!at(p,'commander',2.55))return false;
  patch({greet:true});publish('survey');return true;
 }
 function capture(id,p){
  if(!state.greet||!at(p,'biosense',2.62)||!['control','pair'].includes(id)||state.records.includes(id))return false;
  if(id==='pair'&&(!state.records.includes('control')||!state.records.includes('relay')))return false;
  patch({records:[...state.records,id]});publish('record',id);return true;
 }
 function conclude(id,p){
  if(!at(p,'biosense',2.62)||state.records.length<3||id!==correct)return false;
  if(!state.study){patch({study:true});publish('study');}return true;
 }
 const trials=[[-1.42,1.43,-63.28],[1.14,2.17,-63.39],[.09,2.54,-64.26]];
 function target(){return state.gear&&state.marks<3?trials[state.marks]:null;}
 function fire(o,v){
  if(!state.gear||lastShot+.24>now||!o||!v||o.z> -56.42||o.z< -63||Math.abs(o.x)>6.5||!Number.isFinite(o.y))return false;
  const h=Math.hypot(v.x,v.y,v.z);if(!(h>.0001))return false;
  lastShot=now;
  const p=target(),x=v.x/h,y=v.y/h,z=v.z/h;let travel=7,hit=false;
  if(p){
   const dx=p[0]-o.x,dy=p[1]-o.y,dz=p[2]-o.z,k=dx*x+dy*y+dz*z;
   if(k>.20&&k<10.5&&Math.hypot(dx-k*x,dy-k*y,dz-k*z)<.61){hit=true;travel=k;patch({marks:state.marks+1});publish('mark',state.marks);}
  }
  publish('pulse',{from:o,to:{x:o.x+x*travel,y:o.y+y*travel,z:o.z+z*travel},hit});return true;
 }
 function tick(dt){
  dt=clamp(Number(dt)||0,0,.13);now+=dt;
  for(const q of robots){
   const p=q.loop[(q.i+1)%q.loop.length],dx=p[0]-q.x,dz=p[1]-q.z,L=Math.hypot(dx,dz);
   if(q.wait>0){q.wait=Math.max(0,q.wait-dt);q.speed*=Math.exp(-dt*5);q.work+=(Number(q.kind==='repair')-q.work)*(1-Math.exp(-dt*4));continue;}
   q.work*=Math.exp(-dt*3);
   if(L<.14){q.i=(q.i+1)%q.loop.length;q.wait=q.kind==='repair'?(q.i===0?4.7:1.55):.55;q.speed=0;continue;}
   const l=Math.min(L,q.pace*dt),turn=Math.atan2(dx,dz),a=turn-q.yaw;
   q.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*6.8));q.x+=dx/L*l;q.z+=dz/L*l;q.speed=q.pace;
  }
 }
 const visual=()=>({robots,now,dummy:target(),marks:state.marks});
 return {act,greet,near,capture,conclude,fire,tick,visual,snapshot,permissions};
}
const api={mount,beats,itemNames,recordKeys,correct,clean};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenOrionExpeditionState=api;
})(typeof globalThis==='undefined'?window:globalThis);
