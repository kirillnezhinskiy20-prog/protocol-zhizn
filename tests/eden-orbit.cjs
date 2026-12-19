const assert=require("node:assert/strict");
const T=require('../dist/vendor/three.min.js');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const doc={createElement(type){
 assert.equal(type,'canvas');
 if(process.env.EDEN_CANVAS)return require('@napi-rs/canvas').createCanvas(8,8);
 const gradient={addColorStop(){}};
 const noop=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,measureText:()=>({width:42})},{get:(o,k)=>o[k]??(()=>{})});
 return {getContext:()=>noop};
}};
const host={document:doc,console,URLSearchParams,atob,performance};host.window=host;
for(const f of ['eden-casting','eden-optics','eden-light-02','ship-finish','eden-machining','recovery','prologue-intro','eden-review','screen-motion','wake-art','plant-lab-art'])
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/'+f+'.js'),'utf8'),host,{filename:f});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(76,16/9,.1,100);scene.add(camera);
const gear=host.EdenRecovery.build(T,scene,camera,{}),portrait=gear.portrait();
for(const name of ['eden-chest-regulator','eden-respirator-inlet','eden-shoulder-webbing','eden-curved-visor'])assert(portrait.getObjectByName(name),name);
const count=(parent,name)=>{let n=0;parent.traverse(m=>{if(m.name===name)n++});return n};
assert.equal(count(portrait,'eden-shoulder-webbing'),2);
assert.equal(count(portrait,'eden-respirator-inlet'),2);
assert.equal(count(camera,'eden-jointed-finger-cap'),10);
for(const id of ['pearl','graphite','cobalt','red','camo']){
 gear.tone(id);gear.dressFrame(.56);
 const caps=[];camera.traverse(m=>{if(m.name==='eden-jointed-finger-cap')caps.push(m);});
 assert(caps.every(m=>m.visible&&m.material===gear.appearance));
 gear.dressFrame(.018);assert(caps.every(m=>!m.visible));
}
gear.reset();
const palm=gear.root.parent.getObjectByName('eden-right-hand');
const motion=host.EdenRecovery,opening=host.EdenIntro.opening;
const sample=(t)=>{
 const stage=t<opening?'waking':'exit',age=t<opening?t:t-opening;
 const a=motion.observationShot(stage,age,true,true)?.view??motion.wakeCamera(stage,age);
 camera.position.set(a.x,a.y,a.z);camera.rotation.set(a.p,a.yaw,a.roll,'YXZ');
 gear.wakeFrame({stage,age,elapsed:t,calm:true,damageAge:-1});
 const pt=palm.getWorldPosition(new T.Vector3());
 assert(pt.toArray().every(Number.isFinite));
 return pt;
};
const left=sample(1.95),right=sample(3.78),raised=sample(6.39);
assert(Math.abs(left.x-right.x)<.003,'palms follow the bed through the head turn');
assert(raised.y>left.y+.105&&raised.y<1.53,'hand rises below canopy');
for(let t=0;t<15.13;t+=.10)sample(t);
sample(host.EdenIntro.end);
assert(camera.position.distanceTo(new T.Vector3(0,1.7,32))<1e-5);
console.log('PASS anchored hands through the head turn, finger inspection, standing position');
gear.reset();
const med=host.EdenWakeArt.build(T,scene,doc),lab=host.EdenPlantLab.build(T,scene,doc);
for(const [id,room] of [['lockers',med],['stock',lab]]){
 const [title,pos]=host.EdenReview.scenes[id];
 camera.position.set(...pos.slice(0,3));camera.lookAt(...pos.slice(3));
 room.tick(1200,'high',camera);assert(room.root.visible);
 const ray=new T.Raycaster(camera.position,camera.getWorldDirection(new T.Vector3()));
 scene.updateMatrixWorld(true);
 let n=0;
 room.root.traverse(m=>{if(m.isInstancedMesh&&m.geometry.name==='Eden-stamped-rim'){
   n+=m.count;assert(m.geometry.attributes.position.array.every(Number.isFinite));
   assert(m.instanceMatrix.array.every(Number.isFinite));
 }});
 assert(n>=20);
 const visible=ray.intersectObject(room.root,true).filter(x=>x.object.isMesh&&x.distance>.1);
 assert(visible.length&&visible[0].distance<4,title);
 console.log(title,n,'pressed parts. Central ray',visible[0].distance.toFixed(2));
}
// Bind real production materials after the regular finish and light pass.
const pane=lab.root.getObjectByName('lab02-stock-glazing').material;
const old=pane.onBeforeCompile;
const optical=host.EdenOptics.build(T,scene,lab.root,med.root,null,null);
host.EdenDeckLight02.update(T,scene,camera,med.root,med.practicals,true,'high');
for(const room of [med,lab]){
 const classes=new Set();let found=0;
 room.root.traverse(o=>{
  const m=o.material;
  if(!m?.isMeshStandardMaterial||classes.has(m))return;
  classes.add(m);
  const shader={...T.ShaderLib.standard,uniforms:{}};m.onBeforeCompile(shader);
  if(!shader.uniforms.fixture199)return;
  assert(!/[^\s]#define STANDARD/.test(shader.fragmentShader),m.name);
  assert.equal(shader.fragmentShader.split('vec3 lamp199(').length,2);
  assert.match(shader.fragmentShader,/roughnessFactor,metalnessFactor/);
  found++;
 });
 console.log('Specular materials',room.root.name,found);assert(found>5);
}
const glass={...T.ShaderLib.standard,uniforms:{}};pane.onBeforeCompile(glass);
assert.match(glass.fragmentShader,/gl_FragColor.a=min\(\.40/);
optical.tick(100,true,false,false,false,21,.5);
assert.deepEqual(glass.uniforms.fixture199.value.toArray(),[1,.5,1]);
optical.tick(200,true,true,false,false,21,1);
assert.deepEqual(glass.uniforms.fixture199.value.toArray(),[.52,1,1]);
optical.tick(300,false,false,false,false,6,1);
assert.equal(glass.uniforms.fixture199.value.z,0);
host.EdenDeckLight02.dispose(scene);optical.dispose();assert.equal(pane.onBeforeCompile,old);
gear.dispose();lab.dispose();med.dispose();
console.log('PASS 3D fittings, materials, cabinet geometry, viewing directions and cleanup');
