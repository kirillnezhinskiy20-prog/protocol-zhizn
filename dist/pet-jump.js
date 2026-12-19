/* Short safe companion hops: constructed and checked independently from the player's jump. */
(function(host){
'use strict';
const clamp=x=>Math.min(1,Math.max(0,x));
function point(arc,t){
 const s=clamp(t/arc.duration);
 return [arc.x+(arc.tx-arc.x)*s,arc.y+(arc.ty-arc.y)*s+arc.apex*4*s*(1-s),arc.z+(arc.tz-arc.z)*s];
}
function sweep(arc,from,to,allowed){
 const distance=Math.hypot(arc.tx-arc.x,arc.tz-arc.z),count=Math.max(1,Math.ceil(Math.abs(to-from)/arc.duration*Math.max(15,distance/.045)));
 for(let i=1;i<=count;i++){const pos=point(arc,from+(to-from)*i/count);if(!allowed(...pos))return false;}
 return true;
}
function plan(from,to,{allowed,ground,mirror=false}){
 const y=ground(from.x,from.z),ty=ground(to[0],to[1]);
 const d=Math.hypot(to[0]-from.x,to[1]-from.z);
 if(![y,ty,d].every(Number.isFinite)||d>1.63||Math.abs(ty-y)>.18||!allowed(to[0],ty,to[1]))return null;
 const arc={x:from.x,y,z:from.z,tx:to[0],ty,tz:to[1],duration:mirror?.45:.52,apex:mirror?.23:.36,t:0,back:false};
 return sweep(arc,0,arc.duration,allowed)?arc:null;
}
function landing(from,target,guard){
 const dx=target[0]-from.x,dz=target[1]-from.z,d=Math.hypot(dx,dz);
 if(d<.58)return null;
 for(const length of [.77,.94,1.12,1.30,1.50,1.62]){
  if(length>d+.03)break;
  const to=[from.x+dx/d*length,from.z+dz/d*length];
  if(guard.walk(from.x,from.z,...to))continue; // walking beats a needless hop
  const p=plan(from,to,guard);if(p)return p;
 }
 return null;
}
host.EdenPetJump={plan,landing,point,sweep};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetJump;
})(typeof window==='undefined'?globalThis:window);
