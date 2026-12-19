'use strict';
const assert=require('node:assert/strict'),R=require('../dist/echo-arenas-route.js'),E=require('../dist/echo-arenas-state.js');
const marks=[],events=[],g=E.mount(R,{}, {checkpoint:q=>marks.push(q),emit:(e,x)=>events.push([e,x]),difficulty:'easy'});
const p=(x,z)=>({x,y:R.terrain(x,z)+1.66,z});
assert.equal(g.enter(1,p(0,-60.15)),false);
assert.equal(R.pass(0,-48,.37,0),false);
assert.equal(R.pass(0,-48,.37,1),true);
assert.equal(R.clearShot(p(-7,-12.1),p(-6.3,-25.5),0),false);
const visited=new Set(),a=[[0,6]];
for(let i=0;i<a.length;i++){
 const [x,z]=a[i],k=x+','+z;if(visited.has(k)||!R.pass(x,z,.37,3))continue;visited.add(k);
 for(const [u,w] of [[1,0],[-1,0],[0,1],[0,-1]]){const [m,n]=R.walk(x,z,x+u,z+w,.37,3);if(m!==x||n!==z)a.push([m,n]);}
}
for(const a of [...R.starts,...R.supplies,R.relay])assert.ok(visited.has(Math.round(a.x)+','+Math.round(a.z)));
for(const [x,a,b] of R.peaks)assert.ok(R.terrain(x,(a+b)*.5)>1.45);
const kill=(v,keep=new Set())=>{
 // The same directional hit path as the renderer, from simulated player eye position.
 for(let i=0;i<1450&&g.visual().wave>=0;i++){
  const a=g.visual().foes.find(e=>e.hp>0&&!keep.has(e.kind));
  if(!a)break;
  const eye=p(a.x+(i%17===0?2.3:0),a.z+3.1),end=g.targetPoint(a);
  g.tick(.06,eye);g.fire(eye,{x:end.x-eye.x,y:end.y-eye.y,z:end.z-eye.z},i%2===0?'resonator':'pulse');
  if(g.visual().down)throw Error('Synthetic traversal fell at phase '+v);
 }
};
for(let i=0;i<3;i++){
 const here=p(R.starts[i].x,R.starts[i].z);
 assert.equal(g.near(here).id,'enter');assert.ok(g.use(here));assert.ok(g.pressure()>0);
 if(i===1){
  const player=p(0,-75.1);
  for(let j=0;j<20;j++)g.tick(.07,player);
  assert.ok(g.visual().strike.length>0);
  assert.ok(events.some(e=>e[0]==='warn'&&e[1]==='medusa'));
 }
 kill(i);
 assert.equal(g.snapshot().cleared,i+1);assert.equal(g.pressure(),0);
 assert.equal(E.mount(R,marks.at(-1)).snapshot().cleared,i+1);
}
assert.equal(g.collectSample(p(R.sample.x,R.sample.z),['lit']),false);
assert.ok(g.collectSample(p(R.sample.x,R.sample.z),['lit','dark']));
assert.ok(marks.at(-1).artifacts.includes('С-06'));
assert.ok(g.use(p(R.relay.x,R.relay.z)));assert.equal(E.mount(R,marks.at(-1)).snapshot().phase,'human');
const h=E.mount(R,{cleared:1},{emit:(k,q)=>events.push([k,q]),difficulty:'hard'});h.enter(1,p(0,-60.2));
for(let i=0;i<200;i++)h.tick(.08,p(-23,-63));
assert.ok(events.some(e=>e[0]==='ally'));
const count=events.filter(e=>e[0]==='clear').length;assert.equal(count,3);
console.log('PASS three genuine combat arenas, multi-level routes, cover, warnings, ally hit, fades and checkpoint restore.');
