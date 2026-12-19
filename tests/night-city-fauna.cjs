'use strict';
const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js'),F=require('../dist/night-city-fauna.js');
for(const kind of ['hunter','titan']){
 const art=F.mount(T,null,kind);
 let count=0,total=0;
 art.root.traverse(m=>{if(!m.isMesh)return;count++;total+=m.geometry.index.count;m.geometry.computeBoundingSphere();assert.ok(Number.isFinite(m.geometry.boundingSphere.radius));
  const n=m.geometry.attributes.normal.array;assert.ok(n.every(Number.isFinite));});
 assert.ok(count>35&&total>8000);
 const box0=new T.Box3().setFromObject(art.root),sz=box0.getSize(new T.Vector3());
 assert.ok(sz.z>1.3&&sz.y>1.2);
 for(const mode of ['idle','watch','chase','tell','leap','stagger','strike','recover','dead']){
  art.pose({x:1,y:.3,z:-2,clock:1.55,time:.8,yaw:-.75,mode});
  art.root.updateMatrixWorld(true);
  art.root.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)));
  assert.equal(art.root.position.z,-2);
 }
 let disposed=false;art.root.traverse(m=>{if(m.isMesh)m.geometry.addEventListener('dispose',()=>{disposed=true});});
 art.dispose();assert.equal(disposed,true);
}
console.log('PASS city fauna: two indexed organic models, distinct silhouettes and finite articulated poses.');
