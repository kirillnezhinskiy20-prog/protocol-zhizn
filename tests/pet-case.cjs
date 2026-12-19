const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js');
const {build}=require('../dist/pet-case.js');
const ctx={fillText(){},fillRect(){}};
const {root,lid,latchHook,tick}=build(T,{createElement:()=>({getContext:()=>ctx})});
const anchors=name=>{const a=[];root.traverse(o=>{if(o.name===name)a.push(o);});return a;};
const fixed=anchors('eden-pr01-fixed-hinge'),moving=anchors('eden-pr01-moving-hinge');
assert.equal(fixed.length,2);assert.equal(moving.length,2);
assert(root.getObjectByName('eden-pr01-pet-case-recess'));
const prior=latchHook.position.y;tick(.006,true,false);
assert(latchHook.position.y<prior,'the latch drops on the first opening frame');
assert.equal(Math.abs(lid.rotation.x),0,'the lid waits for the latch');
const saved=lid.position.clone();
for(let i=0;i<60;i++){
 tick(.016,true,false);
 root.updateMatrixWorld(true);
 assert.equal(lid.position.distanceToSquared(saved),0,'pin stays fixed as lid rotates');
 for(let h=0;h<2;h++)assert(fixed[h].getWorldPosition(new T.Vector3()).distanceTo(moving[h].getWorldPosition(new T.Vector3()))<1e-8,'hinge pins remain coaxial');
}
assert(lid.rotation.x<-1.15);
tick(.016,false,true);assert.equal(Math.abs(lid.rotation.x),0);assert.equal(latchHook.position.y,prior);
console.log('PASS recessed case, locking travel, coaxial hinges and reduced-motion close');
const glass=root.getObjectByName('eden-pr01-glazed-cover');
assert(glass.material.isMeshPhysicalMaterial&&glass.material.transparent&&glass.material.opacity<.6);
assert.equal(glass.material.depthWrite,false,'cover does not hide light geometry behind it');
assert.equal(anchors('eden-pr01-optical-indicator').length,5);
assert(anchors('eden-pr01-optical-indicator').some(x=>x.material.emissiveIntensity>.5));
console.log('PASS five white-blue indicators under a separate glazed lid insert');
