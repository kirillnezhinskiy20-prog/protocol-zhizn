/* Central plaza: separate map, known bot routes and visible machine service positions. */
(function(host){
'use strict';
const bounds={x0:-36,x1:36,z0:-65,z1:13};
const spawn=[0,10.2],entry=[0,-6.8],egress=[3.03,-60.23],subway=[0,-48.9],commander=[-3.68,-39.4],atlasEntry=[23.43,-7.21];
const stairs=[
 {id:'vantageWest',x0:-24.1,x1:-18.5,z0:-35.6,z1:-10.1,l0:-16.1,l1:-29.6,high:2.26},
 {id:'vantageEast',x0:17.2,x1:23.0,z0:-39.2,z1:-14.2,l0:-20.1,l1:-33.4,high:2.27}
];
const tunnel={x0:-6.2,x1:6.2,z0:-64.6,z1:-47.6,l0:-47.61,l1:-54.52,deep:2.9};
const walls=[
 {id:'westBlockA',kind:'tower',x:-34,z:1.75,w:8.6,d:17.3,h:16.5},
 {id:'eastBlockA',kind:'tower',x:33,z:3.75,w:9.55,d:17.8,h:19.2},
 {id:'westBlockB',kind:'tower',x:-33.5,z:-22.3,w:11.05,d:19.1,h:23.7},
 {id:'eastBlockB',kind:'tower',x:33.7,z:-25.5,w:9.35,d:17.9,h:21.28},
 {id:'westDepot',kind:'service',x:-29.36,z:-48.99,w:13.21,d:16.25,h:11.1},
 {id:'eastDepot',kind:'service',x:28.24,z:-49.73,w:13.32,d:13.54,h:10.73},
 {id:'northLeft',kind:'wall',x:-20.94,z:-63.7,w:29.12,d:2.24,h:7.7},
 {id:'northRight',kind:'wall',x:20.94,z:-63.7,w:29.12,d:2.24,h:7.7},
 {id:'tubeLeft',kind:'wall',x:-6.36,z:-55.86,w:.31,d:16.58,h:3.2},
 {id:'tubeRight',kind:'wall',x:6.36,z:-55.86,w:.31,d:16.58,h:3.2}
];
const cover=[
 {id:'mast',kind:'beacon',x:0,z:-25.74,w:4.83,d:4.09,h:5.1},
 {id:'westCrate',kind:'shield',x:-7.9,z:-16.91,w:4.2,d:1.4,h:1.24},
 {id:'westSupply',kind:'supply',x:-14.21,z:-31.89,w:2.47,d:2.64,h:1.22},
 {id:'eastTug',kind:'vehicle',x:8.53,z:-16.83,w:2.4,d:5.0,h:1.83},
 {id:'eastFour',kind:'shield',x:12.97,z:-30.86,w:4.22,d:1.4,h:1.23},
 {id:'repair',kind:'repair',x:-11.83,z:-42.39,w:4.11,d:2.4,h:2.43},
 {id:'westPole',kind:'hologram',x:-14.2,z:-10.41,w:1.04,d:1.17,h:3.62},
 {id:'eastPole',kind:'hologram',x:11.28,z:-11.17,w:1.36,d:1.0,h:3.83},
 {id:'tunnelSign',kind:'casing',x:0,z:-58.94,w:2.05,d:1.02,h:1.24}
];
const gates=[{id:'subway',x:0,z:-54.95,w:12.38,d:.37,h:4.2}];
const checkpoints={watch:spawn,wave0:[0,-6.68],wave1:[0,-6.68],wave2:[0,-7.02],clear:[-6.02,-43.05],hospital:[0,-49.39]};
const crews=[
 {id:'sentryWest',kind:'sentry',x:-8.15,z:-22.56,hp:58,station:[-9.17,-23.14],patrol:[[-13.55,-36.11],[-8.23,-36.3],[-8.23,-20.71]]},
 {id:'sentryEast',kind:'sentry',x:8.53,z:-24.88,hp:42,station:[10.87,-24.12],patrol:[[10.5,-21.3],[15.65,-27.1],[12.72,-37.4]]},
 {id:'service',kind:'service',x:-9.29,z:-13.34,hp:70,station:[-7.99,-34.7],patrol:[[-8.74,-32.72],[-9.5,-39.97],[-13.45,-39.68]]},
 {id:'leader',kind:'leader',x:-3.88,z:-40.53,hp:80,station:[-3.7,-40.57],patrol:[commander]}
];
const support=[
 {id:'med1',x:-13.71,z:-21.04,amount:45},
 {id:'med2',x:20.23,z:-28.0,amount:42},
 {id:'med3',x:-9.28,z:-38.82,amount:56}
];
const enemyWaves=[
 [{id:'m1',kind:'mutant',x:-16.0,z:-32.10,hp:59},{id:'m2',kind:'mutant',x:9.59,z:-38.03,hp:59},{id:'m3',kind:'mutant',x:1.16,z:-39.95,hp:54}],
 [{id:'m4',kind:'mutant',x:-17.87,z:-41.37,hp:58},{id:'h1',kind:'hunter',x:16.56,z:-40.90,hp:73},{id:'h2',kind:'hunter',x:-2.89,z:-43.45,hp:69}],
 [{id:'m5',kind:'mutant',x:16.49,z:-33.91,hp:59},{id:'h3',kind:'hunter',x:-16.34,z:-38.08,hp:76},{id:'t1',kind:'titan',x:2.93,z:-44.47,hp:217}]
];
const preview=[{id:'p1',kind:'mutant',x:-10.84,z:-28.05,hp:43},{id:'p2',kind:'mutant',x:11.13,z:-27.01,hp:49}];
const brect=(x,z,r,p)=>Math.abs(p.x-x)<p.w*.5+r&&Math.abs(p.z-z)<p.d*.5+r;
function terrain(x,z){
 if(x>=tunnel.x0&&x<=tunnel.x1&&z<tunnel.z1&&z>=tunnel.z0){
  return -tunnel.deep*Math.max(0,Math.min(1,(tunnel.l0-z)/(tunnel.l0-tunnel.l1)));
 }
 const s=stairs.find(q=>q.x0<=x&&x<=q.x1&&q.z0<=z&&z<=q.z1);
 return s?s.high*Math.min(1,(s.z1-z)/(s.z1-s.l0),(z-s.z0)/(s.l1-s.z0)):0;
}
function pass(x,z,r=.32,unlocked=false){
 return Number.isFinite(x)&&Number.isFinite(z)&&x>=bounds.x0+r&&x<=bounds.x1-r&&z>=bounds.z0+r&&z<=bounds.z1-r&&
 !walls.some(k=>brect(x,z,r,k))&&!cover.some(k=>brect(x,z,r,k))&&(unlocked||!gates.some(k=>brect(x,z,r,k)));
}
function walk(ax,az,x,z,r=.32,unlocked=false){return pass(x,z,r,unlocked)&&Math.abs(terrain(ax,az)-terrain(x,z))<.24;}
const api={bounds,spawn,entry,egress,subway,commander,atlasEntry,stairs,tunnel,walls,cover,gates,crews,support,enemyWaves,preview,checkpoints,terrain,pass,walk};
host.EdenNightSquareRoute=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
