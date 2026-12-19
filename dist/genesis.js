(function(host,doc){
'use strict';
const $=id=>doc.getElementById(id),R=host.EdenGenesisRoute,S=host.EdenGenesisState,T=host.THREE,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,f)=>{try{return JSON.parse(storage?.getItem(k))??f}catch{return f}};
const valid=k=>{const a=read(k,null);return a?.format===1?a.data??{}:{}};
const D=host.EdenGenesisResearch,researchKey='eden-genesis-research-01',researchRecord=read(researchKey,null);
const key='eden-genesis-01',base=valid('eden-mayak-defence-01'),rec=read(key,null),pref=read('eden-controls-and-mix',{});
const ready=base.phase==='ready';
const sound=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const lo=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true;
const view=$('view'),minimap=$('map').getContext('2d'),jump=M.jumping(),bob=M.walkingView();
const voiceSec={genesisVectorHuman:3.318,genesisVectorBody:4.754,genesisVectorQuestion:5.642,genesisAtlasArrive:4.153,genesisEvaScan:3.579,genesisVectorScan:4.258,genesisWings:5.224,genesisResearchOpen:4.963,genesisResearchSignal:4.101,genesisInfectedWords:3.944,genesisAtlasFriendly:5.982,genesisEvaControl:3.082,genesisAtlasAfter:5.224,genesisCoreReady:4.389};
const thought='Вектор рассказал, что когда-то был человеком. Искусственное тело появилось в рамках медицинского проекта «Генезиса». Он не уверен, что остался прежним.';
const save=q=>{if(rec&&rec.format!==1)return;try{storage?.setItem(key,JSON.stringify({format:1,data:q}));}catch{}};
const stage=S.mount(R,rec?.format===1?rec.data:{},{checkpoint:save,event,reduced});
let mode='menu',lastMode='drive',now=0,last=0,paintAt=0,voiceUntil=0,stepDist=0,installed=false,aim=false,
 target=null,renderer,cam,art,transit,atlas,vector,queue=[],yaw=0,pitch=0,dirty=true,fade=0,look=0;
let audio=null,machine=null,filter=null,hum=null,battle=null,units=null,battleArt=null,labPanel=null,researchGate=0,staggerAt=0,dead=false,weapon=false;
const science=D.mount(R,researchRecord?.format===1?researchRecord.data:{},{
 checkpoint(q){if(!researchRecord||researchRecord.format===1)try{storage?.setItem(researchKey,JSON.stringify({format:1,data:q}));}catch{}},
 event:scienceEvent
});
let scoreAudio=null;
const soundtrack=host.EdenBreachCue.soundtrack(src=>{
 const audio=new Audio(src),C=host.AudioContext||host.webkitAudioContext;if(!C)return audio;
 try{
  scoreAudio??=new C();const gain=scoreAudio.createGain(),source=scoreAudio.createMediaElementSource(audio);
  source.connect(gain);gain.connect(scoreAudio.destination);gain.gain.value=0;
  return {play:()=>{scoreAudio.resume().catch(()=>{});return audio.play();},pause:()=>audio.pause(),
   set loop(v){audio.loop=v;},set preload(v){audio.preload=v;},set currentTime(v){audio.currentTime=v;},
   get volume(){return gain.gain.value;},set volume(v){gain.gain.setTargetAtTime(v,scoreAudio.currentTime,.065);}
  };
 }catch{return audio;}
},1,true);
function retreat(){
 if(mode!=='play')return;
 mode='down';dead=true;dirty=true;input.reset();host.EdenVoices.stop();doc.exitPointerLock?.();mix(.05,245);
 $('pageTitle').textContent='Аварийная контрольная точка';$('menuText').textContent='Пробы и измерения сохранены. Повтори встречу в проходе.';
 $('start').textContent='ПОВТОРИТЬ ВСТРЕЧУ';$('menu').setAttribute('open','');
}
function combatEvent(e){
 battleArt?.event(e);
 const p=e.at||e.from,dist=p?Math.hypot(p.x-cam.position.x,p.z-cam.position.z):0;
 if(e.type==='pulse')fx(e.resonator?472:360,105,.17,.073);
 if(e.type==='tell'||e.type==='leap'||e.type==='strike')fx(e.id==='infected'?65:126,36,.26,.092/(1+dist*.17));
 if(e.type==='allyPulse')fx(525,173,.14,.037/(1+dist*.16));
 if(e.type==='defeat'){fx(77,31,.38,.093/(1+dist*.16));if(e.id==='infected')voice('genesisAtlasAfter');}
 if(e.type==='hurt'&&!reduced){staggerAt=now+.34;$('damage').style.opacity='.51';}
 if(e.type==='down')retreat();
}
function scienceEvent(e){
 if(e.type==='study'){fx(461,740,.22);voice('genesisResearchSignal');}
 if(e.type==='fight'){
  battle.start();drawHud();fx(87,43,.32,.11);
  if(e.group===2)voice('genesisInfectedWords','genesisAtlasFriendly','genesisEvaControl');
 }
 if(e.type==='quiet')drawHud();
 if(e.type==='sample'||e.type==='core')fx(544,790,.17,.089);
 if(e.type==='open')voice('genesisCoreReady');
}
const inFight=()=>science.snapshot().engage>=0;
const companion={atlas:{i:0,x:R.companions.atlas[0][0],z:R.companions.atlas[0][1],yaw:3.14},vector:{i:0,x:R.companions.vector[0][0],z:R.companions.vector[0][1],yaw:3.14}};
function voice(...ids){queue.push(...ids);if(voiceUntil<=now)speech();}
function speech(){
 const id=queue.shift(),o=$('subtitle');
 if(!id){o.hidden=true;return;}
 const data=host.EdenVoices.lines[id],b=doc.createElement('b');b.textContent=data.speaker+' · ';
 o.replaceChildren(b,doc.createTextNode(data.text));o.hidden=(pref.subtitles===false&&sound&&pref.voice!==0&&pref.draft!==false);voiceUntil=now+(voiceSec[id]||4)+.24;
 if(sound&&pref.voice!==0&&pref.draft!==false)host.EdenVoices.play(id,pref.voice??.74);
}
function getSound(){
 if(!sound||pref.fx===0)return;
 const C=host.AudioContext||host.webkitAudioContext;if(!C)return;
 try{
  audio??=new C();audio.resume?.().catch(()=>{});
  if(machine)return;
  machine=audio.createGain();machine.gain.value=.0001;machine.connect(audio.destination);
  let b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),v=b.getChannelData(0),val=0;
  for(let i=0;i<v.length;i++){val=(val+(Math.random()*2-1)*.040)*.955;v[i]=val*2.7;}
  const noise=audio.createBufferSource();filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=442;
  noise.buffer=b;noise.loop=true;noise.connect(filter);filter.connect(machine);noise.start();
  hum=audio.createOscillator();hum.frequency.value=61;hum.type='sine';const h=audio.createGain();h.gain.value=.078;hum.connect(h);h.connect(machine);hum.start();
 }catch{}
}
function mix(amount,freq,rate=61){
 if(machine){machine.gain.setTargetAtTime(amount*(pref.fx??.77),audio.currentTime,.32);filter.frequency.setTargetAtTime(freq,audio.currentTime,.4);hum.frequency.setTargetAtTime(rate,audio.currentTime,.37);}
}
function fx(hi=341,lo=510,t=.18,weight=.12){
 if(!audio||audio.state!=='running')return;
 const [x,o,v]=[audio.currentTime,audio.createOscillator(),audio.createGain()];o.type='triangle';o.frequency.setValueAtTime(hi,x);o.frequency.exponentialRampToValueAtTime(lo,x+t);
 v.gain.setValueAtTime(.0001,x);v.gain.exponentialRampToValueAtTime(Math.max(.00016,weight*(pref.fx??.68)),x+.016);v.gain.exponentialRampToValueAtTime(.0001,x+t);
 o.connect(v);v.connect(audio.destination);o.start();o.stop(x+t+.013);
}
function event(q){
 if(q.type==='voice')voice(q.id);
 if(q.type==='arrive'){
  if(q.skipped){queue=[];voiceUntil=0;host.EdenVoices.stop();$('subtitle').hidden=true;}
  transition();return;
 }
 if(q.type==='gate')fx(83,31,.65,.14);
 if(q.type==='study'&&q.id==='scan'){voice('genesisEvaScan','genesisVectorScan');fx(502,671,.19);}
 if(q.type==='study'&&q.id!=='scan')fx(379,512,.16);
 if(q.type==='wing')voice('genesisResearchOpen');
}
function resize(){
 if(!renderer)return;
 cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();transit?.resize(innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,lo?1.06:1.39));renderer.setSize(innerWidth,innerHeight,false);dirty=true;
}
let finishPass;
function setup(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!lo,alpha:false});renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;
 finishPass=host.Lumen?.pipeline(T,renderer,lo);
 cam=new T.PerspectiveCamera(73,1,.05,89);cam.rotation.order='YXZ';
 resize();host.addEventListener('resize',resize);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 requestAnimationFrame(frame);
}
function stageArt(){
 if(installed)return;
 art=host.EdenGenesisComplexArt.mount(T,R,doc,{low:lo,reduced});
 atlas=host.EdenAtlas.create(T);art.scene.add(atlas.root);
 vector=host.EdenMayakVectorArt.mount(T,art.scene,doc,{low:lo,reduced,hologram:false});
 battleArt=host.EdenMayakDefenceVisual.mount(T,art.scene,cam,R,{low:lo,reduced});
 units=host.EdenNightSquareUnits.mount(T,art.scene,doc,{low:lo,reduced});
 battle=host.EdenGenesisResearchArena.mount(R,host.EdenNightCityNav,host.EdenNightCityHostile,host.EdenNightSquareArena,science,{
  playerScale:host.EdenStoryMode?.scale(),difficulty:({easy:.67,normal:1,hard:1.28})[host.EdenStoryMode?.mode(pref.difficulty)??pref.difficulty]||1,kit:valid('eden-mayak-base-01').items??{},event:combatEvent
 });
 const q=stage.snapshot(),spot=inFight()?science.revive():q.ready?[.55,-43.1]:q.opened?[1.23,-19.86]:R.spawn;
 researchGate=q.ready?1:0;
 if(inFight())battle.start();
 cam.position.set(spot[0],host.EdenMotion?.scale?.eyeHeight('base')??1.66,spot[1]);
 for(const [id,p] of Object.entries(companion)){p.i=q.ready?7:q.opened?4:0;[p.x,p.z]=R.companions[id][p.i];}
 installed=true;
}
function transition(){
 fade=reduced?0:1.0;mode='play';input.reset();stageArt();transit?.dispose();transit=null;
 $('ride').hidden=true;$('heads').hidden=false;$('menu').removeAttribute('open');drawHud();
}
function begin(){
 if(!ready)return;
 try{
  if(!renderer)setup();
  if(stage.snapshot().landed)stageArt();
  else if(!transit){transit=host.EdenGenesisTransitArt.mount(T,doc,{low:lo,reduced});transit.resize(innerWidth,innerHeight);}
 }catch(e){$('menuText').textContent='Трёхмерная сцена комплекса не запустилась.';$('start').hidden=true;console.error(e);return;}
 if(dead&&battle){
  const [x,z]=battle.reset();cam.position.set(x,1.66,z);yaw=pitch=0;cam.rotation.set(0,0,0,'YXZ');jump.reset();bob.reset();$('damage').style.opacity='0';dead=false;
 }
 getSound();if(sound&&pref.music!==0)scoreAudio?.resume().catch(()=>{});if(sound&&pref.music!==0)soundtrack.arm();
 mode=stage.snapshot().landed?'play':'drive';input.reset();
 $('heads').hidden=mode!=='play';$('ride').hidden=mode!=='drive';$('menu').removeAttribute('open');
 if(mode==='play'){input.lock();drawHud();}else mix(.24,485,62);
}
function pause(){
 if(!['play','drive'].includes(mode))return;
 lastMode=mode;mode='pause';input.reset();doc.exitPointerLock?.();dirty=true;host.EdenVoices.stop();mix(0,380);
 $('pageTitle').textContent='Пауза';$('menuText').textContent=lastMode==='drive'?'Поездку можно продолжить или пропустить.':'Комплекс ждёт на этой контрольной точке.';
 $('start').textContent='ПРОДОЛЖИТЬ';$('menu').setAttribute('open','');$('ride').hidden=true;
}
function open(title){
 mode='log';input.reset();doc.exitPointerLock?.();$('logTitle').textContent=title;
 $('logBody').replaceChildren();$('cityLog').setAttribute('open','');
}
function text(title,message){
 open(title);const p=doc.createElement('p');p.textContent=message;$('logBody').appendChild(p);$('closeLog').focus();
}
function coreNote(note=''){
 if(mode!=='log'||$('logTitle').textContent!=='Центральный терминал')open('Центральный терминал');
 const panel=$('logBody');panel.replaceChildren();
 const current=science.snapshot(),p=doc.createElement('p');p.textContent=(note?note+' ':'')+'Подтверждённые операции: '+current.core+' / 3.';p.setAttribute('role','status');panel.appendChild(p);
 const tools=doc.createElement('div');tools.className='gen-tools';panel.appendChild(tools);
 const steps=['ЗАГРУЗИТЬ ТРИ ЖУРНАЛА','СОПОСТАВИТЬ РЕЗУЛЬТАТЫ','ПОДТВЕРДИТЬ ДОПУСК'];
 for(const [i,id] of D.coreSteps.entries()){
  const b=doc.createElement('button');b.type='button';b.textContent=steps[i];b.disabled=i<current.core;tools.appendChild(b);
  b.onclick=()=>{const q=science.install(id,[cam.position.x,cam.position.z]);if(q)coreNote(q.open?'Доступ подготовлен.':q.matched?'Отметка принята.':q.note);};
 }
 if(current.open){const r=doc.createElement('p');r.textContent='Доступ восстановлен. Главный архив доступен из этого терминала.';panel.appendChild(r);const b=doc.createElement('button');b.type='button';b.textContent='ВОЙТИ В СЕКРЕТНЫЙ АРХИВ';b.onclick=()=>host.location.assign('genesis-archive.html');tools.appendChild(b);}
}
function action(){
 if(mode!=='play'||!target)return;
 if(target.startsWith('aid:')){battle.use(target.slice(4),cam.position);drawHud();return;}
 if(Object.hasOwn(D.info,target)){
  const id=target,q=D.info[id],run=science.start(id,[cam.position.x,cam.position.z],stage.snapshot().ready);
  if(!run)return;
  open(q.title);labPanel=host.EdenGenesisResearchPanel.mount(T,doc,$('logBody'),run,{reduced,commit(){science.finish(id,[cam.position.x,cam.position.z]);}});return;
 }
 if(target==='sample'){
  if(science.pickup([cam.position.x,cam.position.z]))text('Б-10 · Симбионт робота','Неизвестная структура связывалась с неживыми деталями. Эта биология вымышлена; корпус остаётся в лаборатории.');
  return;
 }
 if(target==='core'){coreNote();return;}
 const q=stage.act(target,[cam.position.x,cam.position.z]);
 if(q?.body)text(q.title,q.body);
}
function toggle(){
 if(mode!=='play')return;aim=!aim;$('scanner').setAttribute('aria-pressed',String(aim));
 $('heads').classList.toggle('scan',aim);fx(aim?472:575,aim?616:372,.13);drawHud();
}
function endNote(){if(mode!=='log')return;labPanel?.dispose();labPanel=null;$('cityLog').removeAttribute('open');begin();}
$('start').onclick=begin;$('pauseRide').onclick=pause;$('skipRide').onclick=()=>{if(mode==='drive')stage.skip()};
$('use').onclick=action;$('scanner').onclick=toggle;$('closeLog').onclick=endNote;
$('log').onclick=()=>{
 if(mode!=='play')return;open('Данные «Генезиса»');
 const q=stage.snapshot(),lines=[['Поездка',thought],...q.visited.map(id=>S.notes[id])];
 if(q.ready)lines.push(['Исследовательские крылья','Три локальных терминала доступны. Результаты отправляются в центральный узел.']);
 for(const id of science.snapshot().done){const a=D.info[id];lines.push([a.id+' · '+a.artefact,a.result]);}
 if(science.snapshot().sample)lines.push(['Б-10 · Структура робота','Вымышленное взаимодействие живого и неживого материала.']);
 if(science.snapshot().open)lines.push(['Центральный доступ','Три результата подтверждены. Следующая остановка — главный архив.']);
 for(const [label,msg] of lines){const p=doc.createElement('p'),b=doc.createElement('b');b.textContent=label+' · ';p.append(b,doc.createTextNode(msg));$('logBody').appendChild(p);}
};
const input=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause'),weapon:$('weapon'),fire:$('fire'),focus:$('focus')},M,pref,{
 playing:()=>mode==='play',use:action,jump:()=>jump.launch(),charge:toggle,weapon:()=>{if(inFight()){weapon=!weapon;drawHud();}else toggle();},weaponAim:()=>inFight(),pause,escape(){
  if(mode==='pause'||mode==='down')begin();else if(mode==='log')endNote();else pause();
 }
});
if(!ready){$('start').hidden=true;$('menuText').textContent='Сначала восстанови аварийное питание «Маяка» и получи координаты от Вектора.';}
else if(stage.snapshot().landed){$('start').textContent='ВЕРНУТЬСЯ В КОМПЛЕКС';$('menuText').textContent='Состояние ворот и наблюдения уже сохранены.';}
function move(dt,a){
 const sens=.0027*(Number(pref.sensitivity)||1);
 yaw-=a.dx*sens;pitch=Math.max(-1.22,Math.min(1.19,pitch-a.dy*sens*(pref.invert?-1:1)));cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,vx=p.x,vz=p.z,L=Math.max(1,Math.hypot(a.x,a.z)),scale=dt*(a.fast?5.68:3.67)/L;
 const dx=(a.x*Math.cos(yaw)-a.z*Math.sin(yaw))*scale,dz=(-a.x*Math.sin(yaw)-a.z*Math.cos(yaw))*scale,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14)),g=stage.gate()>.82;
 for(let k=0;k<n;k++){if(R.pass(p.x+dx/n,p.z,.32,g,researchGate>.81))p.x+=dx/n;if(R.pass(p.x,p.z+dz/n,.32,g,researchGate>.81))p.z+=dz/n;}
 const len=Math.hypot(p.x-vx,p.z-vz),land=jump.tick(dt);p.y=1.66+jump.offset+(reduced?0:bob.tick(dt,len,a.fast,jump.offset,land));
 stepDist+=len;if(stepDist>(a.fast?1.56:1.18)&&!jump.active||land){stepDist=0;fx(104,55,.094,.05);}
}
function moveCompanions(dt){
 const g=stage.gate()>.84,p=cam.position;
 for(const [id,c] of Object.entries(companion)){
  const path=R.companions[id],a=path[c.i],dx=a[0]-c.x,dz=a[1]-c.z,dist=Math.hypot(dx,dz);
  let speed=0,theta=c.yaw;
  if(dist<.085&&c.i<path.length-1){
   const b=path[c.i+1];
   if((g||b[1]>-14.4)&&Math.hypot(c.x-p.x,c.z-p.z)<15.2)c.i++;
  }else if(dist>.08){
   const step=Math.min(dist,dt*(id==='atlas'?1.87:1.51))/dist,hit=R.pass(c.x+dx*step,c.z+dz*step,.38,g);
   if(hit){c.x+=dx*step;c.z+=dz*step;speed=id==='atlas'?1.87:1.51;}
   theta=Math.atan2(dx,dz);
  }else theta=Math.atan2(p.x-c.x,p.z-c.z);
  const ang=Math.atan2(Math.sin(theta-c.yaw),Math.cos(theta-c.yaw));c.yaw+=Math.max(-3.3*dt,Math.min(3.3*dt,ang));
  if(id==='atlas'){atlas.root.position.set(c.x,0,c.z);atlas.root.rotation.y=c.yaw;atlas.pose(dt,{speed,time:now,reduced,scan:reduced?0:Math.sin(now*.55)*.17});}
  else vector.pose({x:c.x,z:c.z,yaw:c.yaw,speed,gesture:0,phase:'idle',clock:now},{voice:false});
 }
}
function drawHud(){
 const q=stage.snapshot(),p=cam.position,rm=R.area(p.x,p.z),s=science.snapshot(),arm=inFight(),hp=battle?.state();
 $('room').textContent='ГЕНЕЗИС / '+(rm?.label??'Нижний уровень').toUpperCase();
 $('objective').textContent=!q.opened?'Открыть грузовые ворота с пульта':q.ready?'Три лабораторных крыла нанесены на карту':
  q.visited.includes('scan')&&q.visited.length>=2?'Проверить допуск в лаборатории':'Сканировать волокна и осмотреть боковые помещения';
 if(q.ready){
  $('objective').textContent=!s.done.length?'Проверь три лабораторных крыла':arm?s.engage===2?'Останови заражённого служебного робота':'Устрани угрозу на переходе':
   s.cleared<s.done.length?'Вернись в нижний переход':s.done.length<3?'Продолжай исследование оставшихся крыльев':
   !s.sample?'Забери образец Б-10 после встречи':s.open?'Доступ к центральному архиву восстановлен':'Восстанови центральный доступ тремя результатами';
 }
 $('progress').textContent=q.ready?'ИССЛЕДОВАНИЯ '+s.done.length+' / 3':'НАБЛЮДЕНИЯ '+q.visited.length+' / 3';
 $('combatMeters').hidden=$('weapon').hidden=$('fire').hidden=$('focus').hidden=$('danger').hidden=!arm;
 $('heads').classList.toggle('researchFight',arm);
 $('danger').textContent=s.engage===2?'ЗАРАЖЁННЫЙ РОБОТ':'УГРОЗА В ПЕРЕХОДЕ';
 $('weapon').textContent=weapon?'РЕЗОНАТОР':'ИЗЛУЧАТЕЛЬ';
 if(hp){$('hp').textContent=Math.ceil(hp.hp);$('battery').textContent=Math.floor(hp.battery);}
 target=null;let best=2.11;
 for(const [id,a] of Object.entries(R.zones)){
  if(id==='wing'&&q.ready||id==='gate'&&q.opened||id==='scan'&&(!q.opened||!aim)||id==='cable'&&(!q.opened||!aim)||
     id==='pod'&&!q.opened||id==='wing'&&(!q.visited.includes('scan')||q.visited.length<2))continue;
  const n=Math.hypot(a[0]-p.x,a[1]-p.z);if(n<best){best=n;target=id;}
 }
 const station=q.ready?science.near([p.x,p.z]):null;
 if(station&&station.d<best)target=station.id;
 if(arm){
  target=null;
  if(hp?.hp<96)for(const e of host.EdenGenesisResearchArena.support)if(!hp.used.includes(e.id)&&Math.hypot(e.x-p.x,e.z-p.z)<1.76){target='aid:'+e.id;break;}
 }
 $('use').hidden=!target;if(target)$('use').textContent=(lo?'':'E · ')+(target.startsWith('aid:')?'МЕДИЦИНСКИЙ КОМПЛЕКТ':D.marks[target]?.[2]??R.zones[target]?.[2]??'ДЕЙСТВИЕ');
 if(!minimap)return;
 const w=minimap.canvas.width,h=minimap.canvas.height,k=2.44,x=n=>w*.5+n*k,z=n=>8+(n+68.2)*k;
 minimap.fillStyle='#101a2b';minimap.fillRect(0,0,w,h);
 for(const a of R.rooms){
  minimap.fillStyle=a.id.startsWith('lab')?'#353346':'#4a586d';minimap.fillRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);
  minimap.strokeStyle='#71859c';minimap.strokeRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);
 }
 for(const a of Object.values(companion)){minimap.fillStyle='#90bce0';minimap.fillRect(x(a.x)-2.5,z(a.z)-2.5,5,5);}
 if(arm)for(const e of battle.units().enemies.filter(a=>a.hp>0)){minimap.fillStyle='#ffae95';minimap.fillRect(x(e.x)-3,z(e.z)-3,6,6);}
 const researchGoal=s.cleared<s.done.length?D.fightAt[s.cleared]:D.labs.find(id=>!s.done.includes(id))?D.marks[D.labs.find(id=>!s.done.includes(id))]:!s.sample?D.marks.sample:D.marks.core;
 const goal=q.ready?researchGoal:!q.opened?R.zones.gate:!q.visited.includes('scan')?R.zones.scan:q.visited.length<2?R.zones.pod:R.zones.wing;
 minimap.fillStyle='#efc19a';minimap.fillRect(x(goal[0])-4,z(goal[1])-4,8,8);
 minimap.save();minimap.translate(x(p.x),z(p.z));minimap.rotate(-yaw);minimap.fillStyle='#e7e9ff';minimap.beginPath();minimap.moveTo(0,-8);minimap.lineTo(5,5);minimap.lineTo(-5,5);minimap.closePath();minimap.fill();minimap.restore();
}
const dir=new T.Vector3();
function frame(stamp){
 if(!renderer)return;requestAnimationFrame(frame);const wall=Math.max(0,(stamp-(last||stamp))/1000),dt=Math.min(.06,wall);last=stamp;
 const pressure=battle?.pressure()??0;
 soundtrack.tick(dt,.28+.72*pressure,pref.music??.62,mode==='play'&&sound&&pressure>0);
 if(!['play','drive','log'].includes(mode)&&!dirty)return;dirty=false;
 now+=mode==='drive'?Math.min(wall,.18):dt;
 if(voiceUntil<=now&&(queue.length||!$('subtitle').hidden))speech();
 if(mode==='log')return;
 if(mode==='drive'||mode==='pause'&&lastMode==='drive'){
  if(!transit)return;
  const q=mode==='drive'?stage.tick(Math.min(wall,.18)):S.motion(Math.round(Number($('rideTrack').getAttribute('aria-valuenow')))/100*S.duration,reduced);
  if(mode==='play')return;
  transit.tick(q,dt,look);const n=Math.round(q.progress*100);$('rideBar').style.width=n+'%';$('rideTrack').setAttribute('aria-valuenow',String(n));
  $('rideStatus').textContent=q.t>17.15?'ВЪЕЗД В ПОДЗЕМНЫЙ АНГАР':'К ПОДЗЕМНОМУ КОМПЛЕКСУ';
  $('veil').style.opacity=reduced?'0':String(q.dark);mix(.192+q.speed*.019,395+q.speed*42,50+q.speed*2);
  renderer.render(transit.scene,transit.cam);return;
 }
 if(!art)return;
 if(mode==='play'){
  const a=input.read(dt);if(mode!=='play')return;move(dt,a);stage.tick(dt);
  const p=cam.position,area=R.area(p.x,p.z)?.id,q=stage.snapshot();
  if(q.ready)researchGate=Math.min(1,researchGate+dt*.83);
  science.trigger([p.x,p.z],q.ready,['control','crossover','labBio','labCrystal','labMembrane'].includes(area));
  const arm=inFight();
  if(arm){
   battle.tick(dt,p);if(mode!=='play')return;
   if(a.fire){cam.updateMatrixWorld(true);cam.getWorldDirection(dir);battle.fire(p,dir,weapon);}
   if(inFight())units.update(battle.units(),now);
   else units.update({allies:[],enemies:battle.units().enemies.filter(e=>e.id==='infected'&&e.hp===0).map(e=>({...e,time:.90}))},now);
  }else moveCompanions(dt);
  battleArt.tick(dt,now,{phase:arm?'fight':'lab',aim:a.aim,extra:weapon,x:p.x,z:p.z});
  atlas.root.visible=!arm;vector.setVisible(!arm);
  if(now>staggerAt)$('damage').style.opacity='0';
  mix(area==='pad'?.106:.076,area==='pad'?430:314,area==='pad'?58:48);
  if(now>=paintAt){paintAt=now+.10;drawHud();}
 }
 if(fade>0){fade=Math.max(0,fade-dt*1.35);$('veil').style.opacity=String(fade);}
 const bs=science.snapshot();art.tick(cam,now,{gate:stage.gate(),scanning:aim,research:researchGate,finalDown:bs.cleared===3,sampleTaken:bs.sample,works:bs.done});
 if(finishPass)finishPass.draw(art.scene,cam,dt);
 else renderer.render(art.scene,cam);
}
})(window,document);
