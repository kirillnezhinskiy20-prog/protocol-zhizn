(function(host,doc){
'use strict';
const $=id=>doc.getElementById(id),R=host.EdenEastHospitalRoute,S=host.EdenEastHospitalStudy,T=host.THREE,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,f)=>{try{return JSON.parse(storage?.getItem(k))??f}catch{return f}};
const key='eden-hospital-01',square=read('eden-square-01',null),record=read(key,null),pref=read('eden-controls-and-mix',{});
const ready=square?.format===1&&square.data?.phase==='hospital';
const sound=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const low=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true;
const view=$('view'),minimap=$('map').getContext('2d'),jump=M.jumping(),bob=M.walkingView();
const voiceSec={hospitalConclusion:7.34,hospitalExit:4.545,hospitalExperiment:5.512,hospitalHuman:4.571,hospitalScanner:5.669,hospitalWelcome:4.101};
const saves=q=>{if(record&&record.format!==1)return;try{storage?.setItem(key,JSON.stringify({format:1,data:q}));}catch{}};
const progress=S.progress(record?.format===1?record.data:null,{checkpoint:saves,event});
const nums={iris:0,scope:1,archive:2,kit:3,scanner:4,exit:5,scanWard:6,scanDiag:7,scanArt:8};
const labels={
 iris:'ОБРАТИТЬСЯ К ИРИС-04',scope:'СРАВНИТЬ КЛЕТКИ',archive:'ВЗЯТЬ АРХИВНЫЙ ОБРАЗЕЦ Б-08',kit:'ВЗЯТЬ АПТЕЧКУ',
 scanner:'ПОЛУЧИТЬ НАУЧНЫЙ СКАНЕР',exit:'ОТПРАВИТЬСЯ НА БАЗУ «МАЯК»',
 scanWard:'СКАНИРОВАТЬ СТАТУС ПАЛАТЫ',scanDiag:'СКАНИРОВАТЬ ПАНЕЛЬ',scanArt:'СКАНИРОВАТЬ АРХИВНЫЙ МАРКЕР'
};
let mode='menu',now=0,last=0,paintAt=0,endsAt=0,yaw=0,pitch=0,steps=0,irisAt=0,irisMove=0,meetAt=0,armScanner=false,
 target=null,renderer,cam,art,iris,irisPose,props,panel=null,dirty=true,queue=[],audio=null,machine=null;
function play(...lines){queue.push(...lines);if(endsAt<=now)speech();}
function speech(){
 const id=queue.shift(),o=$('subtitle');
 if(!id){o.hidden=true;return;}
 const data=host.EdenVoices.lines[id],b=doc.createElement('b');b.textContent=data.speaker+' · ';
 o.replaceChildren(b,doc.createTextNode(data.text));o.hidden=(pref.subtitles===false&&sound&&pref.voice!==0&&pref.draft!==false);endsAt=now+(voiceSec[id]||4)+.27;
 if(sound&&pref.voice!==0&&pref.draft!==false)host.EdenVoices.play(id,pref.voice??.73);
}
function getSound(){
 if(!sound||pref.fx===0)return;
 const C=host.AudioContext||host.webkitAudioContext;if(!C)return;
 try{
  audio??=new C();audio.resume?.().catch(()=>{});
  if(machine)return;
  machine=audio.createGain();machine.gain.value=(pref.fx??.73)*.095;machine.connect(audio.destination);
  let b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),v=b.getChannelData(0),val=0;
  for(let i=0;i<v.length;i++){val=(val+(Math.random()*2-1)*.025)*.953;v[i]=val*2.9;}
  const noise=audio.createBufferSource(),f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=614;
  noise.buffer=b;noise.loop=true;noise.connect(f);f.connect(machine);noise.start();
 }catch{}
}
function fx(hi=433,lo=610,t=.175,amount=.11){
 if(!audio||audio.state!=='running')return;
 const [x,o,v]=[audio.currentTime,audio.createOscillator(),audio.createGain()];
 o.type='sine';o.frequency.setValueAtTime(hi,x);o.frequency.exponentialRampToValueAtTime(lo,x+t);
 v.gain.setValueAtTime(.0001,x);v.gain.exponentialRampToValueAtTime(Math.max(.00015,amount*(pref.fx??.67)),x+.019);v.gain.exponentialRampToValueAtTime(.0001,x+t);
 o.connect(v);v.connect(audio.destination);o.start();o.stop(x+t+.013);
}
function event(q){
 if(q.type==='seen'){meetAt=now+11.1;play('hospitalWelcome','hospitalHuman','hospitalExperiment');}
 if(q.type==='compared'){play('hospitalConclusion');fx(570,760,.30,.083);}
 if(q.type==='scanner'){play('hospitalScanner');fx(630,790,.22,.07);}
 if(q.type==='outgoing')play('hospitalExit');
 if(['kit','artifact','scan'].includes(q.type))fx(448,732,.22,.07);
}
function resize(){
 if(!renderer)return;cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?1.09:1.44));
 renderer.setSize(innerWidth,innerHeight,false);dirty=true;
}
function makeProps(){
 const q=new Map(),g=new T.BoxGeometry(1,1,1),radial=new T.TorusGeometry(.23,.021,7,24),
  crystal=new T.IcosahedronGeometry(.16,1),shell=new T.MeshStandardMaterial({color:0x9dbcd0,roughness:.43,metalness:.29}),
  mint=new T.MeshBasicMaterial({color:0x86e5cd}),azure=new T.MeshBasicMaterial({color:0x82c9f8}),purple=new T.MeshStandardMaterial({color:0xaf8ed0,roughness:.29,metalness:.29,emissive:0x4e366c,emissiveIntensity:.31});
 function mesh(p,geo,mat,x,y,z,w=1,h=1,d=1){
  const n=new T.Mesh(geo,mat);n.position.set(x,y,z);n.scale.set(w,h,d);p.add(n);return n;
 }
 for(const id of ['kit','scanner','archive','scanWard','scanDiag','scanArt']){
  const loc=R.interaction[id],o=new T.Group();o.position.set(loc[0],id==='archive'?1.04:id.startsWith('scan')?1.29:.97,loc[1]);art.scene.add(o);
  if(id==='kit'){mesh(o,g,shell,0,.01,0,.39,.18,.28);mesh(o,g,mint,0,.097,0,.095,.028,.22);mesh(o,g,mint,0,.095,0,.22,.026,.072);}
  else if(id==='scanner'){mesh(o,g,shell,0,.025,0,.31,.16,.22);mesh(o,g,azure,0,.104,0,.25,.021,.168);}
  else if(id==='archive'){mesh(o,g,shell,0,-.13,0,.45,.17,.46);mesh(o,crystal,purple,0,.13,0,1.43,1.19,1.43);}
  else{const kk=mesh(o,radial,mint,0,.075,0);kk.rotation.x=-Math.PI*.5;}
  q.set(id,o);
 }
 return q;
}
function setup(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!low,alpha:false});renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
 cam=new T.PerspectiveCamera(73,1,.045,88);cam.rotation.order='YXZ';
 art=host.EdenEastHospitalArt.mount(T,R,doc,{low,reduced});
 iris=host.EdenIris04.mount(T,doc,art.scene,{low,reduced});irisPose={x:R.iris[0][0],z:R.iris[0][1],yaw:0};
 props=makeProps();
 const s=progress.snapshot(),spot=s.outgoing?[.33,-43.1]:s.compared?[10.73,-26.91]:R.spawn;
 cam.position.set(spot[0],1.66,spot[1]);
 resize();host.addEventListener('resize',resize);doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 requestAnimationFrame(frame);
}
function begin(){
 if(!ready)return;
 try{if(!art)setup();}catch(e){$('menuText').textContent='Трёхмерная больница не запустилась на этом устройстве.';$('start').hidden=true;console.error(e);return;}
 getSound();if(machine)machine.gain.setTargetAtTime((pref.fx??.73)*.095,audio.currentTime,.25);
 mode='play';input.reset();$('heads').hidden=false;$('menu').removeAttribute('open');input.lock();hud();
}
function pause(){
 if(mode!=='play')return;
 mode='pause';input.reset();doc.exitPointerLock?.();dirty=true;
 if(machine)machine.gain.setTargetAtTime(0,audio.currentTime,.24);
 host.EdenVoices.stop();$('pageTitle').textContent='Пауза';$('menuText').textContent='Записи исследования и найденные предметы сохранены.';
 $('start').textContent='ПРОДОЛЖИТЬ';$('menu').setAttribute('open','');
}
function open(title){
 mode='log';input.reset();doc.exitPointerLock?.();$('logTitle').textContent=title;
 $('logBody').replaceChildren();$('cityLog').setAttribute('open','');
}
function note(title,message){
 open(title);const p=doc.createElement('p');p.textContent=message;$('logBody').appendChild(p);$('closeLog').focus();
}
function manuscript(){
 open('Медицинский журнал');const q=progress.snapshot(),blocks=[];
 if(q.seen)blocks.push(['ИРИС-04','Допуск в биологическую лабораторию открыт.']);
 if(q.compared)blocks.push(['Сравнение клеток','По строению одной клетки нельзя определить вид. Вымышленная архивная сверка не подтвердила человеческое происхождение образца Н.']);
 if(q.artifact)blocks.push(['Б-08 · Архивный генетический фрагмент','ДНК несёт наследственную информацию. Б-08 — вымышленный игровой образец, без опубликованной последовательности или реальной диагностики.']);
 if(q.kit)blocks.push(['Медицинский комплект','Получен. Помощь отмечена в экипировке для следующих глав.']);
 for(const id of q.scans)blocks.push([S.scans[id].name,S.scans[id].text]);
 if(!blocks.length)blocks.push(['Приёмная','Обратись к медицинскому роботу за стойкой.']);
 for(const [name,value] of blocks){
  const p=doc.createElement('p'),strong=doc.createElement('b');strong.textContent=name+' · ';p.append(strong,doc.createTextNode(value));$('logBody').appendChild(p);
 }
}
function action(){
 if(mode!=='play'||!target)return;
 if(target==='iris'){
  const st=progress.snapshot();
  progress.enter(true);
  if(st.seen)note('ИРИС-04',st.compared?'Сравнение завершено. Комплект и сканер на стойке в приёмной.':'Сравни три учебных образца в биолаборатории.');
  return;
 }
 if(target==='scope'){
  const stage=progress.start();if(!stage)return;
  open('Сравнение клеток');panel=host.EdenEastHospitalPanel.mount(T,doc,$('logBody'),stage,{commit:()=>{progress.commit();},reduced});return;
 }
 if(target==='archive'&&progress.claim('artifact',true)){
  note('Б-08 · Архивный генетический фрагмент','ДНК несёт наследственную информацию. Игровая находка вымышленная; цвет архивного маркера не служит медицинским тестом.');return;
 }
 if(target==='kit'||target==='scanner'){progress.claim(target,true);hud();return;}
 if(target==='exit'&&progress.exit(true)){
  host.location.assign('mayak-base.html');return;
 }
 if(target.startsWith('scan')&&armScanner){
  const q=progress.scan(target,true);if(q)note(q.name,q.text);
 }
}
function scanToggle(){
 if(!progress.snapshot().scanner)return;
 armScanner=!armScanner;$('scanner').setAttribute('aria-pressed',String(armScanner));$('heads').classList.toggle('scan',armScanner);fx(armScanner?430:596,armScanner?596:430,.11,.08);hud();
}
function closeLog(){if(mode!=='log')return;panel?.dispose();panel=null;$('cityLog').removeAttribute('open');begin();}
$('start').onclick=begin;$('use').onclick=action;$('scanner').onclick=scanToggle;$('closeLog').onclick=closeLog;
$('log').onclick=()=>{if(mode==='play')manuscript();};
const input=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause')},M,pref,{
 playing:()=>mode==='play',use:action,jump:()=>jump.launch(),charge(){},weapon:scanToggle,weaponAim:()=>false,pause,escape(){
  if(mode==='log')closeLog();else if(mode==='pause')begin();else pause();
 }
});
if(!ready){$('start').hidden=true;$('menuText').textContent='Медицинская станция открывается после разговора с командиром дозора на площади.';}
else if(record?.data?.outgoing)$('start').textContent='ВЕРНУТЬСЯ В БОЛЬНИЦУ';
function move(dt,a){
 const sens=.0027*(Number(pref.sensitivity)||1);
 yaw-=a.dx*sens;pitch=Math.max(-1.22,Math.min(1.19,pitch-a.dy*sens*(pref.invert?-1:1)));cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,vx=p.x,vz=p.z,L=Math.max(1,Math.hypot(a.x,a.z)),scale=dt*(a.fast?5.4:3.6)/L;
 const dx=(a.x*Math.cos(yaw)-a.z*Math.sin(yaw))*scale,dz=(-a.x*Math.sin(yaw)-a.z*Math.cos(yaw))*scale,open=progress.snapshot().compared;
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14));
 for(let k=0;k<n;k++){
  if(R.pass(p.x+dx/n,p.z,.32,open))p.x+=dx/n;
  if(R.pass(p.x,p.z+dz/n,.32,open))p.z+=dz/n;
 }
 const ds=Math.hypot(p.x-vx,p.z-vz),land=jump.tick(dt);p.y=1.66+jump.offset+(reduced?0:bob.tick(dt,ds,a.fast,jump.offset,land));
 steps+=ds;if(steps>(a.fast?1.52:1.16)&&!jump.active||land){steps=0;fx(99,49,.09,.063);}
}
function robot(dt,st){
 const o=irisPose,p=cam.position,wait=!st.seen||now<meetAt,scanning=st.seen&&now<meetAt-5.3;
 let speed=0,theta=o.yaw;
 if(wait){theta=Math.atan2(p.x-o.x,p.z-o.z);}
 else{
  const path=R.iris,a=path[irisAt%path.length],dx=a[0]-o.x,dz=a[1]-o.z,gap=Math.hypot(dx,dz);
  if(gap<.08){irisMove+=dt;if(irisMove>1.18){irisMove=0;irisAt++;}}
  else{
   speed=1.46;const step=Math.min(gap,dt*speed)/gap;
   const x=o.x+dx*step,z=o.z+dz*step;
   if(R.pass(x,z,.44,true)){o.x=x;o.z=z;}
   theta=Math.atan2(dx,dz);
  }
 }
 const turn=Math.atan2(Math.sin(theta-o.yaw),Math.cos(theta-o.yaw));o.yaw+=Math.max(-3.6*dt,Math.min(3.6*dt,turn));
 iris.pose({...o,speed,clock:now,inspecting:scanning||!wait&&speed===0,scanning});
}
function hud(){
 const o=progress.snapshot(),p=cam.position,rm=R.area(p.x,p.z);
 $('room').textContent='ЗЕМЛЯ / '+(rm?.label??'ВОСТОЧНАЯ БОЛЬНИЦА').toUpperCase();
 $('objective').textContent=!o.seen?'Поговори с ИРИС-04 в приёмной':!o.compared?'Сравни три образца в биолаборатории':!o.scanner||!o.kit?'Возьми аптечку и сканер на стойке':'Осмотри архив или пройди к техническому выходу';
 $('progress').textContent=o.artifact?'Б-08 В ЖУРНАЛЕ':o.scanner?'СКАНЕР ГОТОВ':'ВОСТОЧНЫЙ СЕКТОР · ОТКРЫТ';
 $('scanner').hidden=!o.scanner;
 target=null;let best=2.12;
 for(const [id,q] of Object.entries(R.interaction)){
  if(id==='scope'&&!o.seen||id==='archive'&&(!o.compared||o.artifact)||id==='exit'&&(!o.scanner||!o.kit)||['kit','scanner'].includes(id)&&(!o.compared||o[id])||
     id.startsWith('scan')&&(!o.scanner||!armScanner))continue;
  const n=Math.hypot(q[0]-p.x,q[1]-p.z);
  if(n<best){best=n;target=id;}
 }
 $('use').hidden=!target;if(target)$('use').textContent=(low?'':'E · ')+labels[target];
 for(const [id,g] of props){
  g.visible=id==='archive'?o.compared&&!o.artifact:id.startsWith('scan')?o.scanner&&armScanner:o.compared&&!o[id];
 }
 if(!minimap)return;
 const w=minimap.canvas.width,h=minimap.canvas.height,k=3.55,x=n=>w*.5+n*k,z=n=>13+(n+47.7)*k;
 minimap.fillStyle='#0d202f';minimap.fillRect(0,0,w,h);
 for(const q of R.rooms){minimap.fillStyle='#466174';minimap.fillRect(x(q.x0),z(q.z0),(q.x1-q.x0)*k,(q.z1-q.z0)*k);minimap.strokeStyle='#7faeba';minimap.strokeRect(x(q.x0),z(q.z0),(q.x1-q.x0)*k,(q.z1-q.z0)*k);}
 const gh=!o.seen?R.interaction.iris:!o.compared?R.interaction.scope:!o.kit?R.interaction.kit:!o.scanner?R.interaction.scanner:R.interaction.exit;
 minimap.fillStyle='#ffe3a2';minimap.fillRect(x(gh[0])-4,z(gh[1])-4,8,8);
 minimap.fillStyle='#a7f6ec';minimap.beginPath();minimap.arc(x(irisPose.x),z(irisPose.z),3.7,0,7);minimap.fill();
 minimap.save();minimap.translate(x(p.x),z(p.z));minimap.rotate(-yaw);minimap.fillStyle='#dafffc';minimap.beginPath();minimap.moveTo(0,-8);minimap.lineTo(5,5);minimap.lineTo(-5,5);minimap.closePath();minimap.fill();minimap.restore();
}
function frame(stamp){
 if(!art)return;requestAnimationFrame(frame);const dt=Math.min(.056,Math.max(0,(stamp-(last||stamp))/1000));last=stamp;
 if(mode==='log'){
  now+=dt;
  if(now>=endsAt&&(queue.length||!$('subtitle').hidden))speech();
  return;
 }
 if(mode!=='play'&&!dirty)return;dirty=false;
 if(mode==='play'){
  now+=dt;const ax=input.read(dt);if(mode!=='play')return;move(dt,ax);robot(dt,progress.snapshot());
  if(now>=endsAt&&(queue.length||!$('subtitle').hidden))speech();
  if(now>=paintAt){paintAt=now+.10;hud();}
  if(!reduced)for(const [id,a] of props)if(id.startsWith('scan'))a.rotation.y=now*.89;
 }
 art.tick(cam,now,{archive:progress.snapshot().compared,dt});renderer.render(art.scene,cam);
}
})(window,document);
