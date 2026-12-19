/* Navigable other-world landscape. World units are shared by rendering and game state. */
(function(host){
'use strict';
const bounds={x0:-56,x1:61,z0:-117,z1:20},spawn=[-.5,10.3];
const stops={
  gate:{x:-.5,z:12.60,label:'Кольцо перехода'},
  glow:{x:-19.1,z:-23.1,label:'Светящийся микроорганизм',step:'spectrum',id:'Б-04'},
  glowControl:{x:-29.1,z:-31.2,label:'Контрольный образец',step:'spectrum',id:'Б-04'},
  root:{x:16.5,z:-46.8,label:'Растение в укрытии',step:'adaptation',id:'Б-09'},
  crown:{x:28.51,z:-55.8,label:'Растение на открытом гребне',step:'adaptation',id:'Б-09'},
  producer:{x:2.20,z:-74.19,label:'Растительный покров',step:'chain',id:'Б-11'},
  grazer:{x:-10.64,z:-82.5,label:'Травоядный раковинник',step:'chain',id:'Б-11'},
  predator:{x:16.89,z:-88.5,label:'Парящий охотник',step:'chain',id:'Б-11'},
  beacon:{x:5.82,z:-106.48,label:'Экспедиционный маячок'}
};
const boulders=[
 [-23,-14,3.8,1.52,6],[-39,-22,5.3,1.22,8],[-44,-38,3.68,1.51,7],[-12,-34,3.44,1.33,6],
 [14,-24,5.5,1.08,9],[26,-26,4.2,1.52,6],[39,-27,4.7,1.30,11],[42,-50,5.4,1.33,9],
 [15,-60,3.7,1.36,5],[-40,-72,5.6,1.39,8],[-28,-57,5,1.3,6],[37,-71,7.1,1.32,15],
 [-26,-88,5.5,1.17,9],[33,-100,4.8,1.37,10],[-11,-108,4.2,1.17,9]
];
const stones=Array.from({length:18},(_,i)=>{const a=i*2.399963;return {x:Math.sin(a)*(41+(i%5)*7.2),z:Math.cos(a)*(35+(i%6)*5.5)-53,y:15+(i*19%45),size:2.8+(i*17%11)*1.01,tilt:i*.42};});
const route=[[-.5,10.3],[-1,-5],[-12,-16],[-24,-27],[-14,-38],[5,-38],[20,-48],[27,-56],[12,-65],[4,-72],[-9,-81],[2,-89],[17,-90],[3,-99],[5.82,-106.48]];
const lightPool={x:-26,z:-25.5,rx:14,rz:13},plateau={x:22,z:-52.5,rx:18,rz:22};
const sq=(a,b)=>a*a+b*b,fall=(x,z,c)=>Math.exp(-sq((x-c.x)/c.rx,(z-c.z)/c.rz));
const pDist=([x,z],[ax,az],[bx,bz])=>{const a=x-ax,b=z-az,u=bx-ax,v=bz-az,t=Math.max(0,Math.min(1,(a*u+b*v)/(u*u+v*v)));return Math.hypot(a-u*t,b-v*t);};
function trail(x,z){let d=1e9;for(let i=1;i<route.length;i++)d=Math.min(d,pDist([x,z],route[i-1],route[i]));return d;}
function height(x,z){
 const wave=Math.sin(x*.107+z*.098)*.58+Math.cos(z*.117-x*.059)*.73,
  ridge=5.1*fall(x,z,plateau)-2.95*fall(x,z,lightPool)+1.62*fall(x,z,{x:-24,z:-90,rx:14,rz:21});
 const detail=.5*(Math.sin(z*.27)*Math.cos(x*.22)+Math.sin(z*.157+x*.39)*.63);
 const side=Math.pow(Math.max(Math.abs(x)/61,(z<0?-z/117:z/23)),8);
 return wave+ridge+detail*(.45+.55*Math.min(1,trail(x,z)/8))+2.6*side;
}
function biome(x,z){return Math.min(1,fall(x,z,lightPool)*1.15)*-1+Math.min(1,fall(x,z,plateau)*1.14);}
function pass(x,z,r=.48){
 if(x-r<bounds.x0||x+r>bounds.x1||z-r<bounds.z0||z+r>bounds.z1)return false;
 return !boulders.some(([u,v,a,aspect])=>sq((x-u)/(a+r),(z-v)/(a*aspect+r))<.84);
}
function walk(x,z,nx,nz,r=.48){
 const a=height(x,z),can=(u,v)=>pass(u,v,r)&&Math.abs(height(u,v)-a)<Math.max(.53,Math.hypot(u-x,v-z)*1.08);
 if(can(nx,nz))return [nx,nz];
 if(can(nx,z))return [nx,z];
 if(can(x,nz))return [x,nz];
 return [x,z];
}
const api={bounds,spawn,stops,boulders,stones,route,trail,height,biome,pass,walk};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenOtherWorldRoute=api;
})(typeof globalThis==='undefined'?window:globalThis);
