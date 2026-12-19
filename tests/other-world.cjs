'use strict';
const assert=require('node:assert/strict'),R=require('../dist/other-world-route.js'),W=require('../dist/other-world-state.js');
const log=[],save=[],g=W.mount(R,{}, {emit:(k,v)=>log.push([k,v]),checkpoint:q=>save.push(q)});
const {stops}=R,reachable=new Set(),key=(x,z)=>x+','+z,stack=[[0,10]];
while(stack.length){
 const [x,z]=stack.pop(),k=key(x,z);if(reachable.has(k)||!R.pass(x,z))continue;
 reachable.add(k);
 for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){const [nx,nz]=R.walk(x,z,x+a,z+b);if(nx!==x||nz!==z)stack.push([nx,nz]);}
}
for(const [id,p] of Object.entries(stops))assert.ok(reachable.has(key(Math.round(p.x),Math.round(p.z))),id);
assert.equal(g.use(stops.beacon).open,false);g.arrive();
assert.equal(g.submit('chain',['plant','grazer','predator']),false);
assert.ok(g.use(stops.glow).scan);g.step(.12,stops.crown);assert.equal(g.visual().scan,null);
for(const [id,q] of Object.entries(W.topics)){
 for(const sample of q.samples){
  const p=stops[sample];assert.ok(g.use(p).scan,sample);
  for(let i=0;i<32;i++)g.step(.12,p);
  assert.equal(g.visual().scan,null);
 }
 assert.equal(g.submit(id,[...q.order].reverse()),false);
 assert.equal(g.submit(id,q.order),true);
}
assert.equal(g.use(stops.beacon).open,true);
const loaded=W.mount(R,save.at(-1));assert.equal(loaded.snapshot().phase,'signal');
assert.deepEqual(loaded.snapshot().artifacts,['Б-04','Б-09','Б-11']);
assert.ok(log.find(x=>x[0]==='beacon'));
const v=g.visual().fauna.find(a=>a.id==='grazer');
for(let i=0;i<29;i++)g.step(.12,stops.grazer);
assert.ok(v.hidden>.8);
for(let i=0;i<40;i++)g.step(.12,stops.gate);
assert.ok(v.hidden<.25);
console.log('PASS unknown world: all observation sites reachable, scans cancel on exit, comparisons, passive fauna, artifact persistence and signal.');
