const assert=require('node:assert/strict'),N=require('../dist/night-city-route.js');
assert(N.pass(...N.spawn));assert(!N.pass(90,20));
for(const [id,m] of Object.entries(N.landmarks))assert(N.pass(m.x,m.z),id);
for(const e of N.entries){
 const mid=(e.lo+e.hi)*.5;assert(e.axis==='x'?N.pass(e.at,mid):N.pass(mid,e.at));
}
for(const st of [[-9.4,-25],[12.18,-47],[-16.61,-79]])assert(!N.pass(...st));
for(const x of [N.terrace.x0+.45,N.terrace.x1-.47])for(let z=N.terrace.start+.05;z>N.terrace.end;z-=.12)assert(N.walk(x,z,x,z-.12),[x,z]);
assert(!N.walk(-9.96,-73,-10.13,-73));
const t=N.create({items:[],checkpoint:[80,30]});
assert.equal(t.visit('market',0,0),false);
const p=N.landmarks.market;assert(t.visit('market',p.x,p.z).fresh);assert(!t.visit('market',p.x,p.z).fresh);
assert.deepEqual(N.create(t.snapshot()).snapshot(),t.snapshot());
assert.equal(N.signal(0),'avenue');assert.equal(N.signal(16),'holdA');assert.equal(N.signal(22),'cross');
function reachable(points){
 const [sx,sz]=N.spawn.map(Math.round),q=[[sx,sz]],seen=new Set([sx+':'+sz]);
 for(let i=0;i<q.length;i++){
  const [x,z]=q[i];for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
   const a=x+dx,b=z+dz,k=a+':'+b;if(seen.has(k)||!N.pass(a,b)||Math.abs(N.terrain(a,b)-N.terrain(x,z))>.43)continue;
   seen.add(k);q.push([a,b]);
  }
 }
 for(const p of points)assert(seen.has(Math.round(p.x)+':'+Math.round(p.z)),p.name);
}
reachable(Object.values(N.landmarks));
console.log('PASS night city: physical grid, open doors, both ramps, full walkable reachability, light cycles and clue checkpoints.');
