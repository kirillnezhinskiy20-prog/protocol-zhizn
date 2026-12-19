'use strict';
const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js'),R=require('../dist/genesis-route.js'),O=require('../dist/genesis-organics.js');
for(const low of [false,true]){
 const scene=new T.Scene(),v=O.mount(T,R,scene,null,{low,reduced:low});
 assert.equal(v.patches.length,8);
 let n=0;scene.traverse(x=>{if(x.isMesh){assert.ok(x.material?.isMaterial);n+=x.geometry.attributes.position.count;}});
 assert.ok(n>12000);const q=v.patches[0],player={position:{x:q.q.x+.45,z:q.q.z+1}};
 for(let i=0;i<20;i++)v.tick(player,i*.07,{scanning:true});
 assert.ok(q.k>.44);assert.ok(q.localPulse.emissiveIntensity>.47);
 if(low)assert.equal(q.trunk.scale.x,1);else assert.notEqual(q.trunk.scale.x,1);
 for(let i=0;i<25;i++)v.tick({position:{x:120,z:30}},i*.1);
 assert.ok(!q.cluster.visible);
 v.dispose();assert.equal(scene.children.length,0);
}
console.log('PASS Genesis organics: eight multi-branch volumetric clusters, measurable proximity glow, reduced motion and culling.');
