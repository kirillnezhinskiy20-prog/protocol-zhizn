'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const T=global.THREE=require('../dist/vendor/three.min.js');
const forge=require('../dist/alloy-worker.js');
const src=path.resolve(__dirname,'../dist');
for(const name of ['lumen','story-art','seventh','protocol-art','story-sets','reel','frontier'])require('../dist/'+name+'.js');
global.EdenOtherWorldRoute=require('../dist/other-world-route.js');
global.EdenOtherWorldArt=require('../dist/other-world-art.js');
assert.deepEqual(forge(64,'alloy'),forge(64,'alloy'));
assert.notDeepEqual(forge(64,'alloy'),forge(64,'stone'));
for(const [q,n] of [['low',512],['medium',2048],['cinema',4096]]){
 global.localStorage={getItem:k=>k==='eden-quality'?q:null};
 assert.equal(Lumen.surface(T,'alloy').n,n);
}
const w=new T.Group();Frontier.emitter(T,w,false)(1,.3,false,false);
let parts=0;w.traverse(o=>{if(o.isMesh)parts+=o.count||1});assert(parts>100);
const bounds=new T.Box3(new T.Vector3(-1,1,-17),new T.Vector3(1,2,-14));
const wall={x:0,z:-8,h:4,w:6,d:5};
assert(Frontier.obscured({position:new T.Vector3(0,1.66,0)},bounds,[wall]));
assert(!Frontier.obscured({position:new T.Vector3(10,1.66,0)},bounds,[wall]));
const callbacks=new Map(),events=new Map(),elements=[];
let counter=0,stamp=20;
global.innerWidth=1024;global.innerHeight=640;
global.addEventListener=(n,f)=>events.set(n,f);
global.removeEventListener=n=>events.delete(n);
global.requestAnimationFrame=f=>{callbacks.set(++counter,f);return counter};
global.cancelAnimationFrame=i=>callbacks.delete(i);
function advance(ms){
 stamp+=ms;
 for(const [i,f] of [...callbacks]){callbacks.delete(i);f(stamp)}
}
function element(tag){
 const o={tag,style:{visibility:'visible'},getAttribute:()=>null,setAttribute(){},removeAttribute(){},append(){},remove(){},pause(){},load(){},play(){return Promise.resolve()}};
 elements.push(o);return o;
}
const hud=element('main');
global.document={body:element('body'),createElement:element,querySelectorAll:()=>[hud],addEventListener(){},removeEventListener(){}};
const spoken=[];
global.EdenVoices={lines:{},stop(){},play(key){spoken.push(key);return Promise.resolve(true)}};
let renders=0;
const renderer={domElement:element('canvas'),shadowMap:{enabled:true,autoUpdate:false},toneMapping:1,toneMappingExposure:1.4,outputEncoding:3000,
 setRenderTarget(){},render(s,c){renders++;assert.ok(s.isScene&&c.isCamera);assert.ok(c.position.toArray().every(Number.isFinite))}};
for(const [id,[name,end,lines,span]] of Object.entries(EdenReel.cuts)){
 const scene=new T.Scene(),c=new T.PerspectiveCamera(54,16/9,.05,480);
 const run=StoryArt.stage(T,scene,c,id,{low:false,calm:false});
 run(.1);const position=c.position.clone();
 for(const t of [span*.34,span*.7,span-.1]){
  run(t);scene.updateMatrixWorld(true);
  assert.ok(c.position.distanceTo(position)>.001);
 }
 let bones=0,skins=0;
 scene.traverse(o=>{
  if(o.isBone)bones++;
  if(o.isSkinnedMesh){skins++;assert.equal(o.skeleton.bones.length,2)}
  assert(o.matrixWorld.elements.every(Number.isFinite));
 });
 if(id!=='signal')assert(bones>=11&&skins===4);
 run.dispose?.();
 for(const [i,[at,key]] of lines.entries()){
  assert.ok(at<end&&(!i||at>lines[i-1][0]));
  assert(fs.statSync(path.join(src,'voices',key+'.mp3')).size>1000);
  EdenVoices.lines[key]={speaker:'ЭВА',text:key};
 }
 let done=0;
 const options={renderer,low:true,calm:id==='signal',sound:false,done(skipped){done++;assert(!skipped)}};
 assert(EdenReel.play(id,options));assert(!EdenReel.play(id,options));assert.equal(hud.style.visibility,'hidden');
 for(let i=0;i<end*5+5;i++)advance(200);
 assert.equal(done,1);assert(!EdenReel.active);assert.equal(hud.style.visibility,'visible');
 assert.equal(renderer.toneMappingExposure,1.4);assert(renderer.shadowMap.enabled);assert.equal(callbacks.size,0);assert.equal(events.size,0);
 console.log('PASS',name);
}
assert(EdenReel.play('signal',{renderer,low:true}));
const relay=elements.at(-1);assert.equal(relay.src,'films/relay.mp4');assert(relay.muted);relay.onplaying();relay.currentTime=2;advance(200);assert.equal(spoken.at(-1),"mayakEndSignal");assert(EdenReel.active);relay.onended();
assert.equal(callbacks.size,0);
for(const ext of ['webm','mp4']){
 let done=0;
 EdenReel.play('log',{renderer,low:true,source:'movie.'+ext,done(skip){assert(skip);done++}});
 const movie=elements.at(-1);assert.equal(movie.tag,'video');
 if(ext==='mp4'){let before=renders;movie.onerror();advance(120);assert(renders>before)}
 EdenReel.skip();EdenReel.skip();assert.equal(done,1);assert.equal(callbacks.size,0);
}
for(const name of ['index','cinema','mayak-epilogue','other-world','genesis-archive','night-city','genesis','echo-arenas','capsule-complex','evacuation-finale','orion-expedition']){
 const source=fs.readFileSync(path.join(src,name+'.html'),'utf8');
 for(const [,file] of source.matchAll(/<script src="([^"?]+)/g))assert(fs.existsSync(path.join(src,file)),file);
 for(const [,js] of source.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(js);
}
console.log('PASS equipment, sector visibility, six timelines, restore, skip, video dispatch, fallback and page references');
