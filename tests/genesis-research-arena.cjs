'use strict';
const assert=require('node:assert/strict');
const S=require('../dist/genesis-research-state.js'),R=require('../dist/genesis-route.js'),F=require('../dist/genesis-research-arena.js');
const N=require('../dist/night-city-nav.js'),A=require('../dist/night-city-hostile.js'),C=require('../dist/night-square-arena.js');
for(let j=0;j<3;j++){
 const L=F.route(R,j);
 for(const a of L.enemyWaves[j].concat(L.crews,L.support))assert.ok(L.pass(a.x,a.z,a.kind==='titan'?.81:.47),a.id);
 const g=S.mount(R,{done:S.labs.slice(0,j+1),cleared:j,engage:j}),e=[],b=F.mount(R,N,A,C,g,{event:q=>e.push(q),difficulty:.68,kit:{capacitor:true}});
 assert.ok(b.start());assert.equal(b.state().battery,120);
 const xyz=([x,z])=>({x,y:1.64,z});
 let p=xyz(S.checkpoint[j]),turn=0;
 while(g.snapshot().engage>=0&&turn<5950){
  const u=b.units().enemies.filter(x=>x.hp>0);
  if(turn%126===0&&u.length){
   const f=u[0];
   for(const [x,z] of [[f.x,f.z+2.7],[f.x+2.6,f.z],[f.x-2.8,f.z],[f.x,f.z-3.1]])if(R.pass(x,z,.37,true,true)){p=xyz([x,z]);break;}
  }
  const f=u.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  if(f)b.fire(p,{x:f.x-p.x,y:f.y+1.00-p.y,z:f.z-p.z},true);
  b.tick(1/60,p);turn++;
  if(b.down())p=xyz(b.reset());
 }
 assert.equal(g.snapshot().cleared,j+1,JSON.stringify(b.units().enemies));
 assert.ok(e.some(s=>s.type==='defeat'));assert.equal(b.pressure(),0);
 if(j===2){assert.ok(e.some(k=>k.type==='defeat'&&k.id==='infected'));assert.ok(b.units().allies.some(x=>x.id==='atlas'));}
}
console.log('PASS Genesis combat: physical three packs, capacitors, Atlas, actual final robot defeat, and resume between labs.');
