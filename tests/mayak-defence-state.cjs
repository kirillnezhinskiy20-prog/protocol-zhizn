'use strict';
const assert=require('node:assert/strict');
const S=require('../dist/mayak-defence-state.js'),R=require('../dist/mayak-base-route.js');
for(const [id,p] of Object.entries({...S.nodes,...S.routes}))assert.ok(R.pass(...p),id);
const events=[],saves=[],g=S.mount(null,{event:q=>events.push(q.type),checkpoint:q=>saves.push(q)});
const p=S.nodes;
assert.equal(g.open(p.lab,false),null);assert.equal(g.open(p.med,true),null);
const s=g.open(p.lab,true);assert.equal(s.insert(),false);
for(const [id,q] of Object.entries(S.controls)){
 assert.ok(s.select(id));assert.equal(s.classify(q.expected),false);
 assert.equal(s.indicator().indicator,q.indicator);
 if(id!=='acid')assert.equal(s.classify('acid').ok,false);
 assert.equal(s.classify(q.expected).ok,true);
}
assert.ok(s.insert());assert.equal(s.conclude(),false);
assert.equal(s.measure().signal,31);assert.ok(s.condition('high'));assert.equal(s.measure().signal,67);
assert.ok(s.conclude());assert.ok(g.commit(p.lab));assert.equal(g.commit(p.lab),false);
for(let i=0;i<35;i++)g.tick(.085);assert.equal(g.snapshot().phase,'fight');
assert.ok(g.advance(1));assert.ok(g.advance(2));assert.ok(!g.advance(2));
for(let i=0;i<140;i++)g.tick(.085,[{x:p.archive[0],z:p.archive[1],hp:100},{x:p.archive[0],z:p.archive[1],hp:100}]);
assert.ok(events.includes('archiveLost'));assert.deepEqual(g.reset(),S.routes.fight2);
assert.ok(g.advance(3));assert.equal(g.repair('селектор',p.archive),false);
assert.equal(g.repair('шина',p.console).matched,false);
for(const item of S.cycles)assert.ok(g.repair(item,p.console).matched);
assert.equal(g.debrief(p.console),false);assert.ok(g.catalyst(p.store));assert.ok(g.debrief(p.victory));
assert.equal(g.snapshot().phase,'ready');
assert.deepEqual(S.mount(saves.at(-1)).snapshot(),{phase:'ready',wave:3,power:3,awards:['C02','C05'],reserve:null,briefed:true});
console.log('PASS Mayak defence state: control pH, fictional resonance, one alarm, archive loss/reset, power order and debrief persistence.');
