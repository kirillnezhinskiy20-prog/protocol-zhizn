(function(host,doc){
'use strict';
const $=n=>doc.getElementById(n),R=host.EdenOrionExpeditionRoute,E=host.EdenOrionExpeditionState,T=host.THREE,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,f)=>{try{return JSON.parse(storage?.getItem(k))??f}catch{return f}};
const pref=read('eden-controls-and-mix',{}),prior=read('eden-other-world-01',null),key='eden-orion-expedition-01',rec=read(key,null);
const allowed=prior?.format===1&&prior.data?.phase==='signal';
const sound=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const comfort=read('eden-accessibility-v1',{});
const scale=Number.isFinite(comfort.scenePct)?Math.max(.65,Math.min(1,comfort.scenePct/100)):1;
const lowPreset=(()=>{try{return storage?.getItem('eden-quality')==='low'}catch{return false}})();
const lo=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true||comfort.motion===true;
const view=$('view'),minimap=$('map').getContext('2d'),jump=M.jumping(),bob=M.walkingView();
let mode='menu',cam,renderer,art,dirty=true,last=0,now=0,yaw=0,pitch=0,paintAt=0,target=null,walked=0,lastReport=0;
let ctx,wind,filt,ambience,dialog=null,sensor=null,tool,toolGlow,kick=0;
const dur={orionCampSignature:2.09,orionCampLink:3.32,orionCampExplain:5.80,orionCampDays:6.48,orionCampEvaDays:2.06,orionCampTime:3.42,orionCampNetwork:7.24};
const lines=['orionCampSignature','orionCampLink','orionCampExplain','orionCampDays','orionCampEvaDays','orionCampTime','orionCampNetwork'];
const save=q=>{if(rec&&rec.format!==1)return;try{storage?.setItem(key,JSON.stringify({format:1,data:q}));}catch{}};
const g=E.mount(R,rec?.format===1?rec.data:{},{emit,checkpoint:save});
function line(id,shorten=false){
 const l=host.EdenVoices.lines[id],s=$('subtitle');
 if(!l)return null;
 s.textContent=l.speaker+' · '+l.text;s.hidden=(pref.subtitles===false&&sound&&pref.voice!==0&&pref.draft!==false);lastReport=now+(dur[id]||4.5)*(shorten?.8:1);
 if(sound&&pref.voice!==0&&pref.draft!==false)host.EdenVoices.play(id,pref.voice??.74);
 return l;
}
function getSound(){
 if(!sound||pref.fx===0)return;
 try{
  const Audio=host.AudioContext||host.webkitAudioContext;if(!Audio)return;ctx??=new Audio();ctx.resume().catch(()=>{});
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
 if(k==='entry'){line('orionCampEntry');chime(91,38,.51,.061,'triangle');}
 if(k==='record')chime(340,650,.35,.064);
 if(k==='study'){line('orionCampStudy');chime(339,510,.36,.065);}
 if(k==='gear'){line('orionCampGear');chime(518,777,.54,.065);}
 if(k==='mark')chime(770,1012,.32,.061);
 if(k==='ready')line('orionCampReady');
 if(k==='pulse'){art?.pulse(a);kick=.072;chime(360,109,.18,.095,'triangle');}
}
function resize(){
 if(!renderer)return;cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,(lo||lowPreset)?1.07:1.34)*scale);
 renderer.setSize(innerWidth,innerHeight,false);dirty=true;
}
function instrument(){
 const group=new T.Group();cam.add(group);const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,16),torus=new T.TorusGeometry(.051,.008,7,18);
 const m={skin:new T.MeshStandardMaterial({color:0x9b9ba0,metalness:.37,roughness:.48}),
   ins:new T.MeshStandardMaterial({color:0x283049,metalness:.36,roughness:.48}),
   under:new T.MeshStandardMaterial({color:0x1d2b37,roughness:.59}),
   gloss:new T.MeshStandardMaterial({color:0xb09567,metalness:.37,roughness:.42}),
   emit:new T.MeshBasicMaterial({color:0x84e7ee})};
 const put=(mat,geo,x,y,z,w,h,d)=>{const a=new T.Mesh(geo,m[mat]);group.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);return a;};
 put('under',box,0,.006,-.119,.153,.127,.391);put('ins',box,0,-.013,-.156,.136,.105,.48);
 for(const a of [-1,1]){
  const n=put('skin',box,a*.056,.040,-.153,.051,.056,.305);n.rotation.z=a*.23;
  put('gloss',box,a*.077,.026,-.163,.015,.026,.29);
  for(let i=0;i<5;i++){const f=put('under',box,a*.077,.026,-.08-i*.031,.018,.019,.012);f.rotation.y=a*.24;}
  put('emit',box,a*.082,.026,-.273,.012,.013,.063);
 }
 put('ins',cyl,0,.004,-.380,.12,.143,.12).rotation.x=Math.PI*.5;
 put('skin',cyl,0,.004,-.410,.125,.04,.125).rotation.x=Math.PI*.5;
 put('under',cyl,0,.004,-.434,.099,.040,.099).rotation.x=Math.PI*.5;
 toolGlow=put('emit',torus,0,.004,-.46,1,1,1);
 put('under',box,0,-.089,-.023,.102,.136,.091).rotation.x=.20;
 return group;
}
let finishPass;
function setup(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!lo&&!comfort.skipMSAA,alpha:false});renderer.shadowMap.enabled=!lo&&!lowPreset&&!comfort.contactOnly;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
 finishPass=host.Lumen?.pipeline(T,renderer,lo||lowPreset);
 cam=new T.PerspectiveCamera(73,1,.05,159);cam.rotation.order='YXZ';
 art=host.EdenOrionExpeditionArt.mount(T,R,doc,{low:lo||lowPreset,reduced,comfort});art.scene.add(cam);tool=instrument();
 const state=g.snapshot(),p=state.gear?[0,-56.51]:state.entry?[0,-10.51]:R.spawn;
 cam.position.set(p[0],R.terrain(...p)+1.66,p[1]);resize();
 host.addEventListener('resize',resize);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 requestAnimationFrame(frame);
}
function begin(){
 if(!allowed)return;
 try{if(!renderer)setup();}catch(e){$('menuText').textContent='Не удалось запустить трёхмерную сцену.';console.error(e);return;}
 getSound();mode='play';input.reset();$('heads').hidden=false;$('menu').removeAttribute('open');$('cityLog').removeAttribute('open');map();mix(.18,425);
 dialog=null;sensor=null;$('closeLog').textContent='ВЕРНУТЬСЯ';if(!lo)input.lock();
}
function pause(){
 if(mode!=='play')return;mode='pause';input.reset();doc.exitPointerLock?.();dirty=true;host.EdenVoices.stop();mix(0,320);
 $('pageTitle').textContent='Пауза';$('menuText').textContent='Изученные документы, опыт и комплект снаряжения сохранены.';
 $('start').textContent='ПРОДОЛЖИТЬ';$('menu').setAttribute('open','');
}
function open(text){
 mode='log';input.reset();doc.exitPointerLock?.();$('logTitle').textContent=text;
 $('logBody').replaceChildren();$('cityLog').setAttribute('open','');dirty=true;mix(.095,400);
}
function add(parent,k,t,cls){
 const e=doc.createElement(k);if(t)e.textContent=t;if(cls)e.className=cls;parent.appendChild(e);return e;
}
function archive(){
 open('Журнал автономной экспедиции');const p=$('logBody');
 for(const [a,b] of [['ЗАПИСЬ 019','Собрали технический модуль из креплений транспортной рамы. Вес вырос, стабильность восстановлена.'],['ЗАПИСЬ 071','В двух образцах произошёл синхронный ответ без видимого контакта. Проверка повторным контролем назначена.'],['ПОСЛЕДНЯЯ СВЯЗЬ','Земной пакет больше не приходит. ОРИОН сохранил оба счётчика для сверки.']]){
  const q=add(p,'div',null,'obs');add(q,'b',a);add(q,'p',b);
 }
}
function journal(){
 open('Журнал экспедиции');const p=$('logBody'),q=g.snapshot();
 add(p,'p',q.greet?'На Земле прошло 47 дней. Часы экспедиции отсчитали 193 дня с последнего контакта. Причина расхождения пока не установлена.':'Сначала найди ОРИОНА‑12 в командном модуле.');
 add(p,'p','Данные стенда: '+q.records.length+' / 3.');
 if(q.study)add(p,'p','Измерения показывают общий ритм ответов. Механизм связи не установлен.');
 if(q.gear)add(p,'p',E.itemNames.signalScanner+' · '+E.itemNames.pulseTool+' · цели '+q.marks+' / 3.');
 if(q.ready)add(p,'p','Проверка снаряжения завершена. Координаты разведывательного маршрута сохранены.');
}
function commander(repeat){
 open('ОРИОН-12');const p=$('logBody'),box=add(p,'div',null,'orion-dialog'),speaker=add(box,'b'),text=add(box,'p'),buttons=add(p,'div',null,'pair'),next=add(buttons,'button','СЛЕДУЮЩАЯ РЕПЛИКА');
 $('closeLog').textContent='ПРЕРВАТЬ';let i=0;
 function step(){
  const id=lines[i],q=line(id);if(!q)return;
  speaker.textContent=q.speaker;text.textContent=({orionCampDays:'С момента последнего контакта с вашим миром мои внутренние часы зарегистрировали 193 дня.',orionCampEvaDays:'На Земле прошло 47 дней.'})[id]??q.text;
  next.textContent=i===lines.length-1?'ПОДТВЕРДИТЬ КОНТАКТ':'ДАЛЬШЕ';
  dialog={left:now+(sound&&pref.voice!==0&&pref.draft!==false?(dur[id]||4)+.26:3.25),next,step:advance};
 }
 function advance(){
  if(i>=lines.length-1){dialog=null;if(!repeat)g.greet(cam.position);$('closeLog').textContent='ВЕРНУТЬСЯ';begin();return;}
  i++;step();
 }
 next.onclick=advance;step();
}
function study(note=''){
 open('Стенд биологической сети');const p=$('logBody'),s=g.snapshot();
 add(p,'p','Сравни три записи: пассивный датчик, контроль без сигнала и одновременную реакцию двух образцов.');
 const c=add(p,'canvas');c.id='waves';c.width=650;c.height=178;c.setAttribute('aria-label','Осциллограмма двух каналов биосенсора');
 const bar=add(p,'div',null,'pair'),control=add(bar,'button','ЗАПИСАТЬ КОНТРОЛЬ'),pair=add(bar,'button','ЗАПИСАТЬ ДВА ОБРАЗЦА');
 control.disabled=s.records.includes('control');pair.disabled=s.records.includes('pair')||!s.records.includes('relay')||!s.records.includes('control');
 const status=add(p,'p',note||'Получено записей: '+s.records.length+' / 3.','device-copy');
 sensor={mode:s.records.includes('pair')?'pair':s.records.includes('control')?'control':'idle',t:0,c,active:false};
 function capture(id){
  if(sensor.active)return;
  sensor.mode=id;sensor.t=0;sensor.active=true;pair.disabled=true;control.disabled=true;
  status.textContent='Датчики пишут два канала. Дождись конца замера.';chime(296,330,.3,.049);
 }
 control.onclick=()=>capture('control');pair.onclick=()=>capture('pair');
 if(s.records.length===3&&!s.study){
  add(p,'p','Какой вывод поддерживают обе записи с образцами?');
  const choices=add(p,'div',null,'pair');
  for(const [k,label] of [['as-earth','У организмов земная нервная система'],['common-signal','У образцов наблюдается общий ритм сигнала'],['causal','Передатчик и причина уже известны']]){
   const b=add(choices,'button',label);
   b.onclick=()=>{if(g.conclude(k,cam.position))study('Вывод подтверждён.');else status.textContent='Измерение показывает синхронность, но не определяет источник и природу связи.';};
  }
 }
 if(s.study){
  const n=add(p,'div',null,'science'),a=add(n,'p'),b=add(n,'p');add(a,'b','В реальной науке');a.append('Общий ритм двух записей не доказывает прямую передачу сигнала: возможна общая внешняя причина.');
  add(b,'b','Вымышленная часть');b.append('Целая местная экосистема может быть связана сетью сигналов. Пока это гипотеза ОРИОНА.');
 }
}
function drawSensor(dt){
 if(!sensor)return;
 const e=sensor,c=e.c.getContext('2d');
 if(e.active)e.t+=dt;
 if(e.active&&e.t>=2.55){
   e.active=false;const id=e.mode;if(g.capture(id,cam.position))study(id==='control'?'Контроль сохранён.':'Синхронная запись сохранена.');return;
 }
 const t=e.active?Math.min(1,e.t/2.55):1,w=e.c.width,h=e.c.height;
 c.fillStyle='#132436';c.fillRect(0,0,w,h);
 c.strokeStyle='#2e4960';c.lineWidth=1;
 for(let x=28;x<w;x+=27){c.beginPath();c.moveTo(x,7);c.lineTo(x,h-12);c.stroke();}
 for(let y=21;y<h;y+=24){c.beginPath();c.moveTo(6,y);c.lineTo(w-7,y);c.stroke();}
 c.font='13px monospace';c.fillStyle='#e2d7b6';c.fillText('КАНАЛ А',10,16);c.fillText('КАНАЛ Б',10,88);
 for(let j=0;j<2;j++){
  const y=50+j*74;c.strokeStyle=j?'#72d0d0':'#e9b38e';c.lineWidth=2;c.beginPath();c.moveTo(13,y);
  for(let x=14;x<14+(w-28)*t;x+=2){
   const f=x/w,s=e.mode==='pair'?15*Math.sin(f*45)*Math.pow(Math.max(0,Math.cos(f*17)),3)*(j?.82:1):2.6*Math.sin(f*51+j*.89);
   c.lineTo(x,y+s+Math.sin(f*275+j*.8)*1.6);
  }c.stroke();
 }
}
function action(){
 if(mode!=='play'||!cam)return;
 const a=g.near(cam.position);if(!a)return;
 const q=g.act(a.id,cam.position);if(!q){open('Требования доступа');add($('logBody'),'p','Сначала выполни текущую задачу экспедиции.');return;}
 if(q.id==='commander')commander(q.greet);
 else if(q.id==='biosense')study();
 else if(q.id==='archive')archive();
 else if(q.id==='repair'){const l=line('orionCampEngineer');open('Мастерская');add($('logBody'),'p',l.text);}
 else if(q.id==='pulse'){open('Учебный режим');add($('logBody'),'p','Наведи излучатель на светящийся круг и выпусти импульс. Цель сменится после попадания. Клавиша Enter или кнопка «Импульс».');}
 else if(q.id==='locker'){open('Комплект выдан');add($('logBody'),'p',E.itemNames.signalScanner+' и '+E.itemNames.pulseTool+' подключены. Испытай излучатель на трёх голограммах в соседнем тамбуре.');}
 else if(q.id==='field'){open('Разведывательный маршрут');const p=$('logBody');add(p,'p',q.ready?'Маршрут записан. Роботы ОРИОНА встретят тебя на следующем рубеже. В лагерь можно вернуться.':'Сначала проверь комплект на трёх голографических целях.');if(q.ready){const b=add(p,'button','В РАЗЛОМ СИГНАЛОВ');b.onclick=()=>host.location.assign('echo-arenas.html');}}
}
$('start').onclick=begin;$('use').onclick=action;$('log').onclick=()=>{if(mode==='play')journal();};$('closeLog').onclick=()=>{$('closeLog').textContent='ВЕРНУТЬСЯ';begin();};
const testZone=()=>!!cam&&cam.position.z< -56.42&&cam.position.z> -63.00&&Math.abs(cam.position.x)<6.5&&g.snapshot().gear;
const input=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause'),focus:$('focus'),fire:$('fire')},M,pref,{
 playing:()=>mode==='play',use:action,jump:()=>jump.launch(),charge(){},weapon(){},weaponAim:testZone,pause,escape(){if(mode==='log'||mode==='pause')begin();else pause();}
});
if(!allowed){$('start').hidden=true;$('menuText').textContent='Заверши исследования в долине и активируй экспедиционный маячок.';}
function goal(q){
 return q.ready?'field':q.gear?(q.marks===3?'field':'pulse'):q.study?'locker':q.greet?(q.records.includes('relay')?'biosense':'relay'):q.entry?'commander':'scanner';
}
function map(){
 const q=g.snapshot(),p=cam.position,r=R.room(p.x,p.z),dest=goal(q),scan=g.near(p),test=testZone();
 $('room').textContent='ОРИОН‑12 / '+(r?.label??'ЭКСПЕДИЦИЯ').toUpperCase();
 $('objective').textContent=q.ready?'Разведывательный маршрут сохранён':q.gear?(q.marks===3?'Подойди к разведывательному шлюзу':'Попади в три голографические цели'):q.study?'Получи комплект':q.greet?(q.records.includes('relay')?'Сравни сигналы на стенде':'Проверь пассивный датчик'):q.entry?'Поговори с ОРИОНОМ‑12':'Активируй сторожевой датчик';
 $('progress').textContent=q.gear?'ЦЕЛИ '+q.marks+' / 3 · БИОСКАНЕР МК‑II':q.greet?'НАБЛЮДЕНИЯ '+q.records.length+' / 3':'ЭКСПЕДИЦИЯ / ВНЕШНЯЯ СВЯЗЬ';
 target=scan;$('use').hidden=!scan;if(scan)$('use').textContent=(lo?'':'E · ')+scan.label;
 $('testMode').hidden=$('focus').hidden=$('fire').hidden=!test;
 const w=minimap.canvas.width,h=minimap.canvas.height,k=1.94,x=n=>w*.5+n*k,z=n=>16+(n+71)*k;
 minimap.fillStyle='#222337';minimap.fillRect(0,0,w,h);
 for(const a of R.rooms){minimap.fillStyle=a.h?'#514966':'#44415f';minimap.fillRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);
  minimap.strokeStyle='#7d708d';minimap.strokeRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);}
 const m=R.stops[dest];minimap.fillStyle='#f0cca5';minimap.fillRect(x(m.x)-3.4,z(m.z)-3.4,6.8,6.8);
 minimap.save();minimap.translate(x(p.x),z(p.z));minimap.rotate(-yaw);minimap.fillStyle='#b9f1ef';minimap.beginPath();
 minimap.moveTo(0,-6.8);minimap.lineTo(5.1,5.2);minimap.lineTo(-5.1,5.2);minimap.closePath();minimap.fill();minimap.restore();
}
function move(dt,a){
 const sens=.0027*(Number(pref.sensitivity)||1)*(a.aim?.64:1);
 yaw-=a.dx*sens;pitch=Math.max(-1.26,Math.min(1.19,pitch-a.dy*sens*(pref.invert?-1:1)));cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,ox=p.x,oz=p.z,s=dt*(a.fast?6.25:4.18)/Math.max(1,Math.hypot(a.x,a.z)),
  dx=(a.x*Math.cos(yaw)-a.z*Math.sin(yaw))*s,dz=(-a.x*Math.sin(yaw)-a.z*Math.cos(yaw))*s,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16)),permissions=g.permissions();
 for(let k=0;k<n;k++){const [x,z]=R.walk(p.x,p.z,p.x+dx/n,p.z+dz/n,.37,permissions);p.x=x;p.z=z;}
 const len=Math.hypot(p.x-ox,p.z-oz),land=jump.tick(dt);p.y=1.66+R.terrain(p.x,p.z)+jump.offset+(reduced?0:bob.tick(dt,len,a.fast,jump.offset,land));
 walked+=len;if((walked>(a.fast?1.55:1.23)&&!jump.active)||land){walked=0;chime(105,56,.108,.031,'triangle');}
}
const look=new T.Vector3();
function frame(stamp){
 if(!renderer)return;requestAnimationFrame(frame);
 const wall=Math.max(0,(stamp-(last||stamp))/1000),dt=Math.min(.06,wall);last=stamp;
 if(!['play','log'].includes(mode)&&!dirty)return;dirty=false;now+=Math.min(.13,wall);
 if(lastReport<now)$('subtitle').hidden=true;
 if(mode==='log'){
  if(dialog&&now>=dialog.left){const d=dialog;dialog=null;d.step();}
  drawSensor(Math.min(.13,wall));return;
 }
 if(mode==='play'){
  const a=input.read(dt);if(mode!=='play')return;
  move(dt,a);const p=cam.position;g.tick(dt);
  const t=testZone();if(a.fire&&t){cam.updateMatrixWorld(true);cam.getWorldDirection(look);g.fire(p,look);}
  tool.visible=t;kick*=Math.exp(-dt*12);tool.position.set(a.aim?.01:.287,-.297,-.422+kick);
  tool.rotation.set(.03+kick*.55,a.aim?0:-.118,0);toolGlow.scale.setScalar(1+kick*4);
  const inside=!!R.room(p.x,p.z)?.h;mix(inside?.13:.19,inside?422+Math.sin(now*.96)*42:590+Math.sin(now*.58)*72);
  if(now>=paintAt){paintAt=now+.088;map();}
 }
 art.tick(dt,now,g.visual(),g.permissions(),cam);
 if(finishPass)finishPass.draw(art.scene,cam,dt);
 else renderer.render(art.scene,cam);
}
})(window,document);
