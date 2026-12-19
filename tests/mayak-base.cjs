'use strict';
const assert=require('node:assert/strict');
const S=require('../dist/mayak-base-state.js'),R=require('../dist/mayak-base-route.js');
for(const [id,loc] of Object.entries(R.targets))assert.ok(R.pass(...loc.slice(0,2)),id);
for(const a of R.robots) for(let i=0;i<a.route.length;i++){
 const p=a.route[i],q=a.route[(i+1)%a.route.length];for(let j=0;j<=30;j++)assert.ok(R.pass(p[0]+(q[0]-p[0])*j/30,p[1]+(q[1]-p[1])*j/30,.38),a.id);
}
const cell=.36,n=141,ind=(x,z)=>Math.round((x+25)/cell)+Math.round((z+56.3)/cell)*n;
const queued=[ind(...R.spawn)],seen=new Set();
for(let i=0;i<queued.length;i++){
 const a=queued[i];if(seen.has(a))continue;seen.add(a);
 for(const b of [a-1,a+1,a-n,a+n]){
  if(seen.has(b))continue;
  const x=b%n*cell-25,z=Math.floor(b/n)*cell-56.3;
  if(R.pass(x,z,.32))queued.push(b);
 }
}
for(const [id,p] of Object.entries(R.targets))assert.ok(seen.has(ind(...p.slice(0,2))),id+' reachable');
const p=R.targets,at=id=>p[id].slice(0,2),saves=[],g=S.mount(R,undefined,{starting:4,checkpoint:q=>saves.push(q),artifacts:['С-04','Б-08','Б-08']});
assert.equal(g.snapshot().credits,14);assert.deepEqual(g.samples(),['Б-08','С-04']);
assert.ok(g.enter());assert.ok(!g.enter());assert.ok(g.visit('hangar',R.spawn));
assert.equal(g.approve('aid',at('shop')),false);assert.equal(g.obtain('aid',[0,0]),false);
assert.ok(g.obtain('aid',at('shop')));assert.ok(g.approve('aid',at('shop')));assert.equal(g.snapshot().credits,9);
assert.ok(!g.color('ceramic',at('color')));assert.ok(g.obtain('tint',at('shop')));assert.ok(g.approve('tint',at('shop')));assert.ok(g.color('ceramic',at('color')));
assert.ok(!g.obtain('aid',at('shop')));
assert.equal(g.test('chem','zero',at('chem')).matched,false);
for(const [id,job] of Object.entries(S.science))for(const step of job.steps)assert.ok(g.test(id,step.id,at(id)).matched);
assert.equal(g.snapshot().credits,9);assert.ok(!g.test('chem','standard',at('chem')).matched);
assert.ok(g.obtain('capacitor',at('kit')));assert.ok(g.approve('capacitor',at('kit')));assert.equal(g.snapshot().credits,1);
assert.ok(g.defenceReward());assert.ok(!g.defenceReward());assert.equal(g.snapshot().credits,9);
assert.ok(g.command(at('command')));assert.deepEqual(S.mount(R,saves.at(-1),{starting:99999}).snapshot(),g.snapshot());
const robots=S.schedule(R),verbs=new Map(),initial=robots.roster();let transportLoad=false,transportEmpty=false;
for(let i=0;i<4200;i++)for(const r of robots.update(1/60)){
 const status=verbs.get(r.id)||new Set();if(r.speed>.1)status.add('move');if(r.working)status.add('work');verbs.set(r.id,status);
 if(r.role==='transport'&&r.carried)transportLoad=true;if(r.role==='transport'&&transportLoad&&!r.carried)transportEmpty=true;
}
for(const r of initial)assert.equal(verbs.get(r.id).size,2,r.id);
assert.ok(transportLoad&&transportEmpty);
console.log('PASS Mayak foundation: rooms, task order, signed-off purchases, no repeated credits, saved color and all five robot paths.');
