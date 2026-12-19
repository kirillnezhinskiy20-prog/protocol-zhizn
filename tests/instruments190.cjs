const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const T=require('../dist/vendor/three.min.js'),w={},sandbox={window:w,performance,console};
for(const f of ['eden-casting','eden-instrument-3d','eden-machining','ship-finish','mixture-training','botany-practice','intruder-behavior','eden-breach']){
 vm.runInNewContext(fs.readFileSync(require.resolve('../dist/'+f+'.js'),'utf8'),sandbox,{filename:f});
}
w.EdenMachining=sandbox.EdenMachining;
const text=[],paint={fillText(s){text.push(s)},fillRect(){}};
const doc={createElement:()=>({getContext:()=>paint})};
const rig=w.EdenInstrument3D.build(T,doc);
let vp=[0,0,1200,690],draws=0,scene=null,size=null,atRest=null;
const renderer={
 autoClear:true,getViewport(a){return a.set(...vp)},setViewport(...v){vp=v},
 clearDepth(){assert(!this.autoClear)},
 render(s,cam){draws++;scene=s;size=vp.slice();assert.equal(cam.aspect,vp[2]/vp[3]);s.updateMatrixWorld(true)}
};
const pose=()=>scene.getObjectByName('sample-carriage').position.x;
const gauge=()=>scene.getObjectByName('sample-needle').rotation.z;
function draw(t,still=false,demo=false){
 const last=vp.slice();rig.draw(renderer,t,still,demo);
 assert.deepEqual(vp,last);assert.equal(renderer.autoClear,true);
}
draw(0);assert.equal(draws,0);
const bench=w.EdenMixtureTraining;
let state=bench.newBench();
const first=w.EdenInstrument3D.presets.dose;
rig.set('mix',first,true,100);
draw(100);assert(rig.active&&rig.running);atRest=pose();assert(text.includes('30 мл'));
draw(1400);const mid=pose(),partial=gauge();assert.notEqual(atRest,mid);
rig.set('mix',{total:50,ml:40},false,1410);draw(1450);
assert.equal(pose(),mid,'portion selector does not restart or tear down the servo motion');
draw(2700);assert.equal(pose(),atRest);assert(text.includes('50 мл'));assert(partial>gauge());
rig.set('mix',{total:state.total,ml:20},false,2710);draw(2720);
assert.equal(gauge(),1.25);assert(!rig.running);
vp=[0,0,393,852];const bio=w.EdenBotany;
rig.set('bio',{...bio.read(20),level:60},true,2800);draw(3490);
assert.deepEqual(size,[0,477,393,375]);draw(3690,true);assert(text.includes('20 мл'));
rig.set('gas',bench.gasRead('reference',20),false,3900);draw(5200,true);const cold=gauge();
rig.set('gas',bench.gasRead('sample',40),false,5580);draw(8220);
assert(cold>gauge());assert(text.some(t=>t.includes('15 %')));assert(text.includes('108,2 кПа'));
draw(8900,false,true);assert.deepEqual(size,[0,0,393,852]);
const old=renderer.render;renderer.render=()=>{throw Error('lost')};
assert.throws(()=>rig.draw(renderer,9100,false),/lost/);renderer.render=old;
assert.deepEqual(vp,[0,0,393,852]);assert.equal(renderer.autoClear,true);
rig.hide();const n=draws;draw(9460);assert.equal(n,draws);
rig.dispose();rig.dispose();assert(!rig.active);rig.set('mix',first);assert(!rig.active);
console.log('PASS 190 laboratory rendering, dose continuity, pressure, phone layout, still mode and cleanup');
const art=w.EdenBreach.createIntruder(T),point=new T.Vector3(),q=new T.Quaternion();
for(const mode of ['search','walk','run']){
 for(let i=0;i<2;i++){
  const joint=art.mesh.getObjectByName('eden-ankle-'+i);assert.equal(joint.children.length,4);
  let planted=null;
  for(let j=0;j<=30;j++){
   const travel=i*.62+j*.02;
   art.mesh.position.z=travel;art.play(j===0?.7:1/60,travel,travel,mode,.1,false);
   joint.getWorldPosition(point);joint.getWorldQuaternion(q);
   if(!planted)planted=point.clone();
   assert(point.distanceTo(planted)<.0001,'planted ankle moves on straight path');
   assert(Math.abs(q.x)<.0001);
  }
 }
}
art.dispose();
console.log('PASS left and right feet retain their world anchors during straight stance in three locomotion modes');
