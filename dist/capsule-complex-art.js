/* Original pod interiors, visible sleeping people, and fail-safe door animation. */
(function(host){
'use strict';
function mount(T,R,doc,{low=false,reduced=false,mayak=false}={}){
 const scene=new T.Scene();scene.background=new T.Color(mayak?0x233141:0x12162a);scene.fog=new T.FogExp2(mayak?0x3c4658:0x22273d,mayak?.012:.017);
 scene.add(new T.HemisphereLight(0xb9c9e6,mayak?0x706782:0x483a5c,mayak?.95:.73));
 const l=new T.DirectionalLight(0x9ebce6,.73);l.position.set(6,23,17);scene.add(l);
 const fill=new T.DirectionalLight(0x9478c0,.31);fill.position.set(-11,9,-55);scene.add(fill);
 const std=(c,r=.61,m=.31)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),led=c=>new T.MeshBasicMaterial({color:c});
 const m={floor:std(0x49546d,.73,.32),stone:std(0x30374c,.87,.15),steel:std(0x505c78,.54,.57),pale:std(0x808fa9,.43,.48),
  ink:std(0x222a3e,.60,.24),bronze:std(0x705065,.57,.45),root:std(0x453046,.73,.16),vein:std(0x74536b,.61,.13),
  rubber:std(0x303843,.74,.12),blue:led(0x96d5f1),mint:led(0xb4e3d6),warn:led(0xff9fa7),gold:led(0xf6c482),lilac:led(0xcdafe7),
  glass:new T.MeshPhysicalMaterial({color:0x79afc9,transparent:true,opacity:.22,roughness:.27,metalness:.18,depthWrite:false,clearcoat:.70,side:T.DoubleSide}),
  fluid:new T.MeshPhysicalMaterial({color:0x8dbcd1,transparent:true,opacity:.115,roughness:.31,metalness:.08,depthWrite:false,side:T.FrontSide})};
 if(mayak){m.floor.color.setHex(0x637687);m.stone.color.setHex(0x526576);m.steel.color.setHex(0x7d8d9e);m.pale.color.setHex(0xaab8c6);m.blue.color.setHex(0xc0e1ed);m.mint.color.setHex(0xc0eac9);}
 const micro=host.Lumen?.surface(T,'alloy',low);
 for(const layer of Object.values(m))if(layer.isMeshStandardMaterial&&!layer.transparent)micro?.apply(layer,.015);
 const unit=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.50,.50,1,low?13:24),ball=new T.SphereGeometry(1,low?9:15,low?6:11),
  tubeRing=new T.TorusGeometry(1,.038,7,low?25:44),door=[],pods=[],screens=[],signals=[],batch=new Map();
 let seq=7072291;
 const rnd=()=>{seq=(Math.imul(seq,1664525)+1013904223)|0;return(seq>>>0)/4294967296};
 function mesh(g,k,geo,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const n=new T.Mesh(geo,m[k]||k);g.add(n);n.position.set(x,y,z);n.scale.set(w,h,d);n.rotation.set(rx,ry,rz);return n;
 }
 function pipe(g,k,points,r,n=23){
  return mesh(g,k,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),low?Math.round(n*.55):n,r,low?5:8,false));
 }
 function ins(k,x,y,z,w,h,d,rot=0,tilt=0){
  if(Math.min(w,h,d)<=.003)return;
  const id=[k,Math.floor(x/18),Math.floor(z/16)].join('_');if(!batch.has(id))batch.set(id,{k,items:[]});
  batch.get(id).items.push([x,y,z,w,h,d,rot,tilt]);
 }
 const texC=doc.createElement('canvas');texC.width=texC.height=128;
 const tc=texC.getContext('2d'),img=tc.createImageData(128,128);
 for(let i=0;i<16384;i++){
  const u=i%128,v=i>>7,k=i*4,a=(.50+.33*rnd())*(.78+.22*Math.sin(u*.32+3.1*Math.sin(v*.059))**2);
  img.data[k]=139+a*102;img.data[k+1]=143+a*101;img.data[k+2]=148+a*95;img.data[k+3]=255;
 }
 tc.putImageData(img,0,0);const map=new T.CanvasTexture(texC);map.encoding=T.sRGBEncoding;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3.0,3.0);
 for(const k of ['floor','steel','stone','root','vein'])m[k].map=map;
 function sign(x,y,z,w,h,title,sub,kind='blue'){
  const c=doc.createElement('canvas');c.width=512;c.height=192;const p=c.getContext('2d'),t=kind==='gold'?'#f4cba7':'#aadec8';
  function paint(time,alert){
   p.fillStyle=alert?'#331f33':'#152b3a';p.fillRect(0,0,512,192);
   p.strokeStyle=alert?'#eba1a7':t;p.lineWidth=4;p.strokeRect(4,4,504,184);
   p.fillStyle=alert?'#ffbfbb':t;p.font='bold 34px system-ui';p.fillText(title,29,69,460);
   p.fillStyle='#cedde4';p.font='21px system-ui';p.fillText(alert?'АВАРИЙНАЯ БЛОКИРОВКА':sub,29,117,466);
   for(let j=0;j<20;j++){p.fillStyle=t;p.globalAlpha=.16+.64*Math.pow(.5+.5*Math.sin(time*1.1+j*.67),2);p.fillRect(32+j*22.2,153,13,4);}p.globalAlpha=1;
  }
  paint(0,false);const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;
  const n=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));n.position.set(x,y,z);scene.add(n);ins('ink',x,y,z-.062,w+.14,h+.12,.103);
  screens.push({paint,map,f:-1});
 }
 for(const a of R.rooms){
  const w=a.x1-a.x0,d=a.z1-a.z0,x=(a.x0+a.x1)*.5,z=(a.z0+a.z1)*.5,baseline=R.terrain(x,z);
  const g=new T.PlaneGeometry(w,d,Math.ceil(w/2),Math.ceil(d/2));g.rotateX(-Math.PI/2);
  const a0=g.attributes.position;for(let i=0;i<a0.count;i++)a0.setY(i,R.terrain(a0.getX(i)+x,a0.getZ(i)+z)-.01);
  g.computeVertexNormals();mesh(scene,'floor',g,x,0,z);
  ins('stone',x,a.h+.17+baseline,z,w+.14,.29,d+.14);
  for(let b=a.z0+.73;b<a.z1-.20;b+=2.30){
   ins('ink',x,R.terrain(x,b)+.011,b,w,.018,.036);
   for(const s of [-1,1]){
    ins('pale',s*3.59,R.terrain(s*3.59,b)+.032,b,.115,.041,1.08);
    ins('blue',s*3.59,R.terrain(s*3.59,b)+.055,b,.062,.015,.52);
   }
  }
  for(let b=a.z0+1.66;b<a.z1;b+=4.71){
   ins('ink',x,a.h-.23+baseline,b,w,.41,.42);ins('steel',x,a.h-.47+baseline,b,w*.968,.15,.61);
   for(const s of [-1,1]){
    ins('pale',s*w*.235,a.h-.77+baseline,b,3.77,.23,.70);
    ins('blue',s*w*.235,a.h-.894+baseline,b,3.59,.046,.53);
    for(let i=0;i<3;i++)ins('ink',s*w*.235+(i-1)*.87,a.h-.895+baseline,b,.082,.051,.63);
   }
  }
  for(const s of [-1,1]){
   const u=s*(w*.44);
   mesh(scene,'steel',cyl,u,a.h-1.11+baseline,z,.26,d,.26,Math.PI*.50);
   mesh(scene,'bronze',cyl,u+s*.60,a.h-.96+baseline,z,.14,d,.14,Math.PI*.50);
   if(a.id==='rackB'||a.id==='rackC'){
    const points=[];
    for(let t=0;t<=6;t++)points.push([s*(w*.48-rnd()*1.27),a.h-1.6-rnd()*.88,a.z0+t*d/6]);
    pipe(scene,'root',points,.306,36);pipe(scene,'vein',points.map(([x,y,z])=>[x-s*.22,y-.19,z-.5]),.096,32);
    for(let t=1;t<6;t++){
     const [x,y,z]=points[t],r=.73+rnd()*1.40;
     pipe(scene,'vein',[[x,y,z],[x-s*.36,y-.6,z+.21],[x-s*.33,y-r,z+.29],[x-s*.74,y-r-.61,z+.67]],.073,17);
    }
   }
  }
  if(a.id==='rackA'||a.id==='rackB'||a.id==='rackC'){
   for(const side of [-1,1]){
    const p=new T.PointLight(a.id==='rackA'?0xa1d8ee:0xba9cd9,1.10,23,1.54);
    p.position.set(side*(w*.27),4.3,z);scene.add(p);
   }
  }
 }
 for(const a of R.spans){
  const q=R.rooms.find(b=>b.id===a.room),zSide=a.axis==='z',w=a.hi-a.lo,v=(a.hi+a.lo)*.5;if(w<.05)continue;
  const y=R.terrain(0,zSide?a.at:v),h=q.h+y;
  const f=(k,u,b,w,h,d,s=0)=>zSide?ins(k,u,b,a.at+s,w,h,d):ins(k,a.at+s,b,u,d,h,w);
  f('stone',v,h*.5,w,h,.41);
  for(const side of [-1,1]){
   f('ink',v,y+.30,w,.59,.56,side*.08);f('pale',v,h-.42,w,.095,.43,side*.105);
   for(let u=a.lo+.44;u<a.hi-.42;u+=1.75){
    f('steel',u,y+(h-y)*.49,.136,h-y-.71,.51,side*.12);
    f('ink',u+.59,y+2.18,.79,2.13,.53,side*.121);
    if(Math.round(u*3)%4===0)f('lilac',u+.19,y+3.72,.078,.49,.59,side*.139);
   }
  }
 }
 for(const [i,a] of R.openings.entries()){
  const y=R.terrain(0,a.z);
  ins('steel',0,y+4.72,a.z,a.w+.28,.62,.76);ins('mint',0,y+4.36,a.z,a.w*.81,.046,.77);
  for(const b of [-1,1]){ins('pale',b*(a.w*.5-.045),y+2.24,a.z,.23,4.52,.62);ins('blue',b*(a.w*.5-.15),y+2.40,a.z+.34,.059,3.40,.065);}
  const title=(mayak?['МЕДИЦИНСКОЕ КРЫЛО','КАПСУЛА С‑07','ДАЛЬНЯЯ СВЯЗЬ']:['ГАЛЕРЕЯ НАБЛЮДЕНИЯ','СЕКЦИЯ А','СЕКЦИЯ Б','СЕКЦИЯ В','ЭВАКУАЦИОННЫЙ ТЕРМИНАЛ'])[i];
  sign(0,y+5.88,a.z+.43,5.74,1.14,title,'ЖИЗНЕОБЕСПЕЧЕНИЕ · АВТОНОМНЫЙ КОНТУР',i===4?'gold':'blue');
 }
 const suits=[std(0x8499a4,.72,.03),std(0x677c9a,.71,.04),std(0x8b7a89,.79,.06),std(0xb3abb0,.74,.06)],
  skin=[std(0xb68b71,.75,.03),std(0xb09d96,.72,.04),std(0x775944,.76,.03),std(0x94786f,.73,.03)],
  hair=[std(0x342e32,.91,.08),std(0x67554f,.91,.01),std(0x262b35,.86,.04)],
  mask=std(0x526874,.67,.23);
 function curveShell(){
  const pts=[];
  for(const [r,y] of [[.88,.0],[.97,.11],[1.0,.37],[1.0,2.61],[.97,2.82],[.87,2.94],[.71,2.99],[.23,2.99],[.015,2.99]])pts.push(new T.Vector2(r,y));
  return new T.LatheGeometry(pts,low?17:31);
 }
 const capsule=curveShell();
 function human(p,i){
  const g=new T.Group();p.add(g);g.position.set(.03*(i%3-1),.70,-.06);g.rotation.set(.15+(i%4)*.004,(i%7-3)*.039,(i%6-3)*.034);
  const suit=suits[i%suits.length],tone=skin[i%skin.length],cut=hair[i%hair.length];
  const torso=new T.Group();g.add(torso);torso.position.y=1.36; 
  mesh(torso,suit,ball,0,.026,.004,.313,.419,.173);mesh(torso,suit,ball,0,-.276,-.027,.240,.239,.147); 
  mesh(g,suit,ball,0,.991,-.026,.251,.277,.157);
  mesh(g,tone,ball,0,1.753,.016,.093,.149,.097);
  const h=new T.Group();h.position.set((i%3-1)*.024,2.004,.032);h.rotation.z=(i%5-2)*.036;g.add(h);
  mesh(h,tone,ball,0,0,0,.164,.215,.156);mesh(h,cut,ball,0,.088,-.047,.169,.153,.142);
  mesh(h,tone,ball,0,-.092,.069,.112,.100,.115);mesh(h,tone,ball,.008,-.020,.147,.033,.074,.041);
  for(const side of [-1,1]){
   mesh(h,tone,ball,side*.153,-.016,-.026,.030,.064,.043);
   mesh(h,mask,unit,side*.063,.040,.141,.073,.014,.017,0,0,-side*.08);
   mesh(g,suit,ball,side*.148,.711,-.059,.110,.309,.107,0,0,-side*.064);
   mesh(g,suit,ball,side*.162,.289,-.023,.083,.237,.097,0,0,side*.041);
   mesh(g,'rubber',ball,side*.172,.107,.049,.090,.104,.166,.11,0,side*.025);
   mesh(torso,suit,ball,side*.284,-.014,-.014,.115,.193,.112,0,0,side*.337);
   const elbow=i%3===0?side*.25:side*.31;
   mesh(torso,suit,ball,elbow,-.270,.048,.083,.186,.087,0,0,-side*(i%3===0?.37:.04));
   mesh(torso,tone,ball,elbow*.84,-.420,.091,.069,.094,.069,0,0,-side*.32);
  }
  mesh(torso,'pale',unit,.14,.118,.165,.118,.060,.028,0,0,.16);
  mesh(torso,'mint',unit,.14,.118,.188,.052,.025,.014,0,0,.16);
  pipe(g,'rubber',[[.086,1.699,-.085],[.35,1.685,-.15],[.44,1.48,-.308],[.39,1.08,-.41]],.028,14);
  return torso;
 }
 for(const [i,a] of R.rack.entries()){
  const g=new T.Group(),y=R.terrain(a.x,a.z);g.position.set(a.x,y,a.z);g.rotation.y=a.turn;scene.add(g);
  mesh(g,'ink',cyl,0,.19,0,2.87,.37,2.87);
  mesh(g,'steel',cyl,0,.44,0,2.54,.20,2.54);
  mesh(g,'rubber',cyl,0,.59,0,2.28,.19,2.28);
  mesh(g,'glass',capsule,0,.67,0,1.0,1.0,1.0).renderOrder=4;
  if(!low)mesh(g,'fluid',capsule,0,.56,0,.973,.89,.973).renderOrder=3;
  mesh(g,'pale',cyl,0,3.56,0,2.29,.21,2.29);
  mesh(g,'ink',cyl,0,3.73,0,1.93,.19,1.93);
  mesh(g,'steel',cyl,0,3.94,0,1.17,.23,1.17);
  for(const s of [-1,1]){
   mesh(g,'ink',unit,s*.95,1.91,-.44,.162,2.84,.177,0,0,s*.081);
   mesh(g,'pale',unit,s*.98,2.35,-.487,.073,1.76,.102,0,0,s*.08);
   mesh(g,'mint',unit,s*.84,2.79,.396,.044,.48,.045,0,0,s*.027);
   pipe(g,'steel',[[s*.34,3.97,.12],[s*.38,4.56,.122],[s*.58,4.93,-.33],[s*.56,5.13,-1.27]],.079,13);
   if(!low)pipe(g,'bronze',[[s*.44,.65,-.48],[s*.83,.63,-.52],[s*1.13,.48,-.89],[s*1.30,.45,-1.27]],.064,10);
  }
  const rings=[mesh(g,'mint',tubeRing,0,.72,0,1.03,1.033,.61,Math.PI*.5),mesh(g,'blue',tubeRing,0,3.52,0,1.01,1.010,.52,Math.PI*.5)];
  mesh(g,'pale',unit,0,.96,1.18,.49,.39,.175,-.21);
  const status=mesh(g,a.patient?'mint':'gold',unit,0,1.048,1.282,.233,.056,.014,-.21);
  if(a.named||!a.patient)sign(a.x,y+4.66,a.z+1.07,2.59,.87,({lifeA:'А-03',lifeB:'Б-08',lifeC:mayak?'С‑07':'В-02'})[a.named]??'КОНТРОЛЬ',a.patient?(mayak?'ПАЦИЕНТ СТАБИЛЕН':'СОСТОЯНИЕ: СОН'):'КАПСУЛА ПУСТА');
  const h=a.patient?human(g,i):null;
  pods.push({g,h,rings,status,i,x:a.x,z:a.z});
 }
 for(const a of R.gates){
  const g=new T.Group(),y=R.terrain(0,a.z);g.position.set(0,y,a.z);scene.add(g);
  const gates=[-1,1].map(s=>{
   const hinge=new T.Group();g.add(hinge);hinge.position.x=s*a.w*.63;
   mesh(hinge,'ink',unit,0,2.25,0,a.w*.50,4.49,.53);
   mesh(hinge,'steel',unit,0,2.31,.29,a.w*.45,4.13,.14);
   mesh(hinge,'pale',unit,0,2.78,.372,a.w*.40,.54,.092);
   mesh(hinge,'warn',unit,0,1.36,.399,a.w*.37,.075,.069);
   for(let j=0;j<7;j++)mesh(hinge,'ink',unit,0,.92+j*.174,.365,a.w*.35,.055,.091,0,0,s*.051);
   return {s,hinge};
  });
  const lamp=mesh(g,'mint',unit,0,4.178,.55,a.w*.68,.059,.079);
  door.push({a,gates,lamp});
 }
 for(const q of R.fixtures){
  const {kind,x,z,w,d,h}=q;
  if(kind==='root'){
   mesh(scene,'root',ball,x,1.0,z,w*.55,1.15,d*.39);
   for(let j=0;j<9;j++){
    const a=j*2.39,y=1.29+rnd()*.23;
    const ax=x+Math.sin(a)*.58,az=z+Math.cos(a)*.57;
    pipe(scene,j%3===0?'vein':'root',[[ax,y,az],[ax+Math.sin(a)*.69,y+.36,az+Math.cos(a)*.65],[ax+.52,y+1.33,az+.29],[ax+Math.sin(a)*1.13,y+1.94,az+Math.cos(a)*.91]],.139+rnd()*.14,25);
    signals.push({p:mesh(scene,j%3===0?'lilac':'mint',ball,ax,y+.44,az,.103,.207,.113),i:j});
   }
   continue;
  }
  ins('ink',x,.18,z,w,.33,d);
  ins(kind==='power'?'bronze':'steel',x,h*.5,z,w*.89,h*.76,d*.87);
  ins('pale',x,h-.11,z,w,.20,d);
  for(const s of [-1,1]){
   ins('steel',x+s*w*.42,h*.51,z,.13,h*.81,d);
   ins('mint',x+s*w*.29,h*.57,z+d*.478,.139,.057,.036);
  }
  for(let j=0;j<7;j++)ins('ink',x+(j-3)*w*.116,h*.35,z+d*.478,w*.085,.054,.053);
  if(kind==='power'||kind==='terminal')sign(x,h+.62,z+.18,w*.93,1.01,kind==='power'?(mayak?'ПРИЁМНАЯ':'КОНТУР РЕЗЕРВА'):(mayak?'ТЕРМИНАЛ МАЯКА':'ПОДГОТОВКА ЭВАКУАЦИИ'),kind==='power'?(mayak?'ИРИС‑04 · МЕДИЦИНСКИЙ КОНТУР':'БЛОК РАСПРЕДЕЛЕНИЯ'):(mayak?'АРХИВ И СВЯЗЬ':'БУКСИРНЫЙ ИНТЕРФЕЙС'),'gold');
 }
 if(!mayak)for(const a of [-1,1]){
  const x=a*4.8;
  ins('ink',x,3.8,-84.4,.62,.56,15.87);ins('steel',x,3.73,-84.4,.34,.15,15.99);
  for(let i=0;i<5;i++){
   const z=-81.2-i*2.44;
   ins('bronze',x,3.52,z,.58,.21,.53);ins('blue',x,3.386,z,.41,.052,.25);
  }
  ins('steel',x,3.75,-101.65,5.6,.33,1.09);
 }
 const tmp=new T.Object3D();
 for(const {k,items} of batch.values()){
  const b=new T.InstancedMesh(unit,m[k],items.length);scene.add(b);
  items.forEach(([x,y,z,w,h,d,ry,rz],i)=>{tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,ry,rz);tmp.updateMatrix();b.setMatrixAt(i,tmp.matrix);});
  b.instanceMatrix.needsUpdate=true;b.computeBoundingSphere?.();
 }
 function tick(cam,dt,q){
  const t=q.time;
  for(const d of door){
   const closed=d.a.id==='back'?q.locked?Math.min(1,Math.max(0,(q.seal-.45)/1.78)):0:0;
   for(const {s,hinge} of d.gates)hinge.position.x=s*d.a.w*(.727-.476*closed);
   d.lamp.material=closed>.16?m.warn:m.mint;
  }
  for(const s of screens){const f=Math.floor(t*4);if(s.f!==f){s.f=f;s.paint(t,q.locked);s.map.needsUpdate=true;}}
  for(const p of signals)if(!reduced)p.p.scale.y=.165+.075*Math.sin(t*(q.locked?5.0:1.75)+p.i*.46);
  for(const a of pods){
   const d=Math.hypot(cam.position.x-a.x,cam.position.z-a.z);
   a.g.visible=d<(low?38:48);
   if(!a.h||!a.g.visible)continue;
   a.h.parent.visible=d<(low?20:28);
   if(!reduced)a.h.scale.z=1+.028*Math.sin(t*1.559+a.i*.73);
   a.status.material=q.locked?(reduced||Math.sin(t*1.53+a.i*.07)>.1?m.gold:m.warn):m.mint;
  }
 }
 return {scene,tick};
}
const api={mount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenCapsuleComplexArt=api;
})(typeof globalThis==='undefined'?window:globalThis);
