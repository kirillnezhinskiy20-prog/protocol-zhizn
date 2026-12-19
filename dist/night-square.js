(function(host,doc){
'use strict';
const $=id=>doc.getElementById(id),R=host.EdenNightSquareRoute,T=host.THREE,M=host.EdenMotion;
const key='eden-square-01',view=$('view'),minimap=$('map').getContext('2d');
let store=null;try{store=host.localStorage}catch{}
const read=(k,f)=>{try{return JSON.parse(store?.getItem(k))??f}catch{return f}};
const previous=read('eden-nightcity-encounter-01',null),record=read(key,null),pref=read('eden-controls-and-mix',{});
const ready=previous?.format===1&&previous.data?.phase==='clear';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true,low=matchMedia('(pointer:coarse)').matches;
const sound=(()=>{try{return store?.getItem('eden-sound')!=='off'}catch{return true}})();
const durations={squareJoin:4.937,squareAtlasId:2.717,squareAtlasAlive:3.396,squareClear:4.232,squareHospital:5.904};
const rx=M.jumping(),bob=M.walkingView(),save=q=>{if(record&&record.format!==1)return;try{store?.setItem(key,JSON.stringify({format:1,data:q}));}catch{}};
let now=0,last=0,paintAt=0,redAt=0,endsAt=0,steps=0,mode='menu',soundKind=0,queue=[],target=null;
let yaw=0,pitch=0,cam,art,units,weather,sim,renderer,gun,marks,bright,blips,dirty=true,recoil=0,laserFX=[];
let audio=null,mix=null;
const soundtrack=host.EdenBreachCue.soundtrack(src=>{
 const media=new Audio(src),C=host.AudioContext||host.webkitAudioContext;
 if(!C)return media;
 try{
  audio??=new C();const s=audio.createMediaElementSource(media),g=audio.createGain();s.connect(g);g.connect(audio.destination);g.gain.value=0;
  return {play(){audio.resume().catch(()=>{});return media.play();},pause(){media.pause();},
   set loop(v){media.loop=v;},set preload(v){media.preload=v;},set currentTime(v){media.currentTime=v;},
   get volume(){return g.gain.value;},set volume(v){g.gain.setTargetAtTime(v,audio.currentTime,.075);}};
 }catch{return media;}
},2,true);
const mapRoads=[{axis:'z',at:0,width:13.9,from:-45.3,until:12},{axis:'x',at:-4.7,width:8.4,from:-26,until:28},{axis:'x',at:-39.2,width:7.6,from:-27,until:26}];
const passAudio=()=>sound&&(pref.fx??.72)>0;
function synth(id,dist=0){
 if(!audio||audio.state!=='running'||!mix||!passAudio())return;
 const [hi,lo,tone,vol,wave]=({
  pulse:[390,115,.16,.055,'triangle'],titan:[60,25,.35,.165,'triangle'],attack:[137,56,.22,.059,'sawtooth'],
  pulseAlly:[435,175,.12,.021,'triangle'],repair:[670,980,.17,.036,'sine'],hurt:[58,27,.31,.095,'triangle'],
  boots:[126,58,.087,.042,'triangle'],defeat:[70,34,.41,.074,'triangle'],aid:[760,369,.29,.059,'sine']
 })[id]||[260,110,.12,.063,'triangle'];
 const at=audio.currentTime,amp=vol/(1+Math.max(0,dist)*.22),osc=audio.createOscillator(),gain=audio.createGain();
 osc.type=wave;osc.frequency.setValueAtTime(hi,at);osc.frequency.exponentialRampToValueAtTime(lo,at+tone);
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(Math.max(.00016,amp),at+.016);gain.gain.exponentialRampToValueAtTime(.0001,at+tone);
 osc.connect(gain);gain.connect(mix);osc.start(at);osc.stop(at+tone+.01);
}
function initAudio(){
 if(!sound)return;const C=host.AudioContext||host.webkitAudioContext;if(!C)return;
 try{
  audio??=new C();audio.resume?.().catch(()=>{});
  if(mix)return;
  mix=audio.createGain();mix.gain.value=pref.fx??.76;mix.connect(audio.destination);
  if(passAudio()){
   const buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),data=buf.getChannelData(0);let q=0;
   for(let i=0;i<data.length;i++){const y=Math.random()*2-1;q=(q+y*.023)*.947;data[i]=q*1.6+y*.29;}
   const source=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=1700;
   g.gain.value=.18;source.buffer=buf;source.loop=true;source.connect(f);f.connect(g);g.connect(mix);source.start();
  }
 }catch{}
}
function voice(...ids){queue.push(...ids);if(endsAt<=now)speech();}
function speech(){
 const id=queue.shift(),o=$('subtitle');
 if(!id){o.hidden=true;return;}
 const q=host.EdenVoices.lines[id],strong=doc.createElement('b');strong.textContent=q.speaker+' · ';
 o.replaceChildren(strong,doc.createTextNode(q.text));o.hidden=(pref.subtitles===false&&sound&&pref.voice!==0&&pref.draft!==false);endsAt=now+(durations[id]??3)+.26;
 if(sound&&pref.voice!==0&&pref.draft!==false)host.EdenVoices.play(id,pref.voice??.72);
}
function meters(e){return e?Math.hypot(e.x-cam.position.x,e.z-cam.position.z):0;}
function tracer(a,b,mat,ttl=.11,w=.035){
 if(laserFX.length>(low?24:48)){art.scene.remove(laserFX[0].mesh);laserFX.shift();}
 const p=new T.Vector3(a.x,a.y,a.z),q=new T.Vector3(b.x,b.y,b.z),d=q.clone().sub(p),len=d.length();
 if(len<.08)return;
 const m=new T.Mesh(marks,mat);
 m.position.copy(p.addScaledVector(d,.5));m.scale.set(w,len,w);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
 art.scene.add(m);laserFX.push({mesh:m,ttl});
}
function event(q){
 if(q.type==='join')voice('squareJoin');
 else if(q.type==='atlas')voice('squareAtlasId','squareAtlasAlive');
 else if(q.type==='clear')voice('squareClear');
 else if(q.type==='hospital')voice('squareHospital');
 if(q.type==='pulse'){recoil=1;tracer(q.from,q.to,q.resonator?bright.gold:bright.blue,.13,q.resonator?.12:.07);synth('pulse');}
 if(q.type==='allyPulse'){tracer(q.from,q.to,bright.aqua,.093,.027);synth('pulseAlly',meters(q.from));}
 if(q.type==='repair'){tracer(q.from,q.at,bright.mint,.27,.078);synth('repair',meters(q.from));}
 if(q.type==='tell'||q.type==='strike'||q.type==='leap')synth(q.kind==='titan'?'titan':'attack',meters(q.at));
 if(q.type==='defeat')synth('defeat',meters(q.at));
 if(q.type==='aid')synth('aid');
 if(q.type==='hurt'){synth('hurt');if(!reduced){redAt=now+.34;$('damage').style.opacity='.51';}}
 if(q.type==='down')pause(true);
}
function loadWeapon(){
 gun=new T.Group();cam.add(gun);art.scene.add(cam);
 const a={dark:new T.MeshStandardMaterial({color:0x273b4d,roughness:.48,metalness:.61}),steel:new T.MeshStandardMaterial({color:0x778d9e,roughness:.48,metalness:.37}),glow:bright.blue,accent:bright.gold};
 const base=new T.BoxGeometry(1,1,1);
 function part(k,x,y,z,w,h,d){
  const m=new T.Mesh(base,a[k]);m.position.set(x,y,z);m.scale.set(w,h,d);gun.add(m);return m;
 }
 part('dark',0,.015,-.29,.165,.141,.57);part('steel',0,.105,-.30,.16,.029,.44);
 part('dark',0,.046,-.66,.139,.11,.21);part('glow',0,.066,-.767,.078,.045,.02);
 part('dark',-.045,-.11,-.44,.119,.14,.164).rotation.x=.32;
 part('steel',.022,-.19,-.17,.138,.118,.292).rotation.x=.24;
 for(const s of [-1,1]){
  part('steel',s*.088,.040,-.38,.043,.125,.31);
  part('glow',s*.114,.049,-.49,.018,.021,.12);
  for(let i=0;i<5;i++)part('dark',s*.085,.113,-.21-i*.043,.012,.026,.021);
 }
 blips={coat:part('accent',0,.098,-.48,.126,.024,.153),kits:[]};
 for(const r of R.support){
  const z=r.z,x=r.x,h=R.terrain(x,z),g=new T.Group();g.position.set(x,h+.12,z);art.scene.add(g);
  const a1=new T.Mesh(base,a.steel);a1.scale.set(.51,.21,.31);g.add(a1);
  const b=new T.Mesh(base,bright.mint);b.position.set(0,.026,.161);b.scale.set(.30,.051,.019);g.add(b);
  blips.kits.push({id:r.id,g});
 }
}
function resize(){
 if(!renderer)return;cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?1.09:1.42));renderer.setSize(innerWidth,innerHeight,false);dirty=true;
}
function restart(pos){
 const [x,z]=pos;cam.position.set(x,R.terrain(x,z)+1.66,z);yaw=pitch=0;cam.rotation.set(0,0,0,'YXZ');
 rx.reset();bob.reset();input.reset();for(const n of laserFX)art.scene.remove(n.mesh);laserFX.length=0;dirty=true;
}
function setup(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!low,alpha:false});renderer.outputEncoding=T.sRGBEncoding;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;
 cam=new T.PerspectiveCamera(73,1,.04,110);cam.rotation.order='YXZ';
 art=host.EdenNightSquareArt.mount(T,R,doc,{low,reduced});
 units=host.EdenNightSquareUnits.mount(T,art.scene,doc,{low,reduced});
 weather=host.EdenNightCityWeather.mount(T,art.scene,{...R,roads:mapRoads},doc,{low,reduced});
 sim=host.EdenNightSquareArena.mount(R,host.EdenNightCityNav,host.EdenNightCityHostile,record?.format===1?record.data:{},
  {event,checkpoint:save,playerScale:host.EdenStoryMode?.scale(),difficulty:({easy:.67,normal:1,hard:1.28})[host.EdenStoryMode?.mode(pref.difficulty)??pref.difficulty]||1});
 const lit=color=>new T.MeshBasicMaterial({color});
 marks=new T.CylinderGeometry(.062,1,1,5);
 bright={blue:lit(0x67c7ff),aqua:lit(0xb7eaff),gold:lit(0xc0adff),mint:lit(0x81edbd)};loadWeapon();
 restart(sim.reset());resize();host.addEventListener('resize',resize);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 requestAnimationFrame(frame);
}
function begin(){
 if(!ready)return;
 try{if(!art)setup();}catch(e){$('menuText').textContent='Трёхмерная сцена не запустилась на этом устройстве.';$('start').hidden=true;console.error(e);return;}
 if(mode==='down'){
  restart(sim.reset());queue=[];endsAt=0;$('subtitle').hidden=true;$('damage').style.opacity='0';
 }
 initAudio();if(sound&&pref.music!==0)soundtrack.arm();if(mix)mix.gain.setTargetAtTime(pref.fx??.73,audio.currentTime,.18);
 mode='play';$('heads').hidden=false;$('menu').removeAttribute('open');input.lock();hud();
}
function pause(down=false){
 if(mode!=='play')return;
 mode=down?'down':'pause';dirty=true;input.reset();doc.exitPointerLock?.();host.EdenVoices.stop();
 if(mix)mix.gain.setTargetAtTime(0,audio.currentTime,.16);
 $('pageTitle').textContent=down?'Костюм восстанавливается':'Пауза';
 $('menuText').textContent=down?'Следующая попытка начнётся с сохранённой боевой группы.':'Бой не продолжается на паузе.';
 $('start').textContent=down?'С КОНТРОЛЬНОЙ ТОЧКИ':'ПРОДОЛЖИТЬ';$('menu').setAttribute('open','');
}
function note(title,message){
 mode='log';input.reset();doc.exitPointerLock?.();$('logTitle').textContent=title;
 const p=doc.createElement('p');p.textContent=message;$('logBody').replaceChildren(p);$('cityLog').setAttribute('open','');$('closeLog').focus();
}
function action(){
 if(mode!=='play'||!target)return;
 if(target==='transfer'){
  host.location.assign('east-hospital.html');return;
 }
 if(sim.use(target,cam.position)&&target==='commander')note('Командир дозора','Больница восточного сектора отвечает на сигналы. Подземный переход открыт.');
}
$('start').onclick=begin;$('use').onclick=action;$('log').onclick=()=>{
 if(mode!=='play')return;const s=sim.snapshot();
 if(s.phase==='hospital')note('Сигнал больницы','Больница восточного сектора отвечает. Идите через подземный переход.');
 else note('Дозор площади',s.phase==='clear'?'Площадь удержана. У подземного перехода ждёт командир.':'Дозорные защищают проход, сервисный робот ремонтирует отряд. АТЛАС на подходе.');
};
function close(){if(mode!=='log')return;$('cityLog').removeAttribute('open');begin();}
$('closeLog').onclick=close;
const input=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause'),fire:$('fire'),focus:$('focus'),weapon:$('weapon')},M,pref,{
 playing:()=>mode==='play',use:action,jump:()=>rx.launch(),charge(){},weapon(){soundKind^=1;recoil=.41;hud();},weaponAim:()=>true,pause:()=>pause(),
 escape(){if(mode==='log')close();else if(mode==='pause'||mode==='down')begin();else pause();}
});
if(!ready){$('start').hidden=true;$('menuText').textContent='Сначала разберись с Титаном у торгового комплекса.';}
else if(record?.data?.phase==='hospital')$('start').textContent='К ПОДЗЕМНОМУ ПЕРЕХОДУ';
function move(dt,a){
 const sens=.0027*(Number(pref.sensitivity)||1);
 yaw-=a.dx*sens;pitch=Math.max(-1.22,Math.min(1.19,pitch-a.dy*sens*(pref.invert?-1:1)));cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,vx=p.x,vz=p.z,L=Math.max(1,Math.hypot(a.x,a.z)),scale=dt*(a.fast?5.81:4.05)/L;
 const dx=(a.x*Math.cos(yaw)-a.z*Math.sin(yaw))*scale,dz=(-a.x*Math.sin(yaw)-a.z*Math.cos(yaw))*scale;
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14));
 for(let k=0;k<n;k++){if(sim.walk(p.x,p.z,p.x+dx/n,p.z,.32))p.x+=dx/n;if(sim.walk(p.x,p.z,p.x,p.z+dz/n,.32))p.z+=dz/n;}
 const ds=Math.hypot(p.x-vx,p.z-vz),land=rx.tick(dt);
 p.y=1.66+R.terrain(p.x,p.z)+rx.offset+(reduced?0:bob.tick(dt,ds,a.fast,rx.offset,land));
 steps+=ds;if(steps>(a.fast?1.55:1.24)&&!rx.active||land){steps=0;synth('boots');}
}
function hud(){
 const o=sim.snapshot(),p=cam.position,people=sim.units();
 $('room').textContent=p.z<R.tunnel.z1&&Math.abs(p.x)<R.tunnel.x1?'ЗЕМЛЯ / ПОДЗЕМНЫЙ ПЕРЕХОД':R.terrain(p.x,p.z)>.7?'ЗЕМЛЯ / ВЕРХНИЙ ОБХОД':'ЗЕМЛЯ / ЦЕНТРАЛЬНАЯ ПЛОЩАДЬ';
 $('objective').textContent=o.phase==='watch'?'Подойди к обороне дозорных':o.phase==='fight'?'Удержи подземный переход':
  o.phase==='clear'?'Найди командира возле входа':'Иди в подземный переход';
 $('progress').textContent=o.phase==='fight'?'Волна '+(o.wave+1)+' / 3'+(o.wave>=1?' · АТЛАС-09 В СТРОЮ':''):'Дозорная сеть · станция 07';
 $('hp').textContent=Math.ceil(o.hp);$('battery').textContent=Math.floor(o.battery);$('weapon').textContent=soundKind?'РЕЗОНАТОР':'ИЗЛУЧАТЕЛЬ';
 const alive=people.enemies.filter(e=>e.hp>0);
 $('danger').hidden=o.phase!=='fight'||!alive.length;
 if(alive.length)$('danger').textContent=alive.some(e=>e.kind==='titan')?'ТИТАН У ПЕРЕХОДА':'АКТИВНЫЕ УГРОЗЫ: '+alive.length;
 const close=(x,z,r)=>Math.hypot(p.x-x,p.z-z)<r&&Math.abs(R.terrain(p.x,p.z)-R.terrain(x,z))<.64;
 target=null;
 if(['clear','hospital'].includes(o.phase)&&close(...R.commander,2.4))target='commander';
 if(o.phase==='hospital'&&close(...R.egress,2.4))target='transfer';
 for(const q of R.support)if(!target&&!o.used.includes(q.id)&&o.hp<96&&close(q.x,q.z,1.76))target=q.id;
 $('use').hidden=!target;if(target)$('use').textContent=(low?'':'E · ')+(target==='commander'?'ГОВОРИТЬ С КОМАНДИРОМ':target==='transfer'?'ВОЙТИ В БОЛЬНИЦУ':'ВЗЯТЬ АПТЕЧКУ');
 for(const a of blips.kits)a.g.visible=!o.used.includes(a.id);
 if(!minimap)return;
 const w=minimap.canvas.width,h=minimap.canvas.height,k=2.68,x=v=>w*.5+v*k,z=v=>14+(v+66)*k;
 minimap.fillStyle='#102131';minimap.fillRect(0,0,w,h);
 for(const q of R.walls.concat(R.cover)){minimap.fillStyle='#405669';minimap.fillRect(x(q.x-q.w*.5),z(q.z-q.d*.5),q.w*k,q.d*k);}
 for(const s of R.stairs){minimap.fillStyle='#2e596a';minimap.fillRect(x(s.x0),z(s.z0),(s.x1-s.x0)*k,(s.z1-s.z0)*k);}
 const t=R.tunnel;minimap.fillStyle='#293e51';minimap.fillRect(x(t.x0),z(t.z0),(t.x1-t.x0)*k,(t.z1-t.z0)*k);
 for(const unit of people.allies.concat(alive)){
  minimap.fillStyle=unit.kind==='atlas'?'#d7e6ff':people.allies.includes(unit)?'#81dfd2':'#ffa18d';
  minimap.beginPath();minimap.arc(x(unit.x),z(unit.z),unit.kind==='atlas'?4.2:3.1,0,Math.PI*2);minimap.fill();
 }
 const goal=o.phase==='watch'?R.entry:o.phase==='clear'?R.commander:o.phase==='hospital'?R.egress:null;
 if(goal){minimap.fillStyle='#f7c487';minimap.fillRect(x(goal[0])-3.5,z(goal[1])-3.5,7,7);}
 minimap.save();minimap.translate(x(p.x),z(p.z));minimap.rotate(-yaw);minimap.fillStyle='#c8faff';minimap.beginPath();minimap.moveTo(0,-8);minimap.lineTo(5,5);minimap.lineTo(-5,5);minimap.closePath();minimap.fill();minimap.restore();
}
const iv=new T.Vector3();
function frame(stamp){
 if(!art)return;requestAnimationFrame(frame);const dt=Math.min(.058,Math.max(0,(stamp-(last||stamp))/1000));last=stamp;
 soundtrack.tick(dt,sim.pressure(),pref.music??.62,mode==='play'&&sound&&sim.snapshot().phase==='fight'&&sim.pressure()>0);
 if(mode!=='play'&&!dirty)return;dirty=false;
 if(mode==='play'){
  now+=dt;
  const a=input.read(dt);if(mode!=='play')return;move(dt,a);sim.tick(dt,cam.position);
  if(mode!=='play')return;
  if(a.fire){cam.updateMatrixWorld(true);cam.getWorldDirection(iv);sim.fire(cam.position,iv,soundKind===1);}
  if(now>=endsAt&&(queue.length||!$('subtitle').hidden))speech();
  if(now>=redAt)$('damage').style.opacity='0';
  if(now>=paintAt){paintAt=now+.10;hud();}
  const s=sim.snapshot();gun.visible=s.phase==='fight';
  recoil=Math.max(0,recoil-dt*6.7);gun.position.set(a.aim?.086:.30,-.268+(reduced?0:Math.sin(now*6.7)*.006),-.52+recoil*.089);
  gun.rotation.x=reduced?0:-.12*recoil;blips.coat.visible=!!soundKind;
  for(let i=laserFX.length-1;i>=0;i--){const o=laserFX[i];o.ttl-=dt;if(o.ttl<=0){art.scene.remove(o.mesh);laserFX.splice(i,1);}}
  const p=cam.position;weather.tick(dt,p,now,p.z<R.tunnel.z1&&Math.abs(p.x)<R.tunnel.x1);
 }
 units.update(sim.units(),now);art.tick(cam,now,{open:['clear','hospital'].includes(sim.snapshot().phase),dt});renderer.render(art.scene,cam);
}
})(window,document);
