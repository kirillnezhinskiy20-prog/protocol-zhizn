'use strict';
const assert=require('node:assert/strict');
const R=require('../dist/mayak-base-route.js'),S=require('../dist/mayak-vector-story.js');
const all=[],saves=[],v=S.mount(R,{},{checkpoint:s=>saves.push(s),event:e=>all.push(e)});
for(let i=0;i<120;i++)v.tick(1/60,{x:0,z:13},false);
assert.equal(v.view().phase,'waiting');assert.equal(v.talk('project',{x:0,z:13}),false);
const p={x:5.86,z:-46.94};
let moved=false;for(let i=0;i<1100;i++){
 const a=v.tick(1/60,p,true);assert.ok(R.pass(a.x,a.z,.47));
 if(a.speed>.1)moved=true;
}
assert.ok(moved);
assert.deepEqual(all.filter(a=>a.type==='voice').map(q=>q.id),S.intro.map(q=>q.key));
assert.ok(v.snapshot().met);assert.ok(!v.snapshot().briefed);
assert.equal(v.talk('material',p),false);
assert.ok(v.talk('project',p));assert.ok(v.snapshot().briefed);assert.ok(v.talk('material',p));assert.ok(v.snapshot().lab);
assert.equal(v.talk('records',p),false);assert.ok(v.talk('city',p));assert.ok(v.talk('records',p));assert.ok(v.talk('atlas',p));
assert.equal(v.talk('city',p).fresh,false);
const restore=S.mount(R,saves.at(-1));assert.deepEqual(restore.snapshot(),v.snapshot());
assert.equal(restore.view().phase,'idle');assert.equal(restore.talk('material',{x:0,z:2}),false);
assert.deepEqual(S.clean({met:false,briefed:true,known:['material','records','city','?']}),{met:false,briefed:false,known:[],lab:false});
console.log('PASS Doctor Vector: proximity, four exact lines, physical approach, ordered follow-ups, no repeat intro, and saved lab handoff.');
