(function(host,doc){
'use strict';
const $=n=>doc.getElementById(n),R=host.EdenOtherWorldRoute,W=host.EdenOtherWorldState,T=host.THREE,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,f)=>{try{return JSON.parse(storage?.getItem(k))??f}catch{return f}};
const pref=read('eden-controls-and-mix',{}),prior=read('eden-genesis-archive-01',null),key='eden-other-world-01',rec=read(key,null);
const allowed=prior?.format===1&&(prior.data?.crossed===true||prior.data?.phase==='crossed');
const sound=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const comfort=read('eden-accessibility-v1',{});
const scale=Number.isFinite(comfort.scenePct)?Math.max(.65,Math.min(1,comfort.scenePct/100)):1;
const lowPreset=(()=>{try{return storage?.getItem('eden-quality')==='low'}catch{return false}})();
const lo=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true||comfort.motion===true;
const view=$('view'),minimap=$('map').getContext('2d'),jump=M.jumping(),bob=M.walkingView();
let mode='menu',cam,renderer,art,dirty=true,last=0,now=0,yaw=0,pitch=0,entry=0,queue=[],expires=0,paintAt=0,target=null,walked=0,heardFauna=false;
let ctx,wind,filt,ambience;
const durations={otherWorldCoordinates:2.25,otherWorldAtmosphere:3.16,otherWorldSuit:3.27,otherWorldFauna:4.10,otherWorldStudy:2.61,otherWorldBeacon:5.90};
const save=q=>{if(rec&&rec.format!==1)return;try{storage?.setItem(key,JSON.stringify({format:1,data:q}));}catch{}};
const g=W.mount(R,rec?.format===1?rec.data:{},{emit,checkpoint:save});
function line(...ids){queue.push(...ids);if(expires<=now)speech();}
function speech(){
 const id=queue.shift(),o=$('subtitle');
 if(!id){o.hidden=true;return;}
 const data=host.EdenVoices.lines[id],b=doc.createElement('b');b.textContent='ЭВА · ';
 o.replaceChildren(b,doc.createTextNode(data.text));o.hidden=(pref.subtitles===false&&sound&&pref.voice!==0&&pref.draft!==false);expires=now+(durations[id]||4)+.27;
 if(sound&&pref.voice!==0&&pref.draft!==false)host.EdenVoices.play(id,pref.voice??.74);
}
function getSound(){
 if(!sound||pref.fx===0)return;
 try{
  const Audio=host.AudioContext||host.webkitAudioContext;if(!Audio)return;ctx??=new Audio();ctx.resume().catch(()=>{});
  if(wind)return;
  ambience=ctx.createGain();ambience.gain.value=.0001;ambience.connect(ctx.destination);
  filt=ctx.createBiquadFilter();filt.type='bandpass';filt.frequency.value=670;filt.Q.value=.49;filt.connect(ambience);
  const a=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),v=a.getChannelData(0);let q=0;
  for(let i=0;i<v.length;i++){q=.96*q+(.05*Math.random()-.025);v[i]=q*4.5;}
  wind=ctx.createBufferSource();wind.buffer=a;wind.loop=true;wind.connect(filt);wind.start();
 }catch{}
}
function mix(amount,freq,dt=.4){
 if(ambience){ambience.gain.setTargetAtTime(amount*(pref.fx??.77),ctx.currentTime,dt);filt.frequency.setTargetAtTime(freq,ctx.currentTime,dt);}
}
function chime(base,end,span=.25,volume=.07,location=null,type='sine'){
 if(ctx?.state!=='running')return;
 const t=ctx.currentTime,o=ctx.createOscillator(),gain=ctx.createGain();
 o.type=type;o.frequency.setValueAtTime(base,t);o.frequency.exponentialRampToValueAtTime(end,t+span);
 gain.gain.value=.0001;gain.gain.exponentialRampToValueAtTime(Math.max(.00016,volume*(pref.fx??.77)),t+.022);gain.gain.exponentialRampToValueAtTime(.0001,t+span);
 o.connect(gain);let p=null;
 if(location&&cam&&ctx.createStereoPanner){
  p=ctx.createStereoPanner();const dx=location.x-cam.position.x,dz=location.z-cam.position.z;
  p.pan.value=Math.max(-.95,Math.min(.95,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/10));gain.connect(p);p.connect(ctx.destination);
 }else gain.connect(ctx.destination);
 o.start();o.stop(t+span+.03);
}
function emit(k,a){
 if(k==='arrive'&&!host.EdenReel?.active)line('otherWorldCoordinates','otherWorldAtmosphere','otherWorldSuit');
 if(k==='scan')chime(286,612,.32,.045);
 if(k==='cancel')chime(327,167,.18,.044);
 if(k==='sample')chime(517,806,.28,.061);
 if(k==='study'){line('otherWorldStudy');chime(392,581,.44,.076);}
 if(k==='beacon'){line('otherWorldBeacon');chime(261,372,.92,.07,null,'triangle');}
}
function resize(){
 if(!renderer)return;cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,(lo||lowPreset)?1.06:1.35)*scale);
 renderer.setSize(innerWidth,innerHeight,false);dirty=true;
}
let finishPass;
function setup(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!lo&&!comfort.skipMSAA,alpha:false});renderer.shadowMap.enabled=!lo&&!lowPreset&&!comfort.contactOnly;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
 finishPass=host.Lumen?.pipeline(T,renderer,lo||lowPreset);
 cam=new T.PerspectiveCamera(73,1,.05,214);cam.rotation.order='YXZ';
 art=host.EdenOtherWorldArt.mount(T,R,{low:lo||lowPreset,reduced,comfort});
 const start=g.snapshot().phase==='signal'?[R.stops.beacon.x,R.stops.beacon.z+3.1]:R.spawn;
 cam.position.set(start[0],R.height(...start)+1.66,start[1]);resize();
 host.addEventListener('resize',resize);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 requestAnimationFrame(frame);
}
function begin(){
 if(!allowed)return;
 try{if(!renderer)setup();}catch(e){$('menuText').textContent='Не удалось запустить трёхмерную сцену.';console.error(e);return;}
 getSound();
 if(!g.snapshot().arrived){
  entry=reduced?.42:1.37;chime(120,450,1.34,.075,null,'sine');
  const played=host.EdenReel?.play('beyond',{renderer,ctx,pref,sound,low:lo||lowPreset,calm:reduced,done(){input.reset();last=0;dirty=true;}});
  g.arrive();if(played){queue=[];expires=0;$('subtitle').hidden=true;}
 }
 mode='play';input.reset();$('heads').hidden=false;$('menu').removeAttribute('open');$('cityLog').removeAttribute('open');map();mix(.18,425);
 if(!lo&&!host.EdenReel?.active)input.lock();
}
function pause(){
 if(host.EdenReel?.active)return;
 if(mode!=='play')return;
 mode='pause';input.reset();doc.exitPointerLock?.();dirty=true;host.EdenVoices.stop();mix(0,320);
 $('pageTitle').textContent='Пауза';$('menuText').textContent='Все полученные наблюдения и исследования остаются в журнале.';
 $('start').textContent='ПРОДОЛЖИТЬ';$('menu').setAttribute('open','');
}
function open(text){
 mode='log';input.reset();doc.exitPointerLock?.();$('logTitle').textContent=text;
 $('logBody').replaceChildren();$('cityLog').setAttribute('open','');dirty=true;mix(.095,400);
}
function add(parent,k,t,cls){
 const e=doc.createElement(k);if(t)e.textContent=t;if(cls)e.className=cls;parent.appendChild(e);return e;
}
function writeIndex(){
 open('Наблюдения по ту сторону');const p=$('logBody');
 for(const id of Object.keys(W.topics)){
  const q=g.topic(id),b=add(p,'button',null,'scan-topic');b.type='button';
  add(b,'b',q.code+' · '+q.name);add(b,'span',q.done?'ГОТОВО':q.observations.length+' / '+q.samples.length+' НАБЛЮДЕНИЙ');
  b.onclick=()=>writeTopic(id);
 }
 add(p,'p','Подойди к отмеченным местам, запусти сканер и дождись замера. Затем сравни наблюдения здесь.');
}
const instructions={
 spectrum:'Соотнеси порядок: сначала живой образец, затем минеральный контроль.',
 adaptation:'Соотнеси форму с порядком мест: сначала укрытие, затем ветровой гребень.',
 chain:'Расположи участников по направлению переноса энергии: от продуцента к последнему потребителю.'
};
function writeTopic(id){
 const q=g.topic(id);if(!q)return;open(q.name+' · '+q.code);const p=$('logBody');
 if(q.observations.length){
  for(const sample of q.observations){
   const block=add(p,'div',null,'obs');add(block,'b',sample.label);add(block,'span',sample.hint);
   if(id==='spectrum'){for(const [v,s] of [[sample.lit,'При подсветке'],[sample.dark,'Без подсветки']]){
    const wrap=add(block,'span',s+' · '+v+' усл. ед.'),meter=add(wrap,'meter');meter.max=60;meter.value=v;
   }}
  }
 }else add(p,'p','Записей пока нет: этот образец нужно изучить непосредственно в долине.');
 if(q.done){
  const n=add(p,'div',null,'science'),a=add(n,'p'),b=add(n,'p');add(a,'b','В реальной науке');a.append(q.facts);add(b,'b','Вымышленная часть');b.append(q.fiction);
 }else if(q.ready){
  add(p,'p',instructions[id]);const choices=add(p,'div',null,'choice-row'),selected=[],buttons=new Map(),
  status=add(p,'div','','answer-state');status.setAttribute('role','status');
  const controls=add(p,'div',null,'choice-row'),reset=add(controls,'button','СБРОСИТЬ'),send=add(controls,'button','ПОДТВЕРДИТЬ');
  function refresh(){for(const [v,{b,label}] of buttons){const i=selected.indexOf(v);b.textContent=i<0?label:(i+1)+'. '+label;b.classList.toggle('on',i>=0);}
   send.disabled=selected.length!==q.order.length;}
  reset.onclick=()=>{selected.length=0;status.textContent='';refresh();};
  send.onclick=()=>{if(g.submit(id,selected))writeTopic(id);else status.textContent='Этот порядок не совпадает с наблюдениями. Сравни условия и попробуй снова.';};
  for(const [v,label] of q.options){const b=add(choices,'button',label);buttons.set(v,{b,label});b.onclick=()=>{
   const i=selected.indexOf(v);if(i>=0)selected.splice(i,1);else if(selected.length<q.order.length)selected.push(v);status.textContent='';refresh();
  };}refresh();
 }
 const back=add(p,'button','ВСЕ НАБЛЮДЕНИЯ');back.onclick=writeIndex;
}
function action(){
 if(mode!=='play'||!cam)return;
 const q=g.use(cam.position);if(!q)return;
 if(q.id==='beacon'){
  open('Экспедиционный маячок');const p=$('logBody');
  add(p,'p',q.open?'Источник не похож на природный сигнал. Координаты лагеря экспедиции сохранены.':'Карта ещё неполная. Подтверди три полевых исследования в журнале, чтобы ЭВА смогла выделить маяк.');
  if(q.open){const go=add(p,'button','ИДТИ К ЭКСПЕДИЦИИ');go.onclick=()=>host.location.assign('orion-expedition.html');}
 }else if(q.review)writeTopic(q.topic);
}
$('start').onclick=begin;$('use').onclick=action;$('log').onclick=()=>{if(mode==='play')writeIndex();};$('closeLog').onclick=begin;
const input=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause')},M,pref,{
 playing:()=>mode==='play',use:action,jump:()=>jump.launch(),charge(){},weapon(){},pause,escape(){if(mode==='log'||mode==='pause')begin();else pause();}
});
if(!allowed){$('start').hidden=true;$('menuText').textContent='Открой экспериментальный портал в «Генезисе» и пройди через него.';}
else if(g.snapshot().phase==='signal'){$('menuText').textContent='Экспедиционный маячок найден. Долина остаётся доступной для исследования.';}
function map(){
 const v=g.visual(),state=g.snapshot(),p=cam.position,next=Object.entries(R.stops).find(([id])=>W.values[id]&&!state.scanned.includes(id));
 $('objective').textContent=next?'Изучи: '+next[1].label.toLowerCase():state.studies.length<3?'Сопоставь наблюдения в журнале':state.phase==='signal'?'Координаты экспедиции сохранены':'Найди экспедиционный маячок';
 $('progress').textContent='НАБЛЮДЕНИЯ '+state.scanned.length+' / 7  ·  АРТЕФАКТЫ '+state.studies.length+' / 3';
 target=g.near(p);$('use').hidden=!target||!!v.scan;if(target)$('use').textContent=(lo?'':'E · ')+(target.id==='beacon'?'Проверить маячок':state.scanned.includes(target.id)?'Смотреть наблюдение':'Сканировать');
 $('scan').hidden=!v.scan;if(v.scan){$('scanText').textContent=R.stops[v.scan.id].label+' · оставайся рядом';$('scanBar').value=v.scan.progress;}
 const w=minimap.canvas.width,h=minimap.canvas.height,k=1.48,mx=x=>w*.5+x*k,mz=z=>16+(z+117)*k;
 minimap.fillStyle='#1f2040';minimap.fillRect(0,0,w,h);
 minimap.lineWidth=1.4;minimap.strokeStyle='#756f9a';minimap.beginPath();
 R.route.forEach(([x,z],i)=>i?minimap.lineTo(mx(x),mz(z)):minimap.moveTo(mx(x),mz(z)));minimap.stroke();
 for(const [id,q] of Object.entries(R.stops)){
  minimap.fillStyle=id==='gate'?'#7988b6':id==='beacon'?'#caa7e9':state.scanned.includes(id)?'#69b7a9':'#f2d89d';const r=next?.[0]===id?4.5:2.8;
  minimap.fillRect(mx(q.x)-r,mz(q.z)-r,r*2,r*2);
 }
 const x=mx(p.x),z=mz(p.z);minimap.save();minimap.translate(x,z);minimap.rotate(-yaw);minimap.fillStyle='#b8f5eb';minimap.beginPath();
 minimap.moveTo(0,-6.8);minimap.lineTo(5.1,5.2);minimap.lineTo(-5.1,5.2);minimap.closePath();minimap.fill();minimap.restore();
}
function move(dt,a){
 const sens=.0027*(Number(pref.sensitivity)||1);
 yaw-=a.dx*sens;pitch=Math.max(-1.26,Math.min(1.19,pitch-a.dy*sens*(pref.invert?-1:1)));cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,ox=p.x,oz=p.z,s=dt*(a.fast?6.25:4.18)/Math.max(1,Math.hypot(a.x,a.z)),
  dx=(a.x*Math.cos(yaw)-a.z*Math.sin(yaw))*s,dz=(-a.x*Math.sin(yaw)-a.z*Math.cos(yaw))*s,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));
 for(let k=0;k<n;k++){const [x,z]=R.walk(p.x,p.z,p.x+dx/n,p.z+dz/n);p.x=x;p.z=z;}
 const len=Math.hypot(p.x-ox,p.z-oz),land=jump.tick(dt);p.y=1.66+R.height(p.x,p.z)+jump.offset+(reduced?0:bob.tick(dt,len,a.fast,jump.offset,land));
 walked+=len;if((walked>(a.fast?1.55:1.23)&&!jump.active)||land){walked=0;chime(90,45,.11,.031,null,'triangle');}
}
let natureAt=0;
function frame(stamp){
 if(host.EdenReel?.active){last=0;requestAnimationFrame(frame);return}
 if(!renderer)return;
 requestAnimationFrame(frame);const wall=Math.max(0,(stamp-(last||stamp))/1000),dt=Math.min(.06,wall);last=stamp;
 if(!['play','log'].includes(mode)&&!dirty)return;dirty=false;
 now+=Math.min(.16,wall);
 if(expires<=now&&(queue.length||!$('subtitle').hidden))speech();
 if(mode==='log')return;
 if(mode==='play'){
  const a=input.read(dt);if(mode!=='play')return;
  move(dt,a);const p=cam.position;g.step(dt,p);
  if(entry>0){entry=Math.max(0,entry-wall);$('veil').style.opacity=String(Math.min(1,entry/(reduced?.42:1.4)));}
  if(now>natureAt){natureAt=now+3.7;const q=g.visual().fauna.find(a=>Math.hypot(a.x-p.x,a.z-p.z)<11);
   if(q){chime(q.kind==='shell'?329:540,q.kind==='shell'?203:840,.66,.032,q,'sine');if(!heardFauna){heardFauna=true;line('otherWorldFauna');}}
  }
  mix(.14+.046*Math.sin(now*.55)+.05*R.biome(p.x,p.z),536+106*R.biome(p.x,p.z));
  if(now>=paintAt){paintAt=now+.088;map();}
 }
 art.tick(cam,now,g.visual());
 if(finishPass)finishPass.draw(art.scene,cam,dt);
 else renderer.render(art.scene,cam);
}
})(window,document);
