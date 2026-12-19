// Use real Three.js materials and scene graph. The drawing canvas alone is stubbed.
const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js');
global.document={createElement(){return {getContext(){return new Proxy({}, {get:(o,k)=>o[k]??(k==='measureText'?()=>({width:100}):()=>({addColorStop(){}}))})}}}};
global.window=global;
require('../dist/eden-casting.js');
require('../dist/eden-machining.js');
require('../dist/ship-finish.js');
require('../dist/wake-art.js');
require('../dist/recovery.js');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(76,16/9,.1,100);
scene.add(camera);
const suit=global.EdenRecovery.build(T,scene,camera);
const rack=suit.root.getObjectByName('eden-eva-gear');
const baffle=rack.getObjectByName('protocol-visor-baffle');
assert(baffle?.material,'new helmet guard is preserved');
const guard=baffle.material;
const preview=suit.portrait();
assert.equal(preview.getObjectByName('protocol-visor-baffle').material,guard,'preview shares finish');
let fieldGuardCount=0;
camera.traverse(o=>{if(o.isMesh&&o.material===guard)fieldGuardCount++;});
assert(fieldGuardCount>1,'new first-person armor shares the ceramic finish');
for(const color of Object.keys(suit.colors)){
 assert(suit.tone(color));
 assert(guard.color.equals(suit.appearance.color.clone().multiplyScalar(.82)),color+' ceramic pigment');
 assert(guard.emissive.equals(suit.appearance.emissive.clone().multiplyScalar(.32)),color+' ceramic glow');
 assert.equal(guard.map,suit.appearance.map,color+' material texture');
}
for(const color of ['graphite','camo','rose']){
 suit.tone(color);
 for(const wear of [false,true]){
  suit.configure({wear});
  assert.equal(guard.map,suit.appearance.map,color+' wear texture');
  assert.equal(guard.roughness,wear?.68:.53);
 }
}
suit.dispose();
console.log('PASS all 15 suit colors, camouflage, shared 3D preview/first-person armor and finish wear.');
