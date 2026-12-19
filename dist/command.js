(function(host,doc){
'use strict';
const $=id=>doc.getElementById(id),T=host.THREE,Motion=host.EdenMotion,C=host.EdenCommandDeck,A=host.EdenCommandArena;
let store=null;try{store=host.localStorage}catch{}
const read=(k,v)=>{try{return JSON.parse(store?.getItem(k))??v}catch{return v}};
const reson=read('eden-resonance-01',null),permit=host.EdenCheckpoints.open(store,'prologue').load();
const allowed=reson?.format===1&&host.EdenResonance?.clean(reson.data).completed===true&&read('eden-engineering-01',null)?.data?.phase==='departed';
const key='eden-command-01',prior=read('eden-command-01',null),engineering=read('eden-engineering-01',{})?.data;
const pref=read('eden-controls-and-mix',{});
const sound=(()=>{try{return store?.getItem('eden-sound')!=='off'}catch{return true}})();
const canKnife=!!permit?.knifeFound;
const gear=host.EdenRecovery,suit=gear?.colors?.[gear.readSuitColor(store)]??null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true,low=matchMedia('(pointer:coarse)').matches;
const deck=C.layout(host.EdenEngineeringDeck);
const score=host.EdenBreachCue?.soundtrack(src=>new Audio(src),2,true),view=$('view'),mapCtx=$('map').getContext('2d');
const jump=Motion.jumping(),walk=Motion.walkingView();
let sim,state,world,cam,renderer,gun,blade,atlas,visual,bolt,items=new globalThis.Map();
let mode='menu',yaw=0,pitch=0,time=0,last=0,paintAt=0,target=null,slot='emitter',damage=0,recoil=0,swap=0,swing=0,recharge=0,stepDistance=0,freeze=false;
let cueUntil=0,voiceUntil=0,spoke=new Set(),voiceQueue=[];
let radioIndex=-1,radioDue=0,radioReady=false;
const radioLines=['commandBeacon','commandClearance','commandUnknown','commandCoordinates'];
const durations={commandArming:3.474,commandBreach:5.434,commandBeacon:8.359,commandClearance:4.311,commandUnknown:2.743,commandCoordinates:5.565};
const lines=host.EdenVoices?.lines||{};
const ref={
 commandArming:{speaker:'ЭВА',text:'Три контура восстановлены. Перехожу на захват сигнала.'},
 commandBreach:{speaker:'АТЛАС-09',text:'Биологические сигнатуры в центральном отсеке. Я прикрою проход.'},
 commandBeacon:{speaker:'«Маяк» · радиосвязь',text:'Всем действующим подразделениям. Говорит научная база «Маяк». Мы продолжаем функционировать. Биологическая угроза сохраняется.'},
 commandClearance:{speaker:'«Маяк» · радиосвязь',text:'Если вы обнаружили человеческую активность, немедленно свяжитесь с нами.'},
 commandUnknown:{speaker:'Неизвестный голос',text:'Не доверяйте центральному протоколу.'},
 commandCoordinates:{speaker:'ЭВА',text:'Источник сигнала определён. Координаты базы «Маяк» на поверхности Земли внесены в журнал.'}
};
const radioNote='Метка «Маяк» · Земля · орбитальная сетка E07–06/31 · приёмный сектор 07. Координаты сохранены для подготовки спуска.';
function say(id){if(sound&&pref.voice!==0&&pref.draft!==false&&lines[id])host.EdenVoices.play(id,pref.voice??.72);}
function line(node,id){
 const q=lines[id]||ref[id];if(!q)return;
 const b=doc.createElement('b');b.textContent=q.speaker+' · ';node.replaceChildren(b,doc.createTextNode(q.text));node.hidden=false;say(id);
}
function ping(id){
 if(spoke.has(id))return;spoke.add(id);voiceQueue.push(id);
 if(voiceUntil<=time)playPending();
}
function playPending(){
 const id=voiceQueue.shift();if(!id){$('subtitle').hidden=true;return;}
 line($('subtitle'),id);$('subtitle').hidden=(pref.subtitles===false&&sound&&pref.voice!==0&&pref.draft!==false);
 voiceUntil=time+(durations[id]??2.5)+.22;
}
function notice(txt){$('cue').textContent=txt;$('cue').hidden=false;cueUntil=time+3.0;}
function save(next){
 if(prior&&prior.format!==1)return;
 try{const raw=JSON.stringify({format:1,data:next});if(store?.getItem(key)!==raw)store?.setItem(key,raw)}catch{}
}
const saved=()=>{const v=read(key,null);return v?.format===1?v.data:{hp:Math.max(62,engineering?.hp??100),energy:Math.max(24,engineering?.energy??32),credits:engineering?.credits??0};};
let audio=null,machine=null;
function prepareAudio(){
 if(!sound||pref.fx===0)return;
 const AudioCtx=host.AudioContext||host.webkitAudioContext;if(!AudioCtx)return;
 try{
  audio??=new AudioCtx();audio.resume?.().catch(()=>{});
  if(!machine){
   machine=audio.createGain();machine.gain.value=0;machine.connect(audio.destination);
   const length=audio.sampleRate*3,buffer=audio.createBuffer(1,length,audio.sampleRate),samples=buffer.getChannelData(0);
   let v=0;for(let i=0;i<length;i++){v=(v+(Math.random()*2-1)*.025)/1.07;samples[i]=v*3;}
   const source=audio.createBufferSource(),f=audio.createBiquadFilter();source.buffer=buffer;source.loop=true;f.type='lowpass';f.frequency.value=230;source.connect(f);f.connect(machine);source.start();
  }
 }catch{}
}
function ambient(on){if(machine)machine.gain.setTargetAtTime(on?.046*(pref.fx??.83):0,audio.currentTime,.25);}
function fx(name,p=null){
 if(!audio||audio.state!=='running')return;
 const [hi,lo,tone,vol]={
  player:[315,86,.12,.143],atlas:[172,54,.24,.093],hurt:[81,40,.16,.109],step:[113,59,.093,.083],gate:[401,642,.27,.12],knife:[225,88,.13,.06],radio:[500,705,.22,.07]
 }[name]||[300,120,.095,.075];
 const n=audio.currentTime,volume=(pref.fx??.79)*vol*(p?1/(1+Math.hypot(p.x-cam.position.x,p.z-cam.position.z)*.18):1);if(volume<=0)return;
 const osc=audio.createOscillator(),v=audio.createGain();
 osc.type=name==='gate'||name==='radio'?'sine':'triangle';osc.frequency.setValueAtTime(hi,n);osc.frequency.exponentialRampToValueAtTime(lo,n+tone);
 v.gain.setValueAtTime(.0001,n);v.gain.exponentialRampToValueAtTime(Math.max(.00016,volume),n+.011);v.gain.exponentialRampToValueAtTime(.0001,n+tone);
 osc.connect(v);v.connect(audio.destination);osc.start(n);osc.stop(n+tone+.012);
}
function event(e){
 if(e.type==='terminal'){fx('gate');notice('Контуры связи: '+e.on+' / 3');if(e.on===3)ping('commandArming');}
 if(e.type==='wave'){fx('gate');notice('БИОЛОГИЧЕСКАЯ УГРОЗА · ВОЛНА '+(e.wave+1)+' / 3');if(e.wave===0)ping('commandBreach');}
 if(e.type==='breather')notice('Коридор свободен. Перегруппируйся перед следующей волной.');
 if(e.type==='carrier'){fx('radio');notice('Приёмник обнаружил голосовой канал. Войди в обзорную галерею.');}
 if(e.type==='hurt'){damage=.78;fx('hurt');}
 if(e.type==='down'){damage=1;setTimeout(()=>show('down','Связь прервана','Вернись к последней точке центрального отсека.','К КОНТРОЛЬНОЙ ТОЧКЕ'),0);}
 if(e.type==='vanish'){const v=visual.get(e.id);if(v){v.fall=0;v.dropped=e.at;}}
 if(e.type==='pickup'){fx('gate');notice(e.key==='hp'?'Аптечка использована.':e.key==='credits'?'Жетоны снабжения зачислены.':'Энергия излучателя пополнена.');}
 if(e.type==='knife'){swing=1;fx('knife');}
 if(e.type==='pulse'||e.type==='atlasPulse'){
  const origin=new T.Vector3(e.at.x,e.at.y,e.at.z),end=new T.Vector3(e.to.x,e.to.y,e.to.z).sub(origin),length=end.length();
  cam.updateMatrixWorld(true);
  bolt.emit(e.type==='pulse'?gun.flash:null,origin,end.normalize(),length,!!e.hit||length<31.9);
  if(e.type==='pulse'){recoil=1;fx('player');}
  else fx('atlas',e.at);
 }
}
function supplies(){
 const geo=new T.BoxGeometry(1,1,1),base=new T.MeshStandardMaterial({color:0x273b4d,metalness:.49,roughness:.65});
 const body={
  energy:new T.MeshStandardMaterial({color:0x69c4ff,emissive:0x22a2eb,emissiveIntensity:.72,roughness:.56}),
  hp:new T.MeshStandardMaterial({color:0xc2ded4,roughness:.62,metalness:.22}),
  credits:new T.MeshStandardMaterial({color:0xb89556,metalness:.58,roughness:.50})
 };
 function part(p,m,x,y,z,w,h,d){
  const n=new T.Mesh(geo,m);n.position.set(x,y,z);n.scale.set(w,h,d);p.add(n);return n;
 }
 for(const v of A.supplies){
  const o=new T.Group();o.position.set(v.x,deck.terrain(v.x,v.z),v.z);o.rotation.y=(v.x+v.z)*.2;
  part(o,base,0,.07,0,.54,.145,.32);part(o,body[v.key],0,.155,0,.44,.066,.296);
  for(const s of [-1,1])part(o,base,s*.244,.107,0,.055,.17,.31);
  if(v.key==='hp'){part(o,base,0,.193,0,.17,.018,.042);part(o,base,0,.194,0,.042,.018,.16);}
  world.scene.add(o);items.set(v.id,o);
 }
 blade=new T.Group();const bg=new T.Shape();
 bg.moveTo(-.059,0);bg.lineTo(.055,0);bg.lineTo(.052,.213);bg.lineTo(-.009,.321);bg.lineTo(-.043,.239);bg.closePath();
 const shard=new T.Mesh(new T.ExtrudeGeometry(bg,{depth:.014,bevelSize:.006,bevelThickness:.006,bevelSegments:2}),new T.MeshStandardMaterial({color:0x89b0be,roughness:.34,metalness:.65}));
 const glove=new T.MeshStandardMaterial({color:suit?.[1]??0x31404e,metalness:.17,roughness:.71});
 blade.add(shard);part(blade,base,0,-.021,0,.157,.046,.069);part(blade,glove,0,-.091,.027,.128,.145,.142);part(blade,glove,.027,-.182,.096,.159,.119,.269);
 cam.add(blade);
}
function assets(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!low,alpha:false,powerPreference:'high-performance'});
 renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
 world=host.EdenCommandArt.build(T,deck,host.EdenCommandOrbit,doc,{low,reduced});
 cam=new T.PerspectiveCamera(73,1,.05,159);cam.rotation.order='YXZ';world.scene.add(cam);
 gun=host.EdenEquipment.create(T,false);if(suit)gun.rig.userData.suitTone?.(suit[1],suit[2]);cam.add(gun.rig);
 $('weapon').hidden=!canKnife;
 bolt=host.EdenEquipment.plasmaFX(T,world.scene,{reduced});atlas=host.EdenAtlas.create(T);world.scene.add(atlas.root);
 visual=new globalThis.Map();
 for(const e of C.waveSpawns.flat()){
  const o=host.EdenCreatures.create(e.kind,T);world.scene.add(o.mesh);o.mesh.visible=false;
  visual.set(e.id,{...o,age:0,fall:.8,dropped:null});
 }
 supplies();
 sim=A.create(C,deck,host.EdenEngineeringEncounter,saved(),{event,checkpoint:save,playerScale:host.EdenStoryMode?.scale()});state=sim.snapshot();
 addEventListener('resize',resize);resize();spawn();save(state);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden&&mode==='run')pause();if(doc.hidden&&mode==='radio'){radioIndex=-1;host.EdenVoices?.stop();}});
}
function spawn(){
 const [x,z]=sim.spawn();cam.position.set(x,deck.terrain(x,z)+1.68,z);yaw=pitch=damage=recharge=0;stepDistance=0;
 jump.reset();walk.reset();world.tick(state,0,cam.position,time);
 for(const v of visual.values()){v.mesh.visible=false;v.dropped=null;v.fall=.74;}
}
function resize(){
 if(!renderer)return;
 cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?1.15:1.55));renderer.setSize(innerWidth,innerHeight,false);
 freeze=false;
}
function show(m,title,txt,cta){
 if(!renderer&&m==='down')return;
 mode=m;control.reset();ambient(false);score?.stop();host.EdenVoices?.stop();doc.exitPointerLock?.();$('subtitle').hidden=true;
 $('title').textContent=title;$('menuText').textContent=txt;$('start').textContent=cta;$('menu').setAttribute('open','');
}
function begin(){
 if(!allowed)return;
 try{if(!renderer){assets();requestAnimationFrame(step);}else if(mode==='down'){
   sim.restore(saved());state=sim.snapshot();spawn();}
 }catch(e){$('start').hidden=true;$('menuText').textContent='Трёхмерная сцена не запустилась. Попробуй на другом устройстве.';console.error(e);return;}
 mode='run';control.reset();$('heads').hidden=false;$('menu').removeAttribute('open');prepareAudio();ambient(true);
 if(sound&&pref.music!==0)score?.arm();control.lock();hud();
}
$('start').onclick=begin;
if(!allowed){$('start').hidden=true;$('menuText').textContent='Центральный отсек откроется после полного анализа С-01 в жилом секторе.';}
function pause(){if(mode==='run')show('paused','Пауза','Три контура связи. Одна попытка услышать Землю.','ПРОДОЛЖИТЬ');}
function swapWeapon(){
 if(!canKnife)return;
 slot=slot==='knife'?'emitter':'knife';swap=1;recoil=swing=recharge=0;
 $('weapon').textContent=slot==='emitter'?'ИЗЛУЧАТЕЛЬ':'НОЖ';
 $('fire').textContent=slot==='emitter'?'ОГОНЬ':'ВЗМАХ';
}
function charge(){
 if(slot==='emitter'&&!recharge&&state.energy<8){recharge=2.65;notice('Резервная зарядка: 8 импульсов.');}
}
function action(){
 if(mode!=='run'||!target)return;
 if(target==='contact'){openRadio();return;}
 if(target==='transport'&&state.signal){save(state);host.location.href='descent.html';return;}
 sim.use(target,cam.position);state=sim.snapshot();hud();
}
$('use').onclick=action;
function sources(all=false){
 const p=cam.position,list=[];
 if(state.signal)list.push({id:'transport',x:0,z:-58.96,label:'ПРОЙТИ В ТРАНСПОРТНЫЙ АНГАР'});
 for(const id of ['west','east','lower','contact']){
  if(id==='contact'?(!['signal','received'].includes(state.phase)||state.signal&&!all):state.phase!=='arrival'||state.terminals.includes(id))continue;
  const [x,z,label]=deck.stations[id];list.push({id,x,z,label:id==='contact'?'ПРИНЯТЬ СИГНАЛ':label.toUpperCase()});
 }
 for(const m of A.supplies){
  if(state.supplies.includes(m.id)||m.key==='hp'&&state.hp>=100)continue;
  list.push({...m,label:m.key==='hp'?'ИСПОЛЬЗОВАТЬ АПТЕЧКУ':m.key==='energy'?'ВЗЯТЬ ЭНЕРГОЯЧЕЙКУ':'ПОДОБРАТЬ ЖЕТОНЫ'});
 }
 return list.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
}
function hud(){
 const o={arrival:'Восстановить терминалы связи '+state.terminals.length+' / 3',arming:'Дождаться захвата орбитального канала',fight:'Отбить атаку вместе с АТЛАСОМ · волна '+(state.wave+1)+' / 3',regroup:'Перегруппироваться перед следующей волной',signal:'Принять сигнал на пульте в обзорной галерее',received:'Координаты «Маяка» сохранены. Подойди к транспортному шлюзу.'};
 $('objective').textContent=o[state.phase];$('hp').textContent=state.hp;$('energy').textContent=state.energy;$('credits').textContent=state.credits;$('radioLog').hidden=!state.signal;
 $('elevation').textContent=deck.terrain(cam.position.x,cam.position.z)>.53?'ВЕРХНЯЯ ПЛАТФОРМА':'НИЖНИЙ УРОВЕНЬ';
 const p=cam.position,h=deck.terrain(p.x,p.z),list=sources(),action=list.find(x=>Math.hypot(x.x-p.x,x.z-p.z)<2.22&&Math.abs(deck.terrain(x.x,x.z)-h)<.5);
 target=action?.id??null;$('use').hidden=!action;if(action)$('use').textContent=(low?'':'E · ')+action.label;
 const c=$('charge');c.hidden=slot!=='emitter'||state.energy>=8;c.textContent=recharge?'ЗАРЯДКА…':'ЗАРЯД';
 drawMap(list);
}
function drawMap(list){
 if(!mapCtx)return;
 const c=mapCtx,v=cam.position,k=3.0,px=x=>115+x*k,pz=z=>16+(z+69)*k;
 c.clearRect(0,0,230,270);c.fillStyle='#0b1926';c.fillRect(0,0,230,270);
 for(const p of Object.values(deck.zones)){
  c.fillStyle='#203d50';c.fillRect(px(p.x0),pz(p.z0),(p.x1-p.x0)*k,(p.z1-p.z0)*k);c.strokeStyle='#4b809a';c.strokeRect(px(p.x0),pz(p.z0),(p.x1-p.x0)*k,(p.z1-p.z0)*k);
 }
 for(const b of deck.terraces){c.fillStyle='#6b8eb2';c.fillRect(px(b.x0),pz(b.topFar),(b.x1-b.x0)*k,(b.topNear-b.topFar)*k);}
 c.fillStyle='#f9c390';
 for(const b of list.filter(x=>['west','east','lower','contact','transport'].includes(x.id))){
  c.beginPath();c.arc(px(b.x),pz(b.z),5.2,0,Math.PI*2);c.fill();
 }
 const a=sim.atlas;c.fillStyle='#a1a8e4';c.fillRect(px(a.x)-2.5,pz(a.z)-2.5,5,5);
 c.save();c.translate(px(v.x),pz(v.z));c.rotate(-yaw);c.fillStyle='#aff7ff';c.beginPath();c.moveTo(0,-10);c.lineTo(6,7);c.lineTo(-6,7);c.closePath();c.fill();c.restore();
}
function transcript(open=true){
 radioReady=true;$('transcript').hidden=!open;
 if(open){
  const box=$('transcript');box.replaceChildren();
  for(const id of radioLines){
   const q=lines[id]||ref[id],p=doc.createElement('p'),b=doc.createElement('strong');b.textContent=q.speaker+' · ';
   p.append(b,doc.createTextNode(q.text));box.appendChild(p);
  }
  if(state.signal){const p=doc.createElement('p');p.textContent=radioNote;box.appendChild(p);}
 }
 $('radioSave').hidden=state.signal;
}
function openRadio(){
 if(mode!=='run'||!['signal','received'].includes(state.phase))return;
 mode='radio';voiceQueue=[];control.reset();doc.exitPointerLock?.();ambient(false);host.EdenVoices?.stop();
 $('radio').setAttribute('open','');$('subtitle').hidden=true;$('signalMark').textContent='СИГНАЛ С ПОВЕРХНОСТИ';
 $('receiveLine').textContent=state.signal?radioNote:'Метка передачи распознана. Запись можно прослушать или прочитать.';
 $('transcript').hidden=true;$('radioSave').hidden=true;radioReady=state.signal;radioIndex=-1;radioDue=0;
 if(state.signal)transcript();
}
function radioNext(){
 if(radioIndex<0)return;
 const id=radioLines[radioIndex++];
 if(!id){radioIndex=-1;$('signalMark').textContent='ПЕРЕДАЧА ЗАВЕРШЕНА';transcript();return;}
 line($('receiveLine'),id);radioDue=time+durations[id]+(id==='commandUnknown'?.72:.29);
 $('signalMark').textContent=id==='commandUnknown'?'ЧУЖАЯ ЧАСТОТА':id==='commandCoordinates'?'ЭВА / ЛОКАЛЬНЫЙ КАНАЛ':'МАЯК / НЕСУЩАЯ ЧАСТОТА';
}
$('radioPlay').onclick=()=>{if(mode==='radio'){prepareAudio();radioIndex=0;$('transcript').hidden=true;radioNext();}};
$('radioTranscript').onclick=()=>transcript();
$('radioSave').onclick=()=>{
 if(!radioReady||state.signal||!sim.use('contact',cam.position))return;
 state=sim.snapshot();fx('radio');$('receiveLine').textContent=radioNote;$('signalMark').textContent='КООРДИНАТЫ СОХРАНЕНЫ';
 transcript();
};
function finishRadio(){
 if(mode!=='radio')return;radioIndex=-1;host.EdenVoices?.stop();$('radio').removeAttribute('open');mode='run';ambient(true);control.lock();hud();
}
$('radioClose').onclick=finishRadio;$('radioLog').onclick=openRadio;
const control=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),focus:$('focus'),fire:$('fire'),charge:$('charge'),jump:$('jump'),weapon:$('weapon'),pause:$('pause')},Motion,pref,{
 playing:()=>mode==='run',weaponAim:()=>slot==='emitter',jump:()=>jump.launch(),use:action,charge,weapon:swapWeapon,pause,escape(){
  if(mode==='radio')finishRadio();else if(mode==='paused')begin();else if(mode==='run')pause();
 }
});
function updatePlayer(dt,a){
 const sens=.00265*(Number(pref.sensitivity)||1)*(a.aim?.53:1);
 yaw-=a.dx*sens;pitch=Math.max(-1.22,Math.min(1.22,pitch-a.dy*sens*(pref.invert?-1:1)));
 cam.rotation.set(pitch,yaw,0,'YXZ');
 cam.fov+=((a.aim?56:73)-cam.fov)*Math.min(1,dt*11);cam.updateProjectionMatrix();
 const v=cam.position,vx=v.x,vz=v.z,move=dt*(a.fast?5.8:3.61);
 const {x:dx,z:dz}=host.EdenMotion.cameraMove(a.x,a.z,yaw,move);
 if(deck.walk(state,v.x,v.z,v.x+dx,v.z,.31))v.x+=dx;
 if(deck.walk(state,v.x,v.z,v.x,v.z+dz,.31))v.z+=dz;
 const d=Math.hypot(v.x-vx,v.z-vz),land=jump.tick(dt);v.y=deck.terrain(v.x,v.z)+1.68+jump.offset+(reduced?0:walk.tick(dt,d,a.fast,jump.offset,land));
 stepDistance+=d;if((stepDistance>(a.fast?1.64:1.14)&&!jump.active)||land){stepDistance=0;fx('step');}
 if(a.fire&&!recharge){
  const aim={x:-Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:-Math.cos(yaw)*Math.cos(pitch)};
  if(!sim.fire(v,aim,slot==='knife')&&!state.energy&&slot==='emitter'&&cueUntil<=time)notice('Нет энергии. Используй «Заряд» или клавишу R.');
 }
}
function display(dt,a){
 if(cueUntil<=time)$('cue').hidden=true;if(voiceUntil<=time&&(voiceQueue.length||!$('subtitle').hidden))playPending();
 damage=Math.max(0,damage-dt*1.65);$('damage').style.opacity=reduced?'0':String(damage);
 recoil=Math.max(0,recoil-dt*5.2);swap=Math.max(0,swap-dt*3.1);swing=Math.max(0,swing-dt*2.7);
 gun.rig.visible=slot==='emitter';gun.rig.position.set(a.aim?.043:.279,-.254-recoil*.01-swap*.15-(recharge?.107:0),-.595+.085*recoil);
 gun.rig.rotation.set(-.017+.093*recoil,a.aim?0:-.055,-swap*.20);
 gun.rig.userData.fx(reduced?0:recoil);gun.rig.userData.showCharge(state.energy);
 blade.visible=slot==='knife';
 const arc=reduced?0:Math.sin(swing*Math.PI);blade.position.set(.298-arc*.17,-.278-swap*.13,-.495-arc*.16);
 blade.rotation.set(-.74-arc*.81,arc*.81,-.22-arc*.64);
 const t=sim.atlas;atlas.root.visible=Math.hypot(t.x-cam.position.x,t.z-cam.position.z)<29;
 atlas.root.position.set(t.x,deck.terrain(t.x,t.z),t.z);atlas.root.rotation.y=t.yaw;
 atlas.pose(dt,{speed:t.move,aim:t.aim,kick:t.kick,time,reduced,reaction:t.stagger});
 const roster=new globalThis.Map(sim.roster.map(e=>[e.id,e]));
 for(const [id,v] of visual){
  const o=roster.get(id),alive=o?.hp>0;
  if(alive){
   v.dropped=null;v.age+=o.move*dt*(o.kind==='scuttler'?5.8:4.7);
   v.mesh.position.set(o.x,deck.terrain(o.x,o.z),o.z);v.mesh.rotation.set(0,o.yaw,o.hurt>0?o.hurt*.56:0);
   v.mesh.scale.setScalar(o.kind==='sentinel'?1.42:1);
   for(let i=0;i<v.limbs.length;i++)v.limbs[i].rotation.x=o.move>.1?Math.sin(v.age+i*1.6)*.41:o.phase==='strike'?.44+Math.sin(time*8)*.16:0;
   v.mesh.visible=Math.hypot(o.x-cam.position.x,o.z-cam.position.z)<34;
  }else if(v.dropped){
   v.fall+=dt;v.mesh.visible=v.fall<.62;v.mesh.rotation.x=-Math.min(1.4,v.fall*2.7);
  }else v.mesh.visible=false;
 }
 for(const [id,n] of items)n.visible=!state.supplies.includes(id);
 bolt.tick(dt);world.tick(state,dt,cam.position,time);
}
function step(stamp){
 if(!renderer)return;requestAnimationFrame(step);
 const dt=Math.max(.001,Math.min(.075,(stamp-(last||stamp))/1000));last=stamp;
 if(mode==='run'){
  freeze=false;time+=dt;const a=control.read(dt);
  if(mode!=='run')return;
  updatePlayer(dt,a);sim.tick(dt,cam.position);state=sim.snapshot();
  if(recharge){recharge=Math.max(0,recharge-dt);if(recharge===0&&sim.refill()){state=sim.snapshot();fx('gate');}}
  score?.tick(dt,.24+.76*sim.pressure(cam.position),pref.music??.65,sound&&state.phase==='fight');
  display(dt,a);if(time>=paintAt){paintAt=time+.095;hud();}renderer.render(world.scene,cam);
 }else if(mode==='radio'){
  freeze=false;time+=dt;score?.tick(dt,.1,pref.music??.65,false);
  if(radioIndex>=0&&time>=radioDue)radioNext();
  $('waveForm').style.transform='scaleY('+(radioIndex<0||reduced?.44:.37+.61*Math.abs(Math.sin(time*6.4)*Math.sin(time*8.15)))+')';
  world.tick(state,dt,cam.position,time);renderer.render(world.scene,cam);
 }else if(!freeze){renderer.render(world.scene,cam);freeze=true;}
}
})(window,document);
