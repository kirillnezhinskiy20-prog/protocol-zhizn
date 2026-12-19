/* Short fictional encounters across already modeled chambers; reserve escort dialogue on the third group. */
(function(host){
'use strict';
const waves=[
 [{id:'gHuskA',kind:'mutant',x:-10.30,z:-48.14,hp:52},{id:'gHuntA',kind:'hunter',x:2.99,z:-55.83,hp:66}],
 [{id:'gHuskB',kind:'mutant',x:10.34,z:-47.62,hp:61},{id:'gHuskC',kind:'mutant',x:-1.64,z:-55.69,hp:52},{id:'gHuntB',kind:'hunter',x:1.04,z:-51.64,hp:71}],
 [{id:'infected',kind:'titan',x:2.64,z:-43.26,hp:203},{id:'gHuskD',kind:'mutant',x:-3.67,z:-42.39,hp:56}]
];
const atlasEntry=[2.6,-53.60];
const crews=[
 {id:'escortDrone',kind:'sentry',x:-2.77,z:-44.34,hp:58,station:[-2.77,-44.34],patrol:[[-3.72,-43.05],[-4.8,-39.09]]}
];
const support=[{id:'genAid',x:2.3,z:-44.08,amount:42},{id:'genAidSouth',x:-3.38,z:-55.92,amount:47}];
function route(R,group){
 const Q=host.EdenGenesisResearch;
 const y=Q.checkpoint[group]??Q.checkpoint[0];
 return {...R,entry:y,support,cover:R.items,walls:R.walls,
  gates:[],crewDoors:R.doors,crews,commander:Q.marks.core,enemyWaves:waves,atlasEntry,preview:[],subway:Q.marks.core,
  checkpoints:{watch:y,wave0:y,wave1:y,wave2:y,clear:y},
  pass:(x,z,r)=>R.pass(x,z,r,true,true),walk:(ax,az,x,z,r)=>R.walk(ax,az,x,z,r,true,true)};
}
function mount(R,N,A,C,progress,{difficulty=1,playerScale=1,kit={},event=()=>{}}={}){
 let sim=null,g=-1;
 function start(){
  const q=progress.snapshot();g=q.engage;if(g<0)return false;
  sim=C.mount(route(R,g),N,A,{phase:'fight',wave:g,hp:100,battery:kit.capacitor?120:100},{
   difficulty,playerScale,capacity:kit.capacitor?120:100,singleWave:true,event,
   checkpoint:s=>{if(s.phase==='clear')progress.won(g);}
  });return true;
 }
 function tick(dt,p){if(!sim||progress.snapshot().engage<0)return;sim.tick(dt,p);}
 return {start,tick,fire:(a,b,c)=>sim?.fire(a,b,c)??false,use:(id,p)=>sim?.use(id,p)??false,
  reset(){const p=progress.revive();start();return p;},
  pressure:()=>progress.snapshot().engage<0?0:sim?.pressure()??0,
  state:()=>sim?.snapshot(),units:()=>sim?.units()??{allies:[],enemies:[]},down:()=>sim?.isDown()??false};
}
const api={mount,route,waves,crews,support};
host.EdenGenesisResearchArena=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
