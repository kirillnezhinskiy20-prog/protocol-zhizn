'use strict';
const assert=require('node:assert/strict');
const S=require('../dist/east-hospital-study.js'),R=require('../dist/east-hospital-route.js');
for(const [id,p] of Object.entries(R.interaction))assert.ok(R.pass(...p.slice(0,2),.32,true),id);
assert.ok(!R.pass(0,-33.5,.32,false));
assert.ok(R.pass(0,-33.5,.32,true));
for(let i=1;i<R.iris.length;i++){
 const a=R.iris[i-1],b=R.iris[i];for(let j=0;j<=30;j++)assert.ok(R.pass(a[0]+(b[0]-a[0])*j/30,a[1]+(b[1]-a[1])*j/30,.44,true),[i,j]);
}
function via(open){
 const grid=.34,n=117,idx=(x,z)=>Math.round((x+19.7)/grid)+n*Math.round((z+47.9)/grid);
 const look=i=>[(i%n)*grid-19.7,Math.floor(i/n)*grid-47.9];
 const done=new Set(),pending=[idx(...R.spawn)];
 for(let q=0;q<pending.length;q++){
  const i=pending[q];if(done.has(i))continue;done.add(i);
  for(const k of [i-1,i+1,i-n,i+n]){
   const [x,z]=look(k);if(!done.has(k)&&R.pass(x,z,.32,open))pending.push(k);
  }
 }
 return (x,z)=>done.has(idx(x,z));
}
const first=via(false),advanced=via(true);
assert.ok(first(...R.interaction.scope));assert.ok(!first(...R.interaction.archive));
for(const [id,p] of Object.entries(R.interaction))assert.ok(advanced(...p),id);
const saves=[],h=S.progress(null,{checkpoint:q=>saves.push(q)});
assert.equal(h.start(),null);assert.equal(h.enter(false),false);
assert.ok(h.enter(true));assert.ok(!h.claim('scanner',true));
const v=h.start();assert.equal(v.observe('membrane'),false);assert.equal(v.conclude('limits'),false);
for(const id of S.ids){
 assert.ok(v.select(id));assert.ok(v.move(S.names[id].focus));
 for(const k of S.required){assert.ok(v.overlay(k));const read=v.observe(k);assert.equal(read.sample,id);}
}
assert.ok(v.examined());assert.equal(v.conclude('same').accepted,false);
assert.equal(v.conclude('limits').accepted,true);
assert.ok(h.commit());assert.ok(!h.commit());
assert.equal(h.scan('scanWard',true),false);assert.ok(h.claim('scanner',true));
assert.ok(h.scan('scanWard',true).fresh);assert.equal(h.scan('scanWard',true).fresh,false);
assert.ok(!h.exit(true));assert.ok(h.claim('kit',true));
assert.ok(h.claim('artifact',true));assert.ok(h.exit(true));
assert.deepEqual(S.progress(saves.at(-1)).snapshot(),{seen:true,compared:true,artifact:true,kit:true,scanner:true,outgoing:true,scans:['scanWard']});
console.log('PASS hospital foundation: real doors and robot clearance, requires three focused cells, evidence and science limits, scanner/exit save.');
