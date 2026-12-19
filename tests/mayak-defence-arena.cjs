'use strict';
const assert=require('node:assert/strict');
const S=require('../dist/mayak-defence-state.js'),F=require('../dist/mayak-defence-arena.js'),R=require('../dist/mayak-base-route.js');
const N=require('../dist/night-city-nav.js'),A=require('../dist/night-city-hostile.js'),C=require('../dist/night-square-arena.js');
const g=S.mount({phase:'fight',wave:0}),notes=[],b=F.mount(R,N,A,C,g,{event:q=>notes.push(q),difficulty:.63});
const r=F.layout(R);
for(const q of [...r.crews,...r.enemyWaves.flat(),...r.support])assert.ok(R.pass(q.x,q.z,q.kind==='titan'?.81:.47),q.id);
assert.ok(R.pass(...r.atlasEntry,.5));
const point=(x,z)=>({x,y:1.66,z});
assert.ok(b.start());
for(let j=0;j<3;j++){
 let p=point(...S.routes['fight'+j]),time=0,last=null;
 while(g.snapshot().phase==='fight'&&g.snapshot().wave===j&&time<6900){
  const foes=b.units().enemies.filter(e=>e.hp>0);
  if(time%91===0){
   const f=foes[0];
   if(f){for(const dh of [[0,2.4],[2.5,0],[-2.5,.4],[0,-3.3]]){
    const x=f.x+dh[0],z=f.z+dh[1];if(R.pass(x,z,.35)){p=point(x,z);break;}
   }}
  }
  const f=foes.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  if(f)b.fire(p,{x:f.x-p.x,y:f.y+1.0-p.y,z:f.z-p.z},true);
  b.tick(1/60,p);time++;
  if(b.isDown())p=point(...b.reset());
 }
 assert.ok(g.snapshot().phase==='power'||g.snapshot().wave>j,JSON.stringify(b.units().enemies));
}
assert.equal(g.snapshot().phase,'power');assert.ok(notes.some(s=>s.type==='allyPulse'));assert.ok(notes.some(s=>s.type==='atlas'));
console.log('PASS Mayak defence arena: three physical groups, cover, actual standing allies, and power recovery gate.');
