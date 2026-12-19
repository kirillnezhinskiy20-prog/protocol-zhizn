const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../dist/vendor/three.min.js'),ctx={window:{},URLSearchParams,console};
const src=f=>fs.readFileSync(require('node:path').join(__dirname,'../dist/',f),'utf8');
for(const f of ['eden-optics.js','eden-review.js','intruder-behavior.js','eden-breach.js'])vm.runInNewContext(src(f),ctx);
const w=ctx.window;
assert(!w.EdenReview.parse('?review=__proto__'));assert(!w.EdenReview.parse('?review=bad'));
assert(!w.EdenReview.parse('?review=lab&quality=bad').q);
const enemy=w.EdenBreach.createIntruder(T);
const cage=enemy.mesh.getObjectByName('eden-thorax-189'),claw=enemy.mesh.getObjectByName('eden-flexor-189');
assert(cage?.children.length===2&&claw);
for(const part of [cage,claw,enemy.mesh.getObjectByName('eden-sensory-crest-189')]){
 part.traverse(o=>{assert(o.userData.visualOnly);if(o.geometry){
  for(const k of ['position','uv','normal'])assert(o.geometry.attributes[k].array.every(Number.isFinite));
  assert(o.geometry.index.array.every(i=>i<o.geometry.attributes.position.count));
 }});
}
const a=enemy.contactBounds(new T.Box3()).clone();claw.scale.setScalar(30);
assert(a.equals(enemy.contactBounds(new T.Box3())));claw.scale.setScalar(1);
enemy.play(.06,.4,.3,'prepare',.3,false);const before=claw.rotation.x;
enemy.play(.08,.5,.5,'strike',.15,false);assert.notEqual(before,claw.rotation.x);
for(const mode of ['walk','hit','lunge','recover','defeat'])enemy.play(.08,.6,.7,mode,.32,false);
enemy.mesh.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));enemy.dispose();
const scene=new T.Scene(),door=new T.Object3D();door.position.y=1.65;
const optical=w.EdenOptics.build(T,scene,null,null,door,null);
optical.unlock(10,false);optical.tick(450,true,true,false,false,24);
assert(door.visible&&door.position.y>1.65);assert(!scene.getObjectByName('Eden-ventilation-189').visible);
optical.tick(1300,true,false,false,false,24);assert(!door.visible);assert.equal(door.position.y,1.65);optical.dispose();assert.equal(scene.children.length,0);
const html=src('index.html');
for(const [,f] of html.matchAll(/<script src="([^"?]+)/g))new vm.Script(src(f),{filename:f});
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
(async()=>{
 const {default:worker}=await import('../worker/eden.mjs');
 const url='https://test.invalid/mcp';
 async function ask(method,params,id=1){
  const r=await worker.fetch(new Request(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',method,params,id})}));
  return (await r.json());
 }
 assert.equal((await ask('server/discover')).result.supportedVersions[0],'2026-07-28');
 assert.equal((await ask('initialize',{protocolVersion:'2025-06-18'})).result.protocolVersion,'2025-06-18');
 const list=(await ask('tools/list')).result.tools;assert.equal(list.length,3);
 assert(list.every(t=>t.annotations.readOnlyHint));
 const call=async(name,args)=>(await ask('tools/call',{name,arguments:args})).result;
 for(const id of ['med','lab','pod','suit','bed','chem','bio','water','dose','gas','fitting','breach','monster','portal','lockers','stock'])assert(w.EdenReview.scenes[id],id);
 for(const scene of Object.keys(w.EdenReview.scenes)){
  const r=await call('eden_review',{scene,quality:'high'});
  const url=r.content[0].text.match(/https:\/\/[^\s]+/)[0];
  const check=w.EdenReview.parse(new URL(url).search);assert.equal(check.id,scene);assert.equal(check.q,'high');
 }
 assert((await call('eden_review',{scene:'__proto__'})).isError);
 assert((await call('eden_scenes',{bogus:true})).isError);
 assert((await call('eden_analyze',{fps:-1,quality:'high',scene:'med',p95ms:30})).isError);
 const analysis=await call('eden_analyze',{fps:25.4,quality:'high',scene:'med',p95ms:46.3,build:189,textures:120,geometries:600,width:1920,height:1080});
 assert(analysis.content[0].text.includes('quality=medium'));
 assert.equal((await ask('fake')).error.code,-32601);
 assert.equal((await worker.fetch(new Request(url))).status,405);
 const fallback=await worker.fetch(new Request('https://test.invalid/eden-optics.js'),{ASSETS:{fetch:()=>new Response('asset')}});
 assert.equal(await fallback.text(),'asset');
 console.log('PASS: all review paths, MCP, hostile input, weapon target bounds, animation, door travel, cleanup, source scripts');
})().catch(err=>{console.error(err);process.exitCode=1;});
