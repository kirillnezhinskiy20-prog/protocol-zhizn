'use strict';
const assert=require('node:assert/strict');
const r=require('../dist/genesis-archive-route.js');
for(const [id,p] of Object.entries(r.targets))assert.ok(r.pass(...p.slice(0,2),.32,true,true),id);
assert.ok(!r.pass(0,-14.75));assert.ok(r.pass(0,-14.75,.32,true,false));
assert.ok(!r.pass(0,-46.34,.32,true,false));assert.ok(r.pass(0,-46.34,.32,true,true));
assert.ok(!r.walk(-11.0,-29,-12.1,-29,.32,true,true));
assert.ok(r.clearShot({x:1,y:5,z:-23},{x:1,y:7,z:-32},true,true));
assert.ok(!r.clearShot({x:6.6,y:1.1,z:-22.0},{x:6.6,y:1.4,z:-26.1},true,true));
const d=.50,n=103,i=(x,z)=>Math.round((x+25.8)/d)+Math.round((z+65)/d)*n;
const grid=[i(...r.spawn)],seen=new Set();
for(let k=0;k<grid.length;k++){
 const a=grid[k];if(seen.has(a))continue;seen.add(a);
 const ox=a%n*d-25.8,oz=Math.floor(a/n)*d-65;
 for(const b of [a-1,a+1,a-n,a+n]){
  if(seen.has(b))continue;
  const x=b%n*d-25.8,z=Math.floor(b/n)*d-65;
  if(Math.abs(x-ox)<.55&&r.walk(ox,oz,x,z,.32,true,true))grid.push(b);
 }
}
for(const [id,p] of Object.entries(r.targets))assert.ok(seen.has(i(...p.slice(0,2))),id);
console.log('PASS Genesis archive: every real destination and both upper routes reachable; sealed doors and actual layout cover.');
