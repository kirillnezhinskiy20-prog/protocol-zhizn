/* Original expedition buildings and hand-assembled, articulated field robots. */
(function(host){
'use strict';
function mount(T,R,doc,{low=false,reduced=false,comfort={}}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x302a55);scene.fog=new T.FogExp2(0x342c51,.012);
 scene.add(new T.HemisphereLight(0xb6c1ed,0x635267,.60));
 const main=new T.DirectionalLight(0x9eaada,1.08);main.position.set(-20,25,-33);scene.add(main);
 const fill=new T.DirectionalLight(0x828cf3,.31);fill.position.set(17,11,21);scene.add(fill);
 const sm=(c,r=.65,m=.37)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),
       light=c=>new T.MeshBasicMaterial({color:c});
 const m={ground:sm(0x514761,.96,.08),sand:sm(0x6a5874,.79,.07),frame:sm(0x2d353f,.59,.56),iron:sm(0x52606b,.42,.55),
  skin:sm(0xa1a3a0,.48,.32),cream:sm(0xc8bc9c,.47,.21),blue:sm(0x4a6584,.54,.35),ink:sm(0x202534,.72,.24),bronze:sm(0x8e643d,.54,.41),
  rubber:sm(0x30363b,.84,.12),cam:sm(0x557683,.35,.55),warm:light(0xf6c288),azure:light(0x8eddf3),fuchsia:light(0xcda1f4),
  red:light(0xefa364),dim:light(0x563d93),clear:new T.MeshPhysicalMaterial({color:0x9dc6d8,transparent:true,opacity:.27,depthWrite:false,roughness:.27,metalness:.22,clearcoat:.65})};
 const unit=new T.BoxGeometry(1,1,1),bead=new T.SphereGeometry(1,low?10:17,low?8:13),cylinder=new T.CylinderGeometry(.5,.5,1,low?10:19),ring=new T.TorusGeometry(.37,.037,7,low?24:48);
 const alloy=host.Lumen?.surface(T,'alloy',low||comfort.smallMaps);
 for(const unit of [m.skin,m.cream,m.blue,m.ink,m.bronze,m.iron,m.frame])alloy?.apply(unit,.009);
 const batch=new Map(),monitors=[],glows=[],islands=[],bots=new Map();
 let seed=8141154;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
 const norm=(f,l,h)=>Math.max(l,Math.min(f,h));
 function mesh(p,key,geo,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const n=new T.Mesh(geo,m[key]);p.add(n);n.castShadow=n.receiveShadow=!low&&n.material.isMeshStandardMaterial===true;n.position.set(x,y,z);n.scale.set(w,h,d);n.rotation.set(rx,ry,rz);return n;
 }
 function fillBox(key,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(w<=.005||h<=.005||d<=.005)return;
  const id=[key,Math.floor(x/17),Math.floor(z/21)].join('_');
  if(!batch.has(id))batch.set(id,{key,values:[]});
  batch.get(id).values.push([x,y,z,w,h,d,rx,ry,rz]);
 }
 function tube(p,key,points,r,n=23){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),low?Math.round(n*.66):n,r,low?5:8,false);
  return mesh(p,key,g);
 }
 function sign(x,y,z,w,h,ang,title,meta,tint='#ffd3a5',live=0){
  const c=doc.createElement('canvas');c.width=512;c.height=192;const p=c.getContext('2d');
  function paint(time){
   p.fillStyle='#13222f';p.fillRect(0,0,512,192);p.strokeStyle=tint;p.lineWidth=4;p.strokeRect(4,4,504,184);
   p.fillStyle=tint;p.font='bold 34px system-ui';p.fillText(title,30,68,453);
   p.fillStyle='#d3e2e8';p.font='21px system-ui';p.fillText(meta,30,113,453);
   for(let j=0;j<20;j++){p.fillStyle=tint;p.globalAlpha=.16+Math.pow(.5+.5*Math.sin(time*1.6+j*.61),1.52)*.64;p.fillRect(31+j*22.6,150,13,5);}
   p.globalAlpha=1;
  }
  paint(0);const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;
  const a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));a.position.set(x,y,z);a.rotation.y=ang;scene.add(a);
  fillBox('ink',x-Math.sin(ang)*.055,y,z-Math.cos(ang)*.055,w+.102,h+.084,.095,0,ang);
  if(live)monitors.push({paint,map,i:-1});
 }
 const ellipse=(x,z,u,v,h)=>{
  const a=new T.IcosahedronGeometry(1,low?1:2),p=a.attributes.position;
  for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),t=.88+.16*Math.sin(X*9+Z*5)*Math.cos(Y*8)+.065*Math.cos(Z*11+X*3);
   p.setXYZ(i,X*t,Y<0?Y*1.46*t:Y*.65*t,Z*t);
  }
  a.computeVertexNormals();return a;
 };
 const plane=new T.PlaneGeometry(126,127,low?62:93,low?68:98);plane.rotateX(-Math.PI/2);plane.translate(0,-.045,-26);
 const pos=plane.attributes.position,cols=new Float32Array(pos.count*3),c0=new T.Color(0x5e4d72),c1=new T.Color(0x454667),col=new T.Color();
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),edge=Math.max(0,Math.abs(x)-32)/25+Math.max(0,Math.abs(z+23)-47)/16;
  pos.setY(i,R.terrain(x,z)-.06+edge*Math.sin(x*.29+z*.18)*3.2);
  col.copy(c0).lerp(c1,Math.pow(.5+.5*Math.sin(x*.14+z*.21),.73)).multiplyScalar(.79+.19*rand());col.toArray(cols,i*3);
 }
 plane.setAttribute('color',new T.BufferAttribute(cols,3));plane.computeVertexNormals();
 const ground=new T.Mesh(plane,new T.MeshStandardMaterial({vertexColors:true,roughness:.90,metalness:.08}));scene.add(ground);
 const weather=host.ProtocolArt.climate(T,scene,R,ground,[m.sand,m.ground],{warm:false,low,reduced,comfort});
 for(let i=0;i<17;i++){
  const a=i*2.399,x=Math.sin(a)*(41+(i%6)*7.3),z=Math.cos(a)*(26+(i%7)*7.23)-31,y=13+(i*19%29),s=3.0+(i*13%9)*.69;
  const o=mesh(scene,'ground',ellipse(),x,y,z,s*.54,s*.85,s*.56);o.rotation.y=a;
  islands.push({o,y,a});
 }
 // Shop modules are pressurized and have real doorways. Exterior fabric panels do not close off routes.
 for(const q of R.rooms){
  const w=q.x1-q.x0,d=q.z1-q.z0,x=(q.x0+q.x1)/2,z=(q.z0+q.z1)/2;
  if(!q.h)continue;
  fillBox('frame',x,q.h-.17,z,w+.32,.42,d+.30);
  fillBox('iron',x,-.12,z,w,.229,d);
  for(let i=q.z0+.9;i<q.z1;i+=2.38){
   fillBox('ink',x,.006,i,w,.018,.036);
   for(const a of [-1,1])fillBox('warm',x+a*w*.43,.027,i,.10,.018,.62);
  }
  for(const a of [-1,1]){
   fillBox('bronze',x+a*w*.42,q.h-.46,z,.12,.16,d-.23);
   for(let v=q.z0+1.6;v<q.z1-1;v+=5.82){
    fillBox('ink',x+a*w*.31,q.h-.54,v,2.52,.23,1.02);
    fillBox('warm',x+a*w*.31,q.h-.671,v,2.34,.039,.84);
    if(Math.round(v)%2===0){const lamp=new T.PointLight(0xffb875,.62,9,1.74);lamp.position.set(x+a*w*.35,q.h-.9,v);scene.add(lamp);}
   }
  }
 }
 for(const a of R.spans){
  const r=R.rooms.find(q=>q.id===a.room),zSide=a.axis==='z',w=a.hi-a.lo,v=(a.hi+a.lo)/2;
  if(w<.07)continue;
  const h=r.h||(a.room==='yard'?3.74:2.28),box=(key,u,y,w0,h0,depth=.30,shift=0)=>zSide?fillBox(key,u,y,a.at+shift,w0,h0,depth):fillBox(key,a.at+shift,y,u,depth,h0,w0);
  box('frame',v,h*.5,w,h,.28);box('iron',v,.24,w,.35,.37);box('bronze',v,h-.18,w,.14,.386);
  for(let i=a.lo+.38;i<a.hi-.27;i+=1.46){
   box('skin',i,h*.52,1.27,h*.67,.355);box('ink',i+.61,h*.5,.082,h*.86,.40);
   box('azure',i+.52,h*.72,.069,.112,.47);
   if(Math.round(i*1.1)%3===0)box('blue',i-.10,h*.57,.67,h*.31,.455);
  }
 }
 for(const o of R.openings){
  const x=(o.lo+o.hi)*.5,w=o.hi-o.lo,z=o.at;
  for(const s of [-1,1]){fillBox('frame',x+s*(w*.5-.13),1.93,z,.35,3.8,.73);fillBox('warm',x+s*(w*.5-.152),1.94,z+.41,.095,2.76,.10);}
  fillBox('iron',x,3.84,z,w+.20,.42,.74);fillBox('azure',x,3.60,z,w*.76,.062,.77);
 }
 const doors={};
 const beacons=[],accessLens=new T.MeshBasicMaterial({color:0xff5620});
 // The beacon, diagonal braces and pressure seals move with the doors.
 for(const s of [-1,1]){
  const x=s*5.18;
  for(const [w,h,y,d,key] of [[1.21,4.4,2.2,.72,'frame'],[1.42,.97,.485,1.14,'ink'],[1.34,.33,4.23,1.12,'iron']])
   fillBox(key,x,y,-6.17,w,h,d);
  for(const z of [-5.78,-6.56]){
   for(let j=0;j<7;j++)fillBox('bronze',x,1.19+j*.41,z,.93,.14,.12,0,0,s*.26);
   fillBox('ink',x,2.18,z,.36,3.54,.21);
   mesh(scene,'red',unit,x,2.22,z+.129*Math.sign(z+6.2),.124,2.9,.064).material=accessLens;
  }
  for(const dx of [-.51,.51])fillBox('iron',x+dx,2.34,-5.75,.119,3.56,.18);
  fillBox('iron',x,5.48,-6.2,.17,2.52,.19);
  fillBox('red',x,6.82,-6.2,.18,.21,.2);
  if(!low){const beacon=new T.PointLight(0xff511e,1.7,6);beacon.position.set(x,2.36,-5.18);scene.add(beacon);beacons.push(beacon);}
 }
 fillBox('ink',0,4.19,-6.2,9.3,.56,.67);
 sign(0,4.22,-5.835,3.39,.65,0,'ОРИОН  /  12','ЭКСПЕДИЦИОННЫЙ ЛАГЕРЬ','#ffc588');
 for(let i=-1;i<=1;i++)for(const s of [-1,1])fillBox('warm',s*(3.25+.35*i),4.19,-5.84,.13,.43,.048,0,0,.49);

 for(const [id,z,w] of [['entry',-6.2,9.20],['lab',-51,6.6]]){
  const group=new T.Group();group.position.set(0,0,z);scene.add(group);
  doors[id]=[-1,1].map(s=>{
   const o=new T.Group();o.position.x=s*w*.249;group.add(o);
   mesh(o,'ink',unit,0,1.78,0,w*.5,3.55,.29);mesh(o,'skin',unit,0,1.86,.186,w*.45,3.11,.106);
   for(let j=0;j<5;j++)mesh(o,'iron',unit,0,.62+j*.30,.27,w*.35,.063,.078,0,0,s*.14);
   plate(o,'frame',s*(w*.25-.27),1.75,.29,.32,3.07,.15);
   plate(o,'bronze',-s*(w*.25-.26),1.76,.29,.29,3.1,.17);
   for(const side of [-1,1])plate(o,'iron',side*w*.095,2.16,.313,w*.131,.21,.091,-side*.61);
   mesh(o,'warm',unit,0,2.92,.261,w*.31,.076,.049);return {o,s,w};
  });
 }
 for(const q of R.props){
  const {kind,x,z,w,d,h}=q;
  if(kind==='rock'){mesh(scene,'sand',ellipse(),x,R.terrain(x,z)-.2,z,w*.54,h*.84,d*.56);continue;}
  fillBox('frame',x,.16,z,w*.99,.28,d*.95);
  fillBox(kind==='cargo'?'blue':'iron',x,h*.49,z,w*.92,h*.79,d*.91);
  fillBox('skin',x,h-.10,z,w,.20,d);
  for(const s of [-1,1]){
   fillBox(kind==='cargo'?'bronze':'cream',x+w*.43*s,h*.50,z,.116,h*.85,d*.96);
   fillBox('ink',x+w*.32*s,h*.67,z+d*.485,.31,.16,.12);
   fillBox('warm',x+w*.32*s,h*.67,z+d*.552,.21,.048,.03);
  }
  for(let j=0;j<7;j++)fillBox('frame',x+(j-3)*w*.113,h*.31,z+d*.473,w*.071,.058,.116);
  if(kind==='control')sign(x,h+.62,z+.049,w*.82,1.01,0,'ПОЛЕВОЙ ТЕРМИНАЛ','ЛОКАЛЬНАЯ СИНХРОНИЗАЦИЯ','#ace1ee',1);
  if(kind==='probe'){
   const rod=mesh(scene,'frame',cylinder,x,h+.95,z,.24,1.9,.26);
   const orb=mesh(scene,'azure',bead,x,h+1.86,z,.21,.13,.21);
   for(let j=0;j<4;j++)mesh(scene,'iron',ring,x,h+.5+j*.23,z,1.6,1.6,.5,Math.PI*.50);
   glows.push({orb,rod});
  }
 }
 sign(2,3.40,-6.02,4.22,1.07,0,'ЭКСПЕДИЦИЯ','АВТОНОМНЫЙ КОНТУР • ОРИОН','#a3e2f1',1);
 sign(-.2,4.45,-33.5,4.58,1.11,0,'ЦЕНТР СВЯЗИ','РАБОТАЕТ ЛОКАЛЬНО','#ffd2a3',1);
 sign(18.9,4.28,-33.53,4.70,1.04,0,'БИОСЕНСОРЫ','ИЗОЛИРОВАННЫЕ КАМЕРЫ','#aee5dc',1);
 sign(-19.1,4.18,-33.55,5.08,.99,0,'МАСТЕРСКАЯ','НЕ ПЕРЕКРЫВАЙТЕ МАРШРУТЫ','#ffd2a3');
 sign(1.47,3.88,-47.47,5.83,1.38,0,'ОРИОН-12','ОЖИДАНИЕ ОТВЕТА / ЧАСЫ ЭКСПЕДИЦИИ','#9ce9f7',1);
 sign(0,4.13,-62.91,3.66,.86,0,'ГОЛОГРАММА','ПОЛИГОН БЕЗОПАСНОГО ТЕСТА','#c4b1f8');
 for(const s of [-1,1]){
  const x=s*13.85;
  tube(scene,'iron',[[x,0,-13],[x,3.6,-14],[x+.25,4.3,-17],[x+.3,4.81,-21],[x+.9,4.61,-28],[x,4.24,-33.65]],.102);
  tube(scene,'bronze',[[x+.5,0,-13],[x+.5,3.6,-14],[x+.75,4.32,-17],[x+.8,4.83,-21],[x+1.4,4.63,-28],[x+.5,4.24,-33.65]],.061);
  for(let z=1.5;z> -31;z-=4.49){
   const u=s*(z> -6?3.11:5.72),y=R.terrain(u,z);
   fillBox('iron',u,y+.19,z,.20,.49,.22);
   fillBox('warm',u,y+.48,z,.158,.085,.189);
  }
 }
 // Three r128 does not cull instanced meshes. Cull complete static cells.
 const cells=[],frustum=new T.Frustum(),viewProjection=new T.Matrix4(),unitBounds=new T.Box3();
 unit.computeBoundingBox();
 scene.onBeforeRender=(_renderer,_scene,camera)=>{
  frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const cell of cells)cell.out.visible=frustum.intersectsBox(cell.box);
 };
 const temp=new T.Object3D();
 for(const {key,values} of batch.values()){
  const out=new T.InstancedMesh(unit,m[key],values.length);scene.add(out);
  const box=new T.Box3();cells.push({box,out});
  for(let j=0;j<values.length;j++){
   const [x,y,z,w,h,d,rx,ry,rz]=values[j];temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);
   temp.updateMatrix();out.setMatrixAt(j,temp.matrix);box.union(unitBounds.copy(unit.boundingBox).applyMatrix4(temp.matrix));
  }
  out.instanceMatrix.needsUpdate=true;out.computeBoundingSphere?.();
 }
 function plate(p,key,x,y,z,w,h,d,az=0){
  const poly=new T.Shape(),v=.12;poly.moveTo(-.5+v,-.5);poly.lineTo(.5-v,-.5);poly.lineTo(.5,-.5+v);poly.lineTo(.5,.5-v);poly.lineTo(.5-v,.5);poly.lineTo(-.5+v,.5);poly.lineTo(-.5,.5-v);poly.lineTo(-.5,-.5+v);poly.closePath();
  const g=new T.ExtrudeGeometry(poly,{depth:.83,steps:1,bevelEnabled:true,bevelSize:.069,bevelThickness:.062,bevelSegments:low?1:2,curveSegments:2});g.translate(0,0,-.415);
  return mesh(p,key,g,x,y,z,w,h,d,0,0,az);
 }
 function assemble(id,kind){
  const bot=new T.Group(),pelvis=new T.Bone(),torso=new T.Bone();scene.add(bot);bot.add(pelvis);pelvis.add(torso);torso.position.y=.23;
  const isLeader=kind==='leader',isGuard=kind==='guard',isRepair=kind==='repair';
  const base=isLeader?'cream':isGuard?'blue':'skin',vis=isRepair?'warm':'azure';
  mesh(pelvis,'ink',cylinder,0,0,0,.58,.23,.47,0,0,Math.PI*.5);
  plate(torso,'frame',0,.12,0,.61,.41,.388);
  plate(torso,base,0,.27,.15,.65,.38,.213);
  plate(torso,'iron',0,.24,-.202,.52,.33,.15,-.027);
  for(const s of [-1,1]){
   plate(torso,isLeader?'blue':'iron',s*.168,.37,.31,.234,.11,.08,s*.09);
   mesh(torso,vis,unit,s*.147,.37,.366,.10,.018,.026,0,0,s*.14);
   plate(torso,'bronze',s*.279,.19,.243,.107,.253,.083,s*.189);
   for(let j=0;j<3;j++)mesh(torso,'ink',unit,s*.25,.135+j*.055,.291,.11,.029,.031);
  }
  if(isLeader){
   tube(torso,'bronze',[[.23,-.04,.168],[.37,.09,.16],[.384,.22,.262],[.22,.22,.351]],.021,12);
   tube(torso,'ink',[[.249,-.05,.17],[.402,.08,.19],[.403,.221,.275],[.24,.24,.347]],.018,12);
   plate(torso,'skin',-.13,.12,.297,.21,.076,.067,-.29);
   mesh(torso,'red',unit,.051,.157,.316,.044,.032,.03,0,0,-.31);
  }
  const neck=new T.Group();neck.position.set(0,.55,0);torso.add(neck);
  mesh(neck,'rubber',cylinder,0,0,0,.20,.168,.18);
  plate(neck,'frame',0,.13,0,.37,.22,.35);
  plate(neck,base,0,.186,.018,.42,.13,.38,-.035);
  plate(neck,'ink',0,.131,.207,.335,.072,.077);
  mesh(neck,vis,unit,0,.133,.255,.273,.024,.022);
  for(const s of [-1,1])mesh(neck,'iron',cylinder,s*.206,.125,-.025,.124,.104,.121,0,0,Math.PI/2);
  if(isLeader){
   mesh(neck,'iron',cylinder,.15,.289,-.09,.025,.296,.025,0,0,-.24);
   mesh(neck,'azure',bead,.188,.444,-.09,.028,.024,.027);
   plate(neck,'bronze',-.164,.193,.165,.103,.069,.102,-.41);
  }
  const limbs=[];
  for(const a of [-1,1]){
   const upper=new T.Group(),hand=new T.Group(),thigh=new T.Group(),shin=new T.Group();
   torso.add(upper);upper.position.set(a*.386,.40,0);upper.add(hand);hand.position.y=-.412;
   pelvis.add(thigh);thigh.position.set(a*.205,-.031,0);thigh.add(shin);shin.position.y=-.493;
   mesh(upper,'frame',cylinder,0,0,0,.204,.174,.198,0,0,Math.PI*.5);plate(upper,base,a*.026,-.14,.004,.191,.295,.22,a*.07);
   mesh(upper,'bronze',cylinder,a*.082,-.246,-.041,.037,.199,.037,0,0,a*.12);
   mesh(hand,'rubber',cylinder,0,.016,0,.157,.166,.163,0,0,Math.PI*.5);
   plate(hand,'iron',a*.013,-.156,.027,.161,.221,.185,a*.06);
   plate(hand,base,a*.033,-.157,.101,.122,.163,.077,-a*.14);
   for(let j=0;j<3;j++)plate(hand,'frame',(j-1)*.067,-.302,.02,.048,.095,.082,a*.02+j*.045);
   if(isRepair&&a>0){mesh(hand,'bronze',cylinder,0,-.301,.11,.104,.20,.104,Math.PI*.5);mesh(hand,'warm',bead,0,-.30,.216,.041,.041,.053);}
   plate(thigh,'frame',0,-.215,0,.203,.391,.217,a*.065);plate(thigh,base,a*.032,-.201,.104,.18,.327,.15,a*.056);
   mesh(shin,'rubber',cylinder,0,0,0,.199,.207,.183,0,0,Math.PI*.5);
   mesh(shin,'iron',cylinder,a*.076,-.217,-.068,.068,.282,.076,0,0,a*.095);
   plate(shin,base,0,-.26,.044,.209,.382,.206);
   mesh(shin,vis,unit,a*.078,-.213,.165,.031,.13,.024);
   const foot=new T.Group();foot.name='protocol-sole';shin.add(foot);foot.position.y=-.462;
   plate(foot,'frame',0,0,.061,.266,.143,.386);
   plate(foot,'rubber',0,-.064,.097,.285,.051,.401);
   limbs.push({a,upper,hand,thigh,shin,foot});
  }
  for(const s of [-1,1]){
   for(let j=0;j<4;j++)mesh(torso,'bronze',cylinder,s*.195,.12+j*.049,-.292,.036,.032,.036,Math.PI*.5);
   tube(torso,'rubber',[[s*.21,.19,-.25],[s*.34,.066,-.22],[s*.28,-.16,-.192],[s*.14,-.18,-.16]],.021);
  }
  pelvis.position.y=1.079;
  bot.scale.setScalar(isLeader?1.14:isGuard?1.09:isRepair?.83:.79);
  return {bot,pelvis,torso,neck,limbs,phase:0,drive:0};
 }
 const orion=assemble('ori','leader');orion.bot.position.set(1.42,0,-46.12);orion.bot.rotation.y=.27;
 const dummy=new T.Group();scene.add(dummy);
 mesh(dummy,'fuchsia',ring,0,0,0,1.05,1.05,1);mesh(dummy,'azure',ring,0,0,0,1.35,1.35,1);
 mesh(dummy,'dim',bead,0,0,0,.145,.145,.145);
 const traceMat=new T.MeshBasicMaterial({color:0x9cebff,transparent:true,opacity:.88,depthWrite:false,blending:T.AdditiveBlending});
 const trace=new T.Mesh(cylinder,traceMat);trace.visible=false;scene.add(trace);
 const pulseEnd=new T.Mesh(bead,new T.MeshBasicMaterial({color:0xa8efff,transparent:true,opacity:.93,depthWrite:false,blending:T.AdditiveBlending}));
 pulseEnd.visible=false;scene.add(pulseEnd);
 const origin=new T.Vector3(),dest=new T.Vector3(),forward=new T.Vector3(),up=new T.Vector3(0,1,0);let fade=0;
 function pulse({from,to,hit}){
  origin.set(from.x,from.y-.068,from.z);dest.set(to.x,to.y,to.z);
  trace.position.copy(origin).lerp(dest,.5);forward.copy(dest).sub(origin);trace.scale.set(.048,forward.length(),.048);trace.quaternion.setFromUnitVectors(up,forward.normalize());
  pulseEnd.position.copy(dest);pulseEnd.visible=trace.visible=true;pulseEnd.scale.setScalar(hit?.208:.083);traceMat.opacity=.88;fade=1;
 }
 function tick(dt,time,v,permission,cam){
  weather(time,cam);accessLens.color.setHex(permission.entry?0x55ffe0:0xff4721);
  for(const light of beacons)light.color.copy(accessLens.color);
  if(!reduced){for(const {o,y,a} of islands){o.position.y=y+Math.sin(time*.19+a)*.61;o.rotation.z=Math.sin(time*.13+a)*.032;}}
  for(const [id,list] of Object.entries(doors))for(const {o,s,w} of list){const x=s*w*(permission[id]?.759:.249);o.position.x+=(x-o.position.x)*(1-Math.exp(-dt*5));}
  for(const st of monitors){const next=Math.floor(time*5);if(st.i!==next){st.i=next;st.paint(time);st.map.needsUpdate=true;}}
  for(const {orb} of glows)orb.scale.y=.103+.038*Math.cos(time*2.16);
  if(!reduced){orion.neck.rotation.y=.24*Math.sin(time*.81);orion.torso.rotation.z=.018*Math.sin(time*1.1);orion.limbs[1].upper.rotation.x=.12+.05*Math.sin(time*.91);}
  for(const a of v.robots){
   let b=bots.get(a.id);if(!b){b=assemble(a.id,a.kind);bots.set(a.id,b);}
   if(b.placed){
    const distance=Math.hypot(a.x-b.bot.position.x,a.z-b.bot.position.z);
    b.phase=(b.phase+distance/(1.04*b.bot.scale.x))%1;
   }
   b.placed=true;
   b.drive+=((a.speed>.015?1:0)-b.drive)*(1-Math.exp(-dt*12));
   b.bot.position.set(a.x,R.terrain(a.x,a.z),a.z);b.bot.rotation.y=a.yaw;
   const s=b.drive,work=a.work;
   // Solve the hip/knee triangle from the stance point in local metres.
   // During stance the sole goes back by exactly the distance travelled.
   const drop=.932-.028*s;
   b.pelvis.position.y=drop+.031+.093;
   b.neck.rotation.y=reduced?0:Math.sin(time*.58)*.14;b.torso.rotation.x=.03*s+.20*work;
   for(const q of b.limbs){
    const t=(b.phase+(q.a<0?.5:0))%1,u=Math.max(0,t*2-1);
    const reach=s*(t<.5?.26-t*1.04:.52*u*u*(3-2*u)-.26);
    const scale=b.bot.scale.x,side=q.thigh.position.x,c=Math.cos(a.yaw),sn=Math.sin(a.yaw);
    const groundY=R.terrain(a.x+scale*(side*c+reach*sn),a.z+scale*(reach*c-side*sn));
    const offset=norm((groundY-b.bot.position.y)/scale,-.04,.1);
    const y=drop-offset-s*.137*Math.sin(Math.PI*u),d=Math.hypot(y,reach);
    const knee=Math.acos(norm((d*d-.493**2-.462**2)/(2*.493*.462),-1,1));
    const hip=-Math.atan2(reach,y)-Math.atan2(.462*Math.sin(knee),.493+.462*Math.cos(knee));
    q.thigh.rotation.x=hip;q.shin.rotation.x=knee;q.foot.rotation.x=-hip-knee;
    q.upper.rotation.x=reach*1.21-work*(q.a>0?1.12:.45);
    q.hand.rotation.x=.08+(reduced?0:.21*work*Math.sin(time*6.6));
   }
  }
  const t=v.dummy;dummy.visible=!!t;
  if(t){dummy.position.set(...t);dummy.rotation.z=reduced?0:time*.83;dummy.scale.setScalar(.91+.16*Math.sin(time*2.4));}
  if(fade>0){fade=Math.max(0,fade-dt*4.8);traceMat.opacity=.86*fade;pulseEnd.material.opacity=fade;trace.visible=pulseEnd.visible=fade>0;}
 }
 return {scene,tick,pulse};
}
const api={mount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenOrionExpeditionArt=api;
})(typeof globalThis==='undefined'?window:globalThis);
