(function(host){
'use strict';
const W=host.EdenExpeditionWorld;
const initial=()=>({briefed:false,token:false,record:false,lab:false,chem:false,artifact:false,secret:false,bayNote:false,bayCache:false,complete:false,cassette:false,transp:false,prism:false,domeComplete:false,strip:false,spectra:false,core:false,relayComplete:false,liveContact:false,mixComplete:false,filterComplete:false,osmosisComplete:false,bootTrace:false,beaconTest:false,voidKey:false,voidDone:false,markPanel:false,markScope:false,markCrew:false,markDone:false,microComplete:false,cityWater:false,cityGarden:false,citySignal:false,cityArchive:false,cityStamp:false,cityLog:false,cityOxCold:false,cityOxWarm:false,cityOxygen:false,vaultEnzyme:false,vaultRedox:false,vaultCore:false,syncDone:false,zeroWest:false,zeroEast:false,zeroGate:false,zeroCore:false,zeroDensity:false,sixMirror:false,sixLine:false,sixReply:false,sixWindowReady:false,sixWindowDone:false,sixTransferDone:false,sixRescue:false,leraDebrief:false,cargoLedger:false,cargoGate:false,cargoCab:false,gearCell:false,gearKit:false});
const supplyRewards=Object.freeze({complete:4,domeComplete:3,relayComplete:3,voidDone:3,markDone:3,cityArchive:3,cityLog:1,cityOxygen:2,vaultCore:3});
const gearCost=Object.freeze({gearCell:4,gearKit:3});
function supplyBalance(s){
 const earned=Object.entries(supplyRewards).reduce((sum,[id,n])=>sum+(s[id]===true?n:0),0);
 const spent=Object.entries(gearCost).reduce((sum,[id,n])=>sum+(s[id]===true?n:0),0);
 return Math.max(0,earned-spent);
}
function cityExperiment(station,readings,action){
 if(station==='cityWater'){
  if(action==='calibrate')return {...readings,reference:7};
  if(readings.reference!==7)return readings;
  if(action==='A')return {...readings,A:4.2};
  if(action==='B')return {...readings,B:7.1};
 }else if(station==='cityGarden'){
  if(action==='dry'||action==='wet')return {...readings,[action]:true};
  if(action==='wait'&&readings.dry===true&&readings.wet===true)return {...readings,dry:0,wet:8};
 }
 return readings;
}
const osmosisSamples=[
 {letter:'А',name:'Чистая вода',liquid:'#4fbbd5',before:500,after:540},
 {letter:'Б',name:'Концентрированный раствор соли',liquid:'#738dd8',before:500,after:455}
];
const osmosisStart=()=>({phases:[0,0],elapsed:false,recorded:false});
function osmosisStep(s,action,index){
 const unchanged=note=>({state:s,note});
 if(action==='reset')return {state:osmosisStart(),note:'На столе два новых образца.'};
 if(action==='wait'){
  if(s.elapsed||s.phases.some(p=>p!==2))return unchanged('Сначала помести оба взвешенных образца в стаканы.');
  return {state:{...s,elapsed:true},note:'Таймер закончил одинаковую выдержку. Достань оба образца.'};
 }
 if(action==='record'){
  if(s.recorded||s.phases.some(p=>p!==5))return unchanged('Нужны оба показания весов после опыта.');
  return {state:{...s,recorded:true},note:'Сравнение сохранено в журнале базы.'};
 }
 if(![0,1].includes(index))return unchanged('Выбери образец А или Б.');
 const phase=s.phases[index],row=osmosisSamples[index],letter=row.letter;
 let note;
 if(action==='weigh'&&phase===0)note='Исходная масса '+letter+': 5,00 г.';
 else if(action==='soak'&&phase===1)note='Образец '+letter+' в стакане: '+row.name.toLowerCase()+'.';
 else if(action==='remove'&&phase===2&&s.elapsed)note='На образце '+letter+' остались капли. Промокни его перед взвешиванием.';
 else if(action==='blot'&&phase===3)note='С образца '+letter+' убрана только жидкость с поверхности.';
 else if(action==='weighFinal'&&phase===4)note='Масса '+letter+' после выдержки: '+grams(row.after)+' г.';
 else return unchanged('Сначала выполни предыдущий шаг для этого образца.');
 const phases=s.phases.slice();phases[index]++;
 return {state:{...s,phases},note};
}
const slides=[
 {name:'Пустое стекло',target:0},
 {name:'Внутренняя кожица луковицы',target:2},
 {name:'Лист элодеи',target:-2}
];
const microStart=()=>({slide:-1,focus:0,power:4,seen:[false,false,false]});
const microSharp=s=>s.slide>=0&&(s.slide===0||s.focus===slides[s.slide].target+(s.power===10?1:0));
function microStep(state,action,arg){
 const s=state;
 if(action==='slide')return [0,1,2].includes(arg)?{...s,slide:arg,focus:0,power:4}:s;
 if(action==='change')return {...s,slide:-1};
 if(action==='reset')return microStart();
 if(s.slide<0)return s;
 if(action==='record'&&microSharp(s)&&(s.slide===0||s.power===10)){
  const seen=s.seen.slice();seen[s.slide]=true;return {...s,seen};
 }
 if(action==='focus'&&[-1,1].includes(arg))return {...s,focus:Math.min(5,Math.max(-5,s.focus+arg))};
 if(action==='zoom'&&s.slide>0&&[4,10].includes(arg)&&(arg===4||microSharp(s)))return {...s,power:arg};
 return s;
}
function microImage(s){
 const fresh=s.slide<0, green=s.slide===2, blank=s.slide<=0;
 const low=s.power===4, target=slides[s.slide]?.target??0;
 const blur=blank?0:Math.min(7,Math.abs(s.focus-target-(low?0:1))*2.15);
 const color=fresh?'#132027':green?'#b8c88d':s.slide===0?'#d2d1bb':'#d2b3a0';
 const edge=green?'#4f724a':'#856357',fill=green?'#8eb16f':'#c58d79',dot=green?'#4e7c35':'#884b45';
 const cellW=green?31:50,cellH=green?26:28,parts=[];
 if(!blank){
  for(let j=-1;j<8;j++)for(let k=-2;k<8;k++){
   const x=k*cellW+(j%2)*cellW*.38,y=j*cellH;
   const offset=(n,g)=>Math.round(Math.sin(n*2.19+j*.79+g)*2.4);
   const bend=offset(k,0),lt=x+bend,rt=x+cellW+offset(k+1,0),lb=x+offset(k,1),rb=x+cellW+offset(k+1,1);
   const rect='<path d="M'+lt+' '+y+' H'+rt+' L'+rb+' '+(y+cellH)+' H'+lb+' Z" fill="'+fill+'" fill-opacity="'+(.16+((k+j+20)%4)*.06)+'" stroke="'+edge+'" stroke-width="'+(green?1.05:.74)+'"/>';
   const inner=low?'':green?[[6,5],[13,4],[24,7],[20,20],[8,19],[26,14]].map(([a,b],i)=>'<ellipse cx="'+(x+a+Math.sin(k+j+i))+'" cy="'+(y+b+Math.cos(k-j+i))+'" rx="'+(1.12+(i%2)*.22)+'" ry=".92" fill="'+dot+'" opacity=".92"/>').join(''):'<ellipse cx="'+(x+cellW*.73+bend)+'" cy="'+(y+cellH*.43)+'" rx="3.3" ry="2.55" fill="'+dot+'" opacity=".67"/>';
   parts.push(rect+inner);
  }
 }
 return '<svg viewBox="0 0 220 180" role="img" aria-label="Схематическое поле зрения микроскопа"><defs><clipPath id="visionClip"><circle cx="110" cy="90" r="85"/></clipPath><radialGradient id="visionShade"><stop offset="60%" stop-color="#0b1915" stop-opacity="0"/><stop offset="100%" stop-color="#0b1915" stop-opacity=".50"/></radialGradient></defs><g clip-path="url(#visionClip)"><rect width="220" height="180" fill="'+color+'"/>'
  +'<g style="filter:blur('+blur+'px)" transform="translate(110 90) scale('+(low?.86:2.15)+') translate(-110 -90)">'+parts.join('')+'</g>'
  +(fresh?'<text x="110" y="95" text-anchor="middle" fill="#a5bad0" font-size="10">НЕТ ПРЕПАРАТА</text>':'<circle cx="110" cy="90" r="86" fill="url(#visionShade)"/>')+'</g><circle cx="110" cy="90" r="86" stroke="#57747c" stroke-width="1.5" fill="none"/></svg>';
}
const grams=centigrams=>(centigrams/100).toFixed(2).replace('.',',');
const hangarMilestones=Object.freeze(['token','record','lab','chem','artifact']);
const hangarNext=state=>hangarMilestones.find(key=>!state[key])||'return';
function next(state,mode){
 if(mode==='cargo')return !state.cargoLedger?'cargoLedger':!state.cargoGate?'cargoScale':!state.cargoCab?'cargoCab':'cargoExit';
 if(mode==='six')return !state.sixMirror?'sixMirror':!state.sixLine?'sixLine':!state.sixReply?'sixDesk':!state.sixWindowDone?'sixWindow':!state.sixTransferDone?'sixTransfer':!state.sixRescue?'sixWindow':state.leraDebrief&&!state.cargoCab?'cargoHatch':'sixExit';
 if(mode==='zero')return !state.zeroWest?'zeroWest':!state.zeroEast?'zeroEast':!state.zeroGate?'zeroGate':!state.zeroCore?'zeroCore':!state.zeroDensity?'zeroDensity':!state.sixRescue?'sixLift':'return';
 if(mode==='vault')return !state.vaultEnzyme?'vaultEnzyme':!state.vaultRedox?'vaultRedox':!state.vaultCore?'vaultCore':'vaultExit';
 if(mode==='city')return !state.cityWater?'cityWater':!state.cityGarden?'cityGarden':!state.citySignal?'citySignal':!state.cityArchive?'cityArchive':'return';
 if(mode==='mark')return !state.markPanel?'markPanel':!state.markScope?'markScope':!state.markCrew?'markCrew':'return';
 if(mode==='base'&&state.markCrew&&!state.markDone)return 'array';
 if(mode==='void')return !state.bootTrace?'bootTrace':!state.beaconTest?'beaconTest':!state.voidKey?'voidKey':'return';
 if(mode==='base'&&state.voidKey&&!state.voidDone)return 'array';
 if(mode==='relay')return !state.strip?'strip':!state.spectra?'spectra':!state.core?'core':'return';
 if(mode==='base'&&state.core&&!state.relayComplete)return 'array';
 if(mode==='dome')return !state.cassette?'cassette':!state.transp?'transp':!state.prism?'prism':'return';
 if(mode==='base'&&state.prism&&!state.domeComplete)return 'array';
 if(mode==='base'&&state.sixRescue&&!state.leraDebrief)return 'lera';
 if(mode==='base'&&state.vaultCore&&!state.syncDone)return 'sync';
 if(mode==='base')return state.artifact&&!state.complete?'array':state.briefed?'portal':'brief';
 return !state.token?'token':!state.record?'record':!state.lab?'lab':!state.artifact?(state.chem?'artifact':'chem'):'return';
}
const lines={
 hangarArrival:['ЭВА',host.EdenVoices?.lines?.hangarArrival?.text??'Ангар 03:17. Первый ориентир: западный шлюз.'],
 vaultIn:['ЭВА','Журнал в городе привёл нас к исходным данным. Здесь два обхода вокруг серверного ряда. Проверь оба прибора, прежде чем поднимать архив.'],
 vaultCore:['ГЕРОЙ','В журнале прямо сказано: первым пропал экипаж, а сигнал на Земле оставили специально. Беру оригинал.'],
 cityIn:['ЭВА','Сигнал слабый. Тут не один проход: главная дорога и два обхода вдоль домов. Найди станцию воды и сад, порядок не важен.'],
 cityArchive:['ГЕРОЙ','Значит, здесь кто-то отвечал уже после эвакуации. Ладно. Несу журнал на Маяк.'],
 ready:['ЭВА','Координаты загружены. Портал готов к переходу.'],
 intro:['ЭВА','Мы на базе «Маяк». Прежде чем идти через портал, подойди к столу связи.'],
 portal:['ЭВА','Портал ведёт в ангар «Эдема». Обратный маяк привязан к базе.'],
 in:['ГЕРОЙ','Ангар тот же. А часы опять стоят на 03:17.'],
 token:['ГЕРОЙ','Знакомый жетон. Значит, она дошла досюда.'],
 record:['ЭВА','Слышу перекличку. Это семеро из экипажа, не весь «Эдем».'],
 lab:['ЭВА','Сравниваем не проценты сами по себе, а то, что отличает камеры.'],
 chem:['ЭВА','Не всякое растворённое вещество даёт ионы. Проверь контроль, прежде чем выбрать образец.'],
 artifact:['ГЕРОЙ','ЭВА, якорь у меня. Держи путь домой.'],
 returned:['ЭВА','Сигнал стабилен. Отнеси якорь в архив.'],
 complete:['ЭВА','Семеро отозвались. Якорь открыл ещё одну точку: «Тихий купол».'],
 domeIn:['ГЕРОЙ','На Земле за этим отсеком не было леса. Здесь он успел вырасти.'],
 cassette:['ЭВА','Лера оставила запись после 03:17. Это место существует уже не один день.'],
 transp:['ЭВА','Смотри на массу и контрольный горшок. Надпись «сухо» ничего не измеряет.'],
 prism:['ГЕРОЙ','Есть призма. Забираем её, пока купол ещё помнит, кто мы.'],
 domeComplete:['ЭВА','На призме карта. Лера нарисовала её после того, как пропала с радаров.'],
 relayIn:['ГЕРОЙ','Так вот что было за стеной. ЭВА, слышишь этот гул?'],
 strip:['ЭВА','Передатчик выключен у них, не у нас. Восстанови охлаждение через стенд.'],
 spectra:['ЭВА','Контур готов. Шлюз к передатчику разблокирован.'],
 core:['ГЕРОЙ','У меня их ответ. Держи вход открытым, ЭВА.'],
 relayComplete:['ЭВА','Земля ответила на сигнал. Теперь экипаж знает, что его ищут.'],
 relayTest:['ГЕРОЙ','Если это запись, она не ответит на вопрос, которого ещё не слышала. Проверим.'],
 voidIn:['ГЕРОЙ','ЭВА. За дверью не коридор. Там небо.'],
 bootTrace:['ЭВА','Рисунок подошвы совпадает с комплектом Леры. Это след, не доказательство её текущего местоположения.'],
 beaconTest:['ЭВА','Маяк держится. Дверь больше не прыгает.'],
 voidKey:['ЛЕРА','Это твой сигнал? Вижу его. Не переходи. Сначала я пришлю кое-что настоящее.'],
 voidDone:['ЭВА','База приняла медпакет. Впервые через переход прошёл предмет.'],
 markIn:['ГЕРОЙ','Трубы ещё тёплые. Здесь кто-то держал питание.'],
 markPanel:['ЭВА','Вторая группа ушла к капсуле. Они оставили инструкцию у щитовой.'],
 markScope:['ЭВА','Канал ответил на обе серии. Шлюз открыт.'],
 markCrew:['ГЕРОЙ','Маяк, приём. Трое в капсуле. ЭВА, принимай.'],
 markDone:['ЭВА','Трое на базе. Принято. Теперь это не только голос и не только предмет.'],
 relayLive:['ЛЕРА','Двенадцать. А теперь слушай: мы не в ангаре. Мы смотрим на него снаружи. Дверь стоит посреди пустоты.']
};
const archetypes={
 scuttler:{speed:2.22,notice:13,ready:2.3,reach:2.1,wind:.56,recover:.86,dmg:7,color:0xffba70,label:'Прыгун идёт на рывок'},
 husk:{speed:1.55,notice:15,ready:1.89,reach:1.76,wind:.76,recover:1.1,dmg:10,color:0xff8e65,label:'Бродяга замахивается'},
 sentinel:{speed:1.13,notice:17,ready:3.05,reach:2.85,wind:1.16,recover:1.48,dmg:16,color:0xf8a15d,label:'Страж собирает импульс'}
};
function creatureStep(enemy,dt,d,visible){
 const tune=archetypes[enemy.kind];
 switch(enemy.phase){
  case 'wind':
   enemy.time-=dt;
   if(enemy.time>0)return 'wind';
   enemy.phase='recover';enemy.time=tune.recover;
   return visible&&d<=tune.reach?'impact':'miss';
  case 'recover':
   enemy.time-=dt;
   if(enemy.time>0)return 'rest';
   enemy.phase='hunt';return 'rest';
  default:
   if(visible&&d<=tune.ready){enemy.phase='wind';enemy.time=tune.wind;return 'tell';}
   return d<tune.notice?'move':'idle';
 }
}
function creatureHit(enemy){
 enemy.stagger=.21;
 if(enemy.phase==='wind'&&enemy.kind!=='sentinel'){enemy.phase='recover';enemy.time=.55;}
 return --enemy.hp<=0;
}
function impactFX(T,scene){
 const count=48,positions=new Float32Array(count*3),velocity=new Float32Array(count*3),alive=new Float32Array(count),life=new Float32Array(count),hue=new Float32Array(count),level=new Float32Array(count);
 let cursor=0;
 const geo=new T.BufferGeometry();
 const attr=(name,values,n)=>geo.setAttribute(name,new T.BufferAttribute(values,n).setUsage(T.DynamicDrawUsage));
 attr('position',positions,3);attr('level',level,1);attr('sparkTone',hue,1);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute float level; attribute float sparkTone; varying float intensity; varying float tint;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);intensity=level;tint=sparkTone;gl_PointSize=clamp(34.*(.7+level)/max(.3,-p.z),1.,7.);gl_Position=projectionMatrix*p;}`,
  fragmentShader:`
   varying float intensity; varying float tint;
   void main(){vec2 v=abs(gl_PointCoord-.5);float mask=1.-smoothstep(.055,.48,v.x+v.y);vec3 c=mix(vec3(1.,.51,.22),vec3(.31,.9,1.),tint);gl_FragColor=vec4(c,mask*intensity);}`
 });
 const dots=new T.Points(geo,mat);dots.frustumCulled=false;dots.visible=false;dots.name='Импульс / искры';scene.add(dots);
 function emit(x,y,z,dx,dy,dz,kind,preset){
  const n=preset==='low'?5:preset==='high'?14:9;
  for(let i=0;i<n;i++){
   const k=cursor++%count,j=k*3;
   positions[j]=x;positions[j+1]=y;positions[j+2]=z;
   const rand=Math.random;velocity[j]=-dx*(.8+rand()*1.7)+(rand()-.5)*3.1;
   velocity[j+1]=-dy*.6+.46+rand()*2.2;
   velocity[j+2]=-dz*(.8+rand()*1.7)+(rand()-.5)*3.1;
   life[k]=alive[k]=.13+rand()*.32;hue[k]=kind==='wall'?0:1;level[k]=1;
  }
  dots.visible=true;
 }
 function tick(dt){
  if(!dots.visible)return;
  let live=false;
  for(let i=0;i<count;i++){
   if(!alive[i])continue;
   alive[i]=Math.max(0,alive[i]-dt);level[i]=alive[i]/life[i];if(!alive[i])continue;
   live=true;const j=i*3;
   velocity[j+1]-=5.1*dt;
   positions[j]+=velocity[j]*dt;positions[j+1]=Math.max(.026,positions[j+1]+velocity[j+1]*dt);positions[j+2]+=velocity[j+2]*dt;
  }
  dots.visible=live;for(const k of ['position','level','sparkTone'])geo.attributes[k].needsUpdate=true;
 }
 return {emit,tick,dispose(){scene.remove(dots);geo.dispose();mat.dispose();}};
}
function enemyShadow(T,doc){
 const canvas=doc.createElement('canvas');canvas.width=canvas.height=64;const c=canvas.getContext('2d');
 const grad=c.createRadialGradient(32,32,1,32,32,31);
 grad.addColorStop(0,'rgba(6,7,10,.62)');grad.addColorStop(.42,'rgba(6,7,10,.42)');grad.addColorStop(1,'rgba(6,7,10,0)');
 c.fillStyle=grad;c.fillRect(0,0,64,64);
 const image=new T.CanvasTexture(canvas),geo=new T.PlaneGeometry(1.95,1.64);
 const mat=new T.MeshBasicMaterial({map:image,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 return {create(size){const m=new T.Mesh(geo,mat);m.name='Тень противника';m.rotation.x=-Math.PI*.5;m.scale.setScalar(size);return m;},
 dispose(){geo.dispose();mat.dispose();image.dispose();}};
}
const recordings=Object.freeze(Object.fromEntries(Object.entries(host.EdenLiveVoice?.clips||{}).filter(([key,name])=>
 Object.hasOwn(lines,key)&&typeof name==='string'&&/^(eva|hero|lera)-\d{2}\.mp3$/.test(name)&&
 name.startsWith(({ЭВА:'eva',ГЕРОЙ:'hero',ЛЕРА:'lera'})[lines[key][0]]+'-')
)));
const background={base:['ambience/base.mp3',.42],raid:['ambience/raid.mp3',.50],dome:['ambience/dome.mp3',.46],relay:['ambience/relay.mp3',.52],void:['ambience/dome.mp3',.34],mark:['ambience/relay.mp3',.39],city:['ambience/raid.mp3',.25],vault:['ambience/relay.mp3',.30],zero:['ambience/base.mp3',.27],six:['ambience/relay.mp3',.27],cargo:['ambience/relay.mp3',.21]};
// Listener-relative bearing; x/z is the offset from listener to source.
function creatureMix(x,z,yaw,tell,covered){
 const d=Math.hypot(x,z),right=x*Math.cos(yaw)-z*Math.sin(yaw),front=-x*Math.sin(yaw)-z*Math.cos(yaw);
 const pan=Math.max(-.84,Math.min(.84,right/Math.max(3,d)*.84));
 const side=Math.abs(right)>Math.abs(front)?(right>0?'справа':'слева'):front>=0?'впереди':'сзади';
 const attenuation=Math.max(0,1-d/(tell?18:22))**1.25;
 return {side,pan,d,attenuation,volume:(tell?.76:.51)*attenuation*(covered?.44:1),cutoff:covered?1050:17600};
}
function footSurface(mode,x,z){
 return mode==='base'||mode==='zero'||mode==='six'||mode==='cargo'||mode==='vault'||mode==='relay'||mode==='mark'||mode==='void'&&Math.abs(x)<4.5||mode==='raid'&&Math.abs(x)<3.75&&z>-16.2&&z<4.8?'metal':'stone';
}
const reagents={acid:'Лимонная кислота',base:'Гидрокарбонат натрия',water:'Вода'};
function mixTrial(before,id){
 const total=before.acid+before.base+before.water;
 if(!Object.prototype.hasOwnProperty.call(reagents,id)||total>=50)return null;
 const batch={...before,[id]:before[id]+5};
 // Each acid portion and each bicarbonate portion represent equal
 // reactive equivalents, not necessarily equal molar concentrations.
 const newGas=Math.min(batch.acid,batch.base)-Math.min(before.acid,before.base);
 return {batch,total:total+5,newGas:newGas/5};
}
const freshFilter=()=>({water:false,stirred:false,paper:false,filtered:false,evaporated:false});
function filterStep(s,action){
 const msg='Сначала налей воду и размешай смесь, чтобы растворить соль.';
 if(action==='restart')return {state:freshFilter(),note:'Сухая смесь в новом стакане.'};
 if(action==='water'&&!s.water&&!s.filtered)return {state:{...s,water:true},note:'Вода добавлена. Песок виден на дне.'};
 if(action==='stir'&&s.water&&!s.filtered)return {state:{...s,stirred:true},note:'Соль растворилась. Песчинки ещё можно увидеть.'};
 if(action==='paper'&&!s.filtered)return {state:{...s,paper:true},note:'Бумага установлена в воронке.'};
 if(action==='stir')return {state:s,note:'Чтобы размешать раствор, сначала налей воду.'};
 if(action==='filter'){
  if(!s.paper)return {state:s,note:'Воронка сама по себе песок не задержит. Вставь фильтровальную бумагу.'};
  if(!s.water||!s.stirred)return {state:s,note:msg};
  if(!s.filtered)return {state:{...s,filtered:true},note:'Песок остался на бумаге. Прозрачный солевой раствор прошёл в колбу.'};
 }
 if(action==='evaporate'&&s.filtered&&!s.evaporated)return {state:{...s,evaporated:true},note:'В игре время ускорилось: вода испарилась, в чашке остались кристаллы соли.'};
 return {state:s,note:'На этом шаге действие недоступно.'};
}
function install(doc,T){
const $=id=>doc.getElementById(id),jump=host.EdenMotion?.jumping();
let save=initial();
let cityPractice=null;
function pull(key,fallback){try{let v=host.localStorage.getItem(key);return v===null?fallback:v}catch{return fallback}}
function write(key,v){try{host.localStorage.setItem(key,v)}catch{}}
let checkpointStorage=null;try{checkpointStorage=host.localStorage}catch{}
host.EdenMobileHud?.mount(doc,$,checkpointStorage);
const campaignRoute=host.EdenCampaignRoute?.open(checkpointStorage);
const hangarRequested=/(?:^|[?&])route=hangar0317(?:&|$)/.test(host.location?.search||'');
const canonicalHangar=hangarRequested&&campaignRoute?.unlocked('hangar')===true;
const archiveRequested=!hangarRequested&&(/(?:^|[?&])mode=archive(?:&|$)/.test(host.location?.search||'')
 ||campaignRoute?.get().status==='valid');
const archivePrefix='eden-archive-';
const archiveStorage=archiveRequested&&checkpointStorage?{
 getItem(key){
  const isolated=checkpointStorage.getItem(archivePrefix+key);
  // Import a pre-graph archive on first save only; never import a modern Hangar slot.
  return isolated??(campaignRoute?.get().status==='empty'?checkpointStorage.getItem(key):null);
 },
 setItem(key,value){return checkpointStorage.setItem(archivePrefix+key,value);}
}:checkpointStorage;
const campaignStore=host.EdenCheckpoints.open(archiveStorage,'expedition',save);
const campaignRead=campaignStore.inspect();
if(campaignRead.data)for(const k of Object.keys(save))save[k]=campaignRead.data[k]===true;
let prologueFinished=false;
const prev=host.EdenCheckpoints.open(checkpointStorage,'prologue').load();prologueFinished=prev?.stage===5&&prev?.relay===4;
if(prologueFinished&&!hangarRequested){
 $('arrivalBrief').textContent='Контакт с «Эдемом» подтвердился. По координатам, сохранённым у антенны, ЭВА нашла точку входа на «Маяке». Войди на базу и подойди к столу связи.';
 if(!save.briefed)$('play').textContent='Продолжить с «Маяка»';
}
if(hangarRequested){
 $('routeLinks').hidden=false;
 $('play').hidden=!canonicalHangar;
 $('play').textContent='Войти в ангар 03:17';
 $('arrivalBrief').textContent=canonicalHangar?'Переход с «Эдема» завершён. Найди улики и фазовый якорь, чтобы восстановить связь с «Маяком».':'Ангар ещё не открыт в сюжетной кампании. Сначала войди в портал на «Эдеме».';
}
if(archiveRequested){
 $('arrivalBrief').textContent='Архивные вылазки: отдельная ветка и отдельное сохранение. Основной маршрут продолжается через «Продолжить» в меню «Эдема».';
 $('play').textContent='Войти в архивную вылазку';
}
const MissionJournal=host.EdenMissionJournal;
let missionEvent=campaignRead.data?.hangarJournalEvent??null;
let missionRows=MissionJournal?.hangarRows(save)??[];
const initialHangarVitals=canonicalHangar?campaignRoute.entryVitals?.():null;
const loadedHangarVitals=canonicalHangar?host.EdenCampaignRoute.travelVitals?.(campaignRead.data?.hangarVitals,save.gearCell?30:24):null;
const returningHangar=canonicalHangar&&(hangarMilestones.some(k=>save[k])||missionRows.some(r=>r.done));
const checkpoint=()=>{
 backdropFresh=false;if(cityPractice)return false;
 const rows=MissionJournal?.hangarRows(save)??[];
 const hangarJournalEvent=MissionJournal?.remember(missionRows,rows,missionEvent)??null;
 const hangarVitals=canonicalHangar&&mode==='raid'?host.EdenCampaignRoute.travelVitals?.({hp,ammo:energy},chargeCap()):null;
 const ok=campaignStore.save({...save,hangarJournalEvent,...(hangarVitals?{hangarVitals}:{})});
 if(ok){missionRows=rows;missionEvent=hangarJournalEvent;}
 return ok;
};
let travelPet=null,travelCaption=null,travelPetJump=false;
let hangarIntro=null,hangarIntroShown=false;
let world,cam,renderer,mode='base',keys={},started=false,paused=false,modal=false,map=false;
let hangarMapSurvey=new Set();
let yaw=0,pitch=0,aim=false,optic=0,running=false,energy=24,hp=100,recoil=0,damage=0,transition=0,hit=0,defeat=0,grace=0,threatText='',lastTone=-1000,kitUsed=false;
const chargeCap=()=>!cityPractice&&save.gearCell?30:24;
let enemies=[],signals=[],signalGeo,equipment,impactLayer,plasmaLayer,shadowLayer,step=0,frameAt=0,hudAt=0,auto,ratio=0,oldPad={},padAim=false,urbanPursuit=null;
let fireX=0,fireY=0,fireTravel=0;
let joystick=null,lookId=null,fireId=null,sx=0,sy=0,stickX=0,stickY=0,lastX=0,lastY=0,touchDX=0,touchDY=0,dragged=false,shotAt=0;
let footAudio=null,radioAudio=null,radioPlayer=null,radioGeneration=0,machineAudio=null,timer;
const creatureClips=[];
let cue=null,cueAt=0,soundAt=0;
function releaseCreature(c){c.clip.pause();c.source?.disconnect();c.pan?.disconnect();c.filter?.disconnect();c.gain?.disconnect();}
function clearCue(){cue=null;$('soundCue').hidden=true;$('soundCue').textContent='';}
function stopCreatureAudio(){
 for(const c of creatureClips.splice(0))releaseCreature(c);
 clearCue();
}
let visualTier=0,worldPreset='',lastSceneFrame=-Infinity,backdropFresh=false;
const emptyRoute=Object.freeze([]);
let searchRoute=null,routeStamp='',route=emptyRoute,lastRouteX=Infinity,lastRouteZ=Infinity;
let miniView=null;
const labBatch=()=>({acid:0,base:0,water:0});
const labFlasks=()=>({slots:[labBatch(),labBatch()],active:0});
const trialKind=b=>b.acid>0&&b.base>0?'reaction':b.water>0&&((b.acid>0)!==(b.base>0))?'control':null;
let flask,selectedReagent,filterState,osmosisState,microscope,beaconReads={};
const Eva=host.EdenContextHelp, StoryMode=host.EdenStoryMode;
const visualCue=host.EdenVisualCues?.mount($);
StoryMode?.bind($('storyMode'));
let hangarHelp=null,helpTime=0,hangarPush=false;
function resetHangarHelp(){
 if(!Eva||!canonicalHangar)return;
 hangarHelp=Eva.mount($,Eva.create({guided:()=>StoryMode?.active()===true}),()=>{
  const eligible=started&&!paused&&!modal&&!map&&!doc.hidden&&mode==='raid',id=objectiveKey();
  const t=world?.layout.targets[id], x=cam?.position.x,z=cam?.position.z;
  const noAttack=$('threat').hidden&&grace===0;
  return {key:'hangar-'+id,eligible,quiet:eligible&&$('radio').hidden&&noAttack,
   distance:t?(route.length&&host.EdenPlayerNavigation?host.EdenPlayerNavigation.length(x,z,route):Math.hypot(x-t[0],z-t[1])):null,place:t?.[2]};
 },{auto:()=>pull(Eva.preference,'on')!=='off'});
 helpTime=0;hangarPush=false;
}
function noteHangarGate(dx,dz){
 if(locked()&&Eva?.towardsGate(world?.layout.gate,cam.position.x,cam.position.z,dx,dz))hangarHelp?.locked();
}
const guide=$('guide');guide.checked=pull('eden-exp-guide','on')==='on';
guide.onchange=()=>{write('eden-exp-guide',guide.checked?'on':'off');if(world){routeStamp='';update();}};

let motionPref;try{motionPref=JSON.parse(pull('eden-accessibility-v1','{}'))?.motion;}catch{}
const reduced=typeof motionPref==='boolean'?motionPref:matchMedia('(prefers-reduced-motion: reduce)').matches;
const arrivalExposure=host.EdenPerformance?.exposureRamp?.();
const planar=new T.Vector3(),UP=new T.Vector3(0,1,0),origin=new T.Vector3(),direction=new T.Vector3(),target3=new T.Vector3(),ray=new T.Ray(),hitVec=new T.Vector3(),tmpBox=new T.Box3();
const captions=$('captions');captions.checked=pull('eden-exp-sound-captions','off')==='on';
captions.onchange=()=>{write('eden-exp-sound-captions',captions.checked?'on':'off');if(!captions.checked&&!cue?.tell)clearCue();};
const quality=$('quality'),scheme=$('scheme'),audio=$('audio'),ambient=$('ambience'),ambientOn=$('ambientOn');
ambientOn.checked=pull('eden-exp-ambient','on')==='on';
let currentLoop='',lastHangarRoom;
function syncAmbient(){
 if(!started||paused||doc.hidden||!audio.checked||!ambientOn.checked){ambient.pause?.();return;}
 const [clip,loud]=background[mode];
 if(currentLoop!==clip){ambient.pause?.();ambient.src=clip;currentLoop=clip;}
 ambient.volume=loud*(radioAudio&&!radioAudio.paused ? .40 : 1)*(world?.layout&&cam&&W.areaZone(world.layout,cam.position.x,cam.position.z)==='oxygen'?.57:1);
 if(ambient.paused!==false)ambient.play?.()?.catch(()=>{});
}
ambientOn.onchange=()=>{write('eden-exp-ambient',ambientOn.checked?'on':'off');syncAmbient();};

quality.value=pull('eden-quality',matchMedia('(pointer:coarse)').matches?'low':'medium');scheme.value=pull('eden-exp-controls','auto');audio.checked=pull('eden-sound','on')==='on';
function audioClip(src,volume=.56,rate=1){if(!audio.checked)return null;try{const a=new Audio(src);a.volume=volume;a.playbackRate=rate;a.play().catch(()=>{});return a}catch{return null}}
function stopRadio(){
 const clip=radioAudio;radioAudio=null;radioGeneration++;
 if(clip){clip.onplaying=clip.onended=clip.onerror=null;clip.pause();}
 syncAmbient();
}
function subtitle(id){
 const row=lines[id];if(!row)return;
 $('speaker').textContent=row[0];$('words').textContent=row[1];$('radio').hidden=false;
 const hide=()=>{$('radio').hidden=true;};
 const reading=Math.max(4400,Math.min(10400,row[1].length*55+1200));
 clearTimeout(timer);timer=setTimeout(hide,reading);
 stopRadio();
 const origin=id==='hangarArrival'?'voices/hangarArrival.mp3':recordings[id]?'expedition-voices/'+recordings[id]:null;
 if(!origin||paused||doc.hidden||!audio.checked||typeof Audio!=='function')return;
 // Reuse one media element so later lines retain the initial browser playback gesture.
 const clip=radioAudio=radioPlayer??=new Audio();const generation=radioGeneration;
 clip.src=origin;clip.volume=.86;
 const finish=()=>{if(radioAudio===clip&&generation===radioGeneration)stopRadio();};
 clip.onplaying=()=>{
  if(radioAudio!==clip||generation!==radioGeneration)return;
  if(Number.isFinite(clip.duration)){clearTimeout(timer);timer=setTimeout(hide,Math.max(reading,clip.duration*1000+420));}
  syncAmbient();
 };
 clip.onended=clip.onerror=finish;clip.play().catch(finish);
}
function setMode(){
 const touch=scheme.value==='touch'||scheme.value==='auto'&&matchMedia('(pointer:coarse)').matches;
 doc.documentElement.dataset.scheme=touch?'touch':'pc';$('touchSettings').hidden=!touch;if(touch)doc.exitPointerLock?.();write('eden-exp-controls',scheme.value);
}
const touchHand=$('touchHand'),touchSize=$('touchSize'),touchOpacity=$('touchOpacity');
function touchLayout(persist=false){
 const hand=touchHand.value==='left'?'left':'right';
 const size=['small','normal','large'].includes(touchSize.value)?touchSize.value:'normal';
 const opacity=['soft','standard','solid'].includes(touchOpacity.value)?touchOpacity.value:'standard';
 touchHand.value=hand;touchSize.value=size;touchOpacity.value=opacity;
 const meta=doc.documentElement.dataset;meta.touchHand=hand;meta.touchSize=size;meta.touchOpacity=opacity;
 $('touchPreviewMove').textContent=hand==='left'?'Ходьба справа':'Ходьба слева';
 if(persist){write('eden-exp-touch-hand',hand);write('eden-exp-touch-size',size);write('eden-exp-touch-opacity',opacity);reset();}
}
touchHand.value=pull('eden-exp-touch-hand','right');touchSize.value=pull('eden-exp-touch-size','normal');touchOpacity.value=pull('eden-exp-touch-opacity','standard');
touchLayout();touchHand.onchange=touchSize.onchange=touchOpacity.onchange=()=>touchLayout(true);
$('touchReset').onclick=()=>{touchHand.value='right';touchSize.value='normal';touchOpacity.value='standard';touchLayout(true);};
setMode();scheme.onchange=()=>{reset();setMode();};
function updatePreset(){
 const q=host.EdenPerformance?.effects(quality.value,visualTier,false)?.world||quality.value;
 if(world&&worldPreset!==q){worldPreset=q;world.detail(q);}
}
function scale(info){visualTier=info.enabled?info.tier||0:0;if(renderer&&Math.abs(info.ratio-ratio)>.01){ratio=info.ratio;renderer.setPixelRatio(ratio);backdropFresh=false;}updatePreset();}
function detail(){backdropFresh=false;auto?.setup(quality.value,true,host.devicePixelRatio||1);updatePreset();write('eden-quality',quality.value);}
quality.onchange=detail;audio.onchange=()=>{write('eden-sound',audio.checked?'on':'off');if(!audio.checked){stopSixAudio();footAudio?.pause();stopRadio();machineAudio?.pause();stopCreatureAudio();}else unlockSound();syncAmbient();};
function pointer(){if(doc.documentElement.dataset.scheme==='pc'&&started&&!hangarIntro&&!modal&&!map&&!paused){try{renderer.domElement.requestPointerLock?.()?.catch?.(()=>{});}catch{}}}
const lookSpeed=$('lookSpeed'),lookSpeedValue=$('lookSpeedValue'),lookInvert=$('lookInvert');
let cameraScale=1,verticalSign=1;
function setCameraSettings(persist=false){
 const num=Number(lookSpeed.value),speed=Number.isFinite(num)&&num>=50&&num<=180?Math.round(num/5)*5:100;
 cameraScale=speed/100;verticalSign=lookInvert.checked?-1:1;
 lookSpeed.value=String(speed);lookSpeedValue.textContent=speed+'%';
 lookSpeed.setAttribute('aria-valuetext',speed+' процентов');
 if(persist){write('eden-exp-look-speed',String(speed));write('eden-exp-look-invert',lookInvert.checked?'on':'off');}
}
lookSpeed.value=pull('eden-exp-look-speed','100');
lookInvert.checked=pull('eden-exp-look-invert','off')==='on';
setCameraSettings();
lookSpeed.oninput=()=>setCameraSettings(true);lookInvert.onchange=()=>setCameraSettings(true);
$('lookReset').onclick=()=>{lookSpeed.value='100';lookInvert.checked=false;setCameraSettings(true);};
function turn(dx,dy){if(hangarIntro||modal||map||paused)return;
 const scale=cameraScale*((aim||padAim)?.62:1);yaw-=dx*scale;
 pitch=T.MathUtils.clamp(pitch-dy*scale*verticalSign,-1.13,1.13);cam.rotation.set(pitch,yaw,0,'YXZ');
}
function reset(){jump?.reset();keys={};joystick=lookId=fireId=null;fireTravel=0;sx=sy=touchDX=touchDY=0;dragged=false;aim=padAim=false;running=false;$('aim').setAttribute('aria-pressed','false');$('run').setAttribute('aria-pressed','false');$('knob').style.transform='none';}
function loadArea(zone,arrival=null){
 const oldZone=mode;
 hangarIntro=null;$('hangarArrival').hidden=true;
 travelPet?.dispose();travelPet=null;travelPetJump=false;
 visualCue?.hide();
 if(cityPractice&&zone!=='city'){
  save=cityPractice.save;
  Object.assign(cityReadings,cityPractice.readings);
  cityPractice=null;
 }
 stopSixAudio();stopCreatureAudio();machineAudio?.pause();machineAudio=null;footAudio?.pause();footAudio=null;reset();impactLayer?.dispose();plasmaLayer?.dispose();shadowLayer?.dispose();impactLayer=plasmaLayer=shadowLayer=null;mode=zone;backdropFresh=false;routeStamp='';route=emptyRoute;searchRoute=null;miniView=null;for(const m of signals)m.dispose();signals=[];signalGeo?.dispose();signalGeo=null;for(const e of enemies)if(e.local){e.mesh.geometry.dispose();e.mesh.material.dispose();}equipment?.rig.userData?.dispose?.();world?.dispose();
 arrivalExposure?.reset();
 if(zone==='raid'&&canonicalHangar&&!returningHangar&&oldZone!==zone)arrivalExposure?.begin(.78,.76);
 if(zone==='base'&&oldZone==='raid')arrivalExposure?.begin(.84,.63);
 world=W.build(T,zone,doc,{reduced,quality:quality.value});worldPreset='';updatePreset();cam=new T.PerspectiveCamera(73,innerWidth/innerHeight,.08,106);world.scene.add(cam);
 urbanPursuit=mode==='city'&&!cityPractice?W.cityPursuit(world.layout):null;
 if(zone==='raid'&&oldZone!==zone)hangarMapSurvey=new Set();
 const quiet=!!cityPractice||(zone==='zero'||zone==='six'||zone==='cargo');
 $('fire').hidden=$('aim').hidden=$('combatVitals').hidden=quiet;
 $('foundLabel').textContent=cityPractice?'ОПЫТЫ':'УЛИКИ';
 const entry=arrival&&W.pass(world.layout,arrival[0],arrival[1])?arrival:world.layout.spawn;
 cam.position.set(entry[0],1.68+W.floorAt(world.layout,...entry),entry[1]);yaw=pitch=0;cam.rotation.order='YXZ';
 equipment=quiet?null:host.EdenEquipment?.create(T,false);if(equipment)cam.add(equipment.rig);
 boxBounds=world.layout.walls.map(makeBounds);
 fixtureBounds=(world.layout.fixtures||[]).map(o=>({id:o.id,box:makeBounds(o)}));
 doorBounds=world.layout.gate?makeBounds(world.layout.gate):null;
 if(mode==='city'&&cityPractice){
  enemies=[];hp=100;energy=24;subtitle('cityIn');
 }else if(mode==='zero'||mode==='six'||mode==='cargo'){
  enemies=[];hp=100;energy=chargeCap();kitUsed=false;stopRadio();$('radio').hidden=true;
 }else if(mode!=='base'){
  if(!reduced)impactLayer=impactFX(T,world.scene);plasmaLayer=host.EdenEquipment?.plasmaFX?.(T,world.scene,{reduced});shadowLayer=enemyShadow(T,doc);
  const positions=mode==='vault'?[[-9,-17],[9,-22],[11,-34],[-9,-40]]:mode==='city'?[[21,-22],[-22,-29],[3,-43],[22,-55],[-23,-69],[13,-80]]:mode==='mark'?[[-10,-4],[14,-10],[-11,-20],[9,-27],[-4,-41],[8,-49],[2,-47]]:mode==='void'?[[-14,-8],[13,-14],[-12,-25],[17,-28],[-8,-44],[10,-49]]:mode==='relay'?[[-7,-6],[13,-14],[-9,-22],[-11,-33],[5,-42]]:mode==='dome'?[[-7,-6],[13,-13],[-9,-23],[13,-30],[-5,-34],[-8,-47],[7,-52]]:[[-11,-10],[12,-13],[-5,-22],[17,-26],[-15,-47],[1,-56],[6,-71],[-9,-78]];
  signalGeo=new T.RingGeometry(.87,1,44);
  enemies=positions.map(([x,z],i)=>{
    const strong=i===positions.length-1,kind=strong?'sentinel':i%2?'husk':'scuttler',shape=host.EdenCreatures?.create(kind,T);
    const mesh=shape?.mesh||new T.Mesh(new T.IcosahedronGeometry(.66,1),new T.MeshStandardMaterial({color:0xaa7066}));
    const tune=archetypes[kind], markerMat=new T.MeshBasicMaterial({color:tune.color,transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide});
    signals.push(markerMat);
    const marker=new T.Mesh(signalGeo,markerMat);marker.rotation.x=-Math.PI*.5;marker.visible=false;world.scene.add(mesh,marker);
    const size=strong?1.35:1;mesh.position.set(x,0,z);mesh.scale.setScalar(size);
    const shadow=shadowLayer.create(size);shadow.position.set(x,.023,z);world.scene.add(shadow);
    return {mesh,marker,shadow,size,kind,phase:'hunt',time:0,stagger:0,hp:strong?4:2,local:!shape,limbs:shape?.limbs||[],voiceAt:performance.now()+800+i*420};
  });if(!(zone==='raid'&&canonicalHangar&&!returningHangar&&!hangarIntroShown))subtitle(mode==='vault'?'vaultIn':mode==='city'?'cityIn':mode==='mark'?'markIn':mode==='void'?'voidIn':mode==='relay'?'relayIn':mode==='dome'?'domeIn':'in');
 }else{enemies=[];hp=100;energy=chargeCap();kitUsed=false;subtitle(save.artifact&&!save.complete?'returned':save.briefed?'ready':'intro');}
 if(zone==='raid'&&canonicalHangar&&host.EdenPetTravel){
  travelCaption??=host.EdenPetTravel.caption(doc,$('hud'));
  travelPet=host.EdenPetTravel.mount(T,{scene:world.scene,camera:cam,storage:checkpointStorage,
   pass:(x,z,r)=>W.pass(world.layout,x,z,locked(),r),ground:(x,z)=>W.floorAt(world.layout,x,z),bounds:()=>world.layout.bounds,key:()=>locked(),
   wallRay:(v,d,from)=>{const ray=new T.Ray(from,v),p=new T.Vector3(),limit=Math.max(0,d-.07)**2;
    return W.sectionOccludes(world.layout,from,v,d)||[...boxBounds,...fixtureBounds.map(o=>o.box),...(locked()&&doorBounds?[doorBounds]:[])].some(b=>ray.intersectBox(b,p)&&p.distanceToSquared(from)<limit);
   },bodies:()=>enemies.filter(e=>e.hp>0).map(e=>({x:e.mesh.position.x,z:e.mesh.position.z,r:.55*e.size})),
   armed:()=>!cityPractice&&mode==='raid',sound:()=>audio.checked,context:()=>audioCtx,caption:travelCaption});
  travelPet.prime();
 }
 map=false;modal=false;$('dialog').hidden=true;$('mapPanel').hidden=true;$('prompt').hidden=true;
 if(zone==='raid'&&canonicalHangar&&!started){
  const carry=loadedHangarVitals??initialHangarVitals;
  if(carry){hp=carry.hp;energy=Math.min(chargeCap(),carry.ammo);}
 }
 transition=reduced?0:.7;damage=hit=defeat=grace=0;step=0;showThreat('');syncAmbient();update();resetHangarHelp();auto?.pause();frameAt=0;pointer();
}
function makeBounds(o){return new T.Box3(new T.Vector3(o.x-o.w/2,0,o.z-o.d/2),new T.Vector3(o.x+o.w/2,o.h,o.z+o.d/2));}
let boxBounds=[],fixtureBounds=[],doorBounds;
function locked(){return mode==='cargo'?!save.cargoGate:mode==='zero'?!save.zeroGate:mode==='city'||mode==='vault'||mode==='six'?false:mode==='mark'?!save.markScope:mode==='void'?!save.beaconTest:mode==='relay'?!save.spectra:mode==='dome'?!save.transp:!save.lab;}
function blocks(o,d,length,ignoreFixture=null){
 if(W.sectionOccludes(world.layout,o,d,length))return true;
 ray.set(o,d);const limit=Math.max(.02,length-.09)**2;
 for(const b of boxBounds){const pt=ray.intersectBox(b,hitVec);if(pt&&o.distanceToSquared(pt)<limit)return true;}
 for(const {id,box} of fixtureBounds){if(id===ignoreFixture)continue;const pt=ray.intersectBox(box,hitVec);if(pt&&o.distanceToSquared(pt)<limit)return true;}
 const dp=doorBounds&&locked()&&ray.intersectBox(doorBounds,hitVec);return !!dp&&o.distanceToSquared(dp)<limit;
}
function objectiveKey(){
 if(canonicalHangar&&mode==='raid')return hangarNext(save);
 return cityPractice?(save.cityWater?(save.cityGarden?'return':'cityGarden'):'cityWater'):next(save,mode);
}
function update(){
 $('hp').textContent=hp;$('energy').textContent=energy;
 const kit=$('fieldKit');kit.hidden=mode==='base'||mode==='zero'||mode==='six'||mode==='cargo'||!!cityPractice||!save.gearKit;
 kit.disabled=kitUsed||hp===100||hp<=0;kit.textContent=kitUsed?'АПТЕЧКА 0/1':'АПТЕЧКА 1/1';
 const items=cityPractice?[save.cityWater,save.cityGarden]:mode==='cargo'?[save.cargoLedger,save.cargoGate,save.cargoCab]:mode==='six'?[save.sixMirror,save.sixLine,save.sixReply,save.sixWindowDone,save.sixTransferDone,save.sixRescue]:mode==='zero'?[save.zeroWest,save.zeroEast,save.zeroCore,save.zeroDensity]:mode==='vault'?[save.vaultEnzyme,save.vaultRedox,save.vaultCore]:mode==='city'?[save.cityWater,save.cityGarden,save.citySignal,save.cityArchive]:mode==='mark'?[save.markPanel,save.markScope,save.markCrew]:mode==='void'?[save.bootTrace,save.beaconTest,save.voidKey]:mode==='relay'?[save.strip,save.spectra,save.core]:mode==='dome'?[save.cassette,save.transp,save.prism]:[save.token,save.record,save.artifact];
 $('found').textContent=items.filter(Boolean).length+'/'+items.length;
 equipment?.rig.userData?.showCharge?.(energy);
 const current=objectiveKey(),target=world.layout.targets[current];
 $('sector').textContent=mode==='base'?'БАЗА «МАЯК»':mode==='cargo'?'ЗЕМЛЯ / ГРУЗОВАЯ ЛИНИЯ':mode==='six'?'ЗЕМЛЯ / ШЕСТАЯ КАМЕРА':mode==='zero'?'ЗЕМЛЯ / СЕКТОР НОЛЬ':mode==='vault'?'ЗЕМЛЯ / ПОДЗЕМНЫЙ АРХИВ':mode==='city'?(cityPractice?'ДЕМОНСТРАЦИЯ / БЕЗ БОЯ':'ЗЕМЛЯ / ПУСТОЙ ГОРОД'):mode==='dome'?'ОТГОЛОСОК / ТИХИЙ КУПОЛ':mode==='relay'?'ОТГОЛОСОК / СЛЕПОЙ КАНАЛ':mode==='mark'?'ОТГОЛОСОК / ЧЁРНАЯ МЕТКА':mode==='void'?'ОТГОЛОСОК / ДВЕРЬ В ПУСТОТЕ':'ОТГОЛОСОК / АНГАР 03:17';
 const room=cam&&W.areaZone(world.layout,cam.position.x,cam.position.z);
 if(room==='oxygen')$('sector').textContent='АНГАР / ЛАБОРАТОРИЯ O₂';
 if(room!==lastHangarRoom){lastHangarRoom=room;syncAmbient();}
 const tasks={cargoHatch:'Найди грузовой проход по метке Леры',cargoLedger:'Прочти весовую ведомость',cargoScale:'Собери груз нужной массы на платформе',cargoCab:'Проверь журнал за грузовыми воротами',cargoExit:'Вернись в Шестую камеру',lera:'Поговори с Лерой у поста экипажа',sixLift:'Спустись на лифте в шестую камеру',sixMirror:'Измерь ответ контрольного канала',sixLine:'Сравни ответ линии экипажа',sixDesk:'Проверь, отвечает ли экипаж сейчас',sixWindow:save.sixTransferDone?'Встреть Леру у сухого окна':'Подай световой сигнал у сухого окна',sixTransfer:'Сверь две шкалы у пульта перехода',sixExit:'Поднимись обратно в Сектор Ноль',zeroWest:'Найди северную копию записи',zeroEast:'Забери буфер оператора',zeroGate:'Сверь две записи у шлюза',zeroCore:'Открой регистр Сектора Ноль',zeroDensity:'Проверь плотность проб в нижнем контуре',sync:'Сверь время в исходной записи и журнале города',vaultEnzyme:'Сравни работу фермента при разной температуре',vaultRedox:'Проверь, кто отдал электрон',vaultCore:'Сохрани исходные данные экипажа',vaultExit:'Вернись на улицу',cityWater:'Проверь кислотность двух проб',cityGarden:'Сравни прорастание семян',citySignal:'Запусти ретранслятор',cityArchive:'Забери журнал из северного архива',markPanel:'Найди чёрную метку в щитовой',markScope:'Проверь оба канала на станции связи',markCrew:'Доберись до капсулы экипажа',bootTrace:'Проверь след у левой опоры',beaconTest:'Испытай два маяка у заслонки',voidKey:'Доберись до двери Леры',strip:'Найди запись у шлюза',spectra:'Проверь pH у анализатора',core:'Открой канал связи экипажа',brief:'Подойди к столу связи',cassette:'Подними аварийную кассету',transp:'Сравни данные по испарению',prism:'Забери призму из зала памяти',portal:save.complete?'Выбери измерение у портала':'Войди в портал',token:'Осмотри западный шлюз',record:'Найди буфер переговоров',lab:'Проверь данные в лаборатории',chem:'Проверь раствор у стенда проводимости',artifact:'Найди фазовый якорь',return:canonicalHangar?'Выйди к обратному маяку':'Вернись на базу через маяк',array:save.markCrew&&!save.markDone?'Подтверди эвакуацию в архиве':save.voidKey&&!save.voidDone?'Отнеси медпакет в архив':save.core&&!save.relayComplete?'Передай ответ экипажа с базы':save.prism?'Отнеси призму в архив':'Отнеси якорь в архив'};
 const hangarTasks={token:'Осмотреть западный шлюз',record:'Найти буфер переговоров',lab:'Проверить лабораторию',chem:'Проверить проводимость',artifact:'Найти фазовый якорь',return:'Выйти к обратному маяку'};
 const text=canonicalHangar?(hangarTasks[current]??tasks[current]):tasks[current];
 if($('task').textContent!==text)$('task').textContent=text;
 updateGuide(current);
 // The Hangar already has a verified graph route; never substitute a direct
 // distance that could cut through a barrier when the guide is off.
 if(canonicalHangar){$('distance').textContent=target[2];return;}
 const d=cam&&Math.round(Math.hypot(target[0]-cam.position.x,target[1]-cam.position.z));
 $('distance').textContent=target[2]+(d===undefined||!$('guidance').hidden?'':' · '+(d<2&&targetVisible(current)?'рядом':d+' м по прямой'));
}
function updateGuide(id){
 const nav=$('guidance');
 if(!guide.checked){nav.hidden=true;route=emptyRoute;return;}
 const x=cam.position.x,z=cam.position.z, key=id+Number(locked());
 const changed=key!==routeStamp;
 if(changed){searchRoute=W.navigation(world.layout,id,locked());routeStamp=key;}
 const [tx,tz]=world.layout.targets[id],nearby=Math.hypot(tx-x,tz-z)<2.6&&targetVisible(id);
 const walk=(a,b,c,d)=>W.segment(world.layout,a,b,c,d,locked());
 const N=host.EdenPlayerNavigation;
 const derailed=canonicalHangar&&route.length&&N&&!N.bearing(route,x,z,walk);
 if(changed||derailed||Math.hypot(lastRouteX-x,lastRouteZ-z)>.38){
  route=searchRoute(x,z);lastRouteX=x;lastRouteZ=z;
 }
 nav.hidden=!nearby&&!route.length;
 if(nav.hidden)return;
 if(nearby){$('guideText').textContent='Цель рядом';$('guideArrow').hidden=true;return;}
 $('guideArrow').hidden=false;
 const p=canonicalHangar&&N?N.bearing(route,x,z,walk):route.find(([px,pz])=>Math.hypot(px-x,pz-z)>.7)||route[0];
 if(!p){nav.hidden=true;return;}
 const direction=Math.atan2(p[0]-x,-(p[1]-z))+yaw;
 $('guideArrow').style.transform='rotate('+direction+'rad)';
 let distance=0,a=x,b=z;
 for(const [px,pz] of canonicalHangar?route.slice(route.indexOf(p)):route){distance+=Math.hypot(px-a,pz-b);a=px;b=pz;}
 $('guideText').textContent='По маршруту: '+Math.ceil(distance)+' м';
}
function open(title,html,options=[]){
 hangarHelp?.hide();if(!modal)backdropFresh=false;stopSixAudio();stopCreatureAudio();reset();modal=true;doc.exitPointerLock?.();$('prompt').hidden=true;$('modalName').textContent=title;$('modalText').innerHTML=html;$('options').replaceChildren();
 for(const [label,fn] of options){const btn=doc.createElement('button');btn.textContent=label;btn.onclick=fn;$('options').append(btn);}
 $('dialog').hidden=false;$('dialog').scrollTop=0;auto?.pause();
}
function close(){stopSixAudio();modal=false;$('dialog').hidden=true;pointer();} $('close').onclick=close;
const evidence={
 bayNote:['Лист смены К-04','Западная калибровочная','«Перед уходом сверили лампы: два коротких белых, потом один длинный синий. Сбой в ангаре начался, когда показания часов уже разошлись».'],
 sixMirror:['Ответ контрольного канала','Шестая камера','Два новых сигнала: два и четыре импульса. В ответ оба раза прозвучали одни и те же три удара. Контроль показывает, как ведёт себя старая запись.'],
 sixLine:['Ответ линии экипажа','Шестая камера','На два импульса пришли два удара, на четыре — четыре. Ответ меняется, в отличие от контрольного канала.'],
 sixTransferDone:['Условия перехода','Шестая камера','Проверили обе фазовые шкалы: показания совпали. Автоматика разрешила один переход.'],
 cargoLedger:['Весовая ведомость','Грузовая линия','Тара платформы: 12 кг. Для пробного цикла нужен общий вес 20 кг с тарой. Используется только пробный груз, людей на платформу не ставят.'],
 cargoGate:['Пробный груз принят','Грузовая линия','Платформа приняла 8 кг груза. Вместе с тарой получилось 20 кг: ворота диспетчерской открылись.'],
 cargoCab:['След двух техников','Грузовая линия','В журнале свежая запись от двух техников. Они забрали сухие фильтры и ушли к водосбору. Их местоположение пока не подтверждено.'],
 leraDebrief:['Две метки из блокнота Леры','База «Маяк»','Рядом с площадкой Лера видела знак грузовой линии. Двоих оставшихся не видели у двери. Координаты Шестой камеры подтверждены по маяку и её записи: открыта прямая высадка у подъёма.'],
 sixRescue:['Первый человек вернулся','Шестая камера','Лера пересекла порог. Двое остались по ту сторону. Теперь мы знаем, что оттуда можно вернуться, но одного разрешения на троих не хватило.'],
 sixWindowDone:['За сухим окном','Шестая камера','После того как приглушили свет со стороны героя, за стеклом стали видны три фигуры. На новый световой сигнал одна подняла руку и повторила выбранный ритм фонарём. Сигнал и маршрут переданы на «Маяк». Семерых ещё предстоит вывести: пока открыть переход нельзя.'],
 sixReply:['Сообщение из шестой камеры','Шестая камера','На новый сигнал из пяти импульсов линия вернула пять, а контроль снова три. Это не похоже на одну неизменную запись, но пока не доказывает личность собеседника. На экране появилось: «Семеро ждут у сухого окна. Мы видим ваш свет, но не слышим ваш голос».'],
 zeroWest:['Северная копия','Сектор Ноль','03:20 · «Пакет принят». Метка журнала: АВТО. Других слов в северной копии нет.'],
 zeroEast:['Буфер оператора','Сектор Ноль','03:20 · «Пакет принят». Затем в 03:21, в отдельной записи: «Не ищите нас у ангара. Смотрите нижний контур». Метка: РУЧНОЙ КАНАЛ.'],
 zeroCore:['Нижний контур','Сектор Ноль','Первый ответ был автоматическим. Вручную отправили другую передачу, минутой позже. Регистр привязал её к станции нижнего контура. Подпись не сохранилась, но теперь известен маршрут сигнала.'],
 zeroDensity:['Голос из нижнего контура','Сектор Ноль','Проба Б совпала с плотностью из журнала (1,08 г/мл), но это не доказывает её состав. Защита сняла блокировку буфера. В нём голос Леры: «Это не эхо. Среда по ту сторону держит память. Не выключайте насос. Ищите нас у шестой камеры».'],
 syncDone:['Четыре минуты после посадки','Архив базы','Две одинаковые отметки показали сдвиг на четыре минуты. В 03:24 по часам города (03:20 на борту) с «Эдема» впервые подтвердили приём сигнала. В записи есть адрес: «Сектор Ноль». Кто ответил, пока неизвестно.'],
 vaultEnzyme:['Проверка фермента','Биология','Модель: при 25 °C активность 4, при 37 °C — 9, при 70 °C — 0,2 условной единицы. Сильный нагрев может нарушить структуру фермента. Эти числа не универсальны.'],
 vaultRedox:['Перенос электрона','Химия','В модели частица А отдала электрон, а Б приняла. Отдача электрона — окисление; принятие — восстановление. Оба процесса идут вместе.'],
 vaultCore:['Исходный журнал «Эдема»','Архив','Первая запись подтверждает: сигнал оставили после исчезновения экипажа вручную, чтобы его услышали с Земли. Запись не называет человека за пультом.'],
 cityWater:['Две пробы из городских труб','Химия','После проверки на эталоне прибор показал pH 4,2 для пробы А и 7,1 для Б. А кислее; более высокий pH сам по себе не означает, что воду можно пить.'],
 cityGarden:['Сухие и увлажнённые семена','Биология','За модельные 72 часа во влажном лотке проросло 8 из 10 семян, в сухом — 0 из 10. В этой проверке отличался доступ к воде. Один опыт не описывает все виды и условия.'],
 citySignal:['Городской эфир восстановлен','Связь','Ретранслятор подтвердил обе проверки и передал ключ северного архива. На фасадах включилась дежурная подсветка.'],
 cityArchive:['Сигнал после эвакуации','Архив','Журнал диспетчера указывает, что после отправки последнего транспорта кто-то вручную включил городской эфир. Имени нет. В журнале отмечены координаты источника.'],
 cityStamp:['Табло последнего рейса','Западный обход','По городским часам последний транспорт отошёл в 06:37. Табло указывает, что резервный журнал находится в посту связи дальше по западной улице.'],
 cityLog:['Четыре минуты тишины','Западный обход','По одним и тем же городским часам последний рейс ушёл в 06:37, а ручная передача началась в 06:41. Кто остался у пульта, неизвестно. В журнале нет ссылки на корабельные часы.'],
 cityOxygen:['Кислород в городских каналах','Полевой опыт','При одинаковом давлении в двух пресных пробах, насыщенных воздухом, получилось примерно 11,2 мг/л при 10 °C и 8,3 мг/л при 25 °C. Реальные показания зависят и от других факторов. После сверки данных пост передал журнал наблюдений в «Маяк».'],
 token:['Жетон инженера Волковой','Улика','«На нашем таймере снова 03:17. Если у вас часы идут дальше, мы больше не в одном времени».'],
 record:['Буфер переговоров','Улика','«Перекличка: семь ответов. Земля, если слышите: это не эвакуация. Мы по-прежнему внутри ангара».'],
 lab:['Лаборатория O₂','Биология','Свет + лист: O₂ вырос. Лист в темноте и освещённая камера без листа были контролями. Результат согласуется с выделением кислорода при фотосинтезе.'],
 chem:['Стенд проводимости','Химия','Раствор соли проводил лучше раствора сахара: ионы переносят заряд. Одинаковая проводимость двух проб не доказывает одинаковый состав.'],
 artifact:['Фазовый якорь','Артефакт','«Якорь переносит сигнал, не человека. Не выключайте питание с вашей стороны».'],
 complete:['Сверка ЭВЫ','Архив базы','На записи из ангара отозвались семь человек. Это не число выживших: мы пока не знаем, что случилось с остальными.'],
 cassette:['Аварийная кассета','Улика','Лера, запись 19 ноября: «Мы здесь двое суток. Если с материка снова запросят дату, не отвечайте 17-е. Они должны понять, что это не повтор записи».'],
 transp:['Стенд испарения','Биология','За два часа горшок с растением потерял 12 г в менее влажном воздухе и 4 г во влажном; горшок без растения — 1 г. В этом опыте влажный воздух уменьшил потерю воды.'],
 prism:['Призма памяти','Артефакт','На грани выцарапано: «Когда один выход становится ловушкой, рисуй второй».'],
 domeComplete:['Сверка ЭВЫ','Архив базы','ЭВА наложила рисунок из призмы на схему ангара: линия Леры проходит там, где на чертежах глухая стена. Пока это только зацепка.'],
 strip:['Запись из шлюза','Улика','Лера: «Передатчик цел. Автоматика закрыла дверь после того, как образцы из контура перепутали. Данные на стенде. Если ты не из экипажа: я буду слушать канал в начале каждого часа».'],
 spectra:['Анализатор pH','Химия','В модельных измерениях при 25 °C pH 4 означает кислую среду, pH 7 — нейтральную, pH 10 — щелочную. pH не определяет химическую формулу раствора.'],
 core:['Ответ с «Эдема»','Улика','Лера: «Семеро здесь, на связи. Остальных не вижу. Портал пока пропускает только сигнал. Не выключайте якорь».'],
 relayComplete:['Канал восстановлен','Архив базы','ЭВА передала ответ на «Эдем». Для экипажа это первое подтверждение, что зов о помощи услышали. Вытащить людей пока не удалось.'],
 mixComplete:['Пузырьки и контроль','Химия','В стенде сравнили воду и один раствор с парой «лимонная кислота + гидрокарбонат натрия». При смешивании пары образуется углекислый газ. Сам вид пузырьков не определяет, какой это газ.'],
 microComplete:['Микроскоп: два растительных препарата','Биология','В модели у кожицы луковицы и листа элодеи видны клеточные стенки, а зелёные хлоропласты — у листа элодеи. Пустое стекло не даёт клеточного рисунка. Чем больше увеличение в этой модели, тем меньший участок препарата виден.'],
 osmosisComplete:['Осмос: вода и солевой раствор','Биология','Сравнили два одинаковых образца картофеля: в воде масса выросла с 5,00 до 5,40 г, в концентрированном растворе соли упала до 4,55 г. Это данные модели: изменение массы косвенно показывает суммарный перенос воды через мембраны клеток.'],
 filterComplete:['Соль прошла сквозь фильтр','Химия','Фильтровальная бумага задержала песок, но растворённая соль прошла вместе с водой. После испарения воды в чашке осталась соль. Растворение и разделение смеси здесь не создают новых веществ.'],
 bootTrace:['След у левой опоры','Улика','На полевой ленте: «Нестабильный маяк может поймать первый импульс, но теряет следующие. Подключай только тот, что вернул все три».'],
 beaconTest:['Стабильный маяк','Испытание','Маяк А вернул 2 импульса из 3, маяк Б — все 3. На небольшой серии Б оказался надёжнее. Это проверка работоспособности, не гарантия бесконечной стабильности.'],
 voidKey:['Медпакет с «Эдема»','Артефакт','Лера передала запечатанный медпакет через открытую дверь. Внутри листок: «Сначала вытянем остальных. Есть ещё одна группа. Ищи их по чёрной метке».'],
 voidDone:['Первый предмет через переход','Архив базы','Сигнал раньше проходил без предметов. Теперь «Маяк» получил и проверил запечатанный медпакет. Это ещё не означает, что переход безопасен для человека. Лера просит найти вторую группу.'],
 markPanel:['Листок с чёрной меткой','Улика','Чёрный ромб обозначает резервный путь. Вторая группа оставила порядок проверки: сначала три коротких импульса, затем короткий, длинный и короткий. Канал годится, если ответ меняется вместе с запросом.'],
 markScope:['Рабочий канал капсулы','Проверка','Станция подала две разные серии. Канал 1 повторил первую в обоих испытаниях. Канал 2 вернул обе серии без подмены. Так отсекли старую запись. Ответ оборудования сам по себе ещё не доказывает, что внутри люди.'],
 markCrew:['Капсула второй группы','Эвакуация','Инженер Марат ответил из капсулы: трое живы, один не может идти сам. Переход удержал закрытую капсулу, и «Маяк» принял всех троих. Лерина группа из семерых всё ещё по ту сторону.'],
 markDone:['Трое вернулись','Архив базы','Вторая группа в медотсеке «Маяка». Марат привёз карту перехода; на ней видно, почему вытащить Леру тем же путём пока не выйдет: её дверь меняет адрес между циклами. Но теперь по обе стороны есть люди, способные сверить часы.'],
 liveContact:['Дверь в пустоте','Новая передача','Канал изменил ответ вслед за новым запросом. Лера говорит, что её группа видит ангар снаружи. На их стороне дверь висит в пустоте. Это свидетельство, не подтверждённая карта и не ответ о судьбе остальных.']
};
const dossiers=[
 ['Лаборатория «Маяка»',['mixComplete','filterComplete','osmosisComplete','microComplete']],
 ['Ангар 03:17',['token','record','lab','chem','artifact','complete','bayNote']],
 ['Тихий купол',['cassette','transp','prism','domeComplete']],
 ['Слепой канал',['strip','spectra','core','relayComplete','liveContact']],
 ['Дверь в пустоте',['bootTrace','beaconTest','voidKey','voidDone']],
 ['Чёрная метка',['markPanel','markScope','markCrew','markDone']],
 ['Пустой город',['cityWater','cityGarden','citySignal','cityArchive','cityStamp','cityLog','cityOxygen']],
 ['Подземный архив',['vaultEnzyme','vaultRedox','vaultCore']],
 ['Сектор Ноль',['syncDone','zeroWest','zeroEast','zeroCore','zeroDensity']],
 ['Шестая камера',['sixMirror','sixLine','sixReply','sixWindowDone','sixTransferDone','sixRescue','leraDebrief']],
 ['Грузовая линия',['cargoLedger','cargoGate','cargoCab']]
];
function expeditionMission(){
 const current=$('task').textContent,place=world?.layout.targets[objectiveKey()]?.[2];
 if(mode==='raid'){
  const reason=hangarNext(save)==='return'?'Якорь нужен для связи с экипажем. Доставь его на «Маяк» для сверки.':'В ангаре слышен аварийный сигнал. Собери улики и проверь оборудование, чтобы восстановить связь.';
  return MissionJournal?.report(MissionJournal.hangarRows(save,evidence),missionEvent,current,place,reason);
 }
 // Other expeditions and practice keep their own dossier view.
 return null;
}
const missionRecap=MissionJournal?.recap($,{read:expeditionMission,quiet:()=>started&&!paused&&!modal&&!map&&mode==='raid'
 &&transition<=0&&grace===0&&$('radio').hidden&&!radioAudio&&$('threat').hidden});
function showJournal(){
 if(hangarIntro)return;
 if(!started||paused||map||modal)return;
 const blocks=(cityPractice?[['Демонстрация опытов',['cityWater','cityGarden']]]:dossiers).map(([name,ids])=>{
  const cards=ids.filter(id=>save[id]).map(id=>{
   const [label,tag,body]=evidence[id];return '<article class="case"><small>'+tag+'</small><h4>'+label+'</h4><p>'+body+'</p></article>';
  });
  return cards.length?'<section class="case-zone"><h3>'+name+'</h3>'+cards.join('')+'</section>':'';
 }).join('');
 const timeline=!cityPractice&&save.record&&save.cassette?'<aside class="case-cross"><b>Несовпадение дат</b><p>На записи из ангара замерло время 03:17, а кассета Леры датирована 19 ноября. ЭВА пока не знает, идут ли часы в этих двух зонах одинаково.</p></aside>':'';
 open('Полевой журнал',(MissionJournal?.markup(expeditionMission())??'')+(blocks?'<p class="tiny">'+(cityPractice?'Находки из демонстрации не меняют сюжетное сохранение.':'Здесь только находки и проверки, которые уже сохранены.')+'</p>'+timeline+blocks:'<p>Записей пока нет. Когда подберёшь первую улику или закончишь опыт, она появится здесь.</p>'));
}
function take(id,line){
 save[id]=true;checkpoint();subtitle(line);update();
 if(canonicalHangar&&id==='artifact')visualCue?.show('hangarAnchor');
}
function explainWrong(text){return ()=>{let el=doc.querySelector('#modalText .hint');if(!el){el=doc.createElement('p');el.className='hint';el.setAttribute('role','status');$('modalText').append(el);}el.textContent=text;};}
const lessons={
 basic:[
  ['Биология · Вода и клетки','Кусочки одного картофеля взвесили, затем поместили на одинаковое время в воду и в крепкий солевой раствор. После промокания кусочек в растворе стал легче. Какое объяснение согласуется с результатом?',[
   ['Вода вышла из клеток','В гипертонической среде вода в среднем выходит из клеток через клеточные мембраны. Это пример осмоса.'],['Соль вытеснила воздух из клеток','Измеряли массу ткани. Убыль согласуется с выходом воды, а не с измерением воздуха.'],['Вода вошла в клетки','Тогда сама вода увеличила бы массу, а не уменьшила её.'] ],0],
  ['Химия · Куда делась масса?','В мысленном опыте реакция в герметичном сосуде выделила газ. Весы взвешивают сосуд вместе со всем содержимым. Что произойдёт с общей массой?',[
   ['Она уменьшится: газ ничего не весит','Газ обладает массой и остаётся внутри сосуда.'],['Она увеличится: появился газ','Газ образовался из вещества, которое уже находилось в сосуде.'],['Она не изменится','В закрытой системе вещество не уходит наружу. При обычной химической реакции атомы перегруппировываются.'] ],2],
  ['Биология · Как поставить опыт','Нужно проверить, влияет ли свет на скорость прорастания именно этих семян. Как лучше организовать сравнение?',[
   ['Сравнить разные виды семян','Тогда различаться будут и освещение, и вид. Причину результата не определить.'],['Взять одинаковые семена и менять только свет','Вода, температура и прочие условия должны совпадать. Лучше использовать несколько семян в каждой группе.'],['Полить только группу на свету','Тогда невозможно отделить влияние света от влияния воды.'] ],1]
 ],
 advanced:[
  ['Химия · Логарифмическая шкала','У двух модельных водных растворов pH 3 и pH 5. Во сколько раз активность ионов водорода выше у раствора с pH 3?',[
   ['В 2 раза','pH — логарифмическая шкала. Одна единица означает десятикратное изменение активности.'],['В 100 раз','Разница равна двум единицам: 10² = 100. Меньший pH соответствует большей активности ионов водорода.'],['В 10 раз','В десять раз было бы при разнице в одну единицу, а здесь их две.'] ],1],
  ['Биология · Вероятность наследования','Модель: один ген, два аллеля, A полностью доминирует над a, оба родителя Aa. Какова вероятность генотипа aa у одного потомка?',[
   ['25%','Каждый родитель передаёт a с вероятностью 1/2. Для aa нужны оба события: 1/2 × 1/2 = 1/4.'],['50%','Половина — вероятность получить a от одного родителя, а для aa нужны два a.'],['75%','Три комбинации из четырёх содержат доминантный аллель A. Генотип aa имеет только одна.'] ],0],
  ['Химия · Разбавление','К 50 мл модельного раствора с концентрацией 0,20 моль/л добавили воду до общего объёма 100 мл. Растворённое вещество не потеряли. Чему равна новая концентрация?',[
   ['0,40 моль/л','Число молей то же, а объём увеличили. Концентрация должна уменьшиться.'],['0,20 моль/л','Сохранилось количество вещества, не его концентрация.'],['0,10 моль/л','При удвоении объёма то же количество вещества распределяется вдвое реже: 0,20 × 50 / 100 = 0,10 моль/л.'] ],2]
 ]
};
const levels={basic:'Базовый · 5–9 классы',advanced:'Профильный · 9–11 классы'};
function training(level,step=0,score=0,answer=-1){
 if(!level){
  const best=key=>{const n=parseInt(pull('eden-training-'+key,'-1'),10);return Number.isInteger(n)&&n>=0&&n<=lessons[key].length?' · рекорд '+n+'/'+lessons[key].length:'';};
  return open('Учебный терминал','<p>По три задачи в каждом наборе. После ответа ЭВА объяснит решение. Это тренировка: на сюжет и сохранения вылазок она не влияет.</p><p><a href="manuals.html" target="_blank" rel="noopener">Открыть справочники по химии и биологии</a></p>',Object.entries(levels).map(([key,title])=>[title+best(key),()=>training(key)]));
 }
 const total=lessons[level].length;
 if(step===total){
  const key='eden-training-'+level,prior=parseInt(pull(key,'-1'),10),record=Math.max(Number.isInteger(prior)&&prior>=0&&prior<=total?prior:0,score);
  write(key,String(record));
  return open('Тренировка завершена','<p><b>'+score+' из '+total+'</b> верно с первой попытки. Лучший результат на этом устройстве: '+record+'/'+total+'.</p>',[['Повторить набор',()=>training(level)],['Выбрать другой уровень',()=>training()]]);
 }
 const [topic,question,options,right]=lessons[level][step],info='<p class="tiny">'+levels[level]+' / '+(step+1)+' из '+total+'</p><p>'+question+'</p>';
 if(answer<0)return open(topic,info,options.map(([label],i)=>[label,()=>training(level,step,score,i)]));
 const correct=answer===right;
 const feedback='<p class="measure"><b>'+(correct?'Верно.':'Не совсем. Верный ответ: '+options[right][0]+'.')+'</b><br>'+options[answer][1]+(correct?'':'<br>'+options[right][1])+'</p>';
 return open(topic,info+feedback,[[step+1===total?'Посмотреть результат':'Следующая задача',()=>training(level,step+1,score+Number(correct))]]);
}
function chemistry(stage=0){
 const title='Лаборатория / Электропроводность';
 const samples='<p>Три модельных образца приготовлены на одной и той же очищенной воде. Температура и прибор одинаковы. Показания условные, по шкале тренажёра.</p><p class="measure">А · только вода: менее 1<br>Б · вода + поваренная соль: 76<br>В · вода + сахар: менее 1</p>';
 const theory='<p>В воде поваренная соль даёт подвижные ионы Na⁺ и Cl⁻, которые переносят заряд. Молекулы сахара растворяются, но почти не образуют ионов. Слабый сигнал не означает, что вещество не растворилось.</p>';
 const limits='<p><b>Граница метода:</b> проводимость показывает наличие подвижных носителей заряда, но сама по себе не определяет, какая именно соль в неизвестной пробе, и не доказывает, что вода пригодна для питья.</p>';
 if(save.chem)return open(title,samples+theory+limits);
 if(stage===0)return open(title,samples+'<p>Образец Б хорошо проводит. Какое сравнение проверит, что рост не объясняется просто наличием растворённого вещества?</p>',[
  ['Б с А: убрать любое добавленное вещество',explainWrong('А — полезный фон. Но нужен ещё образец, где добавка растворилась, а сигнал не вырос.')],
  ['Б с В: обе добавки растворились',()=>chemistry(1)],
  ['Только Б: число достаточно большое',explainWrong('Без сравнения неизвестно, связано ли показание с добавкой.')]
 ]);
 return open(title,samples+theory+'<p>В архиве нашли неизвестную пробу. Она тоже показывает 76. Что из этого следует?</p>',[
  ['Это точно поваренная соль',explainWrong('Другие растворённые электролиты тоже могут дать похожее показание.')],
  ['Вода безопасна для питья',explainWrong('Проводимость не проверяет все загрязнения. Нужен отдельный анализ.')],
  ['Проба проводит, но состав не установлен',()=>{save.chem=true;checkpoint();update();open('Проверка принята',theory+limits+'<p>ЭВА сняла блокировку контейнера с фазовым якорем.</p>');}]
 ]);
}
function liveRelay(stage=0){
 if(!save.relayComplete)return;
 if(save.liveContact)return open('Дверь в пустоте',relayExchange+'<blockquote class="relay-quote"><small>Лера · «Эдем»</small><p>«Мы не в ангаре. Мы смотрим на него снаружи. Дверь стоит посреди пустоты».</p></blockquote><p>'+evidence.liveContact[2]+'</p>');
 if(stage===0){
  subtitle('relayTest');
  return open('Архив / Второй сеанс','<p>Пока ты возвращался на «Маяк», ЭВА приняла один и тот же ответ трижды. Это может быть буфер с записью, а не новый эфир.</p><p><b>Герой:</b> «Если это запись, она не ответит на вопрос, которого ещё не слышала. Проверим».</p>',[
   ['Передать два разных запроса',()=>liveRelay(1)]
  ]);
 }
 return open('Архив / Разбор сигнала',relayExchange+'<p>Какой канал реагирует на изменение запроса?</p>',[
  ['А · ответ звучит одинаково',explainWrong('Постоянный ответ совместим с повтором записи. Сравни, что изменилось после второго запроса.')],
  ['Б · новый ответ соответствует запросу',()=>{
   take('liveContact','relayLive');liveRelay();
  }],
  ['По этим данным оба',explainWrong('От канала А приходит старая фраза независимо от запроса. Для связи ищи ответ на то, что передано только сейчас.')]
 ]);
}
const relayExchange='<div class="relay-traces" aria-label="Два запроса и два канала">'+
 '<section><small>ПЕРЕДАЧА 01</small><b>«Скажи: девять»</b><span>А: «03:17. Ждём»</span><span>Б: «Девять»</span></section>'+
 '<section><small>ПЕРЕДАЧА 02</small><b>«Скажи: двенадцать»</b><span>А: «03:17. Ждём»</span><span>Б: «Двенадцать»</span></section></div>';
function books(){
 return open('Библиотека «Маяка»','<p>Два учебника экипажа. Можно открыть любую часть, не проходя вылазку.</p><div class="book-cards"><section><h3>01 · Биология</h3><a href="manuals.html#bio-base" target="_blank" rel="noopener">Общая · 5–9 классы</a><a href="manuals.html#bio-profile" target="_blank" rel="noopener">Профильная · 10–11 классы</a></section><section><h3>02 · Химия</h3><a href="manuals.html#chem-base" target="_blank" rel="noopener">Общая · 8–9 классы</a><a href="manuals.html#chem-profile" target="_blank" rel="noopener">Профильная · 10–11 классы</a></section></div>');
}
function switchToFilter(){
 filterState=freshFilter();return filterBench();
}
function filterBench(note='В стакане сухая смесь соли и песка.',effect=''){
 const s=filterState;
 const glass='<path d="M20 36h46v57q0 5-5 5H25q-5 0-5-5Z M109 21h47l-20 31v12h-8V52Z M119 69h25v12l17 18q5 7-4 7h-50q-9 0-4-7l16-18Z M194 84q8 16 30 16t30-16z" fill="#306273" fill-opacity=".29" stroke="#9ecad6" stroke-width="2"/>';
 const sand=s.filtered?'<path d="M121 33q12 4 24 0l-12 17Z" fill="#c69761"/>':'<path d="M22 92q8-5 13-4t28 0v6H23Z" fill="#b68b62"/>';
 const water=s.water&&!s.filtered?'<path d="M23 70h40v23H23Z" fill="#79c5e2" opacity=".55"/>':'';
 const filter=s.paper?'<path d="M115 27h35l-17 24Z" fill="#bbdedf" fill-opacity=".73"/>':'';
 const solution=s.filtered&&!s.evaporated?'<path d="M107 96h49q5 6 1 7h-50q-4-1 0-7" fill="#86d1e7" opacity=".83"/>':'';
 const crystals=s.evaporated?'<path d="M202 87l5-5 5 4 4-9 7 8 6-6 6 8 6-3 5 6h-43z" fill="#f2efdd"/>':'';
 const pulse=effect&&!reduced?' filter-'+effect:'';
 const moving='<path class="filter-water" d="M55 8q-12 5-12 25v37" fill="none" stroke="#a7e6f4" stroke-width="3"/><path class="filter-pour" d="M69 44q15-22 62-12v32" fill="none" stroke="#bcecf6" stroke-width="3"/><path class="filter-steam" d="M211 73q-5-9 6-17t-1-16m12 31q-4-9 4-17t0-12m8 31q-3-6 5-12" fill="none" stroke="#d2edf0" stroke-width="2"/>';
 const labels='<g fill="#bed7e0" font-size="9" text-anchor="middle" font-family="system-ui"><text x="44" y="122">СМЕСЬ</text><text x="132" y="122">ФИЛЬТР</text><text x="223" y="122">ЧАШКА</text></g>';
 const svg='<svg class="lab-drawing'+pulse+'" viewBox="0 0 270 134" aria-hidden="true">'+glass+water+filter+sand+solution+crystals+moving+labels+'</svg>';
 const actions=[];
 const act=(action)=>()=>{const result=filterStep(s,action);filterState=result.state;if(result.state.evaporated&&!save.filterComplete)take('filterComplete');filterBench(result.note,result.state!==s?action:'');};
 if(!s.water)actions.push(['Налить воду',act('water')]);
 if(s.water&&!s.stirred)actions.push(['Размешать стеклянной палочкой',act('stir')]);
 if(!s.paper)actions.push(['Вставить бумажный фильтр',act('paper')]);
 if(!s.filtered)actions.push(['Пропустить смесь через воронку',act('filter')]);
 if(s.filtered&&!s.evaporated)actions.push(['Испарить воду в виртуальной чашке',act('evaporate')]);
 if(s.water||s.paper)actions.push(['Начать опыт заново',act('restart')]);
 actions.push(['К опыту с пузырьками',()=>{if(!flask){flask=labFlasks();selectedReagent=null;}mixBench();}]);
 return open('Химический стол / Соль и песок','<p class="tiny">Раздели смесь и собери по отдельности песок и соль. Опыт виртуальный, время испарения ускорено.</p>'+svg+'<p class="lab-meter" role="status">'+note+'</p>'+
 (s.evaporated?'<p class="measure"><b>Записано в журнал.</b> Фильтр не удаляет растворённую соль. Прозрачный фильтрат не обязательно чистая или питьевая вода. <a href="https://edu.rsc.org/experiments/separating-sand-and-salt-by-filtering-and-evaporation/386.article" target="_blank" rel="noopener">Разбор опыта RSC</a>.</p>':''),actions);
}
function mixBench(effect,notes){
 const b=flask.slots[flask.active], volume=b=>b.acid+b.base+b.water, sum=volume(b);
 const kinds=flask.slots.map(trialKind),control=kinds.includes('control'),reacted=kinds.includes('reaction'),used=control&&reacted;
 const names=['А','Б'];
 if(used&&!save.mixComplete)take('mixComplete');
 const overview='<div class="lab-compare" aria-label="Сравнение двух колб">'+flask.slots.map((v,i)=>{
  const kind=kinds[i], total=volume(v),caption=kind==='control'?'Без выделения газа':kind==='reaction'?'Было выделение газа':total?'Наблюдение не закончено':'Пустая';
  const lines=Object.entries(reagents).filter(([id])=>v[id]).map(([id,label])=>label+': '+v[id]+' мл');
  return '<section class="lab-trial'+(i===flask.active?' lab-trial-active':'')+'"><strong>Колба '+names[i]+(i===flask.active?' · выбрана':'')+'</strong><span>'+total+' мл · '+caption+'</span><meter min="0" max="50" value="'+total+'" aria-label="Объём колбы '+names[i]+'"></meter>'+(lines.length?'<small>'+lines.join(' · ')+'</small>':'')+'</section>';
 }).join('')+'</div>';
 // Approximate level from the volume in the taper, rather than moving
 // the meniscus by a fixed vertical distance with every portion.
 const level=ml=>117-92*(1-Math.cbrt(1-ml/50*.86));
 const liquidY=level(sum),rise=effect?level(sum-5)-liquidY:0, pouring=effect&&!reduced?' lab-pour':'', fizz=effect?.newGas?' lab-fizz':'';
 const bubbles=Array.from({length:9},(_,i)=>'<circle cx="'+(105+(i*23)%54)+'" cy="'+(117-(i*17)%39)+'" r="'+(1.3+i%4*.6)+'" style="--bubble-delay:'+i*.095+'s"/>').join('');
 const status=notes||(sum?'В колбе '+sum+' мл из 50 мл.':'Колба пуста.');
 const graphic='<svg class="lab-drawing'+pouring+fizz+'" viewBox="0 0 260 133" aria-hidden="true">'+
  '<defs><clipPath id="bench-flask"><path d="M119 18h28v33l35 57q5 13-9 13H94q-15 0-9-13l34-57z"/></clipPath>'+
  '<linearGradient id="bench-glass"><stop stop-color="#b9edf7" stop-opacity=".28"/><stop offset=".45" stop-color="#b9edf7" stop-opacity=".02"/><stop offset="1" stop-color="#b9edf7" stop-opacity=".4"/></linearGradient></defs>'+
  '<path d="M116 15h34v4h-3v32l35 57q5 13-9 13H94q-15 0-9-13l34-57V19h-3z" fill="url(#bench-glass)" stroke="#a7cdd7" stroke-width="2"/>'+
  '<g clip-path="url(#bench-flask)"><rect x="80" width="109" y="'+liquidY+'" height="'+(122-liquidY)+'" fill="#77bdd4" opacity="'+(sum?.69:0)+'" class="lab-liquid" style="--liquid-rise:'+rise+'px;"/>'+
  (sum?'<path d="M92 '+liquidY+'h88" stroke="#d8f1f4" opacity=".55"/>':'')+
  '<g class="lab-bubbles" fill="none" stroke="#e5faff" stroke-width="1.2">'+bubbles+'</g></g>'+
  '<path d="M198 10q-23 1-64 15v36" class="lab-stream" stroke="#9addf0" fill="none" stroke-linecap="round"/>'+
  '<g class="lab-bottle"><path d="M192 7h19l8 7v19h-27Z" fill="#304e5b" stroke="#83b6bf"/><path d="M191 11h15v4h-15" fill="#a6ced0"/></g>'+
  '<path d="M169 101h8m-14-12h11m-16-13h8" fill="none" stroke="#c2e4e9" opacity=".62"/><path d="M55 125h160" stroke="#42616c"/></svg>';
 const controls=Object.entries(reagents).map(([key,label])=>[(selectedReagent===key?'✓ ':'')+label,()=>{selectedReagent=key;mixBench();}]);
 if(selectedReagent&&sum<50)controls.push(['Налить 5 мл',()=>{
  const r=mixTrial(b,selectedReagent);if(!r)return;
  flask.slots[flask.active]=r.batch;
  mixBench(r,r.newGas?'Есть пузырьки: при этом смешивании образуется CO₂.':'В колбе '+r.total+' мл. Новых пузырьков нет.');
 }]);
 controls.push(['Другой опыт: соль и песок',switchToFilter]);
 controls.unshift(['Сменить колбу → '+names[1-flask.active],()=>{
  flask.active=1-flask.active;selectedReagent=null;
  mixBench(null,'Выбрана колба '+names[flask.active]+'. Содержимое обеих колб сохранено.');
 }]);
 if(sum)controls.push(['Промыть выбранную колбу',()=>{flask.slots[flask.active]=labBatch();selectedReagent=null;mixBench(null,'Колба '+names[flask.active]+' чистая. Вторая колба не изменилась.');}]);
 return open('Химический стол «Маяка»','<p class="tiny lab-instructions">В одной колбе проверь воду с одним раствором, в другой смешай кислоту и гидрокарбонат. Можно переключаться между колбами и сравнить результаты.</p>'+overview+graphic+
 '<div class="lab-meter" role="status"><b>'+sum+' / 50 мл</b> · '+status+'</div><p class="tiny lab-observations">Контроль: '+(control?'готов':'не сделан')+' · Реакция: '+(reacted?'замечена':'не проверена')+'</p>'+
 (used?'<p class="measure"><b>Записано в журнал.</b> Пузырьки показывают выделение газа, но сами по себе не доказывают, что это CO₂. В этом опыте состав газа следует из известной реакции. <a href="https://www.acs.org/middleschoolchemistry/lessonplans/chapter6/lesson2.html" target="_blank" rel="noopener">Разбор ACS</a>.</p>':'')+
 '<details><summary>Что упрощено в модели?</summary><p>Растворы бесцветные. Голубой цвет помогает видеть уровень. Порции кислоты и гидрокарбоната имеют одинаковое число реакционных эквивалентов; модель не измеряет pH, объём газа или скорость реакции. Это опыт только в игре.</p></details>',controls);
}
function osmosisBench(note='Откалиброванные весы готовы. Начни с исходной массы двух образцов.'){
 const s=osmosisState,actions=[];
 const run=(action,index)=>()=>{const result=osmosisStep(s,action,index);
  osmosisState=result.state;if(osmosisState.recorded&&!save.osmosisComplete)take('osmosisComplete');osmosisBench(result.note);
 };
 const massSummary=(phase,row)=>phase===5?grams(row.after)+' г':phase===0?'—':grams(row.before)+' г';
 const sample=(i,row)=>{
  const phase=s.phases[i],inCup=phase===2,wet=phase===3,half=i===0?45:57;
  const pos=inCup?'translate(0 39)':'translate(116 31)';
  const grain='<g stroke="#f4d79b" stroke-opacity=".62" stroke-width=".8"><path d="M17 17l3 3m6-8 1 2m12 2 3 2m8 1 4-4"/></g>';
  const potato='<g transform="'+pos+'"><path d="M10 10l44-2 8 8-4 9-41 2-8-7Z" fill="#c89958" stroke="#e9c889"/>'+grain+'</g>';
  const g='<svg viewBox="0 0 205 103" aria-hidden="true"><defs><linearGradient id="os-glass-'+i+'"><stop stop-color="#96dcf1" stop-opacity=".35"/><stop offset=".45" stop-color="#0c323d" stop-opacity=".10"/><stop offset="1" stop-color="#73aebb" stop-opacity=".36"/></linearGradient></defs>'+
   '<path d="M9 22h56v61q0 7-7 7H16q-7 0-7-7z" fill="url(#os-glass-'+i+')" stroke="#9bc5d0" stroke-width="2"/><path d="M11 48q12 3 25 0t27 0v35q0 5-5 5H17q-6 0-6-5z" fill="'+row.liquid+'" fill-opacity=".52"/>'+
   '<path d="M15 35h8m-8 9h5m-5 10h8m-8 10h5m-5 10h8" fill="none" stroke="#cee9ed" stroke-opacity=".65"/>'+
   '<path d="M115 60h74l6 20h-86Z" fill="#48636a" stroke="#92adae"/><rect x="119" y="70" width="64" height="16" rx="2" fill="#102c31"/>'+
   '<text x="151" y="82" fill="#b3f2dc" text-anchor="middle" font-family="monospace" font-size="11">'+((phase===1||phase===5)?massSummary(phase,row):'ВЕСЫ')+'</text>'+
   (phase===4?'<path d="M119 52l42 1 6 10h-49z" fill="#c2cbc1" opacity=".7"/>':'')+potato+
   (wet?'<path d="M147 61q-4 6 0 7q4-1 0-7m12 0q-4 6 0 7q4-1 0-7" fill="#9bdef0"/>':'')+
   (inCup&&s.elapsed?'<path d="M15 '+half+'h43" stroke="#defaff" stroke-opacity=".65"/>':'')+'</svg>';
  return '<section><h3>'+row.letter+' · '+row.name+'</h3>'+g+'<div class="osmosis-read"><span>До: <b>'+(phase?grams(row.before)+' г':'—')+'</b></span><span>После: <b>'+(phase===5?grams(row.after)+' г':'—')+'</b></span></div></section>';
 };
 s.phases.forEach((phase,i)=>{
  const a=osmosisSamples[i].letter;
  if(phase===0)actions.push(['Взвесить '+a+' до опыта',run('weigh',i)]);
  if(phase===1)actions.push([i===0?'Опустить А в воду':'Опустить Б в солевой раствор',run('soak',i)]);
  if(phase===2&&s.elapsed)actions.push(['Достать '+a,run('remove',i)]);
  if(phase===3)actions.push(['Промокнуть '+a,run('blot',i)]);
  if(phase===4)actions.push(['Взвесить '+a+' после опыта',run('weighFinal',i)]);
 });
 if(!s.elapsed&&s.phases.every(p=>p===2))actions.push(['Пропустить 30 минут виртуального времени',run('wait')]);
 if(!s.recorded&&s.phases.every(p=>p===5))actions.push(['Сохранить сравнение в журнал',run('record')]);
 if(s.phases.some(Boolean))actions.push(['Взять новые образцы',run('reset')]);
 const results=s.phases.every(p=>p===5)?'<div class="osmosis-result"><p><b>А: +8%. Б: −9%.</b> В воде клетки в сумме получили воду. В концентрированном растворе клетки в сумме потеряли воду. Перемещение воды через избирательно проницаемую мембрану называется осмосом.</p><details><summary>Разбор для профильного уровня</summary><p>Направление суммарного потока воды определяет разность водных потенциалов. На водный потенциал влияют растворённые вещества и давление. Масса ткани показывает результат переноса косвенно. Для надёжного вывода в реальном опыте нужны повторы, контроль условий и усреднение.</p></details></div>':'';
 return open('Биолаборатория / Осмос','<p class="tiny">Проверь, как среда меняет массу одинаковых кусочков картофеля. Размер, температура и время одинаковые. Образец в воде — контроль. Показания смоделированы, не универсальны.</p><div class="osmosis-card">'+osmosisSamples.map((row,i)=>sample(i,row)).join('')+'</div><p class="lab-meter" role="status">'+note+'</p>'+results+'<p class="tiny"><a href="https://filestore.aqa.org.uk/resources/biology/AQA-8461-PRACTICALS-HB.PDF#page=38" target="_blank" rel="noopener">Основа школьного опыта: пособие AQA</a></p>',actions);
}
function microscopy(note='Выбери подготовленное стекло.'){
 const s=microscope,sharp=microSharp(s),card=s.slide<0?'Стекло не установлено':slides[s.slide].name;
 const source='<p class="tiny">Изображение схематическое, не микрофотография. <a href="https://lima.osu.edu/biology-microscopy/organelles" target="_blank" rel="noopener">Реальные снимки: Университет штата Огайо</a>.</p>';
 const read=s.slide<0?'Объектив начнёт с малого увеличения.':s.slide===0?'В контрольном поле нет клеточного рисунка.':!sharp?'Контуры расплываются. Подстрой фокус в одну сторону и сравни резкость.':s.power===4?'Контуры различимы. Теперь увеличь центральный участок.':s.slide===1?'Видны контуры клеточных стенок и ядра. Зелёных структур не видно.':'Внутри клеточных стенок видны зелёные овалы — хлоропласты.';
 const header='<div class="micro-stage">'+microImage(s)+'<section><h3>'+card+'</h3><p>'+read+'</p><p class="micro-magnify">Окуляр ×10 · объектив ×'+s.power+'<br><b>Общее увеличение: ×'+(s.power*10)+'</b></p><p class="tiny">Снимки в протоколе: '+s.seen.filter(Boolean).length+'/3</p></section></div>';
 const run=(verb,arg,n)=>()=>{microscope=microStep(microscope,verb,arg);microscopy(n);};
 const actions=s.slide<0?slides.map((x,j)=>['Стекло: '+x.name,run('slide',j,'Начали с объектива ×4.')]):[];
 if(s.slide>=0){
  if(s.slide>0){
   if(s.focus>-5)actions.push(['Фокус −',run('focus',-1,'Фокус сдвинут.')]);
   if(s.focus<5)actions.push(['Фокус +',run('focus',1,'Фокус сдвинут.')]);
   if(s.power===4&&sharp)actions.push(['Объектив ×10',run('zoom',10,'Поле стало уже. Доведи резкость точной подстройкой.')]);
   if(s.power===10)actions.push(['Вернуть объектив ×4',run('zoom',4,'Поле снова шире.')]);
  }
  if(sharp&&(s.slide===0||s.power===10)&&!s.seen[s.slide])actions.push(['Записать наблюдение',run('record',null,'Наблюдение сохранено в протоколе стенда.')]);
  actions.push(['Сменить стекло',run('change',null,'Выбери следующий препарат.')]);
 }
 if(s.seen.every(Boolean))actions.push(['Сравнить три наблюдения',microCompare]);
 return open('Биолаборатория / Микроскоп',header+'<p class="lab-meter" role="status">'+note+'</p>'+source,actions);
}
function microCompare(){
 const evidenceRows='<div class="micro-summary"><p><b>Контроль:</b> клеток нет.</p><p><b>Луковица:</b> видны стенки и ядра, зелёных овалов не видно.</p><p><b>Элодея:</b> видны стенки и зелёные овалы.</p></div>';
 const result='<p>Оба препарата растительные. Зелёные овалы у элодеи — хлоропласты, где идёт фотосинтез. В изучаемой кожице луковицы их нет. Это не значит, что хлоропластов нет в зелёных листьях лука.</p><details><summary>Что отличает увеличение от разрешения?</summary><p>Общее увеличение равно произведению увеличений окуляра и объектива. Разрешение — способность различить две близкие точки. Простое растягивание изображения не добавляет деталей, которых прибор не различил.</p></details><p class="tiny">Источник для сравнения: <a href="https://lima.osu.edu/biology-microscopy/organelles" target="_blank" rel="noopener">микрофотографии Университета штата Огайо</a>.</p>';
 return open('Протокол / Клетки растений',evidenceRows+(save.microComplete?result:'<p>Какой вывод согласуется со всеми тремя наблюдениями?</p>'),save.microComplete?[['Вернуться к микроскопу',()=>microscopy()]]:[
  ['Луковица — не растение',explainWrong('Отсутствие зелёных структур в одном типе ткани не отменяет растительное происхождение.')],
  ['Оба образца растительные; хлоропласты видны у элодеи',()=>{take('microComplete');microCompare();}],
  ['Хлоропласты видны на пустом стекле',explainWrong('Пустое стекло было контролем: сравни его с двумя препаратами.')],
  ['Вернуться к микроскопу',()=>microscopy()]
 ]);
}
const beaconReports={A:[true,false,true],B:[true,true,true]};
function voidConsole(note='Начни с серии из трёх одинаковых проверочных импульсов для каждого маяка.'){
 const tested=!!beaconReads.A&&!!beaconReads.B;
 const row=(id)=>'<section><small>МАЯК '+(id==='A'?'А':'Б')+'</small><b>'+(beaconReads[id]?(beaconReports[id].filter(Boolean).length+' / 3 ответа'):'Не проверен')+'</b><span>'+(!beaconReads[id]?'Ожидает теста':beaconReports[id].map((ok,i)=>(i+1)+': '+(ok?'ответ':'тишина')).join(' · '))+'</span></section>';
 const html='<div class="relay-traces" aria-label="Два маяка">'+row('A')+row('B')+'</div><p class="lab-meter" role="status">'+note+'</p>';
 const go=(id)=>()=>{beaconReads[id]=true;voidConsole(id==='A'?'Ответы А записаны. Пропуск второго импульса.':'Ответы Б записаны. Получены все три.');};
 const actions=[['Послать три импульса в маяк А',go('A')],['Послать три импульса в маяк Б',go('B')]];
 if(tested)actions.push(['Подключить маяк А',()=>voidConsole('Не подходит: А пропустил второй импульс. Сверь обе серии.')],
  ['Подключить маяк Б',()=>{take('beaconTest','beaconTest');voidConsole('Подключён маяк Б. Заслонка открылась.');}]);
 return open('Испытание маяков',html,save.beaconTest?[]:actions);
}
const capsulePatterns=[['·','·','·'],['·','—','·']];
let capsulePulse=[],capsuleReports=[];
function capsuleConsole(note='Набери первую проверочную серию из трёх импульсов.'){
 const step=capsuleReports.length;
 const label=a=>a.join(' ')||'пусто';
 const html='<p class="tiny">Листок из щитовой: I — короткий, короткий, короткий. II — короткий, длинный, короткий. У обоих каналов проверь ответы на обе серии.</p>'
  +'<div class="mark-tests">'+capsuleReports.map((row,i)=>'<section><h3>Тест '+(i+1)+' · запрос '+label(row[0])+'</h3><p>Канал 1: <strong>'+label(row[1])+'</strong><br>Канал 2: <strong>'+label(row[2])+'</strong></p></section>').join('')+'</div>'
  +(step<2?'<p class="measure">Текущая серия: <b>'+label(capsulePulse)+'</b> · '+capsulePulse.length+'/3</p>':'')
  +'<p class="lab-meter" role="status">'+note+'</p>';
 const push=(symbol)=>()=>{if(capsulePulse.length<3)capsulePulse.push(symbol);capsuleConsole('Собери серию по листку, затем отправь её.');};
 const actions=save.markScope?[]:step<2?[
  ...(capsulePulse.length<3?[['Короткий ·',push('·')],['Длинный —',push('—')]]:[]),
  ...(capsulePulse.length===3?[['Отправить серию',()=>{
   if(capsulePulse.join()!==capsulePatterns[step].join()){capsulePulse=[];return capsuleConsole('Последовательность не совпала с листком. Набери серию снова.');}
   capsuleReports.push([capsulePulse.slice(),capsulePatterns[0],capsulePulse.slice()]);capsulePulse=[];
   capsuleConsole(step===0?'Первый тест: оба ответили одинаково. Собери вторую серию.':'Сравни оба теста. Какой канал изменил ответ вслед за запросом?');
  }]]:[]),
  ...(capsulePulse.length?[['Очистить серию',()=>{capsulePulse=[];capsuleConsole('Текущая серия очищена.');}]]:[])
 ]:[
  ['Подключить канал 1',()=>capsuleConsole('Канал 1 повторил первую серию и во втором тесте. Это старая запись.')],
  ['Подключить канал 2',()=>{take('markScope','markScope');capsuleConsole('Канал 2 вернул оба запроса без подмены. Шлюз открыт.');}]
 ];
 return open('Станция связи / Два канала',html,actions);
}
const cityReadings={cityWater:{},cityGarden:{}};
const vaultReadings=new Set();
let electronMoved=false;
function vaultBench(id,note=''){
 const enzyme=id==='vaultEnzyme',done=save[id],row=evidence[id],actions=[];
 let text;
 if(enzyme){
  const runs=[[25,'4'],[37,'9'],[70,'0,2']];
  text='<p>Фермент ускоряет реакцию. Здесь в виртуальных камерах меняется только температура, а активность измеряется в условных единицах.</p><p class="measure">'+runs.map(([t,v])=>t+' °C: '+(vaultReadings.has(t)?v:'—')).join('<br>')+'</p>';
  if(!done){
   for(const [t] of runs)if(!vaultReadings.has(t))actions.push(['Измерить при '+t+' °C',()=>{vaultReadings.add(t);vaultBench(id); }]);
   if(vaultReadings.size===runs.length)actions.push(
    ['При сильном нагреве активность снизилась',()=>{take(id);vaultBench(id);}],
    ['Чем горячее, тем быстрее',()=>vaultBench(id,'Сравни показания при 37 °C и 70 °C. В горячей камере значение ниже.')]);
  }
 }else{
  text='<p>Проверь схему переноса заряда. Электрон несёт отрицательный заряд. Перенеси его с модельной частицы А на частицу Б.</p><p class="measure">'+(electronMoved?'А: на один электрон меньше<br>Б: на один электрон больше':'Электрон пока на частице А')+'</p>';
  if(!done){
   if(!electronMoved)actions.push(['Перенести электрон с А на Б',()=>{electronMoved=true;vaultBench(id);}]);
   else actions.push(
    ['А окислилась, Б восстановилась',()=>{take(id);vaultBench(id);}],
    ['А восстановилась, Б окислилась',()=>vaultBench(id,'А отдала электрон, а отдача электронов называется окислением.')]);
  }
 }
 return open(row[0],(done?'<p>'+row[2]+'</p>':text)+(note?'<p class="hint" role="status">'+note+'</p>':'')+'<p class="tiny">Учебная модель.</p>',actions);
}
function cityDemo(){
 cityPractice={save,readings:{...cityReadings}};
 save={...save,cityWater:false,cityGarden:false,citySignal:false,cityArchive:false,cityOxCold:false,cityOxWarm:false,cityOxygen:false};
 cityReadings.cityWater={};cityReadings.cityGarden={};
 loadArea('city');
}
function fieldKit(){
 if(hangarIntro)return;
 if(!started||paused||map||modal||mode==='base'||cityPractice||!save.gearKit||kitUsed||hp<=0||hp>=100)return;
 kitUsed=true;hp=Math.min(100,hp+25);pulse('warning');update();
}
function baseSupply(note=''){
 const balance=supplyBalance(save),options=[['Восстановить здоровье и заряд',()=>{hp=100;energy=chargeCap();kitUsed=false;update();close();}]];
 const buy=id=>{
  if(mode!=='base'||cityPractice||save[id]||supplyBalance(save)<gearCost[id])return;
  save[id]=true;if(id==='gearCell')energy=chargeCap();checkpoint();update();baseSupply('Улучшение установлено и сохранено.');
 };
 if(!save.gearCell&&balance>=gearCost.gearCell)options.push(['Установить ячейку · 4 жетона',()=>buy('gearCell')]);
 if(!save.gearKit&&balance>=gearCost.gearKit)options.push(['Добавить аптечку · 3 жетона',()=>buy('gearKit')]);
 const body='<p class="measure">На счету: <strong>'+balance+'</strong> жет.</p><p>«Маяк» начисляет жетоны за новые сюжетные находки: например, за городской архив. Повторный заход и учебный режим жетонов не дают.</p>'
 +'<p><b>Резервная ячейка:</b> '+(save.gearCell?'установлена.':'4 жетона. Вместимость растёт с 24 до 30.')+'</p>'
 +'<p><b>Полевая аптечка:</b> '+(save.gearKit?'установлена.':'3 жетона. Возвращает до 25 здоровья один раз за вылазку.')+' В поле: кнопка «Аптечка», H или Y/△ на геймпаде.</p>';
 return open('Снабжение «Маяка»',body+(note?'<p role="status" class="hint">'+note+'</p>':''),options);
}
const oxygenStations=Object.freeze({cityOxCold:[10,'11,2','Холодная камера'],cityOxWarm:[25,'8,3','Тёплая камера']});
const oxygenArea=id=>id==='cityOxygen'||Object.hasOwn(oxygenStations,id);
const cityStoryStation=id=>oxygenArea(id)||['citySignal','cityArchive','cityStamp','cityLog'].includes(id);
function oxygenMission(id,note=''){
 const pad='<p class="tiny">Компьютерная модель насыщения пресной воды воздухом при одинаковом давлении. Для дикой воды это не прогноз и не проверка безопасности. <a href="https://pubs.usgs.gov/of/1996/0368/report.pdf#page=26" target="_blank" rel="noopener">Справочные данные USGS</a>.</p>';
 if(!save.cityGarden)return open('Гидропост на востоке','<p>Пост не закончил самопроверку. Начни с опыта в «Опытном саду»: его журнал показывает, какие станции ещё отвечают.</p>');
 if(id!=='cityOxygen'){
  const [temp,result,title]=oxygenStations[id];
  const observation='<p>В обеих камерах вода из одинаковой модели. Меняется только температура. Миллиграммы на литр показывают, сколько кислорода растворено в литре воды.</p>';
  const display='<p class="measure">'+temp+' °C · O₂: '+(save[id]?result+' мг/л':'—')+'</p>';
  return open(title,observation+display+pad,save[id]?[]:[['Погрузить датчик и измерить',()=>{take(id);oxygenMission(id);}]]);
 }
 if(save.cityOxygen)return open('Гидропост на востоке','<p>'+evidence.cityOxygen[2]+'</p><p>Маяк поста горит. Последняя заметка смены: «Пока мы ждём сигнал, пусть хотя бы ряд наблюдений не прервётся».</p>'+pad);
 const display='<p class="measure">'+Object.entries(oxygenStations).map(([key,[t,v]])=>t+' °C: '+(save[key]?v+' мг/л':'нет замера')).join('<br>')+'</p>';
 if(!save.cityOxCold||!save.cityOxWarm)return open('Гидропост на востоке','<p>Пост не принимает вывод без двух замеров. Холодная и тёплая камеры стоят севернее сада рядом с гидропостом. Ищи зелёные точки на карте.</p>'+display);
 return open('Гидропост на востоке','<p>Какой вывод поддерживают два замера?</p>'+display+(note?'<p role="status" class="hint">'+note+'</p>':'')+pad,[
  ['Холодная проба удержала больше кислорода',()=>{take(id);oxygenMission(id);}],
  ['В любой холодной реке кислорода точно больше',()=>oxygenMission(id,'В камерах изменили только температуру. В реке на кислород влияют ещё течение, дыхание организмов и другие условия.')]
 ]);
}
function westCityStation(id,note=''){
 const [title,,clue]=evidence[id];
 if(id==='cityStamp')return open(title,'<p>'+clue+'</p>',save[id]?[]:[['Отметить рейс в журнале',()=>{take(id);close();}]]);
 if(save[id])return open(title,'<p>'+clue+'</p>');
 const reading='<p class="measure">ГОРОДСКИЕ ЧАСЫ<br>06:41 — передача включена вручную.</p>';
 if(!save.cityStamp)return open(title,reading+'<p>Чтобы узнать, был ли ещё транспорт, найди табло последнего рейса у южного края западной улицы.</p>');
 const comparison=reading+'<p>На табло последнего рейса по тем же городским часам: 06:37. Что можно сказать точно?</p>';
 return open(title,comparison+(note?'<p class="hint" role="status">'+note+'</p>':''),[
  ['Передача началась через четыре минуты после рейса',()=>{take(id);westCityStation(id);}],
  ['Это точно была Лера',()=>westCityStation(id,'В журнале нет имени. Сравнение времени не говорит, кто включил передачу.')]
 ]);
}
function cityBench(id,note=''){
 const s=cityReadings[id],water=id==='cityWater',done=save[id],actions=[],reading=n=>n===undefined?'—':String(n).replace('.',',');
 const action=(label,type,feedback)=>actions.push([label,()=>{cityReadings[id]=cityExperiment(id,cityReadings[id],type);cityBench(id,feedback);}]);
 let data;
 if(water){
  data='<p>pH показывает кислотность воды. При комнатной температуре значение ниже 7 означает кислую среду. Сначала проверь прибор на эталоне.</p><p class="measure">Эталон: '+(s.reference??'—')+'<br>Линия А: '+reading(s.A)+'<br>Линия Б: '+reading(s.B)+'</p>';
  if(!done&&s.reference!==7)action('Проверить прибор на эталоне','calibrate','Эталон 7 показывает 7. Можно измерять.');
  if(!done&&s.reference===7){
   if(s.A===undefined)action('Измерить пробу А','A','Проба А измерена.');
   if(s.B===undefined)action('Измерить пробу Б','B','Проба Б измерена.');
   if(s.A!==undefined&&s.B!==undefined){
    actions.push(['А кислее, безопасность не проверена',()=>{take(id);cityBench(id);}],['Б точно безопасна',()=>cityBench(id,'pH не обнаруживает микробов и не определяет состав воды. Сравни только кислотность.')]);
   }
  }
 }else{
  data='<p>Возьми два лотка с одинаковыми семенами. Температура и свет одинаковы. В одном лотке вода доступна, в другом нет.</p><p class="measure">Сухой лоток: '+(typeof s.dry==='number'?s.dry+' из 10 проросло':s.dry?'подготовлен':'—')+'<br>Влажный лоток: '+(typeof s.wet==='number'?s.wet+' из 10 проросло':s.wet?'подготовлен':'—')+'</p>';
  if(!done){
   if(s.dry===undefined)action('Подготовить сухой лоток','dry','Первый лоток готов.');
   if(s.wet===undefined)action('Увлажнить второй лоток','wet','Второй лоток готов.');
   if(s.dry===true&&s.wet===true)action('Промотать 72 часа опыта','wait','Теперь сравни число проросших семян.');
   if(typeof s.wet==='number')actions.push(['В этом опыте вода помогла',()=>{take(id);cityBench(id);}],['Это доказывает, что семенам всегда нужен свет',()=>cityBench(id,'Освещение было одинаковым. Мы меняли только доступ к воде.')]);
  }
 }
 const complete='<p><b>'+(cityPractice?'Результат демонстрации:':'Сохранено:')+'</b> '+evidence[id][2]+'</p>'
 +(!water&&!cityPractice?'<p>На карте отмечен <b>гидропост на востоке</b>. Там можно отдельно проверить, как температура меняет количество кислорода в воде.</p>':'');
 return open(evidence[id][0],(done?complete:data)+(note?'<p class="hint" role="status">'+note+'</p>':'')+'<p class="tiny">Виртуальная модель. Данные учебные.</p>',actions);
}
function syncMission(step=0){
 const title='Сверка времени / 03:17';
 if(!save.vaultCore)return open(title,'<p>Пульт ждёт оригинал записи из подземного архива. Одной копии из города недостаточно: в ней только местное время.</p>');
 if(save.syncDone)return open(title,'<p>'+evidence.syncDone[2]+'</p>');
 const data='<p>ЭВА нашла две метки, которые совпадают по форме сигнала. Сравни часы для каждой метки:</p>'
 +'<p class="measure">Посадка: борт 03:17 · город 03:21<br>Проверка канала: борт 03:19 · город 03:23</p>';
 if(step===0)return open(title,data+'<p>Что нужно сделать с городским временем, чтобы получить бортовое?</p>',[
  ['Вычесть четыре минуты',()=>syncMission(1)],
  ['Прибавить четыре минуты',explainWrong('Для посадки часы города уже показывают более позднее время: 03:21 вместо 03:17.')],
  ['Оставить как есть',explainWrong('Обе одинаковые метки различаются ровно на четыре минуты.')]
 ]);
 const msg='<p>После отметок пришёл третий, <b>отдельный</b> ответ. Город записал его в <b>03:24</b>. На борту какой момент надо искать?</p>';
 return open(title,data+msg,[
  ['03:17 · момент посадки',explainWrong('03:24 − 4 не совпадает с временем посадки.')],
  ['03:20 · после посадки',()=>{save.syncDone=true;checkpoint();update();syncMission();}],
  ['03:28 · ещё позже',explainWrong('При переводе к бортовым часам вычти четыре минуты, а не прибавляй.')],
  ['Сравнить метки заново',()=>syncMission()]
 ]);
}
function densityStation(work={tare:false,control:false,volume:20,rows:{20:{},30:{}}}){
 const title='Нижний контур / плотномер';
 if(!save.zeroGate||!save.zeroCore)return open(title,'<p>Плотномер связан с регистром. Сначала внеси маршрут ручной передачи в журнал.</p>');
 if(save.zeroDensity)return open(title,'<p>'+evidence.zeroDensity[2]+'</p><p class="measure">Итог: в пробе А 1,04 г/мл, в Б 1,08 г/мл при обоих объёмах.</p>');
 const {tare,control,volume,rows}=work,change=(values)=>densityStation({...work,...values});
 const lead='<p>В журнале насоса стоит метка <b>1,08 г/мл</b>. На столе две учебные пробы. Какая из них соответствует записи? ЭВА просит проверить ответ при двух объёмах.</p>';
 if(!tare)return open(title,lead+'<p class="measure">Пустой мерный стакан: 12,00 г.</p><p>Чтобы получить массу жидкости, сначала обнули весы с пустым стаканом.</p>',[
  ['Обнулить весы со стаканом',()=>change({tare:true})]
 ]);
 if(!control)return open(title,lead+'<p class="measure">Весы обнулены: 0,00 г.</p><p>Перед пробами проверь весы на воде. В этой модели 20 мл воды должны весить около 20 г.</p>',[
  ['Налить 20 мл воды и проверить',()=>change({control:true})]
 ]);
 const mass=(v,key)=>(v*(key==='a'?1.04:1.08)).toFixed(2).replace('.',',');
 const seen=(v,key)=>rows[v][key]?mass(v,key)+' г':'—';
 const table='<p class="measure">Контроль: 20 мл воды → 20,00 г.<br><b>20 мл</b> · А: '+seen(20,'a')+' · Б: '+seen(20,'b')+'<br><b>30 мл</b> · А: '+seen(30,'a')+' · Б: '+seen(30,'b')+'</p>';
 const ready=[20,30].every(v=>rows[v].a&&rows[v].b);
 if(!ready){
  const weigh=key=>()=>change({rows:{...rows,[volume]:{...rows[volume],[key]:true}}});
  const options=[];
  for(const key of ['a','b'])if(!rows[volume][key])options.push(['Налить '+volume+' мл пробы '+(key==='a'?'А':'Б')+' и взвесить',weigh(key)]);
  const other=volume===20?30:20;
  options.push(['Выбрать '+other+' мл',()=>change({volume:other})]);
  return open(title,lead+table+'<p>Сейчас отмеряешь <b>'+volume+' мл</b>. Споласкивай стакан между пробами. Плотность = масса жидкости ÷ её объём.</p>',options);
 }
 return open(title,lead+table+'<p>Раздели массу на объём. Совпадает ли ответ для 20 и 30 мл?</p>',[
  ['Проба А · 1,08 г/мл',explainWrong('Для А получается 20,80 ÷ 20 = 1,04. При 30 мл: 31,20 ÷ 30 = 1,04.')],
  ['Проба Б · 1,08 г/мл',()=>{save.zeroDensity=true;checkpoint();update();densityStation();}],
  ['У обеих проб плотность выросла',explainWrong('При большем объёме массы выросли, но массы и объёмы выросли в одинаковое число раз. Их отношение осталось прежним.')]
 ]);
}
function dryWindow(pattern=''){
 const title='Шестая камера / сухое окно';
 if(!save.sixReply)return open(title,'<p>За стеклом только отражение. Сначала пройди проверку линий на пульте связи: нужно узнать, ждут ли сигнала с этой стороны.</p>');
 if(save.sixRescue)return open(title,'<p>'+evidence.sixRescue[2]+'</p><p><strong>Лера:</strong> «Не закрывайте журнал. Я записала, где стоит искать остальных».</p>');
 if(save.sixTransferDone)return open(title,'<p>На пульте горит разрешение на один переход. У стекла Лера показывает два пальца и указывает назад: остальные остаются ждать.</p>',[
  ['Подать знак Лере перейти',()=>{save.sixRescue=true;checkpoint();update();dryWindow();}]
 ]);
 if(save.sixWindowDone)return open(title,'<p>'+evidence.sixWindowDone[2]+'</p><p>Не открывай затвор напрямую. Справа от окна есть пульт перехода: сравни обе шкалы и дождись разрешения.</p>');
 if(!save.sixWindowReady)return open(title,'<p>Ты стоишь в ярко освещённой насосной. По ту сторону тоже есть свет, но на стекле видно в основном своё отражение. Как разглядеть, что за ним?</p>',[
  ['Сделать свет ярче с нашей стороны',explainWrong('Лампы с твоей стороны сильнее отразятся в стекле. За стеклом станет труднее разглядеть детали.')],
  ['Приглушить свет только с нашей стороны',()=>{save.sixWindowReady=true;checkpoint();update();open(title,'<p>Отражение потускнело. За стеклом видно три фигуры. Посмотри на них и снова воспользуйся окном, чтобы подать сигнал.</p>',[['Посмотреть через стекло',close]]);}]
 ]);
 if(pattern){
  const marks=pattern.split(', ').map(bit=>'<span class="'+(bit==='длинный'?'long':'short')+'"></span>').join('');
  return open(title,'<p class="measure">Твой сигнал: '+pattern+'.<br>Ответ за стеклом: '+pattern+'.</p>'
   +'<div class="window-signals" aria-hidden="true"><div><b>СИГНАЛ</b>'+marks+'</div><div><b>ОТВЕТ</b>'+marks+'</div></div>'
   +'<p>Одна фигура подняла руку. Вторая показала через стекло записку: «Не открывай затвор. Давление с двух сторон ещё разное».</p>',[
   ['Передать ответ на «Маяк»',()=>{save.sixWindowDone=true;checkpoint();update();dryWindow();}]
  ]);
 }
 const signal=rhythm=>()=>dryWindow(rhythm);
 return open(title,'<p>За стеклом три фигуры. Предыдущий протокол проверял звук, но здесь тебя не слышат. Выбери новый световой ритм.</p>',[
  ['Мигнуть: короткий, длинный',signal('короткий, длинный')],
  ['Мигнуть: длинный, короткий, короткий',signal('длинный, короткий, короткий')]
 ]);
}
function transferStation(trim=2,measured=false){
 const title='Шестая камера / пульт перехода';
 if(!save.sixWindowDone)return open(title,'<p>Фазовые шкалы в режиме ожидания. Сначала установи связь через сухое окно.</p>');
 if(save.sixTransferDone)return open(title,'<p class="measure">НАША СТОРОНА: 4 · ИХ СТОРОНА: 4</p><p>'+evidence.sixTransferDone[2]+'</p><p>Возвращайся к окну. Подай Лере знак, когда будешь готов.</p>');
 const bar=(n,max,label)=>'<p class="phase-meter"><span>'+label+': <strong>'+n+'</strong></span><meter min="0" max="'+max+'" value="'+n+'" aria-label="'+label+'"></meter></p>';
 const report=measured?'<p class="measure">Разность: '+Math.abs(trim-4)+'</p>':'<p>После каждого изменения заново сверь шкалы. Разрешение сработает, только если разность равна нулю.</p>';
 const actions=[];
 if(trim>0)actions.push(['Уменьшить нашу шкалу на 1',()=>transferStation(trim-1)]);
 if(trim<6)actions.push(['Увеличить нашу шкалу на 1',()=>transferStation(trim+1)]);
 actions.push(['Сверить шкалы',()=>transferStation(trim,true)]);
 if(measured)actions.push(['Запросить один переход',trim!==4?explainWrong('Переход не разрешён: шкалы показывают разные значения. Сведи разность к нулю и проверь снова.'):()=>{save.sixTransferDone=true;checkpoint();update();transferStation();}]);
 return open(title,'<p>Это шкалы фазового контура, не показания реального прибора. Правая шкала фиксирована: выставь на нашей стороне такое же число.</p>'+bar(trim,6,'Наша сторона')+bar(4,6,'Их сторона')+report,actions);
}
function cargoStation(id,load=0){
 if(id==='cargoExit')return open('Обратный переход','<p>Вернёшься к грузовой двери в Шестой камере. Записи в журнале сохранятся.</p>',[
  ['Вернуться в Шестую камеру',()=>loadArea('six',[8.05,-20.4])]
 ]);
 if(id==='cargoLedger')return open(evidence.cargoLedger[0],'<p>'+evidence.cargoLedger[2]+'</p><p>Четыре тары с грузом помечены A, Б, В, Г. Масса каждого груза подписана на пульте.</p>',save.cargoLedger?[]:[['Забрать ведомость',()=>{take('cargoLedger');cargoStation(id);}]]);
 if(id==='cargoCab'){
  if(!save.cargoGate)return open('Диспетчерский журнал','<p>Нужен успешный пробный цикл грузовой платформы.</p>');
  return open(evidence.cargoCab[0],'<blockquote class="relay-quote"><small>Запись на обороте листа</small><p>«Сухие фильтры взяли, мокрые оставили. До водосбора идём вдвоём. Если не ответим сразу, ищите наш фонарь выше лотка».</p></blockquote><p>'+evidence.cargoCab[2]+'</p>',save.cargoCab?[]:[['Сохранить маршрут техников',()=>{take('cargoCab');cargoStation(id);}]]);
 }
 if(!save.cargoLedger)return open('Грузовая платформа','<p>Перед пробным циклом нужно сверить массу пустой платформы. Ведомость находится слева от входа.</p>');
 if(save.cargoGate)return open('Грузовая платформа','<p class="measure">Пробный цикл пройден · 20 кг вместе с платформой.</p><p>Ворота открыты. Проверь диспетчерский журнал в конце северного прохода.</p>');
 const weights=[2,3,5,7],tags=['А','Б','В','Г'];
 const cargo=weights.reduce((sum,w,i)=>sum+(load&1<<i?w:0),0),full=12+cargo;
 const actions=weights.map((val,i)=>[(load&1<<i?'Снять ':'Положить ')+'груз '+tags[i]+' · '+val+' кг',()=>cargoStation(id,load^1<<i)]);
 actions.push(['Запустить пробный цикл',full!==20?explainWrong('Нужно ровно 20 кг с тарой. Сейчас на весах '+full+' кг. Масса одной платформы уже входит в это число.'):()=>{take('cargoGate');cargoStation(id);}]);
 return open('Грузовая платформа','<p>Пустая платформа весит 12 кг, целевое показание весов 20 кг. Положи на неё столько пробного груза, сколько не хватает.</p><p class="measure">Платформа: 12 кг · Груз: '+cargo+' кг<br><strong>На весах: '+full+' / 20 кг</strong></p>',actions);
}
function sixStation(id,a=0,b=0,c=0){
 if(id==='cargoHatch')return open('Грузовая дверь',save.leraDebrief?'<p>Это знак из блокнота Леры. За дверью старая грузовая линия. Можно спуститься и проверить записи.</p>':'<p>Без координат из блокнота Леры путь за дверью не определить.</p>',save.leraDebrief?[['Войти на грузовую линию',()=>loadArea('cargo')]]:[]);
 if(id==='sixWindow')return dryWindow();
 if(id==='sixTransfer')return transferStation();
 if(id==='sixExit')return open('Служебный подъём','<p>Лифт вернёт тебя к регистру. Сохранённые измерения не потеряются.</p>',[
  ['Подняться в Сектор Ноль',()=>loadArea('zero',[0,-39.0])]]);
 if(id==='sixMirror'||id==='sixLine'){
  const [title,,body]=evidence[id],baseline=id==='sixMirror';
  if(save[id])return open(title,'<p class="measure">'+body+'</p>');
  const data='<p class="measure">Тест 2: '+(a?'ответ '+a:'не отправлен')+'<br>Тест 4: '+(b?'ответ '+b:'не отправлен')+'</p>';
  const buttons=[];
  if(!a)buttons.push(['Послать два импульса',()=>{const n=baseline?3:2;sixStation(id,n,b);sixTaps([[n,baseline?330:510]]);}]);
  if(!b)buttons.push(['Послать четыре импульса',()=>{const n=baseline?3:4;sixStation(id,a,n);sixTaps([[n,baseline?330:510]]);}]);
  if(a&&b)buttons.push(['Записать оба показания',()=>{save[id]=true;checkpoint();update();sixStation(id);}]);
  return open(title,'<p>Сравни, меняется ли ответ при новом сигнале. Считай число ответных ударов, а не их громкость.</p>'+data,buttons);
 }
 const title='Шестая камера / пульт связи';
 if(save.sixReply)return open(title,'<p>'+evidence.sixReply[2]+'</p>');
 if(!save.sixMirror||!save.sixLine)return open(title,'<p>Обе линии получали по два и четыре импульса. Сначала собери показания на двух отдельных постах. Контрольный пост слева, линия экипажа справа.</p>');
 const data='<p class="measure">На два и четыре импульса:<br>Контроль: 3 и 3.<br>Линия экипажа: 2 и 4.</p>';
 if(!c)return open(title,data+'<p>Как отличить изменяемый ответ от простой записи? Отправь новый, ещё не проверенный сигнал одновременно в обе линии.</p>',[
  ['Послать пять импульсов в обе линии',()=>{sixStation(id,0,0,1);sixTaps([[3,330],[5,510]]);}]
 ]);
 return open(title,data+'<p class="measure">Пять импульсов: контроль вернул 3, линия экипажа вернула 5.</p><p>Какой вывод следует из этого сравнения?</p>',[
  ['Оба канала крутят одну запись',explainWrong('У контроля ответ всегда три. У линии экипажа он менялся вместе с каждым новым сигналом.')],
  ['Линия меняет ответ, но кто там, пока неясно',()=>{save.sixReply=true;checkpoint();update();sixStation(id);}],
  ['Теперь точно доказано, что ответила Лера',explainWrong('Изменяемый ответ сам по себе не доказывает, кто или что ответило.')]
 ]);
}
function zeroMission(id){
 if(id==='sixLift')return open('Лифт / шестая камера',save.zeroDensity?'<p>Маршрут из сообщения Леры ведёт вниз. Обратный подъём работает.</p>':'<p>Нужен маршрут нижнего контура. Проверь плотность у станции за шлюзом.</p>',save.zeroDensity?[['Спуститься в шестую камеру',()=>loadArea('six')]]:[]);
 if(id==='zeroDensity')return densityStation();
 if(id==='zeroWest'||id==='zeroEast'){
  const [name,,body]=evidence[id];
  return open(name,'<p class="measure">'+body+'</p>',save[id]?[]:[['Сохранить запись',()=>{save[id]=true;checkpoint();update();close();}]]);
 }
 if(id==='zeroGate'){
  if(save.zeroGate)return open('Шлюз открыт','<p>Путь к регистру свободен.</p>');
  if(!save.zeroWest||!save.zeroEast)return open('Пульт шлюза','<p>Для сверки нужны две копии. Найди северную копию и буфер оператора в боковых галереях.</p>');
  return open('Пульт шлюза','<p>ЭВА совмещает две записи.</p><p class="measure">Северная копия: 03:20 · АВТО · «Пакет принят».<br>Буфер: 03:20 · «Пакет принят».<br>Буфер: 03:21 · РУЧНОЙ КАНАЛ · «Смотрите нижний контур».</p><p>Какую строку искать в регистре, чтобы проследить ручную передачу?</p>',[
   ['03:20 · подтверждение доставки',explainWrong('Эта фраза есть в обеих копиях, и северная помечает её как автоматическую.')],
   ['03:21 · нижний контур',()=>{save.zeroGate=true;checkpoint();update();open('Шлюз открыт','<p>Регистр получил метку из ручного канала. Створка разблокирована.</p>');}]
  ]);
 }
 if(id==='zeroCore'){
  if(!save.zeroGate)return open('Регистр недоступен','<p>Сначала открой шлюз.</p>');
  return open(evidence.zeroCore[0],save.zeroCore?'<p>'+evidence.zeroCore[2]+'</p>':'<p>В регистре есть маршрут ручной передачи. Имя отправителя стёрто.</p>',save.zeroCore?[]:[['Внести маршрут в журнал',()=>{save.zeroCore=true;checkpoint();update();zeroMission(id);}]]);
 }
}
function leraReport(seen=0,trying=false){
 const title='Лера / Пост экипажа';
 if(!save.sixRescue)return open('Пост экипажа','<p>Место готово для тех, кого удастся вернуть.</p>');
 if(save.leraDebrief)return open(title,'<p>'+evidence.leraDebrief[2]+'</p><p><strong>Лера:</strong> «Если пойдёшь снова, заходи со стороны подъёма. Там мы оставили метки для остальных».</p>');
 const heard='<div class="crew-notes">'+(seen&1?'<p><b>Лера:</b> «Последний знак в моём блокноте был грузовым, как на стеллажах. Я видела его рядом с площадкой, но двое могли уйти дальше».</p>':'')+(seen&2?'<p><b>ЭВА:</b> «Маяк у нижнего подъёма ещё отвечает. Координаты совпали с твоим журналом, но дальние двери никто не проверял».</p>':'')+'</div>';
 if(trying)return open(title,heard+'<p>Что можно подтвердить по этим двум записям?</p>',[
  ['Остальные уже ждут у грузовой двери',explainWrong('Лера видела знак, а не людей у двери. Это направление для поиска, не подтверждение.')],
  ['Привязать высадку к маяку у подъёма',()=>{take('leraDebrief');leraReport();}]
 ]);
 const options=[];
 if(!(seen&1))options.push(['Послушать Леру',()=>leraReport(seen|1)]);
 if(!(seen&2))options.push(['Сверить координаты с ЭВА',()=>leraReport(seen|2)]);
 if(seen===3)options.push(['Сопоставить две записи',()=>leraReport(seen,true)]);
 return open(title,'<p><b>Лера:</b> «После перехода я кое-что вспомнила. Только не пиши, что мы знаем, где все. Мы этого ещё не знаем».</p>'+heard,options);
}
function calibrationRoom(id){
 if(id==='bayNote'){
  const [title,,body]=evidence.bayNote;
  return open(title,'<p>'+body+'</p>',save.bayNote?[]:[['Записать в полевой журнал',()=>{
   save.bayNote=true;if(!checkpoint())save.bayNote=false;
   update();calibrationRoom(id);
  }]]);
 }
 if(save.bayCache)return open('Шкаф К-04','<p>Запас уже забран. На путевой лист это не влияет.</p>');
 if(!save.bayNote)return open('Шкаф К-04','<p>Пломба не повреждена. Резерв открывают по сигналу смены. Посмотри лист на противоположном столе.</p>');
 return open('Шкаф К-04','<p>Какой сигнал записала дежурная? Ошибка не запирает шкаф окончательно.</p>',[
  ['Один длинный белый, два коротких синих',explainWrong('Лампы погасли. Сверь цвета и длительность с листом смены.')],
  ['Два коротких белых, один длинный синий',()=>{
   if(energy>=chargeCap())return open('Сигнал принят','<p>Заряд уже полный. Запас останется в шкафу до следующего визита.</p>');
   save.bayCache=true;
   if(!checkpoint()){save.bayCache=false;return open('Сохранение недоступно','<p>Запас остался в шкафу. Можно попробовать ещё раз позже.</p>');}
   energy=Math.min(chargeCap(),energy+6);update();
   return open('Резерв К-04 взят','<p>До шести единиц заряда добавлено. Сюжетная цель не изменилась.</p>');
  }],
  ['Три коротких синих',explainWrong('Сверь длину последнего сигнала с листом смены.')]
 ]);
}
function returnToEden(fromDefeat=false){
 const stay=fromDefeat?()=>loadArea('raid'):()=>mission('return');
 if(!campaignRoute?.unlocked('hangar')||!checkpoint()||
    !hangarMilestones.every(key=>!save[key]||campaignStore.load()?.[key]===true)){
  open('Возврат не сохранён','<p>Ангар не подтвердил запись находок. Оставайся на месте и повтори сохранение.</p>',
   [['Повторить возврат',()=>returnToEden(fromDefeat)],[fromDefeat?'Повторить заход':'Остаться у маяка',stay]]);
  return false;
 }
 try{host.location.href='index.html?from=hangar0317';return true;}
 catch{open('Связь с «Эдемом» прервана','<p>Находки записаны. Попробуй открыть переход снова.</p>',[['Повторить возврат',()=>returnToEden(fromDefeat)]]);return false;}
}
function mission(id){
 if(!started||paused||map||modal)return;
 if(mode==='raid'&&(id==='bayNote'||id==='bayCache'))return calibrationRoom(id);
 if(mode==='zero'&&id!=='return')return zeroMission(id);
 if(mode==='six')return sixStation(id);
 if(mode==='cargo')return cargoStation(id);
 if(mode==='base'&&id==='lera')return leraReport();
 if(mode==='base'&&id==='sync')return syncMission();
 if(mode==='vault'&&(id==='vaultEnzyme'||id==='vaultRedox'))return vaultBench(id);
 if(mode==='vault'&&id==='vaultCore'){
  if(!save.vaultEnzyme||!save.vaultRedox)return open('Доступ к исходным данным','<p>Проверь оба прибора. Их результаты нужны системе для чтения журнала.</p>');
  return open(evidence.vaultCore[0],'<p>'+evidence.vaultCore[2]+'</p>',save.vaultCore?[]:[['Сохранить оригинал записи',()=>{take('vaultCore','vaultCore');close();}]]);
 }
 if(mode==='vault'&&id==='vaultExit')return open('Выход на улицу','<p>Вернёшься к северному входу, откуда спустился.</p>',[['Выйти в город',()=>loadArea('city',[32,-77.25])]]);
 if(mode==='city'&&(id==='cityWater'||id==='cityGarden'))return cityBench(id);
 if(cityPractice&&cityStoryStation(id))return open('Сюжетная станция','<p>В учебном режиме доступны два опыта. Остальные станции работают в сюжетной вылазке.</p>');
 if(mode==='city'&&oxygenArea(id))return oxygenMission(id);
 if(mode==='city'&&(id==='cityStamp'||id==='cityLog'))return westCityStation(id);
 if(mode==='city'&&id==='citySignal'){
  if(save.citySignal)return open('Городской ретранслятор','<p>Эфир восстановлен. Ключ северного архива уже получен.</p>');
  if(!save.cityWater||!save.cityGarden)return open('Городской ретранслятор','<p>Система ждёт протоколы воды и сада. Станции можно проходить в любом порядке; к ним ведут разные улицы.</p>');
  return open('Городской ретранслятор','<p>Оба протокола приняты. Можно включить городскую подсветку и открыть журнал северного архива.</p>',[['Включить эфир',()=>{take('citySignal');close();}]]);
 }
 if(mode==='city'&&id==='cityArchive'){
  if(!save.citySignal)return open('Северный архив','<p>Журнал зашифрован. Ключ выдаст городской ретранслятор.</p>');
  const descend=['Спуститься в подземный архив',()=>loadArea('vault')];
  if(save.cityArchive)return open('Северный архив','<p>'+evidence.cityArchive[2]+'</p>',cityPractice?[]:[descend]);
  return open('Северный архив','<p>'+evidence.cityArchive[2]+'</p>',[['Забрать журнал',()=>{take('cityArchive','cityArchive');close();}]]);
 }
 if(id==='training')return training();
 if(id==='books')return books();
 if(id==='microscope'){microscope??=microStart();return microscopy();}
 if(id==='osmosis'){osmosisState??=osmosisStart();return osmosisBench();}
 if(id==='mix'){flask=labFlasks();selectedReagent=null;return mixBench();}
 if(id==='brief')open('ЭВА / Стол связи',(prologueFinished?'<p><b>Передача у антенны принята.</b> ЭВА подтвердила координаты, которые ты сохранил после ответа экипажу. Вход уже готов.</p>':'')+'<p>Портал поймал ответ от «Эдема». Сигнал пришёл из ангара, где часы застряли на 03:17. Найди, кто его отправил.</p><p>Обратный маяк стоит у места входа. Пройти можно в любом порядке, но лабораторный шлюз закрыт до проверки показаний.</p>',[['Принять задание',()=>{save.briefed=true;checkpoint();close();update();subtitle('portal');}]]);
 if(id==='markPanel'&&mode==='mark')return open(evidence.markPanel[0],'<p>Под створкой щита — листок с инструкцией. На обратной стороне имя «Марат» и отметка: «Трое ушли к капсуле».</p><p>'+evidence.markPanel[2]+'</p>',save.markPanel?[]:[['Взять листок',()=>{take('markPanel','markPanel');close();}]]);
 if(id==='markScope'&&mode==='mark'){
  if(!save.markPanel)return open('Станция связи','<p>На станции нет инструкции. Найди щит с чёрным ромбом.</p>');
  if(save.markScope){capsulePulse=[];capsuleReports=capsulePatterns.map(p=>[p,capsulePatterns[0],p]);return capsuleConsole('Канал 2 подключён. Шлюз открыт.');}
  return capsuleConsole();
 }
 if(id==='markCrew'&&mode==='mark'){
  if(!save.markScope)return open('Капсульный отсек','<p>У отсека нет надёжной связи. Вернись к станции.</p>');
  if(save.markCrew)return open('Капсула отправлена','<p>'+evidence.markCrew[2]+'</p>');
  return open('Капсула / Три человека','<blockquote class="relay-quote"><small>Марат · «Эдем»</small><p>«Не открывай створку. Нас трое. Один сам не дойдёт. Если ваша дверь выдержит капсулу, мы можем уйти вместе».</p></blockquote><p>ЭВА сверила ответ бортового датчика с маяком. Для оставшихся есть два пути: по одному через шлюз или всем вместе в капсуле.</p>',[
   ['Попросить всех выйти к шлюзу',explainWrong('Марат повторяет: один человек сам не дойдёт. Не оставляй его в отсеке.')],
   ['Отправить капсулу целиком',()=>{take('markCrew','markCrew');open('Капсула прошла','<p>ЭВА: «Приём подтверждён. В медотсеке трое. Теперь выходи сам».</p><p>Используй обратный маяк и подтверди эвакуацию в архиве.</p>');}]
  ]);
 }
 if(id==='bootTrace')return open(evidence.bootTrace[0],'<p>'+evidence.bootTrace[2]+'</p>',save.bootTrace?[]:[['Забрать полевую ленту',()=>{take('bootTrace','bootTrace');close();}]]);
 if(id==='beaconTest'){
  if(!save.bootTrace)return open('Пульт испытаний','<p>Нет инструкции к испытанию. Осмотри след у левой опоры.</p>');
  if(save.beaconTest){beaconReads={A:true,B:true};return voidConsole('Маяк Б подключён. Заслонка открыта.');}
  return voidConsole();
 }
 if(id==='voidKey'){
  if(!save.beaconTest)return open('Дверь смещается','<p>Вернись к пульту и подключи стабильный маяк.</p>');
  if(save.voidKey)return open(evidence.voidKey[0],'<p>'+evidence.voidKey[2]+'</p>');
  return open('Дверь в пустоте','<blockquote class="relay-quote"><small>Лера · «Эдем»</small><p>«Слышишь? Не заходи. Дверь держится всего несколько секунд. Сначала проверим, пропускает ли она хоть что-то тяжелее голоса».</p></blockquote>',[['Принять медпакет',()=>{take('voidKey','voidKey');open(evidence.voidKey[0],'<p>'+evidence.voidKey[2]+'</p><p>Вернись с ним через обратный маяк.</p>');}]]);
 }
 if(id==='portal'){
  if(!save.briefed)return open('Портал отключён','<p>Подойди к столу связи: ЭВА выдаст координаты.</p>');
  const portalChoice=(title,body,options)=>open(title,body,[...options,...(save.leraDebrief&&save.sixRescue?[['Шестая камера / прямо к подъёму',()=>loadArea('six')]]:[]),...(save.syncDone?[['Сектор Ноль / Земля',()=>loadArea('zero')]]:[]),['Пустой город / Земля',()=>loadArea('city')],['Демонстрация опытов / без боя',cityDemo]]);
  if(save.voidDone)return portalChoice('Портал / Выбор измерения','<p>Из записки Леры и карты призмы ЭВА нашла узел 05. По чёрной метке ищи вторую группу.</p>',[['Чёрная метка / вылазка 05',()=>{capsulePulse=[];capsuleReports=[];loadArea('mark');}],['Дверь в пустоте / вылазка 04',()=>loadArea('void')],['Слепой канал / вылазка 03',()=>loadArea('relay')],['Тихий купол / вылазка 02',()=>loadArea('dome')],['Ангар 03:17 / вылазка 01',()=>loadArea('raid')]]);
  if(save.liveContact)return portalChoice('Портал / Выбор измерения','<p>По живому сигналу Леры ЭВА нашла путь к двери. Все старые маршруты открыты.</p>',[['Дверь в пустоте / вылазка 04',()=>loadArea('void')],['Слепой канал / вылазка 03',()=>loadArea('relay')],['Тихий купол / вылазка 02',()=>loadArea('dome')],['Ангар 03:17 / вылазка 01',()=>loadArea('raid')]]);
  if(save.domeComplete)return portalChoice('Портал / Выбор измерения','<p>Призма Леры открыла путь к передатчику за стеной ангара. Старые маршруты доступны.</p>',[['Слепой канал / вылазка 03',()=>loadArea('relay')],['Тихий купол / вылазка 02',()=>loadArea('dome')],['Ангар 03:17 / вылазка 01',()=>loadArea('raid')]]);
  if(save.complete)return portalChoice('Портал / Выбор измерения','<p>С помощью якоря ЭВА нашла «Тихий купол»: заросшую оранжерею, где слышна запись Леры. Ангар тоже открыт.</p>',[['Тихий купол / вылазка 02',()=>loadArea('dome')],['Ангар 03:17 / вылазка 01',()=>loadArea('raid')]]);
  portalChoice('Портал / Ангар 03:17','<p>Маяк держит путь домой. Снаряжение и заряд в порядке.</p>',[['Перейти на другую сторону',()=>loadArea('raid')]]);
 }
 if(id==='return'&&canonicalHangar&&mode==='raid'){
  const prerequisites=hangarMilestones;
  const missing=[
   !save.token&&'жетон инженера у западного шлюза',!save.record&&'запись в узле связи',
   !save.lab&&'проверка кислорода в лаборатории',!save.chem&&'проверка проводимости',!save.artifact&&'фазовый якорь'
  ].filter(Boolean);
  const actions=[['Вернуться на «Эдем»',()=>returnToEden()]];
  if(!missing.length)actions.unshift(['Открыть переход на «Маяк»',()=>{
   // Do not advance to the base if the collected clues were only held in memory.
   if(checkpoint()&&prerequisites.every(key=>campaignStore.load()?.[key]===true)){
    const handoff=campaignRoute.step('hangar-beacon');
    if(handoff.ok){host.location.href=handoff.href;return;}
   }
   open('Переход не сохранён','<p>Маяк не подтвердил контрольную точку. Проверь доступ к сохранениям и повтори попытку.</p>',actions);
  }]);
  return open('Возвратный портал · «Эдем»',missing.length?'<p>На «Эдем» вернуться можно. Для перехода на «Маяк» ещё нужны: '+missing.join(', ')+'.</p>':'<p>Запись и фазовый якорь подтвердили координаты. Основная станция «Маяк» отвечает.</p>',actions);
 }
 if(id==='return')open('Обратный маяк' ,cityPractice?'<p>Демонстрация закончится. Сюжетное сохранение останется прежним.</p>':'<p>Можешь вернуться раньше. Найденные материалы сохранятся.</p>',[['Вернуться на базу',()=>loadArea('base')]]);
 if(id==='supply'){
  if(mode==='base')return baseSupply();
  return open('Аварийный запас','<p>В этом отсеке есть аптечка и запас энергии.</p>',[['Восстановить здоровье и заряд',()=>{hp=100;energy=chargeCap();update();close();}]]);
 }
 if(id==='cassette')return open('Аварийная кассета','<p>'+evidence.cassette[2]+'</p>',save.cassette?[]:[['Забрать кассету',()=>{take('cassette','cassette');close();}]]);
 if(id==='transp'){
  if(!save.cassette)return open('Стенд испарения','<p>Нужна аварийная кассета: на ней сохранён протокол опыта.</p>');
  const data='<p>Три горшка взвешивали 2 часа. Температура, движение воздуха, освещение и исходный полив одинаковы; почву во всех трёх закрыли.</p><p class="measure">А · растение, менее влажный воздух: −12 г<br>Б · такое же растение, влажный воздух: −4 г<br>В · закрытый горшок без растения: −1 г</p>';
  const why='<p>Транспирация — потеря воды растением, в основном через устьица листьев. В более влажном воздухе испарение обычно слабее при прочих равных. Горшок без растения показывает фоновую потерю; результат относится к этому модельному опыту.</p>';
  if(save.transp)return open('Стенд испарения',data+why);
  subtitle('transp');
  return open('Стенд испарения',data+'<p>Какой вывод поддерживают показания?</p>',[
   ['Почва объясняет всю потерю воды',explainWrong('Почву закрыли везде. Сравни А с горшком без растения.')],
   ['Во влажном воздухе растение потеряло меньше воды',()=>{take('transp','transp');open('Зал памяти открыт',data+why);}],
   ['Во влажном воздухе транспирация прекратилась',explainWrong('Горшок Б всё равно стал легче на 4 г.')],
  ]);
 }
 if(id==='prism'){
  if(!save.transp)return open('Зал памяти закрыт','<p>Заверши проверку у стенда испарения.</p>');
  return open('Призма памяти','<p>'+evidence.prism[2]+'</p>',save.prism?[]:[['Забрать призму',()=>{take('prism','prism');close();}]]);
 }
 if(id==='strip')return open(evidence.strip[0],'<p>'+evidence.strip[2]+'</p>',save.strip?[]:[['Сохранить запись',()=>{take('strip','strip');close();}]]);
 if(id==='spectra'){
  if(!save.strip)return open('Анализатор pH','<p>Сначала найди запись Леры: она объясняет, как читать стенд.</p>');
  const data='<p>Три модельных образца измерили откалиброванным прибором при 25 °C. По протоколу контура нужен образец с нейтральной средой.</p><p class="measure">Образец А · pH 4<br>Образец Б · pH 7<br>Образец В · pH 10</p>';
  const why='<p>'+evidence.spectra[2]+'</p><p><b>Граница метода:</b> нейтральный pH не доказывает, что вода чистая или безопасна для питья.</p>';
  if(save.spectra)return open('Анализатор pH',data+why);
  return open('Анализатор pH',data+'<p>Какой образец выбрать для виртуального контура?</p>',[
   ['А · pH 4',explainWrong('Ниже 7 при 25 °C — кислая среда. Ищи нейтральную.')],
   ['Б · pH 7',()=>{take('spectra','spectra');open('Шлюз открыт',data+why);}],
   ['В · pH 10',explainWrong('Выше 7 при 25 °C — щелочная среда. Ищи нейтральную.')]
  ]);
 }
 if(id==='core'){
  if(!save.spectra)return open('Передатчик отключён','<p>Сначала проверь данные у анализатора pH.</p>');
  if(save.core)return open(evidence.core[0],'<p>'+evidence.core[2]+'</p>');
  return open('Передатчик Леры','<p>Настройка принята. Фазовый якорь «Маяка» слушает эту частоту. Можно попытаться передать ответ.</p>',[['Открыть канал',()=>{take('core','core');machineAudio=audioClip('ambience/relay-locked.mp3',.60);open(evidence.core[0],'<p>'+evidence.core[2]+'</p><p>Передай запись на базу через обратный маяк.</p>');}]]);
 }
 if(id==='array'){
  if(save.markCrew&&!save.markDone)return open('Архив / Эвакуация','<p>ЭВА сверила места в капсуле и отметки медотсека. Все трое на базе. Марат просит положить его карту рядом с жетоном Леры.</p>',[['Подтвердить эвакуацию',()=>{take('markDone','markDone');open(evidence.markDone[0],'<p>'+evidence.markDone[2]+'</p>');}]]);
  if(save.markDone)return open('Архив / Трое вернулись','<p>'+evidence.markDone[2]+'</p>',[['Перечитать сигнал Леры',liveRelay]]);

  if(save.voidKey&&!save.voidDone)return open('Архив / Медпакет','<p>Пломба цела. Фотодатчик подтвердил: на базе физический предмет, не копия изображения. На записке Леры — след второй группы.</p>',[['Зарегистрировать доставку',()=>{take('voidDone','voidDone');open('Мост держится','<p>'+evidence.voidDone[2]+'</p>');}]]);
  if(save.voidDone)return open('Архив / Чёрная метка','<p>'+evidence.voidDone[2]+'</p>',[['Перечитать сигнал Леры',liveRelay]]);
  if(save.core&&!save.relayComplete)return open('Архив / Ответ с «Эдема»','<p>'+evidence.core[2]+'</p><p>Пока сигнал держится, ЭВА может передать им ответ.</p>',[['Подтвердить: Земля на связи',()=>{take('relayComplete','relayComplete');open('Связь восстановлена','<p>'+evidence.relayComplete[2]+'</p>',[['Открыть второй сеанс',()=>liveRelay()]]);}]]);
  if(save.relayComplete)return liveRelay();
  if(save.prism)return open('Архив / Призма памяти','<p>ЭВА совмещает линии из призмы с чертежами ангара. Они совпадают в одном месте, которого нет на официальной схеме. Лера нашла что-то за стеной и оставила маршрут для тех, кто пойдёт следом.</p><p>Данные обеих вылазок сохранены.</p>',save.domeComplete?[]:[['Сохранить карту Леры',()=>{take('domeComplete','domeComplete');close();}]]);

  if(!save.artifact)return open('Архив экипажа','<p>Нужен фазовый якорь из ангара.</p>');
  if(!save.token||!save.record)return open('Архив экипажа','<p>Якорь есть, но не хватает записей. Вернись в ангар и собери все три находки.</p>');
  open('Архив экипажа','<p><b>Голоса подтверждены.</b> Под слоем помех ЭВА нашла семь ответов. Сигнал живой, но для них всё ещё 03:17.</p><p>Фазовый якорь останется на базе. Это конец первой вылазки. После записи координат откроется «Тихий купол».</p>',save.complete?[]:[['Записать координаты',()=>{save.complete=true;checkpoint();close();update();subtitle('complete');}]]);
 }
 if(id==='lab'){
  subtitle('lab');
  const expl='<p>Три <b>модельные</b> герметичные камеры. Старт во всех 20,9% O₂.</p><p class="measure">А: лист на свету → 21,3%<br>Б: такой же лист в темноте → 20,7%<br>В: свет, но без листа → 20,9%</p>';
  const approved='<p>Б проверяет, связан ли результат со светом, В — связан ли он с листом. Изменение в А согласуется с фотосинтезом. Это не доказательство существования второго мира, а контрольный опыт с растением.</p>';
  if(save.lab)return open('Лаборатория O₂',expl+approved);
  const wrong=explainWrong;
  open('Лаборатория O₂',expl+'<p>Как проверить, что рост O₂ связан именно с листом на свету?</p>',[
   ['Довериться только камере А',wrong('Из одного результата неясно, что вызвало рост показания. Нужен контроль.')],
   ['Сравнить А и с Б, и с В',()=>{save.lab=true;checkpoint();update();open('Шлюз разблокирован',expl+approved);if(canonicalHangar)visualCue?.show('hangarGate');}],
   ['Считать, что сам свет даёт кислород',wrong('В камере В свет был, но кислород не вырос. Что там отсутствовало?')]
  ]);
 }
 if(id==='chem'){subtitle('chem');return chemistry();}
 if(['token','record','artifact'].includes(id)){
  if(id==='artifact'&&!save.lab)return open('Якорь недоступен','<p>Сначала открой лабораторный шлюз.</p>');
  if(id==='artifact'&&!save.artifact&&!save.chem)return open('Контейнер заблокирован','<p>Для открытия нужна проверка проводимости у лабораторного стенда.</p>');
  open(evidence[id][0],'<p>'+evidence[id][2]+'</p>'+(save[id]?'<p>Уже в полевом журнале.</p>':''),save[id]?[]:[['Забрать находку',()=>{take(id,id);close();}]]);
 }
 if(id==='secret'){
  save.secret=true;checkpoint();
  open('Карантинный фонд / экспонат 00','<div class="relic"><img src="art/expedition-relic.jpg" alt="Серый кот в синей футболке среди цветущих деревьев"></div><p>К служебным материалам не относится. Из архива не удалять.</p>');
 }
}
function near(id){
 const p=world.layout.targets[id];return Math.hypot(cam.position.x-p[0],cam.position.z-p[1]);
}
function targetVisible(id){
 if(id==='lera'&&!save.sixRescue)return false;
 const [x,z]=world.layout.targets[id];target3.set(x,1.3,z);direction.copy(target3).sub(cam.position);const d=direction.length();
 if(d<.1)return true;return !blocks(cam.position,direction.multiplyScalar(1/d),d,id);
}
function noticePicture(){
 if(mode!=='raid'||save.secret||near('secret')>3.0||!targetVisible('secret'))return false;
 const [x,z]=world.layout.targets.secret;
 // The painted side faces +Z; approaching from behind does not count.
 if(cam.position.z<z+.12)return false;
 const dx=x-cam.position.x,dz=z-cam.position.z,len=Math.hypot(dx,dz);
 if(len>.08&&(-Math.sin(yaw)*dx-Math.cos(yaw)*dz)/len<.72)return false;
 save.secret=true;checkpoint();return true;
}
function interact(){
 if(hangarIntro)return;
 const keys=Object.keys(world.layout.targets).filter(id=>near(id)<(id==='portal'?3.4:2.8)&&targetVisible(id)).sort((a,b)=>near(a)-near(b));if(keys[0])mission(keys[0]);else noteHangarGate(-Math.sin(yaw),-Math.cos(yaw));
}
function tap(x,y){
 if(modal||map||paused)return;
 cam.updateMatrixWorld(true);
 if(mode==='base'||mode==='city'||mode==='zero'||mode==='vault'||mode==='six'||mode==='cargo'){
  // Ray-pick the actual prop instead of an unrelated point in its center.
  const rect=renderer.domElement.getBoundingClientRect?.()||{left:0,top:0,width:innerWidth,height:innerHeight};
  target3.set((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2,.5).unproject(cam);
  const from=cam.position,view=target3.sub(from).normalize();
  let pick=null,dist=Infinity;
  for(const entry of fixtureBounds){
   if(!entry.id||entry.id==='lera'&&!save.sixRescue||near(entry.id)>3.4)continue;
   ray.set(from,view);const pt=ray.intersectBox(entry.box,hitVec);
   if(pt){const length=pt.distanceTo(from);if(length<dist&&!blocks(from,view,length,entry.id)){pick=entry.id;dist=length;}}
  }
  if(pick){mission(pick);return;}
  if(mode==='base'||mode==='vault'||mode==='six'||mode==='cargo')return;
 }
 let best=null,score=64;
 for(const [id,[tx,tz]] of Object.entries(world.layout.targets)){
  if((mode==='city'||mode==='zero')&&id!=='return')continue;
  if(near(id)>3.4||!targetVisible(id))continue;
  const p=new T.Vector3(tx,id==='portal'||id==='return'?1.9:1.2,tz).project(cam);if(p.z<-1||p.z>1)continue;
  const d=Math.hypot(x-(p.x+1)*innerWidth/2,y-(1-p.y)*innerHeight/2);
  if(d<score){score=d;best=id;}
 }
 if(best)mission(best);else if(canonicalHangar&&Math.abs(x-innerWidth/2)<innerWidth*.22&&Math.abs(y-innerHeight/2)<innerHeight*.27)noteHangarGate(-Math.sin(yaw),-Math.cos(yaw));
}
function stepWith(object,x,z,r=.33){
 const closed=locked(),free=(a,b)=>object===cam.position||!travelPet?.reserved(a,b,.55);
 if(free(object.x+x,object.z)&&W.floorStep(world.layout,object.x,object.z,object.x+x,object.z,closed,r))object.x+=x;
 if(free(object.x,object.z+z)&&W.floorStep(world.layout,object.x,object.z,object.x,object.z+z,closed,r))object.z+=z;
 if(object!==cam.position&&world.layout.section)object.y=W.floorAt(world.layout,object.x,object.z);
}
let audioCtx,sixAudio=null;
function stopSixAudio(){
 const active=sixAudio;sixAudio=null;if(!active)return;
 try{active.bus.disconnect();}catch{}
 for(const o of active.osc)try{o.stop();}catch{}
}
function sixTaps(groups){
 stopSixAudio();if(!audio.checked||doc.hidden||paused)return;
 try{
  unlockSound();if(!audioCtx||typeof audioCtx.createOscillator!=='function')return;
  const bus=audioCtx.createGain();bus.connect(audioCtx.destination);sixAudio={bus,osc:[]};
  let at=audioCtx.currentTime+.075;
  for(const [count,hz] of groups){
   for(let i=0;i<count;i++){
    const o=audioCtx.createOscillator(),v=audioCtx.createGain(),start=at+i*.204;
    o.type='sine';o.frequency.setValueAtTime(hz,start);
    v.gain.setValueAtTime(.001,start);v.gain.exponentialRampToValueAtTime(.039,start+.012);v.gain.exponentialRampToValueAtTime(.001,start+.087);
    o.connect(v);v.connect(bus);o.start(start);o.stop(start+.097);sixAudio.osc.push(o);
   }
   at+=count*.204+.28;
  }
  const run=sixAudio;
  if(run.osc.length)run.osc.at(-1).onended=()=>{if(sixAudio===run)stopSixAudio();};
 }catch{stopSixAudio();}
}
function unlockSound(){
 if(!audio.checked)return;
 try{const A=host.AudioContext||host.webkitAudioContext;if(A){audioCtx??=new A();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});}}catch{}
}
const soundNames={scuttler:['Шорох','Резкий визг'],husk:['Хрип','Рёв'],sentinel:['Глухой рокот','Рык стража']};
function soundSample(e,tell,covered){
 const x=e.mesh.position.x-cam.position.x,z=e.mesh.position.z-cam.position.z;
 if(covered===undefined){
  origin.copy(e.mesh.position);origin.y=cam.position.y;
  direction.set(-x,0,-z).normalize();covered=blocks(origin,direction,Math.hypot(x,z));
 }
 return {...creatureMix(x,z,yaw,tell,covered),covered};
}
function syncSound(now){
 // At most three active emitters; update the room effect and panning 12 times/sec.
 if(now>=soundAt&&creatureClips.length){
  soundAt=now+82;
  for(const entry of creatureClips){
   const v=soundSample(entry.e,entry.tell);
   const adjust=(param,value)=>param?.setTargetAtTime(value,audioCtx.currentTime,.045);
   if(entry.gain)adjust(entry.gain.gain,v.volume);else entry.clip.volume=v.volume;
   if(entry.pan)adjust(entry.pan.pan,v.pan);
   if(entry.filter)adjust(entry.filter.frequency,v.cutoff);
  }
 }
 if(!cue)return;
 if(now>=cue.until||!cue.tell&&!captions.checked){clearCue();return;}
 if(now<cueAt)return;cueAt=now+105;
 const v=soundSample(cue.e,cue.tell);
 if(v.attenuation<.08){clearCue();return;}
 const el=$('soundCue'),text=(cue.tell?archetypes[cue.e.kind].label+' · ':soundNames[cue.e.kind][0]+' ')+v.side+(!cue.tell&&v.covered?' · приглушённо':'');
 if(el.textContent!==text)el.textContent=text;
 el.dataset.alert=cue.tell?'warning':'idle';el.hidden=false;
}
function creatureAudio(e,phase,d,occluded,now){
 if(doc.hidden||paused||cityPractice)return false;
 const tell=phase==='tell',v=soundSample(e,tell,occluded);
 if(v.attenuation<.08)return false;
 if((tell||captions.checked)&&(!cue||now>=cue.until||tell&&!cue.tell||tell===cue.tell&&d<cue.d-1.5)){
  cue={e,tell,d,until:now+(tell?1030:1430)};cueAt=0;
 }
 if(!audio.checked||typeof Audio!=='function')return false;
 if(creatureClips.length>=3&&!tell)return false;
 if(creatureClips.length>=3){
  const i=creatureClips.findIndex(c=>!c.tell);
  if(i<0)return false;releaseCreature(creatureClips.splice(i,1)[0]);
 }
 let entry;
 try{
  const clip=new Audio('monster-audio/'+e.kind+'-'+phase+'.mp3');
  entry={clip,tell,e};clip.volume=v.volume;
  clip.playbackRate=tell?1:.94+(e.size>.99?(e.voiceAt%5)*.021:0);
  if(audioCtx?.state==='running'&&audioCtx.createGain&&audioCtx.createMediaElementSource){
   entry.gain=audioCtx.createGain();entry.gain.gain.value=v.volume;
   if(audioCtx.createStereoPanner){entry.pan=audioCtx.createStereoPanner();entry.pan.pan.value=v.pan;}
   if(audioCtx.createBiquadFilter){entry.filter=audioCtx.createBiquadFilter();entry.filter.type='lowpass';entry.filter.frequency.value=v.cutoff;}
   entry.source=audioCtx.createMediaElementSource(clip);clip.volume=1;
   let node=entry.source;
   for(const next of [entry.filter,entry.pan,entry.gain,audioCtx.destination])if(next){node.connect(next);node=next;}
  }
  creatureClips.push(entry);
  const finish=()=>{const i=creatureClips.indexOf(entry);if(i<0)return;creatureClips.splice(i,1);releaseCreature(entry);};
  clip.addEventListener('ended',finish,{once:true});clip.addEventListener('error',finish,{once:true});clip.play().catch(finish);
  return true;
 }catch{if(entry)releaseCreature(entry);return false;}
}
function pulse(kind='fire'){
 if(!audio.checked)return;
 try{const A=host.AudioContext||host.webkitAudioContext;if(!A)return;
  audioCtx||=new A();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
  const o=audioCtx.createOscillator(),v=audioCtx.createGain(),n=audioCtx.currentTime, cue=kind==='warning', impact=kind==='impact';
  o.type=cue?'sine':'triangle';o.frequency.setValueAtTime(cue?270:impact?119:190,n);o.frequency.exponentialRampToValueAtTime(cue?410:impact?61:48,n+.19);
  v.gain.setValueAtTime(cue?.068:impact?.046:.072,n);v.gain.exponentialRampToValueAtTime(.001,n+.19);o.connect(v);v.connect(audioCtx.destination);o.start();o.stop(n+.20);
 }catch{}
}
function jumpNow(){const launched=started&&!hangarIntro&&!modal&&!map&&!paused&&hp>0&&jump?.launch();if(launched)travelPetJump=true;return launched;}
function shoot(now=performance.now()){
 if(hangarIntro||mode==='base'||mode==='zero'||mode==='six'||mode==='cargo'||cityPractice||modal||map||paused||now<shotAt)return;
 if(energy<=0)return;shotAt=now+270;energy--;recoil=1;pulse();
 cam.getWorldDirection(direction);origin.copy(cam.position);let best=null,min=25;
 for(const e of enemies){if(e.hp<=0)continue;tmpBox.setFromObject(e.mesh);ray.set(origin,direction);const p=ray.intersectBox(tmpBox,hitVec);
  if(p){const d=origin.distanceTo(p);if(d<min&&!blocks(origin,direction,d)){best=e;min=d;}}
 }
 if(impactLayer||plasmaLayer){
  let at=best?min:25,found=!!best;
  if(!best){
   ray.set(origin,direction);
   for(const box of boxBounds){const p=ray.intersectBox(box,hitVec);if(p){const d=origin.distanceTo(p);if(d<at){at=d;found=true;}}}
   if(plasmaLayer)for(const {box} of fixtureBounds){const p=ray.intersectBox(box,hitVec);if(p){const d=origin.distanceTo(p);if(d<at)at=d;}}
   if(doorBounds&&locked()){const p=ray.intersectBox(doorBounds,hitVec);if(p){const d=origin.distanceTo(p);if(d<at){at=d;found=true;}}}
   if(direction.y<-.01){const ground=-origin.y/direction.y;if(ground<at){at=ground;found=true;}}
  }
  plasmaLayer?.emit(equipment?.flash,origin,direction,at);
  if(found&&impactLayer){
   const t=Math.max(.04,at-.075);
   impactLayer.emit(origin.x+direction.x*t,origin.y+direction.y*t,origin.z+direction.z*t,direction.x,direction.y,direction.z,best?'creature':'wall',quality.value);
  }
 }
 if(best){
  hit=.20;const dead=creatureHit(best);
  if(best.phase!=='wind')best.marker.visible=false;
  if(dead){best.mesh.visible=false;best.shadow.visible=false;defeat=.46;energy=Math.min(chargeCap(),energy+3);}else pulse('impact');
 }
 if(travelPet){
  const targets=enemies.filter(e=>e.hp>0).map(e=>{
   const p=e.mesh.position;return {x:p.x,y:p.y+.80*e.size,z:p.z,apply(){if(e.hp>1){e.hp=Math.max(1,e.hp-.30);e.stagger=Math.max(e.stagger,.12);}}};
  });
  travelPet.support(direction,targets);
 }
 update();
}
function showThreat(value){
 if(value!==threatText){threatText=value;$('threat').textContent=value;}
 $('threat').hidden=!value;
}
function ai(dt,now){
 let nearest=null,near=Infinity;
 grace=Math.max(0,grace-dt);
 for(const e of enemies){
  if(e.hp<=0)continue;
  const dx=cam.position.x-e.mesh.position.x,dz=cam.position.z-e.mesh.position.z,d=Math.hypot(dx,dz),tune=archetypes[e.kind];
  e.stagger=Math.max(0,e.stagger-dt);
  let visible=false;
  if(d<=tune.ready+.35){
   direction.set(dx,0,dz).normalize();origin.copy(e.mesh.position);origin.y+=1.35;visible=!blocks(origin,direction,d);
  }
  const dy=Math.abs(cam.position.y-1.68-e.mesh.position.y);
  const action=creatureStep(e,dt,Math.hypot(d,dy),visible&&dy<1.46);
  if(d<tune.notice)e.mesh.lookAt(cam.position.x,e.mesh.position.y,cam.position.z);
  if(action==='move'&&d>tune.reach*.68&&!e.stagger){
   const speed=tune.speed*dt,ux=dx/d,uz=dz/d;
   const px=e.mesh.position.x,pz=e.mesh.position.z;
   if(urbanPursuit){
    const p=urbanPursuit.next(px,pz,cam.position.x,cam.position.z);
    if(p){const length=Math.hypot(p[0]-px,p[1]-pz);
     if(length>.025){
      e.mesh.lookAt(p[0],0,p[1]);const travel=Math.min(length,speed);
      stepWith(e.mesh.position,(p[0]-px)/length*travel,(p[1]-pz)/length*travel,.36);
     }
    }
   }else stepWith(e.mesh.position,ux*speed,uz*speed,.36);
   if(!urbanPursuit&&Math.hypot(e.mesh.position.x-px,e.mesh.position.z-pz)<speed*.22){
    if(!e.side)e.side=dx*dz>=0?1:-1;
    stepWith(e.mesh.position,-uz*speed*.92*e.side,ux*speed*.92*e.side,.36);
    if(Math.hypot(e.mesh.position.x-px,e.mesh.position.z-pz)<speed*.15)e.side*=-1;
   }
  }
  e.shadow.position.set(e.mesh.position.x,e.mesh.position.y+.023,e.mesh.position.z);
  const winding=e.phase==='wind';
  if(action==='tell'&&now-lastTone>240){
   lastTone=now;e.voiceAt=now+3200;
   if(!creatureAudio(e,'tell',d,false,now))pulse('warning');
  }else if((audio.checked||captions.checked)&&d<19&&now>=e.voiceAt&&!winding){
   e.voiceAt=now+4700+(e.voiceAt%11)*160;
   direction.set(dx,0,dz).normalize();origin.copy(e.mesh.position);origin.y=1.35;
   creatureAudio(e,'idle',d,blocks(origin,direction,d),now);
  }
  e.marker.visible=winding;
  if(winding){
   const progress=1-e.time/tune.wind;
   e.marker.position.set(e.mesh.position.x,e.mesh.position.y+.034,e.mesh.position.z);
   e.marker.scale.setScalar(tune.reach*(reduced?1:.75+.25*progress));
   e.marker.material.opacity=reduced?.7:.44+.48*progress;
   if(visible&&d<near){nearest=e;near=d;}
  }
  e.mesh.scale.y=e.size*(winding?1-(e.kind==='scuttler'?.23:.12)*(1-e.time/tune.wind):1)+(!reduced&&e.stagger?-.11*e.stagger/.21:0);
  if(!reduced&&d<15)for(let i=0;i<e.limbs.length;i++)e.limbs[i].rotation.x=action==='move'?Math.sin(now*.008*tune.speed+i*1.56)*.39:winding?-.46*(1-e.time/tune.wind):0;
  if(action==='impact'&&!grace&&dy<1.46){
   hp=Math.max(0,hp-(StoryMode?.hurt(tune.dmg)??tune.dmg));damage=.68;grace=.35;update();
   if(hp<=0){showThreat('');open('Сигнал потерян','<p>Находки сохранились. Можно вернуться на базу и повторить заход.</p>',canonicalHangar?[['Повторить заход',()=>loadArea('raid')],['Вернуться на «Эдем»',()=>returnToEden(true)]]:[['Эвакуация на базу',()=>loadArea('base')]]);return;}
  }
 }
 showThreat(nearest?archetypes[nearest.kind].label:'');syncSound(now);
}
function drawMap(el,zoom){
 const g=world.layout, [x1,x2,z1,z2]=g.bounds, key=objectiveKey(), shut=locked();
 const width=el.width,height=el.height;
 const deck=g.section,feet=deck?W.floorAt(g,cam.position.x,cam.position.z):0;
 const level=feet<.035?'0 · ПАЛУБА':feet>=((deck?.h||1)-.02)?'1 · НАСТИЛ':'↑↓ · ПАНДУС';
 if(deck){
  if(feet>=deck.h-.02)hangarMapSurvey.add('mezzanine');
  const area=W.areaZone(g,cam.position.x,cam.position.z);
  if(area==='oxygen')hangarMapSurvey.add('oxygen');
 }
 const surveyed=(hangarMapSurvey.has('mezzanine')?1:0)+(hangarMapSurvey.has('oxygen')?2:0);

 if(!zoom){
  // The minimap has no animation or enemy blips. Leave it untouched until
  // the view, route, or a marker actually changes.
  const markers=(save.cityStamp?1:0)|(save.cityGarden?2:0)|(cityPractice?4:0)|(shut?8:0)|(save.sixWindowDone?16:0)|(save.sixRescue?32:0)+(surveyed<<6);
  const x=cam.position.x,z=cam.position.z,m=miniView;
  if(m&&m.g===g&&m.width===width&&m.height===height&&m.x===x&&m.z===z&&m.yaw===yaw&&m.key===key&&m.route===route&&m.markers===markers)return;
  miniView={g,width,height,x,z,yaw,key,route,markers};
 }
 const c=el.getContext('2d');
 const xs=zoom?x1:cam.position.x-18,zs=zoom?z1:cam.position.z-15,xx=zoom?x2:cam.position.x+18,zz=zoom?z2:cam.position.z+15;
 const fac=Math.min((el.width-12)/(xx-xs),(el.height-12)/(zz-zs)),x=n=>el.width*.5+(n-(xs+xx)/2)*fac,y=n=>el.height*.5+(n-(zs+zz)/2)*fac;
 c.fillStyle='#0a161c';c.fillRect(0,0,el.width,el.height);c.fillStyle='#142e38';c.fillRect(x(x1),y(z1),(x2-x1)*fac,(z2-z1)*fac);
 // Cull only geometry completely outside the actual bitmap. The fitted
 // 36×30 span has padding; culling at that span would lose visible edges.
 function rect(px,py,w,h){
  if(zoom||(px+w>0&&py+h>0&&px<width&&py<height))c.fillRect(px,py,w,h);
 }
 c.fillStyle='#7b9ba0';for(const w of g.walls)rect(x(w.x-w.w/2),y(w.z-w.d/2),Math.max(1,w.w*fac),Math.max(1,w.d*fac));
 c.fillStyle='#547c86';for(const f of g.fixtures||[])rect(x(f.x-f.w/2),y(f.z-f.d/2),Math.max(1,f.w*fac),Math.max(1,f.d*fac));
 if(deck){
  const w=(deck.x1-deck.x0)*fac,px=x(deck.x0);
  c.fillStyle=feet>=deck.h-.02?'#396d82':surveyed&1?'#335361':'#23404a';
  rect(px,y(deck.northDeck),w,(deck.southDeck-deck.northDeck)*fac);
  c.fillStyle=feet>.035&&feet<deck.h-.02?'#7b8473':'#64745f';
  for(const [a,b] of [[deck.north,deck.northDeck],[deck.southDeck,deck.south]])rect(px,y(a),w,(b-a)*fac);
  const q=g.oxygenLab;if(surveyed&2){c.fillStyle='#2e5564';rect(x(q.x0+.2),y(q.z0+.2),(q.x1-q.x0-.4)*fac,(q.z1-q.z0-.4)*fac);}
 }
 if(g.gate&&shut){c.fillStyle='#dda065';rect(x(g.gate.x-g.gate.w/2),y(g.gate.z),g.gate.w*fac,2);}
 const narrow=zoom&&el.clientWidth>0&&el.clientWidth<350;
 if(route.length){
  c.strokeStyle='#ffcd82';c.lineJoin='round';c.lineCap='round';c.lineWidth=zoom?3:2;
  c.setLineDash(zoom?[7,5]:[4,3]);c.beginPath();c.moveTo(x(cam.position.x),y(cam.position.z));
  for(const [px,pz] of route)c.lineTo(x(px),y(pz));c.stroke();c.setLineDash([]);
 }
 for(const [id,[tx,tz,label]] of Object.entries(g.targets)){if(id==='secret'||(id==='bayNote'||id==='bayCache')&&!save.bayNote||id==='lera'&&!save.sixRescue||id==='sixTransfer'&&!save.sixWindowDone||id==='cityStamp'&&!save.cityStamp||id==='cityLog'&&!save.cityStamp||oxygenArea(id)&&!save.cityGarden||cityPractice&&cityStoryStation(id)||shut&&(id==='chem'||id==='artifact'||id==='prism'||id==='core'||id==='voidKey'||id==='markCrew'))continue;
  const px=x(tx),py=y(tz),radius=id===key?4:2.6;
  if(!zoom&&(px+radius<=0||py+radius<=0||px-radius>=width||py-radius>=height))continue;
  c.fillStyle=id===key?'#ffd790':oxygenArea(id)?'#9ab993':'#527e7e';c.beginPath();c.arc(px,py,radius,0,Math.PI*2);c.fill();
  if(zoom&&(!narrow||id===key||id==='cityOxygen')){
   const font=(id===key?14:12)*el.width/(el.clientWidth||el.width);
   c.font='600 '+font.toFixed(1)+'px system-ui';
   const length=c.measureText(label)?.width||label.length*font*.61;
   const lx=Math.max(9,Math.min(el.width-length-9,px+8)),ly=Math.max(font+5,py-8);
   c.fillStyle='#06161ce8';c.fillRect(lx-4,ly-font,length+8,font+4);
   c.fillStyle=id===key?'#ffdab0':'#b8d5d6';c.fillText(label,lx,ly);
  }}
 c.save();c.translate(x(cam.position.x),y(cam.position.z));c.rotate(-yaw);c.fillStyle='#76f5dc';c.beginPath();c.moveTo(0,-6);c.lineTo(4,4);c.lineTo(-4,4);c.closePath();c.fill();c.restore();
 if(deck){
  const label=zoom?'ЭТАЖ '+level+(feet>.035?' · '+feet.toFixed(2).replace('.',',')+' м':''):level;
  c.font=zoom?'700 15px system-ui':'700 9px system-ui';c.fillStyle='#08181ef2';c.fillRect(3,3,zoom?260:99,zoom?25:16);
  c.fillStyle='#b8f5e8';c.fillText(label,8,zoom?20:14);
  if(zoom){
   c.fillStyle='#08181ef2';c.fillRect(3,height-43,250,39);
   c.font='600 12px system-ui';c.fillStyle='#d2e8e4';
   c.fillText('НАСТИЛ: '+(surveyed&1?'ОСМОТРЕН':'ЕЩЁ НЕ ОСМОТРЕН'),8,height-26);
   c.fillText('ЛАБОРАТОРИЯ: '+(surveyed&2?'ПОСЕЩЕНА':'ЕЩЁ НЕ ПОСЕЩЕНА'),8,height-10);
  }
  const descr=(zoom?'Карта ангара: этаж ':'Мини-карта ангара: этаж ')+level.toLowerCase();
  if(el.dataset.floorLabel!==descr){el.dataset.floorLabel=descr;el.setAttribute('aria-label',descr);}
 }else if(el.dataset.floorLabel){
  delete el.dataset.floorLabel;el.setAttribute('aria-label',zoom?'Карта вылазки':'Мини-карта');
 }

}
function showMap(v){if(hangarIntro||modal||paused)return;map=v;backdropFresh=false;if(v)hangarHelp?.hide();reset();$('mapPanel').hidden=!v;$('prompt').hidden=true;if(v){auto?.pause();stopCreatureAudio();doc.exitPointerLock?.();updateGuide(objectiveKey());$('mapLegend').hidden=!guide.checked;drawMap($('fullMap'),true)}else pointer();}
function finishHangarArrival(){
 if(!hangarIntro)return;
 hangarIntro=null;yaw=pitch=0;cam.rotation.set(0,0,0,'YXZ');
 $('hangarArrival').hidden=true;reset();
 const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected);
 oldPad={hop:!!pad?.buttons?.[1]?.pressed,act:!!pad?.buttons?.[0]?.pressed,mp:!!pad?.buttons?.[8]?.pressed};
 if(pad?.buttons?.[7]?.pressed)shotAt=performance.now()+450;
 pointer();
}
$('skipHangarArrival').onclick=finishHangarArrival;
function tickHangarArrival(dt){
 const intro=hangarIntro;if(!intro)return false;
 const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected),skip=!!pad?.buttons?.[1]?.pressed;
 intro.time+=dt;
 if((skip&&!intro.held)||intro.time>=intro.duration)finishHangarArrival();
 else{
  intro.held=skip;
  if(!reduced){const eased=Math.sin(Math.PI*intro.time/intro.duration);cam.rotation.y=eased*.23;cam.rotation.x=-eased*.055;}
 }
 return true;
}
function frame(now){
 requestAnimationFrame(frame);if(!started||paused||doc.hidden){frameAt=0;return;}
 const dt=Math.min(.085,Math.max(0,frameAt?(now-frameAt)/1000:0));frameAt=now;missionRecap?.tick(now);visualCue?.tick();
 const arriving=tickHangarArrival(dt);
 const freezeBackdrop=quality.value==='low'&&(modal||map);
 // A reading panel also locks the camera and simulation on expeditions.
 // Keep one frame under it; redraw after progress or display changes.
 if(freezeBackdrop&&backdropFresh)return;
 if(modal||map){$('threat').hidden=true;hangarHelp?.hide();travelPet?.interrupt();}
 if(!modal&&!map&&!arriving){
  auto?.monitor(now);
  let forward=(keys.KeyW?1:0)-(keys.KeyS?1:0)-sy,side=(keys.KeyD?1:0)-(keys.KeyA?1:0)+sx;
  if(keys.ArrowLeft)turn(-dt*1.8,0);if(keys.ArrowRight)turn(dt*1.8,0);if(keys.ArrowUp)turn(0,-dt*1.5);if(keys.ArrowDown)turn(0,dt*1.5);
  const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected);
  padAim=false;
  if(pad){
   const [x,y,rx,ry]=pad.axes||[];
   const [walkX,walkY]=window.EdenMotion.radialStick(x,y),[lookX,lookY]=window.EdenMotion.radialStick(rx,ry);
   const get=i=>!!pad.buttons?.[i]?.pressed;
   padAim=get(6);side+=walkX;forward-=walkY;turn(lookX*dt*2,lookY*dt*1.4);
   const act=get(0),mp=get(8),hop=get(1),heal=get(3),hint=get(12);if(hop&&!oldPad.hop)jumpNow();if(get(7))shoot(now);if(act&&!oldPad.act)interact();if(mp&&!oldPad.mp)showMap(true);if(heal&&!oldPad.heal)fieldKit();if(hint&&!oldPad.hint)hangarHelp?.request();oldPad={act,mp,hop,heal,hint};
  }else if(oldPad.act||oldPad.mp||oldPad.hop||oldPad.heal||oldPad.hint)oldPad={};
  planar.set(side,0,-forward);if(planar.lengthSq()>1)planar.normalize();
  const runningNow=!aim&&!padAim&&(running||keys.ShiftLeft||keys.ShiftRight)&&forward>.1;
  planar.multiplyScalar(dt*(runningNow?7.1:aim||padAim?3.2:4.7)).applyAxisAngle(UP,yaw);
  const a=cam.position.x,b=cam.position.z;stepWith(cam.position,planar.x,planar.z);
  hangarPush=!!hangarHelp&&locked()&&planar.lengthSq()>.0004
   &&Math.hypot(cam.position.x-a,cam.position.z-b)<.026
   &&Eva.towardsGate(world.layout.gate,cam.position.x,cam.position.z,planar.x,planar.z);
  const landed=jump?.tick(dt);cam.position.y=1.68+W.floorAt(world.layout,cam.position.x,cam.position.z)+(jump?.offset||0);
  const surface=footSurface(mode,cam.position.x,cam.position.z);
  if(landed){step=0;footAudio=audioClip('steps/'+surface+'-1.mp3',.52,.98);}
  else if(!jump?.active){
   step+=Math.hypot(cam.position.x-a,cam.position.z-b);
   if(step>=(runningNow?2.16:1.94)){step=0;footAudio=audioClip('steps/'+surface+'-'+(1+Math.floor(Math.random()*3))+'.mp3',runningNow?.62:.44,runningNow?1.09:1);}
  }
  if(fireId!==null)shoot(now);if(mode!=='base')ai(dt,now);
  travelPet?.tick(dt,{still:reduced,eva:!$('radio').hidden||!!radioAudio,quiet:$('threat').hidden,playerJump:travelPetJump});travelPetJump=false;
 }
 if(now>=hudAt&&!modal&&!map){hudAt=now+110;noticePicture();update();drawMap($('mini'),false);
  const id=Object.keys(world.layout.targets).filter(k=>near(k)<2.8&&targetVisible(k)).sort((a,b)=>near(a)-near(b))[0];
  const p=$('prompt'),use=$('use');p.hidden=use.hidden=!id;
  if(id){
   const label=world.layout.targets[id][2];
   if(use.textContent!==label)use.textContent=label;
   p.textContent='E · '+label;p.dataset.target=id;
  }
 }
 if(hangarHelp){helpTime+=dt;if(helpTime>=.13){hangarHelp.tick(helpTime,hangarPush);helpTime=0;}}
 const intended=aim||padAim?1:0;
 optic=T.MathUtils.lerp(optic,intended,Math.min(1,dt*12));
 if(Math.abs(cam.fov-(73-optic*20))>.1){cam.fov=73-optic*20;cam.updateProjectionMatrix();}
 $('hud').classList.toggle('aimed',optic>.5);$('cross').classList.toggle('hit',hit>0);$('cross').classList.toggle('defeat',defeat>0);
 hit=Math.max(0,hit-dt);defeat=Math.max(0,defeat-dt);recoil=Math.max(0,recoil-dt*7);damage=Math.max(0,damage-dt*2.7);transition=Math.max(0,transition-dt*2.45);
 $('damage').style.opacity=damage.toFixed(2);$('transition').style.opacity=transition.toFixed(2);
 if(equipment){
  const r=equipment.rig,hold=host.EdenEquipment.hold(cam.aspect,optic);
  r.position.set(hold.x,hold.y,hold.z+(reduced?0:recoil*.08));r.scale.setScalar(hold.scale);
  r.rotation.x=reduced?0:-.069*recoil;r.userData.fx?.(recoil);
 }
 window.EdenScreenMotion?.tick(now,reduced,quality.value);plasmaLayer?.tick(dt);impactLayer?.tick(dt);
 if(freezeBackdrop||!(modal||map)||now-lastSceneFrame>=62){
  lastSceneFrame=now;world.tick(now,cam,locked(),save,mode==='city'?cityReadings.cityGarden:null);
  const baseExposure=renderer.toneMappingExposure;
  const level=arrivalExposure?.take(dt,reduced)??1;
  if(level!==1)renderer.toneMappingExposure=baseExposure*level;
  try{renderer.render(world.scene,cam);}finally{if(level!==1)renderer.toneMappingExposure=baseExposure;}
  backdropFresh=freezeBackdrop;
 }
}
function pause(menu){if(hangarIntro)return;paused=menu;if(menu){travelPet?.interrupt();travelPetJump=false;}auto?.pause();if(menu){missionRecap?.clear();visualCue?.hide();hangarHelp?.hide();stopSixAudio();stopCreatureAudio();machineAudio?.pause();footAudio?.pause();stopRadio();}reset();$('boot').hidden=!menu;$('play').textContent=menu?'Продолжить вылазку':'Войти на базу';$('hud').hidden=menu;if(menu)doc.exitPointerLock?.();else pointer();syncAmbient();}
$('play').onclick=()=>{
 if(hangarRequested&&!canonicalHangar)return;
 unlockSound();
 if(started){pause(false);return;}
 try{
  renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
  renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.11;
  renderer.setSize(innerWidth,innerHeight);$('stage').append(renderer.domElement);
  auto=host.EdenPerformance?.make(scale,{touch:doc.documentElement.dataset.scheme==='touch'||matchMedia('(pointer: coarse)').matches});detail();
  renderer.domElement.addEventListener('pointerdown',e=>{if(doc.documentElement.dataset.scheme==='pc'&&doc.pointerLockElement!==renderer.domElement){pointer();return;} if(e.button===0)shoot();else if(e.button===2){aim=true;e.preventDefault();}});
  loadArea(canonicalHangar?'raid':'base');started=true;syncAmbient();$('hud').hidden=false;$('boot').hidden=true;
  if(canonicalHangar&&!returningHangar&&!hangarIntroShown){
   const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected);
   hangarIntro={time:0,duration:reduced?.40:1.55,held:!!pad?.buttons?.[1]?.pressed};hangarIntroShown=true;
   $('hangarArrival').hidden=false;$('skipHangarArrival').focus?.();subtitle('hangarArrival');
  }
  pointer();if(returningHangar)missionRecap?.queue(performance.now());requestAnimationFrame(frame);
 }catch(e){console.error(e);$('error').textContent='Не удалось открыть 3D. Попробуй Safari или Chrome.';}
};
$('pause').onclick=()=>pause(true);$('prompt').onclick=()=>{const id=$('prompt').dataset.target;if(!id||near(id)>(id==='portal'?3.4:2.8)||!targetVisible(id))return;mission(id);};$('use').onclick=interact;$('mapToggle').onclick=()=>showMap(!map);$('mapClose').onclick=()=>showMap(false);$('journal').onclick=showJournal;
$('run').onclick=()=>{running=!running;$('run').setAttribute('aria-pressed',String(running));};
$('fieldKit').onclick=fieldKit;
$('aim').onclick=()=>{aim=!aim;$('aim').setAttribute('aria-pressed',String(aim));};
doc.addEventListener('keydown',e=>{if(!started||paused)return;if(hangarIntro){if(!e.repeat&&['Escape','Enter','Space'].includes(e.code)){e.preventDefault();finishHangarArrival();}return;}if(e.repeat&&['KeyE','KeyM','KeyJ','Escape'].includes(e.code))return;
 if(e.code==='Escape'){if(modal)close();else if(map)showMap(false);else pause(true);return;}if(modal)return;
 keys[e.code]=true;if(e.code==='KeyE')interact();if(e.code==='KeyM')showMap(!map);if(e.code==='KeyJ')showJournal();if(e.code==='KeyI'&&!e.repeat&&!map)hangarHelp?.request();if(e.code==='KeyH'&&!e.repeat)fieldKit();if(e.code==='Space'&&!map){e.preventDefault();if(!e.repeat)jumpNow();}});
doc.addEventListener('keyup',e=>keys[e.code]=false);doc.addEventListener('pointerup',e=>{if(e.button===2&&doc.documentElement.dataset.scheme==='pc')aim=false;});
doc.addEventListener('mousemove',e=>{if(doc.pointerLockElement===renderer?.domElement)turn(e.movementX*.0022,e.movementY*.002);});doc.addEventListener('contextmenu',e=>{if(started&&!paused)e.preventDefault();});
const stick=$('stick'),look=$('look'),fire=$('fire');
host.EdenMotion?.guardLook(look,()=>started&&!paused&&!map&&!modal&&doc.documentElement.dataset.scheme==='touch',()=>innerWidth);
$('jumpBtn').addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen'){e.preventDefault();jumpNow();}});
$('jumpBtn').onclick=jumpNow;

function capture(el,id){try{el.setPointerCapture?.(id);}catch{}}
function moveStick(e){
 const dx=e.clientX-stickX,dy=e.clientY-stickY,d=Math.hypot(dx,dy),radius=Math.max(16,stick.getBoundingClientRect().width*.35);
 const m=d>4?Math.min(1,(d-4)/(radius-4))/d:0;
 sx=dx*m;sy=dy*m;$('knob').style.transform='translate('+sx*radius+'px,'+sy*radius+'px)';
}
function moveLook(e){
 const x=e.clientX-lastX,y=e.clientY-lastY;
 lastX=e.clientX;lastY=e.clientY;
 if(dragged){if(x||y)turn(x*.006,y*.0045);return;}
 touchDX+=x;touchDY+=y;
 const span=Math.hypot(touchDX,touchDY),slop=6;
 if(span<=slop)return;
 // Keep the part of the very first swipe beyond the tap threshold. One fast
 // move, even followed immediately by pointerup, must still turn the camera.
 const excess=1-slop/span;
 dragged=true;turn(touchDX*excess*.006,touchDY*excess*.0045);
}
stick.addEventListener('pointerdown',e=>{if(hangarIntro||joystick!==null)return;joystick=e.pointerId;stickX=e.clientX;stickY=e.clientY;capture(stick,joystick);moveStick(e);});
stick.addEventListener('pointermove',e=>{if(e.pointerId===joystick)moveStick(e);});
look.addEventListener('pointerdown',e=>{if(hangarIntro||lookId!==null)return;lookId=e.pointerId;capture(look,lookId);lastX=e.clientX;lastY=e.clientY;touchDX=touchDY=0;dragged=false;});
look.addEventListener('pointermove',e=>{if(e.pointerId===lookId)moveLook(e);});
fire.addEventListener('pointerdown',e=>{if(hangarIntro||fireId!==null)return;fireId=e.pointerId;fireX=e.clientX;fireY=e.clientY;fireTravel=0;capture(fire,fireId);shoot();});
function moveWithImpulse(e){
 const dx=e.clientX-fireX,dy=e.clientY-fireY;
 if(!Number.isFinite(dx+dy))return;
 fireX=e.clientX;fireY=e.clientY;
 if(lookId!==null){fireTravel=0;return;}
 const length=Math.hypot(dx,dy),left=Math.max(0,5-fireTravel);
 fireTravel+=length;
 if(length>left){const k=1-left/length;turn(dx*k*.006,dy*k*.0045);}
}
fire.addEventListener('pointermove',e=>{if(fireId===e.pointerId)moveWithImpulse(e);});
for(const event of ['pointerup','pointercancel','lostpointercapture']){
 stick.addEventListener(event,e=>{if(joystick===e.pointerId){joystick=null;sx=sy=0;$('knob').style.transform='none';}});
 look.addEventListener(event,e=>{if(lookId===e.pointerId){lookId=null;if(event==='pointerup'){
  moveLook(e);if(!dragged)tap(e.clientX,e.clientY);
 }}});
 fire.addEventListener(event,e=>{if(fireId===e.pointerId){if(event==='pointerup')moveWithImpulse(e);fireId=null;fireTravel=0;}});
}
let landscape=innerWidth>innerHeight;
host.addEventListener('resize',()=>{const wide=innerWidth>innerHeight;if(wide!==landscape){landscape=wide;reset();}if(!cam)return;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);detail();});
host.addEventListener('pagehide',()=>travelPet?.interrupt());
host.addEventListener('blur',reset);doc.addEventListener('visibilitychange',()=>{if(doc.hidden){travelPet?.interrupt();backdropFresh=false;stopSixAudio();stopCreatureAudio();machineAudio?.pause();footAudio?.pause();stopRadio();reset();}auto?.pause();syncAmbient();});
return {mission,getState:()=>save,zone:()=>mode,loadArea};
}
host.EdenExpedition={cityExperiment,creatureMix,microStart,microStep,microSharp,osmosisStart,osmosisStep,freshFilter,filterStep,mixTrial,footSurface,initial,next,hangarNext,supplyBalance,impactFX,enemyShadow,lines,install,creatureStep,creatureHit,archetypes,background};
if(host.document&&host.THREE&&W)install(host.document,host.THREE);
})(typeof window==='undefined'?globalThis:window);
