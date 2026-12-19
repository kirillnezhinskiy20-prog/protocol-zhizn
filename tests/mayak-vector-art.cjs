'use strict';
const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js'),V=require('../dist/mayak-vector-art.js');
for(const low of [false,true]){
 const scene=new T.Scene(),v=V.mount(T,scene,null,{low,reduced:low});
 let triangles=0;
 v.root.traverse(x=>{if(x.isMesh){assert.ok(x.material?.isMaterial);triangles+=(x.geometry.index?.count||x.geometry.attributes.position.count)/3;}});
 assert.ok(triangles>4000);
 for(const [phase,speed] of [['waiting',0],['introducing',1.25],['idle',0]]){
  v.pose({x:4,z:-7,yaw:.7,speed,gesture:phase==='waiting'?0:1,clock:17.3,phase},{voice:true});
  v.root.updateMatrixWorld(true);
  v.root.traverse(x=>assert.ok(x.matrixWorld.elements.every(Number.isFinite)));
 }
 assert.ok(scene.children.length>=2);v.dispose();assert.equal(scene.children.length,0);
}
console.log('PASS doctor art: indexed/extruded shell, articulated pose and cleanup at both detail levels.');
