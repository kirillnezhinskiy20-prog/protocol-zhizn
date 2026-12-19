/* Fictional monster/ally encounters on the Engineering deck; deterministic gameplay, no scene dependency. */
(function(host){
'use strict';
const templates=[
 {id:'p1',group:'pipes',kind:'scuttler',x:-1.30,z:-13.6,hp:3,speed:2.08},
 {id:'d1',group:'distribution',kind:'husk',x:-5.5,z:-23.9,hp:4,speed:1.75},
 {id:'d2',group:'distribution',kind:'scuttler',x:5.25,z:-29.6,hp:3,speed:2.12},
 {id:'a1',group:'skirmish',kind:'scuttler',x:-6.61,z:-57.4,hp:3,speed:2.22},
 {id:'a2',group:'skirmish',kind:'husk',x:3.26,z:-60.7,hp:4,speed:1.71},
 {id:'w1',group:'joint',kind:'husk',x:-7.9,z:-55.5,hp:5,speed:1.74},
 {id:'w2',group:'joint',kind:'scuttler',x:8.1,z:-48.2,hp:4,speed:2.28},
 {id:'w3',group:'joint',kind:'husk',x:4.7,z:-57.3,hp:5,speed:1.85},
 {id:'w4',group:'joint',kind:'scuttler',x:-5.2,z:-63.4,hp:4,speed:2.30}
];
const pickups=[
 {id:'p1cell',type:'energy',x:1.83,z:-6.2,val:16},
 {id:'southmed',type:'health',x:-6.85,z:-18.55,val:42},
 {id:'brtoken',type:'credits',x:-12.25,z:-28.0,val:6},
 {id:'linkcell',type:'energy',x:1.68,z:-42.26,val:24},
 {id:'engmed',type:'health',x:6.7,z:-45.9,val:36},
 {id:'engcell',type:'energy',x:-8.81,z:-55.35,val:20},
 {id:'catwalkmed',type:'health',x:-9.95,z:-53.4,val:38},
 {id:'engtoken',type:'credits',x:9.33,z:-62.9,val:8}
];
const dis=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
function makeNav(D){
 let graph=null,lastGate='';
 const cell=1, key=(x,z)=>x+':'+z;
 function rebuild(state){
  const gate=D.steps.indexOf(state.phase)<1?'a':D.steps.indexOf(state.phase)<4?'b':'c';if(gate===lastGate)return;
  lastGate=gate;graph=new Map();
  for(const r of Object.values(D.zones))for(let x=Math.ceil(r.x0/cell);x<=Math.floor(r.x1/cell);x++)for(let z=Math.ceil(r.z0/cell);z<=Math.floor(r.z1/cell);z++){
   if(D.pass(state,x*cell,z*cell,.38))graph.set(key(x,z),{x,z});
  }
 }
 function direct(state,a,b,buffer=.36){
  const length=dis(a,b),steps=Math.ceil(length/.26);
  let px=a.x,pz=a.z;
  for(let i=1;i<=steps;i++){const t=i/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;if(!D.walk(state,px,pz,x,z,buffer))return false;px=x;pz=z;}
  return true;
 }
 function path(state,a,b){
  if(direct(state,a,b))return [{x:b.x,z:b.z}];
  rebuild(state);
  function near(p){
   let best=null,dd=Infinity;
   for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
    const n=graph.get(key(Math.round(p.x/cell)+dx,Math.round(p.z/cell)+dz));if(!n)continue;
    const q={x:n.x*cell,z:n.z*cell},d=dis(p,q);
    if(d<dd&&direct(state,p,q,.30)){best=n;dd=d}
   }
   return best;
  }
  const start=near(a),end=near(b);if(!start||!end)return [];
  const root=key(start.x,start.z),goal=key(end.x,end.z), open=[{...start,id:root,cost:0,sum:dis(start,end)}],known=new Map([[root,0]]),parent=new Map();
  while(open.length){
   // Most calls take the direct or cached path. Scan only the short local frontier.
   let k=0;for(let i=1;i<open.length;i++)if(open[i].sum<open[k].sum)k=i;
   const n=open.splice(k,1)[0];if(n.cost>known.get(n.id))continue;
   if(n.id===goal){
    const out=[{x:b.x,z:b.z}];let id=goal;
    while(id!==root){const t=graph.get(id);out.unshift({x:t.x*cell,z:t.z*cell});id=parent.get(id);}
    return out;
   }
   for(const [x,z] of [[n.x+1,n.z],[n.x-1,n.z],[n.x,n.z+1],[n.x,n.z-1]]){
    const id=key(x,z),cost=n.cost+1;if(!graph.has(id)||!direct(state,n,{x,z},.37)||cost>=(known.get(id)??Infinity))continue;
    known.set(id,cost);parent.set(id,n.id);open.push({x,z,id,cost,sum:cost+Math.abs(x-end.x)+Math.abs(z-end.z)});
   }
  }
  return [];
 }
 return {path,direct};
}
function create(D,initial={},options={}){
 const nav=makeNav(D), f=options.event||(()=>{});
 let s,foes,a,clock=0,announced=false,struckAt=-Infinity;
 function snapshot(){return {...s,kills:[...s.kills],collected:[...s.collected]};}
 function commit(){options.checkpoint?.(snapshot());}
 function restore(value){
  const raw=D.clean(value);
  const knownKills=new Set(templates.map(e=>e.id)),knownPickups=new Set(pickups.map(e=>e.id));
  const suppliedKeys=name=>Array.isArray(value?.[name])?value[name]:[];
  s={...raw,kills:[...new Set(suppliedKeys('kills').filter(k=>knownKills.has(k)))],
        collected:[...new Set(suppliedKeys('collected').filter(k=>knownPickups.has(k)))],
        hp:typeof value?.hp==='number'&&Number.isFinite(value.hp)?clamp(Math.round(value.hp),1,100):100,
        energy:typeof value?.energy==='number'&&Number.isFinite(value.energy)?clamp(Math.round(value.energy),0,99):24,
        credits:typeof value?.credits==='number'&&Number.isFinite(value.credits)?clamp(Math.trunc(value.credits),0,999999):0};
  const step=D.steps.indexOf(s.phase);
  a={x:0,z:step>=2?-59.4:-57.15,yaw:.05,move:0,aim:0,target:null,cool:.38,stagger:0,kick:0,scan:0};
  foes=templates.map(e=>({...e,max:e.hp,on:false,hp:s.kills.includes(e.id)||step>=3&&(e.group==='skirmish'||e.group==='joint')?0:e.hp,yaw:0,move:0,fx:0,state:'idle',attack:.2,plan:[],repath:0}));
  announced=false;clock=0;struckAt=-Infinity;
 }
 function trigger(evt){
  const prev=s.phase,result=D.advance(s,evt);
  if(prev!==result.phase||s.battery!==result.battery){
   Object.assign(s,result);commit();f({type:'phase',phase:s.phase,event:evt});
  }
 }
 function alive(group){return foes.some(e=>e.group===group&&e.hp>0);}
 function hostile(e){if(e.group==='joint')return s.phase==='identified';return e.group==='skirmish'?D.steps.indexOf(s.phase)<3:true;}
 function damage(e,amount,by){
  if(!e.hp)return;
  e.hp=Math.max(0,e.hp-amount);e.fx=.23;
  f({type:e.hp?'hit':'defeat',id:e.id,by,x:e.x,z:e.z});
  if(!e.hp){e.state='defeat';s.kills.push(e.id);commit();}
 }
 function pursue(o,b,dt,speed,clearance=.34){
  if(!b||dis(o,b)<.62){o.move=0;return;}
  if(nav.direct(s,o,b,clearance))o.plan=[];
  else if((o.repath??0)<clock){o.plan=nav.path(s,o,b);o.repath=clock+.46;}
  const next=o.plan?.length?o.plan[0]:b;
  if(dis(o,next)<.16&&o.plan?.length){o.plan.shift();o.move=0;return;}
  const angle=Math.atan2(next.x-o.x,next.z-o.z);
  const diff=wrap(angle-o.yaw);o.yaw=wrap(o.yaw+clamp(diff,-4.8*dt,4.8*dt));
  const n=Math.min(dis(o,next),speed*dt);
  const tx=o.x+Math.sin(angle)*n,tz=o.z+Math.cos(angle)*n;
  const previousX=o.x,previousZ=o.z;
  if(D.walk(s,o.x,o.z,tx,tz,clearance)){o.x=tx;o.z=tz;}
  else if(D.walk(s,o.x,o.z,tx,o.z,clearance))o.x=tx;
  else if(D.walk(s,o.x,o.z,o.x,tz,clearance))o.z=tz;
  o.move=Math.hypot(o.x-previousX,o.z-previousZ)/Math.max(dt,.001);
 }
 function tick(delta,player){
  const dt=clamp(delta,0,.065);if(!dt||!player)return;
  clock+=dt;const step=D.steps.indexOf(s.phase);
  a.kick=Math.max(0,a.kick-dt*3.65);a.scan=Math.max(0,a.scan-dt*.42);
  const inside=player.z<-45,nearby=inside||step===1&&player.z<-41.2;
  if(inside&&step===1&&!announced){announced=true;f({type:'atlasWarning'});}
  if(inside&&step===1&&!alive('skirmish')&&dis(player,a)<=8.2){a.scan=1;trigger('meetAtlas');return;}
  if(step===2&&!alive('joint')){trigger('clearWave');return;}
  if(nearby&&step>0&&step<=2){
   const t=foes.filter(e=>e.hp&&e.group===(step===1?'skirmish':'joint')&&e.id!=='w4').sort((p,q)=>dis(p,a)-dis(q,a))[0];
   a.cool=Math.max(0,a.cool-dt);a.target=t?.id??null;a.stagger=Math.max(0,a.stagger-dt);
   if(t){
    const aimYaw=Math.atan2(t.x-a.x,t.z-a.z);const error=wrap(aimYaw-a.yaw);
    const reach=dis(a,t),visible=nav.direct(s,a,t,.18);a.aim=visible?1:0;
    if(!visible||reach>8.5)pursue(a,t,dt,1.58,.44);
    else if(reach<1.38){
     const face=a.yaw;pursue(a,{x:a.x-Math.sin(aimYaw)*3,z:a.z-Math.cos(aimYaw)*3},dt,.69,.44);
     a.yaw=wrap(face+clamp(error,-5.7*dt,5.7*dt));
    }
    else{a.yaw=wrap(a.yaw+clamp(error,-5.7*dt,5.7*dt));a.move=0;}
    if(visible&&reach<10&&Math.abs(wrap(aimYaw-a.yaw))<.24&&a.cool<=0){
     a.kick=1;a.cool=step===1?.69:1.85;f({type:'atlasPulse',from:{x:a.x,z:a.z},to:{x:t.x,z:t.z}});damage(t,1,'atlas');
    }
   }else{a.move=0;a.aim=0;}
  }else if(step===4&&inside&&dis(a,player)>3.4){a.aim=0;pursue(a,player,dt,1.65,.42);}
  else{a.move=0;a.aim=0;}
  for(const e of foes){if(!e.hp||!hostile(e))continue;
   e.fx=Math.max(0,e.fx-dt);e.attack=Math.max(0,e.attack-dt);
   const allyRoom=nearby&&(e.group==='skirmish'||e.group==='joint');
   let target=player;
   if(allyRoom&&(!inside||e.id!=='w4'&&dis(e,a)<(e.id==='w3'?4:dis(e,player)+.65)))target=a;
   const range=dis(e,target);
   if(!e.on){const canStart=e.group==='skirmish'||e.group==='joint'?allyRoom:range<9.5&&nav.direct(s,e,player,.12);if(!canStart)continue;e.on=true;}
   if(range>1.3){
    e.state='run';pursue(e,target,dt,e.fx>0?e.speed*.65:e.speed);
    for(const n of foes){
     const gap=dis(e,n);if(n===e||!n.on||!n.hp||gap<=.0001||gap>.77)continue;
     const slide=Math.min((.77-gap)*.25,dt*.81)/gap;const x=e.x+(e.x-n.x)*slide,z=e.z+(e.z-n.z)*slide;
     if(D.walk(s,e.x,e.z,x,z,.34)){e.x=x;e.z=z;}
    }
    continue;
   }
   e.move=0;e.state='attack';e.yaw=Math.atan2(target.x-e.x,target.z-e.z);
   if(e.attack<=0&&nav.direct(s,e,target,.12)){
    e.attack=e.kind==='husk'?1.25:1.05;
    if(target===a){a.stagger=.20;f({type:'atlasImpact',x:a.x,z:a.z});}
    else if(s.hp>0){
     s.hp=Math.max(0,s.hp-Math.round((e.kind==='husk'?12:8)*(options.playerScale??1)));f({type:s.hp?'playerImpact':'playerDown',hp:s.hp,x:e.x,z:e.z});
    }
   }
  }
 }
 function fire(player,dx,dz,knife=false,vertical=0){
  if(s.hp===0||!(knife||s.energy>0)||clock-struckAt<(knife?.45:.246))return false;
  const n=Math.hypot(dx,dz);if(n<.002)return false;
  struckAt=clock;dx/=n;dz/=n;
  if(!knife)s.energy--;
  let result=null,dist=knife?1.77:29;
  for(const e of foes){
   if(!e.hp||!hostile(e))continue;
   const ex=e.x-player.x,ez=e.z-player.z,t=ex*dx+ez*dz,r=e.kind==='husk'?.60:.48;
   const y=(player.y??1.68)+t*vertical-D.heightAt(e.x,e.z);
   if(t<=0||t>=dist||Math.abs(ex*dz-ez*dx)>r||(!knife&&(y<.14||y>(e.kind==='husk'?2.08:1.43)))||!nav.direct(s,player,e,.11))continue;
   dist=t;result=e;
  }
  if(result){result.on=true;damage(result,knife?2:1,'player');}
  else {for(let t=.18;t<dist;t+=.16)if(!D.pass(s,player.x+dx*t,player.z+dz*t,.02)){dist=t;break;}}
  f({type:knife?'knife':'pulse',hit:result?.id,from:player,to:{x:player.x+dx*dist,z:player.z+dz*dist,y:(player.y??1.68)+dist*vertical}});
  return true;
 }
 function interact(id,player){
  if(!player||s.hp<=0)return false;
  const item=pickups.find(e=>e.id===id);
  if(item){
   if(s.collected.includes(item.id)||dis(player,item)>2.25||!nav.direct(s,player,item,.02))return false;
   const cap=item.type==='credits'?999999:item.type==='health'?100:99,key=item.type==='health'?'hp':item.type;
   if(s[key]>=cap)return false;s[key]=Math.min(cap,s[key]+item.val);s.collected.push(item.id);commit();f({type:'pickup',id:item.id,key});return true;
  }
  const pair=D.points[id], t=id==='atlas'?a:pair&&{x:pair[0],z:pair[1]};
  if(!t||dis(player,t)>2.25||!nav.direct(s,player,t,.04))return false;
  if(id==='relay'&&s.phase==='arrival'){
   if(alive('distribution')){f({type:'relayBlocked'});return false;}
   trigger('restoreLink');return true;
  }
  if(id==='battery'&&!s.battery&&D.steps.indexOf(s.phase)<4){trigger('getBattery');return true;}
  if(id==='atlas'&&s.phase==='cleared'){if(!s.battery){f({type:'needsBattery'});return false;}trigger('installBattery');return true;}
  if(id==='exit'&&s.phase==='repaired'){trigger('leave');return true;}
  return false;
 }
 function backupCharge(){if(s.hp<=0||s.energy>=8)return false;s.energy=8;return true;}
 restore(initial);
 return {tick,fire,interact,backupCharge,restore,snapshot,spawn:()=>D.spawn(s),get atlas(){return a},get foes(){return foes},nav};
}
const api={templates,pickups,create,makeNav};
host.EdenEngineeringEncounter=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
