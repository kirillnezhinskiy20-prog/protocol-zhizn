/* Fictional finale, serialized phase and transport manifests. */
(function(host){
'use strict';
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h)),distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),v3=(x,y,z)=>({x,y,z});
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
const maxHp=[177,221,255],guns={pulse:{damage:24,range:52,tick:.22,cost:8},resonator:{damage:45,range:56,tick:.55,cost:15}},interval=7.6;
function clean(v){
 const cleared=clamp(Math.round(Number(v?.cleared)||0),0,3),groups=cleared===3?clamp(Math.round(Number(v?.groups)||0),0,3):0,
  returned=groups===3&&v?.returned===true;
 return {cleared,groups,rescued:groups*10,returned,found:cleared===3&&v?.found===true,artifacts:v?.found===true&&cleared===3?['С-12']:[],
  phase:returned?'returned':groups===3?'exit':cleared===3?'transport':'battle'};
}
function mount(R,data={},events={}){
 let state=clean(data),wave=-1,clock=0,hp=100,charge=100,shot=-5,down=false,regen=0,allies=[],foes=[],strike=[],used=new Set();
 let bossHp=0,openUntil=0,nextCue=0,cues=0,batch=null,shadow=0;
 const hurtOpt=({story:.55,easy:.67,normal:1,hard:1.26})[events.difficulty]||1;
 const snapshot=()=>clean(state),emit=(id,q)=>events.emit?.(id,q),save=()=>events.checkpoint?.(snapshot()),set=q=>{state=clean({...state,...q});save();};
 function reset(){
  wave=-1;hp=charge=100;down=false;foes=[];allies=[];strike=[];used=new Set();shot=-5;regen=0;bossHp=0;openUntil=0;nextCue=0;cues=0;batch=null;shadow=0;
  const p=R.checkpoints[state.cleared];return v3(p[0],R.terrain(...p)+1.62,p[1]);
 }
 function mark(kind,x,z,i){return {id:wave+'-'+i,kind,fly:false,x,y:R.terrain(x,z),z,yaw:0,hp:kind==='raker'?84:49,phase:'stalk',until:clock+i*.21,cue:null,hit:0,seed:i*1.72};}
 function activate(n){
  wave=n;hp=Math.max(hp,78);charge=Math.max(charge,96);bossHp=maxHp[n];openUntil=clock;nextCue=clock+2.55;cues=0;strike=[];
  foes=n===0?[]:n===1?[mark('runner',-11.69,-31.32,0),mark('raker',13.6,-40.32,1)]:[mark('runner',-7.5,-35.92,0),mark('raker',14.2,-44.71,1)];
  allies=n!==2?[]:[
   {id:'atlas',x:3.47,z:-18.42,y:0,yaw:0,step:0,kick:0,time:clock+1.4},
   {id:'ore',x:-13.71,z:-23.8,y:0,yaw:0,step:0,kick:0,time:clock+2.35},
   {id:'mica',x:15.05,z:-24.25,y:0,yaw:0,step:0,kick:0,time:clock+2.72}];
  emit('start',n);
 }
 function hurt(n,source){
  if(n<=0||down||wave<0)return;hp=Math.max(0,hp-Math.round(n*hurtOpt));emit('hurt',{hp,source});
  if(!hp){down=true;strike=[];emit('down',wave);}
 }
 const ground=p=>R.terrain(p.x,p.z);
 const bossPoint=()=>v3(R.boss.x+Math.sin(clock*.58)*(wave>0?.37:0),[6.22,5.08,7.46][Math.max(0,wave)]+Math.sin(clock*1.32)*.11,R.boss.z+3.03);
 const targetPoint=e=>e.kind==='boss'?bossPoint():v3(e.x,e.y+(e.kind==='raker'?1.36:.73),e.z);
 function move(e,x,z,step){
  const dx=x-e.x,dz=z-e.z,l=Math.hypot(dx,dz);if(l<.04)return 0;
  step=Math.min(l,step);const before=v3(e.x,0,e.z);let [u,v]=R.walk(e.x,e.z,e.x+dx/l*step,e.z+dz/l*step,.49,state.cleared);
  if(u===e.x&&v===e.z){
   const side=Math.sin(clock*.91+(e.seed||1.2))<0?-1:1;
   [u,v]=R.walk(e.x,e.z,e.x+dz/l*step*side,e.z-dx/l*step*side,.49,state.cleared);
  }
  e.x=u;e.z=v;const t=Math.atan2(dx,dz),a=t-e.yaw;e.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*.22;
  return distance(e,before);
 }
 function damageEnemy(e,n){
  if(!e.hp)return;e.hp=Math.max(0,e.hp-n);e.hit=clock+.17;
  if(e.hp===0){e.phase='fall';e.until=clock+.62;emit('defeat',e.id);}
 }
 function ensureClear(){
  if(wave<0||down||bossHp>0||foes.some(e=>e.hp))return false;
  const done=wave;set({cleared:done+1});wave=-1;strike=[];save();emit('clear',done);return true;
 }
 function fire(o,dir,mode='pulse'){
  if(wave<0||down||!finite(o)||!finite(dir))return false;
  const gun=guns[mode]||guns.pulse,len=Math.hypot(dir.x,dir.y,dir.z);
  if(len<.00001||clock-shot<gun.tick||charge<gun.cost)return false;
  shot=clock;regen=clock+.39;charge-=gun.cost;
  const v=v3(dir.x/len,dir.y/len,dir.z/len);
  let stop=R.trace(o,v,gun.range,state.cleared),enemy=null;
  for(const e of [...foes,...(bossHp>0?[{kind:'boss',hp:bossHp}]:[])]){
   if(e.hp<=0)continue;
   const body=targetPoint(e),x=body.x-o.x,y=body.y-o.y,z=body.z-o.z,L=x*v.x+y*v.y+z*v.z,rr=e.kind==='boss'?1.14:e.kind==='raker'?.87:.60;
   if(L<.2||L>stop+rr)continue;
   const d2=(x-v.x*L)**2+(y-v.y*L)**2+(z-v.z*L)**2;
   if(d2>=rr*rr)continue;
   const hit=L-Math.sqrt(rr*rr-d2);
   if(hit<stop){stop=Math.max(.2,hit);enemy=e;}
  }
  let hit=!!enemy;
  if(enemy?.kind==='boss'){
   hit=clock<openUntil;
   if(hit)bossHp=Math.max(0,bossHp-gun.damage-(mode==='resonator'?5:0));
   else emit('shield');
  }else if(enemy)damageEnemy(enemy,gun.damage);
  emit('fire',{from:o,to:v3(o.x+v.x*stop,o.y+v.y*stop,o.z+v.z*stop),mode,hit});ensureClear();return true;
 }
 function cue(p){
  const i=cues++,b=R.boss,x=p.x,z=p.z,y=ground(p),base={at:clock+1.23,end:clock+1.78,done:false};
  const push=(id,ax,az,r,delay,type)=>{
   if(!R.room(ax,az))return;
   strike.push({...base,id:i+'.'+id,x:ax,z:az,y:R.terrain(ax,az),r,at:base.at+delay,end:base.end+delay,type});
  };
  if(i%3===0&&wave<2){
   const a=Math.atan2(x-b.x,z-b.z),repeat=wave===0?3:4;
   for(let j=0;j<repeat;j++){
    const l=7+j*3.92;push(j,b.x+Math.sin(a)*l,b.z+Math.cos(a)*l,2.52+j*.27,j*.13,'sweep');
   }
  }else{
   push(0,x,z,wave===0?2.99:3.38,0,wave===0?'strike':'quake');
   if(wave>=1)push(1,x+Math.sin(i*.89)*4.71,z+Math.cos(i*.89)*4.71,2.46,.40,'strike');
   if(wave===2)push(2,x-Math.sin(i*.89)*4.48,z-Math.cos(i*.89)*4.48,2.49,.62,'strike');
  }
  nextCue=clock+(wave===0?4.65:wave===1?4.26:3.73);emit('warn',wave);
 }
 function tick(dt,p){
  dt=clamp(Number(dt)||0,0,.13);if(!finite(p))return;clock+=dt;
  if(batch){
   batch.t=Math.min(interval,batch.t+dt);
   if(batch.id===2&&batch.t>=3.36&&!batch.shadow){batch.shadow=true;shadow=clock+4.3;emit('shadow');}
   if(batch.t>=interval){const num=batch.id+1;batch=null;set({groups:num});emit('batchDone',num);}
  }
  if(wave<0||down)return;
  if(clock>=regen)charge=Math.min(100,charge+dt*13.8);
  if(bossHp>0&&clock>=nextCue)cue(p);
  for(const a of strike)if(!a.done&&clock>=a.at){
   a.done=true;
   if(distance(p,a)<a.r&&p.y-a.y<2.51&&p.y-a.y>.35)hurt(a.type==='quake'?22:a.type==='sweep'?16:14,a.type);
   emit('burst',a);
  }
  strike=strike.filter(s=>s.end>clock);
  for(const e of foes){
   if(!e.hp)continue;const d=distance(e,p);
   if(e.phase==='stalk'){
    if(d>1.42)move(e,p.x,p.z,(e.kind==='runner'?5.1:3.06)*dt);
    if(d<3.19&&clock>e.until&&Math.abs(ground(e)-ground(p))<1.6){e.phase='warn';e.until=clock+.61;emit('warn','creature');}
   }else if(e.phase==='warn'&&e.until<clock){
    if(d<2.51&&p.y-ground(e)<2.43)hurt(e.kind==='runner'?11:16,'creature');
    e.phase='stalk';e.until=clock+1.64;
   }
   e.y=ground(e);
  }
  for(const a of allies){
   const e=foes.find(v=>v.hp>0);
   const v=e?targetPoint(e):bossPoint(),o=v3(a.x,a.y+1.35,a.z),d=distance(a,v);
   a.step=d>11.8?move(a,v.x,v.z,3.8*dt)/Math.max(.00001,dt):0;a.y=ground(a);
   const r=Math.atan2(v.x-o.x,v.z-o.z)-a.yaw;a.yaw+=Math.atan2(Math.sin(r),Math.cos(r))*Math.min(1,dt*8);
   a.kick=Math.max(0,a.kick-3.1*dt);
   if(clock>a.time&&d<22&&R.clearShot(o,v,state.cleared)){
    a.time=clock+.90;a.kick=.87;
    if(e)damageEnemy(e,11);else if(clock<openUntil)bossHp=Math.max(1,bossHp-4.1);
    emit('ally',{from:o,to:v,mode:'ally',hit:true});
   }
  }
  ensureClear();
 }
 function near(p){
  if(!finite(p))return null;
  if(state.cleared===0&&wave<0&&distance(R.stage,p)<2.63)return {id:'enter',wave:0};
  if(state.cleared<3&&distance(R.nodes[state.cleared],p)<2.78)return {id:'node',wave:state.cleared};
  if(state.cleared===3){
   if(distance(R.relay,p)<2.83)return {id:'relay'};
   if(distance(R.sample,p)<2.49)return {id:'sample'};
   if(distance(R.exit,p)<2.81)return {id:'exit'};
  }
  for(const a of R.supplies)if(!used.has(a.id)&&distance(p,a)<1.86&&Math.abs(ground(p)-ground(a))<.58)return {id:a.id,kind:a.kind};
  return null;
 }
 function use(p){
  const a=near(p);if(!a||down)return null;
  if(a.id==='enter'){activate(0);return a;}
  if(a.id==='node'){
   if(wave<0)activate(a.wave);
   openUntil=clock+([8.9,8.0,7.4][a.wave]);charge=Math.max(charge,61);emit('opening',a.wave);return a;
  }
  if(a.id==='relay'){
   if(!batch&&state.groups<3){batch={id:state.groups,t:.00001,shadow:false};emit('batchStart',batch.id);}
   return {...a,active:!!batch,groups:state.groups};
  }
  if(a.id==='sample')return a;
  if(a.id==='exit')return {...a,ready:state.groups===3};
  if(a.kind==='health'&&hp>=99||a.kind==='charge'&&charge>=99)return a;
  if(a.kind==='health')hp=Math.min(100,hp+47);
  else charge=Math.min(100,charge+59);
  used.add(a.id);emit('supply',a);return a;
 }
 function sample(p,seen){
  if(!p||state.cleared!==3||distance(R.sample,p)>2.49||!Array.isArray(seen)||!seen.includes('off')||!seen.includes('on'))return false;
  if(!state.found){set({found:true});emit('sample');}return true;
 }
 function returnHome(p){
  if(!p||state.groups!==3||distance(R.exit,p)>2.86)return false;
  if(!state.returned){set({returned:true});emit('returned');}return true;
 }
 function pressure(){return wave<0||down?0:clamp(.44+wave*.18+foes.filter(e=>e.hp>0).length*.065,0,1);}
 const visual=()=>({clock,wave,hp,charge,allies,foes,strike,used,down,bossHp,bossPoint:bossPoint(),exposed:clock<openUntil,
  healthMax:maxHp[wave]||0,batch:batch?{id:batch.id,t:batch.t,progress:batch.t/interval}:null,shadow:Math.max(0,shadow-clock)});
 return {reset,fire,tick,near,use,pressure,snapshot,visual,targetPoint,sample,returnHome};
}
const api={mount,clean,guns,maxHp,interval};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenEvacuationState=api;
})(typeof globalThis==='undefined'?window:globalThis);
