// Exercise the actual Three scenes without a GPU. Only the label canvas is stubbed.
const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js');
const {inertia}=require('../dist/viewmodel-motion.js');
require('../dist/protocol-art.js');
const doc={createElement(){return {getContext(){return new Proxy({},{
 get:(o,k)=>o[k]??(k==='measureText'?()=>({width:100}):()=>({addColorStop(){}}))
})}}}};
const maps=global.ProtocolArt.maps(T,x=>x,false,128);
assert.equal(maps.bump.image.width,128);
assert.deepEqual(maps.rough.image.data,global.ProtocolArt.maps(T,x=>x,false,128).rough.image.data);
const normal=maps.bump.image.data;
for(let i=0;i<normal.length;i+=4)
 assert(Math.abs(Math.hypot(normal[i]-128,normal[i+1]-128,normal[i+2]-128)-127)<2);
const step=inertia();
step(.02,Math.PI-.001,0,0,false);
assert(Math.abs(step(.02,-Math.PI+.001,0,0,false).turn)<.02);
assert(step(.04,0,0,-.2,true).run>0);
assert.deepEqual(step(.04,0,.1,.1,true,true),{run:0,turn:0,back:0,bank:0});
for(const zone of ['other-world','orion-expedition']){
 const warm=zone==='other-world',R=require('../dist/'+zone+'-route.js');
 const A=require('../dist/'+zone+'-art.js'),S=require('../dist/'+zone+'-state.js');
 for(const low of [false,true]){
  const opts={low,reduced:low,comfort:{lessDust:low,thinFog:low}};
  const state=S.mount(R,{},{checkpoint(){},emit(){}});
  const art=warm?A.mount(T,R,opts):A.mount(T,R,doc,opts);
  const scene=art.scene,cam=new T.PerspectiveCamera(73,16/9,.05,260);
  const [x,z]=R.spawn;cam.position.set(x,(R.height||R.terrain)(x,z)+1.68,z);
  cam.updateMatrixWorld();scene.updateMatrixWorld(true);
  scene.onBeforeRender(null,scene,cam);
  const sky=scene.getObjectByName('protocol-sky'),dust=scene.getObjectByName('protocol-drift');
  assert.equal(scene.getObjectByName('protocol-shale').count,low?420:1400);
  assert.equal(dust.geometry.drawRange.count,low?28:Infinity);
  assert.equal(sky.material.uniforms.clock,dust.material.uniforms.clock);
  for(let i=1;i<=90;i++){
   if(warm){
    if(i>1)state.step(1/60,cam.position);
    art.tick(cam,i/60,state.visual());
    if(i===1){
     scene.updateMatrixWorld(true);
     scene.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
    }
   }
   else {
    state.tick(1/60);
    art.tick(1/60,i/60,state.visual(),state.permissions());
   }
  }
  assert.equal(sky.material.uniforms.clock.value,low?0:1.5);
  scene.updateMatrixWorld(true);let soles=0,grounded=0;
  scene.traverse(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name);
   if(o.name==='protocol-sole'){
    soles++;
    const p=o.getWorldPosition(new T.Vector3()),scale=o.getWorldScale(new T.Vector3()).y;
    const h=p.y/scale;
    assert(h>=.092&&h<=.232,h);
    if(h<.095)grounded++;
   }
   if(o.geometry&&o.name.startsWith('protocol-')){
    for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite));
   }
  });
  if(!warm){assert.equal(soles,8);assert(grounded>=4);}
 }
}
console.log('PASS surface maps, inertia, climate, low profile, robot soles and finite geometry.');
