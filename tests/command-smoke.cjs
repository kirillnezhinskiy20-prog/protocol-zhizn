const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../dist/vendor/three.min.js');const reads=n=>fs.readFileSync(require('node:path').join(__dirname,'../dist',n),'utf8');
class Renderer{setSize(){}setPixelRatio(){}render(){}}
class Loader{load(){return new T.Texture();}}
const el=()=>({style:{},hidden:false,classList:{toggle(){},remove(){}},attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},handlers:{},addEventListener(k,v){this.handlers[k]=v},getBoundingClientRect:()=>({left:0,top:0,width:116,height:116}),requestPointerLock(){},getContext(){return new Proxy({},{get:(a,k)=>a[k]??((k==='createRadialGradient'||k==='createLinearGradient')?()=>({addColorStop(){}}):()=>{})})},replaceChildren(...e){this.children=e},appendChild(o){this.children.push(o)},append(...o){this.children.push(...o)}});
const chemical={format:1,data:{found:true,mounted:true,completed:true,realLattice:true,anomalyLattice:true,near:true,baseline:true,trials:['salt','sugar'].flatMap(species=>[20,50].map(temperature=>({species,temperature,water:5,input:15})))}};
const make=(done=true,saved=null)=>{
 const ids={},events={},doc={getElementById(id){return ids[id]??=el()},createElement:el,createTextNode:t=>({textContent:t}),addEventListener(k,v){events[k]=v},exitPointerLock(){}};
 const store=new Map([['eden-prologue-save',JSON.stringify({chapterProtocol:true,knifeFound:true})],['eden-engineering-01',JSON.stringify({format:1,data:{phase:'departed',credits:9}})],['eden-resonance-01',JSON.stringify(done?chemical:null)],['eden-sound','off'],['eden-command-01',JSON.stringify(saved)]]);
 let frame,stamp=0,timers=[];
 const ctx={THREE:{...T,WebGLRenderer:Renderer,TextureLoader:Loader},document:doc,console,matchMedia:q=>({matches:q.includes('coarse')}),innerWidth:844,innerHeight:390,devicePixelRatio:2,navigator:{getGamepads:()=>[]},
 localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},addEventListener(k,v){events[k]=v},requestAnimationFrame:f=>{frame=f},setTimeout:f=>timers.push(f)};
 ctx.window=ctx;
 for(const n of ['player-motion','checkpoints','deck-controls','equipment','creatures','engineering-deck','engineering-encounter','atlas-09','resonance-lab','command-deck','command-orbit','command-art','command-arena'])vm.runInNewContext(reads(n+'.js'),ctx);
 vm.runInNewContext(reads('command.js').replace('})(window,document);','host.inspect=()=>({cam,state,sim,mode,world,target,yaw,deck});})(window,document);'),ctx);
 return {ctx,ids,doc,store,events,advance(n=1){for(let i=0;i<n;i++){frame(stamp+=25);const wait=timers.splice(0);wait.forEach(f=>f());}}};
};
assert(make(false).ids.start.hidden);
const m=make(true);const {ctx,ids,events,store}=m;
ids.start.onclick();m.advance(5);let q=ctx.inspect();assert.equal(q.mode,'run');assert.equal(q.state.terminals.length,0);
const p=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,pointerType:'touch'});
ids.stick.onpointerdown(p(1,58,18));ids.view.onpointerdown(p(2,440,92));ids.view.onpointermove(p(2,475,99));ids.fire.onpointerdown(p(3,700,400));m.advance(14);
q=ctx.inspect();assert(q.cam.position.z<2.8&&q.yaw<0);assert(q.state.energy<32);
ids.stick.handlers.lostpointercapture(p(1,58,18));events.pointercancel(p(2,475,99));ids.fire.handlers.pointerup(p(3,700,400));
for(const id of ['west','east','lower']){
 const [x,z]=q.deck.stations[id];q.cam.position.set(x,1.68+q.deck.terrain(x,z),z);m.advance(8);assert.equal(ctx.inspect().target,id);ids.use.onclick();
}
assert.equal(ctx.inspect().state.phase,'arming');
ids.pause.onclick();assert.equal(ctx.inspect().mode,'paused');ids.start.onclick();m.advance(110);assert.equal(ctx.inspect().state.phase,'fight');
const co=ctx.EdenCommandDeck;
const saved={format:1,data:{phase:'signal',terminals:['west','east','lower'],defeated:co.waveSpawns.flat().map(x=>x.id),hp:85,credits:11}};
const r=make(true,saved);r.ids.start.onclick();r.advance(5);const s=r.ctx.inspect();
s.cam.position.set(0,1.68,-54.1);r.advance(6);assert.equal(r.ctx.inspect().target,'contact');r.ids.use.onclick();assert.equal(r.ctx.inspect().mode,'radio');
assert(r.ids.radioSave.hidden);r.ids.radioPlay.onclick();assert.match(r.ids.receiveLine.children[1].textContent??'',/./);
r.ids.radioTranscript.onclick();assert(!r.ids.radioSave.hidden&&r.ids.transcript.children.length===4);r.ids.radioSave.onclick();
assert(r.ctx.inspect().state.signal&&r.ids.radioSave.hidden);
r.ids.radioClose.onclick();r.advance();assert.equal(r.ctx.inspect().mode,'run');assert(!r.ids.radioLog.hidden);
assert(JSON.parse(r.store.get('eden-command-01')).data.signal);
console.log('PASS command UI: protected entry, simultaneous mobile movement/look/fire, console sequence, wave, accessible radio and saved coordinates.');
