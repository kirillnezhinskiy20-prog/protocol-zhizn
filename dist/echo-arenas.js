(function(host,doc){
'use strict';
const $=n=>doc.getElementById(n),R=host.EdenEchoRoute,S=host.EdenEchoState,T=host.THREE,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,f)=>{try{return JSON.parse(storage?.getItem(k))??f}catch{return f}};
const pref=read('eden-controls-and-mix',{}),prior=read('eden-orion-expedition-01',null),key='eden-echo-arenas-01',rec=read(key,null);
const ready=prior?.format===1&&(prior.data?.ready===true||prior.data?.phase==='outbound');
const sound=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const lo=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true,
 flash=reduced||pref.flashes===false||pref.flash===false;
const view=$('view'),minimap=$('map').getContext('2d'),jump=M.jumping(),bob=M.walkingView();
const save=q=>{if(rec&&rec.format!==1)return;try{storage?.setItem(key,JSON.stringify({format:1,data:q}));}catch{}};
const sim=S.mount(R,rec?.format===1?rec.data:{},{emit,checkpoint:save,difficulty:host.EdenStoryMode?.mode(pref.difficulty)??pref.difficulty});
let mode='menu',cam,renderer,art,dirty=true,last=0,now=0,yaw=0,pitch=0,paintAt=0,target=null,walked=0,lastReport=0;
let ctx,wind,filt,ambience,scoreAudio,weapon='pulse',tool,coil,actionFlash=0,kick=0,tracePool=[],cursor=0,arrow=new T.Vector3(),a0=new T.Vector3(),b0=new T.Vector3(),up=new T.Vector3(0,1,0),foeModels=new Map(),allyModels=new Map(),queue=[];
const duration={echoArenaStart:4.96,echoArenaBridge:3.71,echoArenaMedusa:3.87,echoArenaEscort:4.52,echoArenaBowl:4.34,echoArenaRift:3.89,echoArenaRiftClear:4.41,echoArenaHuman:6.01,echoArenaEcho:4.18};
const score=host.EdenBreachCue.soundtrack(src=>{
 const audio=new Audio(src),C=host.AudioContext||host.webkitAudioContext;if(!C)return audio;
 try{
  scoreAudio??=new C();const gain=scoreAudio.createGain(),source=scoreAudio.createMediaElementSource(audio);source.connect(gain);gain.connect(scoreAudio.destination);gain.gain.value=0;
  return {play:()=>{scoreAudio.resume().catch(()=>{});return audio.play();},pause:()=>audio.pause(),set loop(v){audio.loop=v;},set preload(v){audio.preload=v;},
   set currentTime(v){audio.currentTime=v;},get volume(){return gain.gain.value;},set volume(v){gain.gain.setTargetAtTime(v,scoreAudio.currentTime,.065);}};
 }catch{return audio;}
},2,true);
function line(...ids){queue.push(...ids);if(lastReport<=now)speech();}
function speech(){
 const id=queue.shift(),o=$('subtitle');
 if(!id){o.hidden=true;return;}
 const data=host.EdenVoices.lines[id],b=doc.createElement('b');b.textContent=data.speaker+' · ';
 o.replaceChildren(b,doc.createTextNode(data.text));o.hidden=(pref.subtitles===false&&sound&&pref.voice!==0&&pref.draft!==false);lastReport=now+(duration[id]||4)+.23;
 if(sound&&pref.voice!==0&&pref.draft!==false)host.EdenVoices.play(id,pref.voice??.74);
}
function getSound(){
 if(!sound||pref.fx===0)return;
 try{
  const Aud=host.AudioContext||host.webkitAudioContext;if(!Aud)return;ctx??=new Aud();ctx.resume().catch(()=>{});
  if(wind)return;
  ambience=ctx.createGain();ambience.gain.value=.0001;ambience.connect(ctx.destination);
  filt=ctx.createBiquadFilter();filt.type='bandpass';filt.frequency.value=485;filt.Q.value=.55;filt.connect(ambience);
  const a=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),v=a.getChannelData(0);let q=0;
  for(let i=0;i<v.length;i++){q=.96*q+(.05*Math.random()-.025);v[i]=q*4.5;}
  wind=ctx.createBufferSource();wind.buffer=a;wind.loop=true;wind.connect(filt);wind.start();
 }catch{}
}
function mix(amount,freq,dt=.39){if(ambience){ambience.gain.setTargetAtTime(amount*(pref.fx??.77),ctx.currentTime,dt);filt.frequency.setTargetAtTime(freq,ctx.currentTime,dt);}}
function chime(base,end,span=.25,volume=.07,type='sine'){
 if(ctx?.state!=='running')return;
 const t=ctx.currentTime,o=ctx.createOscillator(),gain=ctx.createGain();
 o.type=type;o.frequency.setValueAtTime(base,t);o.frequency.exponentialRampToValueAtTime(end,t+span);
 gain.gain.value=.0001;gain.gain.exponentialRampToValueAtTime(Math.max(.00016,volume*(pref.fx??.77)),t+.022);gain.gain.exponentialRampToValueAtTime(.0001,t+span);
 o.connect(gain);gain.connect(ctx.destination);o.start();o.stop(t+span+.03);
}
function emit(k,a){
 if(k==='start'){line(...([['echoArenaStart'],['echoArenaMedusa','echoArenaEscort'],['echoArenaRift']][a]));chime(75,44,.53,.105,'triangle');}
 if(k==='clear'){line(['echoArenaBridge','echoArenaBowl','echoArenaRiftClear'][a]);chime(288,462,.39,.066);}
 if(k==='human'){line('echoArenaHuman','echoArenaEcho');chime(341,688,.59,.071);}
 if(k==='warn')chime(a==='medusa'||a==='crown'?298:112,a==='medusa'||a==='crown'?129:68,.34,.052,'triangle');
 if(k==='burst')chime(127,40,.44,.104,'triangle');
 if(k==='hurt'){actionFlash=now+.34;chime(105,65,.19,.075,'triangle');if(!flash)$('damage').style.opacity='.51';}
 if(k==='down'){mode='down';input.reset();doc.exitPointerLock?.();dirty=true;mix(.042,410);$('start').textContent='ПОВТОРИТЬ С КОНТРОЛЬНОЙ ТОЧКИ';$('pageTitle').textContent='Сигнал костюма потерян';$('menuText').textContent='Зачищенные арены сохранены. Повтори только незавершённое столкновение.';$('menu').setAttribute('open','');}
 if(k==='sample')chime(334,875,.41,.067);
 if(k==='supply')chime(330,615,.29,.06);
 if(k==='fire'||k==='ally'){
  if(k==='fire')kick=a.mode==='pulse'?.082:.15;
  tracer(a);
  chime(a.mode==='resonator'?440:a.mode==='ally'?360:310,a.mode==='resonator'?90:105,a.mode==='resonator'?.22:.13,k==='ally'?.031:.081,'triangle');
 }
}
function resize(){
 if(!renderer)return;cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,lo?1.06:1.28));
 renderer.setSize(innerWidth,innerHeight,false);dirty=true;
}
function makeTool(){
 const group=new T.Group();cam.add(group);const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,16),torus=new T.TorusGeometry(.051,.008,7,18),ell=new T.SphereGeometry(1,15,12);
 const std=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const m={skin:std(0xa3a5af,.47,.42),ins:std(0x283049,.50,.40),under:std(0x1d2b37,.67,.40),gloss:std(0xb09567,.46,.40),suit:std(0x2d4556,.62,.22),emit:new T.MeshBasicMaterial({color:0x84e7ee})};
 const put=(mat,geo,x,y,z,w,h,d)=>{const a=new T.Mesh(geo,m[mat]);group.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);return a;};
 put('under',box,0,.006,-.119,.153,.127,.391);put('ins',box,0,-.013,-.156,.136,.105,.48);
 for(const a of [-1,1]){
  const n=put('skin',box,a*.056,.040,-.153,.051,.056,.305);n.rotation.z=a*.23;
  put('gloss',box,a*.077,.026,-.163,.015,.026,.29);
  for(let i=0;i<5;i++){const f=put('under',box,a*.077,.026,-.08-i*.031,.018,.019,.012);f.rotation.y=a*.24;}
  put('emit',box,a*.082,.026,-.273,.012,.013,.063);
 }
 put('ins',cyl,0,.004,-.38,.12,.143,.12).rotation.x=Math.PI*.5;put('skin',cyl,0,.004,-.41,.125,.04,.125).rotation.x=Math.PI*.5;
 put('under',cyl,0,.004,-.434,.099,.04,.099).rotation.x=Math.PI*.5;coil=put('emit',torus,0,.004,-.46,1,1,1);
 put('under',box,0,-.089,-.023,.102,.136,.091).rotation.x=.20;
 put('suit',ell,.053,-.214,.025,.089,.092,.195).rotation.x=.36;
 put('under',ell,.039,-.110,-.07,.064,.067,.089);
 put('suit',ell,-.097,-.119,-.27,.072,.054,.13).rotation.y=.30;
 return group;
}
function initTraces(){
 const cyl=new T.CylinderGeometry(.32,1,1,5),sphere=new T.SphereGeometry(1,9,7);
 for(let i=0;i<17;i++){
  const m=new T.MeshBasicMaterial({color:0x9cebff,transparent:true,opacity:.81,depthWrite:false,blending:T.AdditiveBlending});
  const n=new T.Mesh(cyl,m),end=new T.Mesh(sphere,m.clone());art.scene.add(n,end);n.visible=end.visible=false;
  tracePool.push({n,end,until:0});
 }
}
function tracer(q){
 if(!tracePool.length)return;const u=tracePool[cursor++%tracePool.length],color=q.mode==='ally'?0x9debbd:q.mode==='resonator'?0xdbb6fa:0x9beaff;
 a0.set(q.from.x,q.from.y-(q.mode==='ally'?0:.09),q.from.z);b0.set(q.to.x,q.to.y,q.to.z);
 const r=q.mode==='resonator'?.11:.056;
 u.n.position.copy(a0).lerp(b0,.5);arrow.copy(b0).sub(a0);u.n.scale.set(r,Math.max(.03,arrow.length()),r);u.n.quaternion.setFromUnitVectors(up,arrow.normalize());
 u.end.position.copy(b0);u.end.scale.setScalar(q.hit?.19:.071);u.until=now+(flash?.16:.23);u.n.visible=u.end.visible=true;
 u.n.material.color.setHex(color);u.end.material.color.setHex(color);
}
function restart(p){
 cam.position.set(p.x,p.y,p.z);yaw=pitch=0;cam.rotation.set(0,0,0,'YXZ');jump.reset();bob.reset();input.reset();dirty=true;
}
let finishPass;
function setup(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!lo,alpha:false});renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;
 finishPass=host.Lumen?.pipeline(T,renderer,lo);
 cam=new T.PerspectiveCamera(73,1,.05,129);cam.rotation.order='YXZ';
 art=host.EdenEchoArt.mount(T,R,doc,{low:lo,reduced});art.scene.add(cam);tool=makeTool();initTraces();
 restart(sim.reset());resize();host.addEventListener('resize',resize);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 requestAnimationFrame(frame);
}
function begin(){
 if(!ready)return;
 try{if(!renderer)setup();}catch(e){$('menuText').textContent='Не удалось запустить трёхмерную сцену.';console.error(e);return;}
 getSound();if(sound&&pref.music!==0)score.arm();
 if(mode==='down'){restart(sim.reset());queue=[];lastReport=now;$('damage').style.opacity='0';}
 mode='play';input.reset();$('heads').hidden=false;$('menu').removeAttribute('open');$('cityLog').removeAttribute('open');map();mix(.18,425);
 if(!lo)input.lock();
}
function pause(){
 if(mode!=='play')return;mode='pause';input.reset();doc.exitPointerLock?.();dirty=true;host.EdenVoices.stop();mix(0,320);
 $('pageTitle').textContent='Пауза';$('menuText').textContent='Зачищенные зоны и найденный сигнал сохраняются.';
 $('start').textContent='ПРОДОЛЖИТЬ';$('menu').setAttribute('open','');
}
function open(text){
 mode='log';input.reset();doc.exitPointerLock?.();$('logTitle').textContent=text;
 $('logBody').replaceChildren();$('cityLog').setAttribute('open','');dirty=true;mix(.087,400);
}
function add(parent,k,t){
 const e=doc.createElement(k);if(t)e.textContent=t;parent.appendChild(e);return e;
}
function journal(){
 open('Журнал разведки');const p=$('logBody'),q=sim.snapshot();
 add(p,'p','Карстовый мост, Резонаторная чаша и Разлом сигналов. Пройдено: '+q.cleared+' / 3.');
 add(p,'p','Импульсный излучатель ОРИОНА стреляет чаще; резонатор даёт более мощный разряд, особенно против парящих организмов. После короткой паузы энергия восстанавливается.');
 if(q.cleared>=2)add(p,'p','Медуза отмечает область атаки заранее. Выйди из светящегося круга или уйди по верхнему обходу.');
 if(q.sample)add(p,'p','С-06 сохранён: виртуальное наблюдение флуоресценции.');
 if(q.human)add(p,'p','Под Разломом подтверждена человеческая сигнатура. Место передано в лагерь.');
}
function spectrum(){
 open('Образец С-06');const p=$('logBody');
 add(p,'p','Образец минерала и контрольное стекло. Сравни люминесценцию при виртуальной подсветке и после отключения.');
 const display=add(p,'div');display.className='echo-spectrum';const dot=add(display,'i'),q=add(display,'p','Записей пока нет.');
 const pair=add(p,'div');pair.className='echo-labpair';const seen=[],lit=add(pair,'button','ВКЛЮЧИТЬ ПОДСВЕТКУ'),dark=add(pair,'button','ВЫКЛЮЧИТЬ ПОДСВЕТКУ'),take=add(p,'button','СОХРАНИТЬ С-06');
 take.disabled=true;
 const status=add(p,'p',sim.snapshot().sample?'С-06 уже сохранён в журнале.':'Сканер ждёт два замера.');
 function test(on){
  const k=on?'lit':'dark';if(!seen.includes(k))seen.push(k);
  dot.classList.toggle('on',on);q.textContent=on?'Образец: 61 усл. ед. · Контроль: 4 усл. ед.':'Образец: 2 усл. ед. · Контроль: 1 усл. ед.';
  status.textContent='Замеры '+seen.length+' / 2.';take.disabled=seen.length<2;
 }
 lit.onclick=()=>test(true);dark.onclick=()=>test(false);
 take.onclick=()=>{if(!sim.collectSample(cam.position,seen))return;status.textContent='С-06 сохранён. Некоторые вещества излучают свет, пока получают энергию извне. Это флуоресценция. Цвет образца и числа вымышлены.';take.disabled=true;};
}
function action(){
 if(mode!=='play'||!cam)return;
 const q=sim.use(cam.position);if(!q)return;
 if(q.id==='sample')spectrum();
 if(q.id==='relay'){
  open('Человеческая сигнатура');const p=$('logBody');
  add(p,'p','Сканер подтвердил слабое дыхание. Источник находится под Разломом. Метка сохранена и передана в лагерь.');
  const b=add(p,'button','СПУСТИТЬСЯ В КОМПЛЕКС');b.onclick=()=>host.location.assign('capsule-complex.html');
 }
 map();
}
$('start').onclick=begin;$('use').onclick=action;$('log').onclick=()=>{if(mode==='play')journal();};$('closeLog').onclick=begin;
const input=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause'),weapon:$('weapon'),focus:$('focus'),fire:$('fire')},M,pref,{
 playing:()=>mode==='play',use:action,jump:()=>jump.launch(),charge(){},weapon(){weapon=weapon==='pulse'?'resonator':'pulse';map();},weaponAim:()=>sim.visual().wave>=0,pause,escape(){if(['log','pause','down'].includes(mode))begin();else pause();}
});
if(!ready){$('start').hidden=true;$('menuText').textContent='Получи комплект ОРИОНА и испытай его на трёх голограммах.';}
function map(){
 const q=sim.snapshot(),v=sim.visual(),p=cam.position,r=R.room(p.x,p.z),combat=v.wave>=0,scan=sim.near(p),alive=v.foes.filter(x=>x.hp>0);
 const moveTo=q.cleared<3?R.starts[q.cleared]:R.relay,d=Math.round(Math.hypot(p.x-moveTo.x,p.z-moveTo.z));
 $('room').textContent=(r?.name??'ДОЗОР ЭКСПЕДИЦИИ').toUpperCase();
 $('objective').textContent=q.human?'Человеческая сигнатура сохранена':combat?'Устрани угрозу · '+alive.length+' осталось':q.cleared<3?'Запусти датчик арены · '+d+' м':'Проверь слабый сигнал · '+d+' м';
 $('progress').textContent='АРЕНЫ '+q.cleared+' / 3'+(v.allies.length?' · РОБОТЫ '+v.allies.length:'');
 $('hp').textContent=Math.ceil(v.hp);$('battery').textContent=Math.ceil(v.charge);
 $('combatMeters').hidden=false;$('focus').hidden=$('fire').hidden=$('weapon').hidden=!combat;
 $('weapon').textContent=weapon==='pulse'?'ИЗЛУЧАТЕЛЬ':'РЕЗОНАТОР';
 target=scan;$('use').hidden=!scan;
 if(scan)$('use').textContent=(lo?'':'E · ')+(scan.id==='enter'?'НАЧАТЬ БОЙ':scan.id==='relay'?'ПРОВЕРИТЬ БИОСИГНАЛ':scan.id==='sample'?'ИЗУЧИТЬ С-06':scan.kind==='health'?'ВОССТАНОВИТЬ ЗДОРОВЬЕ':'ВОССТАНОВИТЬ ЭНЕРГИЮ');
 const warn=v.strike.some(s=>!s.done&&Math.hypot(p.x-s.x,p.z-s.z)<s.r);
 $('danger').hidden=!warn;$('danger').textContent=warn?'ВЫЙДИ ИЗ КРУГА':'';
 $('cross').classList.toggle('dangerous',warn);
 const w=minimap.canvas.width,h=minimap.canvas.height,k=1.19,x=n=>w*.5+n*k,z=n=>16+(n+156)*k;
 minimap.fillStyle='#222337';minimap.fillRect(0,0,w,h);
 for(const a of R.rooms){minimap.fillStyle=a.region?'#464c68':'#3e3a58';minimap.fillRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);
  minimap.strokeStyle='#7d708d';minimap.strokeRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);}
 for(const a of R.peaks){minimap.fillStyle='#666486';minimap.fillRect(x(a[0]-a[3]*.5),z(a[1]),a[3]*k,(a[2]-a[1])*k);}
 for(const a of alive){minimap.fillStyle=a.fly?'#e1a3e6':'#f3a5a9';minimap.fillRect(x(a.x)-2.4,z(a.z)-2.4,4.8,4.8);}
 for(const a of v.allies){minimap.fillStyle='#89d1b4';minimap.fillRect(x(a.x)-2,z(a.z)-2,4,4);}
 if(!combat){minimap.fillStyle='#f0cca5';minimap.fillRect(x(moveTo.x)-3.4,z(moveTo.z)-3.4,6.8,6.8);}
 minimap.save();minimap.translate(x(p.x),z(p.z));minimap.rotate(-yaw);minimap.fillStyle='#b9f1ef';minimap.beginPath();
 minimap.moveTo(0,-6.8);minimap.lineTo(5.1,5.2);minimap.lineTo(-5.1,5.2);minimap.closePath();minimap.fill();minimap.restore();
}
function move(dt,a){
 const sens=.0027*(Number(pref.sensitivity)||1)*(a.aim?.64:1);
 yaw-=a.dx*sens;pitch=Math.max(-1.26,Math.min(1.19,pitch-a.dy*sens*(pref.invert?-1:1)));cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,ox=p.x,oz=p.z,s=dt*(a.fast?6.48:4.33)/Math.max(1,Math.hypot(a.x,a.z)),
  dx=(a.x*Math.cos(yaw)-a.z*Math.sin(yaw))*s,dz=(-a.x*Math.sin(yaw)-a.z*Math.cos(yaw))*s,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16)),done=sim.snapshot().cleared;
 for(let k=0;k<n;k++){const [x,z]=R.walk(p.x,p.z,p.x+dx/n,p.z+dz/n,.37,done);p.x=x;p.z=z;}
 const len=Math.hypot(p.x-ox,p.z-oz),land=jump.tick(dt);p.y=1.66+R.terrain(p.x,p.z)+jump.offset+(reduced?0:bob.tick(dt,len,a.fast,jump.offset,land));
 walked+=len;if((walked>(a.fast?1.68:1.21)&&!jump.active)||land){walked=0;chime(105,56,.108,.031,'triangle');}
}
function models(v,dt){
 const keep=new Set(),allyKeep=new Set();
 for(const q of v.foes){
  keep.add(q.id);
  if(!foeModels.has(q.id)){
   const a=q.fly?host.EdenEchoMedusa.mount(T,q.kind,{low:lo,reduced,doc}):host.EdenNightCityFauna.mount(T,doc,q.kind==='raker'?'titan':'hunter',{low:lo});
   if(!q.fly){a.root.scale.setScalar(q.kind==='raker'?.87:.87);
    a.root.traverse(n=>{const mat=n.material;if(mat?.color&&mat?.emissive){mat.color.offsetHSL(q.kind==='raker'?.065:.37,.045,-.032);}});}
   art.scene.add(a.root);foeModels.set(q.id,a);
  }
  const a=foeModels.get(q.id);
  if(q.fly)a.pose(q,dt,v.clock);
  else{
   const mode=q.hp<=0?'dead':q.phase==='leap'?'leap':q.phase==='warn'?'tell':q.hit>v.clock?'stagger':'chase';
   a.pose({x:q.x,y:q.y,z:q.z,yaw:q.yaw,clock:v.clock,time:q.hp<=0?Math.max(0,v.clock-q.until+.62):v.clock*.85+q.seed,mode},{reduced});
  }
 }
 for(const a of v.allies){
  allyKeep.add(a.id);if(!allyModels.has(a.id)){
   const r=host.EdenAtlas.create(T);r.root.scale.setScalar(.81);r.root.traverse(n=>{if(n.material?.color&&n.material.metalness>.25)n.material.color.offsetHSL(.055,-.052,.014);});art.scene.add(r.root);allyModels.set(a.id,r);
  }
  const r=allyModels.get(a.id);r.root.position.set(a.x,a.y,a.z);r.root.rotation.y=a.yaw;
  r.pose(dt,{speed:a.step,aim:1,kick:a.kick,time:now,reduced});
 }
 for(const [id,a] of foeModels)if(!keep.has(id)){art.scene.remove(a.root);a.dispose();foeModels.delete(id);}
 for(const [id,a] of allyModels)if(!allyKeep.has(id)){art.scene.remove(a.root);allyModels.delete(id);}
 for(const a of tracePool){
  const u=Math.max(0,a.until-now);a.n.visible=a.end.visible=u>0;a.n.material.opacity=a.end.material.opacity=Math.min(.91,u*5.2);
 }
}
const look=new T.Vector3();
function frame(stamp){
 if(!renderer)return;requestAnimationFrame(frame);
 const wall=Math.max(0,(stamp-(last||stamp))/1000),dt=Math.min(.06,wall);last=stamp;
 const pressure=sim.pressure();score.tick(dt,.23+.77*pressure,pref.music??.62,mode==='play'&&sound&&pressure>0);
 if(!['play','log'].includes(mode)&&!dirty)return;dirty=false;now+=Math.min(.13,wall);
 if(lastReport<=now&&(queue.length||!$('subtitle').hidden))speech();
 if(mode==='log')return;
 if(mode==='play'){
  const a=input.read(dt);if(mode!=='play')return;
  move(dt,a);const p=cam.position;sim.tick(dt,p);
  if(mode!=='play')return;
  const combat=sim.visual().wave>=0;
  if(a.fire&&combat){cam.updateMatrixWorld(true);cam.getWorldDirection(look);sim.fire(p,look,weapon);}
  tool.visible=combat;kick*=Math.exp(-dt*11.4);tool.position.set(a.aim?.012:.31,-.282,-.441+kick);
  tool.rotation.set(.03+kick*.61,a.aim?0:-.118,0);coil.scale.setScalar(1+kick*4);coil.material.color.setHex(weapon==='resonator'?0xdcbafa:0x84e7ee);
  if(!flash&&now>actionFlash)$('damage').style.opacity='0';
  if(!reduced&&!flash&&pref.shake!==false&&Number(pref.shake)!==0&&now<actionFlash)cam.rotation.z=Math.sin(now*48)*.014*(actionFlash-now)*3;
  mix(combat?.13:.19,combat?459:563+Math.sin(now*.63)*95);
  if(now>=paintAt){paintAt=now+.088;map();}
 }
 const v=sim.visual();models(v,dt);art.tick(v,sim.snapshot().cleared);
 if(finishPass)finishPass.draw(art.scene,cam,dt);
 else renderer.render(art.scene,cam);
}
})(window,document);
