/* Boss evacuation shaft; side ramps remain playable after central collapse. */
(function(host){
'use strict';
const bounds={x0:-36,x1:36,z0:-87,z1:12};
const rooms=[
 {id:'entry',name:'Аварийный коридор',x0:-12,x1:12,z0:-10,z1:12,region:0},
 {id:'arena',name:'Шахта Хранителя',x0:-34,x1:34,z0:-64,z1:-10,region:1},
 {id:'dock',name:'Эвакуационный док',x0:-23,x1:23,z0:-87,z1:-64,region:2}
];
const gates=[{z:-64,width:12.0}];
const peaks=[[-19.8,-59,-13.6,14.4,4.35,8.2],[19.8,-59,-14.5,13.3,4.14,8.7],[0,-30.6,-14,10.4,1.30,6.69]];
const boulders=[
 [-9.1,-23.3,2.1,2.4,4.3],[9.1,-24.3,2.1,2.6,4.2],[-9.4,-40.3,2.8,2.8,5.3],[10.22,-43.1,2.52,2.84,5.63],
 [-28.8,-31.2,2.7,3.8,7.63],[28.7,-34.5,2.8,4.03,7.0],[-13.2,-54.4,2.8,3.22,5.0],
 [12.4,-55.2,2.84,2.81,5.42],[-14,-74.7,2.99,2.32,5.6],[14,-74.6,2.94,2.34,5.6]
];
const supplies=[{id:'care0',x:-19.85,z:-26.7,kind:'health'},{id:'cell0',x:19.68,z:-25.42,kind:'charge'},{id:'care1',x:19.80,z:-52.57,kind:'health'},{id:'cell1',x:-21.18,z:-53.22,kind:'charge'}];
const starts=[{x:0,z:-12.74}];
const nodes=[{id:'west',x:-19.78,z:-36.54,label:'ЗАПАДНЫЙ УЗЕЛ'},{id:'east',x:19.6,z:-40.81,label:'ВОСТОЧНЫЙ УЗЕЛ'},{id:'feed',x:-1.52,z:-54.69,label:'АВАРИЙНОЕ ПИТАНИЕ'}];
const stage={x:.0,z:-11.94,label:'АВАРИЙНЫЙ КОНТУР'};
const relay={x:-3.86,z:-68.91,label:'ПУЛЬТ ЭВАКУАЦИИ'};
const exit={x:0,z:-83.65,label:'ОБРАТНЫЙ ПЕРЕХОД'};
const sample={x:12.1,z:-79.9,label:'СПЕКТР С-12'};
const boss={x:.1,z:-46.8,y:0};
const checkpoints=[[0,8.2],[-.4,-14.54],[.92,-16.21],[0,-66.11]];
const crash=[{x:-3.66,z:-32.54,r:2.08},{x:3.74,z:-33.51,r:2.26},{x:.26,z:-36.7,r:2.06}];
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const ease=t=>t*t*(3-2*t);
function terrain(x,z){
 let h=.18*Math.sin(x*.31)*Math.sin(z*.158)+.17*Math.sin(z*.29);
 for(const [a,lo,hi,w,max,r] of peaks){
  if(z<lo||z>hi)continue;
  const u=clamp(1-Math.abs(x-a)/(w*.5),0,1),v=clamp(Math.min((z-lo)/r,(hi-z)/r),0,1);
  h+=max*ease(Math.min(1,u*2.7))*ease(v);
 }
 return h;
}
function room(x,z){return rooms.find(a=>x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1);}
function rock(x,z,r=.0){return boulders.find(([a,b,w,d])=>((x-a)/(w+r))**2+((z-b)/(d+r))**2<1);}
function barrier(x,z,r,cleared){
 return cleared<3&&Math.abs(z-gates[0].z)<.26+r&&Math.abs(x)<23.5+r;
}
function pass(x,z,r=.37,cleared=3,crashEscape=false){
 if(!room(x,z)||rock(x,z,r)||barrier(x,z,r,cleared))return false;
 if(!crashEscape&&cleared>=1&&cleared<3&&crash.some(a=>Math.hypot(x-a.x,z-a.z)<a.r*.76+r))return false;
 if(cleared<3&&Math.hypot(x-boss.x,z-boss.z)<3.7+r)return false;
 return [[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dz])=>!!room(x+dx,z+dz));
}
function walk(x,z,nx,nz,r=.37,cleared=3){
 const a=terrain(x,z),overlap=(u,v)=>crash.reduce((n,q)=>Math.max(n,q.r*.76+r-Math.hypot(u-q.x,v-q.z)),0),d=overlap(x,z),
  can=(u,v)=>pass(u,v,r,cleared,d>0&&overlap(u,v)<d-.0001)&&Math.abs(terrain(u,v)-a)<Math.max(.43,Math.hypot(u-x,v-z)*1.12);
 if(can(nx,nz))return [nx,nz];
 if(can(nx,z))return [nx,z];
 if(can(x,nz))return [x,nz];return [x,z];
}
function trace(o,v,limit,cleared=3){
 const n=Math.max(1,Math.ceil(limit/.21));
 for(let i=1;i<=n;i++){
  const t=limit*i/n,x=o.x+v.x*t,y=o.y+v.y*t,z=o.z+v.z*t;
  const a=rock(x,z);
  if(!room(x,z)||barrier(x,z,0,cleared)||y<terrain(x,z)+.034||a&&y<terrain(a[0],a[1])+a[4]||
  cleared>=1&&cleared<3&&crash.some(p=>Math.hypot(p.x-x,p.z-z)<p.r*.75&&y<1.38+terrain(p.x,p.z)))return Math.max(0,t-limit/n);
 }
 return limit;
}
function clearShot(o,p,cleared=3){
 const x=p.x-o.x,y=p.y-o.y,z=p.z-o.z,L=Math.hypot(x,y,z);
 return L<.45||trace(o,{x:x/L,y:y/L,z:z/L},L,cleared)>=L-.38;
}
const api={bounds,rooms,gates,peaks,boulders,supplies,starts,nodes,stage,checkpoints,relay,exit,sample,boss,crash,terrain,room,pass,walk,trace,clearShot};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenEvacuationRoute=api;
})(typeof globalThis==='undefined'?window:globalThis);
