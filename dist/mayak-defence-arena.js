/* Adapt the existing in-game coalition logic to the physical Mayak rooms. */
(function(host){
'use strict';
const waveLayout=[
 [{id:'b1',kind:'mutant',x:-1.9,z:-16.1,hp:58},{id:'b2',kind:'mutant',x:1.6,z:-21.97,hp:57},{id:'b3',kind:'hunter',x:9.33,z:-20.09,hp:68}],
 [{id:'b4',kind:'mutant',x:3.98,z:-33.96,hp:59},{id:'b5',kind:'mutant',x:-13.55,z:-32.20,hp:64},{id:'b6',kind:'hunter',x:9.4,z:-32.16,hp:70}],
 [{id:'b7',kind:'hunter',x:-17.44,z:-45.54,hp:75},{id:'b8',kind:'mutant',x:-8.32,z:-49.65,hp:68},{id:'b9',kind:'titan',x:12.44,z:-44.29,hp:213}]
];
const crews=[
 {id:'mSentry',kind:'sentry',x:-2.11,z:-18.54,hp:78,station:[-2.37,-18.54],patrol:[[-3.61,-26.44],[-1.10,-36.94]]},
 {id:'mGuard',kind:'leader',x:-9.46,z:-38.16,hp:74,station:[-11.07,-43.1],patrol:[[-11.12,-45.51]]},
 {id:'mService',kind:'service',x:-8.24,z:-33.43,hp:62,station:[-7.64,-34.58],patrol:[[-9.65,-35.28],[-9.09,-40.87]]},
 {id:'mWest',kind:'sentry',x:-10.55,z:-46.09,hp:68,station:[-10.55,-46.09],patrol:[[-15.46,-44.12],[-12.77,-46.05]]}
];
const support=[
 {id:'westAid',x:-9.44,z:-35.61,amount:42},
 {id:'archiveAid',x:-7.9,z:-44.48,amount:50},
 {id:'labAid',x:-10.76,z:-13.91,amount:39}
];
const archive=[-10.87,-46.25],commander=[3.84,-45.64],entry=[-4.1,-13.6],atlasEntry=[3.13,-30.83];
function layout(R){
 const fixtures=R.items.map(x=>({...x}));return {...R,crewDoors:R.doors,cover:fixtures,gates:[],crews,commander,support,enemyWaves:waveLayout,
  entry,atlasEntry,subway:archive,preview:[],checkpoints:{watch:entry,...Object.fromEntries(host.EdenMayakDefenceState?.routes?Object.entries(host.EdenMayakDefenceState.routes).map(([k,v])=>[k.replace('fight','wave'),v]):[]),clear:commander},
  pass:(x,z,r)=>R.pass(x,z,r),walk:(ax,az,x,z,r)=>R.walk(ax,az,x,z,r)};
}
function mount(R,N,A,Arena,story,{event=()=>{},difficulty=1,playerScale=1,kit={}}={}){
 let sim=null;
 function start(fresh=false){
  const q=story.snapshot();
  if(q.phase!=='fight')return false;
  const r=q.reserve??{};
  sim=Arena.mount(layout(R),N,A,{phase:'fight',wave:q.wave,hp:fresh?100:r.hp??100,battery:fresh?(kit.capacitor?120:100):r.battery??(kit.capacitor?120:100),used:r.used??[]},{
   difficulty,playerScale,capacity:kit.capacitor?120:100,checkpoint:n=>{if(n.phase==='clear')story.advance(3,n);else if(n.wave>story.snapshot().wave)story.advance(n.wave,n);else story.supplies(n);},
   event
  });return true;
 }
 function tick(dt,p){if(!sim||story.snapshot().phase!=='fight')return;sim.tick(dt,p);story.tick(dt,sim.units().enemies);}
 function reset(){
  const place=story.reset();start(true);return place;
 }
 function fire(from,dir,resonator){return sim?.fire(from,dir,resonator)??false;}
 function integrity(){return story.integrity();}
 function state(){return sim?.snapshot();}
 function isDown(){return sim?.isDown()||integrity()<=0;}
 function units(){return sim?.units()??{allies:[],enemies:[]};}
 const use=(id,p)=>sim?.use(id,p)??false;
 return {tick,reset,fire,supportDamage:id=>sim?.supportDamage(id)??false,canSupport:(a,b)=>sim?.lineHit(a,b)??false,integrity,state,isDown,units,use,start,pressure:()=>sim?.pressure()??0};
}
const api={layout,mount,waveLayout,crews,support};
host.EdenMayakDefenceArena=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
