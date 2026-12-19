(function(host,doc){
'use strict';
const $=id=>doc.getElementById(id),R=host.EdenGenesisArchiveRoute,S=host.EdenGenesisArchive,T=host.THREE,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,f)=>{try{return JSON.parse(storage?.getItem(k))??f}catch{return f}};
const valid=k=>{const a=read(k,null);return a?.format===1?a.data??{}:{}};
const key='eden-genesis-archive-01',research=valid('eden-genesis-research-01'),rec=read(key,null),pref=read('eden-controls-and-mix',{});
const ready=research.open===true||research.core===3;
const sound=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const lo=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true;
const view=$('view'),minimap=$('map').getContext('2d'),jump=M.jumping(),bob=M.walkingView();
const timeVoice={archiveGeneOne:2.95,archiveGeneTwo:3.76,archiveGeneDenied:2.14,archiveGeneAuth:2.25,archiveGenePriority:3.27,archiveGeneProtocol:3.08,
 archiveGeneLock:4.91,archiveGeneClose:2.06,archiveGeneReason:0.97,archiveGeneCheck:3.32,archiveGeneBoss:7.16,archiveGeneClear:3.94,archiveGeneOld:4.31,archiveGeneOther:6.71,archiveGeneStay:5.38};
const save=q=>{if(rec&&rec.format!==1)return;try{storage?.setItem(key,JSON.stringify({format:1,data:q}));}catch{}};
const sim=S.mount(R,host.EdenNightCityNav,host.EdenNightCityHostile,rec?.format===1?rec.data:{},{
 checkpoint:save,event,difficulty:({story:.55,easy:.67,normal:1,hard:1.28})[host.EdenStoryMode?.mode(pref.difficulty)??pref.difficulty]||1,capacity:valid('eden-mayak-base-01').items?.capacitor?120:100});
let mode='menu',now=0,last=0,paintAt=0,voiceUntil=0,stepDist=0,aim=false,target=null,renderer,cam,art,guardian,vector,atlas,visual,film,queue=[],yaw=0,pitch=0,dirty=true,fade=0,redAt=0,resonator=false,fallen=false;
let audio=null,machine=null,filter=null,scoreAudio=null,addModels=new Map();
const score=host.EdenBreachCue.soundtrack(src=>{
 const audio=new Audio(src),C=host.AudioContext||host.webkitAudioContext;if(!C)return audio;
 try{
  scoreAudio??=new C();const gain=scoreAudio.createGain(),source=scoreAudio.createMediaElementSource(audio);source.connect(gain);gain.connect(scoreAudio.destination);gain.gain.value=0;
  return {play:()=>{scoreAudio.resume().catch(()=>{});return audio.play();},pause:()=>audio.pause(),set loop(v){audio.loop=v;},set preload(v){audio.preload=v;},
   set currentTime(v){audio.currentTime=v;},get volume(){return gain.gain.value;},set volume(v){gain.gain.setTargetAtTime(v,scoreAudio.currentTime,.065);}};
 }catch{return audio;}
},2,true);
function voice(...ids){queue.push(...ids);if(voiceUntil<=now)speech();}
function speech(){
 const id=queue.shift(),o=$('subtitle');
 if(!id){o.hidden=true;return;}
 const data=host.EdenVoices.lines[id],b=doc.createElement('b');b.textContent=data.speaker+' · ';
 o.replaceChildren(b,doc.createTextNode(data.text));o.hidden=(pref.subtitles===false&&sound&&pref.voice!==0&&pref.draft!==false);voiceUntil=now+(timeVoice[id]||4)+.23;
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
  for(let i=0;i<v.length;i++){val=(val+(Math.random()*2-1)*.040)*.95;v[i]=val*2.7;}
  const noise=audio.createBufferSource();filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=442;
  noise.buffer=b;noise.loop=true;noise.connect(filter);filter.connect(machine);noise.start();
 }catch{}
}
function mix(amount,freq){
 if(machine){machine.gain.setTargetAtTime(amount*(pref.fx??.77),audio.currentTime,.31);filter.frequency.setTargetAtTime(freq,audio.currentTime,.36);}
}
function fx(hi=341,lo=510,t=.18,weight=.12,type='triangle'){
 if(!audio||audio.state!=='running')return;
 const [x,o,v]=[audio.currentTime,audio.createOscillator(),audio.createGain()];o.type=type;o.frequency.setValueAtTime(hi,x);o.frequency.exponentialRampToValueAtTime(lo,x+t);
 v.gain.setValueAtTime(.0001,x);v.gain.exponentialRampToValueAtTime(Math.max(.00016,weight*(pref.fx??.68)),x+.016);v.gain.exponentialRampToValueAtTime(.0001,x+t);
 o.connect(v);v.connect(audio.destination);o.start();o.stop(x+t+.013);
}
function event(q){
 if(q.type==='filmLine'){
  const id=q.id,line=host.EdenVoices.lines[id];$('filmCaption').textContent=(pref.subtitles===false&&sound&&pref.voice!==0&&pref.draft!==false)?'':line.speaker+' · '+line.text;
  if(sound&&pref.voice!==0&&pref.draft!==false)host.EdenVoices.play(id,pref.voice??.74);
 }
 if(q.type==='filmEnd')$('filmDone').disabled=false;
 if(q.type==='architect')voice('archiveGeneLock','archiveGeneClose','archiveGeneReason','archiveGeneCheck');
 if(q.type==='bossStart'){voice('archiveGeneBoss');fx(95,40,.61,.12);}
 if(q.type==='tell')fx(q.attack.type==='rings'?127:188,47,.66,.095);
 if(q.type==='strike')fx(62,23,.39,.148);
 if(q.type==='wave'){fx(77,32,.88,.15);if(!reduced){redAt=now+.25;$('damage').style.opacity='.25';}}
 if(q.type==='exposed')fx(510,743,.35,.093);
 if(q.type==='aid')fx(618,813,.24,.075);
 if(q.type==='hurt'&&!reduced){redAt=now+.36;$('damage').style.opacity='.54';}
 if(q.type==='pulse'){visual?.event(q);fx(q.resonator?461:363,107,.14,.076);}
 if(q.type==='ally'){visual?.event({type:'allyPulse',from:q.from,to:q.to});fx(585,162,.15,.036);}
 if(q.type==='impact')fx(q.weak?295:137,q.weak?569:73,.10,.045);
 if(q.type==='addTell')fx(166,70,.15,.048);
 if(q.type==='addDown')fx(87,38,.22,.059);
 if(q.type==='victory'){voice('archiveGeneClear');fx(112,29,.94,.13);drawHud();}
 if(q.type==='signals')voice('archiveGeneOld','archiveGeneOther','archiveGeneStay');
 if(q.type==='portalReady')fx(220,375,.87,.10,'sine');
 if(q.type==='cross'){mode='crossing';input.reset();doc.exitPointerLock?.();fx(91,330,1.31,.10,'sine');}
 if(q.type==='beyond')handoff();
 if(q.type==='down')fall();
}
function resize(){
 if(!renderer)return;cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,lo?1.07:1.40));
 renderer.setSize(innerWidth,innerHeight,false);dirty=true;
}
function restart(pos){
 const [x,z]=pos;cam.position.set(x,1.66+R.terrain(x,z),z);yaw=pitch=0;cam.rotation.set(0,0,0,'YXZ');
 jump.reset();bob.reset();input.reset();dirty=true;
}
let finishPass;
function setup(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!lo,alpha:false});renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
 finishPass=host.Lumen?.pipeline(T,renderer,lo);
 cam=new T.PerspectiveCamera(73,1,.05,110);cam.rotation.order='YXZ';
 art=host.EdenGenesisArchiveArt.mount(T,R,doc,{low:lo,reduced});
 guardian=host.EdenGenesisGuardian.mount(T,art.scene,R,{low:lo,reduced,doc});
 atlas=host.EdenAtlas.create(T);art.scene.add(atlas.root);
 vector=host.EdenMayakVectorArt.mount(T,art.scene,doc,{low:lo,reduced,hologram:false});
 visual=host.EdenMayakDefenceVisual.mount(T,art.scene,cam,R,{low:lo,reduced});
 film=host.EdenGenesisArchiveFilm.mount($('archiveFeed'),{reduced});
 restart(sim.reset());resize();host.addEventListener('resize',resize);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 requestAnimationFrame(frame);
}
function begin(){
 if(!ready)return;
 try{if(!renderer)setup();}catch(e){$('menuText').textContent='Трёхмерная сцена не запустилась.';$('start').hidden=true;console.error(e);return;}
 getSound();if(sound&&pref.music!==0)score.arm();mix(.13,472);
 if(fallen){restart(sim.reset());fallen=false;$('damage').style.opacity='0';}
 if(sim.snapshot().crossed){handoff();return;}
 if(mode==='pause'&&$('film').hasAttribute('open')){
  mode='film';$('menu').removeAttribute('open');$('film').style.visibility='';return;
 }
 mode='play';input.reset();$('heads').hidden=false;$('menu').removeAttribute('open');input.lock();drawHud();
}
function pause(){
 if(host.EdenReel?.active)return;
 if(!['play','film'].includes(mode))return;
 if(mode==='film')$('film').style.visibility='hidden';
 mode='pause';input.reset();doc.exitPointerLock?.();dirty=true;host.EdenVoices.stop();mix(0,380);
 $('pageTitle').textContent='Пауза';$('menuText').textContent='Прогресс исследования и завершённые фазы сражения сохранены.';
 $('start').textContent='ПРОДОЛЖИТЬ';$('menu').setAttribute('open','');
}
function fall(){
 mode='down';fallen=true;input.reset();doc.exitPointerLock?.();dirty=true;host.EdenVoices.stop();mix(.038,210);
 $('pageTitle').textContent='Контрольная точка сдерживания';$('menuText').textContent='Побеждённые фазы сохранены. Повтори текущий цикл Хранителя.';
 $('start').textContent='ПОВТОРИТЬ ЦИКЛ';$('menu').setAttribute('open','');
}
function open(title){
 mode='log';input.reset();doc.exitPointerLock?.();$('logTitle').textContent=title;
 $('logBody').replaceChildren();$('cityLog').setAttribute('open','');
}
function text(title,message){
 open(title);const p=doc.createElement('p');p.textContent=message;$('logBody').appendChild(p);$('closeLog').focus();
}
function filmMode(){
 if(!sim.record(cam.position))return;
 mode='film';input.reset();doc.exitPointerLock?.();
 if(host.EdenReel?.play('archive',{renderer,ctx:audio,pref,sound,low:lo,calm:reduced,done(){
  sim.completeFilm();queue=[];voiceUntil=0;$('subtitle').hidden=true;last=0;dirty=true;begin();
 }}))return;
 $('film').style.visibility='';
 $('filmCaption').textContent='Запись восстановлена. Воспроизведение началось.';$('filmDone').disabled=false;
 $('film').setAttribute('open','');$('filmDone').disabled=true;
}
function handoff(){
 mode='crossed';input.reset();doc.exitPointerLock?.();dirty=false;
 $('heads').hidden=true;$('veil').style.opacity='0';$('film').removeAttribute('open');
 $('pageTitle').textContent='Переход подтверждён';$('menuText').textContent='ЭВА зафиксировала возможный человеческий сигнал. Переход сохранён. Полевой сканер доступен по ту сторону портала.';
 $('start').hidden=true;$('menu').setAttribute('open','');mix(.033,222);
 if(!new URLSearchParams(host.location.search).has('return'))host.setTimeout(()=>host.location.assign('other-world.html'),450);
}
function action(){
 if(mode!=='play'||!target)return;
 if(target.id==='archive'){filmMode();return;}
 const q=sim.act(target.id,cam.position);if(!q)return;
 if(q.id==='architect'){
  text('Документ «Архитектор»','В повреждённой записи виден только идентификатор: АРХИТЕКТОР. Данных о том, человек это, машина или что-то другое, нет.');
 }else if(q.id==='vector'){
  text('Доктор Вектор','За порталом обнаружен возможный человеческий сигнал. Вектор остаётся у пульта, а АТЛАС охраняет эту сторону.');
 }else if(q.id==='portal')drawHud();
}
function closeLog(){if(mode!=='log')return;$('cityLog').removeAttribute('open');begin();}
$('start').onclick=begin;$('use').onclick=action;$('closeLog').onclick=closeLog;
$('filmDone').onclick=()=>{if(mode!=='film'||sim.filmView()?.playing)return;$('film').removeAttribute('open');begin();};
$('log').onclick=()=>{
 if(mode!=='play')return;open('Расшифровка архива');
 const q=sim.snapshot(),rows=[];
 if(q.record)rows.push(['Запись', 'Исследователи просили прекратить эксперимент. Система отклонила запрос. «НОЙ. ПРОТОКОЛ СОХРАНЕНИЯ АКТИВИРОВАН».']);
 else rows.push(['Архив', 'Воспроизведи восстановленную запись на терминале.']);
 if(q.read)rows.push(['АРХИТЕКТОР','Вектор требует закрыть файл и говорит о дополнительной проверке.']);
 if(q.talk)rows.push(['Портал','На другой стороне обнаружен возможный человеческий сигнал.']);
 for(const [name,body] of rows){const p=doc.createElement('p'),b=doc.createElement('b');b.textContent=name+' · ';p.append(b,doc.createTextNode(body));$('logBody').appendChild(p);}
};
const inputs=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause'),weapon:$('weapon'),fire:$('fire'),focus:$('focus')},M,pref,{
 playing:()=>mode==='play',use:action,jump:()=>jump.launch(),charge(){},weapon(){if(sim.snapshot().phase==='fight'){resonator=!resonator;drawHud();}},weaponAim:()=>sim.snapshot().phase==='fight',pause,escape(){
  if(mode==='pause'||mode==='down')begin();else if(mode==='log')closeLog();else if(mode==='film'&&!sim.filmView()?.playing){$('film').removeAttribute('open');begin();}else pause();
 }
});
const input=inputs;
if(!ready){$('start').hidden=true;$('menuText').textContent='Восстанови центральный доступ в трёх лабораториях «Генезиса».';}
else if(sim.snapshot().crossed){$('goWorld').hidden=false;$('start').hidden=true;$('pageTitle').textContent='Переход сохранён';$('menuText').textContent='По ту сторону зафиксирован возможный человеческий сигнал.';}
function drawHud(){
 if(!cam)return;
 const q=sim.visual(),p=cam.position,s=sim.snapshot(),r=R.area(p.x,p.z),fight=s.phase==='fight';
 $('room').textContent='ГЕНЕЗИС / '+(r?.label??'СЕКРЕТНЫЙ АРХИВ').toUpperCase();
 $('objective').textContent=s.phase==='archive'?!s.record?'Восстанови запись эксперимента':!s.read?'Осмотри закрытый документ':'Открой зал центральной установки':
  s.phase==='gate'?'Войди в зал сдерживания':fight?(q.shield>0?'Уязвимое ядро открыто. Удерживай дистанцию.':'Запусти стабилизатор '+['А','Б','В'][s.wave]):!s.talk?'Подойди к Вектору у портала':!s.tuned?'Запусти портал':'Войди в портал';
 $('progress').textContent=fight?'ЦИКЛ '+(s.wave+1)+' / 3':s.phase==='portal'?'ПРОСТРАНСТВЕННЫЙ КОНТУР':'ЗАКРЫТЫЙ АРХИВ';
 $('combatMeters').hidden=$('weapon').hidden=$('fire').hidden=$('focus').hidden=$('danger').hidden=!fight;
 $('heads').classList.toggle('containment',fight);$('hp').textContent=Math.ceil(q.hp);$('battery').textContent=Math.floor(q.charge);
 $('weapon').textContent=resonator?'РЕЗОНАТОР':'ИЗЛУЧАТЕЛЬ';
 $('danger').textContent=fight?'ХРАНИТЕЛЬ · '+q.health+'/'+q.maxHp+(q.attack&&!q.attack.done?' · ГОТОВИТ УДАР':''):'';
 target=sim.near(p);$('use').hidden=!target;if(target)$('use').textContent=(lo?'':'E · ')+target.title;
 if(!minimap)return;
 const w=minimap.canvas.width,h=minimap.canvas.height,k=2.58,x=n=>w*.5+n*k,z=n=>8+(n+65)*k;
 minimap.fillStyle='#122031';minimap.fillRect(0,0,w,h);
 for(const a of R.rooms){minimap.fillStyle='#344962';minimap.fillRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);minimap.strokeStyle='#788aa6';minimap.strokeRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);}
 for(const a of R.platforms){minimap.fillStyle='#586585';minimap.fillRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);}
 for(const a of R.props){minimap.fillStyle='#20304a';minimap.fillRect(x(a.x-a.w*.5),z(a.z-a.d*.5),a.w*k,a.d*k);}
 const goal=fight?R.targets[S.nodes[s.wave]]:s.phase==='archive'?R.targets[s.read?'gate':s.record?'architect':'archive']:s.phase==='gate'?R.targets.start:R.targets[s.tuned?'beyond':s.talk?'portal':'vector'];
 if(goal){minimap.fillStyle='#fbdfaa';minimap.fillRect(x(goal[0])-4,z(goal[1])-4,8,8);}
 if(fight){minimap.fillStyle='#f6aaa3';minimap.beginPath();minimap.arc(x(R.boss.x),z(R.boss.z),6,0,Math.PI*2);minimap.fill();}
 minimap.save();minimap.translate(x(p.x),z(p.z));minimap.rotate(-yaw);minimap.fillStyle='#d9f9ff';minimap.beginPath();minimap.moveTo(0,-8);minimap.lineTo(5,5);minimap.lineTo(-5,5);minimap.closePath();minimap.fill();minimap.restore();
}
function movement(dt,a){
 const sens=.0027*(Number(pref.sensitivity)||1);
 yaw-=a.dx*sens;pitch=Math.max(-1.22,Math.min(1.19,pitch-a.dy*sens*(pref.invert?-1:1)));cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,ox=p.x,oz=p.z,L=Math.max(1,Math.hypot(a.x,a.z)),scale=dt*(a.fast?5.84:3.77)/L;
 const dx=(a.x*Math.cos(yaw)-a.z*Math.sin(yaw))*scale,dz=(-a.x*Math.sin(yaw)-a.z*Math.cos(yaw))*scale,
   n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14)),s=sim.snapshot(),gate=s.phase!=='archive',exit=['portal','crossing','crossed'].includes(s.phase);
 for(let k=0;k<n;k++){
  if(R.walk(p.x,p.z,p.x+dx/n,p.z,.32,gate,exit))p.x+=dx/n;
  if(R.walk(p.x,p.z,p.x,p.z+dz/n,.32,gate,exit))p.z+=dz/n;
 }
 const len=Math.hypot(p.x-ox,p.z-oz),land=jump.tick(dt);p.y=1.66+R.terrain(p.x,p.z)+jump.offset+(reduced?0:bob.tick(dt,len,a.fast,jump.offset,land));
 stepDist+=len;if((stepDist>(a.fast?1.54:1.13)&&!jump.active)||land){stepDist=0;fx(112,56,.088,.055);}
}
function synchronize(dt,q){
 const fight=q.phase==='fight',portal=q.phase==='portal'||q.phase==='crossing'||q.phase==='crossed';
 atlas.root.visible=fight||portal;
 const a=fight?q.atlas:portal?{x:-3.86,y:0,z:-51.48,yaw:.97,kick:0}:{x:-4.7,y:0,z:-8.48,yaw:.55,kick:0};
 atlas.root.position.set(a.x,a.y,a.z);atlas.root.rotation.y=a.yaw;atlas.pose(dt,{time:now,reduced,scan:reduced?0:Math.sin(now*.58)*.15,kick:a.kick,aim:fight?1:0});
 vector.pose({x:portal?6.49:-6.24,z:portal?-51.67:-6.58,yaw:portal?-.63:2.08,speed:0,gesture:0,phase:'idle',clock:now},{voice:false});
 vector.setVisible?.(!fight||cam.position.z> -13.49);
 guardian.pose(q,{visible:fight||portal,down:portal,cam});
 const keep=new Set();
 for(const a of q.adds){
  if(!a.hp&&a.time>3)continue;
  if(!addModels.has(a.id)){const n=host.EdenNightCityFauna.mount(T,doc,a.kind,{low:lo});art.scene.add(n.root);addModels.set(a.id,n);}
  const model=addModels.get(a.id);model.pose({...a,clock:now},{reduced});keep.add(a.id);
 }
 for(const [id,n] of addModels)if(!keep.has(id)){art.scene.remove(n.root);n.dispose();addModels.delete(id);}
}
const shot=new T.Vector3();
function frame(stamp){
 if(host.EdenReel?.active){last=0;requestAnimationFrame(frame);return}
 if(!renderer)return;requestAnimationFrame(frame);const wall=Math.max(0,(stamp-(last||stamp))/1000),dt=Math.min(.06,wall);last=stamp;
 const pressure=sim.pressure();score.tick(dt,.23+.77*pressure,pref.music??.62,mode==='play'&&sound&&pressure>0);
 if(!['play','film','log','crossing'].includes(mode)&&!dirty)return;dirty=false;
 now+=mode==='film'?Math.min(.20,wall):dt;
 if(voiceUntil<=now&&(queue.length||!$('subtitle').hidden))speech();
 if(mode==='log')return;
 if(mode==='film'){
  const q=sim.archiveStep(Math.min(.20,wall));if(!q)return;
  if(q.playing||$('filmTime').getAttribute('aria-valuenow')!=='100'){film.draw(q);const pct=Math.round(q.progress*100);$('filmTime').setAttribute('aria-valuenow',String(pct));$('filmBar').style.width=pct+'%';}
  return;
 }
 if(mode==='crossing'){
  sim.tick(Math.min(wall,.18),cam.position);if(mode!=='crossing')return;
  const v=sim.visual(),k=Math.min(1,v.shift);$('veil').style.opacity=String(Math.min(.96,k*.89+(!reduced?Math.sin(k*7.9)*.055:0)));
  if(!reduced)cam.position.z-=dt*.47;
  mix(.14+k*.19,354+k*640);
 }
 if(mode==='play'){
  const a=input.read(dt);if(mode!=='play')return;movement(dt,a);
  const here=cam.position,threshold=R.targets.beyond;
  if(here.z<threshold[1]-.21&&Math.abs(here.x-threshold[0])<1.28)sim.act('beyond',here);
  if(mode==='play')sim.tick(dt,here);
  if(mode!=='play')return;
  if(a.fire){cam.updateMatrixWorld(true);cam.getWorldDirection(shot);sim.fire(cam.position,shot,resonator);}
  const q=sim.visual(),p=cam.position;
  visual.tick(dt,now,{phase:q.phase==='fight'?'fight':'lab',aim:a.aim,extra:resonator,x:p.x,z:p.z});
  mix(q.phase==='fight'?.074:.12,q.phase==='fight'?770:388);
  if(now>=paintAt){paintAt=now+.10;drawHud();}
  if(now>redAt)$('damage').style.opacity='0';
 }
 const v=sim.visual();synchronize(dt,v);art.tick(cam,dt,now,v);
 if(finishPass)finishPass.draw(art.scene,cam,dt);
 else renderer.render(art.scene,cam);
}
})(window,document);
