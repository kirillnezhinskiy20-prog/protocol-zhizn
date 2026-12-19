/* Sequential, non-overlapping wilderness rooms with continuous raised routes. */
(function(host){
'use strict';
const bounds={x0:-36,x1:36,z0:-156,z1:12};
const rooms=[
 {id:'camp',name:'Дозорный гребень',x0:-13,x1:13,z0:-12,z1:12,region:0},
 {id:'karst',name:'Карстовый мост',x0:-24,x1:24,z0:-48,z1:-12,region:1},
 {id:'vent',name:'Туннель резонанса',x0:-8,x1:8,z0:-58,z1:-48,region:0},
 {id:'bowl',name:'Резонаторная чаша',x0:-29,x1:29,z0:-96,z1:-58,region:2},
 {id:'cut',name:'Расщелина',x0:-7,x1:7,z0:-105,z1:-96,region:0},
 {id:'rift',name:'Разлом сигналов',x0:-32,x1:32,z0:-145,z1:-105,region:3},
 {id:'relay',name:'Точка сигнала',x0:-10,x1:10,z0:-156,z1:-145,region:0}
];
const gates=[{z:-48,width:16.1},{z:-96,width:14.1},{z:-145,width:20.1}];
const peaks=[
 [-12.5,-45,-15.0,12.5,2.4,6.0], [12.5,-46,-15.2,11.0,2.7,6.2],
 [-16.1,-94.5,-60.0,11.3,3.8,6.0],[15.2,-94,-60.6,10.0,3.25,7.3],
 [-17.2,-143,-108,13.2,4.35,7.4],[17.7,-142,-108.5,11.6,3.65,7.3],
 [0,-139.7,-110.9,8.2,1.66,6.05]
];
const boulders=[
 [-6.4,-20.3,2.2,2.1,3.6], [7,-26,2,2.5,4.4],[-5.65,-39,2.6,2.4,3.35],[20.7,-32.8,2.14,3.7,4.5],[-21,-29.4,2.2,3.7,5.4],
 [8.2,-69.4,2.9,2.5,5.2],[-7.6,-71.7,2.25,2.9,4.6], [-8.7,-85.7,2.7,3.0,5.2],
 [9.6,-88.8,2.37,2.63,5.5],[24.8,-84,2.63,4.9,6.8],[-25,-79.4,2.82,5.03,7.3],
 [-6.8,-117.8,2.2,3.6,4.6],[7.5,-120.1,2.7,3.85,4.8],[-8.3,-135,2.4,3.0,4.6],
 [7.6,-137.4,2.4,3.3,5.0],[-28,-128,3.5,4.6,7.8],[29,-124,2.3,4.1,8.1]
];
const supplies=[
 {id:'care0',x:-14.8,z:-32.9,kind:'health'}, {id:'cell0',x:13.9,z:-36.9,kind:'charge'},
 {id:'care1',x:15.4,z:-84,kind:'health'}, {id:'cell1',x:-16.5,z:-89.1,kind:'charge'},
 {id:'care2',x:-19.4,z:-131.2,kind:'health'}, {id:'cell2',x:18.9,z:-135.7,kind:'charge'}
];
const starts=[{x:0,z:-14.2},{x:0,z:-60.15},{x:0,z:-107.15}];
const checkpoints=[[0,6.2],[0,-51.8],[0,-99.7],[0,-147.8]];
const relay={x:0,z:-152.6},sample={x:17.2,z:-91.95};
const waves=[
 [['runner',-13.2,-30],['runner',11.9,-28],['raker',-6,-44]],
 [['medusa',.1,-78.2],['runner',-17,-79],['raker',17.2,-86.2]],
 [['medusa',-1,-124.9],['crown',14.3,-137],['runner',-18.2,-122],['raker',9.4,-132.3],['runner',19.1,-117.5]]
];
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const ease=t=>t*t*(3-2*t);
function terrain(x,z){
 let h=.24*Math.sin(x*.29)*Math.sin(z*.151)+.19*Math.sin(z*.231);
 for(const [a,lo,hi,w,max,r] of peaks){
  if(z<lo||z>hi)continue;
  const u=clamp(1-Math.abs(x-a)/(w*.5),0,1),v=clamp(Math.min((z-lo)/r,(hi-z)/r),0,1);
  h+=max*ease(Math.min(1,u*2.7))*ease(v);
 }
 return h;
}
function room(x,z){return rooms.find(a=>x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1);}
function rock(x,z,r=.0){
 return boulders.find(([a,b,w,d])=>((x-a)/(w+r))**2+((z-b)/(d+r))**2<1);
}
function blockedGate(x,z,r,cleared){
 return gates.some((a,i)=>i>=cleared&&Math.abs(z-a.z)<.24+r&&Math.abs(x)<a.width*.51+r);
}
function pass(x,z,r=.37,cleared=3){
 if(!room(x,z)||rock(x,z,r)||blockedGate(x,z,r,cleared))return false;
 for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r]]){
  if(!room(x+dx,z+dz))return false;
 }
 return true;
}
function walk(x,z,nx,nz,r=.37,cleared=3){
 const a=terrain(x,z),can=(u,v)=>pass(u,v,r,cleared)&&Math.abs(terrain(u,v)-a)<Math.max(.43,Math.hypot(u-x,v-z)*1.12);
 if(can(nx,nz))return [nx,nz];
 if(can(nx,z))return [nx,z];
 if(can(x,nz))return [x,nz];return [x,z];
}
const actorProfiles=Object.freeze({
 runner:{r:.43,grade:1.04},raker:{r:.69,grade:.73},
 medusa:{r:.45,vertical:.52},crown:{r:.66,vertical:.72}
});
function airPass(x,y,z,cleared,r=.45,vertical=.52){
 if(![x,y,z,cleared,r,vertical].every(Number.isFinite)||!room(x,z)||blockedGate(x,z,r,cleared))return false;
 for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r]]){
  if(!room(x+dx,z+dz)||y-vertical<=terrain(x+dx,z+dz)+.06)return false;
 }
 if(y>terrain(x,z)+8.0)return false;
 const b=rock(x,z,r);
 return !b||y-vertical>terrain(b[0],b[1])+b[4]+.08;
}
function actorWalk(kind,from,to,cleared,dash=false){
 const q=actorProfiles[kind];if(!q||![from?.x,from?.y,from?.z,to?.x,to?.y,to?.z].every(Number.isFinite))return from;
 const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dy,dz)/.16));
 let p=from;
 for(let k=1;k<=n;k++){
  const t=k/n,x=from.x+dx*t,z=from.z+dz*t,y=q.vertical?from.y+dy*t:terrain(x,z);
  if(q.vertical){
   if(!airPass(x,y,z,cleared,q.r,q.vertical))break;
  }else if(!pass(x,z,q.r,cleared)||Math.abs(y-p.y)>Math.min(.24,Math.hypot(x-p.x,z-p.z)*(q.grade+(kind==='runner'&&dash?.27:0))+.024))break;
  p={x,y,z};
 }
 return p;
}
function trace(o,v,limit,cleared=3){
 const n=Math.max(1,Math.ceil(limit/.19));
 for(let i=1;i<=n;i++){
  const t=limit*i/n,x=o.x+v.x*t,y=o.y+v.y*t,z=o.z+v.z*t;
  const a=rock(x,z);if(!room(x,z)||blockedGate(x,z,0,cleared)||y<terrain(x,z)+.034||a&&y<terrain(a[0],a[1])+a[4])return Math.max(0,t-limit/n);
 }
 return limit;
}
function clearShot(o,p,cleared=3){
 const x=p.x-o.x,y=p.y-o.y,z=p.z-o.z,L=Math.hypot(x,y,z);
 return L<.45||trace(o,{x:x/L,y:y/L,z:z/L},L,cleared)>=L-.38;
}
const api={bounds,rooms,gates,peaks,boulders,supplies,starts,checkpoints,relay,sample,waves,terrain,room,pass,walk,actorWalk,actorProfiles,airPass,trace,clearShot};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenEchoRoute=api;
})(typeof globalThis==='undefined'?window:globalThis);
