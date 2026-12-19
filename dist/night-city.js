(function(host,doc){
'use strict';
const $=id=>doc.getElementById(id),R=host.EdenNightCityRoute,T=host.THREE,M=host.EdenMotion;
const combatKey='eden-nightcity-encounter-01',key='eden-nightcity-01',view=$('view'),map=$('map').getContext('2d');
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,v)=>{try{return JSON.parse(storage?.getItem(k))??v}catch{return v}};
const landing=read('eden-descent-01',null);
const viaMayak=host.EdenCampaignRoute?.open(storage).unlocked('earth')===true;
const ready=viaMayak||landing?.format===1&&landing.data?.phase==='logged';
const record=read(key,null),combatRecord=read(combatKey,null),pref=read('eden-controls-and-mix',{});
const low=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true;
const sound=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const interior=(x,z)=>Object.values(R.interiors).some(p=>x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1);
const save=q=>{if(record&&record.format!==1)return;try{storage?.setItem(key,JSON.stringify({format:1,data:q}));}catch{}};
const route=R.create(record?.format===1?record.data:{},{checkpoint:save});
const jump=M.jumping(),walk=M.walkingView(),E=host.EdenNightCityEncounter;
let scoreAudio=null;
const score=host.EdenBreachCue.soundtrack(src=>{
 const audio=new Audio(src),S=host.AudioContext||host.webkitAudioContext;
 if(!S)return audio;
 try{
  scoreAudio??=new S();const gain=scoreAudio.createGain(),source=scoreAudio.createMediaElementSource(audio);
  source.connect(gain);gain.connect(scoreAudio.destination);gain.gain.value=0;
  return {play:()=>{scoreAudio.resume().catch(()=>{});return audio.play();},pause:()=>audio.pause(),
   set loop(v){audio.loop=v;},set preload(v){audio.preload=v;},set currentTime(v){audio.currentTime=v;},
   get volume(){return gain.gain.value;},set volume(v){gain.gain.setTargetAtTime(v,scoreAudio.currentTime,.065);}
  };
 }catch{return audio;}
},1,true);
const confirmed={
 archive:['Городская служба безопасности','01.10.2089, 03:14. Синхронно пропали подтверждения от больничных сообщений и городской сети. В 03:17 журнал перестал фиксировать присутствие операторов. Камеры и транспорт продолжили передавать данные.'],
 mineral:['С-04 · Минеральный образец','Твёрдость, цвет и цвет черты — разные признаки минерала. Например, гематит может выглядеть тёмным, а его черта обычно красновато-бурая. Бирюзовый образец С-04 вымышлен и не относится к настоящим минералам.'],
 shell:['Б-05 · Панцирь Титана','Защитные покровы ограничивают повреждение и могут служить опорой для тела. Панцирь Титана и его необычная стойкость вымышлены.']
};
const writeCombat=q=>{if(combatRecord&&combatRecord.format!==1)return;try{storage?.setItem(combatKey,JSON.stringify({format:1,data:q}));}catch{}};

let cityPet=null,echoJump=false;
let mode='menu',cam,renderer,art,weather,last=0,now=0,yaw=0,pitch=0,paintAt=0,target=null,stepDist=0,inside=false,resizeFrame=false,combat,noticeAt=0,redAt=0;
let practiceShown=false;
const viewDirection=()=>({x:-Math.sin(yaw),z:-Math.cos(yaw)});
let audio=null,roomGain,rainFilter,rainGain,sirenAt=23,paAt=10,paStep=0;
function wakeAudio(){
 if(!sound||pref.fx===0)return;
 const C=host.AudioContext||host.webkitAudioContext;if(!C)return;
 try{
  audio??=new C();audio.resume?.().catch(()=>{});
  if(roomGain)return;
  roomGain=audio.createGain();roomGain.gain.value=0;roomGain.connect(audio.destination);
  rainGain=audio.createGain();rainGain.gain.value=.18;rainGain.connect(roomGain);
  rainFilter=audio.createBiquadFilter();rainFilter.type='lowpass';rainFilter.frequency.value=2400;rainFilter.connect(rainGain);
  const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),v=buffer.getChannelData(0);
  let wind=0;
  for(let i=0;i<v.length;i++){const r=Math.random()*2-1;wind=(wind+r*.024)*.957;v[i]=r*.33+wind*3.1+(i%17===0?wind*.5:0);}
  const noise=audio.createBufferSource();noise.buffer=buffer;noise.loop=true;noise.connect(rainFilter);noise.start();
 }catch{}
}
function mix(level){
 if(!roomGain)return;const t=audio.currentTime;
 roomGain.gain.setTargetAtTime(level*(Number.isFinite(pref.fx)?pref.fx:.78),t,.24);
  const p=cam?.position,tunnel=p&&R.transitionAt(p.x,p.z);
 const sheltered=tunnel?.progress??0,muffle=inside?1-sheltered*.49:sheltered*.51;
 rainFilter.frequency.setTargetAtTime(2280-1860*muffle,t,.27);
 rainGain.gain.setTargetAtTime(.29-.224*muffle,t,.29);
}
function tone(high,low,seconds,volume,kind='sine',offset=0){
 if(!roomGain||audio.state!=='running')return;
 const t=audio.currentTime+offset,g=audio.createGain(),o=audio.createOscillator();o.type=kind;
 o.frequency.setValueAtTime(high,t);o.frequency.exponentialRampToValueAtTime(low,t+seconds*.74);o.frequency.exponentialRampToValueAtTime(high*.78,t+seconds);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+Math.min(seconds*.25,.24));g.gain.exponentialRampToValueAtTime(.0001,t+seconds);
 o.connect(g);g.connect(roomGain);o.start(t);o.stop(t+seconds);
}
function emit(label){
 const el=$('subtitle');el.textContent=label;el.hidden=false;noticeAt=now+4.8;
}
function combatSound(id,d=0){
 if(!roomGain||audio.state!=='running')return;
 const fade=1/(1+d*.14);
 const spec={
  hiss:[181,72,.61,.087,'sawtooth'],roar:[91,30,.97,.15,'triangle'],claw:[180,61,.19,.082,'triangle'],
  stomp:[66,24,.29,.135,'triangle'],stepClaw:[201,85,.073,.028,'triangle'],stepTitan:[55,31,.157,.056,'triangle'],
  impact:[189,92,.066,.032,'square'],collapse:[62,24,.62,.126,'triangle'],fire:[427,123,.155,.037,'triangle'],
  pulse:[307,63,.26,.049,'sine'],pickup:[647,865,.24,.085,'sine']
 }[id];
 if(!spec)return;
 const [hi,lo,t,g,k]=spec;tone(hi,lo,t,g*fade,k);
 if(id==='hiss'||id==='roar'||id==='collapse'){
  tone(hi*.79,lo*.87,t*.83,g*.41*fade,'sine',.04);
  const a=audio.createBuffer(1,Math.floor(audio.sampleRate*t),audio.sampleRate),v=a.getChannelData(0);
  let drift=0;for(let i=0;i<v.length;i++){drift=(drift+(Math.random()*2-1)*.063)*.95;v[i]=drift;}
  const f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=id==='hiss'?1660:345;
  const source=audio.createBufferSource(),gain=audio.createGain(),now=audio.currentTime;
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(g*.72*fade,now+t*.19);gain.gain.exponentialRampToValueAtTime(.0001,now+t);
  source.buffer=a;source.connect(f);f.connect(gain);gain.connect(roomGain);source.start();source.stop(now+t);
 }
}
function onHurt(amount){
 if(!reduced){redAt=now+.34;$('damage').style.opacity=amount===0?'.78':'.45';}
 combatSound('stomp',0);
}
function fall(){
 mode='down';cityPet?.interrupt();echoJump=false;input.reset();doc.exitPointerLock?.();mix(.37);
 $('pageTitle').textContent='Костюм восстановит питание';$('menuText').textContent='Используй последнюю боевую контрольную точку. Найденные предметы сохранятся.';
 $('start').textContent='С КОНТРОЛЬНОЙ ТОЧКИ';$('menu').setAttribute('open','');
}
function resize(){
 if(!renderer)return;cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?1.08:1.42));renderer.setSize(innerWidth,innerHeight,false);resizeFrame=true;
}
let finishPass;
function setup(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!low,alpha:false,powerPreference:'high-performance'});
 renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
 finishPass=host.Lumen?.pipeline(T,renderer,low);
 const phase=E.clean(combatRecord?.data).phase;
 const prior=route.snapshot().checkpoint,moved=phase!=='quiet'&&phase!=='clear',fallback=host.EdenNightCityCombat.checkpoints[phase]||R.spawn;
 const [x,z]=moved||!R.canEnter(...prior,.32,phase==='clear',phase==='clear',route.snapshot().depotOpen)?fallback:prior;
 cam=new T.PerspectiveCamera(73,1,.045,126);cam.rotation.order='YXZ';
 cam.position.set(x,host.EdenMotion?.scale?.eyeHeight('city',R.terrain(x,z))??(1.67+R.terrain(x,z)),z);
 art=host.EdenNightCityArt.mount(T,R,doc,{low,reduced});
 weather=host.EdenNightCityWeather.mount(T,art.scene,R,doc,{low,reduced});
 combat=host.EdenNightCityCombat.mount(T,R,art.scene,cam,doc,{initial:combatRecord?.format===1?combatRecord.data:{},depotOpen:()=>route.snapshot().depotOpen,transitOpen:()=>route.snapshot().transit==='open',checkpoint:writeCombat,notify:emit,sound:combatSound,hurt:onHurt,dead:fall,low,reduced,options:pref});
 if(host.EdenPetTravel&&host.EdenNightCityCompanion){
  const caption=host.EdenPetTravel.caption(doc,$('heads')),adapter=host.EdenNightCityCompanion.adapter(R,combat.access,cam);
  cityPet=host.EdenPetTravel.mount(T,{scene:art.scene,camera:cam,storage,...adapter,
   bodies:()=>{const foe=combat.hud().foe;return foe?[{x:foe.x,z:foe.z,r:foe.kind==='titan'?.96:.68}]:[];},
   sound:()=>sound,context:()=>audio??null,caption});
 }
 inside=interior(x,z);save(route.snapshot());resize();host.addEventListener('resize',resize);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 host.addEventListener('pagehide',e=>{cityPet?.interrupt();if(!e.persisted)cityPet?.dispose();});
 requestAnimationFrame(frame);
}
function begin(){
 if(!ready)return;
 try{if(!art)setup();}catch(e){$('start').hidden=true;$('menuText').textContent='Трёхмерная сцена не запустилась на этом устройстве.';console.error(e);return;}
 wakeAudio();cityPet?.prime();mix(1);if(sound&&pref.music!==0)score.arm();
 if(mode==='down'){
  const [x,z]=combat.restore();cam.position.set(x,host.EdenMotion?.scale?.eyeHeight('city',R.terrain(x,z))??(1.67+R.terrain(x,z)),z);
  yaw=pitch=0;jump.reset();walk.reset();$('damage').style.opacity='0';inside=interior(x,z);
 }
 mode='play';input.reset();$('heads').hidden=false;$('menu').removeAttribute('open');input.lock();hud();
}
function pause(){
 if(mode!=='play')return;
 mode='paused';cityPet?.interrupt();echoJump=false;input.reset();doc.exitPointerLock?.();mix(0);$('pageTitle').textContent='Пауза';
 $('menuText').textContent='Найденные записи и последняя точка осмотра сохранены.';
 $('start').textContent='ПРОДОЛЖИТЬ';$('menu').setAttribute('open','');
}
function note(title,rows,choices=[]){
 mode='log';cityPet?.interrupt();echoJump=false;input.reset();doc.exitPointerLock?.();mix(.42);
 $('logTitle').textContent=title;const pane=$('logBody');pane.replaceChildren();
 for(const [name,value] of rows){
  const a=doc.createElement('article'),p=doc.createElement('p');
  if(name){const b=doc.createElement('b');b.textContent=name+' · ';p.appendChild(b);}
  p.appendChild(doc.createTextNode(value));a.appendChild(p);pane.appendChild(a);
 }
 let firstChoice=null;
 for(const [caption,choose] of choices){
  const button=doc.createElement('button');button.type='button';button.textContent=caption;
  button.onclick=()=>choose();pane.appendChild(button);firstChoice??=button;
 }
 $('cityLog').setAttribute('open','');(firstChoice??$('closeLog')).focus();
}
function closeLog(){if(mode!=='log')return;$('cityLog').removeAttribute('open');begin();}
const assayPages={
 'assay:measure':['Цвет черты С-04','Образец бирюзовый, а на контрольной пластинке появилась охристая полоска. Цвет черты — цвет порошка, а не поверхности. С-04 и его показатели вымышлены.'],
 'assay:record':['Измерение записано','Цвет поверхности: бирюзовый. Цвет черты: охристый. Открыто оптическое хранилище. Образец остался у тебя.'],
 'assay:memo':['Лист из оптического хранилища',R.assayMemo]
};
function action(){
 if(mode!=='play'||!target)return;
 const p=cam.position;
 if(typeof target==='object'){
  if(target.id==='square'){host.location.assign('night-square.html');return;}
  if(target.id==='depot-release'){
   if(route.unlockDepot(p.x,p.z)){combatSound('pickup');emit('ДЕПО · Восточный проход открыт.');}
   return;
  }
  if(target.id==='hidden-cache'){
   const v=viewDirection(),found=route.hiddenCache(p.x,p.z,v.x,v.z);
   if(found==='open'){emit('ВЕНТИЛЯЦИЯ · Решётка откинулась. Внутри лежит кассета.');tone(350,255,.16,.09);}
   if(found==='take')note(R.hiddenCache.name,[['КАССЕТА',R.hiddenCache.text]]);
   return;
  }
  if(target.id==='transit-diagram'){
   const clue=route.readTransit(p.x,p.z);if(clue)note('Схема питания станции',[['СХЕМА',clue]]);
   return;
  }
  if(target.id==='transit-panel'){
   const can=route.snapshot().transit==='checked';
   if(!can){note('Резерв станции',[['ПУЛЬТ','Сначала посмотри схему рядом с диспетчерской.']]);return;}
   const select=line=>{
    if(route.switchTransit(line,p.x,p.z)){
     note('Северная стрелка',[['ПИТАНИЕ',R.transitCircuit.unlocked]]);return;
    }
    note('Основная линия',[['ПИТАНИЕ','Зал уже запитан. Прочитай схему и выбери линию, к которой подключён резерв.']]);
   };
   note('Куда подать резерв?',[['СХЕМА',R.transitCircuit.clue]],[['НА СЕВЕРНУЮ СТРЕЛКУ',()=>select('north')],['НА УКАЗАТЕЛИ ЗАЛА',()=>select('hall')]]);
   return;
  }
  if(target.id==='branch-find'){
   const n=route.collectBranch(target.branch,p.x,p.z);
   if(n){tone(543,810,.22,.11,'triangle');note(n.name,[['НАЙДЕНО',n.clue]]);}
   return;
  }
  const result=combat.use(target,p);
  if(result&&target.id==='recovery'){
   note('Комната восстановления',[['ЭВА','Запасное питание станции в норме. Короткая пауза. Дальше — северная галерея.'],['ЖУРНАЛ','В 03:16 здесь ждали экипаж; табло всё ещё держит последний статус.']]);
   return;
  }
  const page=confirmed[target.id]??assayPages[target.id];
  if(result&&page)note(page[0],[page]);
  return;
 }
 const n=route.visit(target,p.x,p.z);if(!n)return;
 tone(543,810,.22,.11,'triangle');note(n.name,[['ЭВА',n.clue]]);
}
$('start').onclick=begin;$('use').onclick=action;$('closeLog').onclick=closeLog;
$('log').onclick=()=>{
 if(mode!=='play')return;const ids=route.snapshot().items;
 const found=(route.snapshot().branchFinds??[]).map(id=>[R.branchFinds[id].name,R.branchFinds[id].clue]);
 const study=combat.hud().assay;
 const saved=[...combat.hud().items.filter(id=>confirmed[id]).map(id=>confirmed[id]),...found];
 if(combat.hud().items.includes('mineral')&&!study)saved.push(['Стенд С-04','Возле витрин измерь цвет черты, затем запиши результат на том же стенде.']);
 if(study)saved.push(assayPages['assay:measure']);
 if(study==='logged'||study==='memo')saved.push(assayPages['assay:record']);
 if(route.snapshot().cacheTaken)saved.push([R.hiddenCache.name,R.hiddenCache.text]);
 if(study==='memo')saved.push(assayPages['assay:memo']);

 if(ids.length||saved.length)note('Записи района',[...ids.map(id=>[R.landmarks[id].name,R.landmarks[id].clue]),...saved]);
 else note('Записи района',[['','Пока нет записей. Осмотри табло у остановки, магазин или транспортный зал.']]);
};
if(viaMayak){$('arrivalBack').href='mayak-base.html';$('arrivalBack').textContent='НА «МАЯК»';}
if(!ready){$('start').hidden=true;$('menuText').textContent='Сначала открой переход через терминал «Маяка» или подтверди прибытие на посадочной станции 07.';}
else if(record?.data?.items?.length)$('start').textContent='ПРОДОЛЖИТЬ ОСМОТР';
const input=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause'),weapon:$('weapon'),fire:$('fire'),focus:$('focus')},M,pref,{
 playing:()=>mode==='play',use:action,jump:()=>{if(jump.launch())echoJump=true;},charge(){},weapon:()=>combat?.toggle(),weaponAim:()=>combat&&combat.hud().phase!=='quiet',pause,escape(){
  if(mode==='paused')begin();else if(mode==='log')closeLog();else pause();
 }
});
function walkStep(dt,ax){
 const sens=.0027*(Number(pref.sensitivity)||1);
 yaw-=ax.dx*sens;pitch=Math.max(-1.22,Math.min(1.19,pitch-ax.dy*sens*(pref.invert?-1:1)));cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,x=p.x,z=p.z,scale=dt*(ax.fast?R.speed.run:R.speed.walk);
 const {x:dx,z:dz}=M.cameraMove(ax.x,ax.z,yaw,scale);
 // Bound discrete collision steps even if a device drops a frame.
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14)),landed=jump.tick(dt);
 for(let k=0;k<n;k++){
  if(combat.walk(p.x,p.z,p.x+dx/n,p.z,.32,jump.offset))p.x+=dx/n;
  if(combat.walk(p.x,p.z,p.x,p.z+dz/n,.32,jump.offset))p.z+=dz/n;
 }
 const ds=Math.hypot(p.x-x,p.z-z);inside=interior(p.x,p.z);
 p.y=1.67+R.terrain(p.x,p.z)+jump.offset+(reduced?0:walk.tick(dt,ds,ax.fast,jump.offset,landed));
 stepDist+=ds;if((stepDist>(ax.fast?1.63:1.27)&&!jump.active)||landed){
  stepDist=0;tone(inside?104:142,inside?48:53,inside?.103:.083,inside?.049:.044,'triangle');
 }
 const q=R.practiceBeam;
 if(!practiceShown&&!jump.active&&combat.hud().phase==='quiet'&&Math.abs(p.x-q.x)<q.w*.5&&Math.abs(p.z-q.z)<2.05){
  practiceShown=true;emit(low?'УЧЕБНЫЙ БАРЬЕР · Толкни джойстик вперёд и нажми «Прыжок». Можно обойти.':'УЧЕБНЫЙ БАРЬЕР · Иди на полоску и нажми пробел. Можно обойти.');
 }
}
function hud(){
 const p=cam.position,ids=route.snapshot().items,b=combat.hud(),arm=b.phase!=='quiet';
 $('room').textContent=('Земля / '+R.streetAt(p.x,p.z)).toUpperCase();
 const cue=E.missionCue(b,R,p.x,p.z);$('objective').textContent=cue.title;
 const resting=R.inRecovery(p.x,p.z)&&['resupply','gallery'].includes(b.phase);
 $('progress').textContent=resting?'Восстановление · режим без стрельбы':'Наблюдения: '+ids.length+' / 5';
 $('combatMeters').hidden=!arm;$('fire').hidden=$('focus').hidden=!arm||resting;
 $('hp').textContent=b.hp;$('battery').textContent=b.battery;$('weapon').hidden=!b.items.includes('container');$('weapon').textContent=b.weapon;
 $('heads').classList.toggle('combat',arm);
 const foe=b.foe;$('danger').hidden=!foe;
 if(foe){
  const alert=foe.mode==='tell'?'  /  ГОТОВИТ АТАКУ':'';
  $('danger').textContent=(foe.kind==='hunter'?'ОХОТНИК':'ТИТАН')+' · '+Math.ceil(foe.hp)+' / '+foe.maxHp+alert;
 }
 let best=2.28;target=null;
 for(const [id,q] of Object.entries(R.landmarks)){
  const d=Math.hypot(p.x-q.x,p.z-q.z);
  if(d<best&&Math.abs(R.terrain(p.x,p.z)-R.terrain(q.x,q.z))<.56){target=id;best=d;}
 }
 const action=combat.near(p);if(action&&(!target||action.d<=best)){target=action;best=action.d;}
 const depot=R.depotShortcut;
 if(!route.snapshot().depotOpen&&R.nearDepotRelease(p.x,p.z)){
  const d=Math.hypot(p.x-depot.releaseX,p.z-depot.releaseZ);
  if(d<best){best=d;target={id:'depot-release',title:'ОТКРЫТЬ ВОСТОЧНЫЙ ПРОХОД'};}
 }
 const cityNotes=route.snapshot();
 for(const [id,n] of Object.entries(R.branchFinds)){
  const d=Math.hypot(p.x-n.x,p.z-n.z);
  if(d<best&&R.nearBranch(id,p.x,p.z,cityNotes)){best=d;target={id:'branch-find',branch:id,title:n.name};}
 }
 for(const [kind,id,title] of [['diagram','transit-diagram','ПРОЧИТАТЬ СХЕМУ СТАНЦИИ'],['panel','transit-panel','ПУЛЬТ РЕЗЕРВНОГО ПИТАНИЯ']]){
  const a=R.transitCircuit[kind],d=Math.hypot(p.x-a.x,p.z-a.z);
  if(d<best&&R.nearTransit(kind,p.x,p.z)&&(kind!=='panel'||cityNotes.transit!=='open')){best=d;target={id,title};}
 }
 const v=viewDirection(),secret=R.hiddenCache,sd=Math.hypot(p.x-secret.x,p.z-secret.z);
 if(!cityNotes.cacheTaken&&sd<best&&R.cacheAt(p.x,p.z,v.x,v.z)){
  best=sd;target={id:'hidden-cache',title:cityNotes.cacheOpen?'ЗАБРАТЬ КАССЕТУ':'ОСМОТРЕТЬ РЕШЁТКУ С НАСЕЧКАМИ'};
 }
 const crossDist=Math.hypot(p.x-R.squareExit[0],p.z-R.squareExit[1]);
 if(b.phase==='clear'&&crossDist<Math.min(best,2.1))target={id:'square',title:'ВЫЙТИ НА ЦЕНТРАЛЬНУЮ ПЛОЩАДЬ'};
 const lockHint=target?null:R.lockedAccess(p.x,p.z,{...combat.access(),cleared:b.phase==='clear'});
 $('lockHint').hidden=!lockHint;
 if(lockHint){$('lockHint').textContent=lockHint.title+' · '+lockHint.hint;$('lockHint').style.borderColor=lockHint.color;}
 $('use').hidden=!target;if(target)$('use').textContent=(low?'':'E · ')+(typeof target==='object'?target.title:R.landmarks[target].name);
 if(!map)return;const w=map.canvas.width,h=map.canvas.height,k=1.76,px=x=>w*.5+x*k,pz=z=>14+(z+108)*k;
 map.fillStyle='#0a1726';map.fillRect(0,0,w,h);
 for(const q of R.roads){
  const a=q.axis==='z';map.fillStyle='#274056';map.fillRect(px(a?q.at-q.width*.5:q.from),pz(a?q.from:q.at-q.width*.5),(a?q.width:q.until-q.from)*k,(a?q.until-q.from:q.width)*k);
 }
 for(const q of R.buildings){map.fillStyle='#152a3a';map.fillRect(px(q.x-q.w*.5),pz(q.z-q.d*.5),q.w*k,q.d*k);}
 for(const q of Object.values(R.interiors)){map.fillStyle='#345568';map.fillRect(px(q.x0),pz(q.z0),(q.x1-q.x0)*k,(q.z1-q.z0)*k);}
 const t=R.terrace;map.strokeStyle='#52a7a5';map.strokeRect(px(t.x0),pz(t.end),(t.x1-t.x0)*k,(t.start-t.end)*k);
 map.fillStyle=route.snapshot().depotOpen?'#8edbd7':'#ce9b74';map.fillRect(px(depot.x)-1.5,pz(depot.z-depot.d*.5),3,depot.d*k);
 const pole=R.polarBeacon;map.beginPath();map.strokeStyle='#7ededa';map.moveTo(px(pole.x)-3,pz(pole.z)-2);map.lineTo(px(pole.x),pz(pole.z)+1);map.lineTo(px(pole.x)+3,pz(pole.z)-2);map.stroke();
 const wing=R.galleryBalcony;map.strokeStyle='#7ededa';map.strokeRect(px(wing.x0),pz(wing.z0),(wing.x1-wing.x0)*k,(wing.z1-wing.z0)*k);
 const ar=R.terraceAccess;map.strokeStyle='#7ededa';map.strokeRect(px(ar.x0),pz(ar.z0),(ar.x1-ar.x0)*k,(ar.z1-ar.z0)*k);
 for(const [id,q] of Object.entries(R.landmarks)){
  map.fillStyle=ids.includes(id)?'#75c2bb':'#ffc580';map.beginPath();map.arc(px(q.x),pz(q.z),4.3,0,Math.PI*2);map.fill();
 }
 const objective=cue.point;
 if(objective){map.fillStyle='#ffe5af';map.fillRect(px(objective[0])-3.5,pz(objective[1])-3.5,7,7);}
 if(foe){map.fillStyle='#ffa888';map.fillRect(px(foe.x)-3,pz(foe.z)-3,6,6);}
 map.save();map.translate(px(p.x),pz(p.z));map.rotate(-yaw);map.fillStyle='#d5faff';map.beginPath();map.moveTo(0,-8);map.lineTo(5,5);map.lineTo(-5,5);map.closePath();map.fill();map.restore();
}
function citySound(){
 mix(1);const p=cam.position;
 if(now>sirenAt&&!inside){sirenAt=now+35+Math.random()*15;tone(413,558,2.1,.017);tone(398,547,2.5,.012,'sine',.64);}
 if(now>paAt){
  paAt=now+6;const distance=Math.min(Math.hypot(p.x-6.1,p.z+23.64),Math.hypot(p.x-22.27,p.z+53.45));
  if(distance<11&&paStep+14<now){paStep=now;const v=.057/(1+distance*.21);tone(530,605,.31,v);tone(690,788,.44,v,'sine',.24);tone(795,683,.37,v*.7,'sine',.61);}
 }
}
function frame(stamp){
 if(!art)return;requestAnimationFrame(frame);const dt=Math.min(.06,Math.max(0,(stamp-(last||stamp))/1000));last=stamp;
 const pressure=combat.pressure();score.tick(dt,.23+.77*pressure,pref.music??.62,sound&&mode==='play'&&pressure>0);
 if(mode!=='play'&&!resizeFrame)return;resizeFrame=false;
 if(mode==='play'){
  now+=dt;const ax=input.read(dt);if(mode!=='play')return;walkStep(dt,ax);combat.draw(dt,ax,now,{inside,active:true});
  if(now>noticeAt)$('subtitle').hidden=true;if(now>redAt)$('damage').style.opacity='0';
  if(mode==='down')return;
  if(now>=paintAt){paintAt=now+.10;hud();citySound();}
  weather.tick(dt,cam.position,now,inside);
  cityPet?.tick(dt,{still:reduced,eva:!$('subtitle').hidden,quiet:pressure<=0,input:Math.hypot(ax.x,ax.z)>.1,playerJump:echoJump});
  echoJump=false;
 }
 const cityFlags=route.snapshot();art.tick(cam,now,dt,{...combat.access(),cacheOpen:cityFlags.cacheOpen,cacheTaken:cityFlags.cacheTaken});
 if(finishPass)finishPass.draw(art.scene,cam,dt);
 else renderer.render(art.scene,cam);
}
})(window,document);
