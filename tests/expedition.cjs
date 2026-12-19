const assert=require('node:assert/strict');
require('../dist/expedition-world.js');require('../dist/expedition.js');
const {layout,pass,baseTarget,raidTarget}=EdenExpeditionWorld;
const balance=EdenExpedition.supplyBalance;
assert.equal(balance(EdenExpedition.initial()),0);
assert.equal(balance({complete:true,cityArchive:true,cityLog:true,vaultCore:true,gearCell:true,gearKit:true}),4);
assert.equal(balance({cityWater:true,cityGarden:true,citySignal:true}),0,'school science cannot be repeated for credits');
assert.equal(balance({gearCell:true}),0,'malformed legacy balance never exposes a negative amount');
function reach(mode,closed,key,from){
 const g=layout(mode),start=from||g.spawn,p=start.map(v=>v*2),queue=[p],seen=new Set([p.join(',')]),to=g.targets[key];
 for(let i=0;i<queue.length;i++){
  const [x,z]=queue[i];if(Math.abs(x/2-to[0])<1.6&&Math.abs(z/2-to[1])<1.6)return true;
  for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]]){const px=x+a,pz=z+b,k=[px,pz].join(',');if(!seen.has(k)&&pass(g,px/2,pz/2,closed)){seen.add(k);queue.push([px,pz]);}}
 }
 return false;
}
for(const id of Object.keys(baseTarget))assert(reach('base',false,id),'base '+id+' is reachable');
for(const id of ['token','record','lab','return','supply'])assert(reach('raid',true,id),'raid '+id+' is reachable');
for(const id of ['chem','artifact','secret']){assert(!reach('raid',true,id),'gated '+id);assert(reach('raid',false,id),'open '+id);}
const state=EdenExpedition.initial(),next=EdenExpedition.next;
assert.equal(next(state,'base'),'brief');state.briefed=true;assert.equal(next(state,'base'),'portal');
for(const id of ['token','record','lab','chem','artifact']){assert.equal(next(state,'raid'),id);state[id]=true;}
assert.equal(EdenExpedition.hangarNext({...state,chem:false,artifact:true}),'chem','legacy anchor without conductivity does not skip the required test');
assert.equal(EdenExpedition.hangarNext(state),'return','beacon is offered after every required Hangar action');
assert.equal(next(state,'raid'),'return');assert.equal(next(state,'base'),'array');
assert.equal(state.secret,false,'optional secret never required');
state.complete=true;assert.equal(next(state,'base'),'portal');
for(const id of ['cassette','transp','return','supply'])assert(reach('dome',true,id),'dome '+id+' is reachable');
assert(!reach('dome',true,'prism'),'dome quarantine cannot be bypassed');
assert(reach('dome',false,'prism'),'dome prism accessible after lab');
const {navigation,segment}=EdenExpeditionWorld;
function checkGuide(mode,start,target,closed){
 const g=layout(mode),plan=navigation(g,target,closed)(...start);
 assert(plan.length>0,mode+' '+target+' has a clear guide');
 let [x,z]=start;
 for(const p of plan){assert(segment(g,x,z,...p,closed),'guide lines cannot cross a wall');[x,z]=p;}
 assert.deepEqual([x,z],EdenExpeditionWorld.approach(g,target).slice(0,2),'guide ends at the accessible approach');
 return plan;
}
const physicalBase=layout('base');
for(const [id,p] of Object.entries(baseTarget)){
 assert(!pass(physicalBase,p[0],p[1]),id+' solid center');
 const path=checkGuide('base',physicalBase.spawn,id,false);
 const [x,z]=path.at(-1);
 assert(pass(physicalBase,x,z),id+' accessible interaction approach');
 assert(Math.hypot(x-p[0],z-p[1])<2.6,id+' approach is inside the interaction radius');
}
for(const b of physicalBase.fixtures){
 for(const w of physicalBase.walls){
  assert(Math.abs(b.x-w.x)>=(b.w+w.w)/2 || Math.abs(b.z-w.z)>=(b.d+w.d)/2,'no prop buried in architectural blocks');
 }
}
assert(!segment(physicalBase,-5,8,-5,4,false),'route cannot cut through the communications table');
assert(segment(physicalBase,-7,8,-7,4,false),'route around the table is clear');
assert(layout('raid').fixtures.length===0,'no incidental changes to expedition movement');
const openCity=layout('city');
assert.equal(openCity.walls.length,16,'open district includes the twelve adapted city blocks and a perimeter');
assert.equal(openCity.gate,null);
for(const side of [-1,1]){
 const walk=[[0,4],[side*22,4],[side*22,-50],[0,-50],[0,4]];
 for(let i=1;i<walk.length;i++)assert(segment(openCity,...walk[i-1],...walk[i],true),'both block-side routes link back to the landing even without a story unlock');
}
for(const id of Object.keys(openCity.targets)){
 checkGuide('city',openCity.spawn,id,false);
 checkGuide('city',EdenExpeditionWorld.approach(openCity,id).slice(0,2),'return',false);
}
const cityBeds=openCity.fixtures.filter(o=>!o.id);
assert.equal(cityBeds.length,2,'two solid raised rows mark the experiment garden');
for(const bed of cityBeds){
 assert(!pass(openCity,bed.x,bed.z));
 for(const wall of openCity.walls){
  assert(Math.abs(bed.x-wall.x)>=(bed.w+wall.w)/2||Math.abs(bed.z-wall.z)>=(bed.d+wall.d)/2,'raised row does not run into a city structure');
 }
}
assert(segment(openCity,33.825,-35.3,33.825,-41.6,false),'a gap between the rows can be walked');
assert(segment(openCity,23.8,-34.2,23.8,-41.6,false),'the existing east sidewalk remains open');
const chase=EdenExpeditionWorld.cityPursuit(openCity);
assert.deepEqual(chase.next(0,4,0,-10),[0,-10],'clear street uses a direct approach');
assert.equal(chase.rebuilds,0,'straight pursuit does not build the grid search');
assert.equal(chase.next(NaN,4,0,-10),null);
for(const side of [-1,1]){
 let x=side*3,z=-6;
 const tx=side*15,tz=-6;
 assert(!segment(openCity,x,z,tx,tz,false),'the city block interrupts the direct path');
 let detour=false;
 for(let moves=0;moves<160&&Math.hypot(tx-x,tz-z)>.3;moves++){
  const p=chase.next(x,z,tx,tz);assert(p,'a creature gets a lawful corner to follow');
  const d=Math.hypot(p[0]-x,p[1]-z);assert(d>.025,'path must advance');
  const distance=Math.min(.29,d);
  const nx=x+(p[0]-x)/d*distance,nz=z+(p[1]-z)/d*distance;
  assert(pass(openCity,nx,nz,false,.36),'the monster stays outside the solid building and equipment');
  x=nx;z=nz;if(Math.abs(z-tz)>3)detour=true;
 }
 assert(detour&&Math.hypot(tx-x,tz-z)<.31,'creature can round either city block; no wall-hugging deadlock');
}
assert.equal(chase.rebuilds,2,'many checks at a fixed goal share one reverse search per goal');
const six=layout('six');
assert(!segment(six,0,2,0,-23,false),'the pump blocks the direct path');
for(const [id] of Object.entries(six.targets)){
 checkGuide('six',six.spawn,id,false);
 for(const wall of six.walls){
  const f=six.fixtures.find(v=>v.id===id);
  assert(Math.abs(f.x-wall.x)>=(f.w+wall.w)/2||Math.abs(f.z-wall.z)>=(f.d+wall.d)/2,id+' not in wall');
 }
}
assert(segment(six,-6.5,0,-6.5,-24,false)&&segment(six,6.5,0,6.5,-24,false),'both pump galleries are walkable');
const vault=layout('vault');
assert(!segment(vault,0,2,0,-40,false),'center rack blocks a straight corridor');
for(const side of [-1,1]){
 const walk=[[0,2],[side*12,2],[side*12,-40],[0,-40]];
 for(let i=1;i<walk.length;i++)assert(segment(vault,...walk[i-1],...walk[i],false),'both archive galleries reach the back area');
}
for(const key of Object.keys(vault.targets)){
 checkGuide('vault',vault.spawn,key,false);
 checkGuide('vault',EdenExpeditionWorld.approach(vault,key).slice(0,2),'vaultExit',false);
}
for(const id of ['token','record','lab'])checkGuide('raid',[0,4],id,true);
for(const id of ['artifact','chem'])checkGuide('raid',[0,4],id,false);
for(const id of ['cassette','transp'])checkGuide('dome',[0,5],id,true);
checkGuide('dome',[0,5],'prism',false);
assert(checkGuide('raid',[-34,-16],'record',true).length>1,'detour around the side wall');
assert.deepEqual(navigation(layout('raid'),'artifact',true)(0,4),[],'no route through locked hangar gate');
assert.deepEqual(navigation(layout('dome'),'prism',true)(0,5),[],'no route through locked dome gate');
assert.deepEqual(navigation(layout('raid'),'secret',false)(0,4),[],'easter egg is not routed');
console.log('PASS portal layouts: base, three clues, locked lab gate, return and optional secret.');
const vm=require('node:vm'),fs=require('node:fs');
let frames=0,raf,resize,lastViewedCamera;
const Three = require('../dist/vendor/three.min.js');class Render{constructor(){this.domElement={addEventListener(){}}}setPixelRatio(){}setSize(){}render(_,camera){frames++;lastViewedCamera=camera}}
const make=()=>({children:[],style:{},textContent:'',classList:{toggle(){}},dataset:{},addEventListener(){},setAttribute(){},append(o){this.children.push(o)},replaceChildren(){this.children=[]},getContext(){return new Proxy({},{get:(o,k)=>o[k]??((k==='createLinearGradient'||k==='createRadialGradient')?()=>({addColorStop(){}}):()=>{})})}});
const ids={};const storage={};const doc={documentElement:{dataset:{}},getElementById(id){return ids[id]??=make()},createElement:make,addEventListener(){},querySelector(){return null}};
const sandbox={THREE:{...Three,WebGLRenderer:Render},innerWidth:390,innerHeight:844,navigator:{},document:doc,performance,requestAnimationFrame(f){raf=f},setTimeout(){},clearTimeout(){},matchMedia:()=>({matches:true}),addEventListener(name,fn){if(name==='resize')resize=fn},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},console};
sandbox.window=sandbox;for(const f of ['checkpoints.js','expedition-world.js','expedition.js'])vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../dist',f),'utf8').replace('if(host.document&&host.THREE&&W)install(host.document,host.THREE);',''),sandbox);
const bed=doc.getElementById('ambience');
bed.paused=true;bed.play=function(){this.paused=false;return Promise.resolve()};bed.pause=function(){this.paused=true};
const game=sandbox.EdenExpedition.install(doc,sandbox.THREE);
ids.audio.checked=true;ids.audio.onchange();
ids.play.onclick();assert.equal(game.zone(),'base');assert.equal(bed.src,'ambience/base.mp3');assert(!bed.paused);
ids.pause.onclick();assert(bed.paused);ids.play.onclick();assert(!bed.paused);
ids.ambientOn.checked=false;ids.ambientOn.onchange();assert(bed.paused);assert.equal(storage['eden-exp-ambient'],'off');
ids.ambientOn.checked=true;ids.ambientOn.onchange();assert(!bed.paused);assert.match(ids.guideText.textContent,/По маршруту/);
ids.guide.checked=false;ids.guide.onchange();assert(ids.guidance.hidden);
ids.guide.checked=true;ids.guide.onchange();assert(!ids.guidance.hidden);

// Static laboratory/map backdrops on the lowest preset; ordinary rendering resumes immediately.
ids.quality.value='low';ids.quality.onchange();raf(100);
game.mission('mix');raf(120);let heldFrameCount=frames;
raf(240);raf(360);assert.equal(frames,heldFrameCount,'open lab must not re-render its static backdrop');
resize();raf(480);assert.equal(frames,++heldFrameCount,'resizing redraws the backdrop once');
raf(600);assert.equal(frames,heldFrameCount);
ids.close.onclick();raf(720);assert.equal(frames,++heldFrameCount,'closing the laboratory resumes rendering');
ids.mapToggle.onclick();raf(840);heldFrameCount=frames;raf(960);assert.equal(frames,heldFrameCount,'map freezes backdrop in low mode');
ids.mapClose.onclick();raf(1080);
ids.quality.value='high';ids.quality.onchange();game.mission('mix');heldFrameCount=frames;raf(1200);raf(1320);assert.equal(frames,heldFrameCount+2,'cinematic mode retains animated backdrop');
ids.close.onclick();
console.log('PASS static low-quality base backdrop: lab/map, resize, close, and unchanged cinematic mode.');
const close=()=>ids.close.onclick(),choose=(x)=>{const b=ids.options.children.find(o=>o.textContent.includes(x));assert(b,x);b.onclick()};
ids.journal.onclick();assert.match(ids.modalText.innerHTML,/Записей пока нет/);assert.doesNotMatch(ids.modalText.innerHTML,/Лера|Ангар|Купол/);close();
game.mission('portal');assert.match(ids.modalText.innerHTML,/столу связи/);close();
game.mission('brief');choose('Принять');assert(game.getState().briefed);
game.mission('portal');choose('Перейти');assert.equal(game.zone(),'raid');assert.equal(bed.src,'ambience/raid.mp3');assert(!bed.paused);
game.mission('token');choose('Забрать');game.mission('record');choose('Забрать');
ids.journal.onclick();assert.match(ids.modalText.innerHTML,/Жетон инженера/);assert.match(ids.modalText.innerHTML,/Буфер переговоров/);assert.doesNotMatch(ids.modalText.innerHTML,/Фазовый якорь|Аварийная кассета|Тихий купол/);close();
game.mission('lab');choose('Довериться');assert(!game.getState().lab);assert(ids.modalText.children.length>0);choose('Сравнить');assert(game.getState().lab);close();
game.mission('artifact');assert.match(ids.modalText.innerHTML,/проводимости/);close();
game.mission('chem');choose('Только Б');assert(!game.getState().chem);
choose('Б с В');choose('точно поваренная соль');assert(!game.getState().chem);
choose('состав не установлен');assert(game.getState().chem);assert.match(ids.modalText.innerHTML,/якорем/);close();
game.mission('chem');assert.match(ids.modalText.innerHTML,/не определяет/);assert.equal(ids.options.children.length,0);close();
game.mission('artifact');choose('Забрать');assert(game.getState().artifact);
game.mission('secret');assert.match(ids.modalText.innerHTML,/expedition-relic.jpg/);close();
game.mission('return');choose('Вернуться');assert.equal(game.zone(),'base');
game.mission('array');choose('Записать');assert(JSON.parse(storage['eden-expedition-1']).complete);
assert.equal(storage['eden-checkpoint-2089'],undefined);
delete state.chem;
assert.equal(next(state,'raid'),'return','old expedition with recovered artifact stays complete');
console.log('PASS portal progression: commands, wrong and right lab responses, secret, extraction and isolated save.');

game.mission('portal');choose('Ангар 03:17');assert.equal(game.zone(),'raid');
game.mission('return');choose('Вернуться');assert.equal(game.zone(),'base');
game.mission('portal');choose('Тихий купол');assert.equal(game.zone(),'dome');assert.equal(bed.src,'ambience/dome.mp3');assert(!bed.paused);
assert.equal(sandbox.EdenExpedition.next(game.getState(),'dome'),'cassette');
game.mission('transp');assert.match(ids.modalText.innerHTML,/аварийная кассета/);close();
game.mission('prism');assert.match(ids.modalText.innerHTML,/стенда испарения/);close();
game.mission('cassette');choose('Забрать кассету');
game.mission('transp');choose('прекратилась');assert(!game.getState().transp);
choose('потеряло меньше');assert(game.getState().transp);close();
game.mission('prism');choose('Забрать призму');assert(game.getState().prism);
game.mission('return');choose('Вернуться');assert.equal(game.zone(),'base');
assert.equal(sandbox.EdenExpedition.next(game.getState(),'base'),'array');
game.mission('array');choose('Сохранить карту');assert(JSON.parse(storage['eden-expedition-1']).domeComplete);
assert(JSON.parse(storage['eden-expedition-1']).complete,'first expedition remains complete');
ids.journal.onclick();
assert.match(ids.modalText.innerHTML,/Несовпадение дат/);
assert.match(ids.modalText.innerHTML,/Лаборатория O₂/);
assert.match(ids.modalText.innerHTML,/Стенд проводимости/);
assert.match(ids.modalText.innerHTML,/Стенд испарения/);
assert.match(ids.modalText.innerHTML,/Призма памяти/);
assert.doesNotMatch(ids.modalText.innerHTML,/Серый кот|экспонат 00|expedition-relic/);
close();
console.log('PASS journal: touch control, no unrecovered records or secret, two zones, science, existing save reload.');
console.log('PASS second dimension: unlock, routes, locked gate, transpiration feedback, prism, archive and first-route replay.');
const {creatureStep,creatureHit,archetypes}=EdenExpedition;
for(const kind of Object.keys(archetypes)){
 const tune=archetypes[kind],e={kind,phase:'hunt',hp:4,time:0};
 assert.notEqual(creatureStep(e,.10,1.4,false),'tell','no attack warning through a wall');
 assert.equal(creatureStep(e,.10,1.4,true),'tell');
 assert.equal(creatureStep(e,tune.wind*.5,1.4,true),'wind');
 assert.equal(creatureStep(e,tune.wind,1.4,false),'miss','new cover stops pending attack');
 assert.equal(creatureStep(e,tune.recover*2,1.4,true),'rest');
 assert.equal(creatureStep(e,.10,1.4,true),'tell');
 assert.equal(creatureStep(e,tune.wind*2,tune.reach+.6,true),'miss','exit radius avoids impact');
 creatureStep(e,tune.recover*2,1.4,true);
 assert.equal(creatureStep(e,.10,1.4,true),'tell');
 assert.equal(creatureStep(e,tune.wind*2,1.4,true),'impact');
 creatureStep(e,tune.recover*2,1.4,true);creatureStep(e,.10,1.4,true);
 assert.equal(creatureHit(e),false);
 assert.equal(e.phase,kind==='sentinel'?'wind':'recover');
 e.hp=1;assert.equal(creatureHit(e),true);
}
assert(archetypes.scuttler.speed>archetypes.sentinel.speed);
assert(archetypes.scuttler.wind<archetypes.sentinel.wind);
console.log('PASS fictional monster wind-up, attack window, cover, interruptions and recovery.');
for(const id of ['strip','spectra','return','supply'])assert(reach('relay',true,id),'relay '+id+' is reachable');
assert(!reach('relay',true,'core'),'relay gate cannot be bypassed');
assert(reach('relay',false,'core'),'third area core reachable after quiz');
for(const id of ['strip','spectra'])checkGuide('relay',[0,4],id,true);
checkGuide('relay',[0,4],'core',false);
game.mission('portal');choose('Слепой канал');assert.equal(game.zone(),'relay');
assert.equal(sandbox.EdenExpedition.next(game.getState(),'relay'),'strip');
game.mission('spectra');assert.match(ids.modalText.innerHTML,/Сначала найди запись/);close();
game.mission('strip');choose('Сохранить запись');
game.mission('core');assert.match(ids.modalText.innerHTML,/Сначала проверь данные/);close();
game.mission('spectra');choose('pH 4');assert(!game.getState().spectra);choose('pH 10');assert(!game.getState().spectra);
choose('pH 7');assert(game.getState().spectra);assert.match(ids.modalText.innerHTML,/не доказывает/);close();
game.mission('core');choose('Открыть канал');assert(game.getState().core);close();
game.mission('return');choose('Вернуться');assert.equal(sandbox.EdenExpedition.next(game.getState(),'base'),'array');
game.mission('array');choose('Подтвердить');assert.match(ids.modalText.innerHTML,/Вытащить людей пока не удалось/);close();
assert(JSON.parse(storage['eden-expedition-1']).relayComplete);
ids.journal.onclick();assert.match(ids.modalText.innerHTML,/Слепой канал/);assert.match(ids.modalText.innerHTML,/Анализатор pH/);close();
console.log('PASS third expedition: map, gate, pH feedback, transmitter, return and journal.');

sandbox.EdenExpedition.install(doc,sandbox.THREE);
ids.play.onclick();ids.journal.onclick();
assert.match(ids.modalText.innerHTML,/Несовпадение дат/,'journal is derived from existing save after reload');
close();
const portalZone=sandbox.EdenExpeditionWorld.build(Three,'base',doc);
const activePortal=portalZone.scene.getObjectByName('Маяк: портал');
const portalCam={position:{x:0,z:0}};
portalZone.tick(1000,portalCam,false,{briefed:false});
assert.equal(activePortal.userData.active.value,.1);assert.equal(activePortal.userData.clock.value,0);
assert(!activePortal.userData.nodes.visible);
portalZone.tick(1590,portalCam,false,{briefed:true});
assert.equal(activePortal.userData.active.value,1);assert.equal(activePortal.userData.clock.value,1.59);
portalZone.dispose();
const quietPortalZone=sandbox.EdenExpeditionWorld.build(Three,'raid',doc,{reduced:true});
quietPortalZone.tick(2000,portalCam,true,{});
const quietPortal=quietPortalZone.scene.getObjectByName('Обратный маяк');
assert.equal(quietPortal.userData.active.value,1);
assert.equal(quietPortal.userData.clock.value,0,'reduced motion stops portal animation');
quietPortalZone.dispose();
console.log('PASS portal visuals: unpowered base, ready state, static reduced motion.');
const combatScene=new Three.Scene(),effects=EdenExpedition.impactFX(Three,combatScene);
const sparks=combatScene.getObjectByName('Импульс / искры');
assert(!sparks.visible);
effects.emit(1,1,1,0,0,-1,'wall','low');effects.tick(.02);
assert.equal(Array.from(sparks.geometry.attributes.level.array).filter(v=>v>0).length,5);
for(let shot=0;shot<10;shot++)effects.emit(1,1,1,0,0,-1,'creature','high');
effects.tick(.01);assert.equal(Array.from(sparks.geometry.attributes.level.array).filter(v=>v>0).length,48);
effects.tick(.9);assert(!sparks.visible);
effects.dispose();assert.equal(combatScene.children.length,0);
const umbra=EdenExpedition.enemyShadow(Three,doc),scuttlerShadow=umbra.create(1),guardShadow=umbra.create(1.35);
assert.equal(scuttlerShadow.geometry,guardShadow.geometry);
assert(guardShadow.scale.x>scuttlerShadow.scale.x);
umbra.dispose();
console.log('PASS contact shadows share resources; impact pool is bounded, fades and cleans up.');
const practice=sandbox.EdenExpedition.install(doc,sandbox.THREE);
ids.play.onclick();
practice.mission('training');choose('Базовый');
choose('Соль вытеснила');assert.match(ids.modalText.innerHTML,/Не совсем/);choose('Следующая');
choose('Она не изменится');choose('Следующая');
choose('одинаковые семена');choose('Посмотреть результат');
assert.match(ids.modalText.innerHTML,/2 из 3/);assert.equal(storage['eden-training-basic'],'2');
choose('Выбрать другой');assert(ids.options.children.some(o=>o.textContent.includes('рекорд 2/3')));choose('Профильный');
choose('В 100 раз');choose('Следующая');
choose('25%');choose('Следующая');
choose('0,10 моль/л');choose('Посмотреть результат');
assert.match(ids.modalText.innerHTML,/3 из 3/);assert.equal(storage['eden-training-advanced'],'3');
assert(JSON.parse(storage['eden-expedition-1']).relayComplete,'training does not alter story flags');
console.log('PASS optional two-level training, explanations, score and independent save.');
const receiverDoc=doc;
for(const reduced of [false,true]){
 const world=EdenExpeditionWorld.build(Three,'relay',receiverDoc,{reduced});
 const camera=new Three.PerspectiveCamera();camera.position.set(0,1.6,-40);
 const screen=world.scene.getObjectByName('relay-waveform');
 const receiver=world.scene.getObjectByName('relay-receiver');
 world.tick(1450,camera,true,{});
 assert.equal(screen.material.uniforms.online.value,0);assert(!receiver.visible);
 world.tick(5200,camera,false,{core:true});
 assert.equal(screen.material.uniforms.online.value,1);assert(receiver.visible);
 assert.equal(screen.material.uniforms.clock.value,reduced?0:5.2);
 world.dispose();
}
console.log('PASS relay instrument standby, live contact and reduced motion.');
close();
assert.equal(JSON.parse(storage['eden-expedition-1']).liveContact,false,'old save starts with no bonus clue');
practice.mission('array');
assert.match(ids.modalName.textContent,/Второй сеанс/);
close();
ids.journal.onclick();assert.doesNotMatch(ids.modalText.innerHTML,/Дверь в пустоте/);close();
practice.mission('array');choose('два разных запроса');
assert.match(ids.modalText.innerHTML,/А: «03:17. Ждём»/);
choose('одинаково');assert(!practice.getState().liveContact);
choose('соответствует');assert(practice.getState().liveContact);
assert.match(ids.modalText.innerHTML,/не подтверждённая карта/);
close();
ids.journal.onclick();assert.match(ids.modalText.innerHTML,/Дверь в пустоте/);close();
const rejoined=sandbox.EdenExpedition.install(doc,sandbox.THREE);
ids.play.onclick();rejoined.mission('array');assert.match(ids.modalName.textContent,/Дверь в пустоте/);close();
rejoined.mission('portal');assert.equal(ids.options.children.length,6,'optional city and demonstration preserve four existing destinations');close();
console.log('PASS optional second relay session, rejected inference, journal, old saves and replay.');
const treadWorld=EdenExpeditionWorld.build(Three,'raid',doc,{quality:'low',reduced:true});
const tread=treadWorld.scene.getObjectByName('raid-arrival-tread');
for(const [id,target] of [['hangar-west-airlock','token'],['hangar-east-comms','record']]){
 const bay=treadWorld.scene.getObjectByName(id);assert(bay&&bay.children.length>=6&&bay.children.some(c=>c.isInstancedMesh));
 const [x,z]=treadWorld.layout.targets[target];
 assert(pass(treadWorld.layout,x,z,true),'existing clue remains reachable');
 assert(!pass(treadWorld.layout,bay.position.x,bay.position.z,true),'bay fits against existing wall');
}

assert(tread.material.map&&tread.material.bumpMap);
assert.equal(tread.material.map.image.width,256);assert.equal(tread.material.bumpScale,0);
const shafts=treadWorld.scene.children.filter(o=>o.name==='hangar-haze-shaft');
assert.equal(shafts.length,6);
assert(shafts.every(o=>!o.visible),'low profile disables light shafts');
assert(treadWorld.scene.getObjectByName('hangar-floor-bounce'),'wet deck light stays visible on low');
treadWorld.detail('high');assert(tread.material.bumpScale>.04);
assert(shafts.every(o=>o.visible));
treadWorld.detail('medium');assert.equal(shafts.filter(o=>o.visible).length,4);
const unmodifiedBase=EdenExpeditionWorld.build(Three,'base',doc,{quality:'high',reduced:true});
assert(!unmodifiedBase.scene.getObjectByName('hangar-floor-bounce'));unmodifiedBase.dispose();
assert.equal(Object.keys(treadWorld.layout.targets).length,Object.keys(raidTarget).length);
assert(pass(treadWorld.layout,0,-12,true),'new floor is cosmetic; no obstacle');
treadWorld.dispose();
console.log('PASS hangar tread maps, graphics settings, familiar route.');
assert.equal(EdenExpedition.footSurface('raid',0,-7),'metal');
assert.equal(EdenExpedition.footSurface('raid',6,-7),'stone');
assert.equal(EdenExpedition.footSurface('raid',0,-17),'stone');
assert.equal(EdenExpedition.footSurface('relay',0,-7),'metal');
assert.equal(EdenExpedition.footSurface('dome',0,-7),'stone');
rejoined.loadArea('relay');assert.equal(bed.src,'ambience/relay.mp3');assert(!bed.paused);
ids.ambientOn.checked=false;ids.ambientOn.onchange();assert(bed.paused);
ids.ambientOn.checked=true;ids.ambientOn.onchange();assert(!bed.paused);
console.log('PASS distinct relay ambience, audio toggle, and footsteps match the entry deck.');
const model=EdenExpedition.mixTrial,blank={acid:0,base:0,water:0};
assert.equal(model(blank,'toString'),null);
assert.equal(model(model(blank,'acid').batch,'water').newGas,0,'water is a control, not a reagent here');
assert.equal(model(model(blank,'base').batch,'acid').newGas,1,'works in both orders');
let mix=blank;for(let i=0;i<10;i++)mix=model(mix,'acid').batch;
assert.equal(model(mix,'base'),null,'fill limit');
assert.deepEqual(blank,{acid:0,base:0,water:0},'model does not mutate previous results');

rejoined.loadArea('base');
rejoined.mission('books');
for(const href of ['bio-base','bio-profile','chem-base','chem-profile'])assert.match(ids.modalText.innerHTML,new RegExp('manuals.html#'+href));
close();
rejoined.mission('mix');assert.match(ids.modalText.innerHTML,/0 \/ 50 мл/);
assert(!ids.options.children.some(o=>o.textContent==='Налить 5 мл'),'choose a solution before pouring');
choose('Лимонная кислота');choose('Налить 5');
choose('Вода');choose('Налить 5');
assert.match(ids.modalText.innerHTML,/Контроль: готов/);assert(!rejoined.getState().mixComplete);
choose('Гидрокарбонат');choose('Налить 5');
assert.match(ids.modalText.innerHTML,/Контроль: не сделан/);
assert(!rejoined.getState().mixComplete,'turning the control into a reaction does not count as two observations');
choose('Промыть выбранную');
choose('Вода');choose('Налить 5');choose('Лимонная кислота');choose('Налить 5');
choose('Сменить колбу');
assert.match(ids.modalText.innerHTML,/Колба А<\/strong><span>10 мл · Без выделения газа/);
assert.match(ids.modalText.innerHTML,/Колба Б · выбрана<\/strong><span>0 мл · Пустая/);
choose('Гидрокарбонат');choose('Налить 5');choose('Лимонная кислота');choose('Налить 5');
assert.match(ids.modalText.innerHTML,/Есть пузырьки/);assert(rejoined.getState().mixComplete);
assert.match(ids.modalText.innerHTML,/10 мл · Было выделение газа/);
choose('Сменить колбу');assert.match(ids.modalText.innerHTML,/Колба А · выбрана<\/strong><span>10 мл · Без выделения газа/);
choose('Промыть выбранную');assert.match(ids.modalText.innerHTML,/Колба Б<\/strong><span>10 мл · Было выделение газа/);
assert(rejoined.getState().mixComplete,'journal persists after rinsing');

close();
ids.journal.onclick();assert.match(ids.modalText.innerHTML,/Пузырьки и контроль/);close();
assert(rejoined.getState().intro===undefined&&rejoined.getState().relayComplete);
console.log('PASS reachability, two curriculum readers, manual dosing, control, reaction, cap, and journal.');
const fresh=EdenExpedition.freshFilter,S=EdenExpedition.filterStep;
const sand0=fresh();assert.equal(S(sand0,'filter').state,sand0);
const sand1=S(sand0,'water').state;
const sand2=S(sand1,'paper').state;assert.equal(S(sand2,'filter').state,sand2,'no filter before dissolution');
assert.equal(S(sand2,'evaporate').state,sand2,'no evaporation before separating the filtrate');
assert(S(S(S(sand2,'stir').state,'filter').state,'evaporate').state.evaporated);
rejoined.mission('mix');choose('соль и песок');choose('Пропустить');assert.match(ids.modalText.innerHTML,/сама по себе песок не задержит/);
choose('Вставить бумажный');choose('Налить воду');choose('Размешать');choose('Пропустить');
assert.match(ids.modalText.innerHTML,/Песок остался/);assert(!rejoined.getState().filterComplete);
choose('Испарить');assert(rejoined.getState().filterComplete);assert.match(ids.modalText.innerHTML,/остались кристаллы соли/);
choose('Начать опыт заново');assert.match(ids.modalText.innerHTML,/Сухая смесь/);assert(rejoined.getState().filterComplete);
choose('К опыту с пузырьками');assert.match(ids.modalName.textContent,/Химический стол/);close();
console.log('PASS filter exercise: proper operation order, real separation steps, reset, journal save.');
const startOsm=EdenExpedition.osmosisStart,changeOsm=EdenExpedition.osmosisStep;
const firstOsm=startOsm();
assert.equal(changeOsm(firstOsm,'wait').state,firstOsm,'requires equal waiting periods');
assert.equal(changeOsm(firstOsm,'weighFinal',0).state,firstOsm);
assert.equal(changeOsm(firstOsm,'soak',0).state,firstOsm);
assert.equal(changeOsm(firstOsm,'weigh',99).state,firstOsm);
rejoined.mission('osmosis');assert.match(ids.modalName.textContent,/Осмос/);
choose('Взвесить А до');choose('Опустить А');
assert(!ids.options.children.some(o=>o.textContent.includes('30 минут')));
choose('Взвесить Б до');choose('Опустить Б');choose('Пропустить 30');
choose('Достать А');
assert(!ids.options.children.some(o=>o.textContent==='Взвесить А после опыта'));
choose('Промокнуть А');choose('Взвесить А после');
choose('Достать Б');choose('Промокнуть Б');choose('Взвесить Б после');
assert.match(ids.modalText.innerHTML,/5,40 г/);assert.match(ids.modalText.innerHTML,/4,55 г/);
assert.match(ids.modalText.innerHTML,/\+8%. Б: −9%./);assert(!rejoined.getState().osmosisComplete);
choose('Сохранить сравнение');assert(rejoined.getState().osmosisComplete);
choose('Взять новые');assert(rejoined.getState().osmosisComplete);
close();ids.journal.onclick();assert.match(ids.modalText.innerHTML,/Осмос: вода и солевой раствор/);close();
console.log('PASS osmosis: both controls, equal timing, blotting, independent scale readings, record/replay and journal.');
const gap=layout('void'),navVoid=EdenExpeditionWorld.navigation;
assert.equal(gap.bounds[1]-gap.bounds[0],44);
assert(pass(gap,0,-34,false)&&!pass(gap,0,-34,true),'gate collider matches open and closed state');
assert(navVoid(gap,'bootTrace',true)(0,4).length&&navVoid(gap,'beaconTest',true)(0,4).length);
assert.equal(navVoid(gap,'voidKey',true)(0,4).length,0,'no edge bypass before gate test');
assert(navVoid(gap,'voidKey',false)(0,4).length>0,'door reachable after test');
const edgeWorld=EdenExpeditionWorld.build(Three,'void',doc,{quality:'low',reduced:true});assert(edgeWorld.scene.getObjectByName('void-door-rig'));edgeWorld.dispose();
rejoined.loadArea('base');rejoined.mission('portal');choose('Дверь в пустоте /');
assert.match(ids.sector.textContent,/ДВЕРЬ В ПУСТОТЕ/);
rejoined.mission('beaconTest');assert.match(ids.modalText.innerHTML,/Нет инструкции/);close();
rejoined.mission('bootTrace');choose('Забрать полевую');assert(rejoined.getState().bootTrace);
rejoined.mission('beaconTest');choose('три импульса в маяк А');assert.match(ids.modalText.innerHTML,/2 \/ 3 ответа/);
choose('три импульса в маяк Б');assert.match(ids.modalText.innerHTML,/3 \/ 3 ответа/);
choose('Подключить маяк А');assert(!rejoined.getState().beaconTest);
choose('Подключить маяк Б');assert(rejoined.getState().beaconTest);close();
rejoined.mission('voidKey');choose('Принять медпакет');assert(rejoined.getState().voidKey);close();
rejoined.mission('return');choose('Вернуться на базу');assert.match(ids.task.textContent,/медпакет/);
rejoined.mission('array');choose('Зарегистрировать доставку');assert(rejoined.getState().voidDone);
assert.match(ids.modalText.innerHTML,/не означает, что переход безопасен/);close();
ids.journal.onclick();assert.match(ids.modalText.innerHTML,/Первый предмет через переход/);close();
console.log('PASS fourth expedition: gated route, comparison console, first object transfer and base journal.');
for(const mode of ['base','raid','dome','relay','void']){
 const w=EdenExpeditionWorld.build(Three,mode,doc,{quality:'low',reduced:true});
 const shell=w.scene.getObjectByName('architecture-floor'),wall=w.scene.getObjectByName('architecture-wall');
 assert.equal(shell.material.map.image.width,256);
 assert.equal(wall.material.bumpMap,null,'low keeps relief sampling disabled');
 assert.equal(w.scene.getObjectByName('world-contact-shade').material.map.image.height,512);
 const geom=wall.geometry.getAttribute('uv');assert([...geom.array].some(n=>n>1),'UVs tile with physical dimensions');
 w.detail('medium');assert(wall.material.bumpMap&&!wall.material.roughnessMap);
 w.detail('high');assert(wall.material.bumpMap&&wall.material.roughnessMap);
 w.detail('low');assert(!wall.material.bumpMap&&!wall.material.roughnessMap);
 w.dispose();
}
console.log('PASS environment: five material profiles, metre-scale UVs, one baked contact mask per zone, low/medium/high sampling.');

const mark=layout('mark');
for(const id of ['markPanel','markScope','return','supply'])assert(reach('mark',true,id));
assert(!reach('mark',true,'markCrew'),'no bypass into capsule bay');
assert(reach('mark',false,'markCrew'));checkGuide('mark',[0,4],'markCrew',false);
const markWorld=EdenExpeditionWorld.build(Three,'mark',doc,{quality:'low',reduced:true});
const pod=markWorld.scene.getObjectByName('mark-rescue-capsule');
assert(pod&&pod.children.length>=14);
assert.equal(markWorld.scene.children.filter(o=>o.name==='mark-pressure-column').length,6);
const signal=pod.children.find(o=>o.material.color.getHex()===0xe79559);
markWorld.tick(1000,portalCam,true,{});assert.equal(signal.material.color.getHex(),0xe79559);
markWorld.tick(3000,portalCam,false,{markCrew:true});assert.equal(signal.material.color.getHex(),0x76d6c9);
markWorld.dispose();
rejoined.mission('portal');assert.equal(ids.options.children.length,7);choose('Чёрная метка /');
assert.equal(rejoined.zone(),'mark');
assert.match(ids.task.textContent,/щитовой/);
rejoined.mission('markScope');assert.match(ids.modalText.innerHTML,/нет инструкции/);close();
rejoined.mission('markPanel');choose('Взять листок');
rejoined.mission('markScope');
choose('Длинный');choose('Короткий');choose('Короткий');choose('Отправить серию');
assert.match(ids.modalText.innerHTML,/не совпала/);assert(!rejoined.getState().markScope);
choose('Короткий');choose('Короткий');choose('Короткий');choose('Отправить серию');
assert.match(ids.modalText.innerHTML,/оба ответили одинаково/);
assert(!ids.options.children.some(b=>b.textContent.includes('Подключить')));
choose('Короткий');choose('Длинный');choose('Короткий');choose('Отправить серию');
choose('Подключить канал 1');assert(!rejoined.getState().markScope);
choose('Подключить канал 2');assert(rejoined.getState().markScope);close();
rejoined.mission('markCrew');
choose('Попросить всех выйти');assert(!rejoined.getState().markCrew);
choose('Отправить капсулу целиком');assert(rejoined.getState().markCrew);close();
rejoined.mission('return');choose('Вернуться на базу');assert.match(ids.task.textContent,/эвакуацию/);
rejoined.mission('array');choose('Подтвердить эвакуацию');
assert(JSON.parse(storage['eden-expedition-1']).markDone);close();
ids.journal.onclick();assert.match(ids.modalText.innerHTML,/Трое вернулись/);assert.match(ids.modalText.innerHTML,/Слепой канал/);close();
const marked=sandbox.EdenExpedition.install(doc,sandbox.THREE);
ids.play.onclick();marked.mission('array');assert.match(ids.modalName.textContent,/Трое вернулись/);close();
marked.mission('portal');choose('Чёрная метка /');marked.mission('markScope');
assert.match(ids.modalText.innerHTML,/Канал 2 подключён/);assert.equal(ids.options.children.length,0);close();
console.log('PASS fifth expedition: gate geometry, manual pulse entry, fallback, channel choice, rescue, archive, replay and old-save compatibility.');

const domeVisual=EdenExpeditionWorld.build(Three,'dome',doc,{quality:'low'});
const fern=domeVisual.scene.getObjectByName('dome-ferns'),broad=domeVisual.scene.getObjectByName('dome-broad-leaves');
assert(fern.isInstancedMesh&&broad.isInstancedMesh);
assert(fern.geometry.getAttribute('color')&&fern.geometry.getAttribute('normal'));
const fernLow=fern.count,broadLow=broad.count;
const haze=domeVisual.scene.children.filter(x=>x.name==='dome-lamp-haze');
const water=domeVisual.scene.children.filter(x=>x.name==='dome-irrigation-water');
assert.equal(haze.length,4);assert(haze.every(x=>!x.visible));assert.equal(water.length,2);
assert.equal(water[0].material.uniforms.sparkle.value,0);
assert.deepEqual(domeVisual.layout,layout('dome'),'visual treatment leaves collision and paths untouched');
domeVisual.detail('medium');assert.equal(haze.filter(x=>x.visible).length,2);assert(fern.count>fernLow);
domeVisual.detail('high');assert(haze.every(x=>x.visible));assert(broad.count>broadLow);
assert(fern.count*fern.geometry.index.count/3+broad.count*broad.geometry.index.count/3<60000);
domeVisual.tick(2800,portalCam,false,{});
assert(Math.abs(water[0].material.uniforms.clock.value-2.8)<.0001);
domeVisual.dispose();
const calm=EdenExpeditionWorld.build(Three,'dome',doc,{quality:'high',reduced:true});
calm.tick(3800,portalCam,false,{});
assert.equal(calm.scene.getObjectByName('dome-irrigation-water').material.uniforms.clock.value,0);
assert(calm.scene.children.filter(x=>x.name==='dome-lamp-haze').every(x=>!x.visible));calm.dispose();
console.log('PASS greenhouse vegetation geometry, quality limits, animated water, reduced-motion, and unchanged routes.');

const {microStart,microStep,microSharp}=EdenExpedition;
const micro0=microStart();
assert.equal(microStep(micro0,'record'),micro0);
let sample=microStep(micro0,'slide',1);
assert.equal(microStep(sample,'zoom',10),sample,'focus on the low objective first');
sample=microStep(microStep(sample,'focus',1),'focus',1);assert(microSharp(sample));
assert.equal(microStep(sample,'record'),sample,'detail capture requires higher power');
sample=microStep(sample,'zoom',10);assert(!microSharp(sample),'new lens needs a focus correction');
sample=microStep(sample,'focus',1);assert(microSharp(sample));assert(microStep(sample,'record').seen[1]);
assert(!micro0.seen.some(Boolean),'observations are not mutated in place');
checkGuide('base',[0,14],'microscope',false);
const scopeWorld=EdenExpeditionWorld.build(Three,'base',doc);
assert(scopeWorld.scene.getObjectByName('microscope-workbench'));
assert(scopeWorld.scene.getObjectByName('microscope-slide-tray'));scopeWorld.dispose();
marked.loadArea('base');marked.mission('microscope');assert.match(ids.modalName.textContent,/Микроскоп/);
choose('Пустое стекло');choose('Записать наблюдение');choose('Сменить стекло');
choose('луковицы');assert.match(ids.modalText.innerHTML,/расплываются/);
choose('Фокус +');choose('Фокус +');choose('Объектив ×10');assert.match(ids.modalText.innerHTML,/×100/);
choose('Фокус +');choose('Записать наблюдение');choose('Сменить стекло');
choose('элодеи');choose('Фокус −');choose('Фокус −');choose('Объектив ×10');choose('Фокус +');
assert.match(ids.modalText.innerHTML,/зелёные овалы/);
choose('Записать наблюдение');choose('Сравнить три наблюдения');
choose('не растение');assert(!marked.getState().microComplete);
choose('Оба образца растительные');assert(marked.getState().microComplete);
assert.match(ids.modalText.innerHTML,/разрешения/);assert.match(ids.modalText.innerHTML,/lima.osu.edu/);
close();ids.journal.onclick();assert.match(ids.modalText.innerHTML,/два растительных препарата/);close();
assert(JSON.parse(storage['eden-expedition-1']).microComplete);
console.log('PASS virtual microscopy: control, two objectives, focus, evidence comparison, archive persistence and navigable bench.');
assert(!String(ids.arrivalBrief?.textContent).includes('Контакт с «Эдемом» подтвердился'));
storage['eden-checkpoint-2089']=JSON.stringify({stage:5,relay:4,credits:7});
const across=sandbox.EdenExpedition.install(doc,sandbox.THREE);
assert.match(ids.arrivalBrief.textContent,/Контакт с «Эдемом» подтвердился/);
ids.play.onclick();
assert.equal(across.zone(),'base');
assert(across.getState().markDone,'base progress is not overwritten by prologue recap');
assert.equal(JSON.parse(storage['eden-checkpoint-2089']).credits,7);
const cleanSave=storage['eden-expedition-1'];delete storage['eden-expedition-1'];
const newArrival=sandbox.EdenExpedition.install(doc,sandbox.THREE);ids.play.onclick();assert(!newArrival.getState().briefed);
newArrival.mission('brief');assert.match(ids.modalText.innerHTML,/Передача у антенны принята/);
choose('Принять задание');assert(newArrival.getState().briefed);
assert(!newArrival.getState().complete,'handoff never fabricates first expedition progress');
storage['eden-expedition-1']=cleanSave;
console.log('PASS prologue recap for existing and first-time base saves, preserving both independently.');
const cityGame=sandbox.EdenExpedition.install(doc,sandbox.THREE);ids.play.onclick();
assert(!cityGame.getState().cityWater&&!cityGame.getState().cityArchive,'legacy save has no invented city progress');
assert(!cityGame.getState().cityStamp&&!cityGame.getState().cityLog,'old saves do not invent optional clues');
cityGame.mission('portal');choose('Пустой город /');assert.equal(cityGame.zone(),'city');
cityGame.mission('cityArchive');assert.match(ids.modalText.innerHTML,/зашифрован/);close();
cityGame.mission('citySignal');assert.match(ids.modalText.innerHTML,/ждёт протоколы/);close();
cityGame.mission('cityOxCold');assert.match(ids.modalText.innerHTML,/Начни с опыта/);assert.equal(ids.options.children.length,0);close();
cityGame.mission('cityLog');assert.match(ids.modalText.innerHTML,/найди табло/);assert.equal(ids.options.children.length,0);close();
cityGame.mission('cityStamp');choose('Отметить рейс');assert(cityGame.getState().cityStamp);
cityGame.mission('cityLog');choose('точно была Лера');assert(!cityGame.getState().cityLog);
choose('через четыре минуты');assert(cityGame.getState().cityLog);assert.match(ids.modalText.innerHTML,/06:37.*06:41/);close();
assert.equal(ids.found.textContent,'0/4','west-side story is optional and does not replace the required main objectives');
assert.equal(EdenExpedition.next(cityGame.getState(),'city'),'cityWater');
raf(30000);const [gardenX,gardenZ]=EdenExpeditionWorld.approach(openCity,'cityGarden');
lastViewedCamera.position.set(gardenX,1.68,gardenZ);ids.use.onclick();
assert.match(ids.modalName.textContent,/семена/,'the touch action opens the physically approached station');
choose('Увлажнить');choose('Подготовить сухой');choose('Промотать');assert.match(ids.modalText.innerHTML,/8 из 10/);
choose('Это доказывает');assert(!cityGame.getState().cityGarden);
choose('В этом опыте');assert(cityGame.getState().cityGarden);close();
cityGame.mission('cityOxygen');assert.match(ids.modalText.innerHTML,/нет замера/);assert.equal(ids.options.children.length,0);close();
cityGame.mission('cityOxWarm');assert.match(ids.modalText.innerHTML,/25 °C · O₂: —/);choose('Погрузить датчик');
assert.match(ids.modalText.innerHTML,/8,3 мг\/л/);assert(cityGame.getState().cityOxWarm);close();
cityGame.mission('cityOxygen');assert.match(ids.modalText.innerHTML,/нет замера/);assert.equal(ids.options.children.length,0);close();
cityGame.mission('cityOxCold');choose('Погрузить датчик');
assert.match(ids.modalText.innerHTML,/11,2 мг\/л/);assert(cityGame.getState().cityOxCold);close();
cityGame.mission('cityOxygen');const creditsBefore=EdenExpedition.supplyBalance(cityGame.getState());
choose('В любой холодной');assert.match(ids.modalText.innerHTML,/другие условия/);assert(!cityGame.getState().cityOxygen);
choose('Холодная проба');assert(cityGame.getState().cityOxygen);assert.match(ids.modalText.innerHTML,/Маяк поста горит/);assert.equal(ids.options.children.length,0);
assert.equal(EdenExpedition.supplyBalance(cityGame.getState()),creditsBefore+2);close();
assert.equal(ids.found.textContent,'1/4','oxygen branch does not affect the required city objectives');
cityGame.mission('cityWater');
assert.equal(ids.options.children.length,1,'measurements stay locked until the virtual pH meter is calibrated');
choose('Проверить прибор');choose('Измерить пробу Б');choose('Измерить пробу А');
choose('Б точно');assert(!cityGame.getState().cityWater);
choose('А кислее');assert(cityGame.getState().cityWater);close();
cityGame.mission('citySignal');choose('Включить эфир');assert(cityGame.getState().citySignal);assert.equal(ids.found.textContent,'3/4');
cityGame.mission('cityArchive');choose('Забрать журнал');assert(cityGame.getState().cityArchive);assert.equal(ids.found.textContent,'4/4');
cityGame.mission('cityArchive');choose('Спуститься');assert.equal(cityGame.zone(),'vault');
cityGame.mission('vaultCore');assert.match(ids.modalText.innerHTML,/Проверь оба прибора/);close();
cityGame.mission('vaultEnzyme');choose('Измерить при 70');choose('Измерить при 25');choose('Измерить при 37');
choose('Чем горячее');assert(!cityGame.getState().vaultEnzyme);
choose('При сильном нагреве');assert(cityGame.getState().vaultEnzyme);close();
cityGame.mission('vaultRedox');assert.equal(ids.options.children.length,1);choose('Перенести электрон');
choose('А восстановилась');assert(!cityGame.getState().vaultRedox);
choose('А окислилась');assert(cityGame.getState().vaultRedox);close();
cityGame.mission('vaultCore');choose('Сохранить оригинал');assert(cityGame.getState().vaultCore);
cityGame.mission('vaultExit');choose('Выйти в город');assert.equal(cityGame.zone(),'city');
raf(31000);assert(Math.abs(lastViewedCamera.position.x-32)<.03&&Math.abs(lastViewedCamera.position.z+77.25)<.03,'returns to city archive entrance');
cityGame.mission('return');choose('Вернуться на базу');assert.equal(cityGame.zone(),'base');
ids.journal.onclick();assert.match(ids.modalText.innerHTML,/Сигнал после эвакуации/);assert.match(ids.modalText.innerHTML,/Исходный журнал «Эдема»/);assert.match(ids.modalText.innerHTML,/Четыре минуты тишины/);assert.match(ids.modalText.innerHTML,/Кислород в городских каналах/);close();
const savedCity=JSON.parse(storage['eden-expedition-1']);
assert(savedCity.cityArchive&&savedCity.cityGarden&&savedCity.cityWater&&savedCity.citySignal&&savedCity.markDone,'city evidence persisted with existing story progress');
assert(savedCity.cityStamp&&savedCity.cityLog&&savedCity.cityOxygen);
console.log('PASS open city: optional travel, both order-independent interactive experiments, signal gate, archive, return and journal.');
const campaignCitySave=storage['eden-expedition-1'];
cityGame.mission('portal');choose('Демонстрация опытов /');
assert.equal(cityGame.zone(),'city');assert.match(ids.sector.textContent,/БЕЗ БОЯ/);
assert(ids.fire.hidden&&ids.aim.hidden&&ids.combatVitals.hidden);
assert.equal(ids.found.textContent,'0/2');assert.equal(ids.foundLabel.textContent,'ОПЫТЫ');
assert(!cityGame.getState().cityArchive&&!cityGame.getState().cityGarden,'all city experiments restart in demonstration');
cityGame.mission('cityGarden');choose('Подготовить сухой');choose('Увлажнить');choose('Промотать');choose('В этом опыте');close();
assert(cityGame.getState().cityGarden&&!cityGame.getState().cityWater);
cityGame.mission('cityWater');choose('Проверить прибор');choose('Измерить пробу А');choose('Измерить пробу Б');choose('А кислее');
assert.match(ids.modalText.innerHTML,/Результат демонстрации/);close();
assert(cityGame.getState().cityWater&&cityGame.getState().cityGarden);
assert.equal(ids.found.textContent,'2/2');
assert.match(ids.task.textContent,/Вернись на базу/,'demo wraps up after two experiments, not four story objectives');
ids.journal.onclick();assert.match(ids.modalText.innerHTML,/Две пробы.*Сухие и увлажнённые семена/);assert.doesNotMatch(ids.modalText.innerHTML,/Четыре минуты тишины|Исходный журнал|Кислород в городских каналах/);close();
cityGame.mission('citySignal');assert.match(ids.modalText.innerHTML,/сюжетной вылазке/);assert.equal(ids.options.children.length,0);close();
cityGame.mission('cityArchive');assert.match(ids.modalText.innerHTML,/сюжетной вылазке/);assert.equal(ids.options.children.length,0);close();
cityGame.mission('cityStamp');assert.match(ids.modalText.innerHTML,/сюжетной вылазке/);assert.equal(ids.options.children.length,0);close();
cityGame.mission('cityOxCold');assert.match(ids.modalText.innerHTML,/сюжетной вылазке/);assert(!cityGame.getState().cityOxCold);close();
assert(!cityGame.getState().citySignal&&!cityGame.getState().cityArchive);
assert.equal(storage['eden-expedition-1'],campaignCitySave,'demonstration never overwrites campaign flags');
cityGame.mission('return');choose('Вернуться на базу');assert.equal(cityGame.zone(),'base');
assert(!ids.fire.hidden&&!ids.combatVitals.hidden&&cityGame.getState().cityWater&&cityGame.getState().cityArchive);
assert.equal(ids.foundLabel.textContent,'УЛИКИ');
assert.equal(storage['eden-expedition-1'],campaignCitySave);
cityGame.mission('portal');choose('Демонстрация опытов /');
assert(!cityGame.getState().cityWater&&!cityGame.getState().cityGarden,'clean repeat forgets both demo outcomes');
cityGame.mission('cityWater');assert.doesNotMatch(ids.modalText.innerHTML,/Результат демонстрации/);assert.equal(ids.options.children.length,1);close();
cityGame.mission('return');choose('Вернуться на базу');
assert.equal(storage['eden-expedition-1'],campaignCitySave);
console.log('PASS school demonstration restarts the city experiments without enemies or changing campaign saves.');
const newBase=EdenExpeditionWorld.build(Three,'base',doc);
const frame=newBase.scene.getObjectByName('base-crew-portrait');
assert(frame?.visible,'crew copy is visible with a blank save');
newBase.tick(3000,portalCam,false,{secret:true});
newBase.tick(4000,portalCam,false,{secret:false});
assert(frame.visible,'portrait does not depend on the hangar secret');
assert(Math.abs(frame.position.x-13)<4-.9&&frame.position.z-frame.scale.z*.065>-3+.175,'portrait attaches to the south face without intersecting the wall');
assert(segment(physicalBase,10,1,13,1,false),'walkable viewing space in front of the portrait');
const arrivalCam=new Three.PerspectiveCamera(73,390/844,.08,106);
arrivalCam.position.set(0,1.68,14);arrivalCam.updateMatrixWorld();
for(const name of ['teal','baseBlue','amber']){
 const panel=newBase.scene.getObjectByName('base-directory:'+name);
 assert(panel.material.map&&panel.position.y>3.7);
 for(const dx of [-1.335,1.335])assert(Math.abs(panel.position.clone().add(new Three.Vector3(dx,0,0)).project(arrivalCam).x)<1,'directory fits the entry at mobile aspect ratio');
}
assert(newBase.scene.getObjectByName('base-directory-floor').material.map);
newBase.dispose();
const hiddenOriginal=EdenExpeditionWorld.build(Three,'raid',doc);
assert(hiddenOriginal.scene.getObjectByName('raid-hidden-portrait').visible);hiddenOriginal.dispose();
console.log('PASS base portrait and arrival wayfinding are independent of the hangar secret and preserve walkable space.');

const refit=sandbox.EdenExpeditionWorld.build(Three,'base',doc,{quality:'low'});
const cityWorld=sandbox.EdenExpeditionWorld.build(Three,'city',doc,{quality:'low',reduced:true});
assert.equal(cityWorld.scene.getObjectByName('architecture-roof'),undefined,'city does not render the old underground roof');
const streetlight=cityWorld.scene.getObjectByName('city-baked-streetlight');
assert(streetlight?.material.map&&streetlight.position.y>.020,'one baked light overlay above streets and markings');
assert.equal(cityWorld.scene.children.filter(o=>o.isPointLight).length,0,'street lighting adds no dynamic lights in the city');
for(const [id] of Object.entries(openCity.targets)){
 if(id==='return')continue;
 const fixture=cityWorld.scene.getObjectByName('city-fixture:'+id),sign=cityWorld.scene.getObjectByName('city-sign:'+id);
 assert(fixture&&sign,'physical station and label built for '+id);
 assert(!pass(openCity,fixture.position.x,fixture.position.z),'physical station is solid: '+id);
 assert.equal(sign.position.x,fixture.position.x);
}
cityWorld.tick(1,{position:{x:0,z:4}},false,{});
const seedlings=cityWorld.scene.getObjectByName('city-garden-plants'),gardenStatus=cityWorld.scene.getObjectByName('city-garden-indicator');
assert(seedlings?.isInstancedMesh&&seedlings.count===28,'all leaves share one fixed draw batch');
assert(cityWorld.scene.getObjectByName('city-garden-sign'));
assert.equal(cityWorld.scene.getObjectByName('city-garden-street-sign').rotation.y,-Math.PI*.5);
assert.equal(gardenStatus.material.color.getHex(),0xe4ac61);
cityWorld.tick(1.25,{position:{x:24,z:-35}},false,{cityGarden:true});
assert.equal(gardenStatus.material.color.getHex(),0x46d591);
cityWorld.tick(1.5,{position:{x:24,z:-35}},false,{});
assert.equal(gardenStatus.material.color.getHex(),0xe4ac61,'fresh demonstration clears garden indicator without a shader rebuild');
const oxygenBeacon=cityWorld.scene.getObjectByName('city-oxygen-beacon');
assert(oxygenBeacon&&oxygenBeacon.material.color.getHex()===0xefb463);
cityWorld.tick(1.7,{position:{x:18,z:-55}},false,{cityOxygen:true});
assert.equal(oxygenBeacon.material.color.getHex(),0x4bddab,'posting both results lights the physical beacon');
const cityGantry=cityWorld.scene.getObjectByName('city-wayfinding-gantry');
assert(cityGantry&&cityGantry.position.y-cityGantry.scale.y/2>3.9);
const portraitCamera=new Three.PerspectiveCamera(73,390/844,.08,106);
portraitCamera.position.set(openCity.spawn[0],1.68,openCity.spawn[1]);portraitCamera.updateMatrixWorld();
for(const side of [-1,1]){
 const sign=cityWorld.scene.getObjectByName('city-fork-sign:'+side),frame=cityWorld.scene.getObjectByName('city-fork-frame:'+side);
 assert(sign&&frame&&Math.sign(sign.position.x)===side);
 const face=openCity.walls.slice(4).filter(w=>Math.sign(w.x)===side&&Math.abs(w.x)<12).reduce((a,b)=>a.z>b.z?a:b);
 assert(Math.abs(frame.position.x-face.x)+frame.scale.x*.5<face.w*.5);
 assert(Math.abs(frame.position.z-frame.scale.z*.5-face.z-face.d*.5)<.00001,'wayfinding frame mounts flush on its own façade');
 assert(sign.position.z>frame.position.z+frame.scale.z*.5,'label sits in front, not inside the mount');
 assert(segment(openCity,0,4,side*22,4,false),'landmark leaves the turn lane open');
 const inner=side<0?face.x+face.w/2:face.x-face.w/2;
 assert(Math.abs(cityGantry.position.x+side*cityGantry.scale.x/2-inner)<.00001,'gantry ends precisely at the supporting wall');
 const landingLabel=cityWorld.scene.getObjectByName('city-landing-sign:'+side);
 assert(landingLabel);
 for(const end of [-1,1]){
  const edge=landingLabel.position.clone();edge.x+=end*landingLabel.geometry.parameters.width*.5;
  assert(Math.abs(edge.project(portraitCamera).x)<.94,'both signs are readable inside the initial portrait frame');
 }
}
const gridLight=cityWorld.scene.children.find(o=>o.isInstancedMesh&&o.material.color.getHex()===0x74b9c7);
assert.equal(gridLight.material.emissiveIntensity,.45);
cityWorld.tick(2,{position:{x:0,z:4}},false,{citySignal:true});
assert.equal(gridLight.material.emissiveIntensity,1.32);
cityWorld.dispose();
const baseDeck=refit.scene.getObjectByName('base-tread-apron');
assert(baseDeck&&baseDeck.material.map);
assert.equal(baseDeck.material.bumpMap,null);
refit.detail('high');assert(baseDeck.material.bumpMap);
const fixed=refit.layout.walls.slice(4);
const tmp=new Three.Matrix4(),bounds=new Three.Box3(),piece=new Three.Box3(new Three.Vector3(-.5,-.5,-.5),new Three.Vector3(.5,.5,.5));
const batches=refit.scene.children.filter(o=>o.isInstancedMesh && o.name!=='base-benches:opaque' && o.material.color.getHex()===0x39434e);
assert.equal(batches.length,1);
let entryLampHousings=0;
const insetCabinets=new Set(['mix','osmosis','microscope','books']);
for(let i=0;i<batches[0].count;i++){
 batches[0].getMatrixAt(i,tmp);bounds.copy(piece).applyMatrix4(tmp);
 for(const x of fixed){
  const wall=new Three.Box3(new Three.Vector3(x.x-x.w/2,0,x.z-x.d/2),new Three.Vector3(x.x+x.w/2,x.h,x.z+x.d/2));
  assert(!wall.intersectsBox(bounds),'free casing and cladding do not intersect solid partition cores');
 }
 assert(bounds.min.x>=-18.75&&bounds.max.x<=18.75,'new visual modules inside the actual inner room faces');
 if(Math.abs(bounds.min.z-13.065)<.001){
  entryLampHousings++;
  assert(bounds.min.y>4.5&&bounds.max.y<5.1,'entry light housing has safe headroom and remains below the ceiling');
 }
 if(Math.abs(bounds.min.y-.31)<.00001){
  const support=refit.layout.fixtures.find(o=>o.id&&o.x>=bounds.min.x&&o.x<=bounds.max.x&&Math.abs(o.z-(bounds.min.z+bounds.max.z)/2)<.25);
  assert(support&&insetCabinets.delete(support.id),'cabinet belongs to one existing lab station');
  assert(bounds.min.x>=support.x-support.w/2&&bounds.max.x<=support.x+support.w/2);
  assert(bounds.min.z>=support.z-support.d/2&&bounds.max.z+.063<=support.z+support.d/2,'projecting rails cannot protrude into the aisle');
  assert(bounds.max.y<=.98,'under-counter equipment clears glassware and lab signage');
 }
}
assert.equal(entryLampHousings,2,'paired housings mount exactly on the front face of the first overhead beam');
assert.equal(insetCabinets.size,0,'all four lab stations have fitted storage in the existing hall draw batch');
const packedBenches=refit.scene.children.filter(o=>o.name==='base-benches:opaque');
const packedParts=packedBenches.reduce((sum,o)=>sum+o.count,0);
assert(packedParts-packedBenches.length>=40,'bench batching removes at least forty individual submissions in the full hub');
for(const mesh of packedBenches){
 assert(mesh.isInstancedMesh&&!mesh.material.transparent&&mesh.material.depthWrite);
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,tmp);bounds.copy(piece).applyMatrix4(tmp);
  assert(refit.layout.fixtures.some(f=>f.id&&f.id!=='portal'&&bounds.min.x>=f.x-f.w/2-.09&&bounds.max.x<=f.x+f.w/2+.09&&bounds.min.z>=f.z-f.d/2-.10&&bounds.max.z<=f.z+f.d/2+.13),'batched bench trim stays inside a modeled station');
 }
}
assert(refit.scene.getObjectByName('base-supply-locker')&&refit.scene.getObjectByName('microscope-workbench'),'named furniture remains independent');
const benchView=new Three.PerspectiveCamera(73,390/720,.08,106);
benchView.position.set(0,1.68,-7.2);benchView.lookAt(0,2.4,-14);
refit.tick(190,benchView,false,{briefed:true});
assert(packedBenches.every(mesh=>!mesh.visible),'lab batches behind the portal view are culled');
benchView.position.set(.7,1.68,11.1);benchView.lookAt(-1,1,8);
refit.tick(195,benchView,false,{briefed:true});
assert(packedBenches.some(mesh=>mesh.visible),'turning back shows bench batches again');
const leraCrew=refit.scene.getObjectByName('lera-seated');
assert(leraCrew&&!leraCrew.visible,'crew post stays unoccupied before the rescue');
refit.tick(200,benchView,false,{briefed:true,sixRescue:true});
assert(leraCrew.visible,'crew model appears after rescue');
refit.tick(210,benchView,false,{briefed:true,sixRescue:true,leraDebrief:true});
assert(leraCrew.visible&&leraCrew.userData.stage===2,'taking the notes keeps the crew model at the post');

const [entryX,entryZ]=refit.layout.spawn;
assert(EdenExpeditionWorld.pass(refit.layout,entryX,entryZ-3),'entry floor paint does not alter the route from spawn');
assert.equal(JSON.stringify(fixed.map(v=>[v.x,v.z])),'[[-13,-3],[13,-3],[-16,9],[15,9]]');
const basePortal=refit.scene.getObjectByName('Маяк: портал');
assert.deepEqual(basePortal.position.toArray(),[0,2.34,-14]);
assert.equal(basePortal.children.length,7,'portal finish does not add geometry or draw submissions');
assert.equal(basePortal.getObjectByName('portal-collar').material.color.getHex(),0x39464d);
assert.equal(basePortal.getObjectByName('portal-inlay').material.color.getHex(),0x8e6950);
const plinth=refit.scene.getObjectByName('portal-plinth'),cap=refit.scene.getObjectByName('portal-plinth-cap');
assert(plinth.material.map&&cap.material.map===plinth.material.map,'portal footing shares one baked paint map');
assert(plinth.material.bumpMap&&plinth.material.bumpMap===cap.material.bumpMap,'quality modes share one relief texture');
const baseLights=refit.scene.children.filter(o=>o.isPointLight), view={position:{x:-2,z:5}};
const builtSigns=refit.scene.children.filter(o=>o.name.startsWith('mounted-face:'));
assert.equal(builtSigns.length,14,'each base station, including the crew post, has a physical sign');
const portalPlaque=refit.scene.getObjectByName('mounted-face:portal');
assert(portalPlaque.position.x-portalPlaque.geometry.parameters.width/2>1.6,'portal plate is offset from the upper ring sightline');
const portalPlaqueMount=refit.scene.getObjectByName('mounted-back:portal');
assert(Math.abs(portalPlaqueMount.position.z-portalPlaqueMount.scale.z/2+15.17)<.00001,'plate mounts directly on the crossbeam');
for(const face of builtSigns){
 const id=face.userData.fixture,back=refit.scene.getObjectByName('mounted-back:'+id);
 assert(back&&face.position.z>back.position.z&&face.position.z-back.position.z<.022);
 assert.equal(back.position.y,face.position.y);
 assert(back.scale.x>face.geometry.parameters.width);
 if(id==='portal'||id.endsWith('-bay'))continue;
 const fixt=refit.layout.fixtures.find(o=>o.id===(id.startsWith('books-')?'books':id));
 assert(fixt,'sign belongs to a physical fixture');
 const w=face.geometry.parameters.width;
 assert(Math.abs(face.position.x-fixt.x)+w/2<=fixt.w/2+.011,'sign stays inside fixture width: '+id);
 assert(face.position.y<1.22,'table-mounted labels sit below the counter surface');
 const approach=EdenExpeditionWorld.approach(refit.layout,fixt.id);
 assert(approach[1]-face.position.z>=.48,'player approach clears the sign front');
}
assert.equal(baseLights.length,4);
refit.detail('low');assert.equal(baseLights.filter(o=>o.visible).length,2,'low passes two point lights to renderer');
assert.equal(cap.material.bumpMap,null,'low keeps the paint without sampling relief');
assert.equal(plinth.material.bumpMap,null);
assert.deepEqual(baseLights[0].position.toArray(),[-5.4,4.62,3.8]);
refit.tick(200,view,false,{briefed:false});assert.equal(baseLights[3].color.getHex(),0xe29661);
refit.tick(300,view,false,{briefed:true});assert.equal(baseLights[3].color.getHex(),0x64dbdc);
refit.detail('high');assert.equal(baseLights.filter(o=>o.visible).length,4);
assert.deepEqual(baseLights[0].position.toArray(),[0,4.46,11]);assert.equal(baseLights[3].intensity,2.73);
refit.detail('low');assert.equal(baseLights[3].color.getHex(),0x64dbdc,'changing graphics does not reset portal signal');
for(const side of ['east','west']){
 const face=refit.scene.getObjectByName('panel-face-'+side),frame=refit.scene.getObjectByName('panel-frame-'+side);
 assert(face&&frame,side+' service display mounted on its frame');
 assert(face.position.z>frame.position.z+frame.scale.z/2);
 assert(face.position.z-frame.position.z-frame.scale.z/2<.009,'no visible air gap');
 const width=face.geometry.parameters.width;
 assert(Math.abs(face.position.x)-width/2>5.7,'fixture leaves the centre portal lane open');
 assert.equal(face.userData.linked,true);
 const rev=face.material.map.version;
 refit.tick(400,view,false,{briefed:true});assert.equal(face.material.map.version,rev,'steady display does not keep uploading a texture');
}
refit.tick(500,view,false,{briefed:false});
assert.equal(refit.scene.getObjectByName('panel-face-west').userData.linked,false);
refit.dispose();
const voiceVM={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../dist/live-voice.js'),'utf8'),voiceVM);
for(const filename of Object.values(voiceVM.window.EdenLiveVoice.clips)){
 assert.match(filename,/^(eva|hero|lera)-\d{2}\.mp3$/);
 assert(fs.statSync(require.resolve('../dist/expedition-voices/'+filename)).size>1024,'manifest only references actual nonempty recordings');
}
console.log('PASS base refit: partition clearance, unchanged portal and route, and floor relief in higher presets.');
