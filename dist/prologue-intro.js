/* Calm medical wake-up, separate from the archived emergency capsule sequence. */
(function(host){
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const opening=8.70,end=15.12;
const lines=[
 [.86,'medicalBrain'],[3.26,'medicalHeart'],[5.85,'medicalAwake'],
 [10.40,'medicalWelcome']
];
const soundEvents=[[.08,'heart'],[.76,'heart'],[.27,'breathing'],[1.45,'heart'],[2.17,'monitor'],
 [2.91,'heart'],[3.66,'monitor'],[4.16,'breathing'],[5.12,'monitor'],[7.06,'monitor'],[8.72,'release'],
 [9.44,'vent'],[10.8,'settle'],[13.96,'breathing']];
function sequence(){
 let t=0;
 return {
  calm:true,
  get elapsed(){return t;},
  get stage(){return t>=end?'done':t>=opening?'exit':'waking';},
  get age(){return t>=opening?t-opening:t;},
  get damageAge(){return -1;},
  act(){return null;},
  tick(dt){const old=this.stage;t+=Math.max(0,Math.min(.26,Number(dt)||0));return old===this.stage?null:this.stage;},
  blink(){
   const second=smooth((t-1.42)/.10)*(1-smooth((t-1.52)/.25));
   return t>=opening?0:Math.max(1-smooth((t-.36)/1.20),second*.58);
  },
  events(from){return [...lines.map(([at,id])=>({at,id,voice:true})),...soundEvents.map(([at,id])=>({at,id,voice:false}))].filter(e=>e.at>from&&e.at<=t).sort((a,b)=>a.at-b.at);}
 };
}
host.EdenIntro={sequence,opening,end};
if(typeof module==='object'&&module.exports)module.exports=host.EdenIntro;
})(typeof window==='undefined'?globalThis:window);
