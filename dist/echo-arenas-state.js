/* Fictional combat state; arena boundaries, reversible checkpoints and route authorization. */
(function(host){
'use strict';
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
const cast={runner:{hp:54,body:.68,radius:.58,speed:5.25,recover:1.55},raker:{hp:92,body:1.43,radius:.70,speed:3.37,recover:1.73},medusa:{hp:125,body:0,radius:1.08,speed:2.55,recover:2.26},crown:{hp:154,body:0,radius:1.22,speed:3.06,recover:1.84}};
const guns={pulse:{damage:24,range:32,tick:.22,cost:8},resonator:{damage:47,range:39,tick:.59,cost:16}};
function clean(v){
 const cleared=clamp(Math.round(Number(v?.cleared)||0),0,3),human=cleared===3&&v?.human===true;
 return {cleared,human,sample:cleared>=2&&v?.sample===true,artifacts:cleared>=2&&v?.sample===true?['С-06']:[],phase:human?'human':cleared===3?'relay':'route'};
}
function mount(R,data={},events={}){
 let state=clean(data),wave=-1,clock=0,hp=100,charge=100,shot=-5,down=false,regen=0,allies=[],foes=[],strike=[],used=new Set();
 const hurtOpt=({story:.55,easy:.67,normal:1,hard:1.3})[events.difficulty]||1;
 const snapshot=()=>clean(state),emit=(id,q)=>events.emit?.(id,q),save=()=>events.checkpoint?.(snapshot()),v3=(x,y,z)=>({x,y,z});
 function pos(id){const p=R.checkpoints[id];return v3(p[0],R.terrain(...p)+1.62,p[1]);}
 function reset(){
  wave=-1;hp=charge=100;down=false;foes=[];allies=[];strike=[];used=new Set();shot=-5;regen=0;return pos(state.cleared);
 }
 function create(kind,x,z,i){
  const cfg=cast[kind],fly=kind==='medusa'||kind==='crown',y=R.terrain(x,z)+(fly?3.7+Math.sin(i)*.67:0);
  return {id:wave+'-'+i,kind,fly,x,y,z,yaw:0,hp:cfg.hp,max:cfg.hp,phase:'stalk',until:clock+.24+i*.1,cue:null,hit:0,seed:i*1.72+wave*1.37,act:0,reorbit:clock+.56};
 }
 function enter(n,p){
  if(wave>=0||down||n!==state.cleared||n>=3||!finite(p)||distance(p,R.starts[n])>3.32)return false;
  wave=n;hp=Math.max(hp,72);charge=Math.max(charge,85);foes=R.waves[n].map(([k,x,z],i)=>create(k,x,z,i));
  allies=n===0?[]:[
   {id:'ore',x:-3.2,z:R.starts[n].z-2,y:R.terrain(-3.2,R.starts[n].z-2),yaw:0,step:0,kick:0,time:clock+1.4},
   ...(n===2?[{id:'mica',x:3.34,z:R.starts[n].z-2.2,y:R.terrain(3.34,R.starts[n].z-2.2),yaw:.21,step:0,kick:0,time:clock+2.35}]:[])];
  strike=[];emit('start',n);return true;
 }
 function hurt(n,source){
  if(n<=0||down||wave<0)return;
  hp=Math.max(0,hp-Math.round(n*hurtOpt));emit('hurt',{hp,source});
  if(!hp){down=true;strike=[];emit('down',wave);}
 }
 function ground(p){return R.terrain(p.x,p.z);}
 function move(e,x,z,step){
  const dx=x-e.x,dz=z-e.z,l=Math.hypot(dx,dz);if(l<.04)return 0;
  step=Math.min(l,step);const before=v3(e.x,e.y,e.z),origin={x:e.x,y:e.y,z:e.z},nx=e.x+dx/l*step,nz=e.z+dz/l*step;
  let next=R.actorWalk(e.kind,origin,{x:nx,y:e.y,z:nz},state.cleared,e.dashing);
  if(next.x===e.x&&next.z===e.z){
   const side=Math.sin(clock*.91+e.seed)<0?-1:1;
   for(const direction of [side,-side]){
    next=R.actorWalk(e.kind,origin,{x:e.x+dz/l*step*direction,y:e.y,z:e.z-dx/l*step*direction},state.cleared,e.dashing);
    if(next.x!==e.x||next.z!==e.z)break;
   }
  }
  e.x=next.x;e.y=next.y;e.z=next.z;
  const t=Math.atan2(dx,dz),a=t-e.yaw;e.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*.22;
  return distance(e,before);
 }

 function targetPoint(e){return v3(e.x,e.y+cast[e.kind].body,e.z);}
 function damageEnemy(e,n){
  if(e.hp<=0)return;
  e.hp=Math.max(0,e.hp-n);e.hit=clock+.17;
  if(e.hp===0){e.phase='fall';e.until=clock+.62;e.cue=null;emit('defeat',e.id);}
 }
 function ensureClear(){
  if(wave<0||down||foes.some(e=>e.hp>0))return false;
  const done=wave;state=clean({...state,cleared:done+1});wave=-1;strike=[];save();emit('clear',done);return true;
 }
 function fire(o,dir,mode='pulse'){
  if(wave<0||down||!finite(o)||!finite(dir))return false;
  const gun=guns[mode]||guns.pulse,len=Math.hypot(dir.x,dir.y,dir.z);
  if(len<.00001||clock-shot<gun.tick||charge<gun.cost)return false;
  shot=clock;regen=clock+.43;charge-=gun.cost;
  const v=v3(dir.x/len,dir.y/len,dir.z/len);
  let stop=R.trace(o,v,gun.range,state.cleared);let enemy=null;
  for(const e of foes){
   if(e.hp<=0)continue;
   const body=targetPoint(e),x=body.x-o.x,y=body.y-o.y,z=body.z-o.z,L=x*v.x+y*v.y+z*v.z,rr=cast[e.kind].radius;
   if(L<.2||L>stop+rr)continue;
   const d2=(x-v.x*L)**2+(y-v.y*L)**2+(z-v.z*L)**2;
   if(d2>=rr*rr)continue;
   const hit=L-Math.sqrt(rr*rr-d2);
   if(hit<stop){stop=Math.max(.2,hit);enemy=e;}
  }
  if(enemy)damageEnemy(enemy,gun.damage+(mode==='resonator'&&enemy.fly?5:0));
  emit('fire',{from:o,to:v3(o.x+v.x*stop,o.y+v.y*stop,o.z+v.z*stop),mode,hit:!!enemy});
  ensureClear();return true;
 }
 function placeCue(e,p,dash=false){
  const y=ground(p),x=p.x,z=p.z;
  if(e.fly){
   const double=e.kind==='crown'&&e.act%2===0;
   strike.push({id:e.id+':'+e.act,x,z,y,r:double?4.1:3.26,at:clock+(double?1.13:1.01),end:clock+(double?1.57:1.44),type:double?'ring':'pool',done:false});
   if(double){
    const phi=Math.atan2(e.z-z,e.x-x),u=x+Math.sin(phi)*3.2,w=z-Math.cos(phi)*3.2;
    if(R.room(u,w))strike.push({id:e.id+':'+e.act+':b',x:u,z:w,y:R.terrain(u,w),r:2.47,at:clock+1.52,end:clock+1.99,type:'pool',done:false});
   }
   e.phase='warn';e.until=clock+1.17;e.act++;emit('warn',e.kind);
  }else{
   e.cue=v3(x,y,z);e.phase='warn';e.until=clock+(dash?.45:.60);e.act++;emit('warn',e.kind);
  }
 }
 function updateEnemy(e,dt,p){
  if(!e.hp)return;
  const cfg=cast[e.kind],d=distance(e,p);
  if(e.fly){
   const range=e.kind==='crown'?12.4:10.4,angle=clock*.53+e.seed;
   const a=ground(e)+3.43+Math.sin(angle*1.61)*.93+(e.kind==='crown'?.25:0);
   const y=e.y+(a-e.y)*Math.min(1,dt*2.7);
   const v=R.actorWalk(e.kind,e,{x:e.x,y,z:e.z},state.cleared);
   e.y=v.y;
   if(e.phase==='stalk'){
    if(d>range-1.6)move(e,p.x,p.z,cfg.speed*dt);
    else move(e,p.x+Math.sin(angle)*7.57,p.z+Math.cos(angle)*7.57,cfg.speed*.82*dt);
    if(clock>=e.until&&d<range+4.4&&d>1.3)placeCue(e,p);
   }else if(clock>=e.until){e.phase='stalk';e.until=clock+cfg.recover;}
   return;
  }
  if(e.phase==='stalk'){
   const sprint=e.kind==='runner'&&d>4.5;
   if(d>1.23)move(e,p.x,p.z,cfg.speed*dt*(sprint?1.13:1));
   if(clock>=e.until&&d<(sprint?5.3:3.2)&&Math.abs(ground(p)-ground(e))<1.32&&R.clearShot(targetPoint(e),p,state.cleared))placeCue(e,p,e.kind==='runner');
  }else if(e.phase==='warn'&&clock>=e.until){
   e.phase='leap';e.until=clock+.32;e.dashing=true;
  }else if(e.phase==='leap'){
   if(e.cue)move(e,e.cue.x,e.cue.z,(e.kind==='runner'?12.8:8)*dt);
   if(clock>=e.until){
    const y=ground(e);
    if(distance(e,p)<(e.kind==='runner'?1.93:2.27)&&p.y-y<2.26&&p.y-y>.3)hurt(e.kind==='runner'?14:21,e.kind);
    e.phase='stalk';e.until=clock+cfg.recover;e.dashing=false;e.cue=null;
   }
  }
  e.y=ground(e)+(e.phase==='leap'?Math.sin(clamp((e.until-clock)/.32,0,1)*Math.PI)*.74:0);
 }
 function tick(dt,p){
  dt=clamp(Number(dt)||0,0,.09);if(!finite(p))return;clock+=dt;
  if(wave<0||down)return;
  if(clock>=regen)charge=Math.min(100,charge+dt*13.8);
  for(const e of foes)updateEnemy(e,dt,p);
  for(const a of strike)if(!a.done&&clock>=a.at){
   a.done=true;
   const r=distance(p,a);if(r<a.r&&p.y-a.y<2.48&&p.y-a.y>.35)hurt(a.type==='ring'?24:17,a.type);
   emit('burst',a);
  }
  strike=strike.filter(s=>s.end>clock);
  for(const a of allies){
   const e=foes.filter(x=>x.hp>0).sort((u,v)=>distance(u,a)-distance(v,a))[0];if(!e)break;
   const d=distance(e,a),o=v3(a.x,a.y+1.39,a.z),v=targetPoint(e);
   a.step=d>7.5?move(a,e.x,e.z,3.8*dt)/Math.max(.00001,dt):0;
   a.y=ground(a);const r=Math.atan2(v.x-o.x,v.z-o.z)-a.yaw;a.yaw+=Math.atan2(Math.sin(r),Math.cos(r))*Math.min(1,dt*8);
   a.kick=Math.max(0,a.kick-3.1*dt);
   if(clock>a.time&&d<16&&R.clearShot(o,v,state.cleared)){
    a.time=clock+.86;a.kick=.87;
    const living=foes.filter(f=>f.hp>0).length;
    damageEnemy(e,living===1?Math.max(0,Math.min(9,e.hp-1)):11);
    emit('ally',{from:o,to:v,mode:'ally',hit:true});
   }
  }
  ensureClear();
 }
 function near(p){
  if(!finite(p))return null;
  if(wave<0&&state.cleared<3&&distance(R.starts[state.cleared],p)<2.78)return {id:'enter',wave:state.cleared};
  if(wave<0&&state.cleared===3&&distance(R.relay,p)<2.81)return {id:'relay'};
  if(wave<0&&state.cleared>=2&&distance(R.sample,p)<2.1)return {id:'sample'};
  for(const a of R.supplies)if(!used.has(a.id)&&distance(p,a)<1.86&&Math.abs(ground(p)-ground(a))<.58)return {id:a.id,kind:a.kind};
  return null;
 }
 function use(p){
  const a=near(p);if(!a)return null;
  if(a.id==='enter')return enter(a.wave,p)?a:null;
  if(a.id==='sample')return a;
  if(a.id==='relay'){
   if(!state.human){state=clean({...state,cleared:3,human:true});save();emit('human');}
   return a;
  }
  if(a.kind==='health'&&hp>=99||a.kind==='charge'&&charge>=99)return a;
  if(a.kind==='health')hp=Math.min(100,hp+47);
  else charge=Math.min(100,charge+59);
  used.add(a.id);emit('supply',a);return a;
 }
 function collectSample(p,seen){
  if(!finite(p)||state.cleared<2||distance(p,R.sample)>=2.3||!Array.isArray(seen)||!seen.includes('lit')||!seen.includes('dark'))return false;
  if(!state.sample){state=clean({...state,sample:true});save();emit('sample');}return true;
 }
 function pressure(){return wave<0||down?0:clamp(.24+wave*.15+foes.filter(e=>e.hp>0).length*.082,0,1);}
 const visual=()=>({clock,wave,hp,charge,allies,foes,strike,used,down});
 return {reset,enter,fire,tick,near,use,pressure,snapshot,visual,targetPoint,collectSample};
}
const api={mount,clean,guns,cast};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenEchoState=api;
})(typeof globalThis==='undefined'?window:globalThis);
