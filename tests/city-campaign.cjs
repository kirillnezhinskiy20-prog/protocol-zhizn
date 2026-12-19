// Walk the staged campaign using the production input and frame handlers.
// No direct calls to loadArea, mission, or camera.position.set are made here.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const Three=require('../dist/vendor/three.min.js');
const handlers={},ids={},mem=new Map(),paint=[],routeLog=[];let raf,xyz,now=100,lowestHealth=100,sceneRenders=0;
const axes=[0,0,0,0],buttons=[],touch=process.argv.includes('--touch');
const voiceManifest=fs.readFileSync(require.resolve('../dist/live-voice.js'),'utf8'),played=[];
class AudioMock{
 constructor(src){this.src=src;this.paused=true;this.duration=4;this.events={};}
 play(){this.paused=false;played.push({src:this.src,player:this});this.onplaying?.();return Promise.resolve();}
 pause(){this.paused=true;}
 addEventListener(name,fn){this.events[name]=fn;}
}
const audioChanges=[],audioDest={};
class SpatialMock{
 constructor(){this.state='running';this.destination=audioDest;}
 get currentTime(){return now/1000;}
 node(){return {connect(){},disconnect(){}};}
 param(kind){return {value:0,setTargetAtTime(value){audioChanges.push([kind,value]);},setValueAtTime(value){this.value=value;},exponentialRampToValueAtTime(){}};}
 createOscillator(){
  return {...this.node(),frequency:this.param('osc'),start(t){if(t!==undefined)audioChanges.push(['tap',this.frequency.value,t]);},stop(){}};
 }
 createGain(){return {...this.node(),gain:this.param('gain')};}
 createStereoPanner(){return {...this.node(),pan:this.param('pan')};}
 createBiquadFilter(){return {...this.node(),frequency:this.param('cutoff')};}
 createMediaElementSource(){return this.node();}
}
const context2D=()=>new Proxy({}, {get:(obj,key)=>obj[key]??(key==='fillText'?(label)=>paint.push(label):key==='measureText'?()=>({width:45}):/^create.*Gradient$/.test(String(key))?()=>({addColorStop(){}}):()=>{})});
function element(){return {hidden:false,children:[],style:{},dataset:{},width:500,height:420,clientWidth:500,textContent:'',events:{},classList:{toggle(){}},addEventListener(n,f){(this.events[n]??=[]).push(f);},setAttribute(){},append(a){this.children.push(a);},replaceChildren(){this.children=[];},getBoundingClientRect(){return {width:90};},getContext:context2D};}
const $=id=>ids[id]??=element();
const doc={documentElement:{dataset:{}},getElementById:$,createElement:element,querySelector(){return null;},addEventListener(n,f){(handlers[n]??=[]).push(f);}};
class Renderer{constructor(){this.domElement=element();}setPixelRatio(){}setSize(){}render(_,cam){sceneRenders++;xyz=cam.position.toArray();}}
const env={THREE:{...Three,WebGLRenderer:Renderer},document:doc,Audio:AudioMock,AudioContext:SpatialMock,navigator:{getGamepads:()=>touch?[]:[{connected:true,axes,buttons}]},innerWidth:390,innerHeight:844,requestAnimationFrame:f=>{raf=f;},setTimeout(){},clearTimeout(){},addEventListener(){},matchMedia:()=>({matches:true}),localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},performance,console};
const story=process.argv.includes('--story'),muted=process.argv.includes('--mute');
if(muted)mem.set('eden-sound','off');
if(story)mem.set('eden-story-mode-v1','story');
const auditResume=process.argv.includes('--audit-resume-zero');
const completedHangar=process.argv.includes('--complete-hangar');
const canonical=completedHangar||process.argv.includes('--canonical-hangar'),locked=process.argv.includes('--locked-hangar');
if(canonical||locked)env.location={href:'',search:'?route=hangar0317'};
if(canonical)mem.set('eden-campaign-route-01',JSON.stringify({format:1,data:{phase:'hangar'}}));
if(completedHangar)mem.set('eden-expedition-1',JSON.stringify({saveVersion:1,token:true,record:true,lab:true,chem:true,artifact:true,testOwned:'unchanged'}));

if(auditResume)mem.set('eden-expedition-1',JSON.stringify({saveVersion:1,briefed:true,syncDone:true,zeroWest:true,zeroEast:true,zeroGate:true,zeroCore:true,zeroDensity:true,auditMarker:'preserve'}));
env.window=env;
vm.runInNewContext(voiceManifest,env);
for(const f of ['checkpoints.js','campaign-route.js','player-motion.js','player-navigation.js','story-mode.js','context-help.js','visual-cues.js','expedition-world.js','expedition.js'])vm.runInNewContext(fs.readFileSync(require.resolve('../dist/'+f),'utf8').replace('if(host.document&&host.THREE&&W)install(host.document,host.THREE);',''),env,{filename:f});
const W=env.EdenExpeditionWorld;
const game=env.EdenExpedition.install(doc,env.THREE);
assert.equal($('storyMode').value,story?'story':'normal');
$('guide').checked=false;$('audio').checked=!muted;$('quality').value='low';$('play').onclick();
if(locked){
 assert.equal($('play').hidden,true);assert.equal($('routeLinks').hidden,false);assert.equal(raf,undefined);
 assert(!mem.has('eden-campaign-route-01'));assert.match($('arrivalBrief').textContent,/ещё не открыт/);
 console.log('PASS №004.2: direct link without an Eden checkpoint cannot start the canonical hangar.');
 process.exit(0);
}
assert(env.EdenLiveVoice.synthetic);
const mix=env.EdenExpedition.creatureMix;
assert.equal(mix(4,0,0,false,false).side,'справа');
assert.equal(mix(4,0,Math.PI,false,false).side,'слева');
assert.equal(mix(0,8,Math.PI,false,false).side,'впереди');
assert.equal(mix(0,8,0,false,false).side,'сзади');
assert(mix(4,0,0,false,false).pan>0&&mix(4,0,Math.PI,false,false).pan<0);
assert(mix(4,0,0,false,true).volume<mix(4,0,0,false,false).volume);
assert.equal(mix(4,0,0,false,true).cutoff,1050);
const clips=env.EdenLiveVoice.clips;
if(!muted)assert.equal(played[0].src,'expedition-voices/'+clips[canonical?'in':auditResume?'ready':'intro'],'correct entrance audio');
else{assert.equal(played.length,0);assert.equal($('speaker').textContent,'ГЕРОЙ');assert.match($('words').textContent,/03:17/);assert(!$('radio').hidden);}
function step(ms=16){raf(now+=ms);if(Number.isFinite($('hp').textContent))lowestHealth=Math.min(lowestHealth,$('hp').textContent);}
function press(code){for(const f of handlers.keydown)f({code,repeat:false,preventDefault(){}});for(const f of handlers.keyup)f({code});}
function select(start){const b=$('options').children.find(b=>b.textContent.startsWith(start));assert(b,'missing option '+start+' in '+$('modalName').textContent);b.onclick();}
function close(){$('close').onclick();}
function pointer(name,x=0,y=0){for(const f of $('stick').events[name]??[])f({pointerId:45,clientX:45+x,clientY:790+y,pointerType:'touch'});}
function walk(g,x,z){
 assert(xyz&&W.segment(g,xyz[0],xyz[2],x,z,false),'invalid test leg at '+[...xyz,x,z]);
 if(touch)pointer('pointerdown');
 for(let i=0;i<1150;i++){
  const dx=x-xyz[0],dz=z-xyz[2],dist=Math.hypot(dx,dz);
  if(dist<.055){if(touch)pointer('pointerup');else axes[0]=axes[1]=0;return;}
  const s=Math.min(1,dist/.13);
  if(touch){const radius=4+(90*.35-4)*s;pointer('pointermove',radius*dx/dist,radius*dz/dist);}
  else{const m=.19+.81*s;axes[0]=m*dx/dist;axes[1]=m*dz/dist;}
  step();
  assert($('dialog').hidden,'travel interrupted by '+$('modalName').textContent+' at '+xyz.join(', '));
 }
 assert.fail('walk stalled at '+xyz.join(', ')+' towards '+[x,z]);
}
function via(id,points=[]){
 const g=W.layout(game.zone());step();
 for(const [x,z] of points)walk(g,x,z);
 const path=W.navigation(g,id,false)(xyz[0],xyz[2]);assert(path.length,id+' has no walkable route');
 for(const [x,z] of path)walk(g,x,z);
 const [x,z]=g.targets[id];assert(Math.hypot(x-xyz[0],z-xyz[2])<2.8);
 if(touch)$('use').onclick();else press('KeyE');
 assert(!$('dialog').hidden,'physical interaction failed: '+id+' / '+xyz);
 routeLog.push(id);
}
if(canonical){
 step();assert.equal(game.zone(),'raid');
 const g=W.layout('raid');assert(W.pass(g,xyz[0],xyz[2],true));
 assert(Math.hypot(xyz[0]-g.spawn[0],xyz[2]-g.spawn[1])<.001);
 $('guide').checked=true;$('guide').onchange();step();
 assert(!$('guidance').hidden,'canonical Hangar guide offers a path or nearby confirmation');
 assert.match($('guideText').textContent,completedHangar?/Цель рядом/:/По маршруту:/);
 if(!completedHangar)assert.match($('task').textContent,/западный шлюз/);
 if(canonical){$('radio').hidden=true;$('evaHelpAsk').onclick();for(let i=0;i<12;i++)step();assert(!$('evaHelpPanel').hidden);$('evaHelpMore').onclick();for(let i=0;i<10;i++)step();assert.match($('evaHelpText').textContent,completedHangar?/Маяк/:/жетон/);$('evaHelpClose').onclick();}


 via('return');
 if(completedHangar){
  const legacy=mem.get('eden-expedition-1'),put=env.localStorage.setItem;
  env.localStorage.setItem=(k,v)=>{if(k==='eden-campaign-route-01')throw new Error('test denied write');return put(k,v);};
  select('Открыть переход');
  assert.match($('modalName').textContent,/не сохранён/);
  assert.equal(env.location.href,'');
  assert.equal(JSON.parse(mem.get('eden-campaign-route-01')).data.phase,'hangar');
  env.localStorage.setItem=put;select('Открыть переход');
  assert.equal(env.location.href,'mayak-base.html');
  assert.equal(JSON.parse(mem.get('eden-campaign-route-01')).data.phase,'mayak');
  assert.equal(JSON.parse(mem.get('eden-expedition-1')).testOwned,'unchanged');
  assert.equal(JSON.parse(legacy).testOwned,'unchanged');
  if(muted)assert.equal(played.length,0);
  console.log('PASS №004.3: hangar beacon requires documented clues, saves transition before departure, supports retry'+(muted?' with sound off.':'.'));
 }else{
  assert(!$('options').children.some(b=>b.textContent.includes('Открыть переход')));
  select('Вернуться на «Эдем»');
  assert.equal(env.location.href,'index.html');
  assert.equal(JSON.parse(mem.get('eden-campaign-route-01')).data.phase,'hangar');
  console.log('PASS №004.2: canonical hangar spawns at the real entrance and the physical return beacon reaches Eden.');
 }
 process.exit(0);
}
if(auditResume){
 via('portal');select('Сектор Ноль /');step();
 assert.equal(game.zone(),'zero');assert(Math.abs(xyz[0])<.001&&Math.abs(xyz[2]-2)<.001,'old save resumes at a passable Sector Zero entrance');
 const sector=W.layout('zero');
 assert(!W.pass(sector,0,-25,true)&&W.pass(sector,0,-25,false));
 via('sixLift');select('Спуститься');assert.equal(game.zone(),'six');
 via('sixExit');select('Подняться');assert.equal(game.zone(),'zero');
 via('return');select('Вернуться на базу');assert.equal(game.zone(),'base');
 assert.equal(JSON.parse(mem.get('eden-expedition-1')).auditMarker,'preserve');
 console.log('PASS №002: restored Sector Zero entrance, opened gate, lift and return beacon with original save retained.');
 process.exit(0);
}
via('sync');assert.match($('modalText').innerHTML,/Одной копии/);close();
via('brief');select('Принять задание');via('portal');select('Пустой город /');
const water=()=>{via('cityWater',[[-20,4]]);select('Проверить прибор');select('Измерить пробу А');select('Измерить пробу Б');select('А кислее');close();};
const garden=()=>{via('cityGarden',[[24,4]]);select('Подготовить сухой');select('Увлажнить');select('Промотать');select('В этом опыте');close();};
const gardenFirst=process.argv.includes('--garden-first');
if(gardenFirst)garden();else water();
assert.equal(game.zone(),'city');
const first=W.layout('city');
if(gardenFirst){walk(first,24,xyz[2]);walk(first,24,4);water();}
else{walk(first,-20,xyz[2]);walk(first,-20,4);garden();}
if(touch){
 via('cityOxWarm');select('Погрузить датчик');assert.match($('modalText').innerHTML,/8,3 мг\/л/);close();
 via('cityOxCold');select('Погрузить датчик');assert.match($('modalText').innerHTML,/11,2 мг\/л/);close();
 via('cityOxygen');select('Холодная проба');assert.match($('modalText').innerHTML,/Маяк поста горит/);close();
}
via('citySignal');select('Включить эфир');via('cityArchive');select('Забрать журнал');via('cityArchive');select('Спуститься');
via('vaultEnzyme');select('Измерить при 25');select('Измерить при 37');select('Измерить при 70');select('При сильном нагреве');close();
via('vaultRedox');select('Перенести электрон');select('А окислилась');close();
via('vaultCore');select('Сохранить оригинал');via('vaultExit');select('Выйти в город');
via('return');select('Вернуться на базу');assert.equal(game.zone(),'base');
assert.equal(env.EdenExpedition.next(game.getState(),'base'),'sync');
via('sync');select('Прибавить четыре');assert(!game.getState().syncDone);
select('Вычесть четыре');select('03:17');assert(!game.getState().syncDone);
select('03:20');assert(game.getState().syncDone);assert.match($('modalText').innerHTML,/Сектор Ноль/);close();
via('sync');assert.match($('modalText').innerHTML,/Сектор Ноль/);assert.equal($('options').children.length,0);close();
via('portal');select('Сектор Ноль /');assert.equal(game.zone(),'zero');assert($('fire').hidden);
via('zeroGate');assert.match($('modalText').innerHTML,/две копии/);close();
via(touch?'zeroEast':'zeroWest');select('Сохранить запись');
via(touch?'zeroWest':'zeroEast');select('Сохранить запись');
via('zeroGate');select('03:20');assert(!game.getState().zeroGate);
select('03:21');assert(game.getState().zeroGate);close();
via('zeroDensity');assert.match($('modalText').innerHTML,/Сначала внеси маршрут/);close();
via('zeroCore');select('Внести маршрут');assert.match($('modalText').innerHTML,/Первый ответ был автоматическим/);close();
via('zeroDensity');select('Обнулить');select('Налить 20 мл воды');
if(touch)select('Выбрать 30 мл');
for(const v of touch?[30,20]:[20,30]){
 select('Налить '+v+' мл пробы Б');select('Налить '+v+' мл пробы А');
 if(v===(touch?30:20))select('Выбрать '+(touch?20:30)+' мл');
}
assert.match($('modalText').innerHTML,/20,80 г.*21,60 г.*31,20 г.*32,40 г/);
select('Проба А');assert(!game.getState().zeroDensity);select('Проба Б');
assert(game.getState().zeroDensity);assert.match($('modalText').innerHTML,/шестой камеры/);close();
via('sixLift');select('Спуститься');assert.equal(game.zone(),'six');assert($('fire').hidden);
via('sixDesk');assert.match($('modalText').innerHTML,/двух отдельных постах/);close();
via('sixWindow');assert.match($('modalText').innerHTML,/Сначала пройди проверку/);close();
for(const id of touch?['sixLine','sixMirror']:['sixMirror','sixLine']){
 via(id);select('Послать четыре');select('Послать два');select('Записать');assert(game.getState()[id]);close();
}
via('sixDesk');
const beforeTaps=audioChanges.filter(row=>row[0]==='tap').length;
select('Послать пять');
const taps=audioChanges.filter(row=>row[0]==='tap').slice(beforeTaps);
assert.deepEqual(taps.map(row=>row[1]),[330,330,330,510,510,510,510,510],'distinct frequencies and response counts');
assert(taps.every((row,i)=>i===0||row[2]>taps[i-1][2]));
select('Теперь точно доказано');assert(!game.getState().sixReply);
select('Линия меняет ответ');assert(game.getState().sixReply);assert.match($('modalText').innerHTML,/сухого окна/);close();
via('sixWindow');
select('Сделать свет ярче');assert(!game.getState().sixWindowReady);
select('Приглушить свет');assert(game.getState().sixWindowReady);select('Посмотреть');
via('sixWindow');select(touch?'Мигнуть: длинный':'Мигнуть: короткий');
assert.match($('modalText').innerHTML,touch?/Ответ за стеклом: длинный, короткий, короткий/:/Ответ за стеклом: короткий, длинный/);
assert(!game.getState().sixWindowDone);select('Передать ответ');assert(game.getState().sixWindowDone);close();
via('sixTransfer');assert.match($('modalText').innerHTML,/Наша сторона: <strong>2/);
select('Сверить шкалы');assert.match($('modalText').innerHTML,/Разность: 2/);
select('Запросить один переход');assert(!game.getState().sixTransferDone);
select('Увеличить нашу');select('Увеличить нашу');
assert(!$('options').children.some(b=>b.textContent.includes('Запросить')),'changing the dial invalidates the previous reading');
select('Сверить шкалы');assert.match($('modalText').innerHTML,/Разность: 0/);
select('Запросить один переход');assert(game.getState().sixTransferDone);assert(!game.getState().sixRescue);close();
via('sixWindow');select('Подать знак Лере');assert.match($('modalText').innerHTML,/Двое остались/);
assert(game.getState().sixRescue);close();
via('sixExit');select('Подняться');assert.equal(game.zone(),'zero');
via('return');select('Вернуться на базу');assert.equal(game.zone(),'base');
via('portal');assert(!$('options').children.some(b=>b.textContent.includes('прямо к подъёму')));close();
via('lera');select(touch?'Сверить координаты':'Послушать Леру');
assert(!$('options').children.some(b=>b.textContent.includes('Сопоставить')));
select(touch?'Послушать Леру':'Сверить координаты');select('Сопоставить');
select('Остальные уже ждут');assert(!game.getState().leraDebrief);
select('Привязать высадку');assert(game.getState().leraDebrief);close();
via('portal');select('Шестая камера / прямо');assert.equal(game.zone(),'six');
via('cargoHatch');select('Войти на грузовую');assert.equal(game.zone(),'cargo');assert($('fire').hidden);
const freight=W.layout('cargo');
assert(!W.pass(freight,0,-16,true)&&W.pass(freight,0,-16,false),'cargo gate blocks the sole crossing until mass is checked');
via('cargoScale');assert.match($('modalText').innerHTML,/Ведомость находится слева/);close();
via('cargoLedger');select('Забрать ведомость');close();
via('cargoScale');select('Положить груз А');select('Запустить');assert(!game.getState().cargoGate);
select('Снять груз А');select(touch?'Положить груз В':'Положить груз Б');select(touch?'Положить груз Б':'Положить груз В');
assert.match($('modalText').innerHTML,/На весах: 20 \/ 20/);select('Запустить');assert(game.getState().cargoGate);close();
via('cargoCab');select('Сохранить маршрут');assert(game.getState().cargoCab);close();
via('cargoExit');select('Вернуться в Шестую');assert.equal(game.zone(),'six');
via('sixExit');select('Подняться');via('return');select('Вернуться на базу');
assert.equal(game.zone(),'base');
const result=JSON.parse(mem.get('eden-expedition-1'));
for(const id of ['cityWater','cityGarden','citySignal','cityArchive','vaultEnzyme','vaultRedox','vaultCore','syncDone','zeroWest','zeroEast','zeroGate','zeroCore','zeroDensity','sixMirror','sixLine','sixReply','sixWindowReady','sixWindowDone','sixTransferDone','sixRescue','leraDebrief','cargoLedger','cargoGate','cargoCab'])assert(result[id],id);
assert(!result.cityStamp&&!result.cityLog,'side branch must be optional');
assert(lowestHealth>0,'complete combat-mode route without requiring a respawn');
const dialogue=played.filter(p=>p.src.startsWith('expedition-voices/'));
assert(dialogue.some(p=>p.src==='expedition-voices/'+clips.vaultCore),'archive plays the hero audio');
assert.equal(new Set(dialogue.map(p=>p.player)).size,1,'dialogue reuses the initial gesture-authorized player');
assert(['pan','cutoff','gain'].every(k=>audioChanges.some(([type])=>type===k)),'monster clips update the audio graph in flight');
assert(played.some(p=>p.src.startsWith('monster-audio/')),'the active monsters play original creature audio');
assert(played.filter(p=>p.src.startsWith('monster-audio/')).every(p=>p.player.paused),'return to base stops all pending monster audio');
// A completed rehearsal should guide to the beacon when the full map opens.
const heardBeforeDemo=played.filter(p=>p.src.startsWith('monster-audio/')).length;
via('portal');select('Демонстрация опытов /');
water();walk(W.layout('city'),-20,xyz[2]);walk(W.layout('city'),-20,4);garden();
const g=W.layout('city');
$('guide').checked=true;$('guide').onchange();const before=$('guideText').textContent;
assert.match(before,/По маршруту/);paint.length=0;if(touch)$('mapToggle').onclick();else press('KeyM');
assert.equal($('guideText').textContent,before,'full map retains the demo exit path');
assert(paint.includes(g.targets.return[2])&&!paint.includes(g.targets.citySignal[2]));
const waitOnOverlay=(ms=500)=>{for(let i=0;i<ms/16;i++)step();};
step();const mapFrame=sceneRenders;waitOnOverlay();
assert.equal(sceneRenders,mapFrame,'city 3D idles behind the map in Smooth mode');
$('mapClose').onclick();step();assert.equal(sceneRenders,mapFrame+1,'3D resumes after closing the map');
$('journal').onclick();step();const journalFrame=sceneRenders;waitOnOverlay();
assert.equal(sceneRenders,journalFrame,'city 3D also idles behind the journal');
$('quality').value='medium';$('quality').onchange();waitOnOverlay();
assert(sceneRenders>journalFrame,'Balanced mode keeps the background live');
$('quality').value='low';$('quality').onchange();close();
$('mapToggle').onclick();

assert.equal(mem.get('eden-expedition-1'),JSON.stringify(result));
assert.equal(played.filter(p=>p.src.startsWith('monster-audio/')).length,heardBeforeDemo,'school demo plays no monster audio');
const count=played.length;$('audio').checked=false;$('audio').onchange();step();
assert.equal(played.length,count,'the master sound toggle prevents playback');
// Supplies are earned from unique progress flags, with no free demo rewards.
$('mapClose').onclick();via('return');select('Вернуться на базу');
via('supply');assert($('modalText').innerHTML.includes('На счету: <strong>'+(touch?8:6)));
const install=touch?'Добавить аптечку':'Установить ячейку';
const key=touch?'gearKit':'gearCell';
select(install);
assert(game.getState()[key]);
assert.equal($('options').children.filter(o=>o.textContent.startsWith(install)).length,0,'cannot buy the same item again');
assert.equal(env.EdenExpedition.supplyBalance(game.getState()),touch?5:2);
assert(JSON.parse(mem.get('eden-expedition-1'))[key],'purchase is written into the campaign save');
if(!touch)assert.equal($('energy').textContent,30);
close();via('portal');select('Пустой город /');
if(!touch)assert.equal($('energy').textContent,30,'larger capacity carries into the expedition');
if(touch){
 $('captions').checked=false;$('captions').onchange();
 assert.equal(mem.get('eden-exp-sound-captions'),'off');
 const beforeMuted=played.length;
 const g=W.layout('city');step();
 walk(g,23,4);walk(g,23,-19);
 for(let i=0;i<850&&$('hp').textContent>=100;i++)step();
 let cue=$('soundCue').textContent;
 for(let i=0;i<310&&!cue;i++){step();cue=$('soundCue').textContent;}
 assert.match(cue,/слева|справа|впереди|сзади/,'essential direction captions work with sound and background captions disabled');
 assert.equal($('soundCue').dataset.alert,'warning');
 assert.equal(played.length,beforeMuted);
 $('captions').checked=true;$('captions').onchange();
 assert.equal(mem.get('eden-exp-sound-captions'),'on');
 $('captions').checked=false;$('captions').onchange();assert($('soundCue').hidden||$('soundCue').dataset.alert==='warning','background captions off never suppress critical attack warnings');
 const damaged=$('hp').textContent;assert(damaged<100&&damaged>0);
 assert(!$('fieldKit').hidden&&!$('fieldKit').disabled);
 $('fieldKit').onclick();
 assert.equal($('hp').textContent,Math.min(100,damaged+25));
 assert.match($('fieldKit').textContent,/0\/1/);
 for(let i=0;i<850&&$('hp').textContent>=100;i++)step();
 const later=$('hp').textContent;assert(later<100&&later>0);
 $('fieldKit').onclick();assert.equal($('hp').textContent,later,'kit does not replenish itself in the field');
}
console.log('PASS walked campaign and protected demo map ('+(story?'Story, ':'')+(touch?'simulated touch':'simulated gamepad + keyboard')+', lowest health '+lowestHealth+'):',routeLog.join(' → '));
