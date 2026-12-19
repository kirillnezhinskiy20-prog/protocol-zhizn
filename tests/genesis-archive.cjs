'use strict';
const assert=require('node:assert/strict');
const S=require('../dist/genesis-archive-state.js'),R=require('../dist/genesis-archive-route.js'),N=require('../dist/night-city-nav.js'),A=require('../dist/night-city-hostile.js'),events=[],saves=[];
const g=S.mount(R,N,A,{}, {checkpoint:q=>saves.push(q),event:q=>events.push(q),difficulty:.63,capacity:120});
const p=id=>{const [x,z]=R.targets[id];return {x,y:R.terrain(x,z)+1.66,z};};
assert.equal(g.act('gate',p('gate')),false);
assert.ok(g.record(p('archive')));
for(let i=0;i<200;i++)g.archiveStep(.11);
assert.deepEqual(events.filter(x=>x.type==='filmLine').map(q=>q.id),S.archival.map(x=>x.id));
assert.equal(events.filter(x=>x.type==='filmEnd').length,1);
assert.ok(g.record(p('archive')));
for(let i=0;i<200;i++)g.archiveStep(.11);
assert.equal(events.filter(x=>x.type==='filmEnd').length,2);
assert.ok(g.act('architect',p('architect')).fresh);
assert.ok(g.act('gate',p('gate')));
assert.ok(g.act('start',p('start')));
assert.equal(g.visual().charge,120);
const bounds=(x,z)=>({x,y:R.terrain(x,z)+2.0,z});
let v=bounds(0,-24.99);
const fire=()=>{const t=g.visual().boss;return g.fire(v,{x:t.x-v.x,y:t.y-v.y,z:t.z-v.z},true);};
assert.ok(fire());assert.equal(g.visual().health,S.maxHP[0]);
for(let i=0;i<3;i++){
 const node=S.nodes[i];assert.equal(g.act(node,p('start')),false);
 assert.ok(g.act(node,p(node)).weak);
 for(let j=0;j<800&&g.snapshot().wave===i;j++){
  g.tick(1/60,v);
  if(g.isDown()){g.reset();g.act(node,p(node));}
  if(g.visual().shield<=0)g.act(node,p(node));
  fire();
 }
 assert.ok(g.snapshot().wave>i,g.visual());
}
assert.equal(g.snapshot().phase,'portal');assert.equal(g.pressure(),0);
assert.ok(g.act('vector',p('vector')));assert.ok(g.act('portal',p('portal')));assert.ok(g.act('beyond',p('beyond')));
for(let i=0;i<32;i++)g.tick(.12,p('beyond'));
assert.equal(g.snapshot().phase,'crossed');assert.equal(S.mount(R,N,A,saves.at(-1)).snapshot().crossed,true);
assert.ok(events.some(e=>e.type==='tell')&&events.some(e=>e.type==='ally')&&events.some(e=>e.type==='victory'));
console.log('PASS Genesis archive: played footage, prerequisite discovery, three real aimed phases, telegraphs, portal transition and restore.');
