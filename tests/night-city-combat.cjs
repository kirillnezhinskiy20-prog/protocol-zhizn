'use strict';
const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js'),R=require('../dist/night-city-route.js');
global.window=globalThis;
for(const name of ['encounter','nav','hostile','fauna','combat'])require('../dist/night-city-'+name+'.js');
const Combat=global.EdenNightCityCombat,E=global.EdenNightCityEncounter;
function start(initial={}){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(),saves=[],sounds=[],messages=[];
 const g=Combat.mount(T,R,scene,eye,null,{initial,checkpoint:q=>saves.push(q),sound:(s)=>sounds.push(s),notify:s=>messages.push(s),reduced:true});
 let clock=0;
 function set([x,z]){eye.position.set(x,R.terrain(x,z)+1.67,z);}
 function frame(fire=false,aim=false){
  const q=g.hud().foe;
  if(aim&&q)eye.lookAt(q.x,q.y+(q.kind==='hunter'?1.1:1.55),q.z);
  g.draw(1/60,{x:0,z:0,aim,fire},clock+=1/60);
 }
 function shootUntil(phase,bound=840){
  for(let i=0;i<bound&&g.hud().phase!==phase;i++)frame(true,true);
  assert.equal(g.hud().phase,phase);assert.ok(g.hud().alive);
 }
 function useAt(p,id){set(p);const n=g.near(eye.position);assert.equal(n?.id,id);assert.ok(g.use(n,eye.position));}
 return {g,saves,sounds,messages,set,frame,shootUntil,useAt};
}
const a=start();assert.ok(!a.g.access().open);
a.set(E.points.start);a.frame();assert.equal(a.g.hud().phase,'hunt');assert.ok(a.g.hud().foe);assert.ok(a.g.pressure()>0);
a.shootUntil('resupply');assert.equal(a.g.pressure(),0);assert.ok(a.sounds.includes('fire')&&a.sounds.includes('impact'));
a.useAt(E.points.container,'container');assert.ok(a.g.access().open);assert.equal(a.g.hud().weapon,'РЕЗОНАТОР');
assert.ok(a.g.toggle());assert.equal(a.g.hud().weapon,'ИЗЛУЧАТЕЛЬ');
assert.ok(a.g.toggle());assert.equal(a.g.hud().weapon,'РЕЗОНАТОР');
assert.equal(a.g.walk(17.6,-86.97,17.6,-87.5),true);
assert.equal(a.g.walk(12.2,-100.8,11.8,-100.8),false);
a.useAt(E.points.archive,'archive');
assert.equal(a.g.walk(12.2,-100.8,11.8,-100.8),true);
a.useAt(E.points.mineral,'mineral');
const b=start(a.saves.at(-1));assert.ok(b.g.access().security&&b.g.access().mineral);
b.set(E.points.titan);b.frame();assert.equal(b.g.hud().phase,'titan');assert.ok(b.g.hud().foe);
b.shootUntil('clear');
b.useAt(E.points.shell,'shell');assert.equal(b.g.pressure(),0);
assert.deepEqual(b.saves.at(-1),{phase:'clear',items:['container','archive','mineral','shell']});
assert.ok(b.sounds.includes('pulse')&&b.sounds.includes('collapse'));
console.log('PASS city combat: two swept-pulse fights, empty-to-filled container, both physical gates, journal unlocks, and quiet save/reload.');
