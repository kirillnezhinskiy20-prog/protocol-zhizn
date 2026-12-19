(function(host,doc){
'use strict';
const $=id=>doc.getElementById(id);
const D=host.EdenEngineeringDeck,T=host.THREE,E=host.EdenEngineeringEncounter,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const permits=host.EdenCheckpoints.open(storage,'prologue').load();
const freshKey='eden-engineering-01';
const read=(k,v)=>{try{return JSON.parse(storage?.getItem(k))??v}catch{return v}};
const ready=permits?.chapterProtocol&&permits?.tissueComplete&&permits?.edenRoute==='orbital'&&(!permits.earthArrived||read(freshKey,null)?.format===1);
const pref=read('eden-controls-and-mix',{});
const gear=host.EdenRecovery,suit=gear?.colors?.[gear.readSuitColor(storage)]??null;
const canKnife=!!permits?.knifeFound;
const coarse=matchMedia('(pointer:coarse)').matches;
const audioEnabled=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const score=host.EdenBreachCue?.soundtrack(src=>new Audio(src),1,true);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true;
const smallQuality=coarse;
const button=$('start'),menu=$('menu'),canvas=$('view');
const keys=new Set(),padPrev=new Set(),touch={stick:null,look:null,fire:null,x:0,y:0,dx:0,dy:0,lastX:0,lastY:0};
let renderer,world,cam,sim,visual,atlas,gizmo,pickBoxes,props,bolt,map,time=0,mode='menu',last=0,yaw=0,pitch=0,
 damage=0,aim=false,fast=false,slot='emitter',target=null,flash=0,slotShift=0,swing=0,charge=0,pulse,spoken=[],subUntil=0,cueUntil=0;
const mapCtx=$('map').getContext('2d');
const jump=M.jumping(),walk=M.walkingView();
let frameState,stageName='';
const Nav=host.EdenPlayerNavigation;
const deckGuideEnabled=(()=>{try{return storage?.getItem('eden-exp-guide')!=='off'}catch{return true}})();
let playerGrid=null,deckTrail=[];
function showDeckGuide(){
 const bar=$('deckGuide');if(!bar)return;
 const p=goalPos(),x=cam.position.x,z=cam.position.z,phase=frameState.phase;
 if(!deckGuideEnabled||!Nav||!p||phase==='identified'){bar.hidden=true;deckTrail=[];return;}
 const gate=phase==='arrival'?0:phase==='repaired'?2:1;
 if(playerGrid?.gate!==gate){
  const grid=Nav.grid({bounds:[-16.05,11.06,-73.05,6.05],cell:.56,walk:(a,b,c,d)=>D.walk(frameState,a,b,c,d,.36)});
  playerGrid={gate,grid,key:'',trail:[]};
 }
 const g=playerGrid,key=phase+'|'+frameState.battery+'|'+Math.round(p.x*3)+'|'+Math.round(p.z*3);
 if(g.key!==key){
  const target={x:p.x,z:p.z};
  g.key=key;g.find=g.grid.to(p.x,p.z,{reach:1.55,canUse:(a,b)=>sim.nav.direct(frameState,{x:a,z:b},target,.10)});
  g.x=Infinity;g.z=Infinity;g.trail=[];
 }
 let next=Nav.bearing(g.trail,x,z,g.grid.clear);
 if(Math.hypot(x-g.x,z-g.z)>.38||!next&&g.trail.length){g.x=x;g.z=z;g.trail=g.find(x,z);next=Nav.bearing(g.trail,x,z,g.grid.clear);}
 if(!next){bar.hidden=true;deckTrail=[];return;}
 deckTrail=g.trail.slice(g.trail.indexOf(next));
 const meters=Math.ceil(Nav.length(x,z,deckTrail)),elev=Nav.elevation(x,z,next,D.heightAt);
 const arrow=$('deckArrow'),text=$('deckGuideText');
 arrow.hidden=meters<2&&!elev;arrow.textContent=elev==='down'?'↓':'↑';
 arrow.style.transform=elev?'none':'rotate('+(Math.atan2(next[0]-x,-(next[1]-z))+yaw)+'rad)';
 text.textContent=(elev==='up'?'Подъём · ':elev==='down'?'Спуск · ':'')+(meters<2?'Цель рядом':meters+' м по маршруту');
 bar.hidden=false;
}

const progress={
 arrival:'Восстановить связь в распределительном зале',
 relay:'Войти в машинный зал и обнаружить источник сигнала',
 identified:'Помочь АТЛАСУ очистить машинный зал',
 cleared:'Восстановить питание АТЛАСА',
 repaired:'Подойти к шлюзу жилого сектора',
 departed:'Техническая палуба пройдена'
};
const sentences={
 atlasWarning:['АТЛАС-09','Внимание. Гражданскому персоналу необходимо покинуть сектор.'],
 atlasHuman:['АТЛАС-09','Обнаружен человек. Повторное сканирование. Обнаружен человек. Я искал вас сорок семь дней.'],
 atlasRepaired:['АТЛАС-09','Основная директива: защита человеческой жизни. До настоящего момента выполнение директивы было невозможно.'],
 engineerLink:['ЭВА','Линия связи восстановлена. В машинном зале активна система защиты.'],
 engineerClear:['ЭВА','Машинный зал безопасен. Найди блок питания в ремонтной нише.'],
 engineerReady:['ЭВА','Блок питания закреплён. АТЛАС в строю. Шлюз жилого сектора разблокирован.']
};
const badge=(text)=>{
 $('cue').textContent=text;$('cue').hidden=false;cueUntil=time+3.1;
};
const audioDurations={atlasWarning:5.23,atlasHuman:8.16,atlasRepaired:8.39,engineerLink:4.55,engineerClear:4.13,engineerReady:5.44};
function say(k){
 const line=sentences[k];if(!line)return;
 spoken.push({k,line});
 if(subUntil<=time)playLine();
}
function playLine(){
 if(!spoken.length){$('subtitle').hidden=true;return;}
 const {k,line:[who,txt]}=spoken.shift();const b=doc.createElement('b');
 b.textContent=who+' · ';$('subtitle').replaceChildren(b,doc.createTextNode(txt));$('subtitle').hidden=(pref.subtitles===false&&audioEnabled&&pref.voice!==0&&pref.draft!==false);
 subUntil=time+Math.max(audioDurations[k]+.42,txt.length*.054);
 if(audioEnabled&&pref.voice!==0&&pref.draft!==false&&host.EdenVoices?.lines?.[k])host.EdenVoices.play(k,pref.voice??.8);
}
function getSaved(){
 const got=read(freshKey,null);
 return got?.format===1?got.data:{hp:permits?.hp??100,energy:Math.max(12,permits?.ammo??24),credits:permits?.credits??0};
}
function write(data){const raw=JSON.stringify({format:1,data});try{if(storage?.getItem(freshKey)!==raw)storage?.setItem(freshKey,raw)}catch{}}
function hud(force=false){
 $('hp').textContent=frameState.hp;$('energy').textContent=frameState.energy;$('credits').textContent=frameState.credits;
 const phase=frameState.phase;
 if(force||stageName!==phase){stageName=phase;$('objective').textContent=phase==='cleared'&&!frameState.battery?'Найти блок питания в ремонтной нише':progress[phase];}
}
function gameEvent(e){
 if(e.type==='phase'){
  if(e.event==='restoreLink')say('engineerLink');
  if(e.event==='meetAtlas')say('atlasHuman');
  if(e.event==='clearWave'){if(sim.snapshot().battery)badge('Машинный зал безопасен. Подай питание АТЛАСУ.');else say('engineerClear');}
  if(e.event==='getBattery')badge('Съёмный блок питания закреплён в держателе.');
  if(e.event==='installBattery'){say('atlasRepaired');say('engineerReady');}
  if(e.event==='leave'){
   setTimeout(()=>end(),360);
  }
  playFX('task');
 }
 if(e.type==='relayBlocked')badge('У пульта небезопасно. Сначала очисти распределительный зал.');
 if(e.type==='needsBattery')badge('Нужен переносной блок питания из ремонтной ниши.');
 if(e.type==='atlasWarning')say('atlasWarning');
 if(e.type==='pickup'){playFX('task');badge(e.key==='hp'?'Медицинский комплект использован.':e.key==='credits'?'Жетоны снабжения зачислены.':'Энергия излучателя пополнена.');}
 if(e.type==='atlasPulse'){
  const o=new T.Vector3(e.from.x+.20,D.heightAt(e.from.x,e.from.z)+1.63,e.from.z),dir=new T.Vector3(e.to.x-o.x,D.heightAt(e.to.x,e.to.z)+1.0-o.y,e.to.z-o.z);
  const reach=dir.length();bolt.emit(null,o,dir.normalize(),reach,true);playFX('atlas',e.from);
 }
 if(e.type==='pulse'){
  flash=1;const o=new T.Vector3(e.from.x,e.from.y,e.from.z),v=new T.Vector3(e.to.x-o.x,e.to.y-o.y,e.to.z-o.z);
  const reach=v.length();cam.updateMatrixWorld(true);bolt.emit(pulse.flash,o,v.normalize(),reach,!!e.hit||reach<28.9);playFX('pulse');
 }
 if(e.type==='knife'){swing=1;playFX('knife');}
 if(e.type==='atlasImpact')playFX('hit',e);
 if(e.type==='defeat'){const f=visual.get(e.id);if(f)f.fall=0;playFX('fall',e);}
 if(e.type==='playerImpact'){damage=.77;playFX('hit');}
 if(e.type==='playerDown'){damage=1;setTimeout(()=>defeat(),0);}
}
let audio=null,machine=null,breathFilter=null,walkBeat=0;
function audioReady(){
 if(!audioEnabled||pref.fx===0)return;
 const C=host.AudioContext||host.webkitAudioContext;if(!C)return;
 try{
  audio??=new C();audio.resume?.().catch(()=>{});
  if(!machine){
   machine=audio.createGain();machine.gain.value=0;machine.connect(audio.destination);
   const length=audio.sampleRate*3,buffer=audio.createBuffer(1,length,audio.sampleRate),samples=buffer.getChannelData(0);
   let v=0;for(let i=0;i<length;i++){v=(v+(Math.random()*2-1)*.025)/1.03;samples[i]=v*2;}
   const source=audio.createBufferSource();source.buffer=buffer;source.loop=true;
   breathFilter=audio.createBiquadFilter();breathFilter.type='lowpass';breathFilter.frequency.value=280;
   const rumble=audio.createOscillator(),quiet=audio.createGain();rumble.frequency.value=48;rumble.type='triangle';quiet.gain.value=.18;
   source.connect(breathFilter);breathFilter.connect(machine);rumble.connect(quiet);quiet.connect(machine);source.start();rumble.start();
  }
 }catch{}
}
const ambient=(on,engine=false)=>{
 if(!machine)return;
 const f=Math.max(0,Number(pref.fx??.72));machine.gain.setTargetAtTime(on?(engine?.10:.037)*f:0,audio.currentTime,.25);
 breathFilter.frequency.setTargetAtTime(engine?410:205,audio.currentTime,.28);
};
function playFX(name,p=null){
 if(!audio||audio.state!=='running')return;
 const tones={
  pulse:['triangle',308,87,.118,.145],atlas:['triangle',165,50,.242,.090],task:['sine',513,791,.23,.09],
  knife:['triangle',235,106,.086,.055],hit:['triangle',74,42,.14,.12],fall:['triangle',81,49,.24,.135],step:['triangle',124,68,.095,.075]
 };
 const row=tones[name];if(!row)return;
 const [type,a,b,d,v]=row,n=audio.currentTime,volume=(pref.fx??.72)*v*(p?1/(1+Math.hypot(p.x-cam.position.x,p.z-cam.position.z)*.18):1);
 if(volume<=0)return;
 const source=audio.createOscillator(),gain=audio.createGain();
 source.type=type;source.frequency.setValueAtTime(a,n);source.frequency.exponentialRampToValueAtTime(b,n+d);
 gain.gain.setValueAtTime(.0001,n);gain.gain.exponentialRampToValueAtTime(Math.max(.00016,volume),n+.011);gain.gain.exponentialRampToValueAtTime(.0001,n+d);
 source.connect(gain);gain.connect(audio.destination);source.start(n);source.stop(n+d+.015);
}
function prop(m,geo,x,y,z){
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);return o;
}
function fixedProps(){
 const metals={shell:new T.MeshStandardMaterial({color:0x647d89,metalness:.59,roughness:.43}),
  dark:new T.MeshStandardMaterial({color:0x263e48,metalness:.52,roughness:.59}),
  cell:new T.MeshStandardMaterial({color:0x6ab3f3,emissive:0x3989fb,emissiveIntensity:1.04,metalness:.36,roughness:.39}),
  med:new T.MeshStandardMaterial({color:0xc2ded8,metalness:.23,roughness:.66}),
  credit:new T.MeshStandardMaterial({color:0xd9ac68,emissive:0x805227,emissiveIntensity:.31,metalness:.6,roughness:.45})};
 function block(g,m,x,y,z,w,h,d){
  const child=prop(m,new T.BoxGeometry(w,h,d),x,y,z);g.add(child);return child;
 }
 function pack(type){
  const g=new T.Group();
  block(g,metals.dark,0,.079,0,.47,.151,.30);
  const used=type==='health'?metals.med:type==='credits'?metals.credit:metals.cell;
  block(g,used,0,.166,0,.35,.077,.213);
  block(g,metals.shell,0,.213,.09,.38,.037,.087);
  for(const s of [-1,1])block(g,metals.shell,s*.224,.093,0,.064,.159,.328);
  if(type==='health'){block(g,metals.dark,0,.214,-.036,.15,.014,.031);block(g,metals.dark,0,.214,-.036,.031,.014,.113);}
  return g;
 }
 pickBoxes=new Map(E.pickups.map(p=>{const g=pack(p.type);g.position.set(p.x,D.heightAt(p.x,p.z)+.02,p.z);g.rotation.y=(p.x+p.z)*.35;world.scene.add(g);return [p.id,g]}));
 const battery=pack('energy');battery.position.set(D.points.battery[0],.95,D.points.battery[1]);battery.rotation.y=Math.PI/2;battery.scale.set(1.38,1.59,1.26);world.scene.add(battery);
 const relay=new T.Group();relay.position.set(D.points.relay[0],.02,D.points.relay[1]);relay.rotation.y=-Math.PI*.27;
 block(relay,metals.dark,0,.16,0,.65,.32,.61);
 block(relay,metals.shell,0,.62,0,.27,.87,.34);
 const panel=block(relay,metals.dark,0,1.138,.065,.69,.32,.132);panel.rotation.x=-.26;
 const face=block(relay,metals.cell,0,1.166,.139,.54,.173,.033);face.rotation.x=-.26;
 for(let k=0;k<4;k++)block(relay,metals.med,(k-1.5)*.117,1.138,.164,.071,.016,.02);
 world.scene.add(relay);
 props={relay,battery,face};
 const hand=new T.Group();
 const skin=suit?new T.MeshStandardMaterial({color:suit[1],metalness:.18,roughness:.71}):metals.dark;
 block(hand,skin,.03,-.138,.064,.139,.122,.27);
 block(hand,metals.shell,.02,-.102,.044,.138,.046,.202);
 block(hand,skin,.006,-.047,-.053,.109,.10,.138);
 const sh=new T.Shape();sh.moveTo(-.055,0);sh.lineTo(.055,0);sh.lineTo(.056,.204);sh.lineTo(.007,.31);sh.lineTo(-.037,.247);sh.closePath();
 const blade=new T.ExtrudeGeometry(sh,{depth:.014,bevelSize:.007,bevelThickness:.006,bevelSegments:2});hand.add(prop(metals.shell,blade,.007,.008,-.049));
 block(hand,metals.dark,.008,.003,-.047,.18,.035,.048);hand.position.set(.298,-.271,-.495);
 return hand;
}
function assets(){
 renderer=new T.WebGLRenderer({canvas,antialias:!smallQuality,alpha:false,powerPreference:'high-performance'});
 renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09;
 world=host.EdenEngineeringArt.build(T,D,doc);
 cam=new T.PerspectiveCamera(73,1,.05,89);cam.rotation.order='YXZ';world.scene.add(cam);
 pulse=host.EdenEquipment.create(T,false);if(suit)pulse.rig.userData.suitTone?.(suit[1],suit[2]);cam.add(pulse.rig);
 $('weapon').hidden=!canKnife;
 gizmo=fixedProps();cam.add(gizmo);
 bolt=host.EdenEquipment.plasmaFX(T,world.scene,{reduced});
 atlas=host.EdenAtlas.create(T);world.scene.add(atlas.root);
 visual=new Map();
 for(const e of E.templates){
  const o=host.EdenCreatures.create(e.kind,T);world.scene.add(o.mesh);
  visual.set(e.id,{...o,age:0,fall:.7,wasAlive:false});
 }
 sim=E.create(D,getSaved(),{event:gameEvent,checkpoint:write,playerScale:host.EdenStoryMode?.scale()});frameState=sim.snapshot();write(frameState);
 addEventListener('resize',resize);resize();
 document.addEventListener('visibilitychange',()=>{if(doc.hidden&&mode==='run')pause()});
}
function resize(){
 if(!renderer)return;
 cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,coarse?1.18:1.65));renderer.setSize(innerWidth,innerHeight,false);
}
function resetInput(){
 keys.clear();touch.stick=touch.look=touch.fire=null;touch.x=touch.y=touch.dx=touch.dy=0;aim=fast=false;
 $('focus').setAttribute('aria-pressed','false');$('sprint').setAttribute('aria-pressed','false');$('nub').style.transform='';
}
function mouse(){if(!coarse&&mode==='run'&&doc.pointerLockElement!==canvas)try{canvas.requestPointerLock?.()?.catch?.(()=>{});}catch{}}
function begin(){
 try{
  if(!renderer){
   assets();
   if(frameState.phase==='departed'){end();requestAnimationFrame(step);return;}
   const [x,z]=sim.spawn();cam.position.set(x,host.EdenMotion?.scale?.eyeHeight('deck')??1.68,z);world.sync(frameState,0,{x,z,instant:true,low:smallQuality});requestAnimationFrame(step);
  }
 }catch(e){button.hidden=true;$('menuText').textContent='Трёхмерная сцена не запустилась. Попробуй вернуться в игру и открыть её на другом устройстве.';console.error(e);return;}
 mode='run';resetInput();menu.removeAttribute('open');$('habitationEntry').hidden=true;$('heads').hidden=false;hud(true);audioReady();ambient(true);if(audioEnabled&&pref.music!==0)score?.arm();mouse();
}
function show(m,title,text,cta){
 mode=m;$('habitationEntry').hidden=!(frameState?.phase==='departed');resetInput();doc.exitPointerLock?.();ambient(false);score?.stop();host.EdenVoices?.stop();
 $('subtitle').hidden=true;spoken=[];subUntil=0;
 $('title').textContent=title;$('menuText').textContent=text;button.textContent=cta||'';button.hidden=!cta;
 menu.setAttribute('open','');
}
function pause(){if(mode==='run')show('paused','Пауза','Палуба подождёт.','ПРОДОЛЖИТЬ');}
function defeat(){if(mode==='run')show('defeated','Сигнал потерян','Вернись к последней точке технической палубы.','К КОНТРОЛЬНОЙ ТОЧКЕ');}
function end(){
 show('end','Шлюз жилого сектора','Связь восстановлена. АТЛАС снова на ходу. За шлюзом жилой сектор.','ОСМОТРЕТЬ ПАЛУБУ');
 $('use').hidden=true;
}
function restoreScene(){
 sim.restore(getSaved());frameState=sim.snapshot();const [x,z]=sim.spawn();cam.position.set(x,host.EdenMotion?.scale?.eyeHeight('deck')??1.68,z);
 yaw=pitch=damage=charge=0;walk.reset();jump.reset();
 world.sync(frameState,0,{x,z,low:smallQuality,instant:true});
 for(const v of visual.values()){v.mesh.visible=false;v.fall=.7;}
}
button.onclick=()=>{
 if(!ready)return;
 if(mode==='defeated')restoreScene();
 if(mode==='end'){cam.position.set(0,1.68,-68);yaw=Math.PI;pitch=0;}
 begin();
};
$('pause').onclick=pause;
if(!ready){button.hidden=true;$('menuText').textContent='Этот шлюз открывается из лаборатории «Эдема» после исследования образца Б-01.';}
function drawMap(){
 showDeckGuide();
 if(!mapCtx)return;
 const c=mapCtx,w=230,h=270,k=3.10,sy=z=>23+(z+73)*k,sx=x=>120+x*k;
 c.clearRect(0,0,w,h);c.fillStyle='#0c1921';c.fillRect(0,0,w,h);
 for(const room of Object.values(D.zones)){
  c.fillStyle='#183643';c.fillRect(sx(room.x0),sy(room.z0),(room.x1-room.x0)*k,(room.z1-room.z0)*k);
  c.strokeStyle='#4b8297';c.lineWidth=1.5;c.strokeRect(sx(room.x0),sy(room.z0),(room.x1-room.x0)*k,(room.z1-room.z0)*k);
 }
 for(const v of D.equipment){c.fillStyle='#6b8791';c.fillRect(sx(v.x-v.w/2),sy(v.z-v.d/2),v.w*k,v.d*k);}
 const cwalk=D.catwalk;c.fillStyle='#98683a';c.fillRect(sx(cwalk.x0),sy(cwalk.north),(cwalk.x1-cwalk.x0)*k,(cwalk.south-cwalk.north)*k);
 if(deckTrail.length){c.strokeStyle='#ffce83';c.lineWidth=1.6;c.beginPath();c.moveTo(sx(cam.position.x),sy(cam.position.z));for(const [x,z] of deckTrail)c.lineTo(sx(x),sy(z));c.stroke();}
 const p=goalPos();if(p){c.fillStyle='#ffc585';c.beginPath();c.arc(sx(p.x),sy(p.z),5.4,0,2*Math.PI);c.fill();}
 c.save();c.translate(sx(cam.position.x),sy(cam.position.z));c.rotate(-yaw);
 c.fillStyle='#9ff4ff';c.beginPath();c.moveTo(0,-11);c.lineTo(7,7);c.lineTo(-7,7);c.closePath();c.fill();c.restore();
}
function goalPos(){
 const phase=frameState.phase,key=phase==='arrival'?'relay':phase==='relay'||phase==='identified'?'atlas':phase==='cleared'?frameState.battery?'atlas':'battery':phase==='repaired'?'exit':'';
 if(key==='atlas')return sim.atlas;
 const a=D.points[key];return a&&{x:a[0],z:a[1]};
}
function usable(){
 const a=sim.atlas,phase=frameState.phase,s=[];
 if(phase==='arrival')s.push(['relay','ВОССТАНОВИТЬ СВЯЗЬ',...D.points.relay]);
 if(!frameState.battery&&D.steps.indexOf(phase)<4)s.push(['battery','ВЗЯТЬ БЛОК ПИТАНИЯ',...D.points.battery]);
 if(phase==='cleared')s.push(['atlas','ПОДАТЬ ПИТАНИЕ АТЛАСУ',a.x,a.z]);
 if(phase==='repaired')s.push(['exit','ПРОВЕРИТЬ ШЛЮЗ',...D.points.exit]);
 for(const p of E.pickups){
  if(frameState.collected.includes(p.id)||p.type==='health'&&frameState.hp===100)continue;
  s.push([p.id,p.type==='health'?'ИСПОЛЬЗОВАТЬ АПТЕЧКУ':p.type==='energy'?'ВЗЯТЬ ЭНЕРГОЯЧЕЙКУ':'ПОДОБРАТЬ ЖЕТОНЫ',p.x,p.z]);
 }
 let nearest=null,m=2.24;
 for(const [id,title,x,z] of s){
  const d=Math.hypot(x-cam.position.x,z-cam.position.z);
  if(d<m&&sim.nav.direct(frameState,cam.position,{x,z},.035)){m=d;nearest={id,title};}
 }
 return nearest;
}
function showUse(){
 const b=$('use');target=usable();b.hidden=!target;
 if(target)b.textContent=(coarse?'':'E · ')+target.title;
}
function action(){
 if(mode!=='run'||!target)return;sim.interact(target.id,cam.position);frameState=sim.snapshot();hud(true);showUse();
}
$('use').onclick=action;
function toggle(){
 if(mode!=='run'||!canKnife)return;
 slot=slot==='emitter'?'knife':'emitter';slotShift=1;flash=swing=0;
 $('weapon').textContent=slot==='emitter'?'ИЗЛУЧАТЕЛЬ':'НОЖ';
 $('fire').textContent=slot==='emitter'?'ОГОНЬ':'ВЗМАХ';
}
$('weapon').onclick=toggle;
function backupCharge(){if(mode==='run'&&slot==='emitter'&&frameState.energy<8&&!charge){charge=2.65;badge('Резервная зарядка: 8 импульсов.');}}
$('charge').onclick=backupCharge;
function fire(){
 if(mode!=='run'||!sim||charge)return;
 const shot=sim.fire(cam.position.clone(),-Math.sin(yaw),-Math.cos(yaw),slot==='knife',Math.tan(pitch));
 if(!frameState.energy&&!shot&&slot==='emitter'&&cueUntil<=time)badge('Нет энергии. Используй «Заряд» или клавишу R.');
}
function look(dx,dy){
 const speed=.00265*(Number(pref.sensitivity)||1)*(aim?.55:1);
 yaw-=dx*speed;pitch=Math.max(-1.23,Math.min(1.22,pitch-dy*speed*(pref.invert?-1:1)));
}
function move(dt,dx,dz,run){
 const v=cam.position,L=Math.hypot(dx,dz),fromX=v.x,fromZ=v.z;if(L>1){dx/=L;dz/=L}
 const speed=(run?5.8:3.60)*dt,m=Math.min(1,L);
 const vx=(dx*Math.cos(yaw)-dz*Math.sin(yaw))*speed,vz=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))*speed;
 if(m>.01){
  if(D.walk(frameState,v.x,v.z,v.x+vx,v.z,.31))v.x+=vx;
  if(D.walk(frameState,v.x,v.z,v.x,v.z+vz,.31))v.z+=vz;
 }
 const distance=Math.hypot(v.x-fromX,v.z-fromZ);
 const landed=jump.tick(dt);v.y=D.heightAt(v.x,v.z)+1.68+jump.offset+(reduced?0:walk.tick(dt,distance,run,jump.offset,landed));
 walkBeat+=distance;
 if((walkBeat>(run?1.64:1.16)&&!jump.active)||landed){walkBeat=0;playFX('step');}
 return distance;
}
function pad(dt){
 const g=[...navigator.getGamepads?.()||[]].find(a=>a?.connected);
 if(!g){padPrev.clear();return [0,0,false,false];}
 const [x,y]=M.radialStick(g.axes[0],g.axes[1]),[h,v]=M.radialStick(g.axes[2],g.axes[3]);
 if(Math.abs(h)+Math.abs(v)>0)look(h*780*dt,v*780*dt);
 function click(i,fn){const down=g.buttons[i]?.pressed;if(down&&!padPrev.has(i))fn();if(down)padPrev.add(i);else padPrev.delete(i)}
 click(0,()=>jump.launch());click(1,backupCharge);click(2,action);click(3,toggle);click(9,pause);
 return [x,-y,!!g.buttons[10]?.pressed,!!g.buttons[7]?.pressed];
}
function animate(dt,dist){
 if(subUntil<=time&&(spoken.length||!$('subtitle').hidden))playLine();
 if(cueUntil<=time)$('cue').hidden=true;
 damage=Math.max(0,damage-dt*1.65);
 $('damage').style.opacity=reduced?'0':String(damage);
 const f=sim.atlas,next=D.steps.indexOf(frameState.phase);
 atlas.root.visible=next>=1&&cam.position.z<-39;atlas.root.position.set(f.x,D.heightAt(f.x,f.z),f.z);atlas.root.rotation.y=f.yaw;
 atlas.pose(dt,{speed:f.move,aim:f.aim,pitch:f.aim?-.12:0,reaction:f.stagger,kick:f.kick,scan:reduced?0:Math.sin(time*5.2)*f.scan*.27,time,reduced,offline:frameState.phase==='cleared'});
 for(const n of sim.foes){
  const v=visual.get(n.id),alive=n.hp>0,scheduled=n.group==='joint'?next===2:n.group==='skirmish'?next<3:true;
  if(alive)v.fall=.7;
  if(!alive&&v.wasAlive)v.fall=0;
  v.wasAlive=alive;v.fall+=dt;
  const show=Math.hypot(n.x-cam.position.x,n.z-cam.position.z)<29;
  v.mesh.visible=show&&scheduled&&(alive||v.fall<.62);
  v.mesh.position.set(n.x,D.heightAt(n.x,n.z)+(alive?0:-Math.min(.38,v.fall*.6)),n.z);
  v.mesh.rotation.set(alive?0:-Math.min(1.4,v.fall*2.6),n.yaw,alive?(n.fx>0?n.fx*.56:0):0);
  v.age+=n.move*dt*(n.kind==='scuttler'?5.8:4.7);
  for(let i=0;i<v.limbs.length;i++)v.limbs[i].rotation.x=n.move>.1?Math.sin(v.age+i*1.6)*.41:n.state==='attack'?.44+Math.sin(time*8)*.16:0;
 }
 for(const [id,g] of pickBoxes)g.visible=!frameState.collected.includes(id);
 props.battery.visible=!frameState.battery&&next<4;props.face.material.emissiveIntensity=next>=1?1.50:.86;
 flash=Math.max(0,flash-dt*5.2);slotShift=Math.max(0,slotShift-dt*3.1);swing=Math.max(0,swing-dt*2.8);
 const wobble=reduced?0:Math.min(.045,dist)*Math.cos(time*14)*.21;
 pulse.rig.visible=slot==='emitter';pulse.rig.position.set(aim?.035:.282,-.254+wobble-flash*.01-slotShift*.16-(charge?.106:0),-.59+flash*.085);
 pulse.rig.rotation.set(-.017+flash*.092,aim?0:-.055,-slotShift*.22);
 pulse.rig.userData.fx(reduced?0:flash);pulse.rig.userData.showCharge(frameState.energy);
 gizmo.visible=slot==='knife';
 const arc=reduced?0:Math.sin(swing*Math.PI);gizmo.rotation.set(-.74-arc*.82,arc*.86,-.22-arc*.68-slotShift*.24);
 gizmo.position.set(.306-arc*.18,-.286+wobble-slotShift*.13,-.495-arc*.16);
 bolt.tick(dt);
 world.sync(frameState,dt,{x:cam.position.x,z:cam.position.z,low:smallQuality,reduced});
}
let hudAt=0,lastPressure=false,lastHum=false;
function step(stamp){
 if(!renderer)return;
 requestAnimationFrame(step);
 const dt=Math.max(.001,Math.min(.048,(stamp-(last||stamp))/1000));last=stamp;
 if(mode!=='run'){renderer.render(world.scene,cam);return;}
 time+=dt;
 if(touch.dx||touch.dy){look(touch.dx,touch.dy);touch.dx=touch.dy=0;}
 const [px,pz,pr,pf]=pad(dt);
 const dx=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)+touch.x+px;
 const dz=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0)+touch.y+pz;
 cam.rotation.set(pitch,yaw,0,'YXZ');
 cam.fov+=( (aim?57:73)-cam.fov)*Math.min(1,dt*11);cam.updateProjectionMatrix();
 const distance=move(dt,dx,dz,fast||pr||keys.has('ShiftLeft')||keys.has('ShiftRight'));
 sim.tick(dt,cam.position);
 frameState=sim.snapshot();
 if(touch.fire!==null||pf||keys.has('Mouse0'))fire();
 frameState=sim.snapshot();animate(dt,distance);
 score?.tick(dt,.68,pref.music??.65,audioEnabled&&lastPressure);
 if(charge>0){charge=Math.max(0,charge-dt);if(charge===0&&sim.backupCharge()){frameState=sim.snapshot();playFX('task');}}
 if(time>=hudAt){
  hudAt=time+.09;hud();showUse();drawMap();
  const recharge=$('charge');recharge.hidden=slot!=='emitter'||frameState.energy>=8;recharge.textContent=charge?'ЗАРЯДКА…':'ЗАРЯД';
  const engine=cam.position.z<-43;if(lastHum!==engine){lastHum=engine;ambient(true,engine);}
  const danger=sim.foes.some(e=>e.hp&&e.on);if(danger&&!lastPressure)badge('БИОЛОГИЧЕСКАЯ УГРОЗА · В БЛИЖНЕМ СЕКТОРЕ');lastPressure=danger;
 }
 renderer.render(world.scene,cam);
}
function catchPointer(el,event){try{el.setPointerCapture(event.pointerId)}catch{}}
$('stick').onpointerdown=e=>{
 if(mode!=='run'||touch.stick!==null)return;touch.stick=e.pointerId;catchPointer($('stick'),e);updateStick(e);
};
function updateStick(e){
 if(touch.stick!==e.pointerId)return;
 const b=$('stick').getBoundingClientRect(),r=b.width*.35;
 const x=(e.clientX-b.left-b.width/2)/r,y=(e.clientY-b.top-b.height/2)/r,scale=Math.max(1,Math.hypot(x,y));
 touch.x=x/scale;touch.y=-y/scale;$('nub').style.transform='translate('+touch.x*r+'px,'+(-touch.y*r)+'px)';
}
$('stick').onpointermove=updateStick;
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('stick').addEventListener(name,e=>{
 if(e.pointerId===touch.stick){touch.stick=null;touch.x=touch.y=0;$('nub').style.transform='';}
});
$('sprint').onclick=()=>{fast=!fast;$('sprint').setAttribute('aria-pressed',String(fast));};
$('focus').onclick=()=>{if(slot==='knife')return;aim=!aim;$('focus').setAttribute('aria-pressed',String(aim));};
$('jump').onclick=()=>{if(mode==='run')jump.launch();};
$('fire').onpointerdown=e=>{if(mode==='run'){touch.fire=e.pointerId;catchPointer($('fire'),e);fire();}};
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('fire').addEventListener(name,e=>{if(e.pointerId===touch.fire)touch.fire=null;});
canvas.onpointerdown=e=>{
 if(mode!=='run')return;
 if(e.pointerType==='mouse'){if(doc.pointerLockElement!==canvas){mouse();return;}if(e.button===0){keys.add('Mouse0');fire();}else if(e.button===2){aim=true;$('focus').setAttribute('aria-pressed','true');}}
 else if(touch.look===null){touch.look=e.pointerId;touch.lastX=e.clientX;touch.lastY=e.clientY;catchPointer(canvas,e);}
};
canvas.onpointermove=e=>{
 if(mode!=='run')return;
 if(e.pointerId===touch.look){touch.dx+=e.clientX-touch.lastX;touch.dy+=e.clientY-touch.lastY;touch.lastX=e.clientX;touch.lastY=e.clientY;}
 else if(doc.pointerLockElement===canvas){touch.dx+=e.movementX||0;touch.dy+=e.movementY||0;}
};
for(const name of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(name,e=>{
 if(e.pointerId===touch.look)touch.look=null;
 if(e.pointerType==='mouse'){if(e.button===0)keys.delete('Mouse0');if(e.button===2){aim=false;$('focus').setAttribute('aria-pressed','false');}}
});
canvas.oncontextmenu=e=>e.preventDefault();
M.guardLook(canvas,()=>mode==='run');
doc.addEventListener('pointerlockchange',()=>{if(doc.pointerLockElement!==canvas&&!coarse)keys.clear();});
addEventListener('keydown',e=>{
 if(mode!=='run'){if(e.code==='Escape'&&mode==='paused')begin();return;}
 if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','Escape','Space','Enter'].includes(e.code))e.preventDefault();
 keys.add(e.code);if(e.repeat)return;
 if(e.code==='Escape')pause();if(e.code==='KeyE')action();if(e.code==='KeyR')backupCharge();if(e.code==='KeyQ')toggle();
 if(e.code==='Space')jump.launch();if(e.code==='Enter')fire();
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',resetInput);
})(window,document);
