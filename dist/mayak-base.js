(function(host,doc){
'use strict';
const $=id=>doc.getElementById(id),R=host.EdenMayakRoute,G=host.EdenMayakState,T=host.THREE,M=host.EdenMotion;
let storage=null;try{storage=host.localStorage}catch{}
const read=(k,f)=>{try{return JSON.parse(storage?.getItem(k))??f}catch{return f}};
const valid=k=>{const a=read(k,null);return a?.format===1?a.data??{}:{}};
const key='eden-mayak-base-01',hospital=valid('eden-hospital-01'),prior=valid(key),record=read(key,null),pref=read('eden-controls-and-mix',{});
const epilogue=valid('eden-mayak-epilogue-01'),finale=valid('eden-evacuation-finale-01');
const campaignRoute=host.EdenCampaignRoute?.open(storage);
const viaHangar=campaignRoute?.unlocked('mayak')===true;
const earlyVisit=viaHangar&&hospital.outgoing!==true&&finale.returned!==true;
const ready=viaHangar||hospital.outgoing===true||finale.returned===true;
const lo=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||pref.reduce===true;
const sound=(()=>{try{return storage?.getItem('eden-sound')!=='off'}catch{return true}})();
const pro=read('eden-checkpoint-2089',{}),command=valid('eden-command-01'),engineering=valid('eden-engineering-01');
const resonance=valid('eden-resonance-01'),city=valid('eden-nightcity-encounter-01');
let starting=Number(command.credits??engineering.credits??pro.credits??0);if(!Number.isFinite(starting))starting=0;
const genesis=valid('eden-genesis-research-01');
const artifacts=[
 [pro.firstTissue,'Б-01'],[pro.cellComplete,'Б-02'],[city.items?.includes('shell'),'Б-05'],[hospital.artifact,'Б-08'],
 [genesis.done?.includes('bio'),'Б-07'],[genesis.done?.includes('crystal'),'С-11'],[genesis.done?.includes('membrane'),'Б-03'],[genesis.sample,'Б-10'],[resonance.found,'С-01'],[pro.filterTrial,'С-08'],[city.items?.includes('mineral'),'С-04']
].filter(q=>q[0]===true).map(q=>q[1]);
for(const k of ['eden-other-world-01','eden-echo-arenas-01','eden-capsule-complex-01','eden-evacuation-finale-01','eden-mayak-epilogue-01']){const a=valid(k),list=a.artifacts??a.awards;for(const label of Array.isArray(list)?list:[])if(!artifacts.includes(label))artifacts.push(label);}
const FD=host.EdenMayakDefenceState,defenceKey='eden-mayak-defence-01',defenceRecord=read(defenceKey,null);
const defence=FD.mount(defenceRecord?.format===1?defenceRecord.data:{},{
 checkpoint(q){if(!defenceRecord||defenceRecord.format===1)try{storage?.setItem(defenceKey,JSON.stringify({format:1,data:q}));}catch{}},
 event:storyEvent
});
const legend={
 'Б-04':['Биолюминесценция','Сравнение света организма и отражения внешнего света.'],
 'Б-06':['Фермент','Виртуальное сравнение скорости реакции с катализатором и без него.'],
 'Б-09':['Растительная адаптация','Наблюдение формы растений в защищённом месте и на ветру.'],
 'Б-11':['Пищевая цепь','Перенос энергии от продуцента к потребителям.'],
 'Б-12':['Узел биосети','Вымышленная сеть и последовательность откликов.'],
 'С-03':['Полимер','Возврат к исходной форме в условном испытании.'],
 'С-06':['Флуоресцентный образец','Два виртуальных замера при подсветке и после отключения.'],
 'С-07':['Раствор и остаток','Сравнение количества растворённого вещества.'],
 'С-09':['Слоистый композит','Модель распределения нагрузки.'],
 'С-10':['Газовый образец','Модель зависимости плотности от объёма.'],
 'С-12':['Переходный материал','Условные спектры вымышленного образца.'],
 'Б-03':['Органическая мембрана','Сравнение диффузии и осмоса в виртуальной камере.'],
 'Б-07':['Нервный узел','Сравнение абстрактных откликов. Одновременная сеть этого образца вымышлена.'],
 'Б-10':['Структура заражённого робота','Вымышленная связь неживой конструкции с органической тканью.'],
 'С-11':['Образец с переменной структурой','Наблюдения решётки, стекла и вымышленного перехода С-11.'],
 'С-02':['Контрольный индикатор','Учебная шкала связывает цвет со средой. Индикаторы различаются, сравнивай со шкалой выбранного индикатора.'],
 'С-05':['Катализатор','Катализатор меняет скорость реакции и не расходуется суммарно. Это иной принцип, чем кислотность.'],
 'Б-01':['Регенерирующая ткань','Найденная на «Эдеме» вымышленная ткань. Наблюдение связывает её с темой регенерации.'],
 'Б-02':['Контрольная клеточная модель','Мембрана, цитоплазма, ядро и митохондрии. Диагностика героя в учебной лаборатории.'],
 'Б-05':['Панцирь Титана','Связь внешнего покрова и защиты организма. Сам Титан и свойства его панциря вымышлены.'],
 'Б-08':['Архивный генетический фрагмент','Условный образец из больницы. Сравнение клеток и наследственная информация.'],
 'С-01':['Кристалл «Резонанс»','Кристаллические структуры и вымышленный оптический отклик.'],
 'С-08':['Многокомпонентная смесь','Разделение смеси отстаиванием, фильтрацией и другими способами в виртуальной лаборатории.'],
 'С-04':['Минеральный образец','Твёрдость, цвет и цвет черты — разные признаки минерала. С-04 вымышлен.']
};
const labels={
 travel:'ОТКРЫТЬ ТРАНСПОРТНЫЙ ТЕРМИНАЛ',personal:'ЛИЧНЫЙ ТЕРМИНАЛ',color:'ВЫБРАТЬ РАСЦВЕТКУ',artefacts:'ОСМОТРЕТЬ ХРАНИЛИЩЕ',
 chem:'ПРОВЕРКА ХИМИЧЕСКОГО СТЕНДА',bio:'ПРОВЕРКА БИОЛОГИЧЕСКОГО СТЕНДА',repair:'ОСМОТРЕТЬ МАСТЕРСКУЮ',ward:'ПРОВЕРИТЬ КОСТЮМ',
 kit:'ТЕРМИНАЛ УЛУЧШЕНИЙ',shop:'КУПИТЬ ЗА ЖЕТОНЫ',storage:'СМОТРЕТЬ ВЕДОМОСТЬ',archive:'АРХИВ ИССЛЕДОВАНИЙ',command:'ПРОВЕРИТЬ РЕТРАНСЛЯТОР'
};
const duration={mayakAlarm:3.213,mayakDefend:5.695,mayakAtlas:3.788,mayakRepair:4.702,mayakSafe:4.31,mayakSeek:5.773,mayakKnow:3.318,mayakBunker:6.661,mayakArrival:5.355,mayakCommand:4.937,mayakResearch:4.415,vectorAtlas:8.020,vectorBeyond:5.042,vectorCity:8.803,
 vectorFinally:1.437,vectorIntent:5.433,vectorMaterial:7.523,vectorMeasure:6.531,vectorOrgans:6.269,vectorPresent:1.254,
 vectorRecords:7.654,vectorSelf:5.747,vectorStrange:5.303};
const readColor=()=>host.EdenRecovery.readSuitColor(storage);
const palettes=host.EdenRecovery.colors;
const view=$('view'),minimap=$('map').getContext('2d'),jump=M.jumping(),bob=M.walkingView();
let now=0,last=0,paintAt=0,mode='menu',yaw=0,pitch=0,target=null,stepDist=0,dirty=true;
let travelPet=null,travelPetJump=false;
let cam,art,renderer,units,roster=[],term=null,ends=0,queue=[],audio=null,machine=null;
let gains={chem:0,bio:0},diagnostic=100;
let battle=null,battleUnits=null,battleArt=null,battlePanel=null,redAt=0,resonator=false,defeat=false;
let scoreAudio=null;
const soundtrack=host.EdenBreachCue.soundtrack(src=>{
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
},0,true);
function defenceSamples(){
 const known=defence.snapshot().awards;
 if(known.includes('C02')&&!artifacts.includes('С-02'))artifacts.push('С-02');
 if(known.includes('C05')&&!artifacts.includes('С-05'))artifacts.push('С-05');
}
function rush(){
 const q=defence.snapshot().phase;
 return q==='fight'||q==='alert';
}
function storyEvent(e){
 if(e.type==='alarm'){dirty=true;defenceSamples();voice('mayakAlarm');voice('mayakDefend');}
 if(e.type==='startFight'){
  if(mode==='log')backclose();
  battle?.start();hud();
 }
 if(e.type==='archiveLost')fall('Архив не выдержал напора. Повтори последнюю боевую группу.');
 if(e.type==='secured'){voice('mayakRepair');battleUnits?.update({allies:[],enemies:[]},now);}
 if(e.type==='restored'){voice('mayakSafe');base.defenceReward();}
 if(e.type==='catalyst')defenceSamples();
 if(e.type==='debrief'){queue.length=0;ends=0;voice('mayakSeek');voice('mayakKnow');voice('mayakBunker');}
}
function clash(e){
 battleArt?.event(e);
 const p=e.at||e.from,dist=p?Math.hypot(p.x-cam.position.x,p.z-cam.position.z):0;
 if(e.type==='pulse')fx(e.resonator?475:331,88,.19,.087);
 if(e.type==='allyPulse')fx(453,174,.11,.041/(1+dist*.17));
 if(e.type==='tell'||e.type==='leap'||e.type==='strike')fx(e.kind==='titan'?66:144,31,.24,.093/(1+dist*.16));
 if(e.type==='repair')fx(498,755,.17,.044/(1+dist*.16));
 if(e.type==='atlas')voice('mayakAtlas');
 if(e.type==='aid')fx(498,775,.18,.070);
 if(e.type==='hurt'&&!reduced){redAt=now+.34;$('damage').style.opacity='.53';}
 if(e.type==='down')fall('Костюм восстановит питание с последней боевой точки.');
}
function fall(message){
 if(mode!=='play')return;
 mode='down';defeat=true;dirty=true;input.reset();doc.exitPointerLock?.();host.EdenVoices.stop();
 $('pageTitle').textContent='Аварийная контрольная точка';$('menuText').textContent=message;
 $('start').textContent='ПОВТОРИТЬ ВОЛНУ';$('menu').setAttribute('open','');
}

const schedule=G.schedule(R,{low:lo});
const vectorKey='eden-mayak-vector-01',vectorRecord=read(vectorKey,null);
let vectorModel=null,spoken='';
const vector=host.EdenMayakVectorStory.mount(R,vectorRecord?.format===1?vectorRecord.data:{},{
 checkpoint(q){if(!vectorRecord||vectorRecord.format===1)try{storage?.setItem(vectorKey,JSON.stringify({format:1,data:q}));}catch{}},
 event(e){
  if(e.type==='voice')voice(e.id);
  if(e.type==='topic'){
   queue.length=0;ends=0;host.EdenVoices.stop();for(const id of e.voice)voice(id);
  }
  if(e.type==='met')hud();
 }
});
function save(q){
 if(record&&record.format!==1)return;
 try{storage?.setItem(key,JSON.stringify({format:1,data:q}));}catch{}
}
const base=G.mount(R,prior,{checkpoint:save,starting,artifacts,event});
for(const k of Object.keys(gains))if(base.snapshot().completed.includes(k))gains[k]=3;
function fx(hi=572,low=320,t=.17,v=.081){
 if(!audio||audio.state!=='running'||pref.fx===0)return;
 const x=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();osc.type='triangle';
 osc.frequency.setValueAtTime(hi,x);osc.frequency.exponentialRampToValueAtTime(low,x+t);
 gain.gain.setValueAtTime(.0001,x);gain.gain.exponentialRampToValueAtTime(Math.max(.00016,v*(pref.fx??.76)),x+.016);gain.gain.exponentialRampToValueAtTime(.0001,x+t);
 osc.connect(gain);gain.connect(audio.destination);osc.start(x);osc.stop(x+t+.013);
}
function initAudio(){
 if(!sound)return;const C=host.AudioContext||host.webkitAudioContext;if(!C)return;
 try{
  audio??=new C();audio.resume?.().catch(()=>{});
  if(machine||pref.fx===0)return;
  machine=audio.createGain();machine.gain.value=(pref.fx??.76)*.089;machine.connect(audio.destination);
  let b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),v=b.getChannelData(0),val=0;
  for(let i=0;i<v.length;i++){val=(val+(Math.random()*2-1)*.025)*.938;v[i]=val*2.7;}
  const noise=audio.createBufferSource(),f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=740;
  noise.buffer=b;noise.loop=true;noise.connect(f);f.connect(machine);noise.start();
 }catch{}
}
function voice(id){queue.push(id);if(ends<=now)speech();}
function speech(){
 const id=queue.shift(),o=$('subtitle');
 if(!id){o.hidden=true;spoken='';return;}
 spoken=id;
 const x=host.EdenVoices.lines[id],b=doc.createElement('b');b.textContent=x.speaker+' · ';
 o.replaceChildren(b,doc.createTextNode(x.text));o.hidden=(pref.subtitles===false&&sound&&pref.voice!==0&&pref.draft!==false);ends=now+(duration[id]??3)+.29;
 if(sound&&pref.voice!==0&&pref.draft!==false)host.EdenVoices.play(id,pref.voice??.72);
}
function event(q){
 if(q.type==='arrive')voice('mayakArrival');
 if(q.type==='command'&&!vector.snapshot().met&&vector.view().phase==='waiting')voice('mayakCommand');
 if(q.type==='research'){gains[q.id]=3;voice('mayakResearch');fx(420,705,.22);}
 if(q.type==='purchase')fx(534,801,.26);
 if(q.type==='color'){
  host.EdenRecovery.saveSuitColor(storage,q.id);
  fx(613,728,.17);
 }
}
function resize(){
 if(!renderer)return;cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,lo?1.07:1.42));
 renderer.setSize(innerWidth,innerHeight,false);dirty=true;
}
function setup(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:!lo,alpha:false});renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
 cam=new T.PerspectiveCamera(73,1,.045,102);cam.rotation.order='YXZ';
 art=host.EdenMayakArchitecture.mount(T,R,doc,{low:lo,reduced,decorate:host.EdenMayakDressing.mount});
 units=host.EdenMayakRobots.mount(T,R,doc,art.scene,{low:lo,reduced});
 vectorModel=host.EdenMayakVectorArt.mount(T,art.scene,doc,{low:lo,reduced});
 battleArt=host.EdenMayakDefenceVisual.mount(T,art.scene,cam,R,{low:lo,reduced});
 battleUnits=host.EdenNightSquareUnits.mount(T,art.scene,doc,{low:lo,reduced});
 battle=host.EdenMayakDefenceArena.mount(R,host.EdenNightCityNav,host.EdenNightCityHostile,host.EdenNightSquareArena,defence,{event:clash,kit:base.snapshot().items,playerScale:host.EdenStoryMode?.scale(),difficulty:({easy:.67,normal:1,hard:1.28})[host.EdenStoryMode?.mode(pref.difficulty)??pref.difficulty]||1});
 const campaign=defence.snapshot(),point=campaign.phase==='fight'?FD.routes['fight'+campaign.wave]:campaign.phase==='alert'?FD.routes.chem:base.snapshot().checkpoint;
 if(campaign.phase==='fight')battle.start();
 defenceSamples();if(['repair','ready'].includes(campaign.phase))base.defenceReward();
 const [x,z]=point;cam.position.set(x,host.EdenMotion?.scale?.eyeHeight('base')??1.66,z);
 if(host.EdenPetTravel){
  const bb=R.bounds,occluders=[...R.walls,...R.items].map(o=>new T.Box3(
   new T.Vector3(o.x-o.w/2,0,o.z-o.d/2),new T.Vector3(o.x+o.w/2,o.h,o.z+o.d/2)));
  travelPet=host.EdenPetTravel.mount(T,{scene:art.scene,camera:cam,storage,pass:R.pass,ground:R.terrain,
   bounds:()=>[bb.x0,bb.x1,bb.z0,bb.z1],key:()=>defence.snapshot().phase,
   wallRay:(v,d,from)=>{const ray=new T.Ray(from,v),p=new T.Vector3(),limit=Math.max(0,d-.07)**2;
    return occluders.some(o=>ray.intersectBox(o,p)&&p.distanceToSquared(from)<limit);
   },
   bodies:()=>[...roster.map(q=>({x:q.x,z:q.z,r:.44})),...battle.units().enemies.filter(q=>q.hp>0).map(q=>({x:q.x,z:q.z,r:.65}))].filter(q=>Number.isFinite(q.x)&&Number.isFinite(q.z)),
   armed:()=>defence.snapshot().phase==='fight',sound:()=>sound,context:()=>audio,caption:host.EdenPetTravel.caption(doc,$('heads'))});
 }
 resize();host.addEventListener('resize',resize);host.addEventListener('pagehide',()=>travelPet?.interrupt());doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause();});
 requestAnimationFrame(frame);
}
function begin(){
 if(!ready)return;
 try{if(!art)setup();}catch(e){$('menuText').textContent='База не запустилась на этом устройстве.';$('start').hidden=true;console.error(e);return;}
 if(defeat&&battle){
  const [x,z]=battle.reset();cam.position.set(x,host.EdenMotion?.scale?.eyeHeight('base')??1.66,z);yaw=pitch=0;cam.rotation.set(0,0,0,'YXZ');jump.reset();bob.reset();$('damage').style.opacity='0';defeat=false;
 }
 initAudio();travelPet?.prime();if(sound&&pref.music!==0)soundtrack.arm();if(machine)machine.gain.setTargetAtTime((pref.fx??.76)*.089,audio.currentTime,.25);
 mode='play';input.reset();$('heads').hidden=false;$('menu').removeAttribute('open');base.enter();input.lock();hud();
}
function pause(){
 if(mode!=='play')return;
 travelPet?.interrupt();travelPetJump=false;
 mode='pause';input.reset();doc.exitPointerLock?.();dirty=true;host.EdenVoices.stop();
 if(machine)machine.gain.setTargetAtTime(0,audio.currentTime,.24);
 $('pageTitle').textContent='Пауза';$('menuText').textContent='Журнал и оборудование базы сохранены.';
 $('start').textContent='ПРОДОЛЖИТЬ';$('menu').setAttribute('open','');
}
function open(title,id){
 travelPet?.interrupt();travelPetJump=false;
 mode='log';dirty=true;input.reset();doc.exitPointerLock?.();term=id;$('logTitle').textContent=title;
 $('logBody').replaceChildren();$('cityLog').setAttribute('open','');
}
function resetPanel(){const p=$('logBody');p.replaceChildren();return p;}
function el(p,t,txt,k){const v=doc.createElement(t);if(txt)v.textContent=txt;if(k)v.className=k;p.appendChild(v);return v;}
function button(p,t,fn,k){const a=el(p,'button',t,k);a.type='button';a.onclick=fn;return a;}
function backclose(){base.cancel();battlePanel?.dispose();battlePanel=null;term=null;if(mode!=='log')return;$('cityLog').removeAttribute('open');begin();}
function restLink(p,title,href){
 const a=el(p,'a',title,'button');a.href=href;return a;
}
function current(){return [cam.position.x,cam.position.z];}
function terminal(title,lines,id){
 open(title,id);const p=$('logBody');for(const text of lines)el(p,'p',text);
}
function storefront(which,message){
 const p=resetPanel(),q=base.snapshot(),caption=el(p,'p','Баланс: '+q.credits+' жет. · только игровые жетоны.');
 if(message){caption.textContent=message+' '+caption.textContent;caption.setAttribute('role','status');}
 for(const [id,a] of Object.entries(G.catalogue).filter(([,a])=>a.kind===which)){
  const own=q.items[id]??0,t=el(p,'article','','base-tile');el(t,'strong',a.name+' · '+a.cost+' жет.');
  el(t,'p',a.note+(own?' В наличии: '+own+'.':''));
  const r=el(t,'div','','base-tools'),b=button(r,own>=a.max?'УЖЕ ПОЛУЧЕНО':'ВЫБРАТЬ',()=>{
   const offer=base.obtain(id,current());
   if(!offer){storefront(which,'Недостаточно жетонов или терминал недоступен.');return;}
   r.replaceChildren();
   button(r,'ПОДТВЕРДИТЬ · '+offer.cost+' ЖЕТ.',()=>{
    storefront(which,base.approve(id,current())?'Записано: '+a.name+'.':'Покупка не проведена.');
   });
   button(r,'ОТМЕНИТЬ',()=>{base.cancel();storefront(which,'Покупка отменена.');});
  });b.disabled=own>=a.max;
 }
}
function science(id,note=''){
 const a=G.science[id],p=resetPanel(),q=base.snapshot(),x=gains[id];
 const g=el(p,'div','','base-gauge');
 const text=id==='chem'?['—','ЛОТОК · 28 г','ТАРА · 0 г','ЭТАЛОН · 100 г'][x]:
  ['РЕЖИМ ОЖИДАНИЯ','ПОДСВЕТКА · ВКЛ','ФОН · ЗАПИСАН','ДАТЧИКИ · СОГЛАСОВАНЫ'][x];
 el(g,'strong',text);const tube=el(g,'div','','tube');el(tube,'div').style.width=x/3*100+'%';
 const st=el(p,'p',note||'Выполни последовательную проверку стенда и запиши результат.');st.setAttribute('role','status');
 const tools=el(p,'div','','base-tools');
 for(const [i,t] of a.steps.entries()){
  const b=button(tools,t.name,()=>{
   const z=base.test(id,t.id,current());
   if(z){dirty=true;if(z.matched)gains[id]=z.count;science(id,z.note);if(z.matched)fx();}
  });
  b.disabled=q.completed.includes(id)||i<x;
 }
 if(q.completed.includes(id))el(p,'p','Стенд готов. Награда за проверку: 4 жетона (только один раз).');
}
function colors(){
 const p=resetPanel(),st=base.snapshot(),names=el(p,'div','','base-tools');
 const color=st.color??readColor();
 for(const [id,a] of Object.entries(palettes)){
  if(id==='ceramic'&&!st.items.tint)continue;
  const b=button(names,a[0],()=>{
   if(base.color(id,current()))colors();
  },'base-swatch');b.setAttribute('aria-pressed',String(color===id));
  const tag=doc.createElement('i');tag.style.setProperty('--sample','#'+a[1].toString(16).padStart(6,'0'));b.prepend(tag);
 }
 el(p,'p','Активная расцветка: '+(palettes[color]?.[0]??'Графит')+'.');
}
function cases(id){
 open(id==='archive'?'Архив исследований':'Защищённое хранилище',id);
 const p=$('logBody'),names=base.samples();
 if(!names.length){el(p,'p','В сейфе ещё нет собранных образцов.');return;}
 for(const name of names){
  const [title,text]=legend[name],t=el(p,'article','','base-tile');
  el(t,'strong',name+' · '+title);el(t,'p',text);
 }
}
function vectorDialog(response=null){
 if(mode!=='log'||term!=='vector')open('Доктор Вектор','vector');
 const p=resetPanel(),current=vector.snapshot();
 el(p,'p',current.lab?'Вектор предложил отнести С-01 в химическую лабораторию.':'Выбери тему разговора. Изученные темы остаются доступными.','vector-citation');
 if(response){
  el(p,'strong',response.title);
  el(p,'p',response.text,'vector-quote');
  for(const key of response.voice){const line=host.EdenVoices.lines[key];el(p,'p',line.speaker+' · «'+line.text+'»','vector-citation');}
 }
 const buttons=el(p,'div','','base-tools brif');
 for(const q of vector.list()){
  const b=button(buttons,q.title+(q.known?' ✓':''),()=>{
   const r=vector.talk(q.id,cam.position);if(r)vectorDialog(r);
  },q.known?'topic-answered':q.available?'':'topic-waiting');b.disabled=!q.available;
 }
 if(current.briefed)el(p,'p','Дополнительные темы открываются по ходу разговора. Повтор прошлого вопроса не меняет прогресс.');
}
function openStudy(){
 const candidate=defence.open(current(),!earlyVisit&&vector.snapshot().lab&&resonance.found===true);
 if(!candidate)return;
 open('Индикатор и кристалл С-01','indicator');
 battlePanel=host.EdenMayakIndicator.mount(doc,$('logBody'),candidate,{reduced,done(){defence.commit(current());}});
}
function restoreConsole(note=''){
 if(mode!=='log'||term!=='repairBase')open('Аварийное питание «Маяка»','repairBase');
 const p=resetPanel(),q=defence.snapshot(),meter=el(p,'div','','base-gauge');
 el(meter,'strong',(q.power??0)+' / 3');
 if(note)el(p,'p',note).setAttribute('role','status');
 const controls=el(p,'div','','base-tools'),label=['ПЕРЕКЛЮЧИТЬ СЕЛЕКТОР','СОЕДИНИТЬ ЛИНИЮ ПИТАНИЯ','ПРОГНАТЬ САМОПРОВЕРКУ'];
 for(const [i,id] of FD.cycles.entries()){
  const b=button(controls,label[i],()=>{
   const q=defence.repair(id,current());if(!q)return;
   restoreConsole(q.done?'Связь, лаборатории и сервисный контур восстановлены.':q.matched?'Шаг записан.':q.note);
  });
  b.disabled=i<(q.power??0)||q.phase!=='power';
 }
}
function action(){
 if(mode!=='play'||!target)return;
 if(target==='battleAid'){battle.use(targetKit,cam.position);hud();return;}
 if(target==='repairBase'){restoreConsole();return;}
 if(target==='debrief'){
  if(defence.debrief(current()))terminal('Доктор Вектор',[
   'Они не просто случайно проникают на наши территории. Они что-то ищут.',
   'И я начинаю подозревать, что знаю, что именно.',
   'Вектор передал координаты секретного комплекса. Проверь транспортный терминал: там появился новый маршрут.'
  ],'debrief');
  return;
 }
 if(target==='catalyst'){
  if(defence.catalyst(current()))terminal('С-05 · Учебный катализатор',['Катализатор меняет скорость реакции, не расходуясь суммарно. Это не то же самое, что кислотность. В журнал добавлен учебный контроль.'],'catalyst');
  return;
 }
 if(target==='vector'){vectorDialog();return;}
 if(typeof target==='object'){
  terminal(target.name,[target.message],'robot');fx(375,510,.12,.064);return;
 }
 const q=base.snapshot();
 switch(target){
  case 'travel':{
   terminal('Транспортный терминал',['Обратные маршруты открываются по действующим контрольным точкам. Прогресс базы сохраняется.'],'travel');
   const p=el($('logBody'),'div','','base-tools');
   if(viaHangar){
    const feedback=el($('logBody'),'p','');feedback.hidden=true;feedback.setAttribute('role','status');
    button(p,'ВЫЙТИ В ГОРОД / ЗЕМЛЯ',()=>{
     const handoff=campaignRoute.step('mayak-earth');
     if(handoff.ok){host.location.href=handoff.href;return;}
     feedback.hidden=false;feedback.textContent='Не удалось сохранить переход. Проверь доступ к сохранениям и попробуй снова.';
    });
    restLink(p,'Ангар 03:17','expedition.html?route=hangar0317');
    if(!resonance.found)restLink(p,'Эдем · образец С-01 в жилом отсеке','index.html');
   }
   if(!earlyVisit&&defence.snapshot().phase==='ready')restLink(p,'Комплекс «Генезис»','genesis.html');
   if(earlyVisit){el($('logBody'),'p','Для доступа к «Генезису» нужно найти ИРИС-04 в земной больнице и получить подтверждение от Вектора. Посадочная капсула не требуется.');break;}
   if(finale.returned){restLink(p,'Медицинское крыло','mayak-epilogue.html');restLink(p,'Маршруты Акта I','act-one-guide.html');}
   restLink(p,'Восточная больница','east-hospital.html');restLink(p,'Центральная площадь','night-square.html');if(!viaHangar)restLink(p,'Мёртвый город','night-city.html');break;
  }
  case 'personal':terminal('Личная комната объекта №07',['Койка закреплена. Наземные контрольные точки доступны через транспортный зал.','Запас медкомплектов: '+(q.items.aid??0)+'. Найденных образцов: '+base.samples().length+'.'],'personal');break;
  case 'color':open('Расцветка костюма','color');colors();break;
  case 'artefacts':case 'archive':cases(target);break;
  case 'chem':
   if(!earlyVisit&&vector.snapshot().lab&&defence.snapshot().phase==='lab'&&resonance.found===true){
    open('Рабочее место химии','labChoice');const row=el($('logBody'),'div','','base-tools');
    button(row,'ИССЛЕДОВАТЬ С-01',openStudy);button(row,'ПРОВЕРКА ВЕСОВ',()=>{open(G.science.chem.title,'chem');science('chem');});
    break;
   }
   open(G.science.chem.title,'chem');science('chem');break;
  case 'bio':open(G.science.bio.title,'bio');science('bio');break;
  case 'repair':terminal('Мастерская',['РЕМ-12 обслуживает грузовой привод. Искроконтроль и питание рабочего канала активны.'],'repair');break;
  case 'ward':{
   open('Пост диагностики костюма','ward');const p=$('logBody'),v=q.items.capacitor?120:100;
   if(finale.returned){el(p,'p','В отдельном крыле размещено 30 эвакуированных капсул. Диагностика костюма доступна здесь.');const nav=el(p,'div','','base-tools');restLink(nav,'Медицинское крыло','mayak-epilogue.html');restLink(nav,'Маршруты Акта I','act-one-guide.html');}
   diagnostic=Math.min(diagnostic,v);
   const a=el(p,'div','','base-gauge'),meter=el(a,'strong',diagnostic+' / '+v),r=el(p,'div','','base-tools');
   button(r,'ПОДЗАРЯДИТЬ КОНДЕНСАТОР',()=>{diagnostic=v;meter.textContent='НОМИНАЛ '+v+' / '+v;fx(441,614,.25);});
   el(p,'p',q.items.filters?'Фильтр выделения образцов активен.':'Штатный режим сканера.');break;
  }
  case 'shop':open('Магазин снабжения','shop');storefront('shop');break;
  case 'kit':open('Терминал улучшений','upgrade');storefront('upgrade');break;
  case 'storage':terminal('Ведомость склада',['ГРУЗ-05 переносит контейнер между приёмкой и полками. Химические контрольные материалы хранятся отдельно от биологических.'],'storage');break;
  case 'command':
   if(base.command(current()))terminal('Ретранслятор «Маяка»',['Внешний сигнал принят. Доктор Вектор у голографической карты; подойди, чтобы поговорить.'],'command');break;
 }
}
function journal(){
 const q=base.snapshot();open('Журнал «Маяка»','journal');
 const p=$('logBody');el(p,'p','Жетоны: '+q.credits+' · Посещено: '+q.visited.length+' / '+R.rooms.length+' · Образцы: '+base.samples().length);
 if(q.visited.length)el(p,'p','Посещённые помещения: '+R.rooms.filter(a=>q.visited.includes(a.id)).map(a=>a.label).join(', ')+'.');
 for(const name of q.completed)el(p,'p',G.science[name].title+': проверка выполнена.');
 if(q.milestones.command)el(p,'p','Ретранслятор на связи.');
 const d=defence.snapshot();
 if(d.awards.length)el(p,'p','С-01: контрольные среды сопоставлены, изменение свечения — часть вымышленного мира.');
 if(d.phase==='ready')el(p,'p','Оборона завершена. Координаты подземного комплекса «Генезиса» записаны.');
 const v=vector.snapshot();if(v.met)el(p,'p','Знакомство с Вектором зафиксировано. Темы: '+v.known.length+'/5.');
 if(v.lab)el(p,'p','Следующий этап: С-01 в химической лаборатории.');
 const r=el(p,'div','','base-tools');button(r,'ОБРАЗЦЫ',()=>cases('archive'));
}
$('start').onclick=begin;$('use').onclick=action;$('log').onclick=journal;$('closeLog').onclick=backclose;
const input=host.EdenDeckControls.mount(doc,{view,stick:$('stick'),nub:$('nub'),sprint:$('sprint'),jump:$('jump'),pause:$('pause'),weapon:$('weapon'),fire:$('fire'),focus:$('focus')},M,pref,{
 playing:()=>mode==='play',use:action,jump:()=>{const ok=jump.launch();if(ok)travelPetJump=true;return ok;},charge(){},weapon(){if(rush()){resonator=!resonator;hud();}},weaponAim:()=>rush(),pause,escape(){
  if(mode==='log')backclose();else if(mode==='pause'||mode==='down')begin();else pause();
 }
});
if(!ready){$('start').hidden=true;$('menuText').textContent='Для входа нужен подтверждённый переход из ангара 03:17 или контрольная точка в восточной больнице.';}
if(viaHangar){$('baseBack').href='expedition.html?route=hangar0317';$('baseBack').textContent='В АНГАР 03:17';}
if(earlyVisit)$('menuText').textContent='«Маяк» принял координаты из ангара 03:17. Транспортный зал открыт: через него можно выйти на Землю.';
else if(prior?.milestones?.received)$('start').textContent='ВЕРНУТЬСЯ НА БАЗУ';
function move(dt,a){
 const sens=.0027*(Number(pref.sensitivity)||1);
 yaw-=a.dx*sens;pitch=Math.max(-1.22,Math.min(1.19,pitch-a.dy*sens*(pref.invert?-1:1)));cam.rotation.set(pitch,yaw,0,'YXZ');
 const p=cam.position,vx=p.x,vz=p.z,scale=dt*(a.fast?5.39:3.74);
 const {x:dx,z:dz}=M.cameraMove(a.x,a.z,yaw,scale),n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14));
 for(let k=0;k<n;k++){
  if(R.pass(p.x+dx/n,p.z,.32))p.x+=dx/n;
  if(R.pass(p.x,p.z+dz/n,.32))p.z+=dz/n;
 }
 const len=Math.hypot(p.x-vx,p.z-vz),land=jump.tick(dt);p.y=1.66+jump.offset+(reduced?0:bob.tick(dt,len,a.fast,jump.offset,land));
 stepDist+=len;if(stepDist>(a.fast?1.52:1.16)&&!jump.active||land){stepDist=0;fx(105,60,.082,.048);}
}
let targetKit=null;
function hud(){
 const o=base.snapshot(),p=cam.position,rm=R.area(p.x,p.z);
 $('room').textContent='МАЯК / '+(rm?.label??'ЦЕНТРАЛЬНАЯ ГАЛЕРЕЯ').toUpperCase();
 const v=vector.snapshot(),vpose=vector.view(),dd=defence.snapshot(),arena=battle?.state(),most=dd.phase==='fight';
 $('heads').classList.toggle('alert',rush());
 $('fire').hidden=$('focus').hidden=$('weapon').hidden=$('defenceMeters').hidden=!most;
 $('weapon').textContent=resonator?'РЕЗОНАТОР':'ИЗЛУЧАТЕЛЬ';
 $('danger').hidden=!rush();
 if(rush())$('danger').textContent=dd.phase==='alert'?'ТРЕВОГА · У НАУЧНОГО АРХИВА':'ОБОРОНА · ВОЛНА '+(dd.wave+1)+' / 3';
 if(arena){$('hp').textContent=Math.ceil(arena.hp);$('battery').textContent=Math.floor(arena.battery);}
 $('integrity').textContent=Math.ceil(defence.integrity())+'%';
 $('objective').textContent=v.lab?'Подготовься к исследованию С-01':v.briefed?'Уточни у Вектора, что известно о кристалле':vpose.phase==='introducing'?'Доктор Вектор подходит к тебе':v.met?'Поговори с доктором Вектором':'Найди доктора Вектора в командном центре';
 if(earlyVisit)$('objective').textContent='Используй транспортный терминал: выход на Землю';
 if(!earlyVisit&&viaHangar&&v.lab&&!resonance.found)$('objective').textContent='Найди С-01 в жилом отсеке «Эдема»';
 if(dd.phase==='alert'||dd.phase==='fight')$('objective').textContent='Защити научный архив вместе с АТЛАСОМ';
 if(dd.phase==='power')$('objective').textContent='Восстанови аварийное питание в мастерской';
 if(dd.phase==='repair')$('objective').textContent='Найди Вектора рядом с образцом в командном центре';
 if(dd.phase==='ready')$('objective').textContent='Комплекс отмечен. Можно свободно осмотреть «Маяк».';
 if(epilogue.done)$('objective').textContent='Акт I завершён. Свободный режим «Маяка».';
 $('progress').textContent='СЕКТОРЫ '+o.visited.length+' / '+R.rooms.length;
 $('credits').textContent=o.credits;$('capacity').textContent=o.items.capacitor?120:100;
 target=null;let best=2.1;
 for(const [id,q] of Object.entries(R.targets)){
  const n=Math.hypot(p.x-q[0],p.z-q[1]);
  if(n<best){best=n;target=id;}
 }
 for(const o of roster){
  const n=Math.hypot(p.x-o.x,p.z-o.z);
  if(n<Math.min(best,1.78)){best=n;target=o;}
 }
 if(vector.near(p,Math.min(best,2.38)))target='vector';
 const close=(q,r=2.1)=>Math.hypot(q[0]-p.x,q[1]-p.z)<r;
 if(dd.phase==='power'&&close(FD.nodes.console))target='repairBase';
 if(dd.phase==='repair'&&close(FD.nodes.victory,2.6))target='debrief';
 if(['repair','ready'].includes(dd.phase)&&!dd.awards.includes('C05')&&close(FD.nodes.store))target='catalyst';
 if(rush()){
  target=null;targetKit=null;
  if(most&&arena&&arena.hp<96)for(const e of host.EdenMayakDefenceArena.support)
   if(!arena.used.includes(e.id)&&close([e.x,e.z],1.78)){target='battleAid';targetKit=e.id;break;}
 }
 $('use').hidden=!target;if(target)$('use').textContent=(lo?'':'E · ')+(target==='vector'?'ПОГОВОРИТЬ С ВЕКТОРОМ':target==='repairBase'?'ВОССТАНОВИТЬ ПИТАНИЕ':target==='debrief'?'ОБСУДИТЬ НАПАДЕНИЕ':target==='catalyst'?'ВЗЯТЬ С-05':target==='battleAid'?'ВЗЯТЬ АПТЕЧКУ':typeof target==='object'?'ГОВОРИТЬ: '+target.name:labels[target]);
 if(!minimap)return;
 const w=minimap.canvas.width,h=minimap.canvas.height,k=2.72,x=n=>w*.5+n*k,z=n=>12+(n+56)*k;
 minimap.fillStyle='#0d202f';minimap.fillRect(0,0,w,h);
 for(const q of R.rooms){minimap.fillStyle=o.visited.includes(q.id)?'#537489':'#35556a';minimap.fillRect(x(q.x0),z(q.z0),(q.x1-q.x0)*k,(q.z1-q.z0)*k);minimap.strokeStyle='#7faeba';minimap.strokeRect(x(q.x0),z(q.z0),(q.x1-q.x0)*k,(q.z1-q.z0)*k);}
 for(const q of roster){minimap.fillStyle=q.working?'#83e3d2':'#abb3db';minimap.beginPath();minimap.arc(x(q.x),z(q.z),3,0,7);minimap.fill();}
 if(most)for(const e of battle.units().enemies.filter(a=>a.hp>0)){minimap.fillStyle='#ffae95';minimap.fillRect(x(e.x)-3,z(e.z)-3,6,6);}
 const goal=dd.phase==='power'?FD.nodes.console:dd.phase==='repair'?FD.nodes.victory:rush()?FD.nodes.archive:earlyVisit?R.targets.travel:viaHangar&&v.lab&&!resonance.found?R.targets.travel:v.lab?R.targets.chem:[vpose.x,vpose.z];minimap.fillStyle='#ffd492';minimap.fillRect(x(goal[0])-4,z(goal[1])-4,8,8);
 minimap.save();minimap.translate(x(p.x),z(p.z));minimap.rotate(-yaw);minimap.fillStyle='#ddfaff';minimap.beginPath();minimap.moveTo(0,-8);minimap.lineTo(5,5);minimap.lineTo(-5,5);minimap.closePath();minimap.fill();minimap.restore();
}
const dir=new T.Vector3();
function frame(stamp){
 if(!art)return;requestAnimationFrame(frame);const elapsedWall=Math.max(0,(stamp-(last||stamp))/1000),dt=Math.min(.058,elapsedWall);last=stamp;
 soundtrack.tick(dt,.28+.72*(battle?.pressure()??0),pref.music??.62,mode==='play'&&sound&&defence.snapshot().phase==='fight'&&(battle?.pressure()??0)>0);
 if(!['play','log'].includes(mode)&&!dirty)return;
 const repaint=dirty;dirty=false;
 if(mode==='play'||mode==='log'){
  now+=dt;
  const before=defence.snapshot().phase;if(before==='alert')defence.tick(elapsedWall);
  if(mode==='log'&&!repaint){
   if(ends<=now&&(queue.length||!$('subtitle').hidden))speech();
   return;
  }
  if(mode==='play'){
   const ax=input.read(dt);if(mode!=='play')return;move(dt,ax);
   if(defence.snapshot().phase==='fight'){
    battle.tick(dt,cam.position);if(mode!=='play')return;
    if(ax.fire){
     cam.updateMatrixWorld(true);cam.getWorldDirection(dir);
     if(battle.fire(cam.position,dir,resonator)&&travelPet){
      const team=battle.units(),targets=team.enemies.filter(q=>q.hp>0).map(q=>({x:q.x,y:q.y+.92,z:q.z,apply:()=>battle.supportDamage(q.id)}));
      const friends=team.allies.filter(q=>q.hp>0).map(q=>({x:q.x,z:q.z,y:q.y,h:1.8,r:.49}));
      travelPet.support(dir,targets,{friends,worldClear:battle.canSupport});
     }
    }
    battleUnits.update(battle.units(),now);
   }
   travelPet?.tick(dt,{still:reduced,eva:ends>now||queue.length>0,quiet:!rush(),playerJump:travelPetJump});travelPetJump=false;
   const q=cam.position;
   battleArt.tick(dt,now,{phase:defence.snapshot().phase,aim:ax.aim,extra:resonator,x:q.x,z:q.z});
   const area=R.area(cam.position.x,cam.position.z);
   if(area)base.visit(area.id,current());
   if(now>=paintAt){paintAt=now+.10;hud();}
  }
  if(now>redAt)$('damage').style.opacity='0';
  if(!rush()){roster=schedule.update(dt);units.tick(roster);}
  else{if(roster.length){roster=[];units.tick([]);}units.setVisible?.(false);}
  if(!rush())units.setVisible?.(true);
  const a=R.area(cam.position.x,cam.position.z);
  const pose=vector.tick(dt,cam.position,a?.id==='command');
  const ds=defence.snapshot().phase;
  vectorModel.setVisible?.(cam.position.z< -29);
  vectorModel.pose(ds==='repair'?{...pose,x:FD.nodes.victory[0]-.48,z:FD.nodes.victory[1]-.58,gesture:.72}:pose,{voice:(spoken.startsWith('vector')||['mayakDefend','mayakSeek','mayakKnow','mayakBunker'].includes(spoken))&&spoken!=='vectorPresent'&&ends>now});
  if(ends<=now&&(queue.length||!$('subtitle').hidden))speech();
 }
 art.tick(cam,now,{labChem:gains.chem,labBio:gains.bio,artifactCount:base.samples().length,colour:palettes[base.snapshot().color??readColor()]?.[1]});renderer.render(art.scene,cam);
}
})(window,document);
