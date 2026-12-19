'use strict';
const assert=require('node:assert/strict'),R=require('../dist/evacuation-finale-route.js'),E=require('../dist/evacuation-finale-state.js');
const saves=[],events=[],g=E.mount(R,{}, {checkpoint:q=>saves.push(q),emit:(e,x)=>events.push([e,x]),difficulty:'easy'});
const p=(x,z)=>({x,y:R.terrain(x,z)+1.66,z}),at=q=>p(q.x,q.z),dir=(a,b)=>({x:b.x-a.x,y:b.y-a.y,z:b.z-a.z});
const a0=(cleared)=>{
 const v=new Set(),a=[[0,8]];
 for(let i=0;i<a.length;i++){const [x,z]=a[i],k=x+','+z;if(v.has(k)||!R.pass(x,z,.37,cleared))continue;v.add(k);for(const [a0,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const [m,n]=R.walk(x,z,x+a0,z+b,.37,cleared);if(m!==x||n!==z)a.push([m,n]);}}
 return v;
};
for(let i=0;i<3;i++){const v=a0(i),q=R.nodes[i];assert.ok(v.has(Math.round(q.x)+','+Math.round(q.z)),q.id);}
const free=a0(3);assert.ok(free.has('0,-84'));assert.ok(free.has('-4,-69'));
assert.equal(R.pass(0,-64,.37,2),false);assert.equal(R.pass(18,-64,.37,2),false);assert.equal(R.pass(0,-64,.37,3),true);
assert.equal(R.pass(R.crash[0].x,R.crash[0].z,.37,0),true);assert.equal(R.pass(R.crash[0].x,R.crash[0].z,.37,1),false);assert.ok(R.walk(R.crash[0].x,R.crash[0].z,R.crash[0].x-.11,R.crash[0].z,.37,1)[0]<R.crash[0].x);
assert.ok(g.use(at(R.stage)));const o=p(0,-20);
assert.ok(g.fire(o,dir(o,g.visual().bossPoint),'resonator'));assert.equal(g.visual().bossHp,E.maxHp[0]);
for(let i=0;i<3;i++){
 const node=R.nodes[i];assert.ok(g.use(at(node)));
 for(let j=0;j<800&&g.visual().wave===i;j++){
  const view=g.visual(),e=view.foes.find(q=>q.hp>0);
  const a=e?p(e.x,e.z+3.1):p(i===2?3.17:.28,-27.9);
  g.tick(.065,a);if(g.visual().down)throw Error('Synthetic path down at '+i);
  if(!g.visual().exposed&&g.visual().bossHp>0)g.use(at(node));
  const b=e?g.targetPoint(e):g.visual().bossPoint;
  g.fire(a,dir(a,b),'resonator');
 }
 assert.equal(g.snapshot().cleared,i+1);
 assert.equal(E.mount(R,saves.at(-1)).snapshot().cleared,i+1);
}
assert.equal(g.returnHome(at(R.exit)),false);
assert.ok(g.sample(at(R.sample),['on','off']));
for(let i=0;i<3;i++){
 assert.ok(g.use(at(R.relay)).active);assert.equal(g.snapshot().rescued,i*10);
 for(let j=0;j<67;j++)g.tick(.12,at(R.relay));
 assert.equal(g.snapshot().rescued,(i+1)*10);
}
assert.ok(g.returnHome(at(R.exit)));assert.equal(E.mount(R,saves.at(-1)).snapshot().phase,'returned');
assert.equal(events.filter(x=>x[0]==='shadow').length,1);assert.equal(events.filter(x=>x[0]==='batchDone').length,3);
assert.ok(events.some(x=>x[0]==='shield'));assert.ok(events.some(x=>x[0]==='warn'));
console.log('PASS three actual boss hit phases, timed shields, broken center with working bypass, 30 transported people, one hidden silhouette and previous checkpoints.');
