(function(host,doc){
'use strict';
const $=n=>doc.getElementById(n),R=host.EdenMayakEpilogueRoute,E=host.EdenMayakEpilogueState,T=host.THREE,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,f)=>{try{return JSON.parse(storage?.getItem(k))??f}catch{return f}};
const pref=read('eden-controls-and-mix',{}),prior=read('eden-evacuation-finale-01',null),key='eden-mayak-epilogue-01',rec=read(key,null);
const allowed=prior?.format===1&&(prior.data?.returned===true||prior.data?.phase==='returned');
const sound=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const lo=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true,
 flash=reduced||pref.flashes===false||pref.flash===false;
const view=$('view'),minimap=$('map').getContext('2d'),jump=M.jumping(),bob=M.walkingView();
let mode='menu',cam,renderer,art,atlas,dirty=true,last=0,now=0,yaw=0,pitch=0,paintAt=0,target=null,walked=0,lastReport=0,sensor=null,age=0;
let ctx,wind,filt,ambience,queue=[];
const duration={"mayakEndAtlas": 6.43, "mayakEndEvaSeven": 5.49, "mayakEndUnknown": 8.33, "mayakEndSeven": 2.22, "mayakEndVector": 7.68, "mayakEndVectorSignal": 6.5, "mayakEndTraces": 6.3, "mayakEndSignal": 6.01, "mayakEndNew": 5.9, "mayakEndChannel": 6.11, "mayakEndWelcome": 7.26, "mayakEndIris": 4.96, "mayakEndArchive": 6.95, "mayakEndComplete": 5.75};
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
 if(k==='manifest')line('mayakEndAtlas','mayakEndIris');
 if(k==='seventh'){queue=[];lastReport=now;line('mayakEndSeven','mayakEndEvaSeven','mayakEndVector');}
 if(k==='signal'){if(a==='south')line('mayakEndUnknown');if(a==='relay')line('mayakEndChannel');if(a==='cuts')chime(475,237,.33,.041,'triangle');}
 if(k==='finale'){queue=[];lastReport=now;if(!host.EdenReel?.play('signal',{renderer,ctx,pref,sound,low:lo,calm:reduced,done(){input.reset();last=0;dirty=true}}))line('mayakEndSignal','mayakEndVectorSignal','mayakEndComplete');chime(288,530,1.3,.062);}
 if(k==='award')chime(460,724,.33,.066);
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
 art=host.EdenMayakEpilogueArt.mount(T,R,E,doc,{low:lo,reduced,base:host.EdenCapsuleComplexArt,irisFactory:host.EdenIris04,vectorFactory:host.EdenMayakVectorArt,atlasFactory:host.EdenAtlas});art.scene.add(cam);
 const q=sim.snapshot(),p=q.done?R.free:R.spawn;
 cam.position.set(p[0],R.terrain(...p)+1.66,p[1]);resize();
 host.addEventListener('resize',resize);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 requestAnimationFrame(frame);
}
function begin(){
 if(!allowed)return;
 try{if(!renderer)setup();}catch(e){$('menuText').textContent='Не удалось запустить трёхмерную сцену.';console.error(e);return;}
 getSound();
 if(mode==='menu'&&!sim.snapshot().manifest&&!host.EdenReel?.play('protocol',{renderer,ctx,pref,sound,low:lo,calm:reduced,done(){input.reset();last=0;dirty=true}}))line('mayakEndWelcome');
 mode='play';input.reset();$('heads').hidden=false;$('menu').removeAttribute('open');$('cityLog').removeAttribute('open');map();mix(.18,425);
 sensor=null;if(!lo&&!host.EdenReel?.active)input.lock();
}
function pause(){
 if(host.EdenReel?.active)return;
 if(mode!=='play')return;mode='pause';input.reset();doc.exitPointerLock?.();dirty=true;host.EdenVoices.stop();mix(0,320);
 $('pageTitle').textContent='Пауза';$('menuText').textContent=sim.snapshot().done?'Акт I завершён. База и научные маршруты открыты.':'Ведомость, запись пациента и состояние приёмника сохранены.';
 $('start').textContent='ПРОДОЛЖИТЬ';$('menu').setAttribute('open','');
}
function open(text){
 if(cam)map();
 mode='log';input.reset();doc.exitPointerLock?.();$('logTitle').textContent=text;
 $('logBody').replaceChildren();$('cityLog').setAttribute('open','');dirty=true;mix(.095,400);sensor=null;
}
function add(parent,k,t,cls){
 const e=doc.createElement(k);if(t)e.textContent=t;if(cls)e.className=cls;parent.appendChild(e);return e;
}
function link(p,title,url){const a=add(p,'a',title,'button');a.href=url;return a;}
function owned(){
 const valid=k=>{const a=read(k,null);return a?.format===1?a.data??{}:{};};
 const pro=read('eden-checkpoint-2089',{}),base=valid('eden-mayak-base-01'),research=valid('eden-genesis-research-01'),res=valid('eden-resonance-01'),city=valid('eden-nightcity-encounter-01'),h=valid('eden-hospital-01'),mayak=valid('eden-mayak-defence-01');
 const q=[
  [pro.firstTissue,'Б-01'],[pro.cellComplete,'Б-02'],[research.done?.includes('membrane'),'Б-03'],[city.items?.includes('shell'),'Б-05'],
  [research.done?.includes('bio'),'Б-07'],[h.artifact,'Б-08'],[research.sample,'Б-10'],[res.found,'С-01'],
  [mayak.awards?.includes('C02'),'С-02'],[city.items?.includes('mineral'),'С-04'],[mayak.awards?.includes('C05'),'С-05'],[pro.filterTrial,'С-08'],[research.done?.includes('crystal'),'С-11']
 ].filter(x=>x[0]===true).map(x=>x[1]);
 for(const key of ['eden-other-world-01','eden-echo-arenas-01','eden-capsule-complex-01','eden-evacuation-finale-01']){
  const a=valid(key).artifacts;if(Array.isArray(a))q.push(...a);
 }
 if(Array.isArray(base.artifacts))q.push(...base.artifacts);
 q.push(...sim.snapshot().awards);return new Set(q.filter(k=>Object.hasOwn(E.catalog,k)));
}
function journal(){
 open('Журнал «Маяка»');const p=$('logBody'),q=sim.snapshot();
 add(p,'p','Доставлено 30 капсул с живыми людьми. Судьба остальных пропавших пока неизвестна.');
 add(p,'p',q.done?'Акт I завершён. Сигнал Антарктиды записан.':'Сверь ведомость, проверь капсулу С‑07 и записи глобальных антенн.');
 const n=elPair(p);link(n,'Основная база','mayak-base.html');link(n,'Архив кампании','act-one-guide.html');
}
function elPair(p){return add(p,'div',null,'pair');}
function manifest(){
 open('ИРИС‑04 · Ведомость эвакуации');const p=$('logBody');
 add(p,'p','Три партии закрытых капсул доставлены без потери жизнеобеспечения. Ведомость: 30 из 30. Это только найденные пациенты.');
 if(!sim.snapshot().manifest){const b=add(p,'button','ПОДТВЕРДИТЬ ВЕДОМОСТЬ');b.onclick=()=>{if(sim.manifest(cam.position))manifest();};}
 else add(p,'p','Ведомость подтверждена. В наблюдательной С‑07 пациент подал голосовой сигнал.');
}
function seventh(){
 open('Капсула С‑07');const p=$('logBody'),q=sim.snapshot();
 if(!q.manifest){add(p,'p','Сначала подтверди у ИРИС‑04 ведомость прибывших капсул.');return;}
 if(q.seventh){add(p,'p','Записано: «Седьмой?.. Ты слышишь?»');add(p,'p','Вектор просит сохранить запись и не вмешиваться. Дальний приёмник получил новый сигнал.');return;}
 add(p,'p','Пациент прерывает сон и пытается заговорить. Герметичность капсулы не нарушена.');
 const b=add(p,'button','ПРОСЛУШАТЬ СИГНАЛ ПАЦИЕНТА');
 b.onclick=()=>{if(sim.wake(cam.position))seventh();};
}
function signal(){
 open('Глобальный монитор «Маяка»');const p=$('logBody'),q=sim.snapshot();
 if(!q.seventh){add(p,'p','Проверь запись пациента С‑07. Дальний приём пока не сверён.');return;}
 if(q.done){
  add(p,'h3','АКТ I ЗАВЕРШЁН');add(p,'p','Две независимые записи указывают на Антарктику. Станция не подтверждена, на карте есть другие аномалии. Маршрут не открыт.');
  add(p,'p','«Маяк» остаётся открытым. Возвращайся в лаборатории, к снабжению или к предыдущим контрольным точкам.');
  const n=elPair(p);link(n,'Продолжить на «Маяке»','mayak-base.html');link(n,'Журнал Акта I','act-one-guide.html');return;
 }
 add(p,'p','Сравни три записи и отметь источник, который независимо подтверждают две антенны.');
 const trace=add(p,'canvas',null,'capsule-wave');trace.width=630;trace.height=124;trace.setAttribute('aria-label','Осциллограмма дальней связи');
 function graph(index){
  const c=trace.getContext('2d');c.fillStyle='#182a3b';c.fillRect(0,0,630,124);c.strokeStyle='#36556b';c.lineWidth=1;
  for(let i=20;i<630;i+=28){c.beginPath();c.moveTo(i,8);c.lineTo(i,120);c.stroke();}
  c.fillStyle='#a1d1dc';c.font='13px monospace';c.fillText(index<0?'ОЖИДАНИЕ ЗАПИСИ':E.notes[index].name,13,16);
  c.beginPath();c.strokeStyle='#d2b2e8';c.lineWidth=2;
  for(let i=8;i<622;i+=2){const y=65+(index<0?0:index===2?11*Math.sin(i*.22)*Math.cos(i*.79):27*Math.sin(i*(index===0?.077:.079))*Math.sin(i*.009)**4)+3*Math.sin(i*1.41);if(i===8)c.moveTo(i,y);else c.lineTo(i,y);}c.stroke();
 }
 graph(-1);
 const buttons=elPair(p),results=add(p,'div'),feedback=add(p,'p','','capsule-flat'),answer=elPair(p);
 function show(){
  results.replaceChildren();
  for(const n of E.notes)if(sim.snapshot().list.includes(n.key)){
   const box=add(results,'div',null,'capsule-item');add(box,'b',n.name);add(box,'span','Азимут '+n.az+'° · '+n.info);
  }
  for(const b of answer.children)b.disabled=sim.snapshot().list.length!==3;
 }
 E.notes.forEach((n,i)=>{const b=add(buttons,'button',n.name);b.onclick=()=>{sim.listen(cam.position,n.key);graph(i);show();};});
 for(const [id,title] of [['polar-night','Неизвестный северный ретранслятор'],['antarctica','Антарктида'],['ocean','Океанская станция']]){
  const b=add(answer,'button',title);b.onclick=()=>{if(sim.finish(cam.position,id))signal();else feedback.textContent='Сопоставь две записи сигнала и исключи шумовой отсчёт.';};
 }
 show();
}
function catalog(){
 open('Научный архив · '+owned().size+' / 24');const p=$('logBody'),q=sim.snapshot();
 add(p,'p',q.done?'Результаты исследований хранятся отдельно от медицинских данных. Найденные образцы доступны, остальные можно изучить здесь или на старых маршрутах.':'Расширенные лабораторные записи открываются после проверки глобального сигнала.');
 const have=owned();
 if(q.done){const tools=elPair(p);for(const [id,a] of Object.entries(E.extra)){const b=add(tools,'button',id+' · '+a.title+(have.has(id)?' ✓':''));b.onclick=()=>experiment(id);}}
 for(const [id,title] of Object.entries(E.catalog)){
  const a=add(p,'div',null,'capsule-item');add(a,'b',id+' · '+title);add(a,'span',have.has(id)?'СОДЕРЖИТСЯ':'ЕЩЁ НЕ НАЙДЕН');
 }
}
function experiment(id){
 const a=E.extra[id],have=owned();open(id+' · '+a.title);const p=$('logBody'),seen=[];
 add(p,'p',a.field+'. Сними две виртуальные записи и сравни их.');
 if(have.has(id))add(p,'p',a.fact+' Образец уже сохранён.');
 const measure=elPair(p),res=add(p,'div'),note=add(p,'p','','capsule-flat'),answers=elPair(p);
 for(const [i,t] of a.lines.entries()){const b=add(measure,'button','ЗАМЕР '+(i+1));b.onclick=()=>{if(!seen.includes(i)){seen.push(i);add(res,'p',t);chime(324+i*25,551+i*39,.28,.051);}for(const n of answers.children)n.disabled=seen.length!==2;};}
 for(const [i,label] of a.options.entries()){
  const b=add(answers,'button',label);b.disabled=true;b.onclick=()=>{
   if(!sim.research(cam.position,id,i,seen)){note.textContent='Этот вывод не подтверждается записями. Сравни оба замера.';return;}
   note.textContent=id+' сохранён. '+a.fact;for(const x of answers.children)x.disabled=true;
  };
 }
 const b=add(p,'button','В АРХИВ');b.onclick=catalog;
}
function action(){
 if(mode!=='play'||!cam)return;
 const a=sim.near(cam.position);if(!a)return;
 if(a.id==='iris')manifest();
 if(a.id==='seventh')seventh();
 if(a.id==='signal')signal();
 if(a.id==='archive')catalog();
 if(a.id==='exit'){
  open('Основная часть «Маяка»');const p=$('logBody');
  add(p,'p','Лаборатории, снабжение и транспортный зал открыты. Прогресс эпилога сохранён.');link(p,'В ОСНОВНУЮ ЧАСТЬ БАЗЫ','mayak-base.html');
 }
}
$('start').onclick=begin;$('use').onclick=action;$('log').onclick=()=>{if(mode==='play')journal();};$('closeLog').onclick=begin;
const input=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause')},M,pref,{
 playing:()=>mode==='play',use:action,jump:()=>jump.launch(),charge(){},weapon(){},pause,escape(){if(['log','pause'].includes(mode))begin();else pause();}
});
if(!allowed){$('start').hidden=true;$('menuText').textContent='Заверши эвакуацию и пройди через обратный переход.';}
if(sim.snapshot().done)$('menuText').textContent='Акт I завершён. Медицинское крыло доступно для повторного посещения.';
function goal(q){return q.done?'exit':q.seventh?'signal':q.manifest?'seventh':'iris';}
function map(){
 const q=sim.snapshot(),p=cam.position,r=R.room(p.x,p.z),dest=goal(q),scan=sim.near(p),d=Math.round(Math.hypot(p.x-R.spots[dest].x,p.z-R.spots[dest].z));
 $('room').textContent=r?.name?.toUpperCase()??'МЕДИЦИНСКОЕ КРЫЛО';
 $('objective').textContent=q.done?'Свободный режим · «Маяк»':R.spots[dest].label+' · '+d+' м';
 $('progress').textContent='ПАЦИЕНТЫ 30 / 30 · ЗАПИСИ АНТЕНН '+q.list.length+' / 3';
 target=scan;$('use').hidden=!scan;if(scan)$('use').textContent=(lo?'':'E · ')+scan.label;
 $('actComplete').hidden=!q.done;
 const w=minimap.canvas.width,h=minimap.canvas.height,k=2.58,x=n=>w*.5+n*k,z=n=>16+(n+65)*k;
 minimap.fillStyle='#1f2840';minimap.fillRect(0,0,w,h);
 for(const a of R.rooms){minimap.fillStyle='#435369';minimap.fillRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);
  minimap.strokeStyle='#7f91ac';minimap.strokeRect(x(a.x0),z(a.z0),(a.x1-a.x0)*k,(a.z1-a.z0)*k);}
 for(const a of R.rack){minimap.fillStyle='#88b1b1';minimap.fillRect(x(a.x)-2,z(a.z)-2,4,4);}
 const a=R.spots[dest];minimap.fillStyle='#f0cca5';minimap.fillRect(x(a.x)-3.4,z(a.z)-3.4,6.8,6.8);
 minimap.save();minimap.translate(x(p.x),z(p.z));minimap.rotate(-yaw);minimap.fillStyle='#b9f1ef';minimap.beginPath();
 minimap.moveTo(0,-6.8);minimap.lineTo(5.1,5.2);minimap.lineTo(-5.1,5.2);minimap.closePath();minimap.fill();minimap.restore();
}
function move(dt,a){
 const sens=.0027*(Number(pref.sensitivity)||1);
 yaw-=a.dx*sens;pitch=Math.max(-1.26,Math.min(1.19,pitch-a.dy*sens*(pref.invert?-1:1)));cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,ox=p.x,oz=p.z,s=dt*(a.fast?6.25:4.18)/Math.max(1,Math.hypot(a.x,a.z)),
  dx=(a.x*Math.cos(yaw)-a.z*Math.sin(yaw))*s,dz=(-a.x*Math.sin(yaw)-a.z*Math.cos(yaw))*s,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));
 for(let k=0;k<n;k++){const [x,z]=R.walk(p.x,p.z,p.x+dx/n,p.z+dz/n,.36);p.x=x;p.z=z;}
 const len=Math.hypot(p.x-ox,p.z-oz),land=jump.tick(dt);p.y=1.66+R.terrain(p.x,p.z)+jump.offset+(reduced?0:bob.tick(dt,len,a.fast,jump.offset,land));
 walked+=len;if((walked>(a.fast?1.55:1.23)&&!jump.active)||land){walked=0;chime(105,56,.108,.031,'triangle');}
}
let atmosAt=0;
function frame(stamp){
 if(host.EdenReel?.active){last=0;requestAnimationFrame(frame);return}
 if(!renderer)return;requestAnimationFrame(frame);
 const wall=Math.max(0,(stamp-(last||stamp))/1000),dt=Math.min(.06,wall);last=stamp;
 if(!['play','log'].includes(mode)&&!dirty)return;dirty=false;now+=Math.min(.13,wall);
 if(lastReport<=now&&(queue.length||!$('subtitle').hidden))speech();
 if(mode==='log')return;
 if(mode==='play'){
  const a=input.read(dt);if(mode!=='play')return;
  move(dt,a);sim.tick(Math.min(.13,wall));
  if(now>atmosAt){atmosAt=now+5.9;chime(352,430,.18,.020,'sine');}
  mix(.14,404+Math.sin(now*.63)*48);
  if(now>=paintAt){paintAt=now+.088;map();}
 }
 art.tick(cam,now,sim.snapshot(),dt);
 if(finishPass)finishPass.draw(art.scene,cam,dt);
 else renderer.render(art.scene,cam);
}
})(window,document);
