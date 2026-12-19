(function(host){
'use strict';
const baseTarget={brief:[-5,6,'Стол связи'],portal:[0,-14,'Портал'],array:[8,-7,'Архив улик'],sync:[12,-8.4,'Пульт сверки времени'],supply:[9,10,'Снабжение'],training:[-8,11,'Учебный терминал'],books:[-10,5,'Учебники: биология и химия'],mix:[-1,8,'Химический стол'],osmosis:[-6,0,'Биолаборатория: осмос'],microscope:[-11.8,.15,'Биолаборатория: микроскоп'],lera:[6.5,2.4,'Лера / пост экипажа']};
// Footprints for the stand-alone props; height also bounds direct touch picking.
const baseFurniture={
 brief:[1.68,1.17,1.82],portal:[4.53,.78,4.59],array:[1.68,1.17,1.82],sync:[1.84,1.14,2.1],
 supply:[1.55,1.00,1.72],training:[1.68,1.17,1.82],books:[2.45,1.07,1.42],
 mix:[2.76,1.07,1.94],osmosis:[2.24,1.09,1.66],microscope:[2.18,1.04,2.38],lera:[2.22,1.38,1.98]
};
function furniture(){
 return [...Object.entries(baseFurniture).map(([id,[w,d,h]])=>{
  const [x,z]=baseTarget[id];return {id,x,z,w,d,h};
 }),...[-1,1].map(side=>({x:side*3.88,z:-15.54,w:1.04,d:1.71,h:4.19})),
 ...[-1,1].map(side=>({x:side*7.78,z:-17.284,w:5.28,d:.79,h:4.28}))];
}
const raidTarget={bayNote:[-35.9,-4.55,'Лист смены'],bayCache:[-35.2,-10.60,'Шкаф калибровки'],token:[-18,-9,'Западный шлюз'],record:[18,-31,'Узел связи'],lab:[-7,-56,'Блок анализа'],chem:[8,-71,'Стенд проводимости'],artifact:[0,-78,'Артефакт'],return:[0,5,'Возвратный портал'],supply:[9,0,'Аварийный запас'],secret:[35,-79,'Тайник']};
const domeTarget={cassette:[12,-17,'Аварийная кассета'],transp:[-12,-31,'Стенд испарения'],prism:[-5,-53,'Призма памяти'],return:[0,6,'Обратный маяк'],supply:[8,2,'Аварийный запас']};
const voidTarget={bootTrace:[-10,-8,'След ботинка'],beaconTest:[11,-24,'Пульт испытаний'],voidKey:[0,-51,'Дверь в пустоте'],return:[0,6,'Обратный маяк'],supply:[8,2,'Аварийный запас']};
const markTarget={markPanel:[-12,-9,'Щитовая / чёрная метка'],markScope:[11,-22,'Станция связи'],markCrew:[0,-52,'Капсула второй группы'],return:[0,6,'Обратный маяк'],supply:[8,2,'Аварийный запас']};
const relayTarget={strip:[-10,-9,'Запись из шлюза'],spectra:[10,-21,'Анализатор pH'],core:[0,-43,'Передатчик Леры'],return:[0,6,'Обратный маяк'],supply:[8,2,'Аварийный запас']};
// Two rows of city blocks from the open-world handoff, rotated so the
// expedition's usual forward bearing leads from the landing toward the plaza.
const cityBlocks=[
 [-50,-55,24,22],[-50,55,24,22],[-15,-55,20,22],[-15,55,20,22],
 [20,-55,20,22],[20,55,20,22],[50,-55,20,22],[50,55,20,22],
 [-52,-14,18,12],[-52,14,18,12],[52,-14,18,12],[52,14,18,12]
];
const cityTarget={cityWater:[-19.5,-9.86,'Станция водного контроля'],cityGarden:[25,-37,'Опытный сад'],citySignal:[0,-65,'Ретранслятор'],cityArchive:[32,-79,'Северный архив'],cityStamp:[-24.65,-22.6,'Табло эвакуации'],cityLog:[-25.3,-48.9,'Западный пост связи'],cityOxCold:[12.4,-53.9,'Холодная камера'],cityOxWarm:[19.5,-51.7,'Тёплая камера'],cityOxygen:[17.8,-57.2,'Гидропост'],return:[0,9,'Обратный маяк']};
const waterLab=Object.freeze({x:cityTarget.cityWater[0],z0:-12.93,z1:-7.48,half:2.73,doorHalf:1.28,height:3.34});
const oxygenPost=new Set(['cityOxCold','cityOxWarm','cityOxygen']);
const cityGardenBeds=[32,35.65].map(x=>({x,z:-38.45,w:1.55,d:6.40,h:.79}));
const zeroTarget={zeroWest:[-9,-11,'Северная копия'],zeroEast:[9,-11,'Буфер оператора'],zeroGate:[0,-22.3,'Пульт шлюза'],zeroCore:[0,-36,'Регистр «Ноль»'],zeroDensity:[7.35,-35.6,'Плотномер'],sixLift:[0,-41.05,'Шестая камера'],return:[0,7,'Обратный маяк']};
const cargoTarget={cargoLedger:[-6.3,-7.2,'Весовая ведомость'],cargoScale:[2.7,-12.4,'Пульт грузовой платформы'],cargoCab:[0,-26.4,'Диспетчерский журнал'],cargoExit:[0,4.9,'Назад в Шестую камеру']};
const sixTarget={cargoHatch:[8.05,-22.2,'Проход на грузовую линию'],sixMirror:[-8,-10,'Контрольный канал'],sixLine:[8,-10,'Линия экипажа'],sixDesk:[0,-24,'Пульт связи'],sixWindow:[0,-27.72,'Сухое окно'],sixTransfer:[6.5,-25.6,'Пульт перехода'],sixExit:[0,5,'Подъём в Сектор Ноль']};
const vaultTarget={vaultEnzyme:[-10,-9,'Станция ферментов'],vaultRedox:[10,-13,'Стенд переноса электронов'],vaultCore:[0,-46,'Архив исходных показаний'],vaultExit:[0,6,'Выход в город']};
const cargo=[
 [-7.3,-4.0,2.2,2.65,1.48], [7.6,-7.2,2.32,3.8,1.85],
 [-13.9,-9.6,2.4,2.1,1.35], [17.6,-25.5,2.6,2.1,1.4],
 [11.4,-51.0,2.5,2.4,1.7],[-13.8,-75.1,2.5,2.3,1.3]
];
// Shared cross-section: a solid raised service route, not a cosmetic gantry.
const calibrationBay=Object.freeze({x0:-38,x1:-30.9,z0:-11.6,z1:-3.2,door0:-8.05,door1:-5.15,exit0:-34.4,exit1:-31.8,h:3.52});
const oxygenLab=Object.freeze({x0:-11.55,x1:-4.05,z0:-59.3,z1:-52,door0:-8.65,door1:-5.35,h:3.72});
function areaZone(g,x,z){
 const f=g.oxygenLab;if(!f)return null;
 if(x>f.x0+.20&&x<f.x1-.20&&z>f.z0+.20&&z<f.z1)return 'oxygen';
 return z>-9.0&&x>-3.7&&x<3.7?'arrival':'yard';
}
const sealedBay=Object.freeze({x:39.03,z:-8.5,w:1.04,d:7.10,h:5.28});
const serviceSection=Object.freeze({
 x0:27.9,x1:32.7,h:2.24,north:-17.1,northDeck:-11.1,southDeck:-5.5,south:.5,toe:.70
});
function floorAt(g,x,z){
 const a=g.section;
 if(!a||x<a.x0||x>a.x1||z<a.north||z>a.south)return 0;
 return a.h*Math.min(1,(z-a.north)/(a.northDeck-a.north),(a.south-z)/(a.south-a.southDeck));
}
function sectionOccludes(g,origin,direction,length){
 const a=g.section;if(!a||length<=.10)return false;
 const [x,y,z]=[origin.x,origin.y,origin.z],{x:dx,y:dy,z:dz}=direction;
 // Clip against the six half-spaces of each solid ramp prism. The
 // sloped top uses the very same profile as movement and the visible deck.
 for(const [z0,z1,h0,h1] of [[a.north,a.northDeck,0,a.h],[a.northDeck,a.southDeck,a.h,a.h],[a.southDeck,a.south,a.h,0]]){
  let min=.025,max=length-.065;
  const m=(h1-h0)/(z1-z0),c=h0-m*z0;
  const leq=(u,delta,b)=>{
   if(Math.abs(delta)<1e-8)return u<=b;
   const t=(b-u)/delta;
   if(delta>0)max=Math.min(max,t);else min=Math.max(min,t);
   return min<=max;
  };
  if(leq(x,dx,a.x1)&&leq(-x,-dx,-a.x0)&&leq(z,dz,z1)&&leq(-z,-dz,-z0)
   &&leq(-y,-dy,0)&&leq(y-m*z,dy-m*dz,c)&&max>=min)return true;
 }
 return false;
}
function floorStep(g,x,z,tx,tz,closed,r){
 if(!pass(g,tx,tz,closed,r))return false;
 return !g.section||Math.abs(floorAt(g,tx,tz)-floorAt(g,x,z))<=.16+.38*Math.hypot(tx-x,tz-z);
}
const gantries=[[-.1,-3,0], [0,-17,0], [-4.7,-28,1],[-5,-41,1],[0,-55,2],[0,-63,2],[0,-76,3]];
const words={markPanel:'ЩИТОВАЯ / 05',markScope:'СТАНЦИЯ СВЯЗИ',markCrew:'КАПСУЛА / ЭДЕМ',bootTrace:'СЛЕД / ЭДЕМ',beaconTest:'ИСПЫТАНИЕ МАЯКОВ',voidKey:'ДВЕРЬ В ПУСТОТЕ',books:'БИОЛОГИЯ / ХИМИЯ',mix:'ХИМИЧЕСКИЙ СТОЛ',training:'ХИМИЯ / БИОЛОГИЯ',strip:'ЗАПИСЬ ИЗ ШЛЮЗА',spectra:'АНАЛИЗАТОР pH',core:'ПЕРЕДАТЧИК ЛЕРЫ',cassette:'КАССЕТА / ЭКИПАЖ',transp:'СТЕНД / ТРАНСПИРАЦИЯ',prism:'ПРИЗМА ПАМЯТИ',brief:'ЭВА / СТОЛ СВЯЗИ',portal:'ПОРТАЛ / АРХИВ 03:17',array:'АРХИВ ЭКИПАЖА',supply:'СНАБЖЕНИЕ',token:'ЖЕТОН ИНЖЕНЕРА',record:'БУФЕР ПЕРЕГОВОРОВ',lab:'ЛАБОРАТОРИЯ O₂',chem:'ЭЛЕКТРОПРОВОДНОСТЬ',artifact:'ФАЗОВЫЙ ЯКОРЬ',return:'ОБРАТНЫЙ МАЯК',secret:'СТАРАЯ РАМКА'};
function layout(mode){
 const base=mode==='base',dome=mode==='dome',relay=mode==='relay',edge=mode==='void',mark=mode==='mark',city=mode==='city',vault=mode==='vault',zero=mode==='zero',six=mode==='six',freight=mode==='cargo', bounds=base?[-19,19,-18,18]:dome?[-26,26,-60,11]:relay?[-20,20,-49,9]:edge?[-22,22,-55,9]:mark?[-21,21,-58,9]:city?[-57,57,-91,16]:vault?[-27,27,-55,10]:zero?[-15,15,-42,11]:six?[-13,13,-29,8]:freight?[-12,12,-32,7]:[-41,41,-88,9], walls=[];
 const put=(x,z,w,d,h=4,metal=false)=>walls.push({x,z,w,d,h,metal});
 const [lo,hi,n,s]=bounds;
 put(lo,(n+s)/2,.5,s-n,base?5:7);put(hi,(n+s)/2,.5,s-n,base?5:7);put(0,n,hi-lo,.6,base?5:7);put(0,s,hi-lo,.6,base?5:7);
 if(base){put(-13,-3,8,.35);put(13,-3,8,.35);put(-16,9,3,6,2.4);put(15,9,2,6,2.4);}
 else if(city){
  for(const [i,[x,z,w,d]] of cityBlocks.entries())put(z*.65,-x*.59-37,d*.65,w*.59,8+(i*7%5)*1.25,i>=8);
  const f=waterLab,c=(f.z0+f.z1)*.5,depth=f.z1-f.z0,shoulder=f.half-f.doorHalf;
  put(f.x,f.z0,f.half*2,.24,f.height,true);
  for(const side of [-1,1]){
   put(f.x+side*f.half,c,.22,depth,f.height,true);
   put(f.x+side*(f.doorHalf+shoulder*.5),f.z1,shoulder,.24,f.height,true);
  }
 }else if(zero){
  put(0,-12,5.4,11,4.7,true);
  for(const s of [-1,1]){
   put(s*11.05,-5.7,7.88,.68,4.45);put(s*10.0,-25,10,.65,5.1,true);
   put(s*11.9,-32,4.4,4.3,3.8,true);
  }
 }else if(freight){
  put(-8,-16,8,.64,4.45,true);put(8,-16,8,.64,4.45,true);
  for(const side of [-1,1]){
   put(side*9.1,-7.4,2.4,7.22,2.85,true);
   put(side*8.6,-24,3.8,7.7,3.25,true);
  }
  put(-5.4,-20.3,1.67,2.02,1.55,true);
  put(5.4,-27.6,2.18,2.95,2.26,true);
 }else if(six){
  put(0,-10,5.1,13.2,4.35,true);
  for(const s of [-1,1]){put(s*11,-2.8,2.1,4.0,3.8,true);put(s*10.8,-19.5,2.8,4.35,3.8,true);}
 }else if(vault){
  // Two walkable galleries wrap around the solid center stack.
  put(0,-24,8.5,17,5.45,true);
  for(const s of [-1,1]){
   put(s*20,-8,6,9,3.8,true);put(s*19,-24,6,14,4.4,true);
   put(s*18,-39,8,7.5,4.3,true);put(s*21,-49,5,6,3.3,true);
  }
 }else if(mark){
  put(-6.8,-9,.5,14,3.4);put(6.4,-8,.55,12,3.4);
  put(-15.3,-17,10.8,.64,4);put(15.3,-31,10.8,.64,4);
  put(-13.25,-35,15.5,.63,5);put(13.25,-35,15.5,.63,5);
  put(-9.3,-44,3.9,6.6,3,true);put(9.3,-44,3.9,6.6,3,true);
  put(-13,-50,3.7,6.8,3.7,true);put(13,-50,3.7,6.8,3.7,true);
 }else if(edge){
  put(-5.8,-8,.55,11,2.2);put(5.8,-9,.55,10,2.2);
  put(-15.8,-18,12.4,.7,3.3);put(15.8,-17,12.4,.7,3.3);
  put(-14,-34,16,.55,4.7);put(14,-34,16,.55,4.7);
  put(-9.65,-42,2.7,6,2.65,true);put(10.3,-44,3.4,5,2.3,true);
 }
 else if(relay){
  put(-4,-7,.55,10,3);put(7,-14,.6,9,3.8);put(-14,-18,8,.55,3.6);
  put(-11.8,-28,16.4,.68,5.2);put(11.8,-28,16.4,.68,5.2);
  put(-7.1,-35,7,.6,3);put(7.5,-39,8,.65,3);put(-15,-40,4,2.4,2.1,true);
 }
 else if(dome){
  put(-18.5,-16,.62,38,.51);put(18.5,-16,.62,38,.51);
  put(-17,-10,17,.6,3);put(15,-10,7,.6,3);
  put(4,-22,.75,12,2.7);put(19,-26,9,.65,2.5);
  put(-15.25,-39,21.5,.65,5);put(15.25,-39,21.5,.65,5);
  put(-16,-49,7,3,2.8);put(10,-51,7,4,2.8);
 }
 else{
  // Each crosswall has a generous gap, with side rooms behind half-walls.
  for(const [z,gap,w] of [[-19,0,9],[-43,-5,9],[-65,0,6]]){
   const left=gap-w,right=gap+w;
   put((lo+left)/2,z,left-lo,.65,6);put((right+hi)/2,z,hi-right,.65,6);
  }
  put(-23,-13,15,.50,4);put(23,-36,12,.55,4);put(-23,-51,9,1,1.7);
  for(const [x,z,w,d,h] of cargo)put(x,z,w,d,h,true);
  const f=calibrationBay;
  put(f.x0,(f.z0+f.z1)/2,.28,f.z1-f.z0,f.h,true);
  put((f.x0+f.x1)/2,f.z0,f.x1-f.x0,.28,f.h,true);
  put((f.x0+f.exit0)/2,f.z1,f.exit0-f.x0,.28,f.h,true);
  put((f.exit1+f.x1)/2,f.z1,f.x1-f.exit1,.28,f.h,true);
  put(f.x1,(f.z0+f.door0)/2,.28,f.door0-f.z0,f.h,true);
  put(f.x1,(f.door1+f.z1)/2,.28,f.z1-f.door1,f.h,true);
  const q=oxygenLab;
  put((q.x0+q.x1)/2,q.z0,q.x1-q.x0,.26,q.h,true);
  for(const x of [q.x0,q.x1])put(x,(q.z0+q.z1)/2,.26,q.z1-q.z0,q.h,true);
  put((q.x0+q.door0)/2,q.z1,q.door0-q.x0,.26,q.h,true);
  put((q.door1+q.x1)/2,q.z1,q.x1-q.door1,.26,q.h,true);
  put(sealedBay.x,sealedBay.z,sealedBay.w,sealedBay.d,sealedBay.h,true);
  put(26,-75,1,12,4);put(35,-74,8,2,2.2);put(31,-81,1.3,1.5,2.5);
 }
 const targets=base?baseTarget:dome?domeTarget:relay?relayTarget:edge?voidTarget:mark?markTarget:city?cityTarget:vault?vaultTarget:zero?zeroTarget:six?sixTarget:freight?cargoTarget:raidTarget;
 const fixtures=base?furniture():city||vault||zero||six||freight?Object.entries(targets).filter(([id])=>id!=='return').map(([id,[x,z]])=>({id,x,z,w:id==='sixWindow'?6.62:1.7,d:id==='sixWindow'?1.18:1.04,h:id==='sixWindow'?3.53:id==='sixLift'?3.3:id==='sixExit'||id==='cargoExit'||id==='cargoHatch'?2.26:id==='zeroDensity'?2.17:id==='cityGarden'?2.28:id==='cityOxygen'?2.37:id==='cityStamp'?2.44:id==='cityLog'?1.83:oxygenPost.has(id)?2.16:1.47})):[];
 if(city)fixtures.push(...cityGardenBeds.map(b=>({...b})));
 if(mode==='raid')for(const [id,w,d,h] of [['bayNote',1.45,.65,1.12],['bayCache',1.62,.65,1.67]]){
  const [x,z]=targets[id];fixtures.push({id,x,z,w,d,h});
 }
 const section=mode==='raid'?serviceSection:null;
 const railLimits=section?[section.x0,section.x1].map(x=>({x,z:(section.north+section.south)/2,w:.14,d:section.south-section.north-2*section.toe,h:section.h+1.07})):null;
 return {bounds,walls,fixtures,targets,section,railLimits,...(section?{oxygenLab}:{}),...(city?{waterLab}:{}),spawn:base?[0,14]:dome?[0,5]:vault||zero||six||freight?[0,2]:[0,4],gate:base||city||vault||six?null:freight?{x:0,z:-16,w:8,d:.60,h:4.45}:zero?{x:0,z:-25,w:10,d:.64,h:5.1}:mark?{x:0,z:-35,w:11,d:.6,h:5}:edge?{x:0,z:-34,w:12,d:.57,h:4.6}:relay?{x:0,z:-28,w:7.2,d:.55,h:5.2}:dome?{x:0,z:-39,w:9,d:.62,h:4.7}:{x:0,z:-65,w:12,d:.55,h:5.7}};
}
function pass(g,x,z,closed=false,r=.31){
 const [lo,hi,n,s]=g.bounds;
 if(!Number.isFinite(x)||!Number.isFinite(z)||x<lo+r||x>hi-r||z<n+r||z>s-r)return false;
 const touches=o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r;
 return !g.walls.some(touches)&&!g.fixtures?.some(touches)&&!g.railLimits?.some(touches)&&!(closed&&g.gate&&touches(g.gate));
}
// Internal navigation grid. The same wall and door layout is used for movement and the map.
function segment(g,x0,z0,x1,z1,closed){
 const pieces=Math.max(1,Math.ceil(Math.hypot(x1-x0,z1-z0)/.22));
 for(let i=1;i<=pieces;i++){const t=i/pieces;if(!pass(g,x0+(x1-x0)*t,z0+(z1-z0)*t,closed,.33))return false;}
 return true;
}
// One reverse path field is shared by the city's creatures, not rebuilt
// separately for every creature. It is only consulted on obstructed routes.
function cityPursuit(g){
 const [lo,hi,n,s]=g.bounds,w=Math.floor((hi-lo)/2),h=Math.floor((s-n)/2),count=w*h;
 const px=i=>lo+1+2*(i%w),pz=i=>n+1+2*Math.floor(i/w);
 const index=(c,r)=>c<0||c>=w||r<0||r>=h?-1:r*w+c;
 const rects=[...g.walls,...g.fixtures].map(b=>[b.x-b.w/2,b.x+b.w/2,b.z-b.d/2,b.z+b.d/2]);
 const radius=.39;
 function clear(ax,az,bx,bz,pad=radius){
  if([ax,bx].some(v=>v<lo+pad||v>hi-pad)||[az,bz].some(v=>v<n+pad||v>s-pad))return false;
  const dx=bx-ax,dz=bz-az;
  for(const [x0,x1,z0,z1] of rects){
   let start=0,end=1;
   if(Math.abs(dx)<1e-8){if(ax<=x0-pad||ax>=x1+pad)continue;}
   else{
    const a=(x0-pad-ax)/dx,b=(x1+pad-ax)/dx;
    start=Math.max(start,Math.min(a,b));end=Math.min(end,Math.max(a,b));
   }
   if(start>end)continue;
   if(Math.abs(dz)<1e-8){if(az<=z0-pad||az>=z1+pad)continue;}
   else{
    const a=(z0-pad-az)/dz,b=(z1+pad-az)/dz;
    start=Math.max(start,Math.min(a,b));end=Math.min(end,Math.max(a,b));
   }
   if(start<=end)return false;
  }
  return true;
 }
 const links=new Uint8Array(count),open=new Uint8Array(count);
 const dx=[-1,1,0,0],dz=[0,0,-1,1];
 const neighbor=(i,k)=>index(i%w+dx[k],Math.floor(i/w)+dz[k]);
 for(let i=0;i<count;i++)open[i]=+clear(px(i),pz(i),px(i),pz(i),.48);
 for(let i=0;i<count;i++)if(open[i])for(let dir=0;dir<4;dir++){
  const j=neighbor(i,dir);
  if(j>=0&&open[j]&&clear(px(i),pz(i),px(j),pz(j),.48))links[i]|=1<<dir;
 }
 const queue=new Int32Array(count),toward=new Int32Array(count).fill(-1),dist=new Int16Array(count).fill(-1);
 let root=-1,rebuilds=0;
 function rebuild(start){
  root=start;rebuilds++;toward.fill(-1);dist.fill(-1);if(start<0)return;
  let tail=1;queue[0]=start;dist[start]=0;
  for(let head=0;head<tail;head++){
   const i=queue[head];
   for(let dir=0;dir<4;dir++)if(links[i]&(1<<dir)){
    const j=neighbor(i,dir);
    if(dist[j]<0){dist[j]=dist[i]+1;toward[j]=i;queue[tail++]=j;}
   }
  }
 }
 function anchor(x,z,pad,requireRoute=false){
  const c=Math.floor((x-lo)/2),r=Math.floor((z-n)/2);let candidate=-1,score=Infinity;
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
   const k=index(c+i,r+j);
   if(k<0||!open[k]||requireRoute&&dist[k]<0)continue;
   const cost=(x-px(k))**2+(z-pz(k))**2+(requireRoute?dist[k]*.11:0);
   if(cost<score&&clear(x,z,px(k),pz(k),pad)){score=cost;candidate=k;}
  }
  return candidate;
 }
 return {
  get rebuilds(){return rebuilds;},
  next(x,z,tx,tz){
   if(![x,z,tx,tz].every(Number.isFinite))return null;
   if(clear(x,z,tx,tz))return [tx,tz];
   const start=anchor(tx,tz,.32);
   if(start!==root)rebuild(start);
   if(root<0)return null;
   let i=anchor(x,z,radius,true);if(i<0)return null;
   for(let n=0;n<4;n++){
    const j=toward[i];
    if(j<0||!clear(x,z,px(j),pz(j)))break;
    i=j;
   }
   return [px(i),pz(i)];
  }
 };
}
function approach(g,id){
 const p=g.targets[id],fixture=g.fixtures?.find(f=>f.id===id);
 if(!fixture||!p)return p;
 return [p[0],p[1]+fixture.d/2+.63];
}
function navigation(g,id,closed){
 const target=approach(g,id);if(!target||id==='secret')return ()=>[];
 const [lo,hi,n,s]=g.bounds,w=Math.ceil(hi-lo),h=Math.ceil(s-n),count=w*h;
 const gx=i=>lo+.5+(i%w),gz=i=>n+.5+Math.floor(i/w);
 const dist=new Int16Array(count).fill(-1),open=new Uint8Array(count),q=new Int32Array(count);
 let root=-1,score=Infinity,tail=0;
 for(let i=0;i<count;i++){
  const x=gx(i),z=gz(i);if(!pass(g,x,z,closed,.33))continue;
  open[i]=1;const d=(x-target[0])**2+(z-target[1])**2;
  if(d<score&&segment(g,x,z,target[0],target[1],closed)){score=d;root=i;}
 }
 if(root<0)return ()=>[];
 const visit=(from,to)=>{
  if(open[to]&&dist[to]<0&&segment(g,gx(from),gz(from),gx(to),gz(to),closed)){
   dist[to]=dist[from]+1;q[tail++]=to;
  }
 };
 dist[root]=0;q[tail++]=root;
 for(let head=0;head<tail;head++){
  const i=q[head];if(i%w>0)visit(i,i-1);if(i%w<w-1)visit(i,i+1);if(i>=w)visit(i,i-w);if(i+w<count)visit(i,i+w);
 }
 return (x,z)=>{
  if(segment(g,x,z,target[0],target[1],closed))return [[target[0],target[1]]];
  const col=Math.floor(x-lo),row=Math.floor(z-n);let best=-1,nearest=Infinity;
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
   const a=col+dx,b=row+dz,i=b*w+a;
   if(a<0||a>=w||b<0||b>=h||dist[i]<0)continue;
   const d=(x-gx(i))**2+(z-gz(i))**2+dist[i]*.024;
   if(d<nearest&&segment(g,x,z,gx(i),gz(i),closed)){nearest=d;best=i;}
  }
  if(best<0)return [];
  const trail=[[gx(best),gz(best)]];
  while(dist[best]>0){
   const i=best, want=dist[best]-1;
   const candidates=[];
   if(i%w>0)candidates.push(i-1);if(i%w<w-1)candidates.push(i+1);if(i>=w)candidates.push(i-w);if(i+w<count)candidates.push(i+w);
   best=candidates.find(j=>dist[j]===want&&segment(g,gx(i),gz(i),gx(j),gz(j),closed));
   if(best===undefined)return [];
   trail.push([gx(best),gz(best)]);
  }
  trail.push([target[0],target[1]]);
  const result=[];let a=x,b=z;
  for(let i=0;i<trail.length;){
   let j=Math.min(trail.length-1,i+15);
   for(;j>i;j--)if(segment(g,a,b,...trail[j],closed))break;
   [a,b]=trail[j];result.push(trail[j]);i=j+1;
  }
  return result;
 };
}
function deckMaps(T,doc,hold){
 const n=256,make=()=>{const a=doc.createElement('canvas');a.width=a.height=n;return a;};
 const paint=make(),relief=make(),p=paint.getContext('2d'),h=relief.getContext('2d');
 let seed=8129;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
 const wash=p.createLinearGradient(0,0,n,n);wash.addColorStop(0,'#424b56');wash.addColorStop(.48,'#323b43');wash.addColorStop(1,'#515861');
 p.fillStyle=wash;p.fillRect(0,0,n,n);
 h.fillStyle='#777';h.fillRect(0,0,n,n);
 for(let i=0;i<6200;i++){
  const x=rand()*n,y=rand()*n,len=2+rand()*12; p.fillStyle=i%4?'#0c101616':'#c3d6e414';p.fillRect(x,y,len,1);
 }
 for(let y=8;y<n;y+=32)for(let x=(y%64===8?12:-4);x<n;x+=32){
  for(const [dy,style,w] of [[2,'#191e28',4],[0,'#6f7a82',3],[-1,'#8e9498',1]]){
   p.strokeStyle=style;p.lineWidth=w;p.beginPath();p.moveTo(x-3,y+dy+3);p.lineTo(x+3,y+dy-3);p.stroke();
  }
  h.strokeStyle='#bbb';h.lineWidth=3;h.beginPath();h.moveTo(x-3,y+3);h.lineTo(x+3,y-3);h.stroke();
 }
 for(const v of [3,253]){
  p.fillStyle='#171c20';p.fillRect(v-1,0,2,n);p.fillRect(0,v-1,n,2);
  h.fillStyle='#484848';h.fillRect(v-1,0,2,n);h.fillRect(0,v-1,n,2);
 }
 for(let i=0;i<390;i++){
  const side=i%2,x=side?8+rand()*19:232+rand()*23,y=rand()*n;
  p.fillStyle=i%3?'#744b322f':'#9a65402c';p.fillRect(x,y,1+rand()*5,2+rand()*6);
 }
 return [paint,relief].map((a,i)=>{const tex=hold(new T.CanvasTexture(a));if(!i)tex.encoding=T.sRGBEncoding;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,7);tex.anisotropy=4;return tex;});
}
function portalSteelMaps(T,doc,hold){
 const w=256,h=128,make=()=>{const a=doc.createElement('canvas');a.width=w;a.height=h;return a;};
 const coat=make(),relief=make(),c=coat.getContext('2d'),n=relief.getContext('2d');
 let seed=80731;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
 c.fillStyle='#6b7479';c.fillRect(0,0,w,h);
 n.fillStyle='#888';n.fillRect(0,0,w,h);
 for(let i=0;i<2400;i++){
  const x=rand()*w,y=rand()*h,len=2+rand()*19;
  c.fillStyle=i%4?'#28394216':'#c6d3d51d';c.fillRect(x,y,len,1);
 }
 for(let i=0;i<180;i++){
  const y=rand()*h,x=rand()*w,len=1+rand()*5;
  const edge=Math.min(y,h-y);
  if(edge>18&&i%3)continue;
  c.fillStyle=i%4?'#302e2ab6':'#9da6a694';c.fillRect(x,y,len,1);
  n.fillStyle=i%4?'#777':'#9c9c9c';n.fillRect(x,y,len,1);
 }
 return [coat,relief].map((a,i)=>{const t=hold(new T.CanvasTexture(a));if(i===0)t.encoding=T.sRGBEncoding;t.anisotropy=2;return t;});
}
const architecture={
 cargo:{wall:['#716859','#252c35','#433d31'],floor:['#6d665e','#282f36','#493e32'],size:[2.55,2.8],ground:[2.5,2.5],wear:.78},
 six:{wall:['#657877','#253e46','#474840'],floor:['#66716b','#192c32','#56534a'],size:[2.64,2.8],ground:[2.6,2.6],wear:.65},
 zero:{wall:['#6c7776','#29383d','#574e48'],floor:['#566161','#232c32','#615747'],size:[2.9,2.1],ground:[2.6,2.6],wear:.81},
 base:{wall:['#aebbbc','#57636a','#4a6068'],floor:['#758486','#414d53','#566b75'],size:[3.1,2.6],ground:[2.4,2.4],wear:.46},
 city:{wall:['#666e79','#29303a','#69574c'],floor:['#54585d','#36363b','#535b63'],size:[3.2,2.4],ground:[3.2,3.2],wear:1.15},
 vault:{wall:['#627884','#232d36','#525969'],floor:['#676771','#272c38','#56647a'],size:[2.8,2.5],ground:[2.2,2.4],wear:.74},
 raid:{wall:['#8e98a2','#283c48','#667783'],floor:['#586673','#253441','#6b7f8e'],size:[3.2,2.55],ground:[3.45,3.45],wear:1.0},
 dome:{wall:['#71877b','#364943','#588473'],floor:['#53695f','#253d38','#6f8861'],size:[3.65,2.75],ground:[2.65,2.65],wear:.69},
 relay:{wall:['#6f7673','#343b3b','#aa7758'],floor:['#5b5a54','#343132','#725447'],size:[2.9,2.7],ground:[2.7,2.7],wear:.84},
 mark:{wall:['#62564d','#211d20','#8f674c'],floor:['#514e45','#242726','#6e6961'],size:[2.6,2.5],ground:[2.9,2.9],wear:.92},
 void:{wall:['#586373','#242e41','#59778e'],floor:['#455565','#202a3a','#687a91'],size:[3.05,2.46],ground:[2.45,2.45],wear:.93}
};
function surfaceMaps(T,doc,hold,mode,kind){
 const spec=architecture[mode]??architecture.raid,floor=kind==='floor',n=256,[color,edge,wear]=spec[kind];
 const make=()=>{const c=doc.createElement('canvas');c.width=c.height=n;return c;};
 const rgb=make(),height=make(),rough=make(),c=rgb.getContext('2d'),h=height.getContext('2d'),r=rough.getContext('2d');
 let seed=(mode.charCodeAt(0)*197+kind.charCodeAt(1)*83)|0;
 const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
 for(const [ctx,fill] of [[c,edge],[h,'#393939'],[r,'#d8d8d8']]){ctx.fillStyle=fill;ctx.fillRect(0,0,n,n);}
 const w=mode==='relay'&&floor?124:248;
 for(let j=0;j<256;j+=w+8){
  const shade=c.createLinearGradient(0,4,0,252);shade.addColorStop(0,color);shade.addColorStop(.73,color);shade.addColorStop(1,edge);
  c.fillStyle=shade;c.fillRect(j+4,4,w,248);h.fillStyle='#a0a0a0';h.fillRect(j+4,4,w,248);r.fillStyle=floor?'#b5b5b5':'#c5c5c5';r.fillRect(j+4,4,w,248);
  c.fillStyle='#ffffff32';c.fillRect(j+5,5,w-2,1);c.fillRect(j+5,5,1,245);
  c.fillStyle='#0c141a4d';c.fillRect(j+5,250,w-2,2);c.fillRect(j+w+2,6,2,243);
 }
 // Paint abrasion and fine milling marks share positions with the relief channel.
 for(let i=0;i<2100;i++){
  const x=5+next()*246,y=5+next()*246,wide=1+next()*(floor?5:2.6);
  c.fillStyle=i%3?'#0b101625':'#e3edf122';c.fillRect(x,y,wide,.35+next()*1.06);
  if(i%3===0){h.fillStyle=i%2?'#929292':'#aaaaaa';h.fillRect(x,y,wide,1);}
 }
 for(let i=0;i<25;i++){
  const x=12+next()*232,y=14+next()*221,s=4+next()*26;
  const g=c.createRadialGradient(x,y,1,x,y,s);
  g.addColorStop(0,i%3===0?wear+'81':edge+'73');g.addColorStop(1,edge+'00');
  c.fillStyle=g;c.globalAlpha=spec.wear;c.fillRect(x-s,y-s,s*2,s*2);c.globalAlpha=1;
  r.fillStyle=i%2?'#ffffff16':'#2929291b';r.fillRect(x-2,y-3,4+s*.4,3+s*.6);
 }
 for(let i=0;i<83*spec.wear;i++){
  const x=8+next()*228,y=9+next()*230,len=3+next()*(floor?31:14),slope=floor?.13:.63;
  for(const [ctx,stroke,offset] of [[c,'#101b226a',0],[c,'#d9e3e445',.76],[h,'#6e6e6e',0]]){
   ctx.beginPath();ctx.strokeStyle=stroke;ctx.lineWidth=.6;ctx.moveTo(x,y+offset);ctx.lineTo(x+len,y+len*slope+offset);ctx.stroke();
  }
 }
 for(const x of [10,246])for(const y of [10,246]){
  for(const [ctx,fill] of [[c,edge],[h,'#505050'],[r,'#777777']]){ctx.beginPath();ctx.fillStyle=fill;ctx.arc(x,y,2.7,0,Math.PI*2);ctx.fill();}
  c.fillStyle='#d1dacc87';c.fillRect(x-1,y,2,1);
 }
 return [rgb,height,rough].map((canvas,i)=>{
  const a=hold(new T.CanvasTexture(canvas));if(!i)a.encoding=T.sRGBEncoding;
  a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=4;return a;
 });
}
function fittedBox(T,hold,wallSize,floorSize,w,h,d){
 const geom=hold(new T.BoxGeometry(w,h,d)),uv=geom.getAttribute('uv');
 const faces=[[d/wallSize[0],h/wallSize[1]],[d/wallSize[0],h/wallSize[1]],[w/floorSize[0],d/floorSize[1]],[w/floorSize[0],d/floorSize[1]],[w/wallSize[0],h/wallSize[1]],[w/wallSize[0],h/wallSize[1]]];
 for(let side=0;side<6;side++)for(let j=0;j<4;j++){const i=side*4+j;uv.setXY(i,uv.getX(i)*faces[side][0],uv.getY(i)*faces[side][1]);}
 uv.needsUpdate=true;return geom;
}
function contactMask(T,doc,hold,g){
 const [left,right,front,back]=g.bounds,w=right-left,d=back-front;
 const tex=doc.createElement('canvas');tex.width=256;tex.height=512;const ctx=tex.getContext('2d'),sx=256/w,sy=512/d;
 ctx.clearRect(0,0,256,512);
 for(const o of g.walls){
  if(o.h<.6)continue;
  const x=(o.x-o.w/2-left)*sx,y=(o.z-o.d/2-front)*sy;
  for(let j=7;j>=0;j--){
   const m=j*.235;
   ctx.fillStyle='rgba(5,9,15,'+(o.metal?.115:.075)+')';
   ctx.fillRect(x-m*sx,y-m*sy,(o.w+2*m)*sx,(o.d+2*m)*sy);
  }
 }
 const map=hold(new T.CanvasTexture(tex));
 const plane=new T.Mesh(hold(new T.PlaneGeometry(w,d)),hold(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.95})));
 plane.name='world-contact-shade';plane.rotation.x=-Math.PI/2;plane.position.set((left+right)/2,.0007,(front+back)/2);
 return plane;
}
// Small solid polygon meshes, not transparent wall sprites.
function leafMesh(T,fern){
 const xyz=[],rgb=[],ind=[];
 function blade(origin,axis,reach,width,arc,color){
  const start=xyz.length/3, samples=fern?3:6, [ox,oy,oz]=origin,[dx,dy,dz]=axis;
  const inv=1/Math.max(.001,Math.hypot(dx,dz)),sx=dz*inv,sz=-dx*inv;
  for(let i=0;i<=samples;i++){
   const u=i/samples,fan=Math.max(.012,Math.sin(Math.PI*u)**.7)*width;
   const cx=ox+dx*u*reach,cy=oy+dy*u*reach+Math.sin(u*Math.PI)*arc,cz=oz+dz*u*reach;
   for(const side of [-1,0,1]){
    const bend=(u*.04+fan*.25)*Math.abs(side);
    xyz.push(cx+sx*side*fan,cy-bend,cz+sz*side*fan);
    const amp=(side===0?1.05:.72)+(1-u)*.26;
    rgb.push(color[0]*amp,color[1]*amp,color[2]*amp);
   }
   if(i){const a=start+(i-1)*3,b=a+3;ind.push(a,b,a+1,b,b+1,a+1,a+1,b+1,a+2,b+1,b+2,a+2);}
  }
 }
 if(fern) {
  blade([0,0,0],[0,.72,.69],1.17,.019,.11,[.37,.61,.23]);
  for(let k=0;k<6;k++){
   const u=.18+k*.118;
   for(const side of [-1,1])blade([0,.843*u+Math.sin(u*Math.PI)*.11,.807*u],[side*.88,.26,.52],.48-u*.38,.077-u*.052,.035,[.27+k*.025,.59+k*.024,.20]);
  }
 }else{
  blade([0,0,0],[0,.6,.8],1,.225,.21,[.24,.52,.27]);
  blade([0,.12,.08],[.57,.68,.46],.68,.155,.081,[.29,.60,.31]);
  blade([0,.08,.15],[-.49,.5,.72],.70,.157,.11,[.34,.62,.29]);
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geom.setIndex(ind);geom.computeVertexNormals();return geom;
}
// Self-contained geometry and original procedural flame, smoke and soot.
function fireBay(T,scene,hold,cargo,reduced){
 const anchors=[1,3,4,5].map((id,i)=>{const [x,z,w,d,h]=cargo[id];return [x-.11*w,h-.075,z+.20*d,1.7+i*2.13];});
 const quad=hold(new T.PlaneGeometry(1,1)),cube=hold(new T.BoxGeometry(1,1,1));
 const root=new T.Group();root.name='hangar-damage-zones';scene.add(root);
 const char=hold(new T.MeshStandardMaterial({color:0x242126,metalness:.40,roughness:.92}));
 const exposed=hold(new T.MeshStandardMaterial({color:0x7d8b94,metalness:.56,roughness:.64}));
 const glsl=`
 varying vec2 p;
 uniform float time;
 uniform float seed;
 float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7))+seed)*43758.5453);}
 float n(vec2 v){vec2 i=floor(v);vec2 f=fract(v);vec2 w=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),w.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),w.x),w.y);}
 float fb(vec2 v){return n(v)*.55+n(v*2.04+7.3)*.29+n(v*4.11-4.9)*.16;}
 `;
 const vs='varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const opt={side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:vs};
 const fireCode=glsl+`
 void main(){
  float y=p.y;
  vec2 q=vec2(p.x*4.,y*4.5-time*1.72);
  float curl=(fb(q)-.50)*y*.62+.035*sin(y*13.-time*2.4+seed)*y;
  float u=p.x-.5+curl,nf=fb(q*1.48+12.);
  float tongues=.22*(.52+.48*sin(p.x*35.+time*.69+seed))+.74*nf;
  float envelope=.39*pow(1.-y,.77);
  float edge=(1.-smoothstep(.64,1.,abs(u)/(envelope+.001)))*smoothstep(0.,.065,y);
  float alpha=edge*(1.-smoothstep(tongues*.63,tongues+.20,y))*(.69+.29*nf);
  vec3 heat=mix(vec3(.77,.043,.005),vec3(1.,.51,.059),smoothstep(.01,.74,(1.-y)*edge*nf*1.76));
  heat=mix(heat,vec3(1.,.94,.59),pow(max(0.,1.-y*2.35)*edge,2.0)*.81);
  gl_FragColor=vec4(heat,alpha);
 }`;
 const smokeCode=glsl+`
 void main(){
  float y=p.y;
  vec2 q=vec2(p.x*3.8,y*3.9-time*.29);
  float swirl=(fb(q)-.5)*.33;
  float r=abs(p.x-.5-y*.12+swirl);
  float body=(1.-smoothstep(.09,.26+y*.13,r))*smoothstep(.01,.30,y)*(1.-smoothstep(.56,1.,y));
  float clouds=smoothstep(.22,.74,fb(q+vec2(0.,5.3)));
  gl_FragColor=vec4(mix(vec3(.086,.042,.037),vec3(.29,.21,.21),y),body*clouds*.65);
 }`;
 const sootMat=hold(new T.ShaderMaterial({...opt,fragmentShader:glsl+
  'void main(){float a=1.-smoothstep(.08,.50,length((p-.5)*vec2(.88,1.15))+(fb(p*7.)-.5)*.16);gl_FragColor=vec4(.051,.031,.028,a*.78);}',
  uniforms:{time:{value:0},seed:{value:3.8}}}));
 const areas=anchors.map(([x,y,z,seed],i)=>{
  const group=new T.Group();group.position.set(x,y,z);root.add(group);
  const mark=new T.Mesh(quad,sootMat);mark.rotation.x=-Math.PI*.5;mark.position.set(.03,-y+.027,1.14);
  mark.scale.set(4.65,4.09,1);mark.name='hangar-floor-soot';group.add(mark);
  for(let n=0;n<3;n++){
   const fragment=new T.Mesh(cube,n===2?exposed:char);fragment.position.set(-.51+n*.51,.113,-.24+n*.11);
   fragment.rotation.set(.13+n*.16,n*.81,.38-n*.21);fragment.scale.set(.55-.09*n,.15,.41);
   fragment.name='hangar-burnt-cargo-skin';group.add(fragment);
  }
  const time={value:0},uniforms={time,seed:{value:seed}};
  const flameMat=hold(new T.ShaderMaterial({...opt,uniforms,fragmentShader:fireCode}));
  const smokeMat=hold(new T.ShaderMaterial({...opt,uniforms,fragmentShader:smokeCode}));
  const fire=[new T.Mesh(quad,flameMat),new T.Mesh(quad,flameMat)];
  for(const [n,p] of fire.entries()){
   const h=i===0?2.54:2.13;p.position.set(0,h*.50,.06);p.rotation.y=.27+n*Math.PI*.5;
   p.scale.set(n===0?2.32:1.75,h,1);p.name='hangar-cargo-flame';p.renderOrder=3;group.add(p);
  }
  const smoke=new T.Mesh(quad,smokeMat);smoke.position.set(.12,2.06,0);smoke.scale.set(3.43,4.10,1);
  smoke.name='hangar-local-smoke';smoke.renderOrder=2;group.add(smoke);
  return {group,fire,smoke,mark,time,x,z};
 });
 let preset='medium';
 return {anchors,detail(p){preset=p;for(const a of areas){a.fire[1].visible=p!=='low';a.smoke.visible=p!=='low'||a===areas[0];}},
  tick(now,camera){const c=camera.position,far=preset==='high'?57:preset==='low'?33:44;
   for(const a of areas){
    a.group.visible=(a.x-c.x)**2+(a.z-c.z)**2<=far*far;
    if(!a.group.visible)continue;
    a.time.value=reduced?1.13:now*.001;
    const d=Math.atan2(c.x-a.x,c.z-a.z);
    a.smoke.rotation.y=d;a.fire[0].rotation.y=d*.87+.08;a.fire[1].rotation.y=d+Math.PI*.5;
   }
  }};
}
function build(T,mode,doc,{reduced=false,quality='medium',viewer=false}={}){
 const base=mode==='base',dome=mode==='dome',relay=mode==='relay',edge=mode==='void',mark=mode==='mark',city=mode==='city',vault=mode==='vault',zero=mode==='zero',six=mode==='six',freight=mode==='cargo',raid=!freight&&!six&&!zero&&!base&&!dome&&!relay&&!edge&&!mark&&!city&&!vault,g=layout(mode),scene=new T.Scene(),discard=[],matbox=new T.BoxGeometry(1,1,1),v=new T.Object3D();
 const sky=base?0x0b1118:dome?0x102525:relay?0x21161b:edge?0x080f1f:mark?0x201510:city?0x142335:vault?0x151d27:zero||six?0x111f22:freight?0x1e1a15:0x1c151b;
 discard.push(matbox);scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,base?13:city?28:14,base?53:dome?46:relay?37:edge?48:mark?43:city?111:53);
 const hemi=new T.HemisphereLight(base?0xb5e0ec:dome?0xa9d9cf:mark?0xe5cec0:city?0xa7c3dd:raid?0xb7d2df:0xafb2eb,base?0x202c36:dome?0x182b1a:city?0x372d32:raid?0x381c24:0x331823,base?.55:dome?.67:edge?.36:city?.6:raid?.59:.46);scene.add(hemi);
 const sun=new T.DirectionalLight(base?0x96bac3:dome?0xc0aac5:mark?0xc28255:city?0xbfc9e6:raid?0x90abc0:0x9176cb,base?.43:dome?.57:edge?.49:city?.6:.44);sun.position.set(-9,18,8);scene.add(sun);
 // Expedition has no full-screen grade pass. A restrained tint on these
 // existing fills preserves ambient differences without touching interface.
 const regional=host.EdenPerformance?.chapterGrade?.(base?'mayak':raid?'hangar':city||zero||six||freight?'earth':'neutral');
 if(regional){
  const [r,g,b]=regional;
  hemi.color.setRGB(hemi.color.r*r,hemi.color.g*g,hemi.color.b*b);
  hemi.groundColor.setRGB(hemi.groundColor.r*r,hemi.groundColor.g*g,hemi.groundColor.b*b);
  sun.color.setRGB(sun.color.r*(.66+r*.34),sun.color.g*(.66+g*.34),sun.color.b*(.66+b*.34));
 }

 const hold=(o)=>(discard.push(o),o);
 const tex=(type)=>{const a=doc.createElement('canvas');a.width=a.height=192;const c=a.getContext('2d');const colors={floor:['#41474c','#20262c'],wall:base?['#6a7479','#374750']:dome?['#445850','#293e3d']:relay?['#505352','#372e2c']:['#5d5059','#39303c']};
  const [col,dark]=colors[type];c.fillStyle=col;c.fillRect(0,0,192,192);let seed=type==='wall'?709:323;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
  for(let i=0;i<3200;i++){const x=rnd()*192,y=rnd()*192;c.fillStyle=i%3?'#131a2325':'#eaffff21';c.fillRect(x,y,1+rnd()*3,1+rnd()*1.5);}
  c.strokeStyle=dark;c.lineWidth=2;c.strokeRect(1,1,190,190);
  for(const x of [6,186])for(const y of [6,186]){c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fillStyle=dark;c.fill();}
  const t=hold(new T.CanvasTexture(a));t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(type==='floor'?20:3,type==='floor'?20:1);return t;};
 const floorMap=tex('floor'),wallMap=tex('wall');
 const M=(color,roughness=.76,em=0,map)=>hold(new T.MeshStandardMaterial({color,roughness,metalness:.16,emissive:color,emissiveIntensity:em,...(map?{map}:{})}));
 const palette={wall:M(0x929eaa,.85,0,wallMap),floor:M(base?0x9aa9aa:dome?0x6a8a82:0x818497,.88,0,floorMap),rail:M(0x26373e),edge:M(base?0x849396:0x63506e,.55),teal:M(base?0x6ce1ce:dome?0x80e0af:0x87a9fa,.35,.85),amber:M(0xf89855,.49,.87),dim:M(0x27323a),...(!base?{}:{rib:M(0x72828c,.49),copper:M(0xbb6538,.50),glass:M(0x12353e,.28,.13),white:M(0xbde9ef,.43,1.35)})};
 let gatherBaseBench='';
 const benchBoxes=[],benchBatches=[],cityBatches=[],cityBoxes=[];
 let gatherCity=false;
 const batchFrustum=base||city?new T.Frustum():null,batchView=base||city?new T.Matrix4():null;
 const box=(x,y,z,w,h,d,m)=>{const q=new T.Mesh(matbox,m);q.position.set(x,y,z);q.scale.set(w,h,d);scene.add(q);if(gatherBaseBench)benchBoxes.push([q,gatherBaseBench]);if(gatherCity)cityBoxes.push(q);return q};
 const wallStack=surfaceMaps(T,doc,hold,mode,'wall'),floorStack=surfaceMaps(T,doc,hold,mode,'floor');
 const groundMat=M(0xc5c7c5,1,0,floorStack[0]),wallMat=M(0xc0c4c5,1,0,wallStack[0]),cargoMat=M(0x858d96,.86,0,wallStack[0]);
 const matProfiles=[[groundMat,floorStack,.032],[wallMat,wallStack,.037],[cargoMat,wallStack,.028]];
 for(const [mat,,] of matProfiles)mat.metalness=mat===cargoMat?.31:mat===wallMat?.14:.08;
 const sizes=architecture[mode]??architecture.raid;
 function shell(name,x,y,z,w,h,d,m){
  const q=new T.Mesh(fittedBox(T,hold,sizes.size,sizes.ground,w,h,d),m);q.name=name;q.position.set(x,y,z);scene.add(q);return q;
 }
 shell('architecture-floor',0,-.16,(g.bounds[2]+g.bounds[3])/2,g.bounds[1]*2,.31,g.bounds[3]-g.bounds[2],groundMat);
 for(const w of g.walls)shell('architecture-wall',w.x,w.h/2,w.z,w.w,w.h,w.d,w.metal?cargoMat:wallMat);
 scene.add(contactMask(T,doc,hold,g));
 let gate=null;if(g.gate){const w=g.gate;gate=box(w.x,w.h/2,w.z,w.w,w.h,w.d,palette.edge);}
 if(base)shell('base-ceiling',0,5.25,0,38,.22,36,wallMat);
 if(freight)shell('cargo-ceiling',0,4.89,-12.5,24,.24,39,cargoMat);
 if(six)shell('six-ceiling',0,4.94,-10.5,26,.22,37,cargoMat);
 if(zero)shell('zero-ceiling',0,5.44,-15.5,30,.24,53,cargoMat);
 if(vault)shell('vault-ceiling',0,5.69,-22.5,54,.36,65,cargoMat);
 if(raid){
  Object.assign(palette,{paint:M(0x9b622f,.68,.05),steel:M(0x5d6371,.44),white:M(0xf4d9b8,.61,.8),
   red:M(0xe16e53,.5,.75),violet:M(0xa58ee9,.45,.82),blue:M(0x78b5cf,.39,.95)});
  shell('architecture-roof',0,7.14,-39.5,82,.28,97,wallMat);
 }
 let domeFixtures,relayFixtures,edgeFixtures,relaySignal,arrivalDeck,hangarFX,edgeDoor,edgeSheet,markLamp,markGlass;
 let hangarLod,hangarEmergency;
 let cargoSignal=null,cargoPanel=null;
 let leraCrew=null,leraReadout=null;
 let zeroDoorLamp=null,densityLamp=null,sixStatus=null,sixWindowVisual=null,sixTransferLamp=null,sixTransferClosed=null,sixTransferOpen=null,syncLamp=null,tuneBaseLighting=null,baseLightPreset,basePortalReady=false;
 let cityPowered=false,paintWaterStation=null,paintGarden=null;
 const westDisplays={};
 let portalService=null;
 const rows={};const part=(key,x,y,z,w,h,d,ry=0,rz=0)=>(rows[key]??=[]).push([x,y,z,w,h,d,ry,rz]);
 if(freight){
  Object.assign(palette,{cargoSteel:M(0x69717a,.63,.03,wallMap),cargoDark:M(0x243139,.76),cargoAmber:M(0xf7a548,.53,1.06),cargoIce:M(0x8de4d5,.56,.81)});
  for(const side of [-1,1]){
   for(const z of [1,-4,-9,-14,-19,-24,-29]){
    part('cargoDark',side*6.4,4.69,z,6.35,.17,.8);
    part('cargoAmber',side*5.7,4.562,z,4.6,.044,.187);
    part('cargoSteel',side*4.5,.008,z,.18,.018,3.10);
    part('cargoIce',side*4.5,.023,z,.065,.016,2.57);
   }
   for(const z of [-5,-9,-22,-26]){
    const x=side*(z>-16?7.88:6.68);
    for(const y of [.48,1.48,2.48]){
     part('cargoDark',x+side*.06,y,z,.14,.12,3.21);
     part('cargoSteel',x,y+.39,z,.12,.56,2.96);
     part('cargoAmber',x-side*.069,y+.52,z-.72,.025,.092,.32);
    }
   }
  }
  for(const x of [-3.84,3.84])part('cargoSteel',x,2.25,-15.58,.26,4.51,.49);
  cargoSignal=M(0xf7a548,.50,.88);
  box(0,4.47,-15.57,6.62,.095,.15,cargoSignal).name='cargo-gantry-status';
  if(gate){gate.material=palette.cargoSteel;gate.name='cargo-lock';}
  cargoPanel=box(0,2.26,-15.66,6.67,.098,.25,palette.cargoAmber);
 }
 if(zero){
  Object.assign(palette,{zeroSteel:M(0x5b6d6c,.61,0,wallMap),zeroBlack:M(0x243638,.86),zeroA:M(0xe4aa67,.50,.84),zeroB:M(0x7adac3,.50,.84)});
  for(const side of [-1,1]){
   const tag=side<0?'zeroA':'zeroB';
   for(let z=4;z>=-39;z-=4){
    const x=(z>-19?8.3:3.55)*side;
    part('zeroBlack',x,5.18,z,3.15,.22,1.3);
    part('zeroSteel',x,5.03,z,2.75,.12,1.18);
    part(tag,x,4.955,z,2.49,.045,.58);
    part('zeroSteel',x,.008,z,.18,.013,1.22);part(tag,x,.021,z,.090,.012,.94);
   }
   for(let n=0;n<10;n++){
    part('zeroSteel',side*2.7,2.42,-7.3-n*.98,.15,4.84,.13);
    part(tag,side*2.8,2.18,-7.3-n*.98,.061,.14,.07);
   }
  }
  for(const z of [-4.3,-23.65,-33.5]){
   part('zeroSteel',0,5.05,z,15,.39,.68);
   part('zeroBlack',0,4.81,z,14.4,.15,.55);
  }
  zeroDoorLamp=M(0xe2a266,.5,.75);
  box(0,4.69,-24.60,6.1,.10,.08,zeroDoorLamp).name='zero-interlock-lamp';
  if(gate){gate.material=palette.zeroSteel;gate.name='zero-interlock-door';}
 }
 if(six){
  Object.assign(palette,{sixGraphite:M(0x26373e,.61,.16),sixMetal:M(0x617b7c,.53,.1,wallMap),sixAmber:M(0xfab169,.51,.89),sixCyan:M(0x79e8cf,.51,.89),sixGlass:M(0x245d5c,.32,.18)});
  for(const side of [-1,1]){
   const accent=side<0?'sixAmber':'sixCyan';
   for(const z of [1,-4,-9,-14,-19,-24]){
    const x=side*5.4;
    part('sixGraphite',x,4.73,z,4.5,.20,1.10);
    part(accent,x,4.61,z,3.68,.041,.19);
    part('sixGraphite',side*4.4,.015,z,.25,.020,2.32);
    part(accent,side*4.4,.029,z,.077,.014,1.73);
   }
   for(const z of [-5.0,-7.2,-9.4,-11.6,-13.8,-16]){
    const x=side*2.56;
    part('sixGraphite',x,2.17,z,.18,4.31,.24);
    part('sixMetal',x+side*.054,2.36,z,.14,2.25,1.45);
    part('sixGlass',x+side*.145,2.37,z,.048,1.31,1.21);
    part(accent,x+side*.177,2.69,z,.033,.098,.93);
   }
   part('sixGraphite',side*2.5,3.65,-9.95,.47,.44,13.15);
   part('sixMetal',side*2.76,3.65,-9.95,.19,.26,12.95);
  }
  for(const z of [3,-18.0,-25.5]){
   part('sixMetal',0,4.61,z,25.30,.26,.45);
   part('sixGraphite',0,4.40,z,12.6,.18,.22);
  }
 }
 if(vault){
  Object.assign(palette,{vaultTrim:M(0x687785,.68,0,wallMap),vaultBlack:M(0x17222d,.82),vaultAmber:M(0xffad6a,.52,.78),vaultTeal:M(0x81daca,.53,.85)});
  for(const s of [-1,1]){
   for(let z=6;z>-53;z-=5){
    part('vaultTrim',s*10.4,5.47,z,6.8,.12,1.56);
    part(s<0?'vaultTeal':'vaultAmber',s*10.4,5.387,z,4.2,.045,.36);
    part('vaultTrim',s*6.7,.009,z,.09,.014,2.8);
   }
   for(let i=0;i<15;i++){
    const z=-32+i*1.1;
    part('vaultTrim',s*4.29,2.7,z,.07,4.45,.68);
    part('vaultBlack',s*4.36,3.09,z,.065,1.77,.5);
    if(i%3!==1)part(s<0?'vaultTeal':'vaultAmber',s*4.41,3.62,z,.034,.052,.23);
   }
  }
 }
 if(city){
  Object.assign(palette,{cityAsphalt:M(0x424952,.91,0,floorMap),cityTrim:M(0x555565,.68,0,wallMap),cityGlass:M(0x172c3c,.5),cityAmber:M(0xb67540,.65,.52),cityIce:M(0x74b9c7,.53,.45)});
  part('cityAsphalt',0,.001,-37,6.6,.012,103);
  part('cityAsphalt',-20,.001,-37,5.5,.012,96);
  part('cityAsphalt',20,.001,-37,5.5,.012,96);
  for(let z=6;z>-85;z-=5)part('cityTrim',0,.013,z,.095,.01,1.67);
  // Give the landing two visible branches before the first block. The
  // chevrons are surface markings, not blockers or a forced objective route.
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){
    const x=s*(2.5+i*1.35),z=1.97-i*.23,paint=s<0?'cityIce':'cityAmber';
    for(const d of [-1,1])part(paint,x,.016,z+d*.195,.093,.003,.46,d*s*.66);
   }
  }
  for(const [i,b] of g.walls.slice(4).entries()){
   for(const s of [-1,1]){
    const front=b.z+s*(b.d/2+.055);
    part('cityTrim',b.x,b.h-.42,front,b.w,.48,.105);
    for(let k=0;k<3;k++){
     const x=b.x+(k-1)*b.w*.24;
     for(let y=2.65;y<b.h-.9;y+=2.25){
      part('cityGlass',x,y,front,b.w*.18,.75,.10);
      if((i+k+Math.round(y)+s)%5===0)part(i%2?'cityIce':'cityAmber',x,y,front+s*.058,b.w*.12,.39,.012);
     }
    }
   }
  }
  // Wall-mounted fixtures cast decorative baked pools. No extra point lights
  // or geometry at player height, including on the mobile preset.
  const [lo,hi,n,s]=g.bounds,w=hi-lo,d=s-n,paint=doc.createElement('canvas');
  paint.width=paint.height=256;const ctx=paint.getContext('2d');
  function paintPool(x,z,size,rgb){
   const u=(x-lo)*256/w,y=(z-n)*256/d,r=size*256/w;
   const fade=ctx.createRadialGradient(u,y,1,u,y,r);
   fade.addColorStop(0,'rgba('+rgb+',.93)');
   fade.addColorStop(.38,'rgba('+rgb+',.39)');
   fade.addColorStop(1,'rgba('+rgb+',0)');
   ctx.fillStyle=fade;ctx.fillRect(u-r,y-r,r*2,r*2);
  }
  for(const b of g.walls.slice(4).filter(o=>Math.abs(o.x)<12)){
   const side=Math.sign(b.x),face=b.x-side*b.w/2;
   for(const dz of [-b.d*.25,b.d*.26]){
    const z=b.z+dz,x=face-side*.25;
    part('cityTrim',face-side*.12,3.4,z,.24,.37,1.38);
    part('cityTrim',x,3.32,z,.25,.22,1.25);
    part(side<0?'cityAmber':'cityIce',x-side*.098,3.22,z,.09,.061,1.03);
    paintPool(face-side*1.5,z,6,side<0?'255,134,67':'91,176,212');
   }
  }
  // The near blocks are the player's first sightline from the portal. Give
  // their south fronts real relief above head height, not walkable obstacles.
  const approachWalls=g.walls.slice(4).filter(b=>b.z<7&&b.z>-40&&Math.abs(b.x)<15);
  for(const b of approachWalls){
   const f=b.z+b.d/2, sign=Math.sign(b.x),accent=sign<0?'cityAmber':'cityIce';
   part('cityGlass',b.x,3.83,f+.082,b.w-.32,3.04,.13);
   part('cityTrim',b.x,5.41,f+.17,b.w-.10,.27,.25);
   part('cityTrim',b.x,2.38,f+.15,b.w-.09,.25,.23);
   for(let j=0;j<5;j++){
    const x=b.x+(j-2)*(b.w-.5)/5;
    part('cityTrim',x,3.91,f+.18,.17,2.90,.24);
    part('cityIce',x-.09,4.90,f+.19,.024,.82,.055);
    part('cityTrim',x+b.w*.071,3.75,f+.203,b.w*.132,.62,.13);
    for(let k=0;k<4;k++)part('cityGlass',x+b.w*.071,3.52+k*.134,f+.275,b.w*.115,.041,.018);
   }
   for(const side of [-1,1]){
    const x=b.x+side*b.w*.30;
    part('cityTrim',x,3.18,f+.24,1.42,.235,.36);
    part(accent,x,3.05,f+.36,1.16,.045,.089);
    paintPool(x,f+1.4,4.7,sign<0?'248,139,71':'97,183,224');
   }
  }
  // One baked wall wash material per temperature, four quads maximum.
  const wallWash=(tint)=>{
   const a=doc.createElement('canvas');a.width=a.height=96;const c=a.getContext('2d');
   const fade=c.createRadialGradient(48,21,0,48,21,49);
   fade.addColorStop(0,'rgba('+tint+',.74)');fade.addColorStop(.4,'rgba('+tint+',.36)');
   fade.addColorStop(1,'rgba('+tint+',0)');c.fillStyle=fade;c.fillRect(0,0,96,96);
   const tex=hold(new T.CanvasTexture(a));tex.encoding=T.sRGBEncoding;
   return hold(new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.73,depthWrite:false,blending:T.AdditiveBlending}));
  };
  if(approachWalls.length){
   const washGeo=hold(new T.PlaneGeometry(3.2,2.83));
   const warmWash=wallWash('242,133,64'),coldWash=wallWash('79,166,224');
   for(const b of approachWalls.slice(0,2))for(const side of [-1,1]){
    const wash=new T.Mesh(washGeo,b.x<0?warmWash:coldWash);
    wash.name='city:arrival-wall-wash';
    wash.position.set(b.x+side*b.w*.30,1.94,b.z+b.d/2+.198);scene.add(wash);
   }
  }
  for(const [x,z,rgb] of [[-19.5,-9.86,'100,185,224'],[25,-37,'114,201,163'],[0,-65,'217,132,74'],[32,-79,'240,153,77']])paintPool(x,z,5,rgb);
  for(const name of ['cityStamp','cityLog']){
   const [x,z]=g.targets[name];paintPool(x,z,4.2,'221,144,71');
  }
  for(const name of oxygenPost){
   const [x,z]=g.targets[name];paintPool(x,z,4.35,name==='cityOxWarm'?'219,142,79':'82,173,210');
  }
  for(const [x,z] of [[31.4,-35.3],[36.2,-40.7],[29.6,-40.4]])paintPool(x,z,5.6,'110,216,157');
  Object.assign(palette,{
   gardenMetal:M(0x678575,.58,0,wallMap),gardenSoil:M(0x51412e,.92),gardenLine:M(0x183e3c,.56),
   gardenGrow:M(0x9fe5b4,.42,1.10),gardenReady:M(0xe4ac61,.49,.54),
   oxygenBlue:M(0x6da6b8,.32,.30),oxygenWarm:M(0xcf8e5c,.45,.28),oxygenBeam:M(0xefb463,.53,.42)
  });
  const [west,east]=cityGardenBeds.map(o=>o.x),cx=(west+east)/2;
  for(const b of cityGardenBeds){
   part('cityTrim',b.x,.32,b.z,b.w,.63,b.d);
   part('gardenSoil',b.x,.661,b.z,b.w-.21,.055,b.d-.27);
   for(const s of [-1,1]){
    part('gardenMetal',b.x+s*(b.w/2-.053),.703,b.z,.106,.174,b.d);
    part('gardenMetal',b.x,.703,b.z+s*(b.d/2-.066),b.w-.18,.174,.132);
    part('gardenLine',b.x+s*.19,.716,b.z,.058,.050,b.d-.31);
   }
   for(const z of [-40.95,-35.95]){
    part('gardenMetal',b.x,2.13,z,.16,2.91,.16);
    part('cityTrim',b.x,.86,z,.31,.36,.33);
   }
   part('cityTrim',b.x,3.54,b.z,.23,.23,5.1);
   part('gardenGrow',b.x,3.405,b.z,.18,.044,4.7);
  }
  for(const z of [-40.95,-35.95]){
   part('gardenMetal',cx,3.58,z,east-west+.23,.22,.24);
   part('cityTrim',cx,3.699,z,east-west+.52,.108,.52);
  }
  for(let i=0;i<8;i++){
   const z=-40.80+i*.67;
   part('gardenMetal',cx,3.738,z,4.12,.045,.30);
   part('gardenLine',cx,.029,z,.10,.011,.44);
  }
  // Plants are opaque geometry, one fixed draw for both raised rows.
  const leaves=hold(leafMesh(T,false)),leafMaterial=hold(new T.MeshStandardMaterial({color:0x84b974,vertexColors:true,side:T.DoubleSide,roughness:.88,emissive:0x25472f,emissiveIntensity:.23}));
  const seedlings=hold(new T.InstancedMesh(leaves,leafMaterial,28));seedlings.name='city-garden-plants';
  let slot=0;
  for(const b of cityGardenBeds)for(let k=0;k<14;k++){
   const h=.55+(k*17%19)*.023;
   v.position.set(b.x+(k%2?-.24:.24),.686,b.z-2.65+k*.404);v.rotation.set(0,k*2.39,0);v.scale.setScalar(h);v.updateMatrix();seedlings.setMatrixAt(slot++,v.matrix);
  }
  scene.add(seedlings);
  const baked=hold(new T.CanvasTexture(paint));baked.encoding=T.sRGBEncoding;
  const deckLight=new T.Mesh(hold(new T.PlaneGeometry(w,d)),hold(new T.MeshBasicMaterial({map:baked,transparent:true,opacity:.53,depthWrite:false,blending:T.AdditiveBlending})));
  deckLight.name='city-baked-streetlight';deckLight.rotation.x=-Math.PI*.5;deckLight.position.set(0,.023,(s+n)*.5);scene.add(deckLight);
 }
 const lav=base?.014:.022;
 for(let z=6;!base&&z>(dome?-60:relay?-49:edge?-55:mark?-58:-86);z-=6){
  const half=base?18:dome?25:relay?19:edge?21:mark?20:40;
  for(const s of [-1,1]){
   part('rail',s*(half-.8),2.13,z,.30,4.24,.47);
   part('edge',s*(half-1.08),2,z,.17,3.8,.21);
   part('teal',s*(half-1.05),3.7,z,.14,.12,.58);
   part('dim',s*(base?5.3:14),.026,z,3.6,.035,.68);
   part(raid?(z>-20?'red':z>-44?'violet':'blue'):z%3?'teal':'amber',s*(base?3.8:5.3),lav,z,.10,.018,1.8);

  }
 }
 if(mark){
  const walnut=M(0x352c27,.68),steel=M(0x857f70,.4),copper=M(0x8e563e,.54),cyan=M(0x65bdcf,.36,.68),glow=M(0xe89a54,.4,.95);
  Object.assign(palette,{markSteel:steel,markCopper:copper,markCoal:walnut,markGlow:glow,markCyan:cyan});
  shell('mark-service-roof',0,7.65,-24.5,42,.35,67,wallMat);
  for(const z of [1,-7,-15,-23,-31,-39,-47,-55]){
   part('markCoal',0,6.74,z,40,.47,.93);part('markSteel',0,6.51,z,39,.15,.67);
   part(z<-35?'markCyan':'markGlow',0,6.38,z,2.5,.12,.24);
   for(const side of [-1,1]){
    part('markCopper',side*5.2,5.33,z,.21,.27,7.9);part('markCoal',side*5.2,5.34,z,.39,.42,.30);
    part('markSteel',side*3.78,.035,z,.11,.045,7.8);
    for(let k=0;k<5;k++)part('markCoal',side*4.15,.018,z+(k-2)*.29,.55,.027,.09);
   }
  }
  const tankBody=hold(new T.CylinderGeometry(1.52,1.36,5.35,24)), tankCollar=hold(new T.CylinderGeometry(1.59,1.59,.16,24)), tankCap=hold(new T.SphereGeometry(1.48,24,12,0,2*Math.PI,0,Math.PI/2));
  const tankPart=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);scene.add(m);return m;};
  for(const [x,z] of [[-9.3,-42.65],[-9.3,-45.25],[9.3,-42.65],[9.3,-45.25],[-13,-49.5],[13,-49.5]]){
   const tank=tankPart(tankBody,steel,x,2.67,z);tank.name='mark-pressure-column';
   tankPart(tankCap,copper,x,5.22,z).scale.y=.48;
   for(const y of [.3,1.26,2.1,4.84])tankPart(tankCollar,walnut,x,y,z);
   part('markCopper',x+.8,2.7,z+1.3,.13,4.8,.18);
   part('markCyan',x-.38,3.10,z+1.46,.11,1.05,.044);
  }
  for(const side of [-1,1]){
   part('markSteel',side*5.65,2.58,-34.5,.28,5.12,.6);
   part('markGlow',side*5.37,2.15,-34.61,.077,3.37,.14);
  }
  part('markCoal',0,5.25,-34.8,12.1,.54,.75);
  part('markSteel',0,5.20,-34.35,11.8,.11,.17);
  const berth=new T.Group();berth.name='mark-rescue-capsule';berth.position.set(0,0,-52.4);scene.add(berth);
  const panel=(x,y,z,w,h,d,m)=>{const q=new T.Mesh(matbox,m);q.position.set(x,y,z);q.scale.set(w,h,d);berth.add(q);return q;};
  panel(0,.22,0,4.4,.44,3.1,walnut);
  panel(0,1.40,-.4,3.4,2.0,1.6,steel);
  panel(0,2.55,-.17,3.55,.32,1.52,walnut);
  panel(0,1.7,.435,2.55,1.18,.08,walnut);
  markGlass=M(0x406477,.25,.40);
  for(const x of [-.75,0,.75])panel(x,1.75,.486,.68,.83,.021,markGlass);
  for(const x of [-1.55,1.55])panel(x,1.41,.53,.18,1.87,.25,copper);
  markLamp=M(0xe79559,.37,.66);panel(0,2.52,.65,.93,.078,.063,markLamp);
  for(const x of [-1.7,1.7]){panel(x,.48,.85,.23,.28,1.15,steel);panel(x,.64,1.21,.27,.025,.46,cyan);}
  for(const [x,y,z,col,power] of [[0,4.6,-5,0xfbb788,1.17],[-10,3.3,-9,0xf4a363,1.23],[10,4.1,-21.5,0x85c7db,1.19],[0,4.2,-51,0x6ec6e2,1.27]]){
   const light=new T.PointLight(col,power,11,1.8);light.position.set(x,y,z);scene.add(light);
  }
 }
 if(base){
  // Build from the room's actual interior faces; the side bays and portal
  // casing have separate spans so free-standing furniture never cuts through them.
  Object.assign(palette,{
   baseBulk:M(0x39434e,.59,0,wallMap),baseMetal:M(0x727e86,.53,0,wallMap),
   baseSeal:M(0x172029,.81),baseOrange:M(0xb56f36,.53,.17),
   baseBlue:M(0xa6dcf2,.36,1.1),baseDust:M(0x7c7161,.81)
  });
  palette.baseMetal.metalness=.38;palette.baseBulk.metalness=.24;
  const [map,relief]=deckMaps(T,doc,hold);
  const deck=M(0x9eabb1,.75,0,map);deck.metalness=.37;matProfiles.push([deck,[map,relief],.026]);
  const apron=new T.Mesh(hold(new T.PlaneGeometry(7.35,28.8)),deck);
  apron.name='base-tread-apron';apron.rotation.x=-Math.PI*.5;apron.position.set(0,.008,.6);scene.add(apron);

  // Ribbed roof trusses frame the view from the entry without standing in the aisle.
  for(const z of [12.7,6.6,.5,-5.6,-11.7]){
   part('baseBulk',0,4.89,z,36.9,.48,.73);
   part('baseMetal',0,4.63,z,34.9,.12,.94);
   for(const s of [-1,1]){
    part('baseBulk',s*18.20,2.43,z,.57,4.84,.82);
    part('baseMetal',s*17.89,2.56,z,.08,4.14,.65);
    part('baseMetal',s*17.39,4.13,z,.43,1.48,.57,0,-s*.68);
    part('baseSeal',s*5.75,4.57,z,2.58,.19,.66);
    part(s*z>0?'baseBlue':'baseOrange',s*5.75,4.459,z,2.06,.039,.25);
    part('baseOrange',s*3.79,.025,z,.11,.028,1.83);
    for(let k=0;k<3;k++){
     part('baseDust',s*3.98,.018,z+(k-1)*.19,.20,.019,.064,.53*s);
    }
   }
  }

  // The first gantry carries a pair of recessed lane lamps.  Their casings
  // meet the entry beam on its south face; nothing hangs at player height.
  for(const s of [-1,1]){
   const x=s*2.52;
   part('baseBulk',x,4.73,13.20,2.38,.29,.27);
   part('baseMetal',x,4.76,13.39,2.19,.09,.11);
   part('baseMetal',x,4.61,13.39,2.19,.05,.11);
   part('baseSeal',x,4.685,13.386,2.08,.099,.075);
   for(const tip of [-1,1]){
    part('baseMetal',x+tip*1.14,4.685,13.386,.09,.10,.10);
    part('baseSeal',s*3.39,.012,11.38+tip*.69,.34,.007,.21);
   }
   for(let i=0;i<5;i++){
    part(s===-1?'baseBlue':'baseOrange',x+(i-2)*.37,4.685,13.43,.30,.043,.012);
    part(i%2?'baseDust':'baseOrange',s*3.39,.013,10.96+i*.21,.30,.006,.064,-s*.55);
   }
  }

  // Individually framed equipment bays. The side backups
  // at z=9 are solid: low equipment is placed away from those volumes.
  for(const s of [-1,1]){
   for(const z of [-13.1,-7.2,1.9,8.3,15]){
    part('baseSeal',s*18.61,2.55,z,.194,2.65,4.18);
    part('baseBulk',s*18.49,2.56,z,.085,2.51,3.98);
    for(const end of [-1,1])part('baseMetal',s*18.40,2.55,z+end*1.94,.12,2.45,.13);
    for(const height of [1.31,3.78])part('baseMetal',s*18.40,height,z,.13,.12,3.96);
    for(let k=0;k<8;k++)part('baseMetal',s*18.414,2.17+k*.17,z-.95,.09,.062,1.54);
    part(s<0?'baseBlue':'baseOrange',s*18.335,3.11,z+.77,.034,.076,1.22);
    part('baseSeal',s*18.36,2.51,z+.95,.15,.72,.79);
    part('baseMetal',s*18.255,2.51,z+.95,.06,.47,.61);
    for(let k=0;k<3;k++)part(k===0?'teal':'baseSeal',s*18.22,2.62-k*.11,z+.94,.02,.037,.29);
   }
   // Conduits above the partitions; intentional runs are mounted at designed joints.
   const pipe=hold(new T.CylinderGeometry(.122,.122,30,12));
   for(const [y,color,depth] of [[4.19,'copper',18],[4.20,'baseBulk',17.68]]){
    const run=new T.Mesh(pipe,palette[color]);run.rotation.x=Math.PI*.5;run.position.set(s*depth,y,-.22);scene.add(run);
   }
   for(const z of [-14,-9,-3,3,9,14]){
    part('baseSeal',s*17.85,4.19,z,.58,.36,.21);
    part('baseMetal',s*17.85,4.42,z,.17,.32,.17);
   }
   // Portal buttresses sit behind the ring, with the cables and diffusers visible from the apron.
   part('baseBulk',s*3.88,2.10,-15.57,1.02,4.16,1.63);
   part('baseSeal',s*4.03,.24,-15.47,1.48,.45,2.1);
   part('baseMetal',s*3.84,2.23,-14.72,.67,3.5,.105);
   part('baseSeal',s*3.84,2.88,-14.648,.49,.91,.046);
   part('baseOrange',s*3.84,2.94,-14.609,.15,.57,.023);
   for(let j=0;j<7;j++)part('baseSeal',s*3.84,1.11+j*.096,-14.652,.48,.044,.032);
   part('baseBulk',s*7.78,2.17,-17.43,5.28,4.22,.49);
   part('baseMetal',s*7.78,2.16,-17.12,4.96,3.97,.16);
   part('baseSeal',s*7.78,2.04,-17.026,4.57,2.91,.079);
   for(let k=0;k<5;k++)part('baseBulk',s*7.78,.82+k*.115,-16.966,4.17,.049,.112);
   part(s<0?'baseBlue':'baseOrange',s*7.77,3.52,-16.969,4.05,.072,.08);
   part('baseMetal',s*7.78,3.05,-16.953,3.91,.094,.116);
   part('baseMetal',s*7.78,1.55,-16.953,3.91,.094,.116);
   for(const end of [-1,1])part('baseMetal',s*7.78+end*1.98,2.30,-16.953,.093,1.60,.116);
  }
  part('baseBulk',0,4.75,-15.85,9.0,.48,1.36);
  // Leave a clear recess for the offset portal plaque instead of running the
  // raised front strip through its face.
  part('baseMetal',-1.3975,4.63,-15.097,5.835,.19,.14);
  part('baseMetal',4.1025,4.63,-15.097,.425,.19,.14);
  part('baseBlue',0,4.44,-15.14,5.17,.048,.102);
  // Distinct covers on the existing collision shapes; no additional obstructions.
  for(const b of g.walls.slice(4)){
   for(const d of [-1,1]){
    const surface=b.z+d*(b.d/2+.031);
    part('baseBulk',b.x,b.h*.57,surface,b.w-.12,b.h*.67,.054);
    part('baseMetal',b.x,b.h-.23,surface+d*.037,b.w-.22,.10,.07);
    for(let i=1;i<4;i++)part('baseSeal',b.x+(i-2)*(b.w*.22),b.h*.41,surface+d*.032,.047,b.h*.345,.043);
   }
  }
  // Recessed equipment and storage give each laboratory station its own silhouette.
  // Fit every part inside its existing collision footprint, and reuse the hall batches.
  const labStations=[
   ['mix',.67,.135,1.66,.66,'baseOrange',7,.22],
   ['osmosis',.62,.12,1.24,.66,'baseBlue',4,0],
   ['microscope',.60,.075,1.06,.57,'baseBlue',3,.305],
   ['books',.47,.22,1.62,.45,'baseOrange',2,.22]
  ];
  for(const [id,depth,zOffset,width,height,accent,slots,footBase] of labStations){
   const [x,z]=g.targets[id],face=z+zOffset+depth/2, bottom=.31;
   const y=bottom+height/2;
   part('baseBulk',x,y,z+zOffset,width,height,depth);
   for(const end of [-1,1])part('baseSeal',x+end*width*.34,(bottom+footBase)/2,z+zOffset,.16,bottom-footBase,depth*.72);
   part('baseSeal',x,y,face+.012,width-.09,height-.066,.024);
   for(const end of [-1,1]){
    part('baseMetal',x+end*(width/2-.063),y,face+.029,.046,height-.10,.021);
    part('baseMetal',x,y+end*(height/2-.060),face+.030,width-.18,.032,.024);
   }
   if(id==='books'){
    for(const side of [-1,1]){
     part('baseMetal',x+side*.37,y,face+.032,.69,.22,.022);
     part('baseSeal',x+side*.37,y+.038,face+.052,.29,.045,.02);
    }
   }else{
    const bank=width*.57;
    for(let i=0;i<slots;i++){
     const dw=bank/slots;
     part('baseMetal',x-width*.375+(i+.5)*dw,y-.03,face+.032,dw*.65,height*.33,.023);
    }
    part(accent,x+width*.284,y+.055,face+.031,width*.131,.046,.017);
   }
  }
 }
 if(raid){
  const lamps=['red','red','red','red'];
  const glint=M(0xccecff,.35,1.10),casing=M(0xa6b8bf,.50,0,wallMap);
  palette.hangarSafe=glint;palette.hangarPanel=casing;
  // Echo the medbay's cold guide strips and bright alloy trims. They remain readable
  // when the main lights run red, and only exist as overlays on existing walkable deck.
  for(const z of [-5.5,-11.6,-17.5])for(const side of [-1,1]){
   part('rail',side*2.85,.012,z,.21,.019,3.54);
   part('hangarPanel',side*2.85,.025,z,.151,.02,3.40);
   part('hangarSafe',side*2.85,.038,z,.055,.012,3.21);
   part('hangarPanel',side*3.23,5.22,z,2.1,.10,.55);
   part('hangarSafe',side*3.23,5.151,z,1.91,.039,.36);
  }
  for(const [x,z] of gantries)for(const side of [-1,1]){
   part('hangarPanel',x+side*15.51,4.62,z,.082,2.66,.61);
   part('hangarSafe',x+side*15.57,4.42,z,.022,1.32,.081);
  }
  // The vacuum-facing bay is a sealed pressure bulkhead, not a fake doorway.
  const sb=sealedBay,fx=sb.x-sb.w/2;
  box(fx-.061,2.52,sb.z,.122,4.52,6.43,palette.steel).name='hangar-sealed-bay-shutter';
  for(let i=0;i<11;i++)box(fx-.142,.6+i*.37,sb.z,.078,.078,6.13,palette.rail);
  for(const z of [sb.z-3.32,sb.z+3.32]){
   box(fx-.13,2.58,z,.29,5.11,.26,palette.rail);
   for(let i=0;i<5;i++){
    const brace=box(fx-.294,.69+i*.68,z,.042,.50,.23,palette.paint);brace.rotation.x=.41;
   }
  }
  const seal=doc.createElement('canvas');seal.width=512;seal.height=128;
  const sealInk=seal.getContext('2d');sealInk.fillStyle='#24282b';sealInk.fillRect(0,0,512,128);
  sealInk.fillStyle='#ffc080';sealInk.font='bold 40px monospace';sealInk.textAlign='center';sealInk.fillText('ВАКУУМ · ЗАКРЫТО',256,81);
  const sealTex=hold(new T.CanvasTexture(seal));sealTex.encoding=T.sRGBEncoding;
  const notice=new T.Mesh(hold(new T.PlaneGeometry(3.41,.84)),hold(new T.MeshBasicMaterial({map:sealTex})));
  notice.name='hangar-sealed-bay-notice';notice.rotation.y=-Math.PI*.5;notice.position.set(fx-.212,4.52,sb.z);scene.add(notice);
  // Large suspended navigation insignia, legible independently of the HUD.
  const marker=new T.Group();marker.name='hangar-twin-chevron';marker.position.set(0,5.08,-18.48);scene.add(marker);
  function blade(w,h,d,x,y,z,rz,mat,name){
   const b=new T.Mesh(matbox,mat);b.name=name;b.scale.set(w,h,d);b.position.set(x,y,z);b.rotation.z=rz;marker.add(b);return b;
  }
  for(const side of [-1,1]){
   blade(.19,1.58,.27,side*.95,.57,0,side*-.42,palette.rail,'hangar-chevron-suspension');
   blade(1.48,.26,.28,side*.59,.05,0,side*.62,palette.rail,'hangar-chevron-frame');
   blade(1.33,.115,.11,side*.56,.055,.17,side*.62,palette.white,'hangar-chevron-light');
   blade(1.04,.17,.22,side*.42,-.49,0,side*.62,palette.steel,'hangar-chevron-frame');
   blade(.93,.083,.11,side*.40,-.48,.142,side*.62,palette.blue,'hangar-chevron-light');
  }
  blade(.14,.08,.28,0,-.8,0,0,palette.white,'hangar-chevron-pivot');
  const cb=calibrationBay;
  shell('hangar-calibration-room-roof',(cb.x0+cb.x1)/2,cb.h+.12,(cb.z0+cb.z1)/2,cb.x1-cb.x0,.24,cb.z1-cb.z0,wallMat);
  box(cb.x1,cb.h-.2,(cb.door0+cb.door1)/2,.37,.45,cb.door1-cb.door0,palette.steel).name='hangar-calibration-lintel';
  box(cb.x1+.153,cb.h-.37,(cb.door0+cb.door1)/2,.033,.08,2.52,palette.blue).name='hangar-calibration-entry';
  for(let i=0;i<5;i++){
   box(cb.x1+.42,.012,(cb.door0+cb.door1)/2+(i-2)*.46,1.07,.022,.18,palette.paint);
  }
  const returnX=(cb.exit0+cb.exit1)/2,returnW=cb.exit1-cb.exit0;
  box(returnX,cb.h-.27,cb.z1,returnW,.54,.39,palette.steel).name='hangar-calibration-return-frame';
  box(returnX,cb.h-.54,cb.z1,returnW-.25,.07,.29,palette.white);
  for(const x of [cb.exit0,cb.exit1])box(x,1.56,cb.z1,.20,3.10,.37,palette.rail);
  for(const d of [-1,1]){
   const returnBadge=doc.createElement('canvas');returnBadge.width=512;returnBadge.height=128;
   const ink=returnBadge.getContext('2d');ink.fillStyle='#19282d';ink.fillRect(0,0,512,128);
   ink.fillStyle='#c2e9eb';ink.font='bold 43px monospace';ink.textAlign='center';ink.fillText(d<0?'К ПОСАДКЕ':'КАЛИБРОВКА',256,78);
   const tex=hold(new T.CanvasTexture(returnBadge));tex.encoding=T.sRGBEncoding;
   const sign=new T.Mesh(hold(new T.PlaneGeometry(2.07,.47)),hold(new T.MeshBasicMaterial({map:tex})));
   sign.name='hangar-calibration-return-sign';sign.position.set(returnX,cb.h-.27,cb.z1+d*.207);sign.rotation.y=d<0?Math.PI:0;scene.add(sign);
  }
  for(const z of [-2.15,-3.18,-4.18])for(const x of [returnX-.60,returnX+.60])box(x,.013,z,.067,.024,.72,palette.blue);
  for(const z of [-5.5,-8.7]){
   box(-34.3,3.35,z,4.07,.23,.27,palette.steel);
   box(-34.3,3.21,z,3.81,.06,.18,palette.white);
  }
  // The main and optional left branches were visually ambiguous at arrival.
  // Lead with the actual objective landmark, not the contents of the side room.
  const westBoard=doc.createElement('canvas');westBoard.width=640;westBoard.height=146;
  const guideInk=westBoard.getContext('2d');guideInk.fillStyle='#192329';guideInk.fillRect(0,0,640,146);
  guideInk.fillStyle='#ffcb85';guideInk.font='bold 61px sans-serif';guideInk.fillText('←  ЗАПАДНЫЙ ШЛЮЗ',26,76);
  guideInk.fillStyle='#ddedf0';guideInk.font='27px sans-serif';guideInk.fillText('ОТ ПОСАДКИ  /  ПО ЖЁЛТОЙ ЛИНИИ',33,124);
  const westMap=hold(new T.CanvasTexture(westBoard));westMap.encoding=T.sRGBEncoding;
  const westSign=new T.Mesh(hold(new T.PlaneGeometry(3.76,.86)),hold(new T.MeshBasicMaterial({map:westMap})));
  westSign.name='hangar-west-first-wayfinding';westSign.position.set(-1.3,4.52,-2.61);scene.add(westSign);
  box(-1.3,4.52,-2.68,3.83,.91,.10,palette.rail);
  for(const x of [-2.87,.27])box(x,5.04,-2.68,.083,.46,.12,palette.steel);
  // Paint lies alongside the route; movement doesn't need the indicator setting.
  for(const [x,z,r] of [[-1.6,2.4,.78],[-3.9,.76,1.14],[-6.3,-.48,1.08],[-8.55,-1.12,1.39],[-11.09,-3.39,.86],[-14.14,-5.20,1.31],[-16.26,-6.41,.84]]){
   const line=box(x,.038,z,.12,.021,1.27,palette.paint);line.name='hangar-first-west-dash';line.rotation.y=r;
  }
  const [deckColor,deckHeight]=deckMaps(T,doc,hold);
  const deckMat=hold(new T.MeshStandardMaterial({map:deckColor,bumpMap:deckHeight,bumpScale:.035,roughness:.71,metalness:.37,color:0xb6b8bf}));
  arrivalDeck=new T.Mesh(hold(new T.PlaneGeometry(7.5,21)),deckMat);
  arrivalDeck.name='raid-arrival-tread';arrivalDeck.rotation.x=-Math.PI*.5;arrivalDeck.position.set(0,.006,-5.7);scene.add(arrivalDeck);
  palette.guidePaint=M(0xb19369,.76,.14);
  palette.scuffed=M(0x54606b,.55,0,wallMap);
  const a=g.section,center=(a.x0+a.x1)*.5,width=a.x1-a.x0;
  // Flat deck and exact ramp planes share coordinates with floorAt().
  for(const [z0,z1] of [[a.north,a.northDeck],[a.northDeck,a.southDeck],[a.southDeck,a.south]]){
   const h0=floorAt(g,center,z0),h1=floorAt(g,center,z1),angle=-Math.atan2(h1-h0,z1-z0),length=Math.hypot(h1-h0,z1-z0);
   const p=new T.Mesh(hold(new T.PlaneGeometry(width,length)),deckMat);
   p.name='hangar-service-walk-surface';p.rotation.x=-Math.PI*.5+angle;p.position.set(center,(h0+h1)*.5,(z0+z1)*.5);scene.add(p);
   const wallGeometry=hold(new T.BufferGeometry());
   wallGeometry.setAttribute('position',new T.Float32BufferAttribute([
    a.x0,0,z0,a.x0,0,z1,a.x0,h1,z1,a.x0,h0,z0,
    a.x1,0,z1,a.x1,0,z0,a.x1,h0,z0,a.x1,h1,z1
   ],3));wallGeometry.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);wallGeometry.computeVertexNormals();
   const skirts=new T.Mesh(wallGeometry,palette.scuffed);skirts.name='hangar-service-solid-sides';scene.add(skirts);
   // End the physical guardrails at the real post. Both low toes have
   // turn-in clearance; elsewhere the top and side barrier stay continuous.
   const rz0=z0===a.north?z0+a.toe:z0,rz1=z1===a.south?z1-a.toe:z1;
   const ry0=floorAt(g,center,rz0),ry1=floorAt(g,center,rz1);
   const rl=Math.hypot(ry1-ry0,rz1-rz0);
   for(const x of [a.x0,a.x1]){
    for(const dy of [.14,1.02]){
     const rail=box(x,(ry0+ry1)*.5+dy,(rz0+rz1)*.5,.14,.12,rl,palette.guidePaint);
     rail.name='hangar-service-guardrail';rail.rotation.x=angle;
    }
    for(let i=0;i<=4;i++){
     if(i===4&&rz1===z1)continue;
     const z=rz0+(rz1-rz0)*i/4;
     box(x,floorAt(g,x,z)+.48,z,.12,.96,.12,palette.rail).name='hangar-service-post';
    }
   }
   for(let i=0;i<6;i++){
    const z=z0+(z1-z0)*(i+.5)/6;
    for(const x of [a.x0+.23,a.x1-.23]){
     const strip=box(x,floorAt(g,x,z)+.016,z,.095,.013,.46,palette.white);strip.rotation.x=angle;
    }
   }
  }
  for(const side of [-1,1]){
   part('rail',side*3.86,.02,-5.7,.26,.055,21);
   for(const z of [-14.8,-11.8,-8.8,-5.8,-2.8,.2,3.2]){
    part('guidePaint',side*3.85,.052,z,.076,.018,1.3);
    part('scuffed',side*4.06,.035,z,.22,.07,.45);
   }
   for(const z of [-8,-14])for(let i=0;i<3;i++){
    const u=side*2.83;
    part('guidePaint',u-.15,.016,z-i*.63,.075,.014,.43,.76);
    part('guidePaint',u+.15,.016,z-i*.63,.075,.014,.43,-.76);
   }
   const x=side*9.5;
   part('scuffed',x,5.73,-3,3.04,.23,.70);
   for(const j of [-2,-1,0,1,2])part('rail',x+j*.51,5.76,-2.64,.15,.13,.06);
  }
  for(const z of [a.north+.25,a.south-.25]){
   const h=floorAt(g,center,z),rise=z<a.northDeck?.373333:-.373333,angle=-Math.atan(rise);
   const shoe=box(center,h+.021,z,width-.06,.045,.51,palette.steel);
   shoe.name='hangar-service-toe-plate';shoe.rotation.x=angle;
   for(let i=0;i<8;i++){
    const rib=box(center+(i-3.5)*.49,h+.053,z,.24,.014,.28,palette.guidePaint);
    rib.rotation.x=angle;
   }
  }
  // Local wear only: low portions collect dirt and oxide, exposed corners
  // show chipping. It is not the common gray pressure-hull material.
  const wearCanvas=doc.createElement('canvas');wearCanvas.width=wearCanvas.height=192;
  const wear=wearCanvas.getContext('2d'),wash=wear.createLinearGradient(0,0,9,192);
  wash.addColorStop(0,'#8e989e');wash.addColorStop(.50,'#78838a');wash.addColorStop(.78,'#5a5c5a');wash.addColorStop(1,'#4c4540');
  wear.fillStyle=wash;wear.fillRect(0,0,192,192);
  let seed=317;const draw=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<620;i++){
   const x=draw()*192,y=192-draw()**1.8*192;
   wear.fillStyle=i%4===0?'#ab86646b':i%3===0?'#b8c2c259':'#3e2d2766';
   wear.fillRect(x,y,1+draw()*7,1+draw()*1.7);
  }
  for(const x of [3,187]){
   wear.fillStyle='#182a315e';wear.fillRect(x,2,2,188);
   wear.fillStyle='#b9c9cf65';wear.fillRect(x+2,4,1,183);
  }
  const gantryFinish=hold(new T.CanvasTexture(wearCanvas));gantryFinish.name='hangar-procedural-wear';gantryFinish.encoding=T.sRGBEncoding;
  const gantryVents=[];
  const gantryRows=[1,-5.5,-12.1,-19.9], signs=doc.createElement('canvas');signs.width=512;signs.height=80;
  const ink=signs.getContext('2d');
  for(const [i,title] of ['01  СТВОР','02  ПОДЪЁМ','03  ПУТЬ','04  СЕРВИС'].entries()){
   const x=i*128;
   ink.fillStyle='#292c2a';ink.fillRect(x,0,128,80);
   ink.fillStyle='#ba8c59';ink.fillRect(x+7,11,114,58);
   ink.fillStyle='#312720';ink.font='bold 14px monospace';ink.fillText(title,x+13,42);
   for(let j=0;j<21;j++){
    ink.fillStyle=j%2?'#60656470':'#65574c94';
    ink.fillRect(x+8+draw()*110,13+draw()*52,1+draw()*6,1+draw()*3);
   }
  }
  const signMap=hold(new T.CanvasTexture(signs));signMap.encoding=T.sRGBEncoding;
  const signPositions=[],signUV=[],signIndices=[];
  for(const [i,row] of gantryRows.entries())for(const side of [-1,1]){
   const x=side*3.76,z=row+.530,y=5.59,b=signPositions.length/3;
   signPositions.push(x-.44,y-.11,z,x+.44,y-.11,z,x-.44,y+.11,z,x+.44,y+.11,z);
   const u0=(128*i+.5)/512,u1=(128*(i+1)-.5)/512;
   signUV.push(u0,.015,u1,.015,u0,.985,u1,.985);
   signIndices.push(b,b+1,b+2,b+1,b+3,b+2);
  }
  const signGeo=hold(new T.BufferGeometry());
  signGeo.setAttribute('position',new T.Float32BufferAttribute(signPositions,3));
  signGeo.setAttribute('uv',new T.Float32BufferAttribute(signUV,2));signGeo.setIndex(signIndices);signGeo.computeVertexNormals();
  const signMesh=new T.Mesh(signGeo,hold(new T.MeshBasicMaterial({map:signMap,color:0xbbc5c6})));
  signMesh.name='hangar-service-signs';scene.add(signMesh);
  // Gantry skins and exposed utility runs: silhouettes stay outside the approach lane.
  Object.assign(palette,{hangarSkin:M(0xa1a3a2,.64,0,gantryFinish),hangarTrim:M(0x2e424c,.49),
   hangarRib:M(0x354149,.58),hangarSignal:M(0xfc963f,.53,.72),hangarCold:M(0xa5dcff,.45,1.03)});
  for(const z of gantryRows){
   const front=z+.54;
   part('hangarSkin',0,5.58,z,12.1,.68,1.04);
   part('hangarRib',0,5.17,z,8.7,.19,1.1);
   part('hangarTrim',0,5.76,front,8.7,.13,.06);
   for(const t of [-1,1]){
    const x=t*6.25;
    part('hangarSkin',x,3.06,z,.7,4.23,1.05);
    part('hangarTrim',x,2.96,front,.45,3.7,.12);
    part('hangarSkin',t*5.76,4.88,z,.83,1.73,1.06,0,t*.65);
    part('hangarTrim',t*5.68,4.79,front,.22,1.37,.09,0,t*.65);
    part('hangarRib',x,.19,z,1.12,.36,1.29);
    part('hangarRib',x,1.49,front,.55,1.09,.14);
    part('hangarSignal',x,1.48,front+.092,.22,.64,.055,0,t*.28);
    part('hangarCold',t*2.78,5.025,z,1.82,.055,.24);
    part('hangarRib',t*3.65,5.13,z,2.09,.15,.56);
    gantryVents.push({x,z:front+.065,near:null});
   }
  }
  const ventArt=doc.createElement('canvas');ventArt.width=64;ventArt.height=24;
  const ventInk=ventArt.getContext('2d');ventInk.fillStyle='#212c34';ventInk.fillRect(0,0,64,24);
  for(let i=0;i<5;i++){ventInk.fillStyle='#617580';ventInk.fillRect(3+i*12,0,5,24);}
  const ventMap=hold(new T.CanvasTexture(ventArt));ventMap.encoding=T.sRGBEncoding;
  const ventSlots=hold(new T.InstancedMesh(matbox,palette.hangarTrim,gantryVents.length*5)),
   ventImprints=hold(new T.InstancedMesh(matbox,M(0xa6a7a5,.63,0,ventMap),gantryVents.length));
  ventSlots.name='hangar-vent-detail';ventImprints.name='hangar-vent-imprints';
  ventSlots.frustumCulled=ventImprints.frustumCulled=false;
  scene.add(ventSlots,ventImprints);
  function scaleVents(x,z){
   let changed=false;
   for(const vent of gantryVents){
    const dist=Math.hypot(x-vent.x,z-vent.z);
    const near=dist<=(vent.near===true?22:vent.near===false?17:19.5);
    if(near!==vent.near){vent.near=near;changed=true;}
   }
   if(!changed)return;
   let near=0,far=0;
   v.rotation.set(0,0,0);
   for(const vent of gantryVents){
    if(vent.near)for(let k=0;k<5;k++){
     v.position.set(vent.x+(k-2)*.087,3.34,vent.z);
     v.scale.set(.035,.64,.075);v.updateMatrix();ventSlots.setMatrixAt(near++,v.matrix);
    }else{
     v.position.set(vent.x,3.34,vent.z);v.scale.set(.383,.64,.075);
     v.updateMatrix();ventImprints.setMatrixAt(far++,v.matrix);
    }
   }
   ventSlots.count=near;ventImprints.count=far;
   ventSlots.visible=near>0;ventImprints.visible=far>0;
   ventSlots.instanceMatrix.needsUpdate=ventImprints.instanceMatrix.needsUpdate=true;
  }
  hangarLod=scaleVents;scaleVents(...g.spawn);
  const utilityGeo=hold(new T.CylinderGeometry(1,1,1,12)),utility=new T.InstancedMesh(utilityGeo,palette.hangarTrim,12);
  let utilityID=0;
  for(const t of [-1,1])for(let i=0;i<3;i++){
   const x=t*(5.2+i*.32);
   v.position.set(x,6.25,-8.5);v.rotation.set(Math.PI/2,0,0);v.scale.set(.085,24.8,.085);v.updateMatrix();utility.setMatrixAt(utilityID++,v.matrix);
   v.position.set(x,6.25,-5.8);v.scale.set(.136,.22,.136);v.updateMatrix();utility.setMatrixAt(utilityID++,v.matrix);
  }
  scene.add(utility);
  const lens=hold(new T.PlaneGeometry(1,1)),fogPanels=[];
  const lensV='varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const bounce=hold(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{strength:{value:1}},
   vertexShader:lensV,fragmentShader:`
    uniform float strength; varying vec2 p;
    void main(){
     float grain=.71+.29*sin(p.y*312.+sin(p.x*77.)*4.);
     float lane=exp(-abs(p.x-.32)*37.)+exp(-abs(p.x-.68)*37.);
     float blot=sin(p.x*38.+p.y*51.)*sin(p.y*147.-p.x*17.);
     float taper=pow(sin(p.y*3.1415926),2.);
     float halo=exp(-abs(p.x-.50)*6.)*.1;
     float grid=pow(abs(sin(p.y*11.0)),7.);
     vec3 tint=mix(vec3(.18,.49,.68),vec3(.38,.53,.63),grid);
     gl_FragColor=vec4(tint,(lane*.5+halo)*taper*grain*(.78+.22*blot)*strength);
    }`}));
  const floorGleam=new T.Mesh(lens,bounce);floorGleam.rotation.x=-Math.PI*.5;floorGleam.scale.set(7.2,19.8,1);
  floorGleam.position.set(0,.011,-6.0);floorGleam.name='hangar-floor-bounce';scene.add(floorGleam);
  const shaft=hold(new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:lensV,uniforms:{level:{value:1}},fragmentShader:`
    varying vec2 p; uniform float level;
    void main(){
     float width=mix(.46,.10,p.y);
     float edge=1.-smoothstep(width*.35,width,abs(p.x-.5));
     float falloff=smoothstep(.0,.24,p.y)*(1.-smoothstep(.91,1.,p.y));
     gl_FragColor=vec4(.31,.54,.67,edge*falloff*.12*level);
    }`}));
  for(const z of [-5.5,-12.1,-17.5])for(const t of [-1,1]){
   const f=new T.Mesh(lens,shaft);f.position.set(t*2.8,2.72,z+.08);f.scale.set(3.6,4.63,1);
   f.rotation.y=t*.27;f.rotation.z=t*.12;f.name='hangar-haze-shaft';scene.add(f);fogPanels.push(f);
  }
  hangarFX={bounce,shaft,fogPanels};
  for(const z of [1.7,-8.9,-15.08]){
   part('rail',0,.015,z,7.44,.037,.13);
   part('steel',0,.041,z,7.01,.021,.053);
  }
  for(const [x,z,zone] of gantries){
   part('rail',x,6.32,z,31,.54,.91);part('steel',x,5.98,z,31,.095,.73);
   part('dim',x,5.82,z,6.8,.24,.68);part(lamps[zone],x,5.67,z,6.53,.08,.51);
   for(const side of [-1,1]){
    part('steel',x+side*11,5.45,z,5.7,.34,.52,0,side*.37);
    part('rail',x+side*15.1,4.90,z,.8,4.4,.91);
    part('paint',x+side*14.64,4.21,z,.11,1.8,.48);
    part('steel',x+side*14.17,6.65,z,2.0,.41,1.18);
    part(lamps[zone],x+side*9.5,5.82,z,2.7,.07,.29);
    part('dim',x+side*10,.001,z,5.7,.02,3.3);
    for(let i=0;i<5;i++)part('paint',x+side*10+(i-2)*.48,.013,z+.04,.21,.019,2.75,.39);
   }
  }
  for(const [x,z,w,d,h] of cargo){
   part('steel',x,h-.09,z,w+.035,.12,d+.035);
   part('paint',x,h-.22,z+d*.505,w*.90,.15,.043);
   for(const sgn of [-1,1]){
    part('steel',x+sgn*w*.42,h*.51,z+d*.505,.11,h*.91,.06);
    part('steel',x+sgn*w*.515,h*.52,z,.041,h*.87,d*.85);
    for(let i=0;i<4;i++)part('dim',x+sgn*w*.527,h*.30+i*.16,z,.04,.055,d*.73);
   }
   for(let j=0;j<4;j++)part('dim',x+(j-1.5)*.24,h*.40,z+d*.51,.13,h*.11,.03);
  }
  for(const side of [-1,1]){
   part('rail',side*6.2,6.71,-38.5,.20,.21,78);
   part('steel',side*7.9,6.68,-36.0,.12,.17,69);
  }
  const loadX=-5.4,loadZ=-28.05;
  part('paint',loadX,6.48,loadZ,3.2,.37,1.55);
  part('steel',loadX,5.10,loadZ,.10,2.50,.11);
  part('steel',loadX+.30,4.11,loadZ,.76,.19,.19);
  part('dim',loadX+.6,4.30,loadZ,.17,.55,.18);
 }
 if(edge){
  Object.assign(palette,{voidRim:M(0x859ab3,.46),voidCopper:M(0xa26a57,.63),voidIce:M(0x74cacf,.52,.92),voidSlate:M(0x404b60,.67),voidGold:M(0xd28855,.49,.77)});
  for(const z of [2,-4,-10,-16,-23,-29,-37,-43,-49]){
   for(const side of [-1,1]){
    part('voidSlate',side*4.3,.018,z,.21,.054,4.2);
    part(z>-34?'voidIce':'voidGold',side*4.22,.055,z,.075,.038,2.35);
    if(z>-34){
     part('voidRim',side*5.63,2.27,z,.37,2.44,.47);
     part('voidCopper',side*5.61,4.05,z,2.9,.24,.44,0,side*.7);
    }
   }
  }
  for(const z of [-5,-17,-28]){
   part('voidSlate',0,5.23,z,13.1,.46,.81);
   part('voidRim',0,5.01,z,9.6,.09,.50);
   part('voidIce',0,4.92,z,1.64,.072,.31);
  }
  for(const sign of [-1,1]){
   part('voidSlate',sign*5.8,2.33,-33.48,.49,4.66,1.12);
   part('voidGold',sign*5.8,2.11,-32.91,.07,3.0,.03);
   for(let i=0;i<7;i++)part('voidRim',sign*(7.6+i*1.72),.15,-35.9,.95,.26,1.86);
  }
  part('voidRim',0,5.12,-33.89,13,.66,1.0);
  part('voidIce',0,4.83,-33.25,9.8,.055,.062);
  edgeFixtures=[{x:0,y:4.4,z:1,c:0xa1c8ff},{x:-9,y:3.2,z:-9,c:0x87a7eb},{x:8,y:3.8,z:-20,c:0x6fdfdc},{x:0,y:4.9,z:-32,c:0x8fdbff},{x:0,y:3.8,z:-50,c:0xf8af7b}];
 }
 if(dome){
  // The roof is visible geometry, not a screen overlay. Structure does not change the route.
  const canopy=doc.createElement('canvas');canopy.width=canopy.height=192;
  const c=canopy.getContext('2d'),wash=c.createLinearGradient(0,0,192,192);
  wash.addColorStop(0,'#1b2b35');wash.addColorStop(.26,'#567788');wash.addColorStop(.58,'#334f50');wash.addColorStop(1,'#243038');
  c.fillStyle=wash;c.fillRect(0,0,192,192);
  let seed=324;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
  for(let i=0;i<680;i++){const x=rand()*192,y=rand()*192,h=2+rand()*22;c.fillStyle=i%4?'#aacec307':'#112b4030';c.fillRect(x,y,1,h);}
  c.strokeStyle='#bdd7d767';c.lineWidth=2;c.strokeRect(2,2,188,188);
  const canopyMap=hold(new T.CanvasTexture(canopy));canopyMap.encoding=T.sRGBEncoding;
  Object.assign(palette,{
   canopy:hold(new T.MeshStandardMaterial({color:0xb1c8cc,roughness:.43,metalness:.27,map:canopyMap,emissive:0x719baf,emissiveMap:canopyMap,emissiveIntensity:.75})),
   domeSteel:M(0x536973,.43), growLamp:M(0x9fe0c6,.4,1.30), archiveLamp:M(0xefbd7a,.43,1.21),
   trough:M(0x465854,.57), waterline:M(0x35685e,.52,.33)
  });
  const zs=[6,-4,-14,-24,-34,-44,-54];domeFixtures=[];
  const shape=[[-25,3],[-21,6.6],[-14,9.3],[-6.3,11], [0,11.55], [6.3,11],[14,9.3],[21,6.6],[25,3]];
  zs.forEach((z,i)=>{
   for(let j=0;j<shape.length-1;j++){
    const [x0,y0]=shape[j],[x1,y1]=shape[j+1],dx=x1-x0,dy=y1-y0;
    const span=Math.hypot(dx,dy),rot=Math.atan2(dy,dx),x=(x0+x1)/2,y=(y0+y1)/2;
    part('canopy',x,y,z,span+.07,.11,i===0?10:10.15,0,rot);
    part('domeSteel',x,y-.11,z+4.96,span+.22,.27,.39,0,rot);
   }
   for(const [x,y] of shape.slice(1,-1))part('domeSteel',x,y-.14,z,.18,.36,10.05);
   const archive=z<-39;
   for(const side of [-1,1]){
    const x=side*8.6,y=4.9;
    part('domeSteel',x,7.85,z,.10,5.75,.10);
    part('rail',x,y+.14,z,2.95,.28,.59);
    part(archive?'archiveLamp':'growLamp',x,y-.022,z,2.64,.08,.42);
    domeFixtures.push({x,y:y-.2,z,c:archive?0xe0b57c:side<0?0x9ac4ee:0x87e3ae});
   }
  });
  for(const z of [-5,-16,-29])for(const side of [-1,1]){
   const x=side*18.57;
   part('trough',x,.62,z,.79,.18,7.6);
   part('waterline',side*18.14,.47,z,.05,.12,7.1);
   for(const q of [-3.35,0,3.35])part('domeSteel',x,.35,z+q,1.03,.69,.19);
  }
  for(const side of [-1,1]){
   part('rail',side*5.31,4.83,-38.7,1.56,1.42,.4);
   part('archiveLamp',side*4.5,2.67,-38.53,.1,3.5,.1);
   part('domeSteel',side*4.64,2.35,-38.7,.31,4.7,.46);
  }
  part('domeSteel',0,5.48,-38.7,11.0,.62,.48);
 }
 if(relay){
  Object.assign(palette,{copper:M(0x946548,.62), red:M(0xf28553,.48,1.34), ice:M(0x88cbea,.43,1.38), pipe:M(0x596c73,.58)});
  box(0,6.12,-20,40,.25,58,palette.rail);
  relayFixtures=[];
  for(const z of [4,-5,-14,-23,-32,-41,-47]){
   const cold=z<-28;
   part('rail',0,5.82,z,39,.32,.6);
   part('copper',0,5.59,z,39,.17,.22);
   for(const side of [-1,1]){
    const x=side*5;
    part('rail',x,5.08,z,3.8,.26,.62);
    part(cold?'ice':'red',x,4.92,z,3.37,.11,.43);
    part('pipe',side*13.4,5.31,z,.29,.29,8.85);
    part('rail',side*13.4,5.34,z+3.1,.48,.39,.2);
    part(cold?'ice':'red',side*2.7,.015,z,.065,.016,2.9);
    relayFixtures.push({x,y:4.7,z,c:cold?0x70c7fa:side>0?0xdca68c:0xed8962});
   }
  }
  for(const x of [-3.88,3.88]){part('copper',x,2.65,-27.66,.44,5.3,.55);part('red',x*.942,3.2,-27.35,.17,.9,.13);}
  part('pipe',0,5.46,-27.7,8.55,.42,.6);
  const panelMat=M(0x758594,.47,0,wallMap);panelMat.metalness=.53;palette.relayPanel=panelMat;
  palette.conduit=M(0x202c32,.52);palette.brass=M(0x805a46,.42);
  for(const x of [-5.1,5.1]){
   part('rail',x,3.38,-48.04,2.34,5.28,1.39);
   part('relayPanel',x,5.77,-47.34,2.51,.22,.21);
   for(const side of [-1,1])part('relayPanel',x+side*1.04,3.25,-47.26,.19,4.90,.32);
   for(let i=0;i<9;i++){
    const y=1.02+i*.51;
    part('conduit',x,y,-47.26,1.84,.39,.45);
    part('relayPanel',x-.22,y,-46.99,1.32,.29,.12);
    part(i%3?'brass':'ice',x+.70,y,-46.99,.16,.075,.09);
   }
  }
  // Equipment is pressed against the rear wall; the playable route and analyzer gate are unchanged.
  for(const side of [-1,1]){
   const x=side*2.1;
   part('conduit',x,.04,-37.4,.75,.095,17.1);
   part('brass',x-side*.20,.09,-37.4,.11,.08,17.1);
   part('pipe',x+side*.13,.09,-37.4,.13,.08,17.1);
   for(let i=0;i<15;i++)part('relayPanel',x,.124,-45.22+i*1.12,.62,.053,.16);
   part('conduit',x,2.33,-48.24,.39,4.65,.42);
   part('pipe',x,4.91,-47.85,.29,.24,.9);
   for(const q of [-1,1])part('rail',side*6.67,4.34+q*.17,-46.65,2.4,.09,.13);
  }
  for(const z of [-26.8,-28.61])for(let i=-6;i<=6;i++)
   part(i%2?'conduit':'brass',i*.5,.014,z,.31,.024,.52,.52);
  // Sectioned dish and its receiver sit above the console sight line.
  const bowlGeo=hold(new T.LatheGeometry(Array.from({length:11},(_,i)=>{
   const u=i/10;return new T.Vector2(u*1.71,.56*u*u);
  }),40));
  const dishMat=M(0x748e9b,.37,0,wallMap);dishMat.side=T.DoubleSide;dishMat.metalness=.69;
  const dish=new T.Mesh(bowlGeo,dishMat);dish.rotation.x=Math.PI/2;dish.position.set(0,3.13,-48.01);scene.add(dish);
  const lip=new T.Mesh(hold(new T.TorusGeometry(1.71,.067,8,48)),palette.brass);
  lip.position.set(0,3.13,-47.45);scene.add(lip);
  const feed=new T.Mesh(hold(new T.SphereGeometry(.22,16,10)),palette.ice);
  feed.position.set(0,3.13,-46.95);feed.name='relay-receiver';feed.visible=false;scene.add(feed);
  const support=hold(new T.CylinderGeometry(.037,.045,1,7));
  for(let i=0;i<3;i++){
   const a=Math.PI/6+i*Math.PI*2/3, edge=new T.Vector3(Math.cos(a)*1.61,3.13+Math.sin(a)*1.61,-47.49);
   const v=edge.clone().sub(feed.position), bar=new T.Mesh(support,palette.pipe);
   bar.position.copy(feed.position).addScaledVector(v,.5);bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());bar.scale.y=v.length();scene.add(bar);
  }
  const screenMat=hold(new T.ShaderMaterial({
   uniforms:{clock:{value:0},online:{value:0}},
   vertexShader:'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 vUv; uniform float clock; uniform float online;
   void main(){
    vec2 p=vUv; float x=p.x, y=p.y;
    float grid=step(.94,fract(x*16.))+step(.90,fract(y*5.));
    float envelope=pow(max(0.,sin(x*15.+.53)),3.);
    float wave=.5+online*envelope*.34*sin(x*85.+clock*3.);
    float trace=1.-smoothstep(.013,.031,abs(y-wave));
    float scan=online*exp(-abs(fract(clock*.28)-x)*22.);
    vec3 glow=mix(vec3(.64,.22,.09),vec3(.18,.84,.97),online);
    gl_FragColor=vec4(vec3(.014,.028,.034)+glow*(trace*.77+grid*.078+scan*.24),1.);
   }`
  }));
  box(2.88,2.44,-47.13,2.55,.73,.46,palette.rail);
  const screen=new T.Mesh(hold(new T.PlaneGeometry(2.27,.49)),screenMat);
  screen.name='relay-waveform';screen.position.set(2.88,2.44,-46.879);scene.add(screen);
  relaySignal={screen,feed};
 }
 if(!city)for(const [k,list] of Object.entries(rows)){const mesh=new T.InstancedMesh(matbox,palette[k],list.length);scene.add(mesh);list.forEach(([x,y,z,w,h,d,r,rz],i)=>{v.position.set(x,y,z);v.scale.set(w,h,d);v.rotation.set(0,r,rz);v.updateMatrix();mesh.setMatrixAt(i,v.matrix)});}
 let atmosphere,domePlants;
 const atmosphereCount={low:46,medium:88,high:144};
 function detail(preset){
  tuneBaseLighting?.(preset);
  for(const [mat,stack,depth] of matProfiles){
   const active=preset!=='low';
   const bump=active?stack[1]:null,roughness=preset==='high'?(stack[2]||null):null;
   if(mat.bumpMap!==bump||mat.roughnessMap!==roughness){mat.bumpMap=bump;mat.roughnessMap=roughness;mat.needsUpdate=true;}
   mat.bumpScale=depth*(preset==='high'?1:.63);
   mat.roughness=roughness?1:.79;
  }
  if(atmosphere)atmosphere.geometry.setDrawRange(0,atmosphereCount[preset]||88);if(arrivalDeck)arrivalDeck.material.bumpScale=preset==='low'?0:preset==='high'?.044:.027;
  if(domePlants){
   for(const [mesh,total] of domePlants.groups)mesh.count=Math.round(total*(preset==='low'?.55:preset==='high'?1:.81));
   domePlants.water.uniforms.sparkle.value=preset==='low'?0:preset==='high'?1:.58;
   domePlants.beams.forEach((beam,i)=>{beam.visible=!reduced&&(preset==='high'||preset==='medium'&&i%2===0);});
  }
  hangarEmergency?.detail(preset);
  if(hangarFX){
   hangarFX.bounce.uniforms.strength.value=preset==='high'?.94:preset==='low'?.49:.73;
   hangarFX.shaft.uniforms.level.value=preset==='high'?1:.68;
   hangarFX.fogPanels.forEach((mesh,i)=>{mesh.visible=preset==='high'||(preset==='medium'&&i<4);});
  }}
 if(!base&&!city&&!vault&&!zero&&!six&&!freight&&!reduced){
  const count=atmosphereCount.high;
  const pts=new Float32Array(count*3),salts=new Float32Array(count);
  let seed=dome?202:93;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
  for(let i=0;i<count;i++){
   const j=i*3,sign=i%2?1:-1;
   pts[j]=dome?sign*(9+random()*11):(random()-.5)*24;
   pts[j+1]=dome?.18+random()*2.9:.4+random()*5.4;
   pts[j+2]=(dome?7:4)-random()*(dome?66:relay?51:92);
   salts[i]=random();
  }
  const geo=hold(new T.BufferGeometry());
  geo.setAttribute('position',new T.BufferAttribute(pts,3));geo.setAttribute('salt',new T.BufferAttribute(salts,1));
  const mat=hold(new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{clock:{value:0},tint:{value:new T.Color(dome?0xa9d9c5:0xf7ba96)}},
   vertexShader:'attribute float salt; uniform float clock; varying float vis; void main(){vec3 p=position;float t=clock*(.15+salt*.09)+salt*55.;p.x+=sin(t)*.55;p.y+=cos(t*.83)*.31;p.z+=sin(t*.72)*.43;vec4 v=modelViewMatrix*vec4(p,1.);float d=-v.z;vis=smoothstep(.7,4.0,d)*(1.-smoothstep(15.,38.,d))*(.43+.32*salt);gl_PointSize=clamp(29.*(.45+salt)/max(1.,d),1.,4.7);gl_Position=projectionMatrix*v;}',
   fragmentShader:'uniform vec3 tint; varying float vis; void main(){float a=1.-smoothstep(.06,.49,distance(gl_PointCoord,vec2(.5))); gl_FragColor=vec4(tint,a*vis*.7);}'
  }));
  atmosphere=new T.Points(geo,mat);atmosphere.frustumCulled=false;scene.add(atmosphere);detail(quality);
 }
 let domeShimmer;
 if(dome){
  const groups=[],beams=[],tint=new T.Color(),wood=M(0x554035,.87),wet=M(0x26372e,.63);
  const leafMat=hold(new T.MeshStandardMaterial({color:0x95b391,roughness:.83,side:T.DoubleSide,vertexColors:true,emissive:0x57834a,emissiveIntensity:.07}));
  const leafTime={value:0};
  leafMat.onBeforeCompile=shader=>{
   shader.uniforms.edenBreeze=leafTime;
   shader.vertexShader='uniform float edenBreeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float phase=instanceMatrix[3].x*.63+instanceMatrix[3].z*.41;
   transformed.x+=pow(max(0.,position.y),1.7)*.052*(sin(edenBreeze*1.35+phase)-sin(phase));
   transformed.z+=pow(max(0.,position.y),1.7)*.034*(sin(edenBreeze*.89+phase)-sin(phase));`);
  };
  let seed=1749;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
  const fernRows=[],treeRows=[],bark=[];
  const stem=(x,y,z,x2,y2,z2,r)=>{
   const dx=x2-x,dy=y2-y,dz=z2-z,h=Math.hypot(dx,dy,dz);
   bark.push([(x+x2)/2,(y+y2)/2,(z+z2)/2,r,h,new T.Vector3(dx/h,dy/h,dz/h)]);
  };
  const plant=(rows,x,y,z,count,size,rotation,tree=false)=>{
   for(let k=0;k<count;k++){
    const angle=rotation+k*2.39996, sc=size*(.68+rnd()*.54);
    rows.push([x+(rnd()-.5)*.24,y+(tree?(rnd()-.5)*.36:0),z+(rnd()-.5)*.24,sc,angle,tree?-.43+rnd()*.48:.13+rnd()*.44,!tree&&rnd()<.14?0x8c9e54:tree&&rnd()<.29?0xcdaf74:0x83ac80]);
   }
  };
  // Alternate sides while queuing clusters so low/offline phones still see growth along the whole route.
  for(let j=0;j<14;j++)for(const side of [-1,1]){
   const z=3.2-j*3.06+(rnd()-.5)*1.5,x=side*(19.08+rnd()*.37);
   plant(fernRows,x,.30,z,7,1.25+rnd()*.68,j, false);
   plant(treeRows,x+side*.55,.14,z-1.15,4,.98+rnd()*.48,j+1,false);
  }
  for(let j=0;j<6;j++)for(const side of [-1,1]){
   const x=side*(20.5+rnd()*1.5),z=2-j*6.6+(rnd()-.5)*3,h=2.87+rnd()*1.45;
   stem(x,.04,z,x+side*.15,h,z+.21,1.15);
   for(let k=0;k<4;k++){
    const a=k*Math.PI*.5+j*.42,rx=Math.cos(a),rz=Math.sin(a),length=.82+rnd()*.75;
    const bx=x+rx*length,bz=z+rz*length,by=h+.22+rnd()*.53;
    stem(x,h*.72,z,bx,by,bz,.51);
    plant(treeRows,bx,by-.16,bz,5,1.22+rnd()*.40,a,true);
   }
  }
  const trunks=hold(new T.InstancedMesh(hold(new T.CylinderGeometry(.09,.19,1,8)),wood,bark.length));trunks.name='dome-branchwork';
  const up=new T.Vector3(0,1,0);
  bark.forEach(([x,y,z,r,h,axis],i)=>{v.position.set(x,y,z);v.scale.set(r,h,r);v.quaternion.setFromUnitVectors(up,axis);v.updateMatrix();trunks.setMatrixAt(i,v.matrix);});
  trunks.frustumCulled=false;scene.add(trunks);
  for(const [name,rows,shape] of [['dome-ferns',fernRows,true],['dome-broad-leaves',treeRows,false]]){
   // Sample evenly across all planting positions at lower settings.
   const ordered=[...rows.filter((_,i)=>i%2===0),...rows.filter((_,i)=>i%4===1),...rows.filter((_,i)=>i%4===3)];
   const m=hold(new T.InstancedMesh(hold(leafMesh(T,shape)),leafMat,ordered.length));m.name=name;m.frustumCulled=false;
   ordered.forEach(([x,y,z,sc,yaw,angle,color],i)=>{v.position.set(x,y,z);v.rotation.set(angle,yaw,.06*Math.sin(i),'YXZ');v.scale.setScalar(sc);v.updateMatrix();m.setMatrixAt(i,v.matrix);m.setColorAt(i,tint.setHex(color));});
   scene.add(m);groups.push([m,ordered.length]);
  }
  const basin=hold(new T.PlaneGeometry(6.9,47));
  domeShimmer=hold(new T.ShaderMaterial({uniforms:{clock:{value:0},sparkle:{value:1}},
   vertexShader:'varying vec2 p;varying vec3 point;void main(){p=uv;point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}',
   fragmentShader:`uniform float clock;uniform float sparkle;varying vec2 p;varying vec3 point;
   void main(){
    vec3 ray=normalize(cameraPosition-point);float far=smoothstep(15.,48.,length(cameraPosition-point));
    float t=clock*.7;
    float ripple=sin(p.y*134.+t+sin(p.x*30.+t)*1.45)*.025+sin(p.x*38.-t+p.y*49.)*.023;
    float edge=smoothstep(.0,.18,p.x)*(1.-smoothstep(.82,1.,p.x));
    float bands=pow(max(0.,sin(p.y*27.4+ripple*8.)),10.);
    float glint=pow(max(0.,sin(p.x*49.+p.y*139.-t)*sin(p.y*207.+t*1.2)),5.);
    float reflection=pow(1.-abs(ray.y),3.)*edge;
    vec3 c=mix(vec3(.016,.039,.035),vec3(.044,.105,.099),edge)+vec3(.072,.141,.151)*reflection;
    c+=vec3(.09,.17,.18)*bands*(.15+reflection*.85);
    c+=vec3(.11,.22,.17)*glint*.55*sparkle*edge;
    c=mix(c,vec3(.03,.082,.080),far*.80);
    gl_FragColor=vec4(c,1.);
    #include <encodings_fragment>
   }`}));
  for(const x of [-21.2,21.2]){
   const mesh=new T.Mesh(basin,domeShimmer);mesh.name='dome-irrigation-water';mesh.rotation.x=-Math.PI*.5;mesh.position.set(x,.024,-21.5);scene.add(mesh);
   for(const side of [-1,1])box(x+side*3.51,.105,-21.5,.17,.21,47,wet);
  }
  const shaft=hold(new T.PlaneGeometry(6.5,5.9));
  const shaftMat=hold(new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 p;void main(){
    float w=abs(p.x-.5+(.53-p.y)*.12)/(.23+.23*(1.-p.y));float center=pow(max(0.,1.-w*w),2.);
    float falloff=smoothstep(.0,.39,p.y)*(1.-smoothstep(.92,1.,p.y));
    gl_FragColor=vec4(.36,.57,.53,center*falloff*.126);
   }`}));
  for(const [x,z] of [[-10,-5],[13,-14],[-11,-24],[12,-32]]){
   const mist=new T.Mesh(shaft,shaftMat);mist.name='dome-lamp-haze';mist.position.set(x,2.61,z);
   mist.rotation.y=.46*Math.sign(x);mist.rotation.z=-.20*Math.sign(x);scene.add(mist);beams.push(mist);
  }
  domePlants={groups,water:domeShimmer,beams,time:leafTime};

 }
 const lights=[];for(let i=0;!city&&!vault&&!zero&&!six&&!freight&&i<4;i++){const l=new T.PointLight(0xb4dedf,0,14);scene.add(l);lights.push(l);}
 if(freight)for(const z of [-5,-13.6,-24]){
  const l=new T.PointLight(0xffc19b,2.05,15);l.position.set(0,4.1,z);scene.add(l);
 }
 if(six)for(const [x,z,c] of [[-7.9,-8.7,0xf0b176],[7.9,-8.7,0x68dccc],[0,-23,0xa0e8d5]]){
  const light=new T.PointLight(c,1.30,11,1.2);light.position.set(x,3.35,z);scene.add(light);
 }
 if(zero)for(const [x,y,z,c] of [[-8,3.3,-10,0xf5aa68],[8,3.3,-10,0x68dccc],[0,4.0,-19,0xa0c9d5],[0,3.7,-36,0x8ddcca]]){
  const light=new T.PointLight(c,1.16,14,1.6);light.position.set(x,y,z);scene.add(light);
 }
 if(vault)for(const [x,z,c] of [[-8,-10,0x86c8c1],[8,-15,0xd08b53],[0,-44,0xa0b9dc]]){
  const l=new T.PointLight(c,1.56,18,1.65);l.position.set(x,3.8,z);scene.add(l);
 }
 if(base){
  const emitters=[
   [0,4.46,11,0xb8d8f4,2.37,17],[-7,4.22,1,0x9cdaed,2.34,17],
   [8,4.27,-4,0xf2a971,2.17,15],[0,2.6,-12,0xe29661,1.46,13]
  ];
  // The cheap preset uses two stable real lights plus the same baked floor pools.
  // Removing the other two from the render light list avoids paying for them per fragment.
  tuneBaseLighting=preset=>{
   if(baseLightPreset===preset)return;
   baseLightPreset=preset;
   const low=preset==='low';
   hemi.intensity=low?.67:.55;
   sun.intensity=low?.47:.43;
   emitters.forEach(([x,y,z,col,power,range],i)=>{
    const l=lights[i];l.visible=!low||i===0||i===3;
    l.position.set(x,y,z);l.color.setHex(col);l.intensity=power;l.distance=range;
   });
   if(low){const key=lights[0];key.position.set(-5.4,4.62,3.8);key.intensity=2.3;key.distance=25;}
   updatePortalLight();
  };
  tuneBaseLighting(quality);
  const patch=hold(new T.PlaneGeometry(1,1));
  function spill(color,opacity){
   const a=doc.createElement('canvas');a.width=a.height=96;const c=a.getContext('2d');
   const g=c.createRadialGradient(48,48,1,48,48,47);
   g.addColorStop(0,'rgba('+color+',.95)');g.addColorStop(.38,'rgba('+color+',.45)');g.addColorStop(1,'rgba('+color+',0)');c.fillStyle=g;c.fillRect(0,0,96,96);
   const tex=hold(new T.CanvasTexture(a));tex.encoding=T.sRGBEncoding;
   return hold(new T.MeshBasicMaterial({map:tex,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,blending:T.AdditiveBlending}));
  }
  const mint=spill('34,190,166',.37),ice=spill('104,200,232',.2),amber=spill('219,130,62',.23);
  for(const [x,z,w,d,m] of [[0,-11,11,8,mint],[0,10,8,7,ice],[-6,5,7,6,ice],[8,-6,9,7,amber],[-15,-4,6,14,ice],[15,0,6,16,mint]]){
   const f=new T.Mesh(patch,m);f.rotation.x=-Math.PI*.5;f.scale.set(w,d,1);f.position.set(x,.0105,z);scene.add(f);
  }
 }
 function serviceBay(x,z,kind){
  const west=kind==='airlock',root=new T.Group();
  root.name=west?'hangar-west-airlock':'hangar-east-comms';root.position.set(x,0,z);scene.add(root);
  const warm=west?0xe19048:0x68b4ce;
  const steel=M(west?0x68706d:0x586c79,.48,0,wallMap),bronze=M(west?0x5c4d39:0x3e5962,.67);
  const panel=M(0x2a363c,.63,0,wallMap),rubber=M(0x171f23,.93),led=M(warm,.47,.86);
  const trims=new Map(),fit=(xx,y,zz,w,h,d,m)=>{if(!trims.has(m))trims.set(m,[]);trims.get(m).push([xx,y,zz,w,h,d]);};
  const bolt=hold(new T.CylinderGeometry(.065,.065,.037,6));
  const screw=new T.InstancedMesh(bolt,bronze,24);let i=0;
  fit(0,1.81,-.055,west?4.65:2.77,3.54,.20,rubber);
  const cx=west?2.16:1.26;
  for(const t of [-1,1]){
   fit(t*cx,1.85,.055,.22,3.51,.19,steel);
   for(const y of [.23,.61,1.08,1.53,2.1,2.62,3.1,3.42]){
    v.position.set(t*cx,y,.177);v.scale.set(1,1,1);v.rotation.set(Math.PI/2,0,0);v.updateMatrix();screw.setMatrixAt(i++,v.matrix);
   }
   for(const dx of [.29,.74,1.01,1.17]){
    v.position.set(t*dx,3.44,.184);v.scale.set(.82,.85,.82);v.rotation.set(Math.PI/2,0,0);v.updateMatrix();screw.setMatrixAt(i++,v.matrix);
   }
  }
  root.add(screw);
  fit(0,3.44,.054,cx*2.15,.22,.21,steel);
  fit(0,3.22,.13,cx*1.98,.058,.07,led);
  if(west){
   for(const t of [-1,1]){
    fit(t*1.00,1.61,.057,1.88,2.91,.083,steel);
    fit(t*1.0,1.46,.103,1.61,1.26,.051,panel);
    fit(t*1.0,2.58,.114,1.28,.32,.067,rubber);
    fit(t*1.0,2.58,.152,1.17,.23,.016,bronze);
    fit(t*.16,1.45,.19,.09,1.09,.15,bronze);
    for(let n=0;n<6;n++)fit(t*1.82,.38+n*.11,.128,.26,.037,.081,rubber);
   }
   fit(0,.14,.08,4.14,.18,.22,bronze);
  }else{
   const a=doc.createElement('canvas');a.width=384;a.height=176;
   const c=a.getContext('2d');c.fillStyle='#061017';c.fillRect(0,0,384,176);
   c.strokeStyle='#143842';c.lineWidth=1;
   for(let j=12;j<380;j+=20){c.beginPath();c.moveTo(j,42);c.lineTo(j,154);c.stroke();}
   for(let j=44;j<157;j+=18){c.beginPath();c.moveTo(12,j);c.lineTo(372,j);c.stroke();}
   c.fillStyle='#bddee5';c.font='bold 20px monospace';c.textAlign='left';c.fillText('БУФЕР / 03:17',17,31);
   c.strokeStyle='#53bbbe';c.lineWidth=3;c.beginPath();c.moveTo(15,100);
   for(let j=16;j<370;j++){const hit=Math.exp(-((j-111)**2)/630)+Math.exp(-((j-284)**2)/1080);c.lineTo(j,100+Math.sin(j*.35)*hit*38+5*Math.sin(j*.08));}c.stroke();
   c.fillStyle='#deac80';c.font='bold 15px monospace';c.fillText('АРХИВ • КАНАЛ 03',16,167);
   const tex=hold(new T.CanvasTexture(a));tex.encoding=T.sRGBEncoding;
   const screen=new T.Mesh(hold(new T.PlaneGeometry(2.28,1.05)),hold(new T.MeshBasicMaterial({map:tex})));
   host.EdenScreenMotion?.apply(screen.material);screen.position.set(0,2.48,.165);root.add(screen);
   fit(0,1.75,.075,2.4,.15,.25,steel);
   const vents=new T.InstancedMesh(matbox,rubber,14);
   for(let j=0;j<14;j++){v.position.set((j-6.5)*.148,.98,.12);v.scale.set(.078,.91,.032);v.rotation.set(0,0,-.16);v.updateMatrix();vents.setMatrixAt(j,v.matrix);}root.add(vents);
  }
  const lines=hold(new T.TubeGeometry(new T.CatmullRomCurve3([
   new T.Vector3(-cx-.36,.33,.06),new T.Vector3(-cx-.36,2.97,.06),
   new T.Vector3(-cx-.38,3.23,.06),new T.Vector3(-cx-.76,3.39,.06),
   new T.Vector3(-cx-1.6,3.39,.06)
  ],false,'centripetal'),25,.067,7,false));
  root.add(new T.Mesh(lines,bronze));
  for(const [material,list] of trims){
   const group=new T.InstancedMesh(matbox,material,list.length);
   list.forEach(([xx,y,zz,w,h,d],j)=>{
    v.position.set(xx,y,zz);v.rotation.set(0,0,0);v.scale.set(w,h,d);v.updateMatrix();group.setMatrixAt(j,v.matrix);
   });root.add(group);
  }
 }
 let raidLightStripes;
 if(raid){
  serviceBay(-18,-12.72,'airlock');
  serviceBay(18.65,-35.69,'comms');
  // Inexpensive, fixed pools painted into one floor texture. Dynamic light slots remain capped at four.
  const a=doc.createElement('canvas');a.width=a.height=256;const c=a.getContext('2d');
  const tones=['255,56,36','235,44,32','238,54,39','255,62,34'];
  for(const [x,z,zone] of gantries){
   const u=(x+41)*256/82,y=(z+88)*256/97,col=tones[zone],pad=18;
   const glow=c.createRadialGradient(u,y,1,u,y,pad);
   glow.addColorStop(0,'rgba('+col+',.96)');glow.addColorStop(.32,'rgba('+col+',.35)');glow.addColorStop(1,'rgba('+col+',0)');
   c.fillStyle=glow;c.fillRect(u-pad,y-pad,pad*2,pad*2);
  }
  const tex=hold(new T.CanvasTexture(a));tex.encoding=T.sRGBEncoding;
  const surface=hold(new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.43,depthWrite:false,blending:T.AdditiveBlending}));
  const decal=new T.Mesh(hold(new T.PlaneGeometry(82,97)),surface);decal.rotation.x=-Math.PI*.5;decal.position.set(0,.009,-39.5);scene.add(decal);
  raidLightStripes=gantries.flatMap(([x,z],i)=>[-1,1].map(side=>({x:x+side*6,z,c:0xff4733,power:2.86,range:20,pulse:i*.79+side*.37})));
  hangarEmergency=fireBay(T,scene,hold,cargo,reduced);
  for(const [x,y,z,seed] of hangarEmergency.anchors)
   raidLightStripes.push({x,y:y+.64,z,c:0xff7730,power:3.26,range:12,pulse:seed,fire:true});
  for(const z of [-5.5,-12.1,-17.5])raidLightStripes.push({x:0,y:4.85,z,c:0x9bcbea,power:1.85,range:12});
  raidLightStripes.push({x:-18,y:3.34,z:-10.7,c:0xff9b58,power:2.45,range:11},{x:18.65,y:3.26,z:-33,c:0x77c8df,power:2.33,range:11});
 }
 if(edge){
  const rocks=hold(new T.IcosahedronGeometry(.89,0)),rockMat=M(0x3a4357,.84),debris=new T.InstancedMesh(rocks,rockMat,49);
  for(let i=0;i<49;i++){
   const side=i%2?1:-1,t=(i*31%101)/101;
   v.position.set(side*(15.2+t*5.7),.52+(i*19%13)*.12,-51+(i*17%53));
   v.rotation.set(t*4,t*9,t*3);
   v.scale.set(.48+t*1.14,.62+(i*5%9)*.24,.65+t*.95);v.updateMatrix();debris.setMatrixAt(i,v.matrix);
  }
  scene.add(debris);
  edgeDoor=new T.Group();edgeDoor.name='void-door-rig';edgeDoor.position.set(0,2.56,-51.42);scene.add(edgeDoor);
  const frame=(x,y,z,w,h,d,m)=>{const mesh=new T.Mesh(matbox,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);edgeDoor.add(mesh);return mesh};
  for(const sign of [-1,1]){
   frame(sign*1.61,0,0,.31,4.56,.49,palette.voidRim);
   frame(sign*1.39,0,.16,.072,4.24,.085,palette.voidGold);
   frame(sign*1.88,-1.93,0,.13,.84,.74,palette.voidSlate);
  }
  frame(0,2.27,0,3.46,.35,.50,palette.voidRim);
  frame(0,-2.29,0,3.48,.19,.51,palette.voidRim);
  const paneMaterial=hold(new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:{value:0},linked:{value:0}},vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
    uniform float clock;uniform float linked;varying vec2 p;
    void main(){
     vec2 q=p-.5;float r=length(q*vec2(1.4,1.));
     float scan=pow(abs(sin(p.y*112.-clock*.43)),20.);
     float arc=pow(.5+.5*sin(18.*r-clock*.58+2.*sin(q.x*10.)*cos(q.y*9.)),6.);
     float core=exp(-r*4.);
     vec3 cold=vec3(.024,.092,.125),warm=vec3(.192,.10,.073);
     vec3 c=mix(warm,cold,linked)*(.42+core*1.4)+vec3(.11,.22,.29)*(scan*.2+arc*.62)*(.56+linked*.44);
     gl_FragColor=vec4(c,1.);
    }`}));
  edgeSheet=new T.Mesh(hold(new T.PlaneGeometry(2.69,4.26)),paneMaterial);edgeSheet.position.z=.074;edgeDoor.add(edgeSheet);
  box(0,.045,-51.32,5.21,.10,4.22,palette.voidSlate);
 }
 const markers={};
 function plaque(label,x,y,z,w=4){
  const a=doc.createElement('canvas');a.width=512;a.height=112;const c=a.getContext('2d');c.fillStyle='#111f28';c.fillRect(0,0,512,112);
  c.fillStyle='#c08754';c.fillRect(10,11,8,88);c.fillStyle='#d5eff2';c.textAlign='left';c.textBaseline='middle';c.font='bold 34px sans-serif';c.fillText(label,31,56,460);
  const texture=hold(new T.CanvasTexture(a));texture.encoding=T.sRGBEncoding;const face=new T.Mesh(hold(new T.PlaneGeometry(w,w*.219)),hold(new T.MeshBasicMaterial({map:texture})));face.position.set(x,y,z);scene.add(face);return face;
 }
 function mounted(label,x,y,z,w,fixture,accent='teal',needFascia=false){
  // The face is 3 mm in front of its metal back and never a floating waypoint.
  // z is the original mounting surface (the +Z side, facing the aisle).
  const h=w*.219;
  if(needFascia)box(x,y,z-.048,w+.16,h+.045,.096,palette.baseBulk);
  const bracket=box(x,y,z+.016,w+.056,h+.029,.032,palette.baseSeal);
  bracket.name='mounted-back:'+fixture;
  const face=plaque(label,x,y,z+.035,w);
  face.name='mounted-face:'+fixture;
  face.userData.fixture=fixture;
  const trim=box(x-w/2+.033,y-h/2+.02,z+.039,.038,h-.044,.009,palette[accent]);
  trim.name='mounted-accent:'+fixture;
 }
 if(city){
  const w=g.waterLab,c=(w.z0+w.z1)*.5,d=w.z1-w.z0;
  box(w.x,w.height+.08,c,w.half*2+.24,.17,d+.24,palette.cityTrim).name='city-water-lab-roof';
  box(w.x,.028,c,w.half*2-.25,.054,d-.21,palette.cityGlass).name='city-water-lab-deck';
  box(w.x,2.77,w.z1,w.doorHalf*2+.15,.25,.40,palette.cityTrim).name='city-water-lab-doorhead';
  box(w.x,2.637,w.z1,w.doorHalf*1.72,.039,.18,palette.cityIce);
  box(w.x,.048,w.z1,w.doorHalf*1.75,.026,.13,palette.cityIce);
  plaque('ЛАБОРАТОРИЯ ВОДЫ 04',w.x,3.04,w.z1+.134,2.47).name='city-water-lab-sign';
  for(const side of [-1,1]){
   box(w.x+side*w.doorHalf,1.32,w.z1,.095,2.63,.37,palette.cityGlass);
   box(w.x+side*(w.half-.39),w.height-.11,c,.083,.045,d-.68,palette.cityIce);
  }
  const gardenX=(cityGardenBeds[0].x+cityGardenBeds[1].x)/2,gardenZ=-35.95;
  box(gardenX,3.51,gardenZ+.145,3.25,.62,.050,palette.gardenLine).name='city-garden-sign-frame';
  plaque('ВОСТОК / ОПЫТНЫЙ САД',gardenX,3.51,gardenZ+.177,3.05).name='city-garden-sign';
  const row=cityGardenBeds[0],westRail=row.x-.115;
  box(westRail-.026,3.55,row.z,.052,.50,2.95,palette.gardenLine);
  const streetSign=plaque('ОПЫТНЫЙ САД',westRail-.057,3.55,row.z,2.12);
  streetSign.rotation.y=-Math.PI*.5;streetSign.name='city-garden-street-sign';
  // The façade signs are useful once the player turns. From the landing,
  // put both branches in the initial camera cone on a bridge fixed to the walls.
  const approachWalls=g.walls.slice(4).filter(b=>Math.abs(b.x)<12).sort((a,b)=>b.z-a.z).slice(0,2);
  const left=approachWalls.find(b=>b.x<0),right=approachWalls.find(b=>b.x>0);
  const west=left.x+left.w/2,east=right.x-right.w/2,beamZ=right.z+1.7;
  const gantry=box((west+east)/2,4.35,beamZ,east-west,.71,.47,palette.cityTrim);
  gantry.name='city-wayfinding-gantry';
  for(const s of [-1,1]){
   const x=s*1.36,face=beamZ+.235;
   box(x,4.35,face+.015,2.52,.62,.03,palette.cityGlass);
   const label=s<0?'←  ВОДА':'САД  →';
   plaque(label,x,4.35,face+.034,2.43).name='city-landing-sign:'+s;
   box(x,4.04,face+.061,2.25,.04,.055,s<0?palette.cityIce:palette.cityAmber);
  }
  for(const side of [-1,1]){
   const first=g.walls.slice(4).filter(b=>Math.sign(b.x)===side&&Math.abs(b.x)<12).reduce((a,b)=>a.z>b.z?a:b);
   const x=first.x-side*.85,surface=first.z+first.d/2;
   const frame=box(x,1.77,surface+.028,3.54,.81,.056,palette.cityTrim);
   frame.name='city-fork-frame:'+side;
   const label=side<0?'←  ВОДНЫЙ КОНТРОЛЬ':'САДОВЫЙ КВАРТАЛ  →';
   plaque(label,x,1.77,surface+.062,3.41).name='city-fork-sign:'+side;
  }
 }
 function portal(x,z,isBase){
  const arch=new T.Group();arch.name=isBase?'Маяк: портал':'Обратный маяк';arch.position.set(x,2.34,z);scene.add(arch);
  const flare=isBase?palette.teal:palette.amber,phaseTint=new T.Color(isBase?0x52cfbb:dome?0x9095ff:relay?0xefaa78:0xa278e8);
  const bodyMat=M(isBase?0x39464d:0x493a48,isBase?.63:.43),rimMat=M(isBase?0x8e6950:0xb39bab,isBase?.62:.36);
  let basePlate=palette.rail,topPlate=bodyMat,clampMat=rimMat;
  if(isBase){
   bodyMat.metalness=.29;rimMat.metalness=.2;
   const maps=portalSteelMaps(T,doc,hold);
   basePlate=M(0x59636b,.79,0,maps[0]);topPlate=M(0x818b90,.79,0,maps[0]);
   clampMat=M(0x555c60,.68);
   basePlate.metalness=.21;topPlate.metalness=.28;
   matProfiles.push([basePlate,maps,.019],[topPlate,maps,.015]);
  }
  const cuff=hold(new T.TorusGeometry(2.07,.15,9,58)),rim=hold(new T.TorusGeometry(1.875,.035,6,54)),joint=hold(new T.BoxGeometry(1,1,1));
  for(const z0 of [-.22,.16]){
   const metalRing=new T.Mesh(cuff,bodyMat);metalRing.position.z=z0;metalRing.name='portal-collar';arch.add(metalRing);
   const inner=new T.Mesh(rim,rimMat);inner.position.z=z0+.015;inner.name='portal-inlay';arch.add(inner);
  }
  const bolts=new T.InstancedMesh(joint,clampMat,14),nodes=new T.InstancedMesh(joint,flare,14);
  bolts.name='portal-clamps';nodes.name='portal-status-nodes';
  for(let i=0;i<14;i++){
   const angle=i*Math.PI/7,s=Math.sin(angle),c=Math.cos(angle);
   v.position.set(s*2.08,c*2.08,-.04);v.scale.set(.24,.26,.65);v.rotation.set(0,0,-angle);v.updateMatrix();bolts.setMatrixAt(i,v.matrix);
   v.position.set(s*2.06,c*2.06,.30);v.scale.set(.09,.117,.032);v.updateMatrix();nodes.setMatrixAt(i,v.matrix);
  }
  arch.add(bolts,nodes);
  const uniforms={clock:{value:0},tint:{value:phaseTint},signal:{value:isBase?.1:1}};
  const sheet=new T.Mesh(hold(new T.CircleGeometry(1.85,56)),hold(new T.ShaderMaterial({
   side:T.DoubleSide,uniforms,
   vertexShader:`
    varying vec2 uv0; varying vec3 lensRay;
    void main(){uv0=uv;vec4 p=modelViewMatrix*vec4(position,1.);lensRay=p.xyz;gl_Position=projectionMatrix*p;}
   `,
   fragmentShader:`
    uniform float clock; uniform vec3 tint; uniform float signal; varying vec2 uv0; varying vec3 lensRay;
    void main(){
     vec2 surface=(uv0-.5)*2.;float r=length(surface);
     vec2 offset=clamp(normalize(lensRay).xy,vec2(-.65),vec2(.65))*(1.-r);
     vec2 p=surface+offset*.36;float d=max(length(p),.015);
     float a=atan(p.y,p.x);float drift=clock*.65;
     float pinch=1.6*log(d+.37);
     float bands=pow(.5+.5*cos(pinch*12. - drift*2.1 + .85*sin(a*3.+drift)+2.*sin(d*6.)),4.0);
     float filaments=pow(.5+.5*sin(a*6. + pinch*6. - drift*1.27),6.);
     float gleam=pow(.5+.5*cos(d*14. + a*2. - drift*1.1),10.);
     float collar=smoothstep(.86,.99,r)*(.56+.44*sin(a*5.+drift*2.));
     float hole=smoothstep(.12,.48,d);
     float strength=(bands*.49+filaments*.23+gleam*.13)*hole+(collar*.66);
     vec3 cold=vec3(.014,.028,.049);
     vec3 c=cold + tint*(.045+strength*signal) + vec3(.51,.68,.78)*collar*signal*.23;
     gl_FragColor=vec4(c,1.);
    }
   `
  })));
  sheet.position.z=.01;arch.add(sheet);
  box(x,.15,z,5.25,.28,1.72,basePlate).name='portal-plinth';
  box(x,.31,z,4.52,.11,1.39,topPlate).name='portal-plinth-cap';
  for(const side of [-1,1]){
   box(x+side*2.15,.42,z+.12,.21,.073,.95,flare);
   box(x+side*2.01,.57,z-.13,.44,1,.59,palette.rail);
  }
  arch.userData.clock=uniforms.clock;arch.userData.active=uniforms.signal;arch.userData.nodes=nodes;return arch;
 }
  function consoleFace(id,x,z){
  const a=doc.createElement('canvas');a.width=256;a.height=144;const c=a.getContext('2d');
  c.fillStyle='#061d22';c.fillRect(0,0,256,144);
  c.fillStyle='#123e40';for(let i=12;i<256;i+=14)c.fillRect(i,42,1,79);for(let y=42;y<120;y+=13)c.fillRect(10,y,238,1);
  c.fillStyle='#67e0cc';c.font='bold 14px sans-serif';c.fillText(id==='training'?'УЧЕБНЫЙ СТЕНД':id==='brief'?'КАНАЛ / ЭВА':id==='markScope'?'ЧЁРНАЯ МЕТКА / 05':'АРХИВ / СЛОЙ 01',12,26);
  for(let i=0;i<111;i++){const height=id==='brief'?3+Math.abs(Math.sin(i*.27)*Math.cos(i*.12))*62:8+Math.abs(Math.sin(i*1.72))*40;c.fillRect(17+i*2,83-height/2,1.3,height);}
  c.fillStyle='#d5a56d';c.font='11px monospace';c.fillText(id==='brief'?'СВЯЗЬ / ГОТОВ':'ДАННЫЕ / РЕЗЕРВ',12,134);
  const texture=hold(new T.CanvasTexture(a));texture.encoding=T.sRGBEncoding;
  const screen=new T.Mesh(hold(new T.PlaneGeometry(1.05,.59)),hold(new T.MeshBasicMaterial({map:texture})));host.EdenScreenMotion?.apply(screen.material);screen.position.set(x,1.53,z+.02);screen.rotation.x=-.59;scene.add(screen);
  const panel=box(x,1.49,z-.018,1.15,.66,.1,palette.rail);panel.rotation.x=-.59;
 }
 function pictureFrame(name,x,y,z,scale){
  const group=new T.Group();group.name=name;group.position.set(x,y,z);group.scale.setScalar(scale);scene.add(group);
  const make=(dx,dy,dz,w,h,d,material)=>{const q=new T.Mesh(matbox,material);q.position.set(dx,dy,dz);q.scale.set(w,h,d);group.add(q);return q;};
  const frameMat=M(0x554331,.53,.06),rim=M(0xad8961,.40,.16);
  make(0,0,0,1.04,1.04,.13,frameMat);
  for(const side of [-1,1]){
   make(side*.498,0,.085,.022,1.018,.031,rim);
   make(0,side*.498,.085,1.018,.022,.031,rim);
  }
  const t=hold(new T.Texture());t.encoding=T.sRGBEncoding;t.repeat.set(1,709/1536);t.offset.set(0,433/1536);
  const img=doc.createElement('img');let closed=false;
  hold({dispose(){closed=true;img.onload=null;}});
  const picture=new T.Mesh(hold(new T.PlaneGeometry(.92,.92)),hold(new T.MeshBasicMaterial({map:t,toneMapped:false})));
  picture.position.z=.096;picture.visible=false;group.add(picture);
  const load=()=>{if(closed)return;t.image=img;t.needsUpdate=true;picture.visible=true;};
  let requested=false;
  group.userData.reveal=()=>{if(requested)return;requested=true;img.onload=load;img.src='art/expedition-relic.jpg';if(img.complete&&img.naturalWidth)load();};
  return group;
 }
 if(base){
  // The crew's copy belongs to the base from the start; the hangar original
  // is still discoverable independently and keeps its existing journal entry.
  const frame=pictureFrame('base-crew-portrait',12.5,2.14,-2.712,1.66);
  frame.userData.reveal();
  box(12.5,3.126,-2.699,1.88,.085,.097,palette.baseSeal).name='base-portrait-light';
  box(12.5,3.083,-2.695,1.63,.023,.064,palette.baseBlue);
  box(12.5,1.01,-2.716,2.59,.49,.09,palette.baseSeal).name='base-portrait-caption-back';
  plaque('КОТ ЭКИПАЖА «ЭДЕМА»',12.5,1.01,-2.667,2.41).name='base-portrait-caption';

  // Static signs face arrivals from the south. The sign boxes hang from
  // the existing gantry; the floor routes leave the aisle open at all heights.
  const dirs=[
   [-2.88,'←  ЛАБОРАТОРИИ','БИОЛОГИЯ  /  УЧЕБНИКИ','#80e4db','teal'],
   [0,'↑  ПОРТАЛ','АРХИВ  /  ВЫЛАЗКИ','#a5dceb','baseBlue'],
   [2.88,'ЗОНА ЭКИПАЖА  →','СНАБЖЕНИЕ  /  ФОТО ЭКИПАЖА','#f5b475','amber'],
  ];
  for(const [x,title,sub,ink,accent] of dirs){
   const w=2.67,y=4.07,z=1.006;
   for(const tip of [-1,1])box(x+tip*1.12,4.35,.819,.105,.48,.085,palette.baseMetal);
   box(x,y,.898,w+.11,.65,.205,palette.baseSeal).name='base-directory-back:'+accent;
   box(x,y-.344,.907,w,.045,.18,palette[accent]);
   const a=doc.createElement('canvas');a.width=620;a.height=134;const c=a.getContext('2d');
   c.fillStyle='#13222b';c.fillRect(0,0,620,134);
   c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(10,10,600,114);
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.font='bold 43px sans-serif';c.fillText(title,310,48,578);
   c.fillStyle='#deebef';c.font='bold 22px sans-serif';c.fillText(sub,310,99,578);
   const tex=hold(new T.CanvasTexture(a));tex.encoding=T.sRGBEncoding;
   const panel=new T.Mesh(hold(new T.PlaneGeometry(w,.59)),hold(new T.MeshBasicMaterial({map:tex})));
   panel.position.set(x,y,z);host.EdenScreenMotion?.apply(panel.material);panel.name='base-directory:'+accent;scene.add(panel);
  }
  const route=doc.createElement('canvas');route.width=512;route.height=1024;const brush=route.getContext('2d');
  for(const [points,tint] of [
   [[[48,967],[48,427],[23,380],[23,307]],'#54c6bd'],
   [[[339,967],[339,54]],'#9acfdc'],
   [[[436,967],[436,520],[478,462],[478,400]],'#efab68'],
  ]){
   brush.lineWidth=5;brush.lineJoin='bevel';brush.strokeStyle=tint;brush.beginPath();
   points.forEach(([x,y],i)=>i?brush.lineTo(x,y):brush.moveTo(x,y));brush.stroke();
   const [x,y]=points.at(-1);brush.fillStyle=tint;brush.beginPath();
   brush.moveTo(x,y-38);brush.lineTo(x-15,y+1);brush.lineTo(x+15,y+1);brush.closePath();brush.fill();
  }
  const marking=hold(new T.CanvasTexture(route));marking.encoding=T.sRGBEncoding;
  const painted=new T.Mesh(hold(new T.PlaneGeometry(7.21,21.6)),hold(new T.MeshBasicMaterial({map:marking,transparent:true,opacity:.77,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false})));
  painted.name='base-directory-floor';painted.rotation.x=-Math.PI*.5;painted.position.set(0,.015,2.04);scene.add(painted);
 }
 if(raid){
  const q=oxygenLab,width=q.x1-q.x0,depth=q.z1-q.z0,mid=(q.x0+q.x1)/2,z=(q.z0+q.z1)/2,entry=(q.door0+q.door1)/2;
  const pale=M(0x9ca9ad,.73),floor=M(0x526c73,.84,0,floorMap),lit=M(0xa6edf0,.5,.75);
  shell('hangar-oxygen-ceiling',mid,q.h+.13,z,width,.26,depth,pale);
  box(mid,.007,z,width-.24,.014,depth-.14,floor).name='hangar-oxygen-lab-floor';
  box(entry,q.h-.17,q.z1,q.door1-q.door0,.34,.33,pale);
  for(const x of [q.door0+.05,q.door1-.05])box(x,1.76,q.z1+.065,.10,3.54,.18,palette.rail);
  plaque('ЛАБОРАТОРИЯ O₂',entry,3.38,q.z1+.189,2.77).name='hangar-oxygen-lab-sign';
  for(const dx of [-2,2]){
   box(mid+dx,3.52,z,.29,.19,depth-.6,pale);
   box(mid+dx,3.412,z,.115,.033,depth-.77,lit);
  }
  for(const x of [q.x0+.15,q.x1-.15])box(x,.57,z,.16,1.14,depth-.4,pale);
 }
 let ring;
 for(const [id,[x,z]] of Object.entries(g.targets)){
  gatherCity=false;
  gatherBaseBench=base&&id!=='portal'?(id==='array'||id==='supply'?id:x<-3?'west':'centre'):'';
  if(id==='portal'||id==='return'){ring=portal(x,z,id==='portal');if(id==='return'){
   const sign=plaque(mode==='raid'?'ОБРАТНЫЙ ПОРТАЛ / ЭДЕМ':words[id],x,4.83,z+.12,mode==='raid'?4.8:4);
   if(mode==='raid')sign.name='hangar-eden-return-sign';
  }continue;}
  if(freight){
   const exit=id==='cargoExit',accent=id==='cargoScale'?palette.cargoAmber:palette.cargoIce;
   const h=exit?2.26:1.46;
   box(x,h/2,z,1.70,h,1.04,palette.cargoSteel).name='cargo-prop:'+id;
   box(x,h*.75,z+(exit?-.532:.53),1.41,.43,.048,palette.cargoDark);
   const labels={cargoExit:'НАЗАД / 06',cargoScale:'ПЛАТФОРМА',cargoLedger:'ВЕСОВАЯ',cargoCab:'ДИСПЕТЧЕР'};
   const label=plaque(labels[id],x,h*.75,z+(exit?-.558:.559),1.21);
   if(exit)label.rotation.y=Math.PI;
   box(x,h*.91,z+(exit?-.539:.539),1.11,.056,.055,accent);
   continue;
  }
  if(six){
   if(id==='sixWindow'){
    // Recessed observation panel. All geometry ends at the rear wall.
    const facing=z+.535, panel=doc.createElement('canvas');panel.width=960;panel.height=448;
    const c=panel.getContext('2d'),t=hold(new T.CanvasTexture(panel));t.encoding=T.sRGBEncoding;t.anisotropy=4;
    box(x,1.77,z,1.70,3.54,1.04,palette.sixMetal).name='six-prop:'+id;
    const frame=box(x,2.08,z,6.54,3.062,1.04,palette.sixGraphite);frame.name='six-window-frame';
    const pane=new T.Mesh(hold(new T.PlaneGeometry(6.10,2.846)),hold(new T.MeshBasicMaterial({map:t,toneMapped:false})));
    host.EdenScreenMotion?.apply(pane.material);pane.name='six-dry-window';pane.position.set(x,2.08,facing);scene.add(pane);
    for(const side of [-1,1]){
     box(x+side*3.13,2.08,facing+.023,.135,2.95,.072,palette.sixMetal);
     box(x+side*3.21,.405,facing+.026,.16,.494,.12,palette.sixGraphite);
    }
    const bar=M(0xf2ab6d,.52,.71);
    box(x,3.66,facing+.035,3.21,.077,.07,bar).name='six-window-status';
    function silhouette(px,head,scale,raise,tint){
     c.save();c.translate(px,head);c.scale(scale,scale);
     c.fillStyle=tint;c.strokeStyle='#679a92';c.lineWidth=2;
     c.beginPath();c.ellipse(0,0,26,32,-.06,0,Math.PI*2);c.fill();c.stroke();
     c.beginPath();c.moveTo(-14,28);c.lineTo(-14,43);c.lineTo(-54,53);c.quadraticCurveTo(-66,63,-68,97);
     c.lineTo(-58,222);c.lineTo(59,222);c.lineTo(66,98);c.quadraticCurveTo(63,64,52,54);c.lineTo(14,41);c.lineTo(14,29);c.closePath();c.fill();c.stroke();
     c.fillStyle='#98c9b9';c.fillRect(-18,83,27,6);
     if(raise){
      c.strokeStyle=tint;c.lineWidth=23;c.lineCap='round';c.beginPath();c.moveTo(48,70);c.lineTo(83,42);c.lineTo(101,2);c.stroke();
      c.fillStyle='#5b7972';c.beginPath();c.ellipse(104,-9,10,16,.22,0,7);c.fill();
     }
     c.restore();
    }
    function paint(stage){
     if(pane.userData.stage===stage)return;
     pane.userData.stage=stage;
     const backdrop=c.createLinearGradient(0,0,960,448);
     backdrop.addColorStop(0,'#1a2c31');backdrop.addColorStop(.5,'#3b786f');backdrop.addColorStop(1,'#172a2a');
     c.fillStyle=backdrop;c.fillRect(0,0,960,448);
     c.fillStyle='#152a2d';c.fillRect(0,38,960,18);c.fillRect(0,409,960,39);
     for(const xline of [116,480,844])c.fillRect(xline,0,13,425);
     c.fillStyle='#c6ebd8';for(const xline of [117,397,677])c.fillRect(xline,72,168,12);
     if(stage){
      silhouette(286,240,.79,false,'#172c34');
      if(stage!==3)silhouette(472,205,.99,stage===2,'#192e33');
      silhouette(634,238,.84,false,'#1c3038');
     }
     if(stage===2){
      const beacon=c.createRadialGradient(576,195,3,576,195,58);
      beacon.addColorStop(0,'rgba(236,247,189,.92)');beacon.addColorStop(.24,'rgba(225,243,156,.22)');beacon.addColorStop(1,'rgba(207,227,144,0)');
      c.fillStyle=beacon;c.fillRect(517,136,118,118);
      c.fillStyle='#f7f4b9';c.fillRect(573,192,7,6);
     }
     const glare=c.createLinearGradient(0,448,960,0);
     glare.addColorStop(0,'rgba(189,220,231,0)');glare.addColorStop(.36,stage?'rgba(181,215,220,.065)':'rgba(181,215,220,.42)');
     glare.addColorStop(.61,stage?'rgba(199,226,229,.045)':'rgba(199,226,229,.88)');glare.addColorStop(1,'rgba(204,214,222,.02)');
     c.fillStyle=glare;c.fillRect(0,0,960,448);
     c.fillStyle='#102228';c.fillRect(15,393,434,38);
     c.font='700 18px monospace';c.fillStyle=stage?'#b9ecda':'#f6ce9b';
     c.fillText(stage===3?'ПЕРЕХОД / ДВОЕ ОЖИДАЮТ':stage===2?'КОНТАКТ / ВИЗУАЛЬНЫЙ ОТВЕТ':stage===1?'СУХОЕ ОКНО / БЕЗ БЛИКОВ':'СУХОЕ ОКНО / ОТРАЖЕНИЕ',28,417);
     t.needsUpdate=true;
     const color=stage===2?0x7ae6cc:stage===1?0xa4dbcd:0xf2ab6d;
     bar.color.setHex(color);bar.emissive.setHex(color);
    }
    sixWindowVisual=paint;paint(0);
    continue;
   }
   if(id==='cargoHatch'){
    box(x,1.13,z,1.70,2.26,1.04,palette.sixMetal).name='six-cargo-door';
    box(x,1.11,z+.526,1.42,1.97,.049,palette.sixGraphite);
    box(x,2.02,z+.557,1.14,.085,.064,palette.sixAmber);
    plaque('ГРУЗЫ / 07',x,1.72,z+.558,1.22);
    continue;
   }
   const transfer=id==='sixTransfer',exit=id==='sixExit',relay=id==='sixDesk',accent=id==='sixMirror'?palette.sixAmber:palette.sixCyan;
   if(exit){
    box(x,1.13,z,1.70,2.26,1.03,palette.sixMetal).name='six-prop:'+id;
    box(x,1.11,z-.526,1.22,1.71,.033,palette.sixGraphite);
    const label=plaque('ПОДЪЁМ',x,1.71,z-.548,1.29);label.rotation.y=Math.PI;
   }else{
    box(x,.65,z,1.70,1.30,1.04,palette.sixMetal).name='six-prop:'+id;
    box(x,1.351,z,1.68,.12,1.02,palette.sixGraphite);
    const screen=box(x,1.76,z-.20,1.52,.62,.21,palette.sixGraphite);screen.rotation.x=-.19;
    const label=plaque(transfer?'ПЕРЕХОД':relay?'ПУЛЬТ СВЯЗИ':id==='sixMirror'?'КОНТРОЛЬ':'ЛИНИЯ ЭКИПАЖА',x,1.80,z-.078,1.42);label.rotation.x=-.19;
    if(relay){sixStatus=M(0xf3b171,.48,.7);box(x,2.106,z-.20,1.35,.052,.10,sixStatus).name='six-console-status';}
    else if(transfer){
     sixTransferLamp=M(0xf3b171,.48,.7);box(x,2.106,z-.20,1.35,.052,.10,sixTransferLamp).name='six-transfer-status';
     sixTransferClosed=plaque('ОЖИДАНИЕ',x,1.55,z+.548,1.17);
     sixTransferOpen=plaque('ПРОХОД / 1',x,1.55,z+.548,1.17);sixTransferOpen.visible=false;
    }else box(x,2.106,z-.20,1.35,.052,.10,accent);
    for(const n of [-1,0,1])box(x+n*.31,1.43,z+.26,.19,.055,.17,accent);
   }
   continue;
  }
  if(zero){
   if(id==='sixLift'){
    box(x,1.65,z,1.70,3.30,1.04,palette.zeroSteel).name='six-lift-in-zero';
    box(x,1.54,z+.531,1.26,2.64,.032,palette.zeroBlack);
    plaque('ЛИФТ / 06',x,2.56,z+.552,1.21);
    box(x,2.96,z+.535,1.23,.081,.05,palette.zeroB);
    continue;
   }
   if(id==='zeroDensity'){
    const art=doc.createElement('canvas');art.width=512;art.height=144;const c=art.getContext('2d');
    c.fillStyle='#0a1e23';c.fillRect(0,0,512,144);
    c.strokeStyle='#52a499';c.lineWidth=2;c.strokeRect(9,9,494,126);
    c.fillStyle='#a5e1d7';c.font='bold 34px monospace';c.fillText('ПЛОТНОМЕР',22,63);
    c.fillStyle='#b8c5c6';c.font='20px monospace';c.fillText('ВЕСЫ / МЕРНЫЙ СТАКАН',23,107);
    const t=hold(new T.CanvasTexture(art));t.encoding=T.sRGBEncoding;
    const screen=new T.Mesh(hold(new T.PlaneGeometry(1.40,.385)),hold(new T.MeshBasicMaterial({map:t,toneMapped:false})));
    const cabinet=box(x,.62,z,1.70,1.24,1.04,palette.zeroSteel);cabinet.name='zero-station:'+id;
    box(x,1.275,z,1.66,.08,.99,palette.zeroBlack);
    box(x,1.896,z-.360,1.49,.47,.139,palette.zeroBlack);
    host.EdenScreenMotion?.apply(screen.material);screen.name='zero-density-screen';screen.position.set(x,1.896,z-.288);scene.add(screen);
    for(const s of [-1,1])box(x+s*.62,1.511,z-.382,.093,.436,.091,palette.zeroSteel);
    box(x,1.362,z+.12,.49,.11,.44,palette.zeroBlack);
    box(x,1.440,z+.12,.38,.045,.36,palette.zeroSteel);
    for(const [dx,paint] of [[-.51,palette.zeroA],[.51,palette.zeroB]]){
     box(x+dx,1.343,z+.30,.238,.039,.249,palette.zeroBlack);
     box(x+dx,1.482,z+.30,.178,.254,.178,palette.zeroSteel);
     box(x+dx,1.614,z+.30,.183,.035,.183,paint);
     box(x+dx,1.495,z+.393,.10,.079,.011,paint);
    }
    densityLamp=M(0x557075,.52,.33);
    box(x,2.156,z-.366,1.43,.055,.12,densityLamp).name='zero-density-lamp';
    continue;
   }
   box(x,.66,z,1.70,1.32,1.04,palette.zeroSteel).name='zero-station:'+id;
   box(x,1.38,z,1.67,.17,1.0,palette.zeroBlack);
   box(x,1.02,z+.535,1.61,.39,.025,id==='zeroWest'?palette.zeroA:palette.zeroB);
   plaque(g.targets[id][2].toUpperCase(),x,1.02,z+.551,1.54).name='zero-sign:'+id;
   continue;
  }
  if(city||vault){
   if(vault){
    const f=box(x,.67,z,1.70,1.34,1.04,palette.vaultTrim);f.name='vault-fixture:'+id;
    box(x,1.40,z,1.52,.11,.88,palette.vaultBlack);
    box(x,1.01,z+.531,1.36,.24,.018,id==='vaultRedox'?palette.vaultAmber:palette.vaultTeal);
    plaque(g.targets[id][2].toUpperCase(),x,1.01,z+.544,1.33).name='vault-sign:'+id;
    continue;
   }
   gatherCity=true;
   const optional=id==='cityStamp'||id==='cityLog';
   const f=box(x,.67,z,1.70,1.34,1.04,palette.cityTrim);f.name='city-fixture:'+id;
   if(id!=='cityWater'&&id!=='cityGarden'&&!optional)box(x,1.39,z,1.49,.10,.88,palette.cityGlass);
   if(id==='cityWater'){
    // Replace the generic block without changing its existing solid footprint or interaction anchor.
    f.scale.set(1.59,1.10,.96);f.position.y=.57;
    const steel=palette.cityTrim,seal=palette.cityGlass,ice=palette.cityIce;
    const black=M(0x1c2a2e,.67,.06),painted=M(0x516a72,.49,.07,wallMap),ringMetal=M(0x839d9d,.49,.10);
    const station=new T.Group();station.position.set(x,0,z);station.name='city-water-station-equipment';scene.add(station);
    const cylGeo=hold(new T.CylinderGeometry(1,1,1,16)),glassGeo=hold(new T.CylinderGeometry(1,1,1,16,1,true));
    const vial=hold(new T.MeshPhysicalMaterial({color:0xb5e7ee,opacity:.22,transparent:true,roughness:.16,metalness:.1,depthWrite:false,side:T.DoubleSide}));
    const sampleA=M(0xcab16f,.38,.27),sampleB=M(0x82bbcb,.36,.19);
    const statusLamp=M(0xe4ac61,.37,.57);
    const barrel=(name,material,xx,y,zz,r,h,geom=cylGeo)=>{
     const item=new T.Mesh(geom,material);item.position.set(xx,y,zz);item.scale.set(r,h,r);item.name=name;station.add(item);return item;
    };
    // Opaque bezel, side supports and vents fit inside the old 1.7 m furniture.
    box(x,.108,z,1.67,.218,1.02,black);
    box(x,1.149,z,1.66,.111,1.007,painted);
    box(x,.56,z+.489,1.28,.659,.046,black);
    for(const dir of [-1,1]){
     box(x+dir*.728,.635,z, .188,.95,.951,painted);
     box(x+dir*.733,.363,z+.501,.125,.40,.026,ringMetal);
     box(x+dir*.652,.565,z+.514,.025,.32,.012,ringMetal);
    }
    for(let i=0;i<6;i++)box(x-.20,.36+i*.035,z+.521,.54,.010,.009,steel);
    box(x+.389,.60,z+.510,.32,.285,.019,painted);
    for(let i=0;i<3;i++)box(x+.39,.537+i*.055,z+.524,.20,.012,.007,i===2?ice:ringMetal);
    const header=box(x,2.426,z-.118,1.62,.24,.566,black);
    const label=plaque('ВОДОКОНТРОЛЬ  /  04',x,2.404,z+.168,1.49);
    label.name='city-sign:cityWater';header.name='city-water-canopy';
    for(const dir of [-1,1]){
     box(x+dir*.716,1.793,z-.360,.108,1.24,.123,steel);
     box(x+dir*.613,2.307,z-.133,.195,.037,.367,ice);
    }
    box(x,1.735,z-.373,1.341,.71,.164,steel);
    box(x,1.736,z-.280,1.238,.623,.033,black);
    box(x,2.198,z-.276,.99,.051,.035,statusLamp).name='city-water-state';
    const hud=doc.createElement('canvas');hud.width=512;hud.height=256;const c=hud.getContext('2d'),t=hold(new T.CanvasTexture(hud));t.encoding=T.sRGBEncoding;t.anisotropy=4;
    const face=new T.Mesh(hold(new T.PlaneGeometry(1.141,.544)),hold(new T.MeshBasicMaterial({map:t,toneMapped:false})));
    face.position.set(x,1.731,z-.259);host.EdenScreenMotion?.apply(face.material);face.name='city-water-readout';scene.add(face);
    const tubeRail=box(x,1.263,z+.165,1.147,.044,.552,seal);
    tubeRail.name='city-water-sample-tray';
    for(const [side,mark,fluid] of [[-1,'А',sampleA],[1,'Б',sampleB]]){
     const u=side*.382,zz=.17;
     barrel('city-water-vial-rim:'+mark,ringMetal,u,1.302,zz,.171,.075);
     barrel('city-water-sample:'+mark,fluid,u,1.487,zz,.105,.27);
     barrel('city-water-vial-glass:'+mark,vial,u,1.531,zz,.118,.42,glassGeo);
     barrel('city-water-vial-cap:'+mark,steel,u,1.743,zz,.132,.068);
     barrel('city-water-vial-lock:'+mark,seal,u,1.782,zz,.115,.023);
     box(x+u,1.543,z+zz+.122,.093,.028,.009,fluid);
     const s=plaque('ПРОБА '+mark,x+u,1.219,z+.450,.36);s.name='city-water-sample-label:'+mark;
    }
    paintWaterStation=done=>{
     if(face.userData.complete===done)return;
     face.userData.complete=done;c.fillStyle='#0b1c22';c.fillRect(0,0,512,256);
     c.fillStyle='#24434b';c.fillRect(11,10,490,40);c.fillRect(11,206,490,40);
     c.font='700 23px monospace';c.fillStyle='#b9e3e3';c.fillText('ВОДОКОНТРОЛЬ / ПОЛЕВОЙ УЗЕЛ',25,39);
     const tint=done?'#80e2b9':'#f5c088';c.fillStyle=tint;c.fillRect(467,25,11,11);
     c.font='700 28px monospace';c.fillText(done?'СРАВНЕНИЕ СОХРАНЕНО':'ПРОВЕРЬ ДВЕ ПРОБЫ',24,88);
     for(const [i,sample] of ['А','Б'].entries()){
      const y=116+i*41;c.fillStyle=i?'#3e6775':'#76725a';c.fillRect(75,y,359,23);
      c.fillStyle='#b9e3e3';c.font='700 17px monospace';c.fillText(sample,36,y+17);
      c.fillStyle='#0f2228';for(let j=1;j<12;j++)c.fillRect(75+30*j,y,2,23);
     }
     c.font='700 17px monospace';c.fillStyle='#b5d3d5';c.fillText(done?'ДАННЫЕ В ЖУРНАЛЕ':'ДАТЧИК ГОТОВ К КАЛИБРОВКЕ',24,231);
     t.needsUpdate=true;
     statusLamp.color.setHex(done?0x69ddb0:0xe4ac61);statusLamp.emissive.copy(statusLamp.color);statusLamp.emissiveIntensity=done?.92:.57;
    };
    paintWaterStation(false);
    continue;
   }
   if(id==='cityGarden'){
    const alloy=palette.gardenMetal, soil=palette.gardenSoil, rim=palette.gardenLine, casing=palette.cityTrim, lamp=palette.gardenGrow;
    f.scale.set(1.59,1.26,.94);f.position.y=.65;
    const add=(dx,y,dz,w,h,d,m)=>box(x+dx,y,z+dz,w,h,d,m);
    add(0,.103,0,1.66,.196,1.00,rim);
    add(0,1.297,0,1.66,.18,1.02,alloy);
    add(0,.72,.477,1.19,.67,.031,rim);
    for(const dir of [-1,1]){
     add(dir*.68,.56,.477,.12,.87,.027,alloy);
     add(dir*.724,1.76,-.36,.1,.79,.13,alloy);
     add(dir*.681,2.14,-.121,.22,.036,.52,lamp);
    }
    for(let i=0;i<6;i++)add(-.261,.57+i*.042,.499,.41,.018,.014,alloy);
    add(.28,.722,.499,.30,.15,.029,alloy);
    add(0,1.20,.49,.98,.050,.025,palette.gardenReady).name='city-garden-indicator';
    add(0,2.211,-.17,1.64,.137,.66,casing);
    add(0,2.131,-.057,1.19,.03,.35,lamp);
    add(0,1.82,-.359,1.25,.48,.12,alloy);
    add(0,1.82,-.290,1.18,.40,.018,rim);
    const trayFace=(label,dx)=>{
     const p=plaque(label,x+dx,1.387,z+.362,.54);
     p.name='city-garden-label:'+label;
    };
    for(const [side,label] of [[-1,'СУХОЙ'],[1,'ВЛАЖНЫЙ']]){
     add(side*.351,1.449,-.017,.63,.104,.68,rim);
     add(side*.351,1.502,-.017,.521,.024,.559,soil);
     for(const m of [-1,1]){
      add(side*.351+m*.279,1.522,-.017,.055,.087,.66,alloy);
      add(side*.351,1.521,-.017+m*.296,.5,.076,.064,alloy);
     }
     for(const zz of [-.168,.064])add(side*.351,1.513,zz,.491,.010,.012,rim);
     trayFace(label,side*.351);
    }
    const specs=Array.from({length:10},(_,i)=>[-.171+i%5*.086,-.175+Math.floor(i/5)*.24]);
    const seedGeo=hold(new T.SphereGeometry(1,8,6)),seedMat=M(0xa98258,.82,.04);
    const bare=hold(new T.InstancedMesh(seedGeo,seedMat,20));bare.name='city-garden-seeds';
    for(let side=0;side<2;side++)for(const [i,[dx,dz]] of specs.entries()){
     v.position.set(x+(side?.351:-.351)+dx,1.531,z+dz);
     v.rotation.set(.13,i*1.71,.12);v.scale.set(.026,.013,.034);v.updateMatrix();bare.setMatrixAt(10*side+i,v.matrix);
    }
    scene.add(bare);
    const sproutMat=hold(new T.MeshStandardMaterial({color:0xb9de90,vertexColors:true,side:T.DoubleSide,roughness:.80,emissive:0x427229,emissiveIntensity:.42}));
    const sprouts=hold(new T.InstancedMesh(hold(leafMesh(T,false)),sproutMat,8));sprouts.name='city-garden-result-sprouts';
    for(let i=0,j=0;i<specs.length;i++){
     if(i===2||i===8)continue;
     const [dx,dz]=specs[i];v.position.set(x+.351+dx,1.54,z+dz);v.rotation.set(0,i*1.81,0);v.scale.setScalar(.095+(i%3)*.016);
     v.updateMatrix();sprouts.setMatrixAt(j++,v.matrix);
    }
    sprouts.visible=false;scene.add(sprouts);
    const cv=doc.createElement('canvas');cv.width=512;cv.height=192;
    const ctx=cv.getContext('2d'),texture=hold(new T.CanvasTexture(cv));texture.encoding=T.sRGBEncoding;
    const statusFace=new T.Mesh(hold(new T.PlaneGeometry(1.12,.355)),hold(new T.MeshBasicMaterial({map:texture,toneMapped:false})));
    statusFace.position.set(x,1.817,z-.278);host.EdenScreenMotion?.apply(statusFace.material);statusFace.name='city-sign:cityGarden';scene.add(statusFace);
    paintGarden=(state,ready)=>{
     const measured=ready||typeof state?.wet==='number'&&typeof state?.dry==='number';
     const dry=measured?0:state?.dry?'ГОТОВ':'—',wet=measured?8:state?.wet?'ГОТОВ':'—';
     const code=[dry,wet,ready].join('|');
     if(statusFace.userData.code===code)return;
     statusFace.userData.code=code;statusFace.userData.measured=measured;
     sprouts.visible=measured;
     ctx.fillStyle='#132323';ctx.fillRect(0,0,512,192);
     ctx.fillStyle='#2c4440';ctx.fillRect(12,10,488,39);ctx.fillRect(12,146,488,36);
     ctx.font='700 21px monospace';ctx.fillStyle='#d3e4da';ctx.fillText('ОПЫТНЫЙ САД / СЕМЕНА',27,37);
     ctx.font='700 17px monospace';ctx.fillStyle='#e7bb83';ctx.fillText('СУХОЙ ЛОТОК',27,77);
     ctx.fillStyle='#a2d9bf';ctx.fillText('ВЛАЖНЫЙ ЛОТОК',276,77);
     ctx.font='700 26px monospace';ctx.fillStyle='#eee2cc';ctx.fillText(measured?'0 ИЗ 10':dry,27,118);
     ctx.fillStyle='#accf99';ctx.fillText(measured?'8 ИЗ 10':wet,276,118);
     ctx.fillStyle=ready?'#9bddbd':'#c3d6c7';ctx.font='700 16px monospace';
     ctx.fillText(ready?'СРАВНЕНИЕ СОХРАНЕНО':measured?'МОДЕЛЬ · ЧЕРЕЗ 72 ЧАСА':'УСЛОВИЯ: ОДИНАКОВЫЙ СВЕТ',27,170);
     texture.needsUpdate=true;
    };
    paintGarden(null,false);
    continue;
   }
   if(oxygenPost.has(id)){
    const accent=id==='cityOxWarm'?palette.oxygenWarm:palette.oxygenBlue;
    if(id==='cityOxygen'){
     box(x,1.91,z-.12,1.21,.91,.61,palette.cityTrim);
     box(x,1.90,z+.191,1.09,.75,.026,palette.cityGlass);
     box(x,2.18,z+.208,.71,.096,.018,palette.oxygenBeam).name='city-oxygen-beacon';
     plaque('ПРИЁМ ДАННЫХ / O₂',x,1.78,z+.210,1.02).name='city-sign:'+id;
    }else{
     const tank=new T.Mesh(hold(new T.CylinderGeometry(.34,.34,.65,20)),accent);
     tank.position.set(x-.18,1.745,z-.05);scene.add(tank);
     const band=hold(new T.CylinderGeometry(.356,.356,.072,20));
     for(const y of [1.50,1.97]){
      const m=new T.Mesh(band,palette.cityTrim);m.position.set(x-.18,y,z-.05);scene.add(m);
     }
     box(x-.18,2.10,z-.05,.37,.11,.34,palette.cityGlass);
     box(x+.46,1.65,z-.04,.38,.50,.40,palette.cityTrim);
     box(x+.46,1.66,z+.17,.20,.091,.022,accent);
     plaque(g.targets[id][2].toUpperCase(),x,1.05,z+.541,1.40).name='city-sign:'+id;
    }
    continue;
   }
   if(optional){
    const departures=id==='cityStamp', shade=palette.cityGlass, alloy=palette.cityTrim;
    f.scale.set(1.59,departures?.32:1.23,.94);f.position.y=departures?.20:.64;
    const add=(dx,y,dz,w,h,d,m)=>box(x+dx,y,z+dz,w,h,d,m);
    const capY=departures?2.36:1.74, centerY=departures?1.77:1.36, panelH=departures?.85:.57;
    add(0,.081,0,1.68,.17,1.02,shade);
    for(const side of [-1,1]){
     add(side*.663,capY*.49,-.13,.14,capY*.96,.58,alloy);
     add(side*.681,.28,.405,.16,.31,.16,alloy);
     add(side*.70,centerY,.259,.10,panelH+.04,.07,alloy);
    }
    const visor=add(0,capY,0,1.68,.14,.95,shade);
    visor.name='city-west-housing:'+id;
    add(0,capY-.077,.121,1.38,.018,.48,palette.cityAmber);
    add(0,centerY,.131,1.45,panelH+.15,.36,alloy);
    add(0,centerY,.319,1.35,panelH+.042,.033,shade);
    if(departures){
     add(0,.804,-.138,1.15,.42,.49,shade);
     for(const side of [-1,1]) for(let i=0;i<4;i++)add(side*.324,.70+i*.057,.113,.31,.014,.026,alloy);
     add(0,1.04,-.069,.87,.030,.38,palette.cityAmber);
    }else{
     add(0,.69,.478,1.21,.31,.032,shade);
     for(let i=0;i<8;i++)add(-.48+i*.137,.726,.500,.079,.014,.016,alloy);
     for(let i=0;i<3;i++)add(.21+i*.13,.591,.502,.041,.045,.02,i?alloy:palette.cityAmber);
     add(.631,1.425,-.278,.036,.80,.041,alloy);
    }
    const screen=doc.createElement('canvas');screen.width=600;screen.height=departures?360:256;
    const c=screen.getContext('2d'),t=hold(new T.CanvasTexture(screen));t.encoding=T.sRGBEncoding;t.anisotropy=4;
    const face=new T.Mesh(hold(new T.PlaneGeometry(1.29,panelH)),hold(new T.MeshBasicMaterial({map:t,toneMapped:false})));
    host.EdenScreenMotion?.apply(face.material);face.position.set(x,centerY,z+.338);face.name='city-sign:'+id;scene.add(face);
    const h=screen.height;
    const write=(line,size,px,py,col)=>{c.fillStyle=col;c.font='700 '+size+'px monospace';c.fillText(line,px,py);};
    westDisplays[id]=state=>{
     if(face.userData.stage===state)return;
     face.userData.stage=state;
     const warm='#f7c586',teal='#91dbbd',dim='#adc8cf',tone=state===2?teal:warm;
     const back=c.createLinearGradient(0,0,0,h);back.addColorStop(0,'#1d3038');back.addColorStop(1,'#0b171f');
     c.fillStyle=back;c.fillRect(0,0,600,h);
     c.fillStyle='#283e45';c.fillRect(13,13,574,56);c.fillRect(13,h-62,574,48);
     c.fillStyle=tone;c.fillRect(27,31,9,25);
     write(departures?'ЭВАКУАЦИЯ / ТЕРМИНАЛ 04':'ЗАПАДНЫЙ ПОСТ СВЯЗИ',27,51,53,'#d7e7e8');
     if(departures){
      write('ПОСЛЕДНИЙ РЕЙС',30,29,116,dim);
      write('06:37',104,24,224,warm);
      write('ОТПРАВЛЕН',28,368,211,warm);
      write('РЕЗЕРВ: ЗАПАДНЫЙ ПОСТ',25,27,277,dim);
     }else{
      write(state===2?'06:41':state===1?'БУФЕР ГОТОВ':'РЕЗЕРВНЫЙ УЗЕЛ',state===2?72:46,27,148,tone);
      for(let i=0;i<15;i++){c.fillStyle=state?tone:'#475c63';const bar=(i*17)%25+6;c.fillRect(458+i*7,164-bar,4,bar);}
     }
     write(state===2?'ЗАПИСЬ В ЖУРНАЛЕ':departures?'ГОРОДСКИЕ ЧАСЫ':state?'ЛОКАЛЬНАЯ КОПИЯ':'ОЖИДАНИЕ ОТМЕТКИ О РЕЙСЕ',22,28,h-31,tone);
     t.needsUpdate=true;
    };
    westDisplays[id](0);
    continue;
   }
   box(x,.97,z+.531,1.37,.28,.018,id==='cityWater'||id==='cityGarden'?palette.cityIce:palette.cityAmber);
   plaque(g.targets[id][2].toUpperCase(),x,.97,z+.544,1.35).name='city-sign:'+id;
   continue;
  }
  if(mark&&id==='markCrew'){plaque(words[id],x,3.08,z+.42,3.2);continue;}
  if(mark&&id==='markPanel'){
   box(x,1.18,z,1.86,2.35,.78,palette.markCoal);
   box(x,1.30,z+.42,1.60,1.35,.08,palette.markSteel);
   box(x,1.88,z+.49,.41,.41,.05,palette.markCoal).rotation.z=Math.PI/4;
   for(const dx of [-.53,0,.53])box(x+dx,1.05,z+.481,.12,.30,.10,dx?palette.markCyan:palette.markGlow);
   plaque(words[id],x,2.73,z+.46,2.3);continue;
  }
  if(mark&&id==='markScope'){
   box(x,.57,z,1.85,1.16,.94,palette.markCoal);box(x,1.19,z,2.02,.20,1.12,palette.markSteel);
   consoleFace(id,x,z-.14);
   box(x,1.32,z+.38,.98,.052,.19,palette.markCoal);
   for(const dx of [-.32,0,.32])box(x+dx,1.38,z+.40,.16,.062,.10,dx?palette.markCyan:palette.markGlow);
   plaque(words[id],x,2.33,z+.19,2.45);continue;
  }
  if(edge&&id==='voidKey'){plaque(words[id],x,5.31,z+.31,3.92);continue;}
  if(edge&&id==='bootTrace'){
   const leather=M(0x5c4c45,.9),heel=M(0x242631,.84);
   for(const [dx,dz] of [[.12,.16],[-.26,-.54],[.29,-1.23]]){
    const a=box(x+dx,.013,z+dz,.19,.025,.30,leather);a.rotation.y=-.19;
    box(x+dx,.016,z+dz+.21,.16,.022,.12,heel).rotation.y=-.19;
   }
   const tape=box(x,.06,z-.22,.37,.10,.17,palette.voidGold);markers[id]=tape;
   plaque(words[id],x,1.18,z-.07,1.65);continue;
  }
  if(id==='secret'){const frame=pictureFrame('raid-hidden-portrait',x,1.40,z,1);if(!viewer)frame.userData.reveal();markers[id]=frame;continue;}
  if(base&&id==='sync'){
   const housing=box(x,.68,z,1.84,1.36,1.14,palette.baseBulk);housing.name='base-sync-workstation';
   box(x,1.39,z,1.89,.12,1.16,palette.baseMetal);
   box(x,1.73,z-.29,1.65,.53,.19,palette.baseSeal);
   mounted('03:17 / СВЕРКА',x,1.105,z+.574,1.37,'sync','teal',true);
   for(let i=0;i<6;i++)box(x+(i-2.5)*.182,1.464,z+.25,.13,.025,.18,palette.baseSeal);
   syncLamp=M(0xe4a567,.48,.60);
   box(x,1.73,z-.172,1.23,.066,.057,syncLamp).name='base-sync-indicator';
   continue;
  }
  if(base&&id==='supply'){
   const [w,d]=baseFurniture.supply;
   const body=box(x,.81,z,w,1.48,d,palette.baseBulk);body.name='base-supply-locker';
   box(x,.16,z,w-.19,.28,d-.08,palette.baseSeal);
   box(x,1.60,z,w,.16,d,palette.baseMetal);
   box(x,1.05,z+d/2+.021,w-.19,.88,.04,palette.baseMetal);
   box(x,.64,z+d/2+.051,w-.30,.11,.056,palette.baseSeal);
   box(x+.47,1.20,z+d/2+.052,.22,.33,.06,palette.baseSeal);
   box(x+.47,1.25,z+d/2+.083,.083,.045,.02,palette.teal);
   for(let j=0;j<5;j++)box(x+(j-2)*.104,1.35,z+d/2+.047,.054,.11,.02,palette.baseSeal);
   mounted('04 / СНАБЖЕНИЕ',x-.28,1.04,z+d/2+.041,.94,'supply','amber');
   continue;
  }
  if(base&&id==='microscope'){
   const white=M(0xb9bdb4,.41),dark=M(0x33434a,.51),optic=M(0x163f4a,.22,.17);
   const table=box(x,1.12,z,2.18,.15,1.04,palette.rib);table.name='microscope-workbench';
   for(const side of [-1,1])box(x+side*.88,.56,z,.16,1.06,.9,palette.rib);
   box(x,.25,z,1.96,.11,.81,palette.rail);box(x-.41,1.24,z,.79,.11,.67,white);
   const arm=box(x-.42,1.60,z-.22,.19,.70,.18,white);arm.rotation.x=-.26;
   box(x-.42,1.89,z-.14,.22,.19,.37,white);
   const cyl=(xx,yy,zz,top,bottom,height,m,rotation=0)=>{
    const mesh=new T.Mesh(hold(new T.CylinderGeometry(top,bottom,height,20)),m);
    mesh.position.set(xx,yy,zz);mesh.rotation.x=rotation;scene.add(mesh);return mesh;
   };
   cyl(x-.42,2.03,z+.015,.08,.125,.34,white,-.42);
   cyl(x-.42,2.196,z-.058,.089,.087,.10,dark,-.42);
   cyl(x-.42,2.253,z-.079,.061,.061,.01,optic,-.42);
   cyl(x-.42,1.77,z+.03,.134,.105,.12,dark);
   for(const [dx,l,col] of [[-.069,.11,0xce734b],[.061,.16,0x8db27d]]){
    cyl(x-.42+dx,1.67,z+.056,.042,.040,l,white);
    cyl(x-.42+dx,1.67-l*.35,z+.056,.043,.043,.029,M(col,.5));
   }
   box(x-.42,1.52,z+.07,.49,.059,.42,dark);
   box(x-.42,1.56,z+.07,.23,.015,.105,optic);
   const dial=cyl(x-.255,1.618,z-.21,.107,.107,.09,dark);dial.rotation.z=Math.PI*.5;
   const tray=box(x+.48,1.25,z+.11,.75,.095,.45,dark);tray.name='microscope-slide-tray';
   for(const [i,m] of [palette.glass,palette.copper,palette.teal].entries()){
    box(x+.26+i*.22,1.311,z+.12,.163,.022,.29,m);
    box(x+.26+i*.22,1.327,z+.133,.081,.014,.082,white);
   }
   mounted('БИО / МИКРОСКОП',x,1.092,z+.52,1.30,'microscope','teal',true);continue;
  }
  if(base&&id==='osmosis'){
   const deck=M(0x778e89,.48), glass=M(0x93c6cb,.29), plant=M(0xc8ab72,.81);
   glass.transparent=true;glass.opacity=.58;glass.side=T.DoubleSide;
   const cyl=hold(new T.CylinderGeometry(.21,.185,.36,22,1,true));
   const fill=hold(new T.CylinderGeometry(.197,.176,.14,22));
   for(const d of [-1,1])box(x+d*.98,.58,z,.18,1.12,.87,palette.rib);
   box(x,1.13,z,2.24,.14,1.09,deck);
   for(const [dx,color] of [[-.72,0x65a5aa],[-.10,0x7f83c2]]){
    const cup=new T.Mesh(cyl,glass);cup.position.set(x+dx,1.38,z+.06);scene.add(cup);
    const liquid=new T.Mesh(fill,M(color,.27));liquid.position.set(x+dx,1.30,z+.06);scene.add(liquid);
    box(x+dx,1.24,z+.06,.42,.06,.42,palette.rib);
   }
   box(x+.63,1.26,z+.08,.58,.17,.57,palette.rail);box(x+.63,1.36,z+.08,.46,.043,.43,deck);
   box(x+.63,1.27,z+.371,.23,.066,.018,palette.teal);
   box(x+.62,1.417,z+.07,.26,.069,.14,plant).rotation.y=.32;
   mounted('БИО / ОСМОС',x,1.096,z+.545,1.30,'osmosis','teal',true);
   continue;
  }
  if(base&&id==='lera'){
   // Do not enlarge the centre laboratory batch with furniture across the hall.
   gatherBaseBench='lera';
   const seat=M(0x516f71,.61),trim=M(0x25363e,.61);
   box(x,.49,z,2.18,.79,1.32,trim);
   box(x,.91,z,2.16,.19,1.32,seat).name='lera-crew-cot';
   box(x,1.35,z-.55,2.18,.72,.19,seat);
   for(const dx of [-.98,.98])box(x+dx,1.18,z,.14,.40,1.17,palette.rail);
   mounted('ПОСТ ЭКИПАЖА',x,.88,z+.678,1.22,'lera','teal',true);
   gatherBaseBench='';
   const crew=leraCrew=new T.Group();crew.name='lera-seated';crew.position.set(x-.24,0,z);crew.visible=false;scene.add(crew);
   const fabric=M(0x526d7a,.89),seams=M(0x253e4a,.76),visor=M(0x18373b,.31),shell=M(0x849ca0,.57),patch=M(0xd0a76e,.52);
   const sphere=hold(new T.SphereGeometry(1,14,10));
   function lump(dx,y,dz,w,h,d,m){
    const part=new T.Mesh(sphere,m);part.position.set(dx,y,dz);part.scale.set(w,h,d);crew.add(part);return part;
   }
   lump(0,1.31,-.27,.30,.34,.19,fabric);
   lump(0,1.62,-.23,.12,.12,.13,seams);
   lump(0,1.78,-.22,.19,.228,.18,shell);
   lump(0,1.789,-.087,.165,.118,.065,visor);
   lump(.195,1.76,-.22,.037,.09,.08,patch);
   for(const dx of [-.16,.16]){
    lump(dx,1.034,.03,.143,.115,.39,fabric);
    lump(dx,.845,.39,.117,.26,.12,fabric);
    lump(dx,.60,.48,.139,.10,.19,seams);
   }
   for(const side of [-1,1]){
    lump(side*.287,1.29,-.20,.12,.18,.12,seams);
    lump(side*.307,1.12,-.05,.094,.24,.093,fabric).rotation.x=.56;
    lump(side*.24,1.076,.19,.085,.098,.15,seams);
   }
   const badge=new T.Mesh(matbox,patch);badge.position.set(-.125,1.36,-.087);badge.scale.set(.084,.036,.014);crew.add(badge);
   leraReadout=M(0x698382,.48,.6);
   box(x+.81,1.28,z+.46,.17,.066,.044,leraReadout).name='lera-status';
   continue;
  }
  if(base&&(id==='books'||id==='mix')){
   const book=id==='books',width=book?2.45:2.76;
   box(x,.11,z,width,.22,1.03,palette.rail);
   box(x,1.13,z,width,.17,1.07,palette.rib);
   for(const side of [-1,1]){
    box(x+side*(width/2-.13),.63,z,.19,1.02,.94,palette.rib);
    box(x+side*(width/2-.10),.63,z+.47,.09,.71,.07,palette.glass);
   }
   if(book){
    for(const [dx,col] of [[-.49,0x53a489],[.49,0xb58055]]){
     const cover=M(col,.57),paper=M(0xc6c7b5,.82);
     box(x+dx,1.27,z+.09,.74,.16,.59,cover);
     box(x+dx,1.27,z+.396,.64,.105,.022,paper);
     box(x+dx,1.361,z-.02,.47,.023,.14,palette.glass);
    }
    mounted('01 / БИОЛОГИЯ',x-.55,1.107,z+.535,.97,'books-bio','teal',true);
    mounted('02 / ХИМИЯ',x+.55,1.107,z+.535,.97,'books-chem','amber',true);
   }else{
    const glass=M(0x95b7bd,.21),shape=hold(new T.LatheGeometry([[.00,0],[.30,0],[.34,.055],[.13,.51],[.11,.67],[.13,.70]].map(([a,b])=>new T.Vector2(a,b)),24));
    glass.transparent=true;glass.opacity=.55;glass.side=T.DoubleSide;
    for(const [i,dx] of [-.39,.38].entries()){
     const flask=new T.Mesh(shape,glass);flask.position.set(x+dx,1.22,z+.13);flask.name='base-flask-'+i;scene.add(flask);
     const support=box(x+dx,1.22,z+.14,.71,.036,.74,palette.rail);
     support.name='base-flask-tray-'+i;
     box(x+dx,1.252,z+.508,.50,.014,.026,i?palette.teal:palette.amber);
    }
    const vessel=hold(new T.CylinderGeometry(.14,.15,.36,16));
    for(const [i,m] of [palette.amber,palette.teal,palette.white].entries()){
     const xx=x+[-1.00,-.84,1.01][i],zz=z+[-.26,.24,-.23][i];
     const bottle=new T.Mesh(vessel,m);bottle.position.set(xx,1.395,zz);scene.add(bottle);
     box(xx,1.598,zz,.15,.059,.14,palette.rail);
     box(xx,1.395,zz+.145,.16,.085,.02,palette.glass);
    }
    mounted('ХИМИЯ / РАСТВОРЫ',x,1.094,z+.535,1.31,'mix','amber',true);
   }
   continue;
  }
  if(base&&(id==='brief'||id==='array'||id==='training')){
   box(x,.08,z,1.68,.16,1.17,palette.rail);
   box(x,.62,z,.66,1.13,.58,palette.rail);
   for(const side of [-1,1]){
    box(x+side*.49,.48,z,.15,.78,.62,palette.rib);
    box(x+side*.64,.22,z,.23,.33,.79,palette.rail);
    box(x+side*.42,.61,z+.3,.09,.38,.07,id!=='array'?palette.teal:palette.amber);
   }
   box(x,1.12,z,1.46,.22,.93,palette.rib);
   box(x,1.235,z+.26,1.09,.025,.22,palette.rail);
   for(let i=0;i<9;i++)box(x+(i-4)*.095,1.254,z+.28,.069,.023,.10,i===2||i===6?palette.teal:palette.edge);
   consoleFace(id,x,z);
   mounted(id==='brief'?'ЭВА / СВЯЗЬ':id==='array'?'АРХИВ':'УЧЕБНЫЙ СТЕНД',x,1.101,z+.465,1.18,id,id==='array'?'amber':'teal',true);continue;
  }
  if(id==='bayCache'||id==='bayNote'){
   const f=g.fixtures.find(o=>o.id===id),cab=id==='bayCache'&&(x<0);
   box(x,f.h/2,z,f.w,f.h,f.d,palette.steel).name='hangar-calibration-prop:'+id;
   if(cab){
    const leds=[palette.blue,palette.violet,palette.red];
    for(let i=0;i<3;i++){
     box(x+(i-1)*.43,1.22,z+.343,.34,.31,.053,palette.rail);
     box(x+(i-1)*.43,1.22,z+.378,.15,.13,.021,leds[i]);
    }
    plaque('ШКАФ / К-04',x,1.51,z+.348,1.25);
   }else{
    box(x,.94,z+.353,1.14,.28,.05,palette.rail);
    plaque('ЛИСТ СМЕНЫ',x,.94,z+.387,1.08);
   }
   continue;
  }
  const tall=['lab','chem','transp','spectra','core'].includes(id);
  const f=box(x,tall?.64:.42,z,tall?1.31:.87,tall?1.27:.84,tall?.92:.73,palette.rail);
  box(x,tall?1.35:.89,z,tall?1.15:.73,.13,tall?.76:.60,palette.edge);
  const tag=box(x,tall?1.43:.98,z+.19,tall?.67:.30,.065,.22,id==='artifact'?palette.amber:palette.teal);
  if(id==='chem'||id==='spectra'){
   box(x, .12,z, 2.85,.22,1.3,palette.edge);
   const vessel=hold(new T.CylinderGeometry(.13,.11,.25,12)), liquid=hold(new T.CylinderGeometry(.095,.088,.12,12));
   const shell=M(0x77959e,.37), colors=[palette.teal,palette.amber,palette.teal];
   for(let i=0;i<3;i++){
    const dx=(i-1)*.34, cup=new T.Mesh(vessel,shell), fill=new T.Mesh(liquid,colors[i]);
    cup.position.set(x+dx,1.51,z-.21);fill.position.set(x+dx,1.676,z-.21);scene.add(cup,fill);
   }
  }
  if(id==='core'){
   const panel=box(x,1.67,z,1.47,.66,.2,palette.rail);panel.rotation.x=-.26;
   for(let j=0;j<7;j++)box(x+(j-3)*.153,1.72+(j%3)*.06,z+.14,.077,.13,.043,j===3?palette.amber:palette.ice);
  }else if(id==='prism'){
   const jewel=new T.Mesh(hold(new T.OctahedronGeometry(.55)),M(0x8be4c4,.2,.9));
   jewel.position.set(x,1.38,z);jewel.rotation.z=.21;scene.add(jewel);markers.prism=jewel;
  }else if(id==='transp'){
   const pot=hold(new T.CylinderGeometry(.13,.1,.23,10)),leaf=hold(new T.SphereGeometry(.19,8,6));
   for(const dx of [-.35,0,.35]){
    const cup=new T.Mesh(pot,palette.amber);cup.position.set(x+dx,1.5,z-.15);scene.add(cup);
    if(dx<.1){const plant=new T.Mesh(leaf,palette.teal);plant.position.set(x+dx,1.68,z-.16);plant.scale.set(1,.42,.65);scene.add(plant);}
   }
  }
  if(id!=='prism')markers[id]=tag;
  if(id==='core')plaque(words[id],x,1.10,z+.472,1.08);
  else plaque(words[id],x,tall?2.16:1.75,z+.19,tall?2.65:2.00);
 }
 gatherCity=false;
 if(city){
  // Instance the same opaque street and station materials within geographically
  // compact sectors. Huge continuous roads remain separate from façade trim.
  // Three r128 cannot frustum-cull the union of instance transforms itself.
  const groups=new Map(),unitBounds=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5)),piece=new T.Box3();
  function bucket(material,object){
   const {position:p,scale:s}=object;
   const cell=s.x>26||s.z>26?'long':Math.floor((p.x+12)/24)+','+Math.floor(p.z/25);
   const key=material.id+':'+cell,list=groups.get(key)??{material,items:[]};
   object.updateMatrix();list.items.push(object.matrix.clone());groups.set(key,list);
  }
  for(const [key,list] of Object.entries(rows))for(const [x,y,z,w,h,d,ry,rz] of list){
   v.position.set(x,y,z);v.scale.set(w,h,d);v.rotation.set(0,ry,rz);bucket(palette[key],v);
  }
  for(const mesh of cityBoxes){
   if(mesh.name||mesh.material.transparent||!mesh.material.depthWrite)continue;
   bucket(mesh.material,mesh);scene.remove(mesh);
  }
  for(const {material,items} of groups.values()){
   const cluster=hold(new T.InstancedMesh(matbox,material,items.length)),bounds=new T.Box3();
   cluster.name='city:static-sector';cluster.frustumCulled=false;
   items.forEach((m,i)=>{cluster.setMatrixAt(i,m);bounds.union(piece.copy(unitBounds).applyMatrix4(m));});
   cityBatches.push({cluster,bounds});scene.add(cluster);
  }
 }
 if(base){
  // Worktops, fasteners, and trim are opaque and share unit-box geometry.
  // Combine only those unlabelled static meshes. Named assets, glass,
  // interactive signs and animated consoles are never taken into these batches.
  gatherBaseBench='';
  const materials=new Map(),unitBounds=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5)),partBounds=new T.Box3();
  for(const [object,sector] of benchBoxes){
   if(object.name||object.material.transparent||!object.material.depthWrite)continue;
   const key=sector+':'+object.material.id,list=materials.get(key)??[];
   list.push(object);materials.set(key,list);
  }
  for(const list of materials.values()){
   if(list.length<3)continue;
   const cluster=hold(new T.InstancedMesh(matbox,list[0].material,list.length)),bounds=new T.Box3();
   cluster.name='base-benches:opaque';
   // Three r128 does not cull instance bounds itself. Use the true world
   // extent of each compact batch, not the unit geometry's sphere.
   cluster.frustumCulled=false;
   list.forEach((object,i)=>{
    object.updateMatrix();cluster.setMatrixAt(i,object.matrix);
    bounds.union(partBounds.copy(unitBounds).applyMatrix4(object.matrix));scene.remove(object);
   });
   benchBatches.push({cluster,bounds});
   scene.add(cluster);
  }
  // Header connects to the portal crossbeam. The side boards sit flush on the two partitions.
  mounted('МАЯК / УЗЕЛ ПЕРЕХОДА',2.72,4.75,-15.17,2.12,'portal');
  mounted('01 / БИОЛАБОРАТОРИЯ',-13,3.48,-2.766,2.55,'west-bay','teal');
  mounted('02 / АРХИВ И ПОРТАЛ',13,3.48,-2.766,2.55,'east-bay','amber');
  for(const [x,z,side] of [[-13,-3,-1],[13,-3,1]]){
   // Compact rail lights fastened higher than all model furniture; do not obstruct access.
   box(x,4.04,z+.228,2.63,.092,.13,palette.baseSeal);
   box(x,4.004,z+.298,2.37,.038,.057,side<0?palette.baseBlue:palette.baseOrange);
  }
 }
 if(freight){
  plaque('ГРУЗОВАЯ ЛИНИЯ / 07',0,4.05,-10.65,5.47);
  plaque('ДИСПЕТЧЕРСКАЯ',0,3.87,-28.62,5.10);
 }
 if(six){
  plaque('ШЕСТАЯ КАМЕРА / НАСОСНАЯ',0,3.76,-3.353,4.56);
  plaque('ПРИЁМНАЯ / КАНАЛ 06',0,3.96,-25.19,4.42);
 }
 if(zero){
  plaque('СЕКТОР НОЛЬ / СЕРВИС',0,4.56,-4.06,5.65);
  for(const side of [-1,1]){
   box(side*5.7,3.64,-5.7,4.1,.65,.6,palette.zeroBlack);
   plaque(side<0?'← КОПИЯ':'БУФЕР →',side*5.4,3.64,-5.384,2.7);
  }
  plaque('РЕГИСТР / 03:20',0,4.52,-33.28,5.2);
 }
 if(mark){plaque('ДРЕНАЖ / УЗЕЛ 05',0,4.7,-5,5.1);plaque('КАПСУЛЬНЫЙ ОТСЕК',0,5.63,-34.32,5.25);}
 if(edge){plaque('МЕЖСЛОЙНЫЙ ПЕРЕХОД',0,4.32,-5.2,5.4);plaque('ЗАСЛОНКА / РЕЗЕРВНЫЙ ВЫХОД',0,5.55,-33.07,6.4);}
 if(relay){plaque('СЛЕПОЙ КАНАЛ / УЗЕЛ 03',0,4.3,-4.75,6.7);plaque('ОХЛАЖДЕНИЕ ПЕРЕДАТЧИКА',0,5.53,-27.34,6.0);plaque('КАНАЛ СВЯЗИ / 03:17',0,5.35,-46.55,5.4);}
 if(dome){plaque('ТИХИЙ КУПОЛ / УЧАСТОК 02',0,3.83,-9.6,6);plaque('КАРАНТИН / ЗАЛ ПАМЯТИ',0,4.92,-38.62,5);}
 if(raid){
  plaque('ПРИЁМНЫЙ АНГАР',0,4.87,-16.46,7.0);
  const a=doc.createElement('canvas');a.width=320;a.height=112;const c=a.getContext('2d');
  c.fillStyle='#190e0e';c.fillRect(0,0,320,112);c.strokeStyle='#4b2b24';c.lineWidth=7;c.strokeRect(4,4,312,104);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#623424';c.font='bold 73px monospace';c.fillText('88:88',160,60);
  c.fillStyle='#ffa46e';c.fillText('03:17',160,60);
  const t=hold(new T.CanvasTexture(a));t.encoding=T.sRGBEncoding;
  const clock=new T.Mesh(hold(new T.PlaneGeometry(2.64,.924)),hold(new T.MeshBasicMaterial({map:t})));
  box(0,5.77,-16.71,2.77,.99,.31,palette.rail);
  host.EdenScreenMotion?.apply(clock.material);clock.position.set(0,5.77,-16.535);scene.add(clock);
  plaque('ЗАПАДНЫЙ ШЛЮЗ',-18,3.75,-12.44,4.35);
  plaque('УЗЕЛ СВЯЗИ',18.65,3.72,-35.43,3.14);
  plaque('НЕ СЧИТАЙ НАС ПРОПАВШИМИ',-4.9,4.44,-40.46,5.4);
  plaque('ЛАБОРАТОРНЫЙ ШЛЮЗ',0,5.21,-62.47,6.2);
 }
 if(base){
  // Bolt the two displays to the existing service cabinets beside the ring.
  // The screens update only when the story changes the portal's state.
  const stations=[];
  for(const s of [-1,1]){
   const a=doc.createElement('canvas');a.width=608;a.height=226;
   const c=a.getContext('2d'),texture=hold(new T.CanvasTexture(a));texture.encoding=T.sRGBEncoding;
   const frame=box(s*7.78,2.30,-16.959,3.94,1.51,.091,palette.baseSeal);
   frame.name=s<0?'panel-frame-west':'panel-frame-east';
   const face=new T.Mesh(hold(new T.PlaneGeometry(3.83,1.42)),hold(new T.MeshBasicMaterial({map:texture})));
   host.EdenScreenMotion?.apply(face.material);face.name=s<0?'panel-face-west':'panel-face-east';face.position.set(s*7.78,2.30,-16.908);scene.add(face);
   stations.push({s,c,texture,face});
  }
  portalService=ready=>{
   for(const {s,c,texture,face} of stations){
    const west=s<0,pale=west?'#8dd0d9':'#e6b07f',fade=west?'#28505d':'#594331';
    const tint=ready?'#8cdbc9':'#d7ad75',bg=west?'#0c1b23':'#1a1718';
    c.fillStyle=bg;c.fillRect(0,0,608,226);
    c.strokeStyle=fade;c.lineWidth=2;c.strokeRect(12,12,584,202);
    c.fillStyle=pale;c.font='700 25px sans-serif';c.textAlign='left';c.textBaseline='middle';
    c.fillText(west?'УЗЕЛ 01 · СИНХРОНИЗАЦИЯ':'УЗЕЛ 02 · ОХЛАЖДЕНИЕ',25,37);
    c.fillStyle=fade;c.fillRect(22,57,564,2);
    for(let i=0;i<14;i++)c.fillRect(24+i*28,70,1,86);
    for(let i=0;i<5;i++)c.fillRect(24,70+i*21,366,1);
    c.beginPath();c.lineWidth=2.4;c.strokeStyle=pale;
    for(let i=0;i<=120;i++){
     const x=24+i*3.04,f=i/120;
     const fadeIn=Math.sin(Math.PI*f);
     const y=114+(west?Math.sin(i*.27)*Math.cos(i*.035):Math.cos(i*.12))*(ready?30:13)*fadeIn;
     i?c.lineTo(x,y):c.moveTo(x,y);
    }
    c.stroke();
    c.font='700 16px monospace';c.fillStyle=pale;c.fillText(west?'ФАЗОВЫЙ КОНТУР':'ТЕПЛОВОЙ КОНТУР',415,86);
    for(let i=0;i<6;i++){
     c.fillStyle=i<(ready?5:2)?pale:fade;
     c.fillRect(415+i*27,107,21,26);
    }
    c.fillStyle=tint;c.fillText(ready?(west?'СИГНАЛ СВЕДЁН':'КОНТУР СТАБИЛЕН'):'ОЖИДАНИЕ',415,151);
    c.fillStyle=fade;c.fillRect(24,174,560,26);
    c.fillStyle='#e3eef0';c.font='600 15px sans-serif';
    c.fillText(west?(ready?'КАНАЛ 03:17 / СВЯЗЬ ПОДТВЕРЖДЕНА':'ПОРТАЛ ЗАБЛОКИРОВАН / НУЖНЫ КООРДИНАТЫ'):'НЕ ОТКРЫВАТЬ СЕРВИСНУЮ КРЫШКУ',33,188);
    face.userData.linked=ready;texture.needsUpdate=true;
   }
  };
  portalService(basePortalReady);
 }
 function updatePortalLight(){
  if(!base)return;
  const l=lights[3],low=baseLightPreset==='low';
  l.color.setHex(basePortalReady?0x64dbdc:0xe29661);
  l.intensity=basePortalReady?(low?2.45:2.73):(low?1.64:1.46);
  l.distance=low?16:13;
 }
 function tick(now,camera,closed,found,gardenReadings=null){
  if(hangarLod&&camera?.position)hangarLod(camera.position.x,camera.position.z);
  hangarEmergency?.tick(now,camera);
  if(leraCrew){
   const stage=found.leraDebrief?2:found.sixRescue?1:0;
   if(leraCrew.userData.stage!==stage){
    leraCrew.userData.stage=stage;leraCrew.visible=stage>0;
    const c=[0x698382,0xeeb671,0x83dbc7][stage];
    leraReadout.color.setHex(c);leraReadout.emissive.setHex(c);leraReadout.emissiveIntensity=[.09,.55,.72][stage];
   }
  }
  if((base||city)&&camera.isCamera){
   camera.updateMatrixWorld();
   batchFrustum.setFromProjectionMatrix(batchView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const {cluster,bounds} of (city?cityBatches:benchBatches))cluster.visible=batchFrustum.intersectsBox(bounds);
  }
  if(city&&cityPowered!==!!found.citySignal){
   cityPowered=!!found.citySignal;
   palette.cityIce.emissiveIntensity=cityPowered?1.32:.45;
  }
  if(city){
   paintWaterStation?.(!!found.cityWater);
   westDisplays.cityStamp?.(found.cityStamp?2:0);
   westDisplays.cityLog?.(found.cityLog?2:found.cityStamp?1:0);
   const ready=!!found.cityGarden, status=palette.gardenReady;
   paintGarden?.(gardenReadings,ready);
   if(status.userData.ready!==ready){
    status.userData.ready=ready;
    status.color.setHex(ready?0x46d591:0xe4ac61);status.emissive.copy(status.color);
    status.emissiveIntensity=ready?.79:.54;
   }
   const beam=palette.oxygenBeam,online=!!found.cityOxygen;
   if(beam.userData.online!==online){
    beam.userData.online=online;
    beam.color.setHex(online?0x4bddab:0xefb463);beam.emissive.copy(beam.color);
    beam.emissiveIntensity=online?1.50:.42;
   }
  }
  if(syncLamp&&syncLamp.userData.stage!==(found.syncDone?2:found.vaultCore?1:0)){
   const stage=found.syncDone?2:found.vaultCore?1:0,shade=[0x62747d,0xe4a567,0x68e4c0][stage];
   syncLamp.userData.stage=stage;syncLamp.color.setHex(shade);syncLamp.emissive.setHex(shade);syncLamp.emissiveIntensity=[.11,.58,.90][stage];
  }
  if(sixWindowVisual)sixWindowVisual(found.sixRescue?3:found.sixWindowDone?2:found.sixWindowReady?1:0);
 if(sixTransferLamp){
  const cleared=!!found.sixTransferDone&&!found.sixRescue;
  sixTransferClosed.visible=!cleared;sixTransferOpen.visible=cleared;
  sixTransferLamp.color.setHex(cleared?0x87f6d2:0xf3b171);
  sixTransferLamp.emissive.setHex(cleared?0x3aa083:0x442d12);
 }
  if(sixStatus){
   const stage=found.sixReply?2:found.sixMirror&&found.sixLine?1:0;
   if(sixStatus.userData.stage!==stage){
    const shade=[0x697f82,0xf3b171,0x72e8c9][stage];
    sixStatus.color.setHex(shade);sixStatus.emissive.setHex(shade);
    sixStatus.userData.stage=stage;
   }
  }
  if(densityLamp){
   const stage=found.zeroDensity?2:found.zeroCore?1:0;
   if(densityLamp.userData.stage!==stage){
    const shade=[0x557075,0xf1ad66,0x70e2ca][stage];
    densityLamp.userData.stage=stage;densityLamp.color.setHex(shade);densityLamp.emissive.setHex(shade);
    densityLamp.emissiveIntensity=[.12,.54,.87][stage];
   }
  }
  if(zeroDoorLamp&&zeroDoorLamp.userData.closed!==closed){
   zeroDoorLamp.userData.closed=closed;
   zeroDoorLamp.color.setHex(closed?0xe2a266:0x7cead1);zeroDoorLamp.emissive.copy(zeroDoorLamp.color);
  }
  if(cargoPanel)cargoPanel.visible=closed;
  if(cargoSignal&&cargoSignal.userData.closed!==closed){
   cargoSignal.userData.closed=closed;
   cargoSignal.color.setHex(closed?0xf7a548:0x8de4d5);cargoSignal.emissive.copy(cargoSignal.color);
  }
  if(gate)gate.visible=closed;
  if(ring){
   const ready=!base||found.briefed;
   if(base&&basePortalReady!==ready){basePortalReady=ready;updatePortalLight();portalService?.(ready);}
   ring.userData.clock.value=ready&&!reduced?now/1000:0;
   ring.userData.active.value=ready?1:.1;
   ring.userData.nodes.visible=ready;
  }
  Object.keys(markers).forEach(id=>{if(id!=='secret')markers[id].visible=!found[id];});
  if(domeShimmer)domeShimmer.uniforms.clock.value=domePlants.time.value=reduced?0:now*.001;
  if(relaySignal){
   const u=relaySignal.screen.material.uniforms;
   u.online.value=found.core?1:0;u.clock.value=found.core&&!reduced?now*.001:0;
   relaySignal.feed.visible=!!found.core;
  }
  if(atmosphere)atmosphere.material.uniforms.clock.value=now*.001;
  if(markLamp){
   markLamp.color.setHex(found.markCrew?0x76d6c9:0xe79559);markLamp.emissive.copy(markLamp.color);
   markLamp.emissiveIntensity=found.markCrew?.9:closed?.42:reduced?.72:.67+Math.sin(now*.006)*.23;
   markGlass.emissiveIntensity=found.markCrew?.84:.33;
  }
  if(edgeSheet){const u=edgeSheet.material.uniforms;u.clock.value=reduced?0:now*.001;u.linked.value=found.voidKey?1:0;}
  if(base)return;
  const fixtures=raidLightStripes||domeFixtures||relayFixtures||edgeFixtures;
  if(fixtures){
   const camZ=camera.position.z, camX=camera.position.x;
   // Only the nearest set of fixed fixtures emit; the fixtures never follow the camera.
   const cell=Math.floor(camZ/5)+','+Math.floor(camX/7);
   if(cell!==lights[0].userData.cell){
    lights[0].userData.cell=cell;
    const dist=q=>(q.x-camX)**2+(q.z-camZ)**2;
    const nearest=fixtures.slice().sort((a,b)=>dist(a)-dist(b)).slice(0,lights.length);
    lights.forEach((l,i)=>{const a=nearest[i];l.position.set(a.x,a.y??4.6,a.z);l.color.setHex(a.c);l.intensity=a.power??(dome?2.45:2.27);l.distance=a.range??(dome?21:relay?15:18);l.userData.source=a;});
   }
   if(raid)for(const l of lights){
    const a=l.userData.source;if(a.pulse===undefined)continue;
    const t=now*.001;
    // No strobe: continuous low-amplitude red surges; reduced-motion mode remains steady.
    l.intensity=a.power*(reduced?1:a.fire?.84+.10*Math.sin(t*5.2+a.pulse)+.052*Math.sin(t*9.1+a.pulse*3):.88+.12*Math.sin(t*2.15+a.pulse));
   }
  }
 }
 detail(quality);
 return {scene,layout:g,tick,detail,dispose(){for(const o of discard)o.dispose?.();}};
}
host.EdenExpeditionWorld={build,layout,pass,floorAt,floorStep,sectionOccludes,areaZone,segment,navigation,cityPursuit,approach,baseTarget,raidTarget,domeTarget,relayTarget,voidTarget,markTarget};
})(typeof window==='undefined'?globalThis:window);
