/* Fictional gameplay combat, visual pulse entities and checkpoint adapters for the district. */
(function(host){
'use strict';
const spawn={hunter:[9.18,-31.97],titan:[33.02,-79.36]};
const checkpoints={hunt:[1.36,-20.4],resupply:[7.95,-42.08],gallery:[17.60,-85.26],titan:[18.53,-84.2],clear:[28.35,-82.33]};
const stock=[{x:2.44,z:-37.2,id:'avenue'},{x:25.85,z:-89.55,id:'mall'}];
const at=(p,a,r)=>Math.hypot(p.x-a[0],p.z-a[1])<r,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const solid=(T,c)=>new T.MeshStandardMaterial({color:c,roughness:.48,metalness:.50});
function mount(T,R,scene,cam,doc,{initial={},checkpoint,depotOpen=()=>false,transitOpen=()=>false,notify=()=>{},sound=()=>{},hurt=()=>{},dead=()=>{},low=false,reduced=false,options={}}={}){
 const E=host.EdenNightCityEncounter,A=host.EdenNightCityHostile,N=host.EdenNightCityNav,F=host.EdenNightCityFauna;
 const sceneFx=new T.Group();scene.add(sceneFx);
 const pose=new T.Group();cam.add(pose);scene.add(cam);
 const geo=new T.BoxGeometry(1,1,1),orb=new T.IcosahedronGeometry(1,0),ov=new T.SphereGeometry(1,10,7);
 const dark=solid(T,0x283642),offwhite=solid(T,0x93abb7),steel=solid(T,0x586b77);
 const sky=new T.MeshBasicMaterial({color:0x50c4ff}),violet=new T.MeshBasicMaterial({color:0xb38eff}),white=new T.MeshBasicMaterial({color:0xebf8ff});
 const red=new T.MeshBasicMaterial({color:0xff9f86}),med=solid(T,0x326b70),bone=solid(T,0x686051);
 const glowLight=new T.PointLight(0x5bcaff,0,9,1.3);sceneFx.add(glowLight);
 const lineGeo=new T.BufferGeometry(),dots=new Float32Array((low?24:60)*3);
 lineGeo.setAttribute('position',new T.BufferAttribute(dots,3));const sparksMat=new T.PointsMaterial({color:0x94d8ff,size:.043,transparent:true,opacity:.76,depthWrite:false,blending:T.AdditiveBlending});
 const sparks=new T.Points(lineGeo,sparksMat);sparks.frustumCulled=false;sceneFx.add(sparks);
 const up=new T.Vector3(0,1,0),look=new T.Vector3(),v=new T.Vector3(),point=new T.Vector3();
 const make=(base,m,x,y,z,w,h,d,msh=geo)=>{
  const o=new T.Mesh(msh,m);o.position.set(x,y,z);o.scale.set(w,h,d);base.add(o);return o;
 };
 const weapon=new T.Group();pose.add(weapon);
 const animateTool=host.Frontier?.emitter(T,weapon,low);
 if(!animateTool){
 make(weapon,dark,0,.033,-.35,.174,.155,.60);
 const receiver=make(weapon,steel,0,.042,-.13,.205,.135,.041);
 receiver.rotation.x=-.19;
 make(weapon,dark,0,.07,-.105,.171,.069,.026);
 const display=make(weapon,sky,0,.106,-.183,.065,.016,.082);display.rotation.x=-.22;
 for(const side of [-1,1]){
  const rail=make(weapon,offwhite,side*.084,.098,-.18,.023,.021,.22);rail.rotation.z=side*-.36;
  for(let i=0;i<5;i++)make(weapon,steel,side*(.056+i*.011),.09,-.13,.005,.033,.020);
 }
 make(weapon,offwhite,0,.093,-.78,.109,.029,.035);make(weapon,steel,0,.006,-.24,.26,.12,.38);
 make(weapon,offwhite,0,.101,-.29,.156,.036,.41);
 make(weapon,dark,0,.052,-.68,.167,.109,.195);make(weapon,sky,0,.070,-.785,.086,.046,.017);
 for(const side of [-1,1]){
  make(weapon,steel,side*.116,.065,-.43,.045,.112,.38);
  make(weapon,sky,side*.143,.076,-.50,.017,.041,.19);
  for(let i=0;i<5;i++)make(weapon,dark,side*.147,.115,-.23-i*.047,.021,.029,.019);
 }
 make(weapon,dark,0,-.071,-.22,.12,.208,.169).rotation.x=.33;
 const hand=new T.Group();hand.position.set(.03,-.12,-.22);weapon.add(hand);
 make(hand,steel,.052,-.13,.14,.148,.113,.34,ov);
 make(hand,dark,.026,-.036,.022,.13,.125,.23,ov);
 for(let i=0;i<4;i++){const f=make(hand,offwhite,-.029-i*.002,-.021-i*.025,-.017+i*.029,.094,.035,.10,ov);f.rotation.y=-.23;}
 const hand2=new T.Group();hand2.position.set(-.087,-.083,-.53);weapon.add(hand2);
 make(hand2,dark,-.026,-.045,.014,.131,.099,.206,ov);make(hand2,steel,-.091,-.073,.098,.13,.101,.26,ov).rotation.y=-.43;
 }
 const newCoil=make(weapon,violet,0,.158,-.526,.076,.012,.16);
 const caseBox=new T.Group();sceneFx.add(caseBox);caseBox.position.set(8.78,0,-43.27);
 make(caseBox,dark,0,.33,0,1.0,.62,.65);make(caseBox,offwhite,0,.674,0,1.03,.095,.66);
 make(caseBox,sky,0,.515,.337,.54,.035,.031);for(const s of [-1,1])make(caseBox,steel,s*.443,.37,0,.16,.68,.67);
 const pickups=[...stock,R.titanArena.aid].map(q=>{
  const g=new T.Group();g.position.set(q.x,R.terrain(q.x,q.z)+.095,q.z);sceneFx.add(g);
  make(g,med,0,.063,0,.37,.22,.295);make(g,offwhite,0,.13,.16,.16,.044,.022);make(g,offwhite,0,.137,.16,.043,.15,.022);
  return {...q,g};
 });
 const shell=new T.Group();sceneFx.add(shell);shell.position.set(...[29.79,.16,-82.34]);
 for(let i=0;i<6;i++)make(shell,bone,.21*Math.cos(i),.08+i*.022,.18*Math.sin(i),.16,.11,.15,orb).rotation.set(i*.3,i,0);
 make(shell,sky,0,.055,0,.4,.018,.4,orb);
 const pts=[],shots=[];let hp=100,battery=100,cool=0,recoil=0,modechg=0,critical=false,current=null,view=null,clock=0,corpselife=0,staggerTimer=0,opening=0,picked=new Set(),weaponMode=0;
 const diff=({story:.55,easy:.67,normal:1,hard:1.28})[host.EdenStoryMode?.mode(options.difficulty)??options.difficulty]||1;
 const prog=E.create(initial,{checkpoint,event:e=>{
  if(e.type==='combat'){spawnEnemy(e.id);notify(e.id==='hunter'?'ЭВА · Впереди движение. Охотник готовится к прыжку.':'ЭВА · Тяжёлая сигнатура у выхода. В панцире есть уязвимые места.');opening=1.13;}
  if(e.type==='quiet'){notify(e.id==='hunter'?'ЭВА · Путь свободен. Осмотри аварийный контейнер.':'ЭВА · Угроза устранена. Сними образец панциря.');corpselife=4.8;}
  if(e.type==='weapon'){weaponMode=1;notify('КОНТЕЙНЕР · Резонатор получен. Q / название режима переключает излучатель.');battery=100;sound('pickup');}
  if(e.type==='archive'){sound('pickup');notify('АРХИВ · Запись восстановлена. Внутренний замок открыт.');}
  if(e.type==='mineral'||e.type==='shell'){sound('pickup');}
 }});
 function access(){
  const s=prog.snapshot();return {open:['gallery','titan','clear'].includes(s.phase),security:s.items.includes('archive'),mineral:s.items.includes('mineral'),assayOpen:s.assay==='logged'||s.assay==='memo',assay:s.assay,depotOpen:depotOpen()===true,transitOpen:transitOpen()===true};
 }
 const meshBank={};
 function clearCurrent(){if(!current)return;sceneFx.remove(current.art.root);current=null;view=null;}
 function spawnEnemy(id){
  clearCurrent();
  const r=A.kinds[id].radius,space={bounds:R.bounds,terrain:R.terrain,pass:(x,z,w)=>{const a=access();return R.canEnter(x,z,w,a.open,a.security,a.depotOpen,false,a.assayOpen,a.transitOpen);},
   walk:(ax,az,x,z,w)=>{const a=access();return R.walkOpen(ax,az,x,z,w,a.open,a.security,a.depotOpen,0,a.assayOpen,a.transitOpen);}};
  const n=N.mount(space,{radius:r});
  const sim=A.make(id,spawn[id],space,n,{difficulty:diff,event:enemyEvent,wallRun:[[9.18,-31.97],[10.27,-27.98]]});
  if(!sim)return;
  const art=meshBank[id]??(meshBank[id]=F.mount(T,doc,id,{low}));
  sceneFx.add(art.root);current={sim,art,space,n,id};
  view=sim.view();
 }
 function enemyEvent(id,d){
  if(id==='tell')sound(current.id==='hunter'?'hiss':'roar',distance(d));
  if(id==='leap'||id==='wall'||id==='strike')sound(current.id==='hunter'?'claw':'stomp',distance(d));
  if(id==='damage'){hp=Math.max(0,hp-d.damage);critical=hp===0;hurt(hp);if(critical){notify('КОНТРОЛЬНАЯ ТОЧКА · Охота возобновится после восстановления.');dead();}}
  if(id==='hit'){ping(d.x,d.y+(current.id==='titan'?1.05:.68),d.z,8);sound('impact',distance(d));}
  if(id==='dead'){sound('collapse',distance(d));prog.defeated(current.id);}
 }
 function distance(d){return Math.hypot(cam.position.x-d.x,cam.position.z-d.z);}
 function ping(x,y,z,n){
  for(let j=0;j<n;j++){
   if(pts.length>=dots.length/3)pts.shift();
   const a=j*2.39+clock*.61,r=.65+Math.random()*1.7,t=.12+Math.random()*.38;
   pts.push({x,y,z,dx:Math.sin(a)*r,dy:.7+Math.random()*1.3,dz:Math.cos(a)*r,t});
  }
 }
 if(prog.combat()){spawnEnemy(prog.combat());opening=.76;}
 if(prog.snapshot().items.includes('container'))weaponMode=1;
 function shoot(){
  if(cool>0||battery< (weaponMode?34:15)||critical)return;
  if(modechg>.02)return;
  const changed=weaponMode===1;
  cool=changed?.50:.24;recoil=1;battery-=changed?34:15;
  cam.updateMatrixWorld(true);cam.getWorldDirection(look);
  point.copy(cam.position).addScaledVector(look,.77);point.y-=.048;
  const m=make(sceneFx,changed?violet:sky,point.x,point.y,point.z,changed?.12:.072,changed?.57:.42,changed?.09:.061,ov);
  m.quaternion.setFromUnitVectors(up,look);shots.push({m,dir:look.clone(),ttl:.96,speed:changed?30:37,amount:changed?38:19});
  glowLight.position.copy(point);glowLight.color.setHex(changed?0xab86ff:0x38bfff);
  flash();sound(changed?'pulse':'fire',0);
 }
 function flash(){if(!reduced)glowLight.intensity=2.3;}
 function stepShots(dt){
  for(let i=shots.length-1;i>=0;i--){
   const s=shots[i],m=s.m,n=Math.max(1,Math.ceil(dt*s.speed/.135));let impact=false;
   for(let j=0;j<n&&!impact;j++){
    m.position.addScaledVector(s.dir,dt*s.speed/n);
    const {x,y,z}=m.position;
    if(!R.canEnter(x,z,.025,access().open,access().security,access().depotOpen,false,access().assayOpen,access().transitOpen)||y<R.terrain(x,z)+.04){impact=true;}
    else if(current&&view&&view.mode!=='dead'){
     const titan=current.id==='titan',cx=x-view.x,cz=z-view.z,h=y-view.y;
     const r=titan?1.08:.65;
     if(h>.10&&h<(titan?2.45:1.76)&&cx*cx+cz*cz<r*r){
      // Route cover has already rejected this pulse. Only the plated upper or rear region resists regular pulses.
      const rear=cx*Math.sin(view.yaw)+cz*Math.cos(view.yaw)<-.15;
      current.sim.hit(s.amount,{armoured:titan&&(h>1.81||rear)&&s.amount<35});view=current.sim.view();impact=true;
     }
    }
   }
   s.ttl-=dt;
   if(impact||s.ttl<=0){if(impact)ping(m.position.x,m.position.y,m.position.z,5);sceneFx.remove(m);shots.splice(i,1);}
  }
 }
 function distances(pos){
  const s=prog.snapshot(),q=E.points,l=access();
  const opts=[];
  function add(id,where,title,range=2.06){
   const length=Math.hypot(pos.x-where[0],pos.z-where[1]);
   if(length<range&&Math.abs(R.terrain(pos.x,pos.z)-R.terrain(...where))<.64)opts.push({id,title,d:length,where});
  }
  if(s.phase==='resupply')add('container',q.container,'ВЗЯТЬ РЕЗОНАТОР');
  if(l.open&&!l.security)add('archive',q.archive,'ПРОСМОТРЕТЬ ЗАПИСЬ 03:17');
  if(l.security&&!l.mineral)add('mineral',q.mineral,'ВЗЯТЬ ОБРАЗЕЦ С-04');
  if(l.mineral){
   const b=R.assayBench,m=R.assayCase;
   if(!s.assay)add('assay:measure',[b.x,b.z],'ИЗМЕРИТЬ ЦВЕТ ЧЕРТЫ С-04',1.55);
   if(s.assay==='observed')add('assay:record',[b.x,b.z],'ЗАПИСАТЬ РЕЗУЛЬТАТ С-04',1.55);
   if(s.assay==='logged')add('assay:memo',[m.x,m.z],'ПРОЧИТАТЬ ЛИСТ ИЗ ХРАНИЛИЩА',1.55);
  }
  if(s.phase==='clear'&&!s.items.includes('shell'))add('shell',q.shell,'ВЗЯТЬ ФРАГМЕНТ Б-05');
  if((s.phase==='resupply'||s.phase==='gallery')&&R.inRecovery(pos.x,pos.z))add('recovery',R.recoveryBay.point,s.bayUsed?'ЗАПИСЬ КОМНАТЫ ВОССТАНОВЛЕНИЯ':'ВОССТАНОВИТЬ КОСТЮМ И СВЯЗЬ',1.45);
  for(const a of pickups)if(!picked.has(a.id)&&hp<100)add('med:'+a.id,[a.x,a.z],'ВЗЯТЬ АПТЕЧКУ');
  return opts.sort((a,b)=>a.d-b.d)[0]??null;
 }
 function draw(dt,a,now,{inside,active=true}={}){
  clock=now;
  const stage=prog.snapshot().phase,arm=stage!=='quiet';
  pose.visible=arm;newCoil.visible=weaponMode===1;
  recoil=Math.max(0,recoil-dt*6.4);modechg=Math.max(0,modechg-dt*4);
  const aim=!!a?.aim,unsteady=!reduced&&active?(Math.sin(now*6.7)*.006+(Math.hypot(a.x,a.z)>.1?Math.sin(now*12.7)*.021:0)):0;
  pose.position.set(aim?.081:.31,-.27+unsteady-modechg*.18,-.54+recoil*.082);
  pose.rotation.set(reduced?0:-recoil*.16-modechg*.25,reduced?0:unsteady*.26,0);
  animateTool?.(now,recoil,aim,reduced);
  glowLight.intensity*=Math.pow(.001,dt);
  caseBox.visible=stage==='resupply';
  shell.visible=stage==='clear'&&!prog.snapshot().items.includes('shell');
  for(const a of pickups)a.g.visible=arm&&!picked.has(a.id);
  if(!active)return;
  cool=Math.max(0,cool-dt);battery=Math.min(100,battery+dt*(cool>0?5:23));
  const xy=[cam.position.x,cam.position.z];
  if(stage==='quiet')prog.trigger('start',xy);
  if(stage==='gallery'&&access().security)prog.trigger('titan',xy);
  if(current){
   opening=Math.max(0,opening-dt);
   if(opening===0){view=current.sim.advance(dt,xy);}
   current.art.pose({...view,clock},{reduced});
   if(view.mode==='dead'){corpselife-=dt;if(corpselife<=0)clearCurrent();}
   else if(view.mode==='chase'||view.mode==='seek'){
    staggerTimer+=dt;
    if(staggerTimer>(current.id==='hunter'?.37:.64)){staggerTimer=0;sound(current.id==='hunter'?'stepClaw':'stepTitan',distance(view));}
   }
  }
  if(a.fire&&arm&&!((stage==='resupply'||stage==='gallery')&&R.inRecovery(...xy)))shoot();
  stepShots(dt);
  let u=0;
  for(let i=pts.length-1;i>=0;i--){
   const p=pts[i];p.t-=dt;if(p.t<=0){pts.splice(i,1);continue;}
   p.dy-=dt*4.52;p.x+=p.dx*dt;p.y+=p.dy*dt;p.z+=p.dz*dt;
   dots[u++]=p.x;dots[u++]=p.y;dots[u++]=p.z;
  }
  lineGeo.setDrawRange(0,u/3);lineGeo.attributes.position.needsUpdate=true;
 }
 function use(option,p){
  if(option?.id==='recovery'){
   if(!R.inRecovery(p.x,p.z)||!at(p,R.recoveryBay.point,1.51)||!['resupply','gallery'].includes(prog.snapshot().phase))return false;
   if(prog.recover([p.x,p.z],R.recoveryBay.point)){
    hp=Math.min(100,hp+28);battery=Math.min(100,battery+40);sound('pickup');
   }
   return true;
  }
  if(option?.id?.startsWith('assay:')){
   const act=option.id.split(':')[1],q=act==='memo'?R.assayCase:R.assayBench;
   if(act==='memo'&&R.streetAt(p.x,p.z)!=='Оптическое хранилище')return false;
   const ok=prog.assay(act,[p.x,p.z],[q.x,q.z]);if(ok)sound('pickup');return ok;
  }
  if(!option)return false;
  const id=option.id;
  if(id.startsWith('med:')&&at(p,option.where,2.1)){
   picked.add(id.slice(4));hp=Math.min(100,hp+40);sound('pickup');return true;
  }
  return prog.claim(id,[p.x,p.z]);
 }
 function restore(){
  critical=false;hp=100;battery=100;cool=0;
  for(const s of shots)sceneFx.remove(s.m);shots.length=0;pts.length=0;
  const combat=prog.combat();if(combat){spawnEnemy(combat);opening=1.28;}
  return checkpoints[prog.snapshot().phase]||R.spawn;
 }
 function walk(ax,az,x,z,r=.32,lift=0){
  const state=access();
  if(!R.walkOpen(ax,az,x,z,r,state.open,state.security,state.depotOpen,lift,state.assayOpen,state.transitOpen))return false;
  if(!view||view.mode==='dead')return true;
  const radius=current.id==='hunter'?.68:.96;
  return Math.hypot(x-view.x,z-view.z)>=radius||Math.hypot(x-view.x,z-view.z)>Math.hypot(ax-view.x,az-view.z);
 }
 function toggle(){
  if(!prog.snapshot().items.includes('container'))return false;
  weaponMode=1-weaponMode;modechg=1;sound('pickup');return true;
 }
 function hud(){
  const s=prog.snapshot();return {...s,hp,battery:Math.floor(battery),alive:!critical,foe:view?.mode!=='dead'?view:null,vehicle:'',weapon:weaponMode?'РЕЗОНАТОР':'ИЗЛУЧАТЕЛЬ'};
 }
 return {draw,access,walk,hud,near:distances,use,toggle,restore,checkpoints,setFlash:flash,
   pressure:()=>!current||view?.mode==='dead'?0:clamp(1-distance(view)/24,.23,1)};
}
host.EdenNightCityCombat={mount,spawn,checkpoints,stock};
})(window);
