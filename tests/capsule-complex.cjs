'use strict';
const assert=require('node:assert/strict'),R=require('../dist/capsule-complex-route.js'),E=require('../dist/capsule-complex-state.js');
const s=[],events=[],g=E.mount(R,{}, {checkpoint:q=>s.push(q),emit:name=>events.push(name)}),p=R.spots;
const visited=new Set(),a=[[0,12]];
for(let i=0;i<a.length;i++){
 const [x,z]=a[i],k=x+','+z;if(visited.has(k)||!R.pass(x,z,.36,false))continue;visited.add(k);
 a.push([x+1,z],[x-1,z],[x,z+1],[x,z-1]);
}
assert.equal(R.rack.filter(x=>x.patient).length,30);
for(const [k,q] of Object.entries(p))assert.ok(visited.has(Math.round(q.x)+','+Math.round(q.z)),k);
assert.equal(g.scan('lifeA',p.lifeA,['pressure','electric']),false);
assert.equal(g.scan('calibration',p.calibration,['pressure']),false);
for(const x of E.diagnostics)assert.ok(g.scan(x,p[x],['pressure','electric']));
assert.equal(g.conclude('pressure-only',p.terminal),false);
assert.ok(g.conclude('two-channels',p.terminal));
assert.equal(g.prepare('cargo',p.cargo),false);
for(const x of E.supply)assert.ok(g.prepare(x,p[x]));
assert.equal(g.collect(p.nodule,['pulse']),false);
assert.ok(g.collect(p.nodule,['pulse','propagate','return']));
assert.ok(g.lock(p.terminal));assert.equal(g.visual().back,false);
for(let i=0;i<50;i++)g.tick(.12,p.terminal);
assert.ok(g.visual().back);assert.equal(R.pass(0,-5.5,.36,g.visual().back),false);assert.equal(R.pass(0,-5.5,.36,false),true);
assert.equal(E.mount(R,s.at(-1)).snapshot().phase,'sealed');
assert.ok(E.mount(R,s.at(-1)).visual().back);assert.deepEqual(s.at(-1).artifacts,['Б-12']);
assert.deepEqual(events.slice(-3),['artifact','seal','blocked']);
console.log('PASS 30 pods, all stations reachable, dual-channel diagnostics, lift prep, physical door and checkpoint restore.');
