(function(host,doc){
'use strict';
const $=id=>doc.getElementById(id),T=host.THREE,H=host.EdenHabitation,D=host.EdenEngineeringDeck,F=host.EdenHabitationFilm,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,v)=>{try{return JSON.parse(storage?.getItem(k))??v}catch{return v}};
const tech=read('eden-engineering-01',null),ready=tech?.format===1&&tech.data?.phase==='departed';
const pref=read('eden-controls-and-mix',{});
const coarse=matchMedia('(pointer:coarse)').matches;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true;
const key='eden-habitation-01',record=read(key,null);
const rsKey='eden-resonance-01',rsRecord=read(rsKey,null);
const resonance=host.EdenResonance.create(rsRecord?.format===1?rsRecord.data:null);
const audioOn=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const text={
 atlasTime:['АТЛАС-09','Последняя регистрация человеческой активности: первое октября, две тысячи восемьдесят девятый год, три семнадцать.'],
 evaUnknown:['ЭВА','Доказательства гибели экипажа отсутствуют.'],
 evaFilm:['ЭВА','Запись повреждена. Восстановление отсутствующих кадров невозможно.'],
 evaResonance:['ЭВА','Образец реагирует на ваше присутствие.'],
 atlasResonance:['АТЛАС-09','Подобное поведение не зарегистрировано в моей базе данных.']
};
const voiceDur={atlasTime:8.00,evaUnknown:2.77,evaFilm:4.71,evaResonance:2.65,atlasResonance:4.65};
const state=H.measure(record?.format===1?record.data:null);
const map=$('map').getContext('2d'),view=$('view'),menu=$('menu'),panel=$('read'),filmUI=$('film');
const stick=$('stick'),look={id:null,x:0,y:0,dx:0,dy:0},joystick={id:null,x:0,y:0};
const jumping=M.jumping(),walking=M.walkingView(),keys=new Set(),pad=new Set();
let world,film,renderer,cam,layout,nav,atlas,a,mode='menu',yaw=0,pitch=0,running=false,
 now=0,last=0,paintAt=0,target=null,queue=[],voiceUntil=0,shownLine=null,shownFrame=-1,showDials=true;
let audio=null,machine=null,stepDistance=0;
let resArt,caseCrystal,benchCrystal,labScene,labCam,labSample,labLattice,labPanel,labChoice='bench',labYaw=0,labTilt=0;
const standPoint={x:1.32,z:-51.12};
function save(){
 if(record&&record.format!==1)return;
 try{storage?.setItem(key,JSON.stringify({format:1,data:state.data()}))}catch{}
}
function saveRes(){
 if(rsRecord&&rsRecord.format!==1)return;
 try{storage?.setItem(rsKey,JSON.stringify({format:1,data:resonance.data()}))}catch{}
}
function play(name){
 if(audioOn&&pref.voice!==0&&pref.draft!==false&&host.EdenVoices?.lines?.[name])host.EdenVoices.play(name,pref.voice??.70);
}
function report(name){
 if(!state.once(name))return;
 save();queue.push(name);if(mode==='game'&&now>=voiceUntil)runVoice();
}
function runVoice(){
 const name=queue.shift(),o=$('subtitle');
 if(!name){o.hidden=true;return;}
 const [who,line]=text[name],b=doc.createElement('b');b.textContent=who+' · ';
 o.replaceChildren(b,doc.createTextNode(line));o.hidden=(pref.subtitles===false&&audioOn&&pref.voice!==0&&pref.draft!==false);voiceUntil=now+voiceDur[name]+.27;play(name);
}
function audioSetup(){
 if(!audioOn||pref.fx===0)return;
 const C=host.AudioContext||host.webkitAudioContext;if(!C)return;
 try{
  audio??=new C();audio.resume?.().catch(()=>{});
  if(!machine){
   machine=audio.createGain();machine.gain.value=0;machine.connect(audio.destination);
   const length=audio.sampleRate*3,b=audio.createBuffer(1,length,audio.sampleRate),samples=b.getChannelData(0);
   let v=0;for(let i=0;i<length;i++){v=(v+(Math.random()*2-1)*.025)/1.07;samples[i]=v*3;}
   const source=audio.createBufferSource(),f=audio.createBiquadFilter();source.buffer=b;source.loop=true;f.type='lowpass';f.frequency.value=230;source.connect(f);f.connect(machine);source.start();
  }
 }catch{}
}
function hum(on){if(machine)machine.gain.setTargetAtTime(on?.065*(pref.fx??.85):0,audio.currentTime,.25);}
function foot(){
 if(!audio||audio.state!=='running')return;
 const n=audio.currentTime,osc=audio.createOscillator(),v=audio.createGain();
 osc.type='triangle';osc.frequency.setValueAtTime(103,n);osc.frequency.exponentialRampToValueAtTime(60,n+.1);
 v.gain.setValueAtTime(.0001,n);v.gain.exponentialRampToValueAtTime(.083*(pref.fx??.85)+.0001,n+.012);v.gain.exponentialRampToValueAtTime(.0001,n+.11);
 osc.connect(v);v.connect(audio.destination);osc.start(n);osc.stop(n+.12);
}
function release(){
 keys.clear();look.id=joystick.id=null;look.dx=look.dy=joystick.x=joystick.y=0;
 $('nub').style.transform='';running=false;$('sprint').setAttribute('aria-pressed','false');
}
function mouse(){
 if(mode==='game'&&!coarse&&doc.pointerLockElement!==view)try{view.requestPointerLock?.()?.catch?.(()=>{});}catch{}
}
function shown(name,field){
 $(name).hidden=!field;
}
function assets(){
 layout=H.form(D,{archiveOpen:state.data().items.includes('film')});const ground={zones:layout.zones,steps:['arrival'],pass(_,x,z,r){return layout.pass(x,z,r)},walk(_,a,b,x,z,r){return layout.pass(x,z,r)}};
 nav=host.EdenEngineeringEncounter.makeNav(ground);
 renderer=new T.WebGLRenderer({canvas:view,alpha:false,antialias:!coarse,powerPreference:'high-performance'});
 renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;
 world=host.EdenHabitationArt.build(T,layout,doc);film=F.build(T,world);
 cam=new T.PerspectiveCamera(73,1,.05,75);cam.rotation.order='YXZ';cam.position.set(layout.spawn[0],host.EdenMotion?.scale?.eyeHeight('deck')??1.68,layout.spawn[1]);
 atlas=host.EdenAtlas.create(T);atlas.root.name='Atlas-09 / chapter 03 companion';world.scene.add(atlas.root);
 a={x:1.55,z:4.7,yaw:3.1,path:[],retry:0,dist:0};
 resArt=host.EdenResonanceArt;
 caseCrystal=resArt.crystal(T,{reduced});caseCrystal.root.position.set(-2.66,1.34,-51.21);world.scene.add(caseCrystal.root);
 benchCrystal=resArt.crystal(T,{reduced});benchCrystal.root.position.set(standPoint.x,1.23,standPoint.z);world.scene.add(benchCrystal.root);
 resize();addEventListener('resize',resize);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden&&mode==='game')pause();if(doc.hidden&&mode==='film')stopFilm();});
}
function resize(){
 if(!renderer)return;
 cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();film.fit(innerWidth,innerHeight);if(labCam)fitLab();
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,coarse?1.16:1.58));renderer.setSize(innerWidth,innerHeight,false);
}
function begin(){
 if(!ready)return;
 if(!renderer)try{assets();requestAnimationFrame(tick);}catch(e){$('menuText').textContent='Трёхмерная сцена не запустилась. Попробуй на другом устройстве.';$('start').hidden=true;console.error(e);return;}
 mode='game';release();menu.removeAttribute('open');$('heads').hidden=false;audioSetup();hum(true);mouse();save();
}
function pause(){
 if(mode!=='game')return;
 mode='paused';release();doc.exitPointerLock?.();hum(false);host.EdenVoices?.stop();
 $('pageTitle').textContent='Пауза';$('menuText').textContent='Жилой сектор. Улики сохраняются в бортовом журнале.';$('start').textContent='ПРОДОЛЖИТЬ';menu.setAttribute('open','');
}
$('start').onclick=begin;$('pause').onclick=pause;
if(!ready){$('start').hidden=true;$('menuText').textContent='Вход откроется после завершения задания на технической палубе и открытия шлюза.';}
function enterOverlay(name){
 mode=name;release();doc.exitPointerLock?.();hum(false);host.EdenVoices?.stop();
 $('subtitle').hidden=true;
}
function backToPlay(){
 mode='game';release();hum(true);mouse();
}
function readDialog(name,body){
 enterOverlay('read');$('readTitle').textContent=name;
 $('readBody').replaceChildren(body);panel.setAttribute('open','');
}
function fitLab(){
 labCam.aspect=innerWidth/Math.max(1,innerHeight);labCam.updateProjectionMatrix();
 const portrait=innerWidth<innerHeight;
 labSample.root.position.set(portrait?0:-.97,portrait?.68:-.24,0);
 labLattice.root.position.set(portrait?0:-.97,portrait?.91:.09,0);
}
function playLab(){
 if(!labScene){
  labScene=new T.Scene();labScene.background=new T.Color(0x10202e);labCam=new T.PerspectiveCamera(51,1,.08,18);labCam.position.set(0,.63,3.8);labCam.lookAt(0,.43,0);
  labScene.add(new T.HemisphereLight(0xc8e8fd,0x405063,1.21));
  const l=new T.PointLight(0x91ceff,1.75,8.0,1.2);l.position.set(-.6,2.1,2.06);labScene.add(l);
  labSample=resArt.crystal(T,{casework:false,reduced});labSample.root.scale.setScalar(1.71);labScene.add(labSample.root);
  labLattice=resArt.lattice(T);labLattice.root.scale.setScalar(1.33);labScene.add(labLattice.root);fitLab();
 }
 enterOverlay('resonance');$('heads').hidden=true;$('resonance').hidden=false;
 labYaw=0;labTilt=.10;labChoice='bench';
 labPanel=host.EdenResonancePanel.mount(doc,$('resBody'),resonance,{
  commit:saveRes,reduced,
  redraw3d(dx,dy){labYaw+=dx;labTilt=Math.max(-1.32,Math.min(1.32,labTilt+dy));},
  mode3d(which){labChoice=which;},
  done(){report('evaResonance');report('atlasResonance');}
 });
}
function closeLab(){
 if(mode!=='resonance')return;
 labPanel?.dispose();labPanel=null;$('resonance').hidden=true;$('heads').hidden=false;
 backToPlay();if(voiceUntil<=now)runVoice();
}
$('closeResonance').onclick=closeLab;
function s01Dist(){return Math.hypot(cam.position.x-standPoint.x,cam.position.z-standPoint.z);}
function takeOptics(){
 if(mode!=='game'||!layout.archiveOpen||cam.position.z> -46.25||!resonance.data().mounted)return;
 const q=host.EdenResonance.optics(s01Dist());if(!q?.sample)return;
 resonance.readLight(s01Dist());saveRes();
 const p=doc.createElement('p');p.textContent=(q.sample==='near'?'Вблизи':'На расстоянии')+' · '+q.intensity+' делений индикатора. Показание записано. Это вымышленное свойство С-01.';
 readDialog('ОПТИЧЕСКИЙ ДАТЧИК С-01',p);
}
$('s01Read').onclick=takeOptics;
function note(id){
 if(!layout)return;
 const e=layout.stations[id],p=doc.createElement('p');if(!e)return;
 if(id==='archive'){p.textContent='Сопоставь и сохрани запись 03:17 на посту наблюдения, чтобы открыть служебный архив.';readDialog(e.label,p);return;}
 if(id==='command'){if(resonance.data().completed){save();saveRes();host.location.href='command.html';}return;}
 if(id==='pickup'){if(resonance.take()){saveRes();p.textContent='Прозрачный С-01 помещён в контейнер костюма. Отнеси его к химическому стенду справа.';readDialog(e.label,p);}return;}
 if(id==='resonance'){if(!resonance.data().found){p.textContent='Сначала забери отмеченный кристалл из контейнера слева.';readDialog(e.label,p);return;}if(resonance.mount())saveRes();playLab();return;}
 state.remember(id);save();p.textContent=e.log;readDialog(e.label,p);
}
function journal(){
 if(mode!=='game')return;
 const saved=state.data().items,wrap=doc.createElement('div');
 if(!saved.length){const p=doc.createElement('p');p.textContent='Пока нет улик. Осмотри жилые комнаты или проверь камеру 04.';wrap.appendChild(p);}
 for(const id of saved){
  const row=doc.createElement('article'),h=doc.createElement('h3'),p=doc.createElement('p');
  h.textContent=layout.stations[id].label;
  p.textContent=id==='film'?'Последний целый кадр: 03:16:59. Люди в столовой. В 03:17 часть кадров потеряна. После помех тот же зал пуст, вещи остаются на месте. Причина исчезновения неизвестна.':layout.stations[id].log;
  row.appendChild(h);row.appendChild(p);wrap.appendChild(row);
 }
 if(resonance.data().completed){
  const row=doc.createElement('article'),h=doc.createElement('h3'),p=doc.createElement('p');
  h.textContent='Энциклопедия · С-01 «Резонанс»';p.textContent='Нагрев заметнее увеличил растворимость сахарозы, чем поваренной соли. У С-01 отдельно зарегистрировано вымышленное усиление свечения рядом с Объектом №07.';row.appendChild(h);row.appendChild(p);wrap.appendChild(row);
 }
 readDialog('НАЙДЕННЫЕ УЛИКИ',wrap);
}
$('journal').onclick=journal;
function closeRead(){if(mode!=='read')return;panel.removeAttribute('open');backToPlay();}
$('closeRead').onclick=closeRead;
function showFilm(){
 enterOverlay('film');$('heads').hidden=true;filmUI.hidden=false;
 filmUI.classList.remove('invalid');shownFrame=-1;
 state.pause();state.seek(0,false);shownLine=null;showDials=true;
 const complete=state.data().items.includes('film');
 $('archiveFilm').textContent=complete?'УЛИКА СОХРАНЕНА':'СОХРАНИТЬ УЛИКУ';
 setFrame(H.frame(0));$('playFilm').focus?.();
}
function stopFilm(){
 state.pause();shownLine=null;host.EdenVoices?.stop();$('playFilm').textContent='СМОТРЕТЬ';
}
function closeFilm(){
 if(mode!=='film')return;
 stopFilm();film.deactivate();filmUI.hidden=true;$('heads').hidden=false;backToPlay();
 if(state.data().items.includes('film'))report('evaFilm');
}
$('closeFilm').onclick=closeFilm;
$('playFilm').onclick=()=>{if(state.running)stopFilm();else state.play();showDials=true;};
function seek(n){
 stopFilm();setFrame(state.seek(n));showDials=true;
}
$('timeline').oninput=e=>seek(Number(e.target.value));
$('filmBefore').onclick=()=>seek(74);
$('filmAfter').onclick=()=>seek(185);
$('archiveFilm').onclick=()=>{if(state.archive()){save();layout.openArchive();setFrame(H.frame(shownFrame),true);}};
function setFrame(f,force=false){
 if(shownFrame===f.number&&!force&&!showDials)return;
 shownFrame=f.number;showDials=false;film.tick(f);
 filmUI.classList.toggle('invalid',f.snow);$('gap').hidden=!f.snow;
 $('filmTime').textContent=f.clock;
 const bar=$('timeline');bar.value=String(f.number);bar.setAttribute('aria-valuetext',f.clock+(f.snow?' · часть кадров отсутствует':''));
 const part=film.dialogue.find(l=>f.number>=l.from&&f.number<=l.to);
 $('filmLine').textContent=part?part.who+' · '+part.text:'';
 if(state.running&&part&&part.key!==shownLine&&f.number<=part.from+2){shownLine=part.key;play(part.key);}
 else if(!part)shownLine=null;
 if(f.snow)host.EdenVoices?.stop();
 const flags=state.evidence,done=state.data().items.includes('film');
 $('archiveFilm').disabled=done||!flags.prior||!flags.later;
 $('archiveFilm').textContent=done?'УЛИКА СОХРАНЕНА':'СОХРАНИТЬ УЛИКУ';
 $('compare').textContent=done?'Запись внесена в журнал.':flags.prior&&flags.later?'Два кадра сопоставлены.':flags.prior?'Теперь проверь кадр после 03:17.':flags.later?'Вернись к последнему целому кадру.':'Просмотри кадры до и после разрыва.';
 $('playFilm').textContent=state.running?'ПАУЗА':f.number>=H.clip.frames?'ПОВТОРИТЬ':'СМОТРЕТЬ';
}
function interact(){
 if(!target||mode!=='game')return;
 target==='film'?showFilm():note(target);
}
$('use').onclick=interact;
function lookBy(dx,dy){
 const speed=.0026*(Number(pref.sensitivity)||1);yaw-=dx*speed;pitch=Math.max(-1.18,Math.min(1.18,pitch-dy*speed*(pref.invert?-1:1)));
}
function advance(dt,x,z,run){
 const v=cam.position,d=Math.max(1,Math.hypot(x,z)),f=(run?5.2:3.49)*dt/d;
 const dx=(x*Math.cos(yaw)-z*Math.sin(yaw))*f,dz=(-x*Math.sin(yaw)-z*Math.cos(yaw))*f,bx=v.x,bz=v.z;
 if(layout.pass(v.x+dx,v.z))v.x+=dx;
 if(layout.pass(v.x,v.z+dz))v.z+=dz;
 const distance=Math.hypot(v.x-bx,v.z-bz),land=jumping.tick(dt);
 v.y=1.68+jumping.offset+(reduced?0:walking.tick(dt,distance,run,jumping.offset,land));
 stepDistance+=distance;if((stepDistance>(run?1.47:1.13)&&!jumping.active)||land){stepDistance=0;foot();}
}
function follow(dt){
 const v=cam.position,d=Math.hypot(a.x-v.x,a.z-v.z),p={phase:'arrival'};
 let move=0,turn=0;
 if(d>3.1){
  if(nav.direct(p,a,v,.39))a.path=[];
  else if(a.retry<=now){a.path=nav.path(p,a,v);a.retry=now+.70;}
  const to=a.path[0]||v,b=Math.hypot(to.x-a.x,to.z-a.z);
  if(b<.11)a.path.shift();
  else{
   const theta=Math.atan2(to.x-a.x,to.z-a.z);
   turn=Math.atan2(Math.sin(theta-a.yaw),Math.cos(theta-a.yaw));a.yaw+=Math.max(-3.9*dt,Math.min(3.9*dt,turn));
   const speed=Math.min(d>7?2.65:1.96,b/dt),tx=a.x+Math.sin(theta)*dt*speed,tz=a.z+Math.cos(theta)*dt*speed;
   if(layout.pass(tx,tz,.39)){a.x=tx;a.z=tz;move=speed;}
  }
 }
 atlas.root.position.set(a.x,0,a.z);atlas.root.rotation.y=a.yaw;atlas.root.visible=d<25;
 atlas.pose(dt,{speed:move,turn:turn*.16,reduced,time:now,scan:reduced?0:Math.sin(now*.63)*.138});
}
function drawMap(v,found){
 if(!map)return;
 const draw=map,w=230,h=270,k=4.15,px=x=>118+x*k,pz=z=>15+(z+53)*k;
 draw.clearRect(0,0,w,h);draw.fillStyle='#181818';draw.fillRect(0,0,w,h);
 for(const room of Object.values(layout.zones)){draw.fillStyle='#4b4237';draw.fillRect(px(room.x0),pz(room.z0),(room.x1-room.x0)*k,(room.z1-room.z0)*k);draw.strokeStyle='#92785c';draw.lineWidth=1.4;draw.strokeRect(px(room.x0),pz(room.z0),(room.x1-room.x0)*k,(room.z1-room.z0)*k);}
 if(!found){const f=layout.stations.film;draw.fillStyle='#f9c68a';draw.beginPath();draw.arc(px(f.x),pz(f.z),5.4,0,Math.PI*2);draw.fill();}
 draw.fillStyle='#85b1ad';draw.fillRect(px(a.x)-2.5,pz(a.z)-2.5,5,5);
 draw.save();draw.translate(px(v.x),pz(v.z));draw.rotate(-yaw);draw.fillStyle='#e7e0b5';draw.beginPath();draw.moveTo(0,-9);draw.lineTo(6,7);draw.lineTo(-6,7);draw.closePath();draw.fill();draw.restore();
}
function hud(){
 const data=state.data(),found=data.items.includes('film'),v=cam.position;
 const crystal=resonance.data();
 $('objective').textContent=!found?'Найти запись камеры наблюдения 04':!crystal.found?'Запись 03:17 сохранена. Проверить контейнер в служебном архиве':!crystal.mounted?'Установить С-01 на химический стенд':crystal.completed?'С-01 изучен. Поднимись на центральный мостик':!crystal.baseline||!crystal.near?'Сопоставить свечение С-01 издалека и вблизи':'Продолжить анализ С-01 на химическом стенде';
 const optical=crystal.mounted&&!crystal.completed&&v.z< -46.25?host.EdenResonance.optics(s01Dist()):null;
 $('s01Read').hidden=!optical?.sample;
 if(optical?.sample)$('s01Read').textContent=(coarse?'':'K · ')+(optical.sample==='near'?'ЗАМЕР ВБЛИЗИ':'ФОНОВЫЙ ЗАМЕР')+' · '+optical.intensity;

 $('evidence').textContent=data.items.length+' / 5';
 const room=Object.values(layout.zones).find(p=>v.x>=p.x0&&v.x<=p.x1&&v.z>=p.z0&&v.z<=p.z1);
 $('room').textContent='ЭДЕМ / '+(room?.label||'ЖИЛОЙ СЕКТОР').toUpperCase();
 for(const [id,m] of Object.entries(world.special))m.visible=!data.items.includes(id)&&(id!=='pickup'||layout.archiveOpen&&!crystal.found)&&(id!=='resonance'||layout.archiveOpen&&crystal.found)&&(id!=='command'||crystal.completed)&&Math.hypot(v.x-m.position.x,v.z-m.position.z)<7;
 let closest=2.12;target=null;
 for(const [id,e] of Object.entries(layout.stations)){
  if(id==='archive'&&layout.archiveOpen||id==='pickup'&&(!layout.archiveOpen||crystal.found)||id==='resonance'&&!layout.archiveOpen||id==='command'&&!crystal.completed)continue;
  const d=Math.hypot(v.x-e.x,v.z-e.z);
  if(d<closest&&nav.direct({phase:'arrival'},v,e,.035)){target=id;closest=d;}
 }
 shown('use',target!==null);
 if(target)$('use').textContent=(coarse?'':'E · ')+(target==='film'?'ОТКРЫТЬ КАМЕРУ 04':layout.stations[target].label.toUpperCase());
 drawMap(v,found);
 if(v.z< -4.5)report('atlasTime');
 if(v.z< -7.5)report('evaUnknown');
}
function gamepad(dt){
 const p=[...navigator.getGamepads?.()||[]].find(g=>g?.connected);
 if(!p){pad.clear();return [0,0,false];}
 function push(i,doIt){const on=p.buttons[i]?.pressed;if(on&&!pad.has(i))doIt();if(on)pad.add(i);else pad.delete(i);}
 const [x,y]=M.radialStick(p.axes[0],p.axes[1]);const [h,v]=M.radialStick(p.axes[2],p.axes[3]);
 if(h||v)lookBy(h*720*dt,v*720*dt);
 push(0,()=>jumping.launch());push(2,interact);push(3,journal);push(9,pause);return [x,-y,p.buttons[10]?.pressed];
}
function tick(stamp){
 if(!renderer)return;
 requestAnimationFrame(tick);
 const dt=Math.max(.001,Math.min(.075,(stamp-(last||stamp))/1000));last=stamp;
 if(mode==='resonance'){
  labPanel?.tick(dt);labSample.root.visible=labChoice!=='reference';labLattice.root.visible=labChoice==='reference';
  labSample.root.rotation.set(labTilt,labYaw,0);labLattice.root.rotation.set(labTilt,labYaw,0);
  labSample.sync(dt,{intensity:52},stamp/1000);
  renderer.render(labScene,labCam);return;
 }
 if(mode==='film'){
  caseCrystal.root.visible=benchCrystal.root.visible=false;
  const f=state.tick(dt);setFrame(f);
  atlas.root.visible=false;for(const m of Object.values(world.special))m.visible=false;
  world.tick(film.position[0],film.position[2],coarse,'galley');renderer.render(world.scene,film.cam);return;
 }
 if(mode==='game'){
  now+=dt;
  const [x,z,r]=gamepad(dt);
  if(mode==='game'){
   if(look.dx||look.dy){lookBy(look.dx,look.dy);look.dx=look.dy=0;}
   cam.rotation.set(pitch,yaw,0,'YXZ');
   advance(dt,(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)+x+joystick.x,(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0)+z+joystick.y,r||running||keys.has('ShiftLeft')||keys.has('ShiftRight'));
   follow(dt);world.tick(cam.position.x,cam.position.z,coarse);
   const rs=resonance.data();caseCrystal.root.visible=layout.archiveOpen&&!rs.found;
   benchCrystal.root.visible=layout.archiveOpen&&rs.mounted;
   if(caseCrystal.root.visible)caseCrystal.sync(dt,{intensity:22},now,{spin:true});
   if(benchCrystal.root.visible)benchCrystal.sync(dt,host.EdenResonance.optics(s01Dist()),now);

   if(now>=paintAt){paintAt=now+.095;hud();}
   if(now>=voiceUntil&&(queue.length||!$('subtitle').hidden))runVoice();
  }
 }
 renderer.render(world.scene,cam);
}
function capture(o,id){try{o.setPointerCapture(id);}catch{}}
function stickMove(e){
 if(e.pointerId!==joystick.id)return;
 const a=stick.getBoundingClientRect(),r=a.width*.35;
 const x=(e.clientX-a.left-a.width*.5)/r,y=(e.clientY-a.top-a.height*.5)/r,s=Math.max(1,Math.hypot(x,y));
 joystick.x=x/s;joystick.y=-y/s;$('nub').style.transform='translate('+joystick.x*r+'px,'+(-joystick.y*r)+'px)';
}
stick.onpointerdown=e=>{if(mode==='game'&&joystick.id===null){joystick.id=e.pointerId;capture(stick,e.pointerId);stickMove(e);}};
stick.onpointermove=stickMove;
for(const name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,e=>{if(e.pointerId===joystick.id){joystick.id=null;joystick.x=joystick.y=0;$('nub').style.transform='';}});
view.onpointerdown=e=>{if(mode!=='game')return;if(e.pointerType==='mouse')mouse();else if(look.id===null){look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY;capture(view,e.pointerId);}};
view.onpointermove=e=>{if(mode!=='game')return;if(e.pointerId===look.id){look.dx+=e.clientX-look.x;look.dy+=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;}else if(doc.pointerLockElement===view){look.dx+=e.movementX||0;look.dy+=e.movementY||0;}};
for(const name of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(name,e=>{if(e.pointerId===look.id)look.id=null;});
$('sprint').onclick=()=>{running=!running;$('sprint').setAttribute('aria-pressed',String(running));};
$('jump').onclick=()=>{if(mode==='game')jumping.launch();};
M.guardLook(view,()=>mode==='game');
doc.addEventListener('pointerlockchange',()=>{if(!coarse&&doc.pointerLockElement!==view)keys.clear();});
addEventListener('keydown',e=>{
 if(e.code==='Escape'){
  if(mode==='film'){e.preventDefault();closeFilm();}
  else if(mode==='read'){e.preventDefault();closeRead();}
  else if(mode==='resonance'){e.preventDefault();closeLab();}
  else if(mode==='paused')begin();else if(mode==='game')pause();return;
 }
 if(mode!=='game')return;
 if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyJ','Space'].includes(e.code))e.preventDefault();
 keys.add(e.code);if(e.repeat)return;
 if(e.code==='KeyE')interact();if(e.code==='KeyK')takeOptics();if(e.code==='KeyJ')journal();if(e.code==='Space')jumping.launch();
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',release);
})(window,document);
