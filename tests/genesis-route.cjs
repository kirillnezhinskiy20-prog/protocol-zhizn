'use strict';
const assert=require('node:assert/strict');
const S=require('../dist/genesis-state.js'),R=require('../dist/genesis-route.js'),events=[],saves=[];
const q=S.mount(R,{},{checkpoint:s=>saves.push(s),event:e=>events.push(e)}),p=id=>R.zones[id].slice(0,2);
for(const [label,a] of Object.entries(R.zones))assert.ok(R.pass(...a.slice(0,2),.32,true),label);
for(const [name,path] of Object.entries(R.companions))for(let i=1;i<path.length;i++){
 const a=path[i-1],b=path[i];for(let j=0;j<=60;j++)assert.ok(R.pass(a[0]+(b[0]-a[0])*j/60,a[1]+(b[1]-a[1])*j/60,.38,true),name+' '+i+' '+j);
}
assert.ok(!R.pass(0,-14.5));assert.ok(R.pass(0,-14.5,.32,true));
assert.ok(!R.pass(-6.42,-47,.32,true));assert.ok(R.pass(-6.42,-47,.32,true,true));
assert.equal(q.act('gate',p('gate')),false);
while(!q.snapshot().landed)q.tick(.15);
assert.deepEqual(events.filter(x=>x.type==='voice').map(q=>q.id),S.cues.map(x=>x.id));
assert.ok(q.act('gate',p('gate')).fresh);assert.equal(q.act('gate',p('gate')),false);
assert.ok(!q.act('wing',p('wing')));
assert.ok(q.act('scan',p('scan')).fresh);assert.ok(!q.act('scan',p('scan')).fresh);
assert.ok(q.act('pod',p('pod')).fresh);assert.ok(q.act('wing',p('wing')).fresh);
const r=S.mount(R,saves.at(-1));assert.ok(r.snapshot().ready);assert.equal(r.gate(),1);assert.ok(!r.act('wing',p('wing')).fresh);
const skipped=S.mount(R,{});assert.ok(skipped.skip());assert.equal(skipped.snapshot().phase,'arrived');assert.equal(skipped.skip(),false);
console.log('PASS Genesis: real entry and isolated wings, legal ally routes, playable transit story, no duplicate scans, output saved.');
