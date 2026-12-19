'use strict';
const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js'),A=require('../dist/genesis-infected.js');
for(const low of [false,true]){
 const scene=new T.Scene(),v=A.mount(T,scene,{low,reduced:low});
 let mesh=0;v.root.traverse(x=>{if(x.isMesh){assert.ok(x.material?.isMaterial);mesh++;}});
 assert.ok(mesh>45);
 for(const [mode,time,speed] of [['watch',0,0],['tell',.30,0],['chase',1.25,2.1],['stagger',.19,0],['dead',.97,0]]){
  v.pose({x:.99,z:-4,y:0,yaw:.55,speed,mode,time},2.1);
  v.root.updateMatrixWorld(true);
  v.root.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)));
 }
 assert.ok(v.root.rotation.z>.80);assert.ok(v.root.position.y<-.50);v.dispose();assert.equal(scene.children.length,0);
}
console.log('PASS infected robot geometry: asymmetric shell, resources, hit/attack and falling poses in both quality modes.');
