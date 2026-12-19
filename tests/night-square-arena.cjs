'use strict';
const assert=require('node:assert/strict');
const R=require('../dist/night-square-route.js'),N=require('../dist/night-city-nav.js'),A=require('../dist/night-city-hostile.js'),C=require('../dist/night-square-arena.js');
const events=[],saves=[],g=C.mount(R,N,A,{},{event:e=>events.push(e),checkpoint:q=>saves.push(q),difficulty:.62});
const xyz=([x,z])=>({x,y:R.terrain(x,z)+1.62,z});
for(let i=0;i<270;i++)g.tick(1/60,xyz(R.spawn));
assert.equal(g.snapshot().phase,'watch');
assert.ok(events.some(e=>e.type==='allyPulse'));
assert.ok(events.some(e=>e.type==='repair'));
assert.ok(events.some(e=>e.type==='repair'&&e.hp>=14));
assert.equal(g.fire(xyz(R.spawn),{x:0,y:0,z:-1},true),false);
const p=xyz(R.checkpoints.wave0);
g.tick(.06,p);assert.equal(g.snapshot().wave,0);
assert.ok(saves.some(s=>s.wave===0));
assert.ok(g.fire(p,{x:0,y:0,z:-1},true));
assert.ok(events.some(e=>e.type==='pulse'));
for(let i=0;i<65*60&&g.snapshot().phase!=='clear';i++){
  const foes=g.units().enemies.filter(e=>e.hp);
  const a=foes.find(n=>g.lineHit(p,{x:n.x,y:n.y+.95,z:n.z}));
  if(a)g.fire(p,{x:a.x-p.x,y:a.y+.95-p.y,z:a.z-p.z},true);
  g.tick(1/60,p);
  if(g.isDown()){
   g.reset();
   // This scenario is aimed from the southern barricade; if a creature flanks it, switch sides.
   p.x=p.x<0?6.6:-6.6;p.y=R.terrain(p.x,p.z)+1.62;
  }
}
assert.equal(g.snapshot().phase,'clear',JSON.stringify(g.units().enemies));
assert.ok(events.some(e=>e.type==='atlas')&&events.some(e=>e.type==='allyPulse'&&e.id==='atlas'));
assert.ok(events.some(e=>e.type==='defeat'&&e.kind==='titan'));
assert.equal(g.pressure(),0);
const previous=g.units().allies.find(u=>u.id==='sentryWest');
for(let i=0;i<260;i++)g.tick(1/60,xyz(R.commander));
const patrol=g.units().allies.find(u=>u.id==='sentryWest');
assert.equal(patrol.mode,'patrol');assert.ok(Math.hypot(patrol.x-previous.x,patrol.z-previous.z)>.64);
assert.equal(g.use('commander',xyz(R.spawn)),false);
assert.ok(g.use('commander',xyz(R.commander)));
assert.equal(g.snapshot().phase,'hospital');
const restored=C.mount(R,N,A,saves.at(-1),{});
assert.equal(restored.snapshot().phase,'hospital');assert.equal(restored.units().enemies.length,0);
assert.ok(restored.walk(1,-54.5,1,-55.15,.31));
assert.equal(g.lineHit({x:0,y:1,z:-23.3},{x:0,y:1,z:-29}),false);
console.log('PASS central-square arena: autonomous defence and repair, formation and three waves, Atlas participation, commander, no combat replay.');
