'use strict';
const assert=require('node:assert/strict');
const r=require('../dist/night-square-route.js');
for(const [x,z] of [r.spawn,r.entry,r.egress,r.subway,r.commander,r.atlasEntry,...Object.values(r.checkpoints)])assert.ok(r.pass(x,z),[x,z]);
for(const a of [...r.crews,...r.enemyWaves.flat(),...r.preview,...r.support])assert.ok(r.pass(a.x,a.z,a.kind==='titan'?.81:.47),a.id);
assert.equal(r.pass(0,-54.95,.32),false);
assert.equal(r.pass(0,-54.95,.32,true),true);
assert.equal(r.walk(-25.05,-22,-23.6,-22),false);
assert.equal(r.walk(.3,-47.68,.3,-47.82),true);
const W=142,D=154,k=.5,start=[0,10.0];
const wx=i=>-35.5+(i%W)*k,wz=i=>-64.5+Math.floor(i/W)*k;
function search(open){
 const index=(x,z)=>Math.round((x+35.5)/k)+Math.round((z+64.5)/k)*W;
 const done=new Set(),queue=[index(...start)];
 for(let q=0;q<queue.length;q++){
  const a=queue[q];if(done.has(a)||a<0||a>=W*D)continue;done.add(a);
  for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1]]){
   const b=a+u+W*v;if(!done.has(b)&&Math.abs(wx(b)-wx(a))<.6&&r.walk(wx(a),wz(a),wx(b),wz(b),.31,open))queue.push(b);
  }
 }
 return (x,z)=>done.has(index(x,z));
}
let a=search(false);
for(const p of [[-21,-28],[20,-28],[-32,-11],[30,-9],r.subway,r.commander])assert.ok(a(...p),p);
assert.equal(a(...r.egress),false);a=search(true);assert.equal(a(...r.egress),true);
console.log('PASS central-square route: both raised flanks, support and patrol coordinates, subway closed/open BFS.');
