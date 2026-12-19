const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../dist/vendor/three.min.js');const reads=n=>fs.readFileSync(require('node:path').join(__dirname,'../dist',n),'utf8');
class Renderer{setSize(){}setPixelRatio(){}render(){}}
class Loader{load(){return new T.Texture();}}
const el=()=>({style:{},hidden:false,classList:{toggle(){},remove(){}},attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},handlers:{},addEventListener(k,v){this.handlers[k]=v},getBoundingClientRect:()=>({left:0,top:0,width:116,height:116}),requestPointerLock(){},getContext(){return new Proxy({},{get:(a,k)=>a[k]??(k==='createImageData'?((w,h)=>({data:new Uint8ClampedArray(w*h*4)})):(k==='createRadialGradient'||k==='createLinearGradient')?()=>({addColorStop(){}}):()=>{})})},replaceChildren(...e){this.children=e},appendChild(o){this.children.push(o)},append(...o){this.children.push(...o)}});
const C=require('../dist/command-deck.js');
const command={format:1,data:{phase:'received',terminals:['west','east','lower'],defeated:C.waveSpawns.flat().map(n=>n.id),hp:85,credits:11}};
const make=(done=true,saved=null,denyDescentWrites=false)=>{
 const ids={},events={},doc={getElementById(id){return ids[id]??=el()},createElement:el,createTextNode:t=>({textContent:t}),addEventListener(k,v){events[k]=v},exitPointerLock(){}};
 const store=new Map([['eden-command-01',JSON.stringify(done?command:null)],['eden-sound','off']]);
 if(saved!==null)store.set('eden-descent-01',JSON.stringify(saved));
 let frame,stamp=0,timers=[];
 const navigations=[],errors=[];
 const ctx={THREE:{...T,WebGLRenderer:Renderer,TextureLoader:Loader},document:doc,console:{...console,error:(...args)=>errors.push(args)},location:{assign(url){navigations.push(url);}},matchMedia:q=>({matches:q.includes('coarse')}),innerWidth:844,innerHeight:390,devicePixelRatio:2,navigator:{getGamepads:()=>[]},
 localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(denyDescentWrites&&k==='eden-descent-01')throw new Error('QA: write denied');store.set(k,v);}},addEventListener(k,v){events[k]=v},requestAnimationFrame:f=>{frame=f},setTimeout:f=>timers.push(f)};
 ctx.window=ctx;
 for(const n of ['player-motion','deck-controls','engineering-deck','atlas-09','command-deck','command-orbit','descent-route','descent-capsule','descent-art'])vm.runInNewContext(reads(n+'.js'),ctx);
 vm.runInNewContext(reads('descent.js').replace('})(window,document);','host.inspect=()=>({cam,stage,world,mode,active,flight,target,yaw,now,layouts});})(window,document);'),ctx);
 return {ctx,ids,doc,store,events,navigations,errors,allowWrites(){denyDescentWrites=false;},advance(n=1){for(let i=0;i<n;i++){frame(stamp+=25);const wait=timers.splice(0);wait.forEach(f=>f());}}};
};
assert(make(false).ids.start.hidden);
const m=make(true);const {ctx,ids,events,store}=m;
ids.start.onclick();m.advance(5);let q=ctx.inspect();assert.equal(q.mode,'hangar');
const p=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,pointerType:'touch'});
ids.stick.onpointerdown(p(1,58,18));ids.view.onpointerdown(p(2,440,92));ids.view.onpointermove(p(2,475,99));m.advance(14);
q=ctx.inspect();assert(q.cam.position.z<2.8&&q.yaw<0);
ids.stick.handlers.lostpointercapture(p(1,58,18));events.pointercancel(p(2,475,99));
const [x,z]=q.layouts.hangar.anchors.capsule;q.cam.position.set(x,1.68,z);m.advance(8);assert.equal(ctx.inspect().target,'capsule');ids.use.onclick();assert.equal(ctx.inspect().mode,'seated');
assert(ids.launch.disabled);m.advance(40);assert(!ids.launch.disabled);ids.launch.onclick();
m.advance(200);assert.equal(ctx.inspect().mode,'flight');assert(q.stage.shot().elapsed>4);
ids.pauseFlight.onclick();assert.equal(ctx.inspect().mode,'paused');const t=q.stage.shot().elapsed;m.advance(12);assert.equal(q.stage.shot().elapsed,t);
ids.start.onclick();m.advance(8);assert.equal(ctx.inspect().mode,'flight');
const flying=JSON.parse(store.get('eden-descent-01'));assert.equal(flying.data.phase,'flight');
const restarted=make(true,flying);restarted.ids.start.onclick();assert.equal(restarted.ctx.inspect().mode,'seated');
m.advance(1300);assert.equal(ctx.inspect().mode,'landing');
const [rx,rz]=ctx.inspect().layouts.landing.anchors.checkIn;q.cam.position.set(rx,1.68,rz);m.advance(7);ids.use.onclick();
assert(q.stage.save().logged);assert(/Станция 07/.test(ids.logTitle.textContent));ids.closeLog.onclick();
const rel=make(true,JSON.parse(store.get('eden-descent-01')));rel.ids.start.onclick();rel.advance(3);assert.equal(rel.ctx.inspect().mode,'landing');
restarted.advance(40);restarted.ids.launch.onclick();restarted.ids.skipFlight.onclick();restarted.advance(2);assert.equal(restarted.ctx.inspect().stage.stage(),'landed');
console.log('PASS descent UI: checkpoint gate, mobile movement, boarding, launch, pause, complete descent, skip and landing log restore.');

// №002: use real key handlers, movement, collision, interaction and scene gating.
// Only the render surface and navigation are mocked. Inputs and saves are isolated.
function walk(m,x,z){
 const p=m.ctx.inspect().cam.position;
 for(const [axis,to,negative,positive] of [['x',x,'KeyA','KeyD'],['z',z,'KeyW','KeyS']]){
  const dir=to<p[axis]?-1:1,code=dir<0?negative:positive;
  m.events.keydown({code,preventDefault(){}});
  for(let n=0;n<550&&(to-p[axis])*dir>.08;n++)m.advance();
  m.events.keyup({code});
  assert(Math.abs(to-p[axis])<.17,'blocked station route at '+p.toArray().join(',')+' walking to '+x+','+z);
 }
}
function freshLanding(m){
 m.ids.start.onclick();m.advance(5);
 walk(m,0,-20.3);assert.equal(m.ctx.inspect().target,'capsule');m.ids.use.onclick();
 m.advance(40);m.ids.launch.onclick();m.ids.skipFlight.onclick();m.advance(3);
 assert.equal(m.ctx.inspect().mode,'landing');
}
function paths(m){
 const {cam,layouts}=m.ctx.inspect();
 assert.equal(cam.position.x,2.86);assert.equal(cam.position.z,5.2);
 const port=layouts.landing;
 for(const z of [-5,-11]){assert(port.pass(0,z));assert(!port.pass(2.35,z));}
 assert(!port.pass(0,-18.7),'the terminal is solid: use side lane instead of walking through it');
 walk(m,2.86,-2);walk(m,0,-2);walk(m,0,-16.7);m.advance(5);
 assert.equal(m.ctx.inspect().target,'checkIn');
}
function toCity(m){
 walk(m,1.9,-16.7);walk(m,1.9,-21.95);walk(m,1.2,-21.95);m.advance(5);
 assert.equal(m.ctx.inspect().target,'city');
 m.ids.use.onclick();
}
function loadCity(m){
 const ids={},events={},doc={getElementById(id){return ids[id]??=el()},createElement:el,createTextNode:t=>({textContent:t}),addEventListener(k,v){events[k]=v},exitPointerLock(){}};
 ids.arrivalBack=el();ids.arrivalBack.href='descent.html';
 let raf;
 const ctx={...m.ctx,document:doc,requestAnimationFrame:f=>{raf=f;},addEventListener(k,v){events[k]=v}};
 ctx.window=ctx;
 for(const f of ['breach-cue.js','campaign-route.js','night-city-route.js','night-city-gallery.js','night-city-art.js','night-city-weather.js','night-city-encounter.js','night-city-nav.js','night-city-hostile.js','night-city-fauna.js','night-city-combat.js','night-city.js'])
  vm.runInNewContext(reads(f).replace('})(window,document);','host.cityProbe=()=>({mode,cam,ready});})(window,document);'),ctx,{filename:f});
 return {ctx,ids,run(){ids.start.onclick();raf?.(25);return ctx.cityProbe();}};
}
const fresh=make();freshLanding(fresh);paths(fresh);toCity(fresh);
assert.match(fresh.ids.logTitle.textContent,/Городской шлюз/);assert.deepEqual(fresh.navigations,[]);
fresh.ids.closeLog.onclick();walk(fresh,1.9,-21.95);walk(fresh,1.9,-16.7);walk(fresh,0,-16.7);fresh.advance(5);
assert.equal(fresh.ctx.inspect().target,'checkIn');
fresh.ids.use.onclick();fresh.ids.closeLog.onclick();toCity(fresh);
assert.deepEqual(fresh.navigations,['night-city.html']);assert.equal(JSON.parse(fresh.store.get('eden-descent-01')).data.phase,'logged');
const firstCity=loadCity(fresh);assert.equal(firstCity.ids.start.hidden,false);
let entered=firstCity.run();assert.equal(entered.mode,'play',String(fresh.errors[0]?.[0]?.stack));assert(entered.cam);assert.equal(fresh.errors.length,0);
const reload=make(true,JSON.parse(fresh.store.get('eden-descent-01')));
reload.ids.start.onclick();reload.advance(3);paths(reload);toCity(reload);
assert.deepEqual(reload.navigations,['night-city.html']);
entered=loadCity(reload).run();assert.equal(entered.mode,'play');assert.equal(reload.errors.length,0);
console.log('PASS №002: clean and reloaded station saves reach night-city.html and start the city; both doorway collision checks and the landing requirement hold.');
const inMemory=make(true,{format:1,data:{phase:'landed',auditMarker:'preserve'}},true);
inMemory.ids.start.onclick();inMemory.advance(3);paths(inMemory);inMemory.ids.use.onclick();
assert.equal(inMemory.ids.landingRecovery.hidden,false);assert.equal(inMemory.ids.retryLanding.hidden,false);
assert.match(inMemory.ids.logTitle.textContent,/недоступна/);
assert.equal(inMemory.ctx.inspect().stage.save().logged,true,'in-memory checkpoint advances');
assert.equal(JSON.parse(inMemory.store.get('eden-descent-01')).data.phase,'landed','disk checkpoint does not advance');
inMemory.ids.closeLog.onclick();toCity(inMemory);assert.deepEqual(inMemory.navigations,[]);
assert.equal(inMemory.ids.landingRecovery.hidden,false);
inMemory.ids.restoreLanding.onclick();assert.equal(inMemory.ctx.inspect().mode,'landing');
assert.deepEqual(inMemory.ctx.inspect().cam.position.toArray(),[2.86,1.68,5.2]);
assert.match(inMemory.ids.objective.textContent,/Посадка не сохранена/);
paths(inMemory);inMemory.ids.use.onclick();inMemory.allowWrites();inMemory.ids.retryLanding.onclick();
assert.match(inMemory.ids.logTitle.textContent,/Станция 07/);assert.equal(inMemory.ids.landingRecovery.hidden,true);
inMemory.ids.closeLog.onclick();toCity(inMemory);
assert.deepEqual(inMemory.navigations,['night-city.html']);assert.equal(loadCity(inMemory).run().mode,'play');
assert.equal(JSON.parse(inMemory.store.get('eden-descent-01')).data.auditMarker,'preserve');
assert.equal(inMemory.errors.length,0);
inMemory.ids.pauseFlight.onclick();assert.equal(inMemory.ids.restorePause.hidden,false);
inMemory.ids.restorePause.onclick();assert.equal(inMemory.ctx.inspect().mode,'landing');
assert.deepEqual(inMemory.ctx.inspect().cam.position.toArray(),[2.86,1.68,5.2]);
const foreign={format:2,data:{phase:'landed',sentinel:'do not clobber'}};
const previous=make(true,foreign);freshLanding(previous);paths(previous);previous.ids.use.onclick();
assert.equal(previous.ids.landingRecovery.hidden,false);assert.equal(previous.ids.retryLanding.hidden,true);
previous.ids.closeLog.onclick();toCity(previous);
assert.deepEqual(JSON.parse(previous.store.get('eden-descent-01')),foreign);assert.deepEqual(previous.navigations,[]);
assert.match(reads('descent.html'),/href="expedition.html">НА «МАЯК»/);
assert.match(reads('night-city.html'),/href="descent.html">НА СТАНЦИЮ 07/);
console.log('PASS №003: failed writes and protected unknown saves do not send the player into a closed city. Retry, safe spawn, old data and both safe exits verified.');

const noCapsule=make(false),canonicalKey='eden-campaign-route-01';
noCapsule.store.set(canonicalKey,JSON.stringify({format:1,data:{phase:'mayak'}}));
assert.equal(loadCity(noCapsule).ids.start.hidden,true,'having reached Mayak does not unlock a direct city link');
noCapsule.store.set(canonicalKey,JSON.stringify({format:1,data:{phase:'earth'}}));
const canonCity=loadCity(noCapsule);
assert.equal(canonCity.ids.arrivalBack.href,'mayak-base.html');
assert.equal(canonCity.run().mode,'play');
assert(!noCapsule.store.has('eden-descent-01'));
assert.equal(firstCity.ids.arrivalBack.href,'descent.html');
console.log('PASS №004.4: recorded Mayak surface transfer works without a descent save; legacy arrival keeps its own return link.');

function loadMayak(m){
 const ids={},events={},doc={getElementById(id){return ids[id]??=el()},createElement:el,createTextNode:t=>({textContent:t}),addEventListener(k,v){events[k]=v},exitPointerLock(){}};
 let raf;
 const ctx={...m.ctx,document:doc,requestAnimationFrame:f=>{raf=f;},addEventListener(k,v){events[k]=v},Audio:class{pause(){} play(){return Promise.resolve()}}};
 ctx.window=ctx;
 for(const [,f] of reads('mayak-base.html').matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"/g)){
  if(f.startsWith('vendor/'))continue;
  vm.runInNewContext(reads(f).replace('})(window,document);','host.probeMayak=()=>({mode,cam,earlyVisit,target});})(window,document);'),ctx,{filename:f});
 }
 return {ctx,ids,run(){ids.start.onclick();raf?.(25);return ctx.probeMayak()},tick(t){raf?.(t)}};
}
const directBase=make(false),baseDenied=loadMayak(directBase);
assert.equal(baseDenied.ids.start.hidden,true);
directBase.store.set(canonicalKey,JSON.stringify({format:1,data:{phase:'mayak'}}));
const readyBase=loadMayak(directBase),runBase=readyBase.run();
assert.equal(runBase.mode,'play',String(directBase.errors[0]?.[0]?.stack));
assert(runBase.earlyVisit);
assert.equal(readyBase.ids.baseBack.href,'expedition.html?route=hangar0317');
const [bx,bz]=readyBase.ctx.EdenMayakRoute.targets.travel;
runBase.cam.position.set(bx,1.66,bz);for(let t=50;t<=250;t+=25)readyBase.tick(t);
assert.equal(readyBase.ctx.probeMayak().target,'travel');readyBase.ids.use.onclick();
const panel=readyBase.ids.logBody.children,transport=panel.flatMap(k=>k.children);
assert(transport.some(k=>k.href==='expedition.html?route=hangar0317'));
assert(!transport.some(k=>k.href==='genesis.html'||k.href==='east-hospital.html'));
const transfer=transport.find(k=>k.textContent==='ВЫЙТИ В ГОРОД / ЗЕМЛЯ');assert(transfer);
const oldPut=directBase.ctx.localStorage.setItem;
directBase.ctx.localStorage.setItem=(k,v)=>{if(k===canonicalKey)throw Error('test denied write');return oldPut(k,v);};
transfer.onclick();assert(panel.some(k=>k.textContent?.includes('Не удалось сохранить переход')&&!k.hidden));
assert.equal(JSON.parse(directBase.store.get(canonicalKey)).data.phase,'mayak');
directBase.ctx.localStorage.setItem=oldPut;transfer.onclick();
assert.equal(readyBase.ctx.location.href,'night-city.html');
assert.equal(JSON.parse(directBase.store.get(canonicalKey)).data.phase,'earth');
assert.equal(loadCity(directBase).run().mode,'play');
assert.equal(directBase.errors.length,0);
console.log('PASS №004.4: original Mayak transport station is usable before the hospital, saves before departure, and reports blocked saves without switching scenes.');
