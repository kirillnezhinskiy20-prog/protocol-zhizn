/* Scripted archive and real fictional containment boss. Ordinary audio is supplied by the view. */
(function(host){
'use strict';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
const phases=['archive','gate','fight','portal','crossing','crossed'];
const maxHP=[108,150,179],nodes=['left','right','inner'];
const archival=[
 {t:0.98,id:'archiveGeneOne',view:'stable'},
 {t:4.63,id:'archiveGeneTwo',view:'stable'},
 {t:8.44,id:'archiveGeneDenied',view:'warning'},
 {t:10.81,id:'archiveGeneAuth',view:'warning'},
 {t:13.6,id:'archiveGenePriority',view:'warning'},
 {t:17.1,id:'archiveGeneProtocol',view:'protocol'}
];
const recordDuration=21.5,portalDuration=2.8;
const descriptions={
 left:'Обход А · поднятый стабилизатор первого цикла.',
 right:'Обход Б · автоматика второго цикла.',
 inner:'Контур В · последний открытый участок установки.'
};
const addsSpawns={1:[[9.59,-39.62],[-9.73,-25.99]],2:[[-8.37,-35.23]]};
function clean(raw){
 const phase=phases.includes(raw?.phase)?raw.phase:'archive',k=phases.indexOf(phase);
 const wave=phase==='fight'?Math.round(clamp(Number(raw?.wave)||0,0,2)):k>=3?3:-1;
 const read=k>0||raw?.read===true,record=k>0||raw?.record===true;
 const tuned=k>=4||k===3&&raw?.tuned===true,talk=k>=4||k===3&&raw?.talk===true;
 return {phase,wave,read,record,tuned,talk,crossed:phase==='crossed'};
}
function mount(R,N,A,raw,options={}){
 let state=clean(raw),now=0,attack=null,cool=1.5,hp=100,charge=options.capacity===120?120:100,energyMax=charge,fireAt=0,
  shield=0,down=false,beat=0,fade=0,film=null,transfer=0,used=[],adds=[],health=maxHP[Math.max(0,state.wave)]??0;
 let atlas={x:-7.9,z:-27.45,y:0,yaw:0,kick:0},atlasWait=1.65;
 const emit=(type,q={})=>options.event?.({type,...q,state:snapshot()}),save=()=>options.checkpoint?.(snapshot()),snapshot=()=>clean(state);
 const point=(p,h=1.65)=>({x:p[0],y:R.terrain(...p.slice(0,2))+h,z:p[1]});
 const mode=()=>state.phase==='fight';
 const pos0=()=>point([R.boss.x,R.boss.z],0);
 const at=(p,id,r=2.37)=>{
  const t=R.targets[id];return finite(p)&&t&&flat(p,point(t))<r&&Math.abs(R.terrain(p.x,p.z)-R.terrain(t[0],t[1]))<.68;
 };
 const navLayout={bounds:R.bounds,terrain:R.terrain,pass:(x,z,r)=>R.pass(x,z,r,true,false),walk:(ax,az,x,z,r)=>R.walk(ax,az,x,z,r,true,false)};
 const nav=N&&A?N.mount(navLayout,{radius:.47,step:.66}):null;
 function set(n,q={}){
  state=clean({...state,...q,phase:n});save();
 }
 function record(p){
  if(!at(p,'archive')||state.phase!=='archive'||film?.playing)return false;
  film={t:0,playing:true,view:'stable'};emit('filmStart');return true;
 }
 function archiveStep(dt){
  if(!film?.playing)return null;
  const before=film.t;film.t=Math.min(recordDuration,film.t+dt);
  for(const a of archival)if(before<a.t&&film.t>=a.t){film.view=a.view;emit('filmLine',{id:a.id,view:a.view});}
  if(film.t>=recordDuration)completeFilm();
  return filmView();
 }
 function filmView(){return film?{...film,progress:film.t/recordDuration}:null;}
 function completeFilm(){
  if(!film?.playing)return false;
  film.t=recordDuration;film.view='protocol';film.playing=false;
  if(!state.record)set('archive',{record:true});emit('filmEnd');return true;
 }
 function pressure(){return !mode()?0:clamp(.42+.17*state.wave+(shield>0?.16:0),0,1);}
 function spot(){
  const time=now,w=Math.max(0,Math.min(2,state.wave)),a=state.wave===1?Math.sin(time*.7)*.53:state.wave===2?Math.sin(time*.9)*.69:Math.sin(time*.55)*.32;
  return {x:R.boss.x+a,y:[4.23,3.54,4.76][w]+Math.sin(time*1.6)*.124,z:R.boss.z+1.24};
 }
 function blast(p,amount,source){
  if(!mode()||down)return;
  hp=Math.max(0,hp-Math.round(amount*(options.difficulty||1)));emit('hurt',{hp,source,at:p});
  if(hp<=0){down=true;emit('down');}
 }
 function spawnAdds(){
  adds=[];
  if(!nav)return;
  for(const [i,p] of (addsSpawns[state.wave]??[]).entries()){
   const id='add'+state.wave+'-'+i;let x;
   const o=A.make('hunter',p,navLayout,nav,{difficulty:options.difficulty||1,event:(type,e)=>{
    if(type==='damage')blast({x:e.x,y:e.y,z:e.z},e.damage,'spawn');
    if(type==='tell'||type==='leap'||type==='dead')emit(type==='dead'?'addDown':'addTell',{id,at:{x:e.x,y:e.y+1,z:e.z},fx:type});
   }});
   if(o)adds.push({id,o,x:o.view()});
  }
 }
 function restore(w){
  health=maxHP[w];cool=w===0?2.45:1.75;shield=0;beat=0;attack=null;down=false;hp=100;charge=energyMax;used=[];
  atlas={x:-7.9+w*1.12,z:-27.45-w*2.1,y:0,yaw:.75,kick:0};atlasWait=1.6;
  spawnAdds();
 }
 if(mode())restore(state.wave);
 function action(id,p){
  if(id==='architect'&&state.phase==='archive'&&at(p,id)&&state.record){
   const fresh=!state.read;if(fresh){set('archive',{read:true});emit('architect');}
   return {id,fresh};
  }
  if(id==='gate'&&at(p,id)&&state.phase==='archive'&&state.read&&state.record){set('gate');emit('gate');return {id,fresh:true};}
  if(id==='start'&&at(p,id,3.5)&&state.phase==='gate'){set('fight',{wave:0});restore(0);emit('bossStart');return {id,fresh:true};}
  if(mode()&&!down&&id===nodes[state.wave]&&at(p,id)&&shield<.15){
   shield=state.wave===2?8.7:8.3;emit('exposed',{id,at:point(R.targets[id])});return {id,fresh:true,weak:true};
  }
  if(mode()&&!down){
   const q=R.pickups.find(w=>w.id===id);
   if(q&&!used.includes(id)&&flat(q,p)<1.76&&Math.abs(R.terrain(q.x,q.z)-R.terrain(p.x,p.z))<.64&&
    (q.kind==='health'?hp<100:charge<energyMax)){
    used.push(id);if(q.kind==='health')hp=Math.min(100,hp+q.amount);else charge=Math.min(energyMax,charge+q.amount);
    emit('aid',{id,hp,charge});return {id,fresh:true};
   }
  }
  if(id==='vector'&&at(p,id)&&state.phase==='portal'){
   const fresh=!state.talk;
   if(fresh){set('portal',{talk:true});emit('signals');}
   return {id,fresh};
  }
  if(id==='portal'&&at(p,id)&&state.phase==='portal'&&state.talk){
   if(!state.tuned){set('portal',{tuned:true});emit('portalReady');}
   return {id,fresh:true};
  }
  if(id==='beyond'&&at(p,id,1.37)&&state.phase==='portal'&&state.tuned){
   set('crossing');transfer=0;emit('cross');return {id,fresh:true};
  }
  return false;
 }
 function cue(p){
  const w=state.wave,o={x:p.x,y:R.terrain(p.x,p.z),z:p.z};
  const bearing=Math.atan2(p.x-R.boss.x,p.z-R.boss.z),type=w===0?'sweep':w===1?(beat%2?'sweep':'strike'):beat%2?'rings':'strike';
  attack={type,t:0,wind:{sweep:1.60,strike:1.32,rings:1.78}[type],done:false,aim:bearing,mark:o,beat,range:type==='rings'?17:13};
  beat++;emit('tell',{attack:{...attack}});
 }
 function hitAttack(p,a){
  const d=flat(p,pos0()),h=R.terrain(p.x,p.z),jump=p.y-h-1.65;
  const look=Math.atan2(p.x-R.boss.x,p.z-R.boss.z),angle=Math.abs(Math.atan2(Math.sin(look-a.aim),Math.cos(look-a.aim)));
  let hit=false;
  if(a.type==='sweep')hit=d<a.range&&angle<(state.wave>.0?.69:.58)&&h<1.6&&jump<.78&&R.clearShot({...pos0(),y:1.28},p,true,false);
  if(a.type==='strike')hit=flat(a.mark,p)<2.57&&Math.abs(a.mark.y-h)<.72&&jump<1.11;
  if(a.type==='rings')hit=d<a.range&&d>5.7&&h<1.8&&jump<.59;
  if(hit)blast(p,(state.wave===2?24:state.wave===1?20:17),a.type);
 }
 function tick(dt,p){
  dt=clamp(Number(dt)||0,0,.22);if(!(dt>0))return;
  now+=dt;
  if(state.phase==='crossing'){
   transfer+=dt;if(transfer>=portalDuration){set('crossed');emit('beyond');}
   return;
  }
  if(!mode()||down||!finite(p))return;
  const d=Math.min(dt,.065);
  cool=Math.max(0,cool-d);fireAt=Math.max(0,fireAt-d);shield=Math.max(0,shield-d);
  charge=Math.min(energyMax,charge+d*(fireAt>.01?5.4:20.8));
  if(!attack&&cool===0){cue(p);cool=6.9-state.wave*.76;}
  if(attack){
   attack.t+=d;
   if(!attack.done&&attack.t>=attack.wind){attack.done=true;hitAttack(p,attack);emit('strike',{attack:{...attack}});}
   if(attack?.t>=attack.wind+.55)attack=null;
  }
  for(const a of adds)a.x=a.o.advance(d,[p.x,p.z]);
  atlasWait-=d;atlas.kick=Math.max(0,atlas.kick-d*4.4);
  const a=point([atlas.x,atlas.z],1.53),b=spot();atlas.yaw=Math.atan2(b.x-a.x,b.z-a.z);
  if(shield>.17&&atlasWait<0&&R.clearShot(a,b,true,false)){
   atlasWait=2.47-state.wave*.26;atlas.kick=1;
   emit('ally',{from:a,to:b});damage(4+state.wave*2);
  }
  fade=Math.max(0,fade-d*.7);
 }
 function damage(n){
  health=Math.max(0,health-n);
  if(health>0)return;
  if(state.wave<2){
   const w=state.wave+1;set('fight',{wave:w});restore(w);emit('wave',{wave:w});fade=1;
  }else{
   set('portal');adds=[];attack=null;fade=1;emit('victory');
  }
 }
 function aimRay(from,dir,r,s){
  const v={x:s.x-from.x,y:s.y-from.y,z:s.z-from.z},proj=v.x*dir.x+v.y*dir.y+v.z*dir.z;
  if(proj<=0||proj>34)return null;
  const perp=v.x*v.x+v.y*v.y+v.z*v.z-proj*proj;
  if(perp>r*r)return null;
  const a=proj-Math.sqrt(Math.max(0,r*r-perp));
  return Math.max(.09,a);
 }
 function fire(from,dir,resonator=false){
  if(!mode()||down||fireAt>0||charge<(resonator?31:15)||!finite(from)||!finite(dir))return false;
  const length=Math.hypot(dir.x,dir.y,dir.z);if(length<.0001)return false;
  const v={x:dir.x/length,y:dir.y/length,z:dir.z/length};
  const candidates=[{id:'boss',p:spot(),r:state.wave===2?.971:.875},...adds.filter(a=>a.x.hp>0).map(a=>({
   id:a.id,p:{x:a.x.x,y:a.x.y+.76,z:a.x.z},r:.61,o:a.o
  }))];
  for(const a of candidates)a.d=aimRay(from,v,a.r,a.p);
  candidates.sort((a,b)=>(a.d??100)-(b.d??100));const q=candidates[0];
  const hit=q&&q.d!=null&&R.clearShot(from,q.p,true,false),dist=(hit?q.d:25);
  let u=.09,to=from;
  for(;u<=dist;u+=.24){
   const p={x:from.x+v.x*u,y:from.y+v.y*u,z:from.z+v.z*u};
   if(!R.clearShot(to,p,true,false))break;to=p;
  }
  fireAt=resonator?.48:.232;charge-=resonator?31:15;emit('pulse',{from,to,resonator});
  if(hit&&u>=dist){
   if(q.id==='boss'){
    if(shield>0){emit('impact',{weak:true,at:q.p});damage(resonator?37:16);}
    else emit('impact',{weak:false,at:q.p});
   }else q.o.hit(resonator?37:19);
  }
  return true;
 }
 function near(p){
  if(!finite(p)||down||film?.playing)return null;
  if(state.phase==='fight'){
   const n=nodes[state.wave];
   if(shield<.1&&at(p,n,2.1))return {id:n,title:R.targets[n][2]};
   for(const q of R.pickups)if(!used.includes(q.id)&&flat(q,p)<1.79&&Math.abs(R.terrain(q.x,q.z)-R.terrain(p.x,p.z))<.73&&
      (q.kind==='health'?hp<100:charge<energyMax))return {id:q.id,title:q.kind==='health'?'Взять аптечку':'Взять заряд'};
   return null;
  }
  const opts=state.phase==='archive'?['archive',...(state.record?['architect']:[]),...(state.record&&state.read?['gate']:[])]:state.phase==='gate'?['start']:
   state.phase==='portal'?['vector',...(state.talk?['portal']:[]),...(state.tuned?['beyond']:[])]:[];
  for(const id of opts)if(at(p,id,id==='beyond'?1.31:2.28))return {id,title:R.targets[id][2]};
  return null;
 }
 function visual(){
  const w=state.wave,b=spot();
  return {wave:w,health,maxHp:maxHP[w]??0,hp,charge,shield,attack:attack?{...attack}:null,clock:now,open:fade,
   boss:b,atlas:{...atlas},adds:adds.map(o=>({id:o.id,...o.x})),phase:state.phase,portal:state.tuned,shift:mode()?0:transfer/portalDuration};
 }
 function reset(){
  if(mode())restore(state.wave);
  return R.checkpoint[mode()?'fight'+state.wave:state.phase==='portal'?'portal':state.phase==='gate'?'gate':'archive'];
 }
 if(state.phase==='crossing'){set('portal',{tuned:true,talk:true});}
 return {snapshot,act:action,record,archiveStep,filmView,completeFilm,tick,fire,near,visual,reset,pressure,isDown:()=>down};
}
const api={mount,clean,maxHP,nodes,archival,recordDuration,portalDuration,descriptions};
host.EdenGenesisArchive=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
