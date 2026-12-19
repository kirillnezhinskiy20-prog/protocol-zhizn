/* Handheld EDEN equipment: original fictional props, drawn only for the active view. */
(function(host){
 'use strict';
 function create(T,pulse,{display=false}={}){
  const rig=new T.Group();rig.name=pulse?'Импульсный излучатель':'Аварийный излучатель';
  const geometry=new Set(),mats=new Set(),dummy=new T.Object3D();
  const M=(color,metalness=.1,roughness=.66,emissive=0)=>{
   const m=new T.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity:emissive});
   mats.add(m);return m;
  };
  const accent=pulse?0x77bafe:0x46bfff;
  const shell=M(pulse?0x46494c:0x404c54,.53,.42,.045);
  const panel=M(pulse?0x806952:0x84939a,.44,.49,.034);
  const bed=M(0x151f26,.25,.66,.05),grip=M(0x263336,.03,.92);
  const suit=M(0x555d50,.06,.94),cloth=M(0x262d2c,.05,.97);
  const light=M(accent,.22,.35,.76),screen=M(0x172b32,.16,.56,.14);
  const lamp=M(accent,.12,.42,1.15),empty=M(0x386063,.25,.52,.12);
  const white=M(pulse?0xdfefff:0xd0f5ff,.15,.29,1.8);
  const noClip=M(0xc5c2a9,.22,.62,.06);
  const textureCanvas=host.document.createElement('canvas');textureCanvas.width=textureCanvas.height=128;
  const ctx=textureCanvas.getContext('2d');ctx.fillStyle='#b8b9b5';ctx.fillRect(0,0,128,128);
  let seed=pulse?999:523;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
  for(let i=0;i<1950;i++){const x=rnd()*128,y=rnd()*128;ctx.fillStyle=i%3?'#1e2a2a12':'#ecfff428';ctx.fillRect(x,y,1+rnd()*3,1)}
  for(let i=0;i<96;i++){const x=rnd()*128,y=rnd()*128;ctx.fillStyle=i%4?'#28343430':'#f0fcf240';ctx.fillRect(x,y,3+rnd()*9,.7)}
  const brushed=new T.CanvasTexture(textureCanvas);brushed.encoding=T.sRGBEncoding;brushed.wrapS=brushed.wrapT=T.RepeatWrapping;brushed.repeat.set(3,3);
  shell.map=brushed;panel.map=brushed;
  const relief15Map=brushed.clone();relief15Map.encoding=T.LinearEncoding;relief15Map.needsUpdate=true;
  for(const m of [shell,panel]){
   m.roughnessMap=relief15Map;m.bumpMap=relief15Map;m.bumpScale=.0008;
  }

  const add=(g,m,x,y,z,rx=0,ry=0,rz=0)=>{geometry.add(g);const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);rig.add(o);return o};
  function hull(profile,width,material,x=0,y=0,z=0,bevel=.014){
   const path=new T.Shape();profile.forEach(([a,b],i)=>i?path.lineTo(a,b):path.moveTo(a,b));path.closePath();
   const g=new T.ExtrudeGeometry(path,{depth:width,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:2});
   g.rotateY(-Math.PI/2);g.translate(width*.5,0,0);
   return add(g,material,x,y,z);
  }
  const main=[[-.29,-.042],[-.278,.062],[-.17,.102],[.24,.085],[.35,.043],[.37,-.053],[.13,-.093],[-.225,-.084]];
  const spine=[[-.28,-.022],[-.237,.017],[-.01,.024],[.116,.016],[.137,-.023],[.081,-.04],[-.22,-.051]];
  if(!pulse){
   hull(main,.171,shell);
   hull([[-.20,-.009],[-.173,.03],[.237,.036],[.36,.00],[.343,-.053],[-.14,-.066]],.13,panel,0,.085,-.04,.010);
   hull([[-.31,-.031],[-.268,.012],[.07,.028],[.14,-.03],[.092,-.069],[-.28,-.057]],.126,bed,0,.015,-.33,.012);
   for(const side of [-1,1])hull(spine,.016,panel,side*.091,.016,-.097,.005);
   add(new T.TorusGeometry(.050,.012,6,16),light,0,.009,-.662);
   add(new T.TorusGeometry(.076,.015,5,12),bed,0,.009,-.652,0,0,.12);
  }else{
   hull(main,.211,shell);
   hull([[-.18,-.034],[-.143,.047],[.151,.053],[.236,-.02],[.176,-.068],[-.142,-.068]],.174,panel,0,.086,.016,.018);
   for(const side of [-1,1]){
    hull([[-.372,-.022],[-.32,.049],[.104,.035],[.21,-.012],[.152,-.065],[-.305,-.063]],.042,panel,side*.110,.008,-.297,.011);
    hull([[-.305,-.009],[-.268,.014],[.087,.014],[.111,-.02],[-.223,-.030]],.019,light,side*.131,.012,-.309,.004);
   }
   const cell=add(new T.IcosahedronGeometry(.073,1),light,0,.019,-.495);cell.scale.set(1,.66,1.9);
   add(new T.TorusGeometry(.070,.010,5,16),bed,0,.019,-.589);
   add(new T.TorusGeometry(.055,.007,5,16),white,0,.019,-.606);
  }
  // Original sci-fi housing around a blue glass energy core. These are
  // visual contours, not a model of working firearm internals.
  const nickel=M(0x768891,.67,.32,.045),warm=M(0xa06649,.54,.42,.048),rubberDark=M(0x16212a,.15,.78);
  const lensMat=M(0x3086e1,.17,.22,.85),deepBlue=M(0x234f81,.42,.33,.31);
  const bridge=[[-.235,-.05],[-.211,.026],[-.116,.061],[.150,.044],[.223,.01],[.153,-.049],[-.142,-.071]];
  hull(bridge,.195,warm,0,-.045,.049,.008);
  hull([[-.14,-.045],[-.106,.02],[.068,.076],[.242,.062],[.275,-.016],[.229,-.056]],.111,nickel,0,.086,.173,.010);
  for(const side of [-1,1]){
   hull([[-.181,-.024],[-.152,.031],[-.054,.057],[.103,.027],[.188,-.019],[.133,-.063],[-.136,-.064]],.034,rubberDark,side*.098,.029,.048,.009);
   hull([[-.131,-.027],[-.090,.030],[.111,.014],[.141,-.017],[.075,-.036],[-.079,-.04]],.017,panel,side*.121,.043,.039,.005);
   const optic=add(new T.TorusGeometry(.051,.007,7,24),nickel,side*.135,.031,.019,0,Math.PI/2);
   optic.scale.set(1,1.10,1);
   add(new T.CylinderGeometry(.040,.043,.014,24),deepBlue,side*.134,.031,.019,0,0,Math.PI/2);
   add(new T.CylinderGeometry(.024,.024,.016,24),lensMat,side*.141,.031,.019,0,0,Math.PI/2);
   // Twin illuminated side rails make the front silhouette read at a distance.
   add(new T.CylinderGeometry(.014,.019,.286,12),nickel,side*.054,.063,-.477,Math.PI/2);
   add(new T.CylinderGeometry(.011,.013,.224,12),lensMat,side*.064,.032,-.467,Math.PI/2);
   for(const z of [-.326,-.513,-.608]){
    add(new T.BoxGeometry(.035,.058,.043),rubberDark,side*.052,.047,z,0,0,side*.16);
    add(new T.BoxGeometry(.027,.018,.036),nickel,side*.056,.071,z);
   }
   for(const [y,z] of [[.055,.128],[-.022,.123],[.042,-.140]]){
    add(new T.CylinderGeometry(.009,.009,.014,6),nickel,side*.126,y,z,0,0,Math.PI/2);
   }
  }
  const muzzleZ=pulse?-.610:-.668;
  const exitLens=add(new T.CircleGeometry(pulse?.047:.043,24),deepBlue,0,.012,muzzleZ-.003,0,Math.PI);
  exitLens.name='eden-active-plasma-lens';
  add(new T.TorusGeometry(.044,.005,7,20),lensMat,0,.012,muzzleZ-.004);
  const brandCanvas=host.document.createElement('canvas');brandCanvas.width=256;brandCanvas.height=96;
  const bc=brandCanvas.getContext('2d');bc.fillStyle='#192832';bc.fillRect(0,0,256,96);
  bc.strokeStyle='#5e8791';bc.lineWidth=3;bc.strokeRect(4,4,248,88);
  bc.fillStyle='#7ecced';bc.fillRect(15,17,7,62);bc.font='bold 34px monospace';bc.fillText('ЭДЕМ / П-01',34,53);
  bc.fillStyle='#b8ccd2';bc.font='bold 17px monospace';bc.fillText('ПЛАЗМЕННЫЙ БЛОК',35,77);
  const brandMap=new T.CanvasTexture(brandCanvas);brandMap.encoding=T.sRGBEncoding;
  const brandMat=new T.MeshBasicMaterial({map:brandMap,toneMapped:false});mats.add(brandMat);
  for(const s of [-1,1])add(new T.PlaneGeometry(.136,.047),brandMat,s*.118,-.008,.119,0,s*Math.PI/2,0);
  hull([[-.10,-.071],[-.05,.014],[.125,.012],[.239,-.031],[.18,-.152],[-.038,-.163]],.093,grip,0,-.091,.066,.015);
  // Open top: small lateral markers leave the target visible between them.
  for(const side of [-1,1]){
   add(new T.BoxGeometry(.014,.046,.021),bed,side*.043,.134,-.278,0,0,side*.095).name='eden-open-sight-side';
   add(new T.BoxGeometry(.010,.009,.022),white,side*.045,.156,-.277).name='eden-open-sight-light';
  }
  const consoleCover=host.EdenShipFinish?.beveledBox(T,.107,.009,.094,.0022)??new T.BoxGeometry(.107,.009,.094);
  const console=add(consoleCover,screen,0,.133,.122,-.04);console.name='eden-prop-beveled-display';
  const charge=[];
  for(let n=0;n<5;n++)charge.push(add(new T.BoxGeometry(.010,.004,.046),lamp,-.035+n*.0175,.142,.119,-.04));
  // Sealed power spine. All slides stay below the open sight line.
  const rails15=[],collars15=[];
  const rib15=new T.BoxGeometry(.012,.029,.012);
  const relief15=new T.InstancedMesh(rib15,nickel,20);
  geometry.add(rib15);rig.add(relief15);relief15.name='eden-cooling-lamellae';
  for(const s of [-1,1]){
   const X=s*(pulse?.132:.104);
   const shroud=hull([[-.197,-.012],[-.17,.029],[.073,.038],[.145,.009],[.117,-.027],[-.12,-.033]],.028,rubberDark,X,.072,-.067,.005);
   shroud.name='eden-ceramic-seat';
   for(let j=0;j<10;j++){
    dummy.position.set(X+s*.016,.084,-.217+j*.023);
    dummy.rotation.set(-.31,0,-s*.2);dummy.updateMatrix();
    relief15.setMatrixAt((s<0?0:10)+j,dummy.matrix);
   }
   const slide=hull([[-.13,-.007],[-.104,.011],[.118,.009],[.153,-.009],[.089,-.016],[-.121,-.015]],.029,warm,X,.112,-.093,.004);
   slide.name='eden-heat-slide';rails15.push(slide);
   const arc=new T.CatmullRomCurve3([[X,.08,-.212],[X+s*.024,.076,-.286],[X+s*.021,.021,-.389],[s*.066,.03,-.481]].map(v=>new T.Vector3(...v)));
   add(new T.TubeGeometry(arc,14,.009,8,false),bed,0,0,0);
   const collar=add(new T.CylinderGeometry(.019,.019,.041,12),nickel,s*.054,.063,-.454,Math.PI/2);
   collars15.push(collar);
  }
  dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);
  // Raised dorsal charge gauge, readable from the hip. The five segments still
  // follow the inventory count and the original optical origin stays fixed.
  const gauge15=new T.Group();gauge15.name='eden-raised-gauge';rig.add(gauge15);
  gauge15.position.set(0,pulse?.174:.166,.199);gauge15.rotation.x=.57;
  const seat15=add(new T.BoxGeometry(.12,.046,.09),bed,0,pulse?.15:.143,.197);
  seat15.name='eden-gauge-seat';
  for(const o of [console,...charge]){
   o.position.sub(new T.Vector3(0,.133,.122));gauge15.add(o);
  }
  // Visible bevels on the sloped back of the power spine.
  const rear15=new T.Group();rear15.name='eden-spine-cover';rig.add(rear15);
  rear15.position.set(0,.154,.335);rear15.rotation.x=.066;
  const pad15=(g,m,x,y,z)=>{const o=add(g,m,x,y,z);rear15.add(o);return o};
  const cut15=host.EdenShipFinish?.beveledBox;
  const slug15=(w,h,d,r)=>cut15?cut15(T,w,h,d,r):new T.BoxGeometry(w,h,d);
  pad15(slug15(.105,.014,.139,.004),bed,0,.001,0);
  pad15(slug15(.089,.008,.117,.002),shell,0,.009,0);
  pad15(slug15(.064,.005,.072,.002),rubberDark,0,.014,-.009);
  pad15(new T.BoxGeometry(.038,.004,.006),lamp,0,.015,.039);
  const slatGeo15=new T.BoxGeometry(.052,.006,.005);
  geometry.add(slatGeo15);
  const vent15=new T.InstancedMesh(slatGeo15,nickel,5);rear15.add(vent15);
  for(let i=0;i<5;i++){
   dummy.position.set(0,.018,-.033+i*.012);dummy.rotation.set(-.35,0,0);
   dummy.updateMatrix();vent15.setMatrixAt(i,dummy.matrix);
  }
  const bolts15=new T.CylinderGeometry(.004,.004,.006,6);
  for(const s of [-1,1]){
   pad15(slug15(.009,.011,.115,.002),warm,.048*s,.008,0);
   for(const e of [-1,1])pad15(bolts15,nickel,.036*s,.014,e*.05);
  }
  dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);
  // Angled crew-facing counter. Redraw only on a real ammunition change.
  let readout15=null,last15=-1,screen15=null;
  if(!display){
   const bezel=new T.Group();bezel.name='eden-counter-bezel';
   bezel.position.set(0,.109,.443);bezel.rotation.x=-.40;rig.add(bezel);
   const mount=(g,m,x,y,z)=>{const a=add(g,m,x,y,z);bezel.add(a);return a};
   mount(slug15(.106,.081,.017,.004),bed,0,0,0);
   mount(slug15(.092,.066,.007,.003),nickel,0,0,.009);
   const cv=host.document.createElement('canvas');cv.width=192;cv.height=128;
   const pen=cv.getContext('2d');
   readout15=new T.CanvasTexture(cv);readout15.encoding=T.sRGBEncoding;
   readout15.anisotropy=4;
   const oled=new T.MeshBasicMaterial({map:readout15,toneMapped:false});mats.add(oled);
   screen15=mount(new T.PlaneGeometry(.083,.055),oled,0,0,.013);
   screen15.name='eden-live-ammo';
   for(const e of [-1,1])mount(slug15(.006,.057,.006,.001),warm,e*.05,0,.009);
   const print15=n=>{
    n=Math.max(0,Math.floor(n));
    if(n===last15)return;
    last15=n;screen15.userData.rounds=n;
    pen.fillStyle='#061116';pen.fillRect(0,0,192,128);
    pen.fillStyle=n<=5?'#ffac57':'#94efff';pen.font='bold 101px monospace';
    pen.fillText(String(n).padStart(2,'0'),13,100,132);
    for(let i=0;i<6;i++){
     pen.fillStyle=n>4*i?(n<=5?'#ffac57':'#61d7eb'):'#20343a';
     pen.fillRect(153,101-i*16,22,10);
    }
    readout15.needsUpdate=true;
   };
   rig.userData.drawCharge=print15;print15(0);
  }
  const action15=(kick,service)=>{
   for(const o of rails15)o.position.z=-.093+kick*.041+service*.022;
   for(const o of collars15)o.position.z=-.454+kick*.027;
  };
  const instances15=[relief15,vent15];
  // Insulated power rails under the open sights.
  const railBlocks189=[],ceramic189=[],contacts189=[];
  for(const s of [-1,1]){
   const X=s*(pulse?.081:.069);
   railBlocks189.push([X,.121,-.063,.024,.011,.325]);
   contacts189.push([X,.128,-.074,.008,.004,.279]);
   for(let j=0;j<11;j++){
    const Z=-.226+j*.028;
    ceramic189.push([X+s*.001,.132,Z,.019,.005,.006]);
    if(j%2===0)railBlocks189.push([X+s*.016,.116,Z,.009,.021,.014]);
   }
   for(let i=0;i<5;i++)ceramic189.push([s*(pulse?.132:.11),.012+i*.017,.105,.004,.004,.073]);
  }
  const geo189=new T.BoxGeometry(1,1,1);geometry.add(geo189);
  for(const [array,m] of [[railBlocks189,bed],[ceramic189,nickel],[contacts189,lamp]]){
   const b=new T.InstancedMesh(geo189,m,array.length);b.name='eden-induction-rail';instances15.push(b);rig.add(b);
   array.forEach(([x,y,z,w,h,d],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,0);dummy.updateMatrix();b.setMatrixAt(i,dummy.matrix)});
  }
  dummy.scale.set(1,1,1);
  let contact15=0,kick15=0;
  if(!display){
  // Shaped gauntlets follow the tool, with a separate servicing hand.
  const rightGlove=new T.Group(),leftGlove=new T.Group();
  rightGlove.name='eden-right-held-gauntlet';leftGlove.name='eden-left-service-gauntlet';
  rig.add(rightGlove,leftGlove);
  const local=(target,g,m,x,y,z,rx=0,ry=0,rz=0)=>{const a=add(g,m,x,y,z,rx,ry,rz);target.add(a);return a;};
  const jointGeo=new T.SphereGeometry(1,12,8),sleeveGeo=new T.CylinderGeometry(.076,.107,.36,16,3),guardGeo=new T.BoxGeometry(.029,.013,.024);
  const wristSegment=new T.MeshBasicMaterial({color:0x79e8ff,toneMapped:false});mats.add(wristSegment);
  const digits15=[];
  function gauntlet(target,sign){
   const palm=local(target,jointGeo,suit,0,0,0,.24,.14*sign,-.28*sign);palm.scale.set(.067,.080,.087);
   const sleeve=local(target,sleeveGeo,cloth,sign*.044,-.117,.181,1.02,0,sign*.19);sleeve.scale.z=.82;
   const cuff=local(target,new T.CylinderGeometry(.084,.092,.066,14),suit,sign*.019,-.064,.105,1.06,0,sign*.13);cuff.scale.z=.92;
   for(let i=0;i<4;i++){
    const x=(i-1.5)*.021,z=-.032+Math.abs(i-1.5)*.006;
    const finger=local(target,jointGeo,grip,x,.022,z,.83,sign*.18,sign*.13);finger.scale.set(.015,.039,.037);
    const tip=local(target,jointGeo,suit,x+sign*.003,.037,z-.033,1.07,0,0);tip.scale.set(.014,.028,.025);
    const shield=local(target,guardGeo,shell,x,.045,z+.009,.55,0,.05);
    if(sign<0){
     const joint=new T.Group();joint.name='eden-finger-'+i;
     joint.position.set(x,.012,z+.018);target.add(joint);
     for(const part of [finger,tip,shield]){part.position.sub(joint.position);joint.add(part);}
     digits15.push(joint);
    }
   }
   const thumb=local(target,jointGeo,suit,sign*.052,-.014,-.016,-.33,sign*.58,sign*.32);thumb.scale.set(.023,.039,.024);
   const panel=local(target,jointGeo,shell,sign*.038,-.086,.164,.87,0,sign*.19);panel.scale.set(.062,.025,.092);
   if(sign<0)for(let k=0;k<4;k++)local(target,new T.BoxGeometry(.029,.005,.006),wristSegment,sign*.036,-.078+k*.008,.135+k*.009,.87);
   else local(target,new T.BoxGeometry(.026,.007,.063),cloth,sign*.036,-.070,.153,.87);
  }
  gauntlet(rightGlove,1);gauntlet(leftGlove,-1);
  const cellGroup=new T.Group();cellGroup.name='eden-service-energy-core';rig.add(cellGroup);
  local(cellGroup,new T.CylinderGeometry(.031,.035,.126,14,2),deepBlue,0,0,0,Math.PI/2);
  local(cellGroup,new T.TorusGeometry(.035,.005,7,16),lensMat,0,0,-.038);
  local(cellGroup,new T.TorusGeometry(.035,.005,7,16),lensMat,0,0,.039);
  rightGlove.position.set(.038,-.142,.092);leftGlove.position.set(-.102,-.100,-.267);cellGroup.visible=false;
  rig.userData.suitTone=(color,led)=>{suit.color.setHex(color);noClip.color.setHex(color).multiplyScalar(1.16);if(led){light.emissive.setHex(led);}};
  rig.userData.service=(reach,contact,reduced=false)=>{
   contact15=reduced?0:contact;action15(kick15,contact15);
   const open=reduced?0:Math.sin(Math.PI*reach);
   for(let i=0;i<digits15.length;i++){
    digits15[i].rotation.x=-open*(.46+.085*i)+contact15*.14;
    digits15[i].rotation.y=open*(i-1.5)*.084;
   }
   leftGlove.position.set(-.102+.102*reach-.055*open,-.100-.103*reach-.038*open,-.267+.289*reach);
   leftGlove.rotation.set(reach*.56,reach*.59,-.34*reach);
   cellGroup.visible=contact>.02&&!reduced;cellGroup.position.set(-.026*reach,-.13-.077*contact,.018+.022*reach);
   cellGroup.rotation.y=contact*.37;
  };
  const stitchGeo=new T.BoxGeometry(1,1,1);
  // Keep the glove seams on their moving shells during the service stroke.
  geometry.add(stitchGeo);
  for(const [glove,side] of [[leftGlove,-1],[rightGlove,1]]){
   const seam=new T.InstancedMesh(stitchGeo,noClip,7);instances15.push(seam);seam.name='eden-cuff-seam';glove.add(seam);
   for(let n=0;n<7;n++){
    const u=(n-3)*.008;
    dummy.position.set(side*(.038+u),-.066,.180);
    dummy.rotation.set(.87,0,side*.19);dummy.scale.set(.004,.003,.008);dummy.updateMatrix();seam.setMatrixAt(n,dummy.matrix);
   }
  }
  const bands=new T.InstancedMesh(stitchGeo,grip,12);rig.add(bands);instances15.push(bands);
  for(let n=0;n<12;n++){const s=n<6?-1:1;dummy.position.set(s*(pulse?.114:.09),.058,-.197-(n%6)*.035);dummy.rotation.set(-.12,0,.13*s);dummy.scale.set(.012,.056,.013);dummy.updateMatrix();bands.setMatrixAt(n,dummy.matrix);}
  }
  const spark=add(new T.IcosahedronGeometry(pulse?.077:.053,0),white,0,.028,-.715);
  spark.name='eden-plasma-optical-origin';spark.scale.z=1.6;spark.visible=false;
  const flareMat=new T.MeshBasicMaterial({color:accent,transparent:true,opacity:.58,depthWrite:false,blending:T.AdditiveBlending});mats.add(flareMat);
  const flare=add(new T.RingGeometry(.049,.067,16),flareMat,0,.028,-.699);
  flare.visible=false;
  rig.userData.showCharge=(count)=>{rig.userData.drawCharge?.(count);const level=count<=0?0:Math.min(5,Math.ceil(count*5/24));for(let i=0;i<5;i++)charge[i].material=i<level?lamp:empty;};
  rig.userData.fx=(v,reduced=false)=>{kick15=display||reduced?0:Math.sin(Math.PI*Math.min(1,Math.max(0,v)))*v;action15(kick15,contact15);if(!display){suit.emissive.setHex(0x3e96ea);suit.emissiveIntensity=Math.max(0,(v-.60)*.23);}lensMat.emissiveIntensity=.85+Math.max(0,v)*.38;spark.visible=flare.visible=!display&&v>.66;if(flare.visible){const d=1+(1-v)*2;flare.scale.setScalar(d);flareMat.opacity=Math.max(0,(v-.66)*1.95);}};
  rig.userData.dispose=()=>{geometry.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());readout15?.dispose();brushed.dispose();relief15Map.dispose();brandMap.dispose();instances15.forEach(o=>o.dispose?.());};
  return {rig,flash:spark};
 }
 // The projectile layer renders already-resolved game shots. It does not
 // decide impacts, alter damage, or have a gameplay collision of its own.
 function plasmaFX(T,scene,{reduced=false}={}){
  const root=new T.Group();root.name='eden-blue-plasma-effects';scene.add(root);
  const cap=reduced?4:8,axis=new T.Vector3(0,1,0),temp=new T.Vector3(),end=new T.Vector3(),start=new T.Vector3();
  const beamGeo=new T.CylinderGeometry(1,1,1,8,1,true),tipGeo=new T.SphereGeometry(1,10,7);
  const pale=new T.MeshBasicMaterial({color:0xbcecff,toneMapped:false}),blue=new T.MeshBasicMaterial({color:0x2294ff,toneMapped:false});
  const aura=new T.MeshBasicMaterial({color:0x117dff,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const slots=Array.from({length:cap},()=>{
   const g=new T.Group();g.name='eden-blue-plasma-bolt';g.visible=false;root.add(g);
   const core=new T.Mesh(beamGeo,pale),shroud=new T.Mesh(beamGeo,aura),head=new T.Mesh(tipGeo,blue);
   const splash=new T.Group();splash.name='eden-plasma-contact';splash.visible=false;
   for(let i=0;i<5;i++){const spark=new T.Mesh(tipGeo,i%2?pale:blue);splash.add(spark);}
   g.add(core,shroud,head,splash);
   return {g,core,shroud,head,splash,impact:false,from:new T.Vector3(),dir:new T.Vector3(),meters:0,t:0,life:0};
  });
  const traces=[],deposits=new T.Group();scene.add(deposits);deposits.name='eden-transient-impacts';
  const scorchGeo=new T.RingGeometry(.035,.056,14);
  for(let i=0;i<4;i++){
   const m=new T.MeshBasicMaterial({color:0x6abaff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
   const ring=new T.Mesh(scorchGeo,m);ring.visible=false;ring.name='eden-contact-afterglow';deposits.add(ring);traces.push({ring,age:1});
  }
  let next=0;
  function paint(s){
   if(!s.g.visible)return;
   const d=s.meters*Math.min(1,s.t/s.life);
   const lead=Math.min(s.meters,d+Math.min(.23,s.meters*.24));
   const tail=Math.max(0,lead-Math.min(s.meters*.70,reduced?.92:1.55));
   const len=lead-tail;
   temp.copy(s.from).addScaledVector(s.dir,tail+len*.5);
   s.g.position.copy(temp);s.g.quaternion.setFromUnitVectors(axis,s.dir);
   s.core.scale.set(.023,len,.023);s.shroud.scale.set(.054,len,.054);
   const terminal=1-.55*Math.max(0,(s.t/s.life-.81)/.19);
   s.head.position.y=len*.5;s.head.scale.set(.047*terminal,.087*terminal,.047*terminal);
  }
  function emit(source,origin,direction,length,impact=false){
   if(!direction||length<.09)return false;
   source?.getWorldPosition(start);
   if(!source)start.copy(origin).addScaledVector(direction,.27);
   end.copy(origin).addScaledVector(direction,length);
   const slot=slots[next++%Math.min(cap,reduced?4:8)];slot.from.copy(start);slot.dir.copy(end).sub(start);
   slot.meters=slot.dir.length();
   if(slot.meters<.08){slot.g.visible=false;return false;}
   slot.dir.normalize();slot.t=0;slot.impact=impact&&!reduced;slot.splash.visible=false;slot.core.visible=slot.head.visible=true;slot.shroud.visible=!reduced;slot.life=Math.min(.40,Math.max(reduced?.098:.073,slot.meters/62));
   slot.g.visible=true;paint(slot);return true;
  }
  function tick(dt){
   for(const t of traces)if(t.ring.visible){
    t.age+=Math.max(0,dt);
    t.ring.visible=!reduced&&t.age<.49;
    t.ring.material.opacity=.52*Math.max(0,1-t.age/.49)**2;
    t.ring.scale.setScalar(.54+Math.min(1,t.age*7)*1.24);
   }
   for(const s of slots)if(s.g.visible){
    s.t+=Math.max(0,Math.min(.12,dt));const a=s.t-s.life;
    if(a<0){paint(s);continue;}
    if(s.impact&&!reduced&&!s.splash.visible){
     const t=traces.reduce((a,b)=>a.age>b.age?a:b);t.age=0;t.ring.visible=true;
     t.ring.position.copy(s.from).addScaledVector(s.dir,Math.max(0,s.meters-.055));
     t.ring.lookAt(s.from);
    }
    if(!s.impact||a>.19){s.g.visible=false;continue;}
    s.g.position.copy(s.from).addScaledVector(s.dir,Math.max(0,s.meters-.095));
    s.core.visible=s.shroud.visible=s.head.visible=false;s.splash.visible=true;
    for(const [i,p] of s.splash.children.entries()){
     const angle=i*2.39,d=.025+a*(.23+(i%3)*.10);
     p.position.set(Math.cos(angle)*d,-.025-a*(.31+i*.09),Math.sin(angle)*d);
     const scale=Math.max(.003,(.018-i*.0015)*(1-a/.19));
     p.scale.set(scale*.58,scale*(2.5+i*.14),scale*.58);
     p.quaternion.setFromUnitVectors(axis,temp.copy(p.position).normalize());
    }
   }
  }
  return {root,emit,tick,clear(){for(const t of traces)t.ring.visible=false;for(const slot of slots)slot.g.visible=false;},setReduced(value){reduced=!!value;if(reduced)for(const t of traces)t.ring.visible=false;for(const slot of slots){if(reduced){slot.impact=false;slot.shroud.visible=false;slot.splash.visible=false;}}},dispose(){scene.remove(root,deposits);for(const t of traces)t.ring.material.dispose();for(const r of [scorchGeo,beamGeo,tipGeo,pale,blue,aura])r.dispose();}};
 }
 function hold(aspect,aim){
  const a=Math.max(0,Math.min(1,aim||0)),portrait=aspect<1;
  const hip=Math.min(.32,Math.max(.105,aspect*.30));
  // Leave the camera's existing aiming axis and the target at its center alone.
  return {x:hip*(1-a)+.012*a,y:-.347+.093*a-(portrait?.014:0),z:-.75-.037*a,scale:1-.085*a};
 }
 host.EdenEquipment={create,plasmaFX,hold};
})(window);
