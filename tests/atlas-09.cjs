const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js'),A=require('../dist/atlas-09.js');
const a=A.create(T),b=new T.Box3().setFromObject(a.root);
assert(b.max.y>2.25&&b.max.y<2.6,b.max.y);
assert(b.min.y>-.025&&b.min.y<.10,b.min.y);
let meshes=0;a.root.traverse(n=>{if(n.isMesh)meshes++});assert(a.counts.parts>100&&a.counts.parts<170,JSON.stringify(a.counts));assert(meshes===a.counts.draws&&meshes<100);
for(let f=0;f<120;f++){
 a.pose(1/60,{speed:2.6,time:f/60,aim:.44});
 const bounds=new T.Box3().setFromObject(a.root);
 assert(bounds.min.y>-.026,bounds.min.y);
 assert(Number.isFinite(bounds.max.y));
}
a.pose(.016,{offline:true,reduced:true});
assert(new T.Box3().setFromObject(a.root).max.y<b.max.y);
a.dispose();
console.log('PASS Atlas: '+a.counts.parts+' plates batched into '+meshes+' meshes, height and planted feet through gait');
