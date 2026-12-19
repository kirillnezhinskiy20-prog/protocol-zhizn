'use strict';
const assert=require('node:assert/strict'),R=require('../dist/mayak-epilogue-route.js'),E=require('../dist/mayak-epilogue-state.js');
const logs=[],saves=[],g=E.mount(R,{}, {checkpoint:q=>saves.push(q),emit:id=>logs.push(id)}),a=R.spots;
const visited=new Set(),v=[[0,8]];
for(let i=0;i<v.length;i++){
 const [x,z]=v[i],k=x+','+z;if(visited.has(k)||!R.pass(x,z,.36))continue;
 visited.add(k);v.push([x+1,z],[x-1,z],[x,z+1],[x,z-1]);
}
assert.equal(R.rack.filter(p=>p.patient).length,30);
for(const [id,p] of Object.entries(a))assert.ok(visited.has(Math.round(p.x)+','+Math.round(p.z)),id);
assert.equal(g.wake(a.seventh),false);
assert.ok(g.manifest(a.iris));assert.ok(g.wake(a.seventh));
assert.equal(g.finish(a.signal,'antarctica'),false);
for(const id of E.signals)assert.ok(g.listen(a.signal,id));
assert.equal(g.finish(a.signal,'ocean'),false);
assert.ok(g.finish(a.signal,'antarctica'));
assert.equal(g.snapshot().phase,'free');assert.equal(g.snapshot().actTwo,'locked');
assert.deepEqual(E.mount(R,saves.at(-1)).snapshot(),g.snapshot());
for(const [k,q] of Object.entries(E.extra)){
 assert.equal(g.research(a.archive,k,q.answer,[0]),false);
 assert.equal(g.research(a.archive,k,(q.answer+1)%3,[0,1]),false);
 assert.ok(g.research(a.archive,k,q.answer,[0,1]));
}
assert.equal(g.snapshot().awards.length,5);assert.equal(Object.keys(E.catalog).length,24);assert.equal(logs.filter(k=>k==='finale').length,1);
assert.ok(g.near(a.exit));assert.ok(g.near(a.archive));
console.log('PASS 30 patients, 24-slot catalog, five separate optional experiments, three radio records, correct source, postgame, Act II locked, save and revisits.');
