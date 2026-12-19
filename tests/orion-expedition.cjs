'use strict';
const assert=require('node:assert/strict'),R=require('../dist/orion-expedition-route.js'),E=require('../dist/orion-expedition-state.js');
const s=[],events=[],g=E.mount(R,{}, {checkpoint:q=>s.push(q),emit:(e,x)=>events.push([e,x])});
const p=R.stops;assert.ok(g.act('scanner',p.scanner));assert.ok(g.act('commander',p.commander));
assert.equal(g.capture('pair',p.biosense),false);
assert.ok(g.greet(p.commander));assert.ok(g.act('relay',p.relay));assert.ok(g.capture('control',p.biosense));
assert.ok(g.capture('pair',p.biosense));assert.equal(g.conclude('alien-engineered',p.biosense),false);
assert.ok(g.conclude('common-signal',p.biosense));assert.ok(g.act('locker',p.locker).gear);
assert.deepEqual(g.snapshot().items,{signalScanner:2,pulseTool:1});
assert.ok(g.fire({x:0,y:1.63,z:-59},{x:0,y:0,z:-1}));assert.equal(g.snapshot().marks,0);
while(g.snapshot().marks<3){
 for(let i=0;i<5;i++)g.tick(.1);
 const [x,y,z]=g.visual().dummy,o={x:0,y:1.63,z:-59};
 assert.ok(g.fire(o,{x,y:y-o.y,z:z-o.z}));
}
assert.ok(g.act('field',p.field).ready);assert.equal(E.mount(R,s.at(-1)).snapshot().phase,'outbound');
const a=g.visual().robots[0],x=a.x;for(let i=0;i<18;i++)g.tick(.1);assert.notEqual(a.x,x);
const v=new Set(),stack=[[0,17]];for(let i=0;i<stack.length;i++){
 const [x,z]=stack[i],k=x+','+z;if(v.has(k)||!R.pass(x,z,.37,g.permissions()))continue;
 v.add(k);stack.push([x+1,z],[x-1,z],[x,z+1],[x,z-1]);
}
for(const [id,q] of Object.entries(p))assert.ok(v.has(Math.round(q.x)+','+Math.round(q.z)),id);
assert.ok(events.some(e=>e[0]==='ready'));console.log('PASS Orion expedition route, 193/47 dialogue gate, paired virtual observations, equipment, training and restore.');
