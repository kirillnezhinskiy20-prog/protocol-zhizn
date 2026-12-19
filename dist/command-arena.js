/* Fictional combat controller for the playable command deck; rendering consumes these events. */
(function(host){
'use strict';
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const supplies=[
 {id:'dockCharge',x:3.64,z:1.55,key:'energy',size:18},
 {id:'westAid',x:-18.5,z:-34.5,key:'hp',size:44},
 {id:'eastCharge',x:18.9,z:-27.2,key:'energy',size:22},
 {id:'northAid',x:6.8,z:-48.1,key:'hp',size:37},
 {id:'westUpper',x:-10.63,z:-38.45,key:'energy',size:19},
 {id:'eastUpper',x:10.46,z:-27.4,key:'credits',size:9}
];
const kind={
 scuttler:{speed:2.53,dmg:8,reach:1.21,cool:1.12,h:1.48,r:.53},
 husk:{speed:1.91,dmg:12,reach:1.32,cool:1.29,h:1.92,r:.61},
 sentinel:{speed:1.52,dmg:16,reach:1.55,cool:1.62,h:2.38,r:.77}
};
function line(deck,state,from,to){
 const d={x:to.x-from.x,y:to.y-from.y,z:to.z-from.z};
 const shapes=[...deck.walls,...deck.fixtures,...deck.gates.filter(g=>g.id==='transportDoor'||!['signal','received'].includes(state.phase))];
 for(const p of shapes){
  const y=deck.terrain(p.x,p.z),lo=[p.x-p.w*.5,y,p.z-p.d*.5],hi=[p.x+p.w*.5,y+(p.h||3.8),p.z+p.d*.5],axes=['x','y','z'];
  let a=.015,b=.995;
  for(let i=0;i<3;i++){
   const k=axes[i],v=d[k],origin=from[k];
   if(Math.abs(v)<1e-8){if(origin<lo[i]||origin>hi[i]){a=1;b=0;break;}continue;}
   const q0=(lo[i]-origin)/v,q1=(hi[i]-origin)/v;
   a=Math.max(a,Math.min(q0,q1));b=Math.min(b,Math.max(q0,q1));if(a>b)break;
  }
  if(a<=b)return false;
 }
 return true;
}
function create(C,deck,pathfinder,initial={},options={}){
 const nav=pathfinder.makeNav(deck);
 const emit=options.event||(()=>{});
 let roster=[],clock=0, fired=-Infinity,down=false,main,atlas,state,stock=[];
 const point=(p,y)=>({x:p.x,y:deck.terrain(p.x,p.z)+y,z:p.z});
 const snapshot=()=>({...main.save(),supplies:[...stock]});
 const save=()=>options.checkpoint?.(snapshot());
 function initFoes(active){
  roster=active.map((row,i)=>({...row,tune:kind[row.kind],maxHp:row.hp,yaw:i*Math.PI*.71,move:0,cool:.34+i*.19,hurt:0,mark:null,plan:[],next:0,alert:false,phase:'idle'}));
 }
 function restore(d){
  clock=0;fired=-Infinity;down=false;
  stock=[...new Set((Array.isArray(d?.supplies)?d.supplies:[]).filter(x=>supplies.some(y=>y.id===x)))];
  main=C.create(d,(e)=>{
   state=e.state;
   if(e.type==='wave')initFoes(e.foes);
   save();emit({...e});
  });
  state=main.save();
  atlas={x:1.95,z:state.phase==='arrival'?3.74:-19.5,yaw:3.1,move:0,aim:0,kick:0,stagger:0,plan:[],next:0,cool:.35};
  initFoes(main.active());
 }
 function nudge(o,target,dt,speed,clearance){
  if(!target||flat(o,target)<.3){o.move=0;return;}
  if(nav.direct(state,o,target,clearance))o.plan=[];
  else if(o.next<=clock){o.plan=nav.path(state,o,target);o.next=clock+.67;}
  const seek=o.plan[0]||target,d=flat(o,seek);
  if(d<.15&&o.plan.length){o.plan.shift();o.move=0;return;}
  const theta=Math.atan2(seek.x-o.x,seek.z-o.z);
  const a=angle(theta-o.yaw);o.yaw=angle(o.yaw+clamp(a,-4.9*dt,4.9*dt));const step=Math.min(d,speed*dt),ox=o.x,oz=o.z;
  const x=o.x+Math.sin(theta)*step,z=o.z+Math.cos(theta)*step;
  if(deck.walk(state,o.x,o.z,x,z,clearance)){o.x=x;o.z=z;}
  else if(deck.walk(state,o.x,o.z,x,o.z,clearance))o.x=x;
  else if(deck.walk(state,o.x,o.z,o.x,z,clearance))o.z=z;
  o.move=Math.hypot(ox-o.x,oz-o.z)/Math.max(dt,.001);
 }
 function harm(e,by){
  if(!e.hp||state.phase!=='fight'||(e.id==='cc2'&&by==='atlas'&&e.hp===1))return;
  e.hp=Math.max(0,e.hp-(by==='knife'?2:1));e.hurt=.23;
  emit({type:e.hp?'hit':'vanish',id:e.id,from:by,at:point(e,.46)});
  if(!e.hp){e.phase='defeat';main.cleared(e.id,by);}
 }
 function playerHit(e){
  const hp=state.hp-Math.round(e.tune.dmg*(options.playerScale??1));
  if(hp<=0){down=true;emit({type:'down',from:e.id});return;}
  main.markResources({hp});state=main.save();
  emit({type:'hurt',hp,from:e.id});
 }
 function tick(dt,player){
  if(down||!player||!(dt>0))return;
  dt=Math.min(.075,dt);clock+=dt;
  const old=state.wave;main.tick(dt);state=main.save();
  if(state.wave!==old&&state.phase!=='fight')return;
  atlas.cool=Math.max(0,atlas.cool-dt);atlas.kick=Math.max(0,atlas.kick-4.1*dt);atlas.stagger=Math.max(0,atlas.stagger-dt);
  const a=atlas,living=state.phase==='fight'?roster.filter(o=>o.hp):[];
  const p={x:player.x,y:Number.isFinite(player.y)?player.y:deck.terrain(player.x,player.z)+1.68,z:player.z};
  const match=living.filter(e=>!(e.id==='cc2'&&e.hp<=1)).sort((v,w)=>flat(a,v)-flat(a,w))[0];
  const near=match&&flat(a,match)<10;
  if(near){
   const start=point(a,1.58),end=point(match,match.tune.h*.58),theta=Math.atan2(match.x-a.x,match.z-a.z);
   if(line(deck,state,start,end)){
    a.aim=1;a.move=0;a.yaw=angle(a.yaw+clamp(angle(theta-a.yaw),-5.8*dt,5.8*dt));
    if(a.cool===0&&Math.abs(angle(theta-a.yaw))<.24){
     a.cool=1.28+state.wave*.23;a.kick=1;
     emit({type:'atlasPulse',at:start,to:end});harm(match,'atlas');
    }
   }else{a.aim=0;nudge(a,match,dt,1.74,.44);}
  }else if(flat(a,p)>3.85||match){
   a.aim=0;nudge(a,match||p,dt,flat(a,p)>9?2.54:1.86,.42);
  }else{a.move=0;a.aim=0;}
  if(state.phase!=='fight')return;
  for(const e of living){
   if(!e.hp)continue;
   e.hurt=Math.max(0,e.hurt-dt);e.cool=Math.max(0,e.cool-dt);
   const ally=e.id!=='cc2'&&flat(e,a)<flat(e,p)-.24;
   const to=ally?a:p,dist=flat(e,to);
   e.alert=e.alert||dist<15.5;
   if(!e.alert&&clock<2.8)continue;
   e.alert=true;
   const dY=Math.abs(deck.terrain(e.x,e.z)-deck.terrain(to.x,to.z));
   if(dist>e.tune.reach||dY>.59){
    nudge(e,to,dt,e.tune.speed*(e.hurt>0?.59:1),.34);
    e.phase=e.move>.05?'approach':'watch';
    for(const n of living){const d=flat(e,n);if(n===e||!n.hp||d<.0001||d>.74)continue;
     const s=Math.min((.74-d)*.18,dt*.57)/d;
     const nx=e.x+(e.x-n.x)*s,nz=e.z+(e.z-n.z)*s;
     if(deck.walk(state,e.x,e.z,nx,nz,.32)){e.x=nx;e.z=nz;}
    }
    continue;
   }
   e.move=0;e.yaw=Math.atan2(to.x-e.x,to.z-e.z);e.phase='strike';
   if(e.cool===0&&line(deck,state,point(e,e.tune.h*.56),ally?point(a,1.04):p)){
    e.cool=e.tune.cool;
    if(ally){a.stagger=.21;emit({type:'atlasHurt',at:point(a,.87)});}else playerHit(e);
   }
  }
 }
 function updateResources(values){main.markResources(values);state=main.save();}
 function fire(p,aim,knife=false){
  if(down||(!(knife||state.energy>0))||clock-fired<(knife?.52:.238))return false;
  const n=Math.hypot(aim.x,aim.y,aim.z);if(n<.01)return false;
  const x=aim.x/n,y=aim.y/n,z=aim.z/n,span=knife?1.72:32;
  fired=clock;if(!knife)updateResources({energy:state.energy-1});
  let chosen=null,dist=span;
  for(const e of roster){
   if(!e.hp||state.phase!=='fight')continue;
   const target=point(e,e.tune.h*.53),r=e.tune.r, X=target.x-p.x,Y=target.y-p.y,Z=target.z-p.z, t=X*x+Y*y+Z*z;
   if(t<=0||t>=dist||Math.hypot(X-t*x,(Y-t*y)*.68,Z-t*z)>r||!line(deck,state,p,target))continue;
   chosen=e;dist=t;
  }
  if(chosen){chosen.alert=true;harm(chosen,knife?'knife':'player');}
  else if(!knife){
   const exp=t=>({x:p.x+x*t,y:p.y+y*t,z:p.z+z*t});
   if(!line(deck,state,p,exp(dist))){
    let lo=.05,hi=dist;for(let i=0;i<8;i++){const mid=(lo+hi)*.5;if(line(deck,state,p,exp(mid)))lo=mid;else hi=mid;}dist=Math.max(.08,lo);
   }
  }
  emit({type:knife?'knife':'pulse',at:{x:p.x,y:p.y,z:p.z},to:{x:p.x+x*dist,y:p.y+y*dist,z:p.z+z*dist},hit:chosen?.id});
  return true;
 }
 function use(id,p){
  if(down||!p)return false;
  const s=supplies.find(o=>o.id===id);
  if(s){
   if(stock.includes(id)||flat(p,s)>2.25||Math.abs(deck.terrain(p.x,p.z)-deck.terrain(s.x,s.z))>.56)return false;
   const cap=s.key==='credits'?999999:s.key==='energy'?99:100;if(state[s.key]>=cap)return false;
   stock.push(id);updateResources({[s.key]:Math.min(cap,state[s.key]+s.size)});save();emit({type:'pickup',id,key:s.key});return true;
  }
  const station=deck.stations[id];if(!station)return false;
  const q={x:station[0],z:station[1]};
  if(flat(p,q)>2.34||Math.abs(deck.terrain(p.x,p.z)-deck.terrain(q.x,q.z))>.5)return false;
  return id==='contact'?main.recover():main.enable(id);
 }
 function refill(){if(down||state.energy>=8)return false;updateResources({energy:8});return true;}
 function spawn(){
  return state.phase==='arrival'?deck.spawn.slice():state.phase==='signal'||state.phase==='received'?[0,-48.75]:[0,-19.35];
 }
 function pressure(p){
  if(state.phase!=='fight')return 0;
  let v=0;
  for(const e of roster){if(!e.hp)continue;const d=flat(p,e);v+=((e.tune.r+.1)/Math.max(1.0,d*.22));}
  return clamp(v,0,1);
 }
 restore(initial);
 return {tick,restore,fire,use,refill,spawn,snapshot,pressure,get roster(){return roster},get atlas(){return atlas},get down(){return down}};
}
const api={create,line,supplies,kind};
host.EdenCommandArena=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
