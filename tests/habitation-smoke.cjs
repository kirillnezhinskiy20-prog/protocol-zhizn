const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../dist/vendor/three.min.js');const reads=n=>fs.readFileSync(require('node:path').join(__dirname,'../dist',n),'utf8');
class Renderer{setSize(){}setPixelRatio(){}render(){}}
const el=()=>({style:{},hidden:false,classList:{toggle(){},remove(){}},attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},handlers:{},addEventListener(k,v){this.handlers[k]=v},getBoundingClientRect:()=>({left:0,top:0,width:116,height:116}),requestPointerLock(){},getContext(){return new Proxy({},{get:(a,k)=>a[k]??((k==='createRadialGradient'||k==='createLinearGradient')?()=>({addColorStop(){}}):()=>{})})},replaceChildren(...e){this.children=e},appendChild(o){this.children.push(o)}});
const make=(done=true,saved=null,rs=null)=>{
 const ids={},events={},doc={getElementById(id){return ids[id]??=el()},createElement:el,createTextNode:el,addEventListener(k,v){events[k]=v},exitPointerLock(){}};
 const store=new Map([['eden-engineering-01',JSON.stringify({format:1,data:{phase:done?'departed':'cleared'}})],['eden-sound','off'],['eden-habitation-01',JSON.stringify(saved)],['eden-resonance-01',JSON.stringify(rs)]]);
 let frame,stamp=0;
 const ctx={THREE:{...T,WebGLRenderer:Renderer},document:doc,console,matchMedia:q=>({matches:q.includes('coarse')}),innerWidth:844,innerHeight:390,devicePixelRatio:2,navigator:{getGamepads:()=>[]},
 localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},addEventListener(k,v){events[k]=v},requestAnimationFrame:f=>{frame=f}};
 ctx.window=ctx;
 for(const n of ['player-motion','engineering-deck','engineering-encounter','atlas-09','habitation-deck','habitation-art','habitation-film','resonance-lab','resonance-crystal','resonance-panel'])vm.runInNewContext(reads(n+'.js'),ctx);
 vm.runInNewContext(reads('habitation.js').replace('})(window,document);','host.inspect=()=>({cam,state,mode,world,film,layout,shownFrame,a,target,yaw,clock:now,resonance});})(window,document);'),ctx);
 return {ctx,ids,doc,store,events,advance(n=1){for(let i=0;i<n;i++)frame(stamp+=25);}};
};
assert(make(false).ids.start.hidden,'unfinished Engineering does not allow access');
const m=make();const {ctx,ids,events,store}=m;
ids.start.onclick();m.advance(5);let s=ctx.inspect();assert.equal(s.mode,'game');assert.equal(ids.objective.textContent,'Найти запись камеры наблюдения 04');
const p=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,pointerType:'touch'});
ids.stick.onpointerdown(p(1,58,18));ids.view.onpointerdown(p(2,440,92));ids.view.onpointermove(p(2,470,97));
m.advance(30);s=ctx.inspect();assert(s.cam.position.z<2.1&&s.yaw<0);assert(s.a.z<4.7);
ids.stick.handlers.lostpointercapture(p(1,58,18));ids.view.handlers.lostpointercapture(p(2,470,97));
const station=id=>{
 const q=ctx.inspect().layout.stations[id];
 ctx.inspect().cam.position.set(q.x,1.68,q.z);m.advance(6);assert.equal(ctx.inspect().target,id);ids.use.onclick();
};
station('family');assert.match(ids.readTitle.textContent,/Семейный/);ids.closeRead.onclick();
station('film');assert.equal(ctx.inspect().mode,'film');assert(ids.archiveFilm.disabled);
ids.filmAfter.onclick();assert.equal(ctx.inspect().shownFrame,185);assert(ids.archiveFilm.disabled);
assert(!ctx.inspect().film.cluster.visible);ids.filmBefore.onclick();assert(ctx.inspect().film.cluster.visible);assert(!ids.archiveFilm.disabled);
ids.timeline.oninput({target:{value:'143'}});assert(!ids.gap.hidden);assert.match(ids.filmTime.textContent,/03:17:00/);
ids.archiveFilm.onclick();assert(ids.archiveFilm.disabled);
assert(JSON.parse(store.get('eden-habitation-01')).data.items.includes('film'));
ids.closeFilm.onclick();assert.equal(ctx.inspect().mode,'game');m.advance(5);assert.match(ids.objective.textContent,/Запись 03:17 сохранена/);
ids.journal.onclick();assert.equal(ids.readBody.children[0].children.length,2);ids.closeRead.onclick();
ids.pause.onclick();assert.equal(ctx.inspect().mode,'paused');ids.start.onclick();m.advance();
const restored=make(true,JSON.parse(store.get('eden-habitation-01')));restored.ids.start.onclick();restored.advance(4);assert.match(restored.ids.objective.textContent,/сохранена/);
assert(restored.ctx.inspect().state.data().items.includes('family'));
console.log('PASS habitation UI: locked entry, touch look and move, Atlas companion, room clue, physical CCTV action, 03:17 gap and saved journal restore.');

const chemical=make(true,{format:1,data:{items:['film'],heard:[]}});chemical.ids.start.onclick();chemical.advance(5);
let cs=chemical.ctx.inspect();
assert(cs.layout.archiveOpen&&cs.layout.pass(0,-46));
function at(id){
 const p=cs.layout.stations[id];cs.cam.position.set(p.x,1.68,p.z);chemical.advance(8);assert.equal(chemical.ctx.inspect().target,id);chemical.ids.use.onclick();
}
at('pickup');assert(chemical.ctx.inspect().resonance.data().found);chemical.ids.closeRead.onclick();
at('resonance');assert.equal(chemical.ctx.inspect().mode,'resonance');
assert(chemical.ctx.inspect().resonance.data().mounted);chemical.ids.closeResonance.onclick();
cs.cam.position.set(1.33,1.68,-47.6);chemical.advance(8);assert.match(chemical.ids.s01Read.textContent,/ФОНОВЫЙ/);chemical.ids.s01Read.onclick();chemical.ids.closeRead.onclick();
cs.cam.position.set(1.33,1.68,-50.09);chemical.advance(8);assert.match(chemical.ids.s01Read.textContent,/ВБЛИЗИ/);chemical.ids.s01Read.onclick();chemical.ids.closeRead.onclick();
assert(chemical.ctx.inspect().resonance.status().optical);
assert(JSON.parse(chemical.store.get('eden-resonance-01')).data.near);
console.log('PASS resonance integration: archived footage releases physical gate; C-01 pickup, mounting and both movement-based optical controls persist.');
