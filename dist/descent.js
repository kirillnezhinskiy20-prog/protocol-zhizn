(function(host,doc){
'use strict';
const $=id=>doc.getElementById(id),T=host.THREE,F=host.EdenDescent,C=host.EdenDescentCapsule,Art=host.EdenDescentArt,Orbit=host.EdenCommandOrbit,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,v)=>{try{return JSON.parse(storage?.getItem(k))??v}catch{return v}};
const command=read('eden-command-01',null),ready=command?.format===1&&host.EdenCommandDeck.clean(command.data).signal;
const key='eden-descent-01',record=read(key,null),pref=read('eden-controls-and-mix',{});
const sound=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const low=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true;
const layouts=F.layout(host.EdenEngineeringDeck),jump=M.jumping(),walk=M.walkingView();
const view=$('view'),map=$('map').getContext('2d');
const words={
 descentAtlas:['АТЛАС-09','Впервые за сорок семь дней моя задача имеет смысл. Я буду ожидать вас на поверхности.'],
 descentDepart:['ЭВА','Капсула отделилась от «Эдема». Маяк станции 07 подтверждён.'],
 descentCity:['ЭВА','Плотность человеческой активности — ноль.'],
 descentDoubt:['ЭВА','Это невозможно.'],
 descentTouch:['ЭВА','Посадка подтверждена. Приёмная станция 07.']
};
const durations={descentAtlas:6.636,descentDepart:4.520,descentCity:2.587,descentDoubt:1.307,descentTouch:3.527};
const saved=()=>{const v=read(key,null);return v?.format===1?v.data:{};};
let stage,world,cam,flight,renderer,atlas,active='hangar',mode='menu',now=0,last=0,paintAt=0,
 yaw=0,pitch=0,stepDistance=0,groundFade=0,seatClock=0,target=null,queue=[],voiceUntil=0,prevMode='hangar',pauseDirty=false;
let audio=null,machine=null,filter=null,noise=null,atlasStep=0,landingStored=record?.format===1&&record.data?.phase==='logged';
const atlasStops=[[-13.16,-24.25],[-13.22,-20.12],[-15.91,-20.12]];
function save(q){
 try{
  if(!storage)return 'unavailable';
  const raw=storage.getItem(key);
  let prior=null;
  if(raw!==null){
   try{prior=JSON.parse(raw);}catch{return 'incompatible';}
   if(prior?.format!==1||!prior.data||typeof prior.data!=='object'||Array.isArray(prior.data))return 'incompatible';
  }
  const next=JSON.stringify({...prior,format:1,data:{...prior?.data,...q}});
  if(next!==raw)storage.setItem(key,next);
  return storage.getItem(key)===next?'saved':'unavailable';
 }catch{return 'unavailable';}
}
function say(id){
 if(!words[id])return;queue.push(id);if(voiceUntil<=now)voiceNext();
}
function voiceNext(){
 const id=queue.shift(),o=$('subtitle');if(!id){o.hidden=true;return;}
 const [who,txt]=words[id],b=doc.createElement('b');b.textContent=who+' · ';
 o.replaceChildren(b,doc.createTextNode(txt));o.hidden=(pref.subtitles===false&&sound&&pref.voice!==0&&pref.draft!==false);voiceUntil=now+durations[id]+.25;
 if(sound&&pref.voice!==0&&pref.draft!==false&&host.EdenVoices?.lines?.[id])host.EdenVoices.play(id,pref.voice??.72);
}
function getSound(){
 if(!sound||pref.fx===0)return;
 const C=host.AudioContext||host.webkitAudioContext;if(!C)return;
 try{
  audio??=new C();audio.resume?.().catch(()=>{});
  if(!machine){
   machine=audio.createGain();machine.gain.value=0;machine.connect(audio.destination);
   const length=audio.sampleRate*3,b=audio.createBuffer(1,length,audio.sampleRate),samples=b.getChannelData(0);
   let v=0;for(let i=0;i<length;i++){v=(v+(Math.random()*2-1)*.025)/1.055;samples[i]=v*3.2;}
   noise=audio.createBufferSource();noise.buffer=b;noise.loop=true;filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=245;
   noise.connect(filter);filter.connect(machine);noise.start();
  }
 }catch{}
}
function ambience(level,hz=245){if(machine){machine.gain.setTargetAtTime(level*(pref.fx??.83),audio.currentTime,.25);filter.frequency.setTargetAtTime(hz,audio.currentTime,.32);}}
function beep(kind){
 if(!audio||audio.state!=='running')return;
 const [hi,lo,tone,vol]={
  step:[112,56,.106,.083],close:[171,85,.22,.141],latch:[288,507,.205,.117],land:[42,27,.56,.14]
 }[kind]||[300,120,.095,.075];
 const n=audio.currentTime,volume=(pref.fx??.81)*vol;if(volume<=0)return;
 const osc=audio.createOscillator(),v=audio.createGain();osc.type=kind==='latch'?'sine':'triangle';
 osc.frequency.setValueAtTime(hi,n);osc.frequency.exponentialRampToValueAtTime(lo,n+tone);
 v.gain.setValueAtTime(.0001,n);v.gain.exponentialRampToValueAtTime(Math.max(.00016,volume),n+.014);v.gain.exponentialRampToValueAtTime(.0001,n+tone);
 osc.connect(v);v.connect(audio.destination);osc.start(n);osc.stop(n+tone+.012);
}
function event(q){
 if(q.type==='atlas'){atlasStep=0;say('descentAtlas');}
 if(q.type==='cue')say(q.id);
 if(q.type==='seated'){beep('close');seatClock=now;}
 if(q.type==='flight'){beep('latch');}
 if(q.type==='landed'){mode='transfer';groundFade=reduced?0:1;beep('land');setTimeout(land,20);}
}
function assets(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!low,alpha:false,powerPreference:'high-performance'});
 renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.025;
 cam=new T.PerspectiveCamera(73,1,.05,110);cam.rotation.order='YXZ';
 stage=F.create(saved(),{event,checkpoint:save,reduced});save(stage.save());
 setArea(stage.save().landed?'landing':'hangar');
 window.addEventListener('resize',resize);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden&&['hangar','landing','seated','flight'].includes(mode))pause();});
 resize();
}
function setArea(name){
 if(world&&name===active)return;
 world?.dispose();active=name;world=Art.ground(T,layouts[active],C,doc,{earth:active==='landing',low,reduced});
 if(active==='hangar'){
  atlas=host.EdenAtlas.create(T);atlas.root.position.set(-11.21,0,-24.65);atlas.root.rotation.y=1.74;world.scene.add(atlas.root);
 }
 resetPosition();
}
function resetPosition(){
 const [x,z]=layouts[active].spawn;cam.position.set(x,host.EdenMotion?.scale?.eyeHeight('deck')??1.68,z);yaw=pitch=0;jump.reset();walk.reset();
 cam.rotation.set(0,0,0,'YXZ');target=null;stepDistance=0;world.tick(0,cam.position,{hatch:active==='landing'});paintAt=0;
}
function restoreLanding(){
 if(active!=='landing'||!stage?.save().landed||!['paused','log'].includes(mode))return;
 $('descentLog').removeAttribute('open');
 $('veil').style.opacity='0';groundFade=0;resetPosition();walkMode('landing');
}
function ensureFlight(){
 if(!flight){flight=Art.flight(T,Orbit,C,doc,{low,reduced});flight.fit(innerWidth,innerHeight);}
}
function resize(){
 if(!renderer)return;
 cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();flight?.fit(innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?1.13:1.59));renderer.setSize(innerWidth,innerHeight,false);pauseDirty=true;
}
function walkMode(name=active){
 mode=name;input.reset();$('heads').hidden=false;$('cockpitHud').hidden=true;$('menu').removeAttribute('open');
 ambience(active==='landing'?.062:.051,active==='landing'?355:252);input.lock();hud();
}
function seatedMode(){
 mode='seated';input.reset();doc.exitPointerLock?.();ensureFlight();
 $('heads').hidden=true;$('cockpitHud').hidden=false;$('seatActions').hidden=false;$('flightActions').hidden=true;
 $('flightPhase').textContent='ЛЮК ЗАКРЫВАЕТСЯ';$('launch').disabled=true;$('menu').removeAttribute('open');
 $('veil').style.opacity=reduced?'0':'.63';ambience(.067,330);
}
function begin(){
 if(!ready)return;
 try{if(!renderer){assets();requestAnimationFrame(step);}}
 catch(e){$('start').hidden=true;$('menuText').textContent='Трёхмерная сцена не запустилась. Попробуй на другом устройстве.';console.error(e);return;}
 getSound();
 if(mode==='paused'&&prevMode==='flight'){mode='flight';$('menu').removeAttribute('open');$('cockpitHud').hidden=false;return;}
 if(stage.stage()==='seated'){seatClock=now;seatedMode();return;}
 walkMode();
}
function pause(){
 if(!['hangar','landing','seated','flight'].includes(mode))return;
 prevMode=mode;mode='paused';pauseDirty=true;input.reset();doc.exitPointerLock?.();
 ambience(0);host.EdenVoices?.stop();$('subtitle').hidden=true;$('cockpitHud').hidden=true;$('menu').setAttribute('open','');
 $('pageTitle').textContent='Пауза';$('menuText').textContent=prevMode==='flight'?'Капсула в процессе спуска. Полёт можно продолжить или пропустить после возобновления.':'Отсек останется на месте. Продолжить можно с этой точки.';
 $('start').textContent='ПРОДОЛЖИТЬ';
 $('restorePause').hidden=prevMode!=='landing';
}
function checkpointProblem(status){
 landingStored=false;
 note('Контрольная точка недоступна',status==='incompatible'
  ?'Сохранение станции не распознано. Оно осталось нетронутым. Город пока закрыт: вернись к безопасной точке или выйди на «Маяк».'
  :'Браузер не записал посадку. Город пока закрыт. Можно повторить сохранение либо вернуться на площадку, не стирая прогресс.');
 $('landingRecovery').hidden=false;
 $('retryLanding').hidden=status==='incompatible';
}
function confirmLanding(){
 if(stage.log())beep('latch');
 const status=save(stage.save());
 if(status!=='saved'){checkpointProblem(status);return;}
 landingStored=true;
 note('Станция 07','Капсула закреплена. Наземные сигналы есть, но человеческая активность не зарегистрирована. ЭВА сохранила журналы посадки и место встречи с АТЛАСОМ.');
}
function action(){
 if(!target||!['hangar','landing'].includes(mode))return;
 if(target==='atlas'){if(!stage.atlas())say('descentAtlas');return;}
 if(target==='check'){if(stage.check())beep('latch');note('Телеметрия готова','Капсула 07 настроена на приёмную станцию. Тяжёлый модуль АТЛАСА стартует отдельно.');return;}
 if(target==='capsule'){stage.atlas();if(stage.board())seatedMode();return;}
 if(target==='checkIn'){confirmLanding();return;}
 if(target==='city'){
  const state=stage.save();
  if(!state.logged){note('Городской шлюз','Сначала подтверди посадку на посту связи станции 07.');return;}
  const status=save(state);
  if(status==='saved')host.location.assign('night-city.html');
  else checkpointProblem(status);
 }
}
$('use').onclick=action;$('start').onclick=begin;$('pauseFlight').onclick=pause;
$('restorePause').onclick=restoreLanding;$('restoreLanding').onclick=restoreLanding;
$('retryLanding').onclick=()=>{
 if(mode!=='log'||active!=='landing'||!stage.save().logged)return;
 // Keep the correct return mode when replacing an already open recovery panel.
 mode=prevMode;confirmLanding();
};
$('launch').onclick=()=>{
 if(mode!=='seated'||now-seatClock<.78||!stage.launch())return;
 mode='flight';$('seatActions').hidden=true;$('flightActions').hidden=false;
};
$('leave').onclick=()=>{
 if(mode!=='seated'||!stage.leave())return;
 $('veil').style.opacity='0';walkMode('hangar');
};
$('skipFlight').onclick=()=>{
 if(mode!=='flight')return;queue=[];host.EdenVoices?.stop();$('subtitle').hidden=true;voiceUntil=0;
 stage.skip();
};
function land(){
 if(!stage.save().landed)return;setArea('landing');walkMode('landing');
 $('veil').style.opacity=reduced?'0':String(groundFade);
 if(!queue.length&&voiceUntil<=now)say('descentTouch');
}
if(!ready){$('start').hidden=true;$('menuText').textContent='Транспортный ангар откроется после сохранения координат «Маяка» на центральном мостике.';}
else if(record?.data?.landed){$('pageTitle').textContent='Посадочная станция 07';$('menuText').textContent='Капсула на Земле. Можно продолжить с посадочной площадки.';$('start').textContent='ВЕРНУТЬСЯ НА ПОВЕРХНОСТЬ';}
function openLog(title){
 prevMode=mode;mode='log';input.reset();doc.exitPointerLock?.();$('logTitle').textContent=title;
 $('landingRecovery').hidden=true;$('logBody').replaceChildren();$('descentLog').setAttribute('open','');
}
function note(title,txt){openLog(title);const p=doc.createElement('p');p.textContent=txt;$('logBody').appendChild(p);}
$('log').onclick=()=>{
 if(mode!=='landing')return;openLog('Журнал спуска');
 for(const [who,txt] of Object.values(words)){
  const p=doc.createElement('p'),b=doc.createElement('b');b.textContent=who+' · ';p.append(b,doc.createTextNode(txt));$('logBody').appendChild(p);
 }
};
function closeLog(){if(mode!=='log')return;$('descentLog').removeAttribute('open');walkMode(prevMode);}
$('closeLog').onclick=closeLog;
const input=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause')},M,pref,{
 playing:()=>mode==='hangar'||mode==='landing',jump:()=>jump.launch(),use:action,charge(){},weapon(){},pause,weaponAim:()=>false,escape(){
  if(mode==='paused')begin();else if(mode==='log')closeLog();else pause();
 }
});
function walkStep(dt,axes){
 const sens=.0027*(Number(pref.sensitivity)||1);
 yaw-=axes.dx*sens;pitch=Math.max(-1.19,Math.min(1.16,pitch-axes.dy*sens*(pref.invert?-1:1)));
 cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,vx=p.x,vz=p.z,L=Math.max(1,Math.hypot(axes.x,axes.z)),scale=dt*(axes.fast?5.8:3.57)/L;
 const dx=(axes.x*Math.cos(yaw)-axes.z*Math.sin(yaw))*scale,dz=(-axes.x*Math.sin(yaw)-axes.z*Math.cos(yaw))*scale;
 const room=layouts[active];
 if(room.pass(p.x+dx,p.z,.32))p.x+=dx;
 if(room.pass(p.x,p.z+dz,.32))p.z+=dz;
 const distance=Math.hypot(p.x-vx,p.z-vz),landed=jump.tick(dt);p.y=1.68+jump.offset+(reduced?0:walk.tick(dt,distance,axes.fast,jump.offset,landed));
 stepDistance+=distance;if((stepDistance>(axes.fast?1.69:1.19)&&!jump.active)||landed){stepDistance=0;beep('step');}
}
function hud(){
 const room=layouts[active],v=cam.position,r=Object.values(room.rooms).find(q=>v.x>=q.x0&&v.x<=q.x1&&v.z>=q.z0&&v.z<=q.z1);
 $('room').textContent=(active==='hangar'?'ЭДЕМ / ':'ЗЕМЛЯ / ')+(r?.label||'СТАНЦИЯ 07').toUpperCase();
 $('objective').textContent=active==='hangar'?'Подойти к посадочной капсуле 07':landingStored?'Посадка подтверждена. Выйди в ночной город.':stage.save().logged?'Посадка не сохранена. Повтори запись на посту связи.':'Подтвердить прибытие на посту связи';
 $('log').hidden=active!=='landing';
 let nearest=2.15;target=null;
 for(const [id,p] of Object.entries(room.anchors)){
  const d=Math.hypot(p[0]-v.x,p[1]-v.z);if(d<nearest){nearest=d;target=id;}
 }
 $('use').hidden=!target;if(target)$('use').textContent=(low?'':'E · ')+(target==='capsule'?'ЗАНЯТЬ МЕСТО В КАПСУЛЕ':target==='checkIn'?'ПОДТВЕРДИТЬ ПОСАДКУ':room.anchors[target][2].toUpperCase());
 if(!map)return;
 const k=active==='hangar'?4.29:7.15,px=x=>115+x*k,pz=z=>21+(z+(active==='hangar'?36:23))*k;
 map.clearRect(0,0,230,270);map.fillStyle='#0c1722';map.fillRect(0,0,230,270);
 for(const p of Object.values(room.rooms)){
  map.fillStyle='#243b50';map.fillRect(px(p.x0),pz(p.z0),(p.x1-p.x0)*k,(p.z1-p.z0)*k);map.strokeStyle='#6297b2';map.strokeRect(px(p.x0),pz(p.z0),(p.x1-p.x0)*k,(p.z1-p.z0)*k);
 }
 for(const r of room.stuff){map.fillStyle='#547489';map.fillRect(px(r.x-r.w*.5),pz(r.z-r.d*.5),r.w*k,r.d*k);}
 const goal=active==='hangar'?room.anchors.capsule:stage.save().logged?room.anchors.city:room.anchors.checkIn;
 map.fillStyle='#fac690';map.beginPath();map.arc(px(goal[0]),pz(goal[1]),5.35,0,Math.PI*2);map.fill();
 map.save();map.translate(px(v.x),pz(v.z));map.rotate(-yaw);map.fillStyle='#a5eaff';map.beginPath();map.moveTo(0,-10);map.lineTo(6,7);map.lineTo(-6,7);map.closePath();map.fill();map.restore();
}
function marchAtlas(dt){
 if(!atlas||active!=='hangar')return false;
 const a=atlas.root,p=atlasStops[atlasStep];let speed=0;
 if(stage.save().atlas&&p){
  const x=p[0]-a.position.x,z=p[1]-a.position.z,dist=Math.hypot(x,z);
  if(dist<.08){atlasStep++;if(atlasStep>=atlasStops.length)a.visible=false;}
  else{
   const aim=Math.atan2(x,z),error=Math.atan2(Math.sin(aim-a.rotation.y),Math.cos(aim-a.rotation.y));a.rotation.y+=Math.max(-5.0*dt,Math.min(5.0*dt,error));
   speed=1.96;const walkStep=Math.min(dist,dt*speed)/dist;
   const xx=a.position.x+x*walkStep,zz=a.position.z+z*walkStep;
   if(layouts.hangar.pass(xx,zz,.33))a.position.set(xx,0,zz);else{atlasStep++;speed=0;}
  }
 }
 atlas.pose(dt,{speed,time:now,reduced,scan:reduced?0:Math.sin(now*.55)*.32});
 return stage.save().atlas&&atlasStep===atlasStops.length-1;
}
function step(stamp){
 if(!renderer)return;requestAnimationFrame(step);
 const elapsedWall=Math.max(.001,(stamp-(last||stamp))/1000);last=stamp;
 const dt=Math.min(.075,elapsedWall),cinematicDt=mode==='flight'?Math.min(.28,elapsedWall):dt;
 if(mode==='paused'||mode==='log'||mode==='transfer'){
  if(pauseDirty){pauseDirty=false;if(prevMode==='flight'||prevMode==='seated')renderer.render(flight.scene,flight.camera);else renderer.render(world.scene,cam);}return;
 }
 now+=cinematicDt;
 if(voiceUntil<=now&&(queue.length||!$('subtitle').hidden))voiceNext();
 if(mode==='seated'||mode==='flight'){
  const seated=mode==='seated';
  const position=seated?F.frame(.78,reduced):stage.tick(cinematicDt);if(mode==='transfer')return;
  flight.sync(position,cinematicDt);
  const elapsed=now-seatClock,k=Math.min(1,elapsed/.83);
  $('veil').style.opacity=reduced?'0':String(seated?.62*(1-k):position.shade);
  $('flightPhase').textContent=seated?(k<.99?'ГЕРМЕТИЗАЦИЯ КАПСУЛЫ':'КАПСУЛА ГОТОВА К СТАРТУ'):position.label;
  $('launch').disabled=seated&&elapsed<.78;
  const percent=seated?0:Math.round(100*position.elapsed/F.duration);
  $('progressBar').style.width=percent+'%';$('flightBar').setAttribute('aria-valuenow',String(percent));
  if(!seated)ambience(.065+position.atmosphere*.12+position.ground*.063,280+position.atmosphere*398);
  renderer.render(flight.scene,flight.camera);
 }else if(mode==='hangar'||mode==='landing'){
  const axes=input.read(dt);if(mode!=='hangar'&&mode!=='landing')return;
  walkStep(dt,axes);const heavy=marchAtlas(dt);world.tick(dt,cam.position,{hatch:active==='landing'||target==='capsule',heavy});
  if(now>=paintAt){paintAt=now+.10;hud();}
  if(groundFade>0){groundFade=Math.max(0,groundFade-dt*1.65);$('veil').style.opacity=String(groundFade);}
  renderer.render(world.scene,cam);
 }
}
})(window,document);
