/* Fictional coalition: pre-existing street defence, distinct units, observable repair and patrol. */
(function(host){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(x,z)=>Number.isFinite(x)&&Number.isFinite(z);
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const active=n=>n>=0&&n<3;
const guns={sentry:[8,1.67,22],leader:[9,1.86,23],service:[0,0,0],atlas:[17,1.20,27]};
const bounds=Object.freeze({hp:100,battery:100});
const roles={mutant:{speed:2.55,reach:1.32,damage:12,tell:.38,recovery:.91,height:1.75,r:.46},hunter:{height:1.39,r:.46},titan:{height:2.45,r:.8}};
function mount(R,N,A,raw={},options={}){
 const energyMax=options.capacity===120?120:100;
 let state=clean(raw,R,energyMax),time=0,group=[],bots=[],elapsed=0,down=false,cool=0,leadMessage=false;
 const emit=(type,q={})=>options.event?.({type,...q});
 const persist=()=>options.checkpoint?.(snapshot());
 const done=()=>state.phase==='clear'||state.phase==='hospital',st=s=>({x:s[0],z:s[1]});
 const layout={bounds:R.bounds,terrain:R.terrain,pass:(x,z,r)=>R.pass(x,z,r,done()),walk:(ax,az,x,z,r)=>R.walk(ax,az,x,z,r,done())};
 const small=N.mount(layout,{radius:.46,step:.66}),heavy=N.mount(layout,{radius:.8,step:.72});
 const nav=q=>q.kind==='titan'?heavy:small;
 const pY=(a,h=1)=>({x:a.x,y:R.terrain(a.x,a.z)+h,z:a.z});
 const snapshot=()=>({...state,used:state.used.slice()});
 function seek(o,target,dt,speed,clearance=.46){
  const n=nav(o),gap=near(o,target);
  if(gap<.15){o.speed=0;return;}
  if(time>o.next){
   o.next=time+.58+(o.id.charCodeAt(0)%4)*.11;
   o.path=n.path([o.x,o.z],[target.x,target.z],1450)?.slice(1)||[];
  }
  if(o.path.length&&near(o,st(o.path[0]))<.16)o.path.shift();
  const isDirect=n.segment([o.x,o.z],[target.x,target.z],clearance);
  const a=isDirect?target:o.path.length?st(o.path[0]):null;
  if(!a){o.speed=0;return;}
  const dx=a.x-o.x,dz=a.z-o.z,d=Math.hypot(dx,dz);if(d<.045){o.speed=0;return;}
  const m=Math.min(d,dt*speed)/d,x=o.x+dx*m,z=o.z+dz*m;
  if(layout.walk(o.x,o.z,x,z,clearance)){o.x=x;o.z=z;o.speed=speed;}
  else{o.speed=0;o.next=0;}
  o.yaw=Math.atan2(dx,dz);o.y=R.terrain(o.x,o.z);
 }
 function facing(o,q){o.yaw=Math.atan2(q.x-o.x,q.z-o.z);}
 function sight(a,b,r=.075){return Math.abs(R.terrain(a.x,a.z)-R.terrain(b.x,b.z))<1.6&&small.segment([a.x,a.z],[b.x,b.z],r);}
 function pressure(){return state.phase==='watch'?.14:!done()&&group.some(f=>f.hp>0)?Math.min(1,.34+group.filter(f=>f.hp>0).length*.17):0;}
 function allyDef(s){
  const y=R.terrain(s.x,s.z);
  return {...s,y,maxHp:s.kind==='atlas'?172:s.kind==='service'?88:90,speed:0,yaw:3.14,cool:.06,repair:0,state:'still',aim:0,kick:0,stagger:0,next:0,path:[],patrolN:0};
 }
 function atlas(first){
  const a=allyDef({id:'atlas',kind:'atlas',hp:171,x:R.atlasEntry[0],z:R.atlasEntry[1],station:[9.6,-21.0],patrol:[[7.41,-43.1],[12.15,-29.3],[6.88,-37.62]]});
  bots.push(a);if(first)emit('atlas',{at:pY(a,1.6)});
 }
 function install(list){
  group=list.map(s=>{
   const o={...s,maxHp:s.hp,y:R.terrain(s.x,s.z),yaw:0,state:'idle',speed:0,time:0,age:0,next:0,path:[],cool:0,alert:0,hurt:0,target:null};
   if(s.kind!=='mutant'){
    o.sim=A.make(s.kind,[s.x,s.z],layout,nav(o),{difficulty:options.difficulty||1,event:(type,d)=>{
     if(type==='damage')hitTarget(o.target,d.damage,o);
     else if(type==='dead')emit('defeat',{id:o.id,kind:o.kind,at:pY(o,.64)});
     else if(type==='tell'||type==='leap'||type==='strike')emit(type,{id:o.id,kind:o.kind,at:pY(o,.72)});
    }});
    if(o.sim&&s.hp<A.kinds[s.kind].health)o.sim.hit(A.kinds[s.kind].health-s.hp);
    o.armorBonus=Math.max(0,s.hp-A.kinds[s.kind].health);
   }
   return o;
  });
 }
 function reload(value){
  state=clean(value,R,energyMax);time=0;elapsed=0;cool=0;down=false;leadMessage=false;
  bots=R.crews.map(allyDef);
  if(state.wave>=1||done())atlas(false);
  if(done()){group=[];return;}
  install(state.phase==='watch'?R.preview:R.enemyWaves[state.wave]);
 }
 function lineHit(from,to){
  if(!from||!to||!finite(from.x,from.z)||!finite(to.x,to.z))return false;
  const n=Math.max(1,Math.ceil(near(from,to)/.17));
  for(let i=1;i<=n;i++){
   const k=i/n,x=from.x+(to.x-from.x)*k,z=from.z+(to.z-from.z)*k,y=from.y+(to.y-from.y)*k,ground=R.terrain(x,z);
   if(y<ground+.025)return false;
   for(const g of [...R.walls,...R.cover,...(done()?[]:R.gates)]){
    if(Math.abs(x-g.x)<g.w*.5&&Math.abs(z-g.z)<g.d*.5&&y>=ground&&y<=ground+g.h)return false;
   }
  }
  return true;
 }
 function harm(o,amount,source,dir=null){
  if(!o.hp)return false;
  o.hurt=.23;
  if(o.sim){
   const rear=dir?Math.sin(o.yaw)*dir.x+Math.cos(o.yaw)*dir.z>0:false;
   const plated=o.kind==='titan'&&rear&&amount<35;
   const used=Math.min(o.armorBonus,amount*(plated?.4:1));o.armorBonus-=used;
   if(amount-used>.01)o.sim.hit(amount-used,{armoured:plated});
   o.hp=o.sim.view().hp+o.armorBonus;
  }else{
   o.hp=Math.max(0,o.hp-amount);if(!o.hp){o.time=0;o.state='dead';emit('defeat',{id:o.id,kind:o.kind,at:pY(o,.62)});}
   else if(amount>=24){o.time=0;o.state='stagger';}
  }
  emit('impact',{id:o.id,source,at:pY(o,roles[o.kind].height*.57)});return true;
 }
 function hitTarget(target,amount,from){
  if(!target||down)return;
  if(target.id==='player'){
   if(!active(state.wave))return;
   state.hp=Math.max(0,state.hp-Math.round(amount*(options.playerScale??1)));emit('hurt',{hp:state.hp,kind:from.kind,at:pY(target,1.4)});
   if(state.hp<=0){down=true;emit('down',{hp:0});}
  }else{
   const before=target.hp;
   target.hp=Math.max(1,target.hp-(target.kind==='atlas'?amount*.52:amount));target.stagger=.21;
   if(before>target.hp)emit('allyHurt',{id:target.id,at:pY(target,.9)});
  }
 }
 function nearestVisible(bot,live,r){
  const muzzle=pY(bot,bot.kind==='atlas'?1.5:1.15);
  return live.filter(e=>near(bot,e)<r&&lineHit(muzzle,pY(e,roles[e.kind].height*.59))).sort((a,b)=>near(bot,a)-near(bot,b))[0];
 }
 function allyTick(o,live,dt){
  o.kick=Math.max(0,o.kick-dt*4.3);o.cool=Math.max(0,o.cool-dt);o.stagger=Math.max(0,o.stagger-dt);
  if(o.kind==='service'){
   const sick=bots.filter(n=>n!==o&&n.hp<n.maxHp*.78).sort((a,b)=>near(o,a)-near(o,b))[0];
   if(sick){
    if(near(o,sick)<1.9&&sight(o,sick)){
     o.state='repair';o.speed=0;facing(o,sick);o.repair+=dt;
     if(o.repair>=.67){o.repair=0;sick.hp=Math.min(sick.maxHp,sick.hp+13);emit('repair',{id:sick.id,from:pY(o,.83),at:pY(sick,1),hp:sick.hp});}
    }else{o.state='move';seek(o,sick,dt,2.44);}
    return;
   }
  }else if(!done()&&live.length){
   const [damage,cycle,range]=guns[o.kind],e=nearestVisible(o,live,range);
   if(e&&o.hp>13){
    o.aim=1;o.speed=0;o.state='cover';facing(o,e);
    if(o.cool===0){
     o.cool=cycle;o.kick=1;
     emit('allyPulse',{id:o.id,from:pY(o,o.kind==='atlas'?1.53:1.18),to:pY(e,roles[e.kind].height*.58)});
     harm(e,damage,o.id);
    }
    return;
   }
   if(e&&o.hp<=13){o.aim=0;o.state='withdraw';seek(o,st(o.station),dt,1.86);return;}
   if(o.kind==='atlas'&&live.length){
    const c=live.slice().sort((a,b)=>near(o,a)-near(o,b))[0];o.aim=0;o.state='pursue';seek(o,c,dt,2.93);return;
   }
  }
  o.aim=0;
  if(!done()){o.state='cover';seek(o,st(o.station),dt,1.72);return;}
  if(o.kind==='leader'){o.state='command';o.speed=0;return;}
  const goal=o.patrol[o.patrolN%o.patrol.length];
  if(near(o,st(goal))<.37)o.patrolN++;
  o.state='patrol';seek(o,st(goal),dt,1.94);
 }
 function hostTick(o,player,dt){
  o.age+=dt;
  if(!o.hp){o.time+=dt;return;}
  o.cool=Math.max(0,o.cool-dt);o.hurt=Math.max(0,o.hurt-dt);
  const chosen=bots.filter(b=>b.hp>10).concat(active(state.wave)&&near(o,player)<25?[player]:[]);
  if(!chosen.length)return;
  chosen.sort((a,b)=>near(a,o)-(a.id==='player'?3:0)-near(b,o)+(b.id==='player'?3:0));
  const target=chosen[0];o.target=target;
  if(o.sim){
   const prev=[o.x,o.z],q=o.sim.advance(dt,[target.x,target.z]);o.x=q.x;o.z=q.z;o.y=q.y;o.yaw=q.yaw;o.state=q.mode;o.time=q.time;o.hp=q.hp+o.armorBonus;
   o.speed=Math.hypot(o.x-prev[0],o.z-prev[1])/Math.max(dt,.001);return;
  }
  const r=roles[o.kind];o.time+=dt;
  if(o.state==='tell'){
   o.speed=0;facing(o,target);
   if(o.time>=r.tell){
    if(near(o,target)<r.reach+.19&&sight(o,target))hitTarget(target,r.damage,o);
    o.state='recover';o.time=0;
   }
   return;
  }
  if(o.state==='recover'||o.state==='stagger'){if(o.time<(o.state==='stagger'?.26:r.recovery))return;o.state='idle';o.time=0;}
  if(near(o,target)<r.reach&&sight(o,target)){o.state='tell';o.time=0;o.speed=0;emit('tell',{id:o.id,kind:o.kind,at:pY(o,.71)});return;}
  o.state='chase';seek(o,target,dt,r.speed*(o.hurt?.69:1),r.r);
 }
 function finish(){
  state.phase='clear';state.wave=3;state.hp=Math.max(42,state.hp);state.battery=Math.max(52,state.battery);
  persist();emit('clear',{at:pY(st(R.subway),1.24)});
 }
 function enlist(){
  state.phase='fight';state.wave=0;state.hp=bounds.hp;state.battery=energyMax;elapsed=0;
  install(R.enemyWaves[0]);persist();emit('join',{wave:0});
 }
 function tick(dt,view){
  if(down||!view||!finite(view.x,view.z)||!(dt>0))return;dt=Math.min(.066,dt);time+=dt;
  const player={...view,id:'player'};
  if(state.phase==='watch'&&near(player,st(R.entry))<3.28)enlist();
  if(active(state.wave)){
   cool=Math.max(0,cool-dt);state.battery=Math.min(energyMax,state.battery+dt*(cool>0?5.4:20.9));
  }
  const live=group.filter(e=>e.hp>0);
  for(const a of bots)allyTick(a,live.filter(x=>x.hp>0),dt);
  for(const e of group)hostTick(e,player,dt);
  if(state.phase==='fight'&&group.every(e=>e.hp<=0)){
   elapsed+=dt;
   if(elapsed>2.65){
    if(options.singleWave||state.wave===2){finish();return;}
    state.wave++;elapsed=0;if(state.wave===1)atlas(true);
    install(R.enemyWaves[state.wave]);persist();emit('wave',{wave:state.wave});
   }
  }
 }
 function fire(from,dir,resonator=false){
  if(!active(state.wave)||down||cool>0||state.battery<(resonator?31:14)||!from||!dir||!finite(from.x,from.z)||!finite(dir.x,dir.z)||!Number.isFinite(dir.y))return false;
  const n=Math.hypot(dir.x,dir.y,dir.z);if(n<1e-5)return false;
  const d={x:dir.x/n,y:dir.y/n,z:dir.z/n};let to={x:from.x,y:from.y,z:from.z},recipient=null;
  for(let k=1;k<=137;k++){
   const p={x:from.x+d.x*.24*k,y:from.y+d.y*.24*k,z:from.z+d.z*.24*k};
   if(!lineHit(to,p))break;
   to=p;recipient=group.find(o=>{
    const f=roles[o.kind],h=p.y-o.y;
    return o.hp>0&&near(p,o)<f.r+.1&&h>.19&&h<f.height;
   });
   if(recipient)break;
  }
  cool=resonator?.45:.213;state.battery-=resonator?31:14;emit('pulse',{from,to,resonator});
  if(recipient)harm(recipient,resonator?40:19,'player',d);
  return true;
 }
 function supportDamage(id){
  if(!active(state.wave)||down)return false;
  const e=group.find(q=>q.id===id&&q.hp>6);
  return !!e&&harm(e,Math.min(5,e.hp-1),'companion');
 }
 function use(id,p){
  if(down||!p||!finite(p.x,p.z))return false;
  if(id==='commander'&&done()&&near(p,st(R.commander))<2.66){
   const fresh=state.phase!=='hospital';state.phase='hospital';if(fresh)persist();
   if(!leadMessage){leadMessage=true;emit('hospital',{fresh});}
   return true;
  }
  const q=R.support.find(v=>v.id===id);
  if(q&&near(p,q)<1.88&&!state.used.includes(id)&&Math.abs(R.terrain(q.x,q.z)-R.terrain(p.x,p.z))<.66&&state.hp<96){
   state.hp=Math.min(bounds.hp,state.hp+q.amount);state.used.push(q.id);persist();emit('aid',{id,hp:state.hp});return true;
  }
  return false;
 }
 function publicUnits(units){return units.map(({id,x,y,z,yaw,kind,state,speed,hp,maxHp,aim,kick,stagger,time})=>({id,x,y,z,yaw,kind,mode:state,speed,hp,maxHp,aim,kick,stagger,time}));}
 reload(state);
 return {tick,fire,supportDamage,use,pressure,snapshot,reset(){
  const q=snapshot();if(down){q.hp=bounds.hp;q.battery=energyMax;}reload(q);return R.checkpoints[q.phase==='fight'?'wave'+q.wave:q.phase];
 },units:()=>({allies:publicUnits(bots),enemies:publicUnits(group)}),walk:(...a)=>layout.walk(...a),lineHit,isDown:()=>down};
}
function clean(raw,R,energyMax=100){
 const phase=['watch','fight','clear','hospital'].includes(raw?.phase)?raw.phase:'watch';
 const wave=phase==='watch'?-1:phase==='fight'?Math.round(clamp(Number(raw?.wave)||0,0,2)):3;
 const used=Array.isArray(raw?.used)?R.support.filter(v=>raw.used.includes(v.id)).map(v=>v.id):[];
 return {phase,wave,hp:clamp(Number(raw?.hp)||100,1,100),battery:clamp(Number(raw?.battery??energyMax)||0,0,energyMax),used};
}
const api={mount,clean};
host.EdenNightSquareArena=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
