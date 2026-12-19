'use strict';
const assert=require('node:assert/strict');
const S=require('../dist/genesis-research-state.js'),R=require('../dist/genesis-route.js'),events=[],saves=[];
const q=S.mount(R,{},{checkpoint:s=>saves.push(s),event:e=>events.push(e.type)});
const p=id=>S.marks[id].slice(0,2);
for(const [id,q] of Object.entries(S.marks))assert.ok(R.pass(...q.slice(0,2),.32,true,true),id);
assert.equal(q.start('bio',p('bio'),false),null);
for(const [i,id] of ['membrane','bio','crystal'].entries()){
 const a=q.start(id,p(id),true);
 assert.equal(a.record(),false);assert.equal(a.conclude(),false);
 for(const [k] of S.info[id].trials){
  assert.ok(a.rotate(.04,.31,.05));assert.ok(a.use(k));assert.ok(a.start());assert.equal(a.record(),false);
  for(let i=0;i<60;i++)a.advance(.049);
  assert.ok(a.record());
 }
 assert.ok(a.conclude());assert.ok(q.finish(id,p(id)));assert.ok(!q.finish(id,p(id)));
 assert.equal(q.trigger([0,5],true,true),false);
 assert.ok(q.trigger(S.fightAt[i],true,true));assert.equal(q.start('membrane',p('membrane'),true),null);
 assert.equal(q.won(i+1),false);assert.ok(q.won(i));assert.equal(q.won(i),false);
}
assert.ok(!q.install('link',p('core')));assert.ok(q.pickup(p('sample')));assert.ok(!q.pickup(p('sample')));
assert.equal(q.install('compare',p('core')).matched,false);
for(const id of S.coreSteps)assert.ok(q.install(id,p('core')).matched);
assert.equal(q.snapshot().open,true);
const r=S.mount(R,saves.at(-1),{});assert.deepEqual(r.dataset(),['Б-07','С-11','Б-03','Б-10']);
assert.deepEqual(r.snapshot(),q.snapshot());assert.equal(S.values.water.flow,1);assert.equal(S.values.solute.permeable,true);
console.log('PASS Genesis labs: slot range, 10 logged trials, correct membrane direction, 3 saved fights and central access.');
