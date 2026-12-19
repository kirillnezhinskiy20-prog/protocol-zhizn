(function(host,doc){
'use strict';
const $=n=>doc.getElementById(n),R=host.EdenCapsuleComplexRoute,E=host.EdenCapsuleComplexState,T=host.THREE,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,f)=>{try{return JSON.parse(storage?.getItem(k))??f}catch{return f}};
const pref=read('eden-controls-and-mix',{}),prior=read('eden-echo-arenas-01',null),key='eden-capsule-complex-01',rec=read(key,null);
const allowed=prior?.format===1&&(prior.data?.human===true||prior.data?.phase==='human');
const sound=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const lo=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true,
 flash=reduced||pref.flashes===false||pref.flash===false;
const view=$('view'),minimap=$('map').getContext('2d'),jump=M.jumping(),bob=M.walkingView();
let mode='menu',cam,renderer,art,atlas,dirty=true,last=0,now=0,yaw=0,pitch=0,paintAt=0,target=null,walked=0,lastReport=0,sensor=null,age=0;
let ctx,wind,filt,ambience,queue=[];
const duration={capsuleWardEntry:4.18,capsuleWardPeople:3.34,capsuleWardAtlas:6.90,capsuleWardCalibration:4.05,capsuleWardA:4.05,capsuleWardB:4.34,capsuleWardC:5.25,capsuleWardDiagnose:7.86,capsuleWardPrepare:6.79,capsuleWardSeal:3.94,capsuleWardLock:6.01,capsuleWardArtifact:4.68};
const save=q=>{if(rec&&rec.format!==1)return;try{storage?.setItem(key,JSON.stringify({format:1,data:q}));}catch{}};
const sim=E.mount(R,rec?.format===1?rec.data:{},{emit,checkpoint:save});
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
  filt=ctx.createBiquadFilter();filt.type='lowpass';filt.frequency.value=485;filt.Q.value=.49;filt.connect(ambience);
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
 if(k==='found')line('capsuleWardPeople','capsuleWardAtlas');
 if(k==='scan'){line(({calibration:'capsuleWardCalibration',lifeA:'capsuleWardA',lifeB:'capsuleWardB',lifeC:'capsuleWardC'})[a]);chime(355,657,.33,.041);}
 if(k==='verify')line('capsuleWardDiagnose');
 if(k==='prep'){chime(275,533,.34,.047);if(a==='cargo')line('capsuleWardPrepare');}
 if(k==='artifact'){line('capsuleWardArtifact');chime(584,811,.42,.045);}
 if(k==='seal'){
  mode='play';sensor=null;$('cityLog').removeAttribute('open');$('returnRoute').hidden=true;
  queue=[];lastReport=now;line('capsuleWardSeal');age=now;
  chime(93,39,1.37,.13,'triangle');
 }
 if(k==='blocked'){line('capsuleWardLock');chime(91,34,.55,.12,'triangle');}
}
function resize(){
 if(!renderer)return;cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,lo?1.06:1.26));
 renderer.setSize(innerWidth,innerHeight,false);dirty=true;
}
let finishPass;
function setup(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!lo,alpha:false});renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
 finishPass=host.Lumen?.pipeline(T,renderer,lo);
 cam=new T.PerspectiveCamera(73,1,.05,110);cam.rotation.order='YXZ';
 art=host.EdenCapsuleComplexArt.mount(T,R,doc,{low:lo,reduced});art.scene.add(cam);
 atlas=host.EdenAtlas.create(T);atlas.root.position.set(-2.87,R.terrain(-2.87,-1.23),-1.23);atlas.root.rotation.y=.28;art.scene.add(atlas.root);
 const q=sim.snapshot(),p=q.locked?R.sealed:q.evidence?[0,-48.9]:R.spawn;
 cam.position.set(p[0],R.terrain(...p)+1.66,p[1]);resize();
 host.addEventListener('resize',resize);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 requestAnimationFrame(frame);
}
function begin(){
 if(!allowed)return;
 try{if(!renderer)setup();}catch(e){$('menuText').textContent='Не удалось запустить трёхмерную сцену.';console.error(e);return;}
 getSound();
 if(mode==='menu'&&!sim.snapshot().found)line('capsuleWardEntry');
 mode='play';input.reset();$('heads').hidden=false;$('menu').removeAttribute('open');$('cityLog').removeAttribute('open');map();mix(.18,425);
 sensor=null;if(!lo)input.lock();
}
function pause(){
 if(mode!=='play')return;mode='pause';input.reset();doc.exitPointerLock?.();dirty=true;host.EdenVoices.stop();mix(0,320);
 $('pageTitle').textContent='Пауза';$('menuText').textContent=sim.snapshot().locked?'Аварийный выход закрыт. Состояние капсул и эвакуационного контура сохранено.':'Диагностика, подготовка и находки сохранены.';
 $('start').textContent='ПРОДОЛЖИТЬ';$('menu').setAttribute('open','');
}
function open(text){
 mode='log';input.reset();doc.exitPointerLock?.();$('logTitle').textContent=text;
 $('logBody').replaceChildren();$('cityLog').setAttribute('open','');dirty=true;mix(.095,400);sensor=null;
}
function add(parent,k,t,cls){
 const e=doc.createElement(k);if(t)e.textContent=t;if(cls)e.className=cls;parent.appendChild(e);return e;
}
function journal(){
 open('Журнал комплекса');const p=$('logBody'),q=sim.snapshot();
 add(p,'p',q.found?'В комплексе найдено 30 капсул с живыми людьми. Они не описывают судьбу остальных пропавших.':'Дыхание подтверждено у входа; нужно найти источник.');
 add(p,'p','Готовые протоколы диагностики: '+q.scanned.length+' / 4. Подготовка: '+q.prep.length+' / 3.');
 if(q.evidence)add(p,'p','Сканер сравнил давление и условный электрический отклик. Капсулы должны оставаться закрытыми.');
 if(q.study)add(p,'p','Б‑12: сеть распространяет отклик между узлами в симуляции.');
 if(q.locked)add(p,'p','Аварийный шлюз заперт. Эвакуационный контур подготовлен, перевозка не началась.');
}
function drawSensor(dt){
 if(!sensor)return;
 const s=sensor,g=s.canvas.getContext('2d'),w=s.canvas.width,h=s.canvas.height;
 if(s.run){s.elapsed+=dt;if(s.elapsed>=1.71){s.run=false;s.done.add(s.channel);s.progress.textContent='Записано: '+s.done.size+' / 2. '+(s.done.size>=2?s.record.detail:'Переключись на второй канал.');s.save.disabled=s.done.size<2;s.left.disabled=s.right.disabled=false;}}
 const lim=s.run?Math.min(1,s.elapsed/1.71):1,r=s.record[s.channel];
 g.fillStyle='#182a3b';g.fillRect(0,0,w,h);g.strokeStyle='#36556b';g.lineWidth=1;
 for(let x=28;x<w;x+=26){g.beginPath();g.moveTo(x,10);g.lineTo(x,h-12);g.stroke();}
 for(let y=21;y<h;y+=20){g.beginPath();g.moveTo(6,y);g.lineTo(w-7,y);g.stroke();}
 g.fillStyle='#b8d9ea';g.font='13px monospace';g.fillText(s.channel==='pressure'?'КАНАЛ А · ДАВЛЕНИЕ':'КАНАЛ Б · ЭЛЕКТРИЧЕСКИЙ ОТКЛИК',14,17);
 g.strokeStyle=s.channel==='pressure'?'#9ae5d1':'#d7b9f4';g.lineWidth=2.2;g.beginPath();
 for(let x=12;x<12+(w-24)*lim;x+=2){
  const u=x/w,t=u*24*s.record.rate+now*.36,beat=Math.max(0,Math.sin(t))**(s.channel==='pressure'?5:15);
  const extra=s.record===E.channels.lifeC&&s.channel==='electric'?13*Math.pow(Math.max(0,Math.sin(t+1.23)),22):0;
  const y=h*.64-r*(43*beat+6*Math.cos(t*2.15))-extra+1.7*Math.sin(x*1.1)+(s.done.has(s.channel)||s.run?0:4*Math.sin(x*.49));
  if(x===12)g.moveTo(x,y);else g.lineTo(x,y);
 }
 g.stroke();
}
function scanner(id){
 const q=sim.snapshot(),record=E.channels[id];
 open(record.label);const p=$('logBody');
 if(id!=='calibration'&&!q.scanned.includes('calibration')){add(p,'p','Начни с пустой капсулы в галерее. Сканер должен отделить фоновую дрожь от устойчивых сигналов.');return;}
 add(p,'p','Сними два замера, не нарушая герметичность капсулы. Каналы и кривые относятся только к виртуальному сканеру.');
 const canvas=add(p,'canvas',null,'capsule-wave');canvas.width=630;canvas.height=132;canvas.setAttribute('aria-label','Осциллограмма сканера');
 const pair=add(p,'div',null,'pair'),left=add(pair,'button','ИЗМЕРИТЬ ДАВЛЕНИЕ'),right=add(pair,'button','ИЗМЕРИТЬ ОТКЛИК');
 const progress=add(p,'p',q.scanned.includes(id)?record.detail:'Готов к первому замеру.','capsule-flat'),saveScan=add(p,'button','СОХРАНИТЬ ПРОТОКОЛ');
 const done=new Set(q.scanned.includes(id)?['pressure','electric']:[]);
 sensor={canvas,record,progress,left,right,save:saveScan,channel:'pressure',elapsed:0,run:false,done};
 saveScan.disabled=done.size<2;
 function set(channel){
  sensor.channel=channel;sensor.elapsed=0;sensor.run=true;saveScan.disabled=left.disabled=right.disabled=true;progress.textContent='Идёт запись…';chime(260,392,.31,.043);
 }
 left.onclick=()=>set('pressure');right.onclick=()=>set('electric');
 saveScan.onclick=()=>{if(sim.scan(id,cam.position,[...done])){progress.textContent='Протокол сохранён. '+record.detail;saveScan.disabled=true;}};
}
function nodeStudy(){
 open('Б‑12 · Узел биосети');const p=$('logBody');
 add(p,'p','Сканер показывает три последовательных отметки: первый узел даёт короткий импульс, соседние узлы реагируют, затем в исходной точке появляется отклик.');
 const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');p.appendChild(svg);svg.setAttribute('viewBox','0 0 360 95');svg.setAttribute('class','capsule-field');svg.setAttribute('aria-label','Три связанных узла');
 for(const [a,b] of [[37,113],[113,218],[218,320]]){
  const n=doc.createElementNS(svg.namespaceURI,'line');n.setAttribute('x1',a);n.setAttribute('x2',b);n.setAttribute('y1',44);n.setAttribute('y2',44);n.setAttribute('stroke','#91b6d2');n.setAttribute('stroke-width',3);svg.appendChild(n);
 }
 for(const [i,x] of [37,113,218,320].entries()){
  const n=doc.createElementNS(svg.namespaceURI,'circle');n.setAttribute('cx',x);n.setAttribute('cy',44);n.setAttribute('r',i===0?13:9);n.setAttribute('fill',i%2?'#b9addd':'#83d0c3');svg.appendChild(n);
 }
 const pair=add(p,'div',null,'pair'),status=add(p,'p',sim.snapshot().study?'Б‑12 уже сохранён.':'Собери порядок по записям сканера.');
 const selected=[],buttons=new Map();
 for(const [v,label] of [['return','ОТКЛИК'],['pulse','ИМПУЛЬС'],['propagate','РАСПРОСТРАНЕНИЕ']]){
  const b=add(pair,'button',label);buttons.set(v,{b,label});
  b.onclick=()=>{const i=selected.indexOf(v);if(i>=0)selected.splice(i,1);else selected.push(v);for(const [k,q] of buttons){const i=selected.indexOf(k);q.b.textContent=(i<0?'':(i+1)+'. ')+q.label;}saveNode.disabled=selected.length!==3;};
 }
 const saveNode=add(p,'button','СОХРАНИТЬ Б‑12');saveNode.disabled=true;
 saveNode.onclick=()=>{if(!sim.collect(cam.position,selected)){status.textContent='Перечитай порядок отметок в журнале сканера.';return;}status.textContent='Б‑12 сохранён. В модели видно распространение сигнала. По задержке можно описать отклик, но нельзя определить, что именно передаётся. Эти узлы вымышлены.';saveNode.disabled=true;};
}
function prep(id){
 const q=sim.snapshot();open(({supplyA:'Линия резерва А',supplyB:'Линия резерва Б',cargo:'Стыковка платформы'})[id]);const p=$('logBody');
 if(!q.evidence){add(p,'p','Сначала заверши диагностику и подтверди вывод у эвакуационного терминала.');return;}
 if(q.prep.includes(id)){add(p,'p','Операция завершена. Статус сохранён.');return;}
 if(id==='cargo'&&(!q.prep.includes('supplyA')||!q.prep.includes('supplyB'))){add(p,'p','Сначала синхронизируй обе линии резервного питания.');return;}
 const aim=({supplyA:64,supplyB:42,cargo:70})[id];
 add(p,'p',id==='cargo'?'Совмести стыковочный захват с меткой на '+aim+' условных делениях. Капсулы останутся закрытыми.':'Совмести резервную линию с местным контуром: целевая метка '+aim+' условных делений.');
 const a=add(p,'input',null,'capsule-power');a.type='range';a.min=0;a.max=100;a.value=20;a.setAttribute('aria-label','Условные деления настройки');
 const note=add(p,'p','Текущее положение: 20.','capsule-flat'),go=add(p,'button',id==='cargo'?'ЗАФИКСИРОВАТЬ СТЫКОВКУ':'ПОДТВЕРДИТЬ СИНХРОНИЗАЦИЮ');go.disabled=true;
 function refresh(){const v=Number(a.value);note.textContent='Текущее положение: '+v+' / '+aim+'.';go.disabled=Math.abs(v-aim)>3;}
 a.oninput=refresh;go.onclick=()=>{if(Math.abs(Number(a.value)-aim)<=3&&sim.prepare(id,cam.position)){note.textContent='Операция подтверждена. Состояние сохранено.';go.disabled=a.disabled=true;}};
}
function terminal(){
 open('Эвакуационный терминал');const p=$('logBody'),q=sim.snapshot();
 if(q.locked){add(p,'p','Капсулы в резервном режиме. Внешний шлюз заблокирован. АТЛАС нашёл аварийный коридор к доку.');const b=add(p,'button','В АВАРИЙНЫЙ КОРИДОР');b.onclick=()=>host.location.assign('evacuation-finale.html');return;}
 if(q.scanned.length<4){
  add(p,'p','Нужны калибровка и протоколы трёх капсул. Сохранено '+q.scanned.length+' / 4.');return;
 }
 if(!q.evidence){
  add(p,'p','Какой вывод поддерживают контроль и три записи капсул?');const pair=add(p,'div',null,'pair'),status=add(p,'p','','capsule-flat');
  for(const [k,label] of [['pressure-only','Достаточно одного колебания'],['two-channels','Оба канала повторяются; капсулы нельзя вскрывать'],['all-safe','Пациентов уже можно отключить']]){
   const b=add(pair,'button',label);
   b.onclick=()=>{if(sim.conclude(k,cam.position))terminal();else status.textContent='Один канал не определяет состояние. Найди вывод, который учитывает обе записи и контроль.';};
  }return;
 }
 for(const id of E.supply){const a=add(p,'div',null,'capsule-item');add(a,'b',R.spots[id].label);add(a,'span',q.prep.includes(id)?'ГОТОВО':'ОЖИДАЕТ');}
 const b=add(p,'button','ЗАПУСТИТЬ ПОДГОТОВЛЕННЫЙ КОНТУР');b.disabled=q.prep.length<3;
 b.onclick=()=>{if(sim.lock(cam.position)){input.reset();map();}};
}
function action(){
 if(mode!=='play'||!cam)return;
 const a=sim.near(cam.position);if(!a)return;
 if(Object.hasOwn(E.channels,a.id))scanner(a.id);
 else if(E.supply.includes(a.id))prep(a.id);
 else if(a.id==='terminal')terminal();
 else if(a.id==='nodule')nodeStudy();
 else if(a.id==='blocked'){open('Аварийный выход');add($('logBody'),'p','Створка закрыта центральным контуром. АТЛАС остаётся снаружи и поддерживает связь.');}
}
$('start').onclick=begin;$('use').onclick=action;$('log').onclick=()=>{if(mode==='play')journal();};$('closeLog').onclick=begin;
const input=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause')},M,pref,{
 playing:()=>mode==='play',use:action,jump:()=>jump.launch(),charge(){},weapon(){},pause,escape(){if(['log','pause'].includes(mode))begin();else pause();}
});
if(!allowed){$('start').hidden=true;$('menuText').textContent='Подтверди человеческий сигнал после третьей арены Разлома.';}
if(sim.snapshot().locked){$('returnRoute').hidden=true;$('menuText').textContent='Капсулы сохранены, проход заблокирован. Связь с АТЛАСОМ ещё работает.';}
function goal(q){return q.locked?'terminal':!q.evidence?E.diagnostics.find(x=>!q.scanned.includes(x))??'terminal':E.supply.find(x=>!q.prep.includes(x))??'terminal';}
function map(){
 const q=sim.snapshot(),v=sim.visual(),p=cam.position,r=R.room(p.x,p.z),dest=goal(q),scan=sim.near(p),d=Math.round(Math.hypot(p.x-R.spots[dest].x,p.z-R.spots[dest].z));
 $('room').textContent=r?.name?.toUpperCase()??'ПОДЗЕМНЫЙ КОМПЛЕКС';
 $('objective').textContent=q.locked?(v.back?'Выход заблокирован. Оставайся на связи.':'Аварийный протокол · створка закрывается'):R.spots[dest].label+' · '+d+' м';
 $('progress').textContent='ДИАГНОСТИКА '+q.scanned.length+' / 4 · ПОДГОТОВКА '+q.prep.length+' / 3';
 target=scan;$('use').hidden=!scan;if(scan)$('use').textContent=(lo?'':'E · ')+scan.label;
 $('lockdown').hidden=!v.back;
 const w=minimap.canvas.width,h=minimap.canvas.height,k=1.60,x=n=>w*.5+n*k,z=n=>16+(n+107.7)*k;
 minimap.fillStyle='#1f2840';minimap.fillRect(0,0,w,h);
 for(const a of R.rooms){minimap.fillStyle='#435369';minimap.fillRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);
  minimap.strokeStyle='#7f91ac';minimap.strokeRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);}
 for(const a of R.rack){minimap.fillStyle=a.patient?'#749eac':'#8c818b';minimap.fillRect(x(a.x)-2,z(a.z)-2,4,4);}
 if(v.back){minimap.fillStyle='#e49ea0';minimap.fillRect(x(-4.2),z(-5.5)-2,8.4*k,4);}
 const a=R.spots[dest];minimap.fillStyle='#f0cca5';minimap.fillRect(x(a.x)-3.4,z(a.z)-3.4,6.8,6.8);
 minimap.save();minimap.translate(x(p.x),z(p.z));minimap.rotate(-yaw);minimap.fillStyle='#b9f1ef';minimap.beginPath();
 minimap.moveTo(0,-6.8);minimap.lineTo(5.1,5.2);minimap.lineTo(-5.1,5.2);minimap.closePath();minimap.fill();minimap.restore();
}
function move(dt,a){
 const sens=.0027*(Number(pref.sensitivity)||1);
 yaw-=a.dx*sens;pitch=Math.max(-1.26,Math.min(1.19,pitch-a.dy*sens*(pref.invert?-1:1)));cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,ox=p.x,oz=p.z,s=dt*(a.fast?6.25:4.18)/Math.max(1,Math.hypot(a.x,a.z)),
  dx=(a.x*Math.cos(yaw)-a.z*Math.sin(yaw))*s,dz=(-a.x*Math.sin(yaw)-a.z*Math.cos(yaw))*s,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16)),locked=sim.visual().back;
 for(let k=0;k<n;k++){const [x,z]=R.walk(p.x,p.z,p.x+dx/n,p.z+dz/n,.36,locked);p.x=x;p.z=z;}
 const len=Math.hypot(p.x-ox,p.z-oz),land=jump.tick(dt);p.y=1.66+R.terrain(p.x,p.z)+jump.offset+(reduced?0:bob.tick(dt,len,a.fast,jump.offset,land));
 walked+=len;if((walked>(a.fast?1.55:1.23)&&!jump.active)||land){walked=0;chime(105,56,.108,.031,'triangle');}
}
let atmosAt=0;
function frame(stamp){
 if(!renderer)return;requestAnimationFrame(frame);
 const wall=Math.max(0,(stamp-(last||stamp))/1000),dt=Math.min(.06,wall);last=stamp;
 if(!['play','log'].includes(mode)&&!dirty)return;dirty=false;now+=Math.min(.13,wall);
 if(lastReport<=now&&(queue.length||!$('subtitle').hidden))speech();
 if(mode==='log'){drawSensor(Math.min(.13,wall));return;}
 if(mode==='play'){
  const a=input.read(dt);if(mode!=='play')return;
  move(dt,a);const p=cam.position;sim.tick(Math.min(.13,wall),p);
  const q=sim.visual();
  if(q.closing&&!flash){$('damage').style.opacity=String(Math.max(0,.27-(now-age)*.06));if(!reduced&&pref.shake!==false&&Number(pref.shake)!==0)cam.rotation.z=Math.sin(now*31)*.009*Math.max(0,1.8-q.seal);}
  else $('damage').style.opacity='0';
  if(now>atmosAt){atmosAt=now+(q.locked?3.7:5.3);chime(q.locked?173:348,q.locked?141:453,.23,q.locked?.068:.023,'sine');}
  mix(q.locked?.165:.132,q.locked?501+Math.sin(now*1.2)*85:424+Math.sin(now*.63)*66);
  if(now>=paintAt){paintAt=now+.088;map();}
 }
 const q=sim.visual();atlas.pose(dt,{time:now,reduced,scan:reduced?0:.18*Math.sin(now*.91),aim:0});
 art.tick(cam,dt,q);
 if(finishPass)finishPass.draw(art.scene,cam,dt);
 else renderer.render(art.scene,cam);
}
})(window,document);
