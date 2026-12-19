const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../dist/vendor/three.min.js'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'../dist/',f),'utf8');
const elements={},storage=new Map(),assets=new Set();
function node(){
 return {hidden:true,style:{setProperty(){}},classList:{toggle(){}},setAttribute(){},addEventListener(){},focus(){},click(){this.onclick()},getContext(){return null},showModal(){this.open=true},close(){this.open=false}};
}
const el=id=>elements[id]??=node();
const samples=[node(),node(),node()];
el('edenEntry').querySelector=el;
el('lightStage').querySelectorAll=()=>samples;
const host={
 URLSearchParams,document:{getElementById:el},location:{search:''},addEventListener(){},removeEventListener(){},
 matchMedia:()=>({matches:false}),setTimeout:(fn,delay)=>setTimeout(fn,delay===4500?500:1),clearTimeout,
 localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
 Image:class {set src(p){
  assert(fs.existsSync(path.join(__dirname,'../dist/',p)),p);assets.add(p);
  queueMicrotask(()=>this.onload?.());
 }async decode(){}}
};
host.window=host;
vm.runInNewContext(src('eden-entry.js'),host);
const app=host.EdenEntry;
const saved='eden-display-light-v1';
(async()=>{
 let starts=0;const start=()=>++starts;
 const first=app.enter(start);el('abortLoad').click();await first;
 assert(!app.active());assert(!el('menu').inert);assert.equal(starts,0);
 await app.enter(start);assert.equal(starts,0);
 assert.equal(assets.size,9);assert.equal(el('sceneProgress').value,9);
 assert(!el('lightStage').hidden);assert.equal(app.curve,1);
 assert.equal(samples[1].style.color,'rgb(15,17,19)');
 el('lightUp').click();el('cancelLight').click();assert.equal(storage.size,0);
 await app.enter(start,true);assert.equal(el('applyLight').textContent,'Продолжить');
 el('lightInput').value='100';el('lightInput').oninput();el('lightUp').click();el('applyLight').click();
 assert.equal(starts,1);assert.equal(storage.get(saved),'100');const bright=app.curve;
 assert(bright<1);el('applyLight').click();assert.equal(starts,1);
 el('setLight').click();assert.equal(el('lightInput').value,'100');
 app.handlePad({left:true});assert.equal(el('lightInput').value,'98');
 el('lightInput').value='0';el('lightInput').oninput();app.handlePad({accept:true});
 const dark=app.curve;assert(dark>1);assert.equal(starts,1);
 el('setLight').click();el('resetLight').click();app.handlePad({accept:true});assert.equal(app.curve,1);
 assert.deepEqual([...storage.keys()],[saved]);assert.equal(starts,1);
 console.log('PASS 9 preflight assets, aborted loads, no early starts, preview, resume, controller, persistence and reset.');
 vm.runInNewContext(src('art.js'),host);
 const world=new T.Scene(),eye=new T.PerspectiveCamera();
 let frame=null,passes=0;
 const r={setRenderTarget(){},render(scene){passes++;if(scene!==world)frame=scene.children[0].material}};
 const post=host.EdenArt.post(T,r);post.size(844,390);
 post.render(world,eye,'low');assert.equal(passes,1);assert.equal(frame,null);
 for(const q of ['low','medium','high'])for(const gamma of [dark,bright]){
  post.render(world,eye,q,0,0,null,gamma);assert.equal(frame.uniforms.displayPower.value,gamma);
  assert.equal(frame.uniforms.directLight.value,q==='low'?1:0);
  assert.match(frame.fragmentShader,/return pow\(clamp\(col,0\.,1\.\),vec3\(displayPower\)\)/);
 }
 assert(src('index.html').includes('window.EdenEntry?.curve??1'));
 post.dispose();console.log('PASS neutral direct render and calibrated Three.js output for low, medium and high presets.');
})().catch(err=>{console.error(err);process.exitCode=1});
