/* State and motion of two imaginary creatures. Meshes, sounds and damage presentation are injected by the game. */
(function(host){
'use strict';
const kinds={
 hunter:{radius:.46,health:72,pace:4.48,range:6.4,close:1.04,tell:.49,recover:.85,damage:13},
 titan:{radius:.80,health:206,pace:2.26,range:3.39,close:2.13,tell:.93,recover:1.4,damage:24}
};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function make(kind,start,R,nav,{event=()=>{},difficulty=1,wallRun=null}={}){
 const q=kinds[kind];
 if(!q||!R.pass(...start,q.radius))return null;
 const mod=clamp(Number(difficulty)||1,.55,1.55);
 let p=start.slice(),hp=q.health,goal=null,path=[],pathTime=0,lost=0,wake=0,t=0,yaw=0,height=0,mode='idle',
  old=[],intent=null,acted=false,floor=R.terrain(...p),lungeTime=0,wallUsed=false;
 function set(n){if(mode===n)return;mode=n;t=0;event(n,view());}
 function view(){return {kind,mode,x:p[0],z:p[1],y:floor+height,yaw,hp,maxHp:q.health,time:t}}
 function detect(player){
  return player&&dist(p,player)<(kind==='hunter'?21:18)&&nav.segment(p,player,.075);
 }
 function moveTo(goal,dt,scale=1){
  const gap=dist(p,goal);if(gap<.012)return true;
  const d=Math.min(gap,q.pace*dt*scale),dx=(goal[0]-p[0])*d/gap,dz=(goal[1]-p[1])*d/gap,next=[p[0]+dx,p[1]+dz];
  yaw=Math.atan2(dx,dz);
  if(!R.walk(...p,...next,q.radius))return false;p=next;floor=R.terrain(...p);return true;
 }
 function walk(player,dt){
  pathTime-=dt;
  if(pathTime<=0){
   pathTime=kind==='hunter'?.38:.62;
   path=nav.path(p,player,2050)?.slice(1)||[];
  }
  if(dist(p,path[0]||[Infinity,Infinity])<.24)path.shift();
  if(path.length&&!moveTo(path[0],dt))pathTime=0;
 }
 // A pursuing hunter steers across a moving target's path. Only use
 // visible positions and a traversable side route, never see through cover.
 let tracked=null,shift=0;
 function approach(player,dt,gap){
  const previous=tracked;tracked=player.slice();
  if(kind!=='hunter'||gap<q.range+1||!previous||!dt)return player;
  const dx=player[0]-previous[0],dz=player[1]-previous[1];
  const lateral=((player[1]-p[1])*dx-(player[0]-p[0])*dz)/(dt*gap);
  shift+=(clamp(lateral*.67,-2.1,2.1)-shift)*(1-Math.exp(-dt*5));
  if(Math.abs(shift)<.27)return player;
  const flank=[player[0]+shift*(player[1]-p[1])/gap,player[1]-shift*(player[0]-p[0])/gap];
  return R.pass(...flank,q.radius)&&nav.segment(p,flank,q.radius)?flank:player;
 }
 function strike(player){
  if(acted)return;acted=true;
  const inRange=dist(p,player)<=q.close&&Math.abs(R.terrain(...p)-R.terrain(...player))<.64&&nav.segment(p,player,.085);
  if(inRange)event('damage',{...view(),damage:Math.round(q.damage*mod)});
  else event('miss',view());
 }
 function advance(dt,player){
  dt=clamp(dt,0,.065);if(mode==='dead'){t+=dt;return view();}
  if(!Array.isArray(player)||player.length!==2||!player.every(Number.isFinite))return view();
  t+=dt;wake=Math.max(0,wake-dt);
  const sees=detect(player),gap=dist(p,player);
  if(sees){lost=0;goal=player.slice();}else{lost+=dt;tracked=null;shift=0;}
  if(mode==='wall'){
   const k=clamp(t/.94,0,1),v=[old[0]+(intent[0]-old[0])*k,old[1]+(intent[1]-old[1])*k];
   if(!R.walk(...p,...v,q.radius)){height=0;set('seek');return view();}
   p=v;floor=R.terrain(...p);height=Math.sin(Math.PI*k)*1.23;
   yaw=Math.atan2(intent[0]-old[0],intent[1]-old[1]);
   if(k>=1){height=0;wake=.26;set('chase');}
   return view();
  }
  if(mode==='stagger'){if(t>=.22)set('seek');return view();}
  if(mode==='tell'){
   yaw=Math.atan2(intent[0]-p[0],intent[1]-p[1]);
   if(t>=q.tell){
    acted=false;
    if(kind==='hunter'&&dist(p,intent)>1.4&&nav.segment(p,intent,q.radius)){
     old=p.slice();lungeTime=clamp(dist(p,intent)/9.6,.24,.68);set('leap');
    }else if(gap<=q.close+.08){set('strike');}
    else set('seek');
   }
   return view();
  }
  if(mode==='leap'){
   const k=clamp(t/lungeTime,0,1),v=[old[0]+(intent[0]-old[0])*k,old[1]+(intent[1]-old[1])*k];
   if(R.walk(...p,...v,q.radius)){p=v;floor=R.terrain(...p);height=Math.sin(Math.PI*k)*.97;}
   else {height=0;set('recover');return view();}
   if(k>=.91)strike(player);
   if(k>=1){height=0;set('recover');}return view();
  }
  if(mode==='strike'){
   if(t>=.13)strike(player);
   if(t>=.33)set('recover');return view();
  }
  if(mode==='recover'){
   if(t>=q.recover){wake=.2;set('seek');}return view();
  }
  if(sees){
   if(kind==='hunter'&&!wallUsed&&wallRun&&wake===0&&dist(p,wallRun[0])<.94&&dist(player,wallRun[1])<7.2&&nav.segment(p,wallRun[1],q.radius)){
    wallUsed=true;old=p.slice();intent=wallRun[1].slice();set('wall');return view();
   }
   if(wake===0&&gap<q.range){
    const l=dist(p,player),back=kind==='hunter'?.48:0;
    intent=l>1.45?[player[0]+(p[0]-player[0])*back/l,player[1]+(p[1]-player[1])*back/l]:player.slice();
    if(gap<=q.close||kind==='hunter'&&gap>1.92&&nav.segment(p,intent,q.radius)){set('tell');return view();}
   }
   set('chase');walk(approach(player,dt,gap),dt);
  }else if(goal&&lost<5.4&&dist(p,goal)>.42){set('seek');walk(goal,dt);}
  else {goal=null;set(lost<1.6?'idle':'watch');}
  return view();
 }
 function hit(amount,{armoured=false}={}){
  if(mode==='dead'||!Number.isFinite(amount)||amount<=0)return false;
  hp=Math.max(0,hp-amount*(kind==='titan'&&armoured?.40:1));event('hit',view());
  if(hp<=0){height=0;set('dead');return true;}
  if(mode!=='leap'&&mode!=='wall'&&(kind==='hunter'?amount>=20:amount>=35))set('stagger');
  return true;
 }
 return {advance,hit,view};
}
const api={kinds,make};host.EdenNightCityHostile=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
