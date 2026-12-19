/* Original companion meshes drawn from the approved silhouette and clothing references.
   Each instance owns its geometry and materials and is safe to dispose independently. */
(function(host){
'use strict';
const supported=['jordan','chico','rabbit','cat'];
const clamped=x=>Math.max(0,Math.min(1,x)),smooth=x=>{const q=clamped(x);return q*q*(3-2*q);};
function rabbitPose(t,speed,hop,still=false,phase=t*2.7){
 if(still)return {rise:0,scale:1,feet:[{lift:0,stride:0,angle:0},{lift:0,stride:0,angle:0}],ears:[{x:0,z:0},{x:0,z:0}]};
 const u=Number.isFinite(hop)?clamped(hop):null;
 const anticipation=u===null?0:Math.sin(Math.PI*clamped(u/.19))*(u<.19?1:0);
 const air=u===null?0:Math.sin(Math.PI*clamped((u-.17)/.62));
 const landing=u===null?0:Math.sin(Math.PI*clamped((u-.79)/.21));
 const feet=[0,1].map(i=>{
  const q=(phase+i*.5)%1,plant=q<.53,up=plant?0:Math.sin(Math.PI*(q-.53)/.47);
  const shift=Math.cos(q*2*Math.PI);
  return {lift:air*.022+up*.039*speed*(1-air),stride:shift*.034*speed*(1-air),
      angle:shift*.22*speed*(1-air)-air*.22};
 });
 const ears=[0,1].map(i=>{
  const q=t*(i?6.2:5.7)+i*1.3;
  const twitch=Math.pow(Math.max(0,Math.sin(t*.85+i*2.1)),24)*.16;
  return {x:Math.sin(q)*(.036+speed*.11)-air*(i?.27:.22)+landing*.16,
      z:.047*Math.sin(q*.67)+twitch};
 });
 return {rise:air*.13,scale:1-.09*anticipation-.065*landing+.055*air,feet,ears};
}
function catPose(t,speed,phase,idle,still=false){
 const u=clamped((idle%11.2-5.3)/1.55);
 const stretch=still||speed>.001?0:Math.pow(Math.sin(Math.PI*u),2);
 if(still)return {stretch:0,feet:[{lift:0,stride:0,angle:0},{lift:0,stride:0,angle:0}],tail:[0,0,0,0]};
 const feet=[0,1].map(i=>{
  const q=(phase+i*.5)%1,plant=q<.60;
  const s=plant?1-2*q/.60:-Math.cos(Math.PI*(q-.60)/.40);
  return {lift:plant?0:.027*speed*Math.sin(Math.PI*(q-.60)/.40),stride:.035*speed*s,angle:.19*speed*s};
 });
 const tail=[0,1,2,3].map(i=>(.13+.025*i+speed*.04)*Math.sin(t*(3+speed)-i*.61));
 return {stretch,feet,tail};
}
function pawBase(angle){
 const cos=Math.cos(angle),sin=Math.sin(angle);
 const minimum=Math.min(...[[-.037,.014,.054,.055],[-.074,.036,.025,.068],[-.075,.082,.018,.019]]
   .map(([y,z,ry,rz])=>y*cos-z*sin-Math.hypot(ry*cos,rz*sin)));
 return .008-minimum;
}
function build(T,id){
 if(!supported.includes(id))return null;
 const human=id==='jordan'||id==='chico', cat=id==='cat', jordan=id==='jordan';
 if(human&&host.EdenPetPixel&&host.document)return host.EdenPetPixel.build(T,host.document,id);
 const root=new T.Group();root.name='companion-'+id;
 const rig=new T.Group();root.add(rig);
 const resources=new Set(),mats=new Map();
 const keep=o=>(resources.add(o),o);
 const material=(c,r=.78)=>{const k=c+':'+r;if(!mats.has(k))mats.set(k,keep(new T.MeshStandardMaterial({color:c,roughness:r,flatShading:human})));return mats.get(k);};
 const box=keep(new T.BoxGeometry()), sphere=keep(new T.SphereGeometry(1,24,16));
 const p=(parent,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
 const mesh=(parent,geo,color,x,y,z,w=1,h=w,d=w,r)=>{const o=new T.Mesh(geo,material(color,r));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;};
 const b=(parent,c,x,y,z,w,h,d)=>mesh(parent,box,c,x,y,z,w,h,d);
 const e=(parent,c,x,y,z,w,h,d,r)=>mesh(parent,sphere,c,x,y,z,w,h,d,r);
 const lathe=(parent,c,points,x,y,z,depth=1)=>{
  const g=keep(new T.LatheGeometry(points.map(([r,y0])=>new T.Vector2(r,y0)),32));
  return mesh(parent,g,c,x,y,z,1,1,depth);
 };
 const line=(parent,c,pts,r)=>mesh(parent,keep(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),14,r,6,false)),c,0,0,0);
 const head=p(rig,0,human?.395:.355,0),arms=[],forearms=[],fingers=[],legs=[],ears=[],eyes=[];
 const tail=p(rig,0,.115,-.102),tailLinks=[];let mouth=null;
 function humanoid(){
  const skin=jordan?0xe2b294:0xca956f, light=jordan?0xf0c6a9:0xe3b18b, hair=jordan?0x795237:0x43302b,
  trim=jordan?0xa68652:0xced0cb, coat=jordan?0x1b1a1e:0x747579, cloth=jordan?0x29272b:0x939194, pants=jordan?0x282326:0x676469;
  b(rig,coat,0,.275,0,.16,.195,.096);b(rig,cloth,0,.30,.002,.177,.135,.105);
  b(rig,trim,0,.289,.057,.069,.146,.012);b(rig,jordan?0x201c20:0xeee4d4,0,.30,.064,.048,.146,.012);
  b(rig,jordan?0x8a6c40:0x2c2830,0,.282,.072,.018,.104,.006);
  for(const sign of [-1,1]){
   const lapel=b(rig,coat,sign*.041,.332,.067,.03,.085,.012);lapel.rotation.z=sign*-.36;
   for(let i=0;i<3;i++)b(rig,jordan?0xc5a66e:0x39333a,sign*.028,.24+i*.025,.074,.007,.008,.005);
   const arm=p(rig,sign*.098,.349,0);arms.push(arm);
   b(arm,coat,sign*.006,-.041,0,.044,.089,.068);b(arm,cloth,sign*.006,-.012,0,.046,.040,.070);
   const fore=p(rig,sign*.098,.268,0);forearms.push(fore);
   b(fore,coat,0,-.027,0,.040,.064,.061);b(fore,trim,0,-.060,0,.038,.012,.055);
   b(fore,skin,0,-.075,0,.033,.023,.047);
   const finger=b(fore,light,-sign*.009,-.093,.007,.008,.023,.009);finger.visible=false;fingers.push(finger);
   const leg=p(rig,sign*.043,.191,0);legs.push(leg);
   b(leg,pants,0,-.063,0,.064,.132,.067);b(leg,0x222225,0,-.153,.012,.075,.048,.106);
   b(leg,jordan?0x68533e:0x9b8879,0,-.169,.017,.076,.013,.108);
  }
  b(head,skin,0,.077,0,.155,.139,.124);b(head,light,0,.076,.058,.13,.115,.022);
  b(head,light,0,.022,.031,.115,.050,.073);b(head,skin,0,.055,.081,.027,.020,.015);
  for(const sign of [-1,1]){
   b(head,skin,sign*.081,.071,-.003,.017,.038,.046);
   const eye=p(head,sign*.035,.091,.073);eyes.push(eye);
   b(eye,0xf9ead6,0,0,.001,.027,.030,.009);b(eye,jordan?0x5a4233:0x362628,0,0,.007,.013,.023,.005);b(eye,0xfff3db,-.003,.006,.011,.004,.007,.002);
   b(head,hair,sign*.034,.119,.078,.027,.008,.009);
   b(head,jordan?0x805c40:0x51372d,sign*.074,.103,.02,.018,.057,.097);
  }
  mouth=b(head,0x74433e,0,.037,.080,.039,.008,.006);
  b(head,hair,0,.143,-.005,.16,.052,.134);
  b(head,hair,0,.124,-.055,.163,.081,.035);
  if(jordan){
   for(let i=0;i<5;i++){const q=b(head,i%2?0x947052:hair,-.061+i*.029,.156+Math.sin(i*.8)*.016,.039-i*.006,.043,.024,.093);q.rotation.z=-.24;}
   b(head,0x9a7351,.040,.130,.068,.058,.018,.026).rotation.z=-.38;
  }else{
   for(let i=0;i<9;i++){const a=i/9*Math.PI*2;b(head,i%3?hair:0x5c4135,Math.cos(a)*.065,.154+(i%3)*.013,Math.sin(a)*.050,.044,.036,.043).rotation.y=a;}
   b(head,0x302124,-.042,.13,.061,.064,.020,.026);b(head,hair,.035,.135,.066,.057,.028,.025);
  }
 }
 function animal(){
  const fur=cat?0x898184:0xf7eee9, deep=cat?0x746974:0xd8c9c9, pale=cat?0xae9fa2:0xfff5ee,
   pink=cat?0xb76473:0xe896a8, shirt=cat?0x215fb3:0xeba0d1, edge=cat?0x619be7:0xf3bddf,
   iris=cat?0x54cc43:0x3aacff, irisDark=cat?0x225929:0x174881;
  e(rig,fur,0,.153,0,.126,.139,.091);
  lathe(rig,shirt,[[.012,.074],[.105,.080],[.124,.114],[.130,.165],[.122,.217],[.106,.247],[.078,.26],[.036,.26]],0,0,0,.78);
  lathe(rig,edge,[[.066,.241],[.070,.246],[.065,.258],[.057,.26],[.051,.252]],0,0,.020,.88);
  e(head,fur,0,.011,0,.128,.117,.107);
  e(head,pale,0,-.045,.047,.105,.064,.075);
  for(const sign of [-1,1]){
   e(head,pale,sign*.062,-.036,.062,.066,.055,.055);
   const eye=p(head,sign*.052,.016,.089);eyes.push(eye);eye.rotation.y=sign*.17;eye.rotation.z=sign*-.1;
   e(eye,deep,0,.001,.006,.042,.054,.018);
   e(eye,0xfff8f1,0,0,.018,.036,.048,.016);
   e(eye,irisDark,-sign*.003,-.002,.026,.029,.043,.013,.44);
   e(eye,iris,-sign*.004,-.005,.032,.025,.038,.011,.34);
   e(eye,0x090e18,-sign*.004,.002,.039,.020,.032,.009,.23);
   e(eye,0xffffff,-.008,.020,.049,.007,.010,.002,.20);
   e(eye,0xa6edee,.009,-.018,.047,.004,.005,.002,.24);
   const ear=p(head,sign*(cat?.080:.073),.087,-.001);ear.name=(cat?'cat':'rabbit')+'-ear-'+(sign<0?'left':'right');ears.push(ear);ear.rotation.z=sign*(cat?-.28:-.17);
   if(cat){
    const g=keep(new T.ConeGeometry(1,1,28));const outside=mesh(ear,g,fur,0,.030,0,.048,.104,.042);outside.rotation.x=-.19;
    const inside=mesh(ear,g,pink,0,.032,.019,.034,.075,.020);inside.rotation.x=-.23;
    for(let n=0;n<3;n++){
     const yy=-.034+n*.009;
     line(head,deep,[[sign*.080,yy,.108],[sign*.126,yy+(n-1)*.006,.119],[sign*.166,yy+(n-1)*.013,.108]],.0011);
    }
   }else{
    e(ear,fur,0,.064,0,.036,.089,.025);e(ear,pink,0,.067,.016,.025,.072,.012);
    e(head,0xf4bdc4,sign*.084,-.037,.106,.029,.015,.008);
    line(head,deep,[[sign*.078,.042,.111],[sign*.094,.045,.103],[sign*.104,.057,.095]],.004);
   }
   const arm=p(rig,sign*.105,.221,0);arms.push(arm);arm.rotation.z=sign*.16;
   e(arm,fur,sign*.016,-.081,.012,.027,.067,.026);
   if(cat){e(arm,shirt,sign*.012,-.027,0,.033,.042,.033);e(arm,edge,sign*.016,-.060,.003,.027,.012,.027);}
   e(arm,pale,sign*.016,-.134,.016,.022,.026,.024);
   const foot=p(rig,sign*.064,.103,0);foot.name=(cat?'cat':'rabbit')+'-paw-'+(sign<0?'left':'right');legs.push(foot);
   e(foot,fur,0,-.037,.014,.047,.054,.055);e(foot,pale,0,-.074,.036,.046,.025,.068);
   for(let n=-1;n<=1;n++)e(foot,fur,n*.020,-.075,.082,.013,.018,.019);
  }
  e(head,pink,0,-.032,.118,cat?.027:.017,.013,.011,.52);
  for(const sign of [-1,1])line(head,deep,[[0,-.048,.117],[sign*.012,-.058,.118],[sign*.030,-.057,.113]],.0019);
  mouth=e(head,0x5a3340,0,-.057,.120,.016,.003,.002);
  if(cat){
   let pivot=tail;
   for(let i=0;i<4;i++){
    const length=[.060,.064,.057,.051][i],width=[.029,.026,.023,.020][i];
    pivot.name='cat-tail-link-'+i;tailLinks.push(pivot);
    e(pivot,i===3?deep:fur,0,.0,-length*.49,width,width,length*.66);
    if(i<3)pivot=p(pivot,0,0,-length);
   }
   e(rig,edge,0,.149,.100,.030,.022,.003);
   for(const [x,y] of [[-.038,.173],[0,.195],[.038,.173]])e(rig,edge,x,y,.099,.012,.015,.004);
  }else{
   e(tail,pale,0,.017,-.018,.048,.045,.050);
   const bow=p(head,.108,.117,.044);bow.rotation.z=-.33;
   for(const sign of [-1,1]){
    e(bow,edge,sign*.023,0,0,.024,.018,.011).rotation.z=sign*.24;
    e(bow,shirt,sign*.025,-.016,.002,.012,.024,.007).rotation.z=sign*.42;
    e(rig,0xa35baf,sign*.016,.180,.100,.011,.022,.004).rotation.z=-sign*.41;
    e(rig,0xa35baf,sign*.009,.151,.102,.008,.012,.004).rotation.z=sign*.19;
   }
   e(bow,shirt,0,0,.010,.013,.015,.008);
  }
 }
 if(human)humanoid();else animal();
 let t=0,animalPhase=0,catIdle=0;
 function tick(dt,{movement=0,travel,looking=0,lookPitch=0,voice=0,still=false,asleep=false,airborne=false,gesture='',gestureAge=0}={}){
  t+=Math.min(.1,Math.max(0,Number(dt)||0));const speed=Math.max(0,Math.min(1,movement));
  const swing=Math.sin(t*(human?10:14))*speed,low=still?0:1;
  const speech=(.15+.85*Math.abs(Math.sin(t*17)))*voice;
  root.userData.pose={movement:speed};
  rig.position.y=low*(human?.006*Math.abs(swing):cat?.009*Math.abs(swing):.034*Math.max(0,swing));
  rig.scale.y=1+low*Math.sin(t*3)*.014*(1-speed);
  const rabbit=!human&&!cat;
  if(!human)animalPhase=(animalPhase+(Number.isFinite(travel)?travel/(rabbit?.31:.37):dt*3*speed))%1;
  if(cat)catIdle=(movement>.025||gesture)?0:catIdle+dt;
  const cp=cat?catPose(t,speed,animalPhase,catIdle,still):null;
  const rp=rabbit?rabbitPose(t,speed,gesture==='rabbit-hop'?1-gestureAge/.72:null,still,animalPhase):null;
  if(rp){rig.position.y=rp.rise;rig.scale.y=rp.scale;}
  if(cp){
   rig.position.y=0;rig.scale.y=1-cp.stretch*.095;
   rig.scale.z=1+cp.stretch*.095;
   root.userData.pose.stretch=cp.stretch;
  }
  head.rotation.y=Math.max(-.5,Math.min(.5,looking))*(human?1:.70);
  head.rotation.x=-Math.max(-.34,Math.min(.34,lookPitch));
  head.rotation.z=(gesture==='profile'?.15:low*Math.sin(t*1.7)*.035);
  if(cp){head.rotation.x-=cp.stretch*.24;head.position.z=cp.stretch*.035;}

  if(mouth)mouth.scale.y=human?.008+.018*speech:.003+.010*speech;
  for(let i=0;i<2;i++){
   const sign=i?1:-1;
   arms[i].rotation.x=low*swing*sign*(human?.39:.30);legs[i].rotation.x=-low*swing*sign*(human?.57:.62);
   if(rp){
    const foot=rp.feet[i],ear=rp.ears[i];
    legs[i].rotation.x=foot.angle;
    legs[i].position.y=pawBase(foot.angle)+foot.lift;
    legs[i].position.z=foot.stride;
    arms[i].rotation.x=-foot.angle*.68;
    ears[i].rotation.x=ear.x;ears[i].rotation.z=-sign*.17+ear.z;
   }else if(cp){
    const foot=cp.feet[i];
    legs[i].rotation.x=foot.angle;
    legs[i].position.y=pawBase(foot.angle)+foot.lift;
    legs[i].position.z=foot.stride;
    arms[i].rotation.x=-foot.angle*.68-cp.stretch*(.54+i*.12);
    ears[i].rotation.x=low*Math.sin(t*4+i)*(.06+speed*.13)+cp.stretch*.11;
    ears[i].rotation.z=-sign*.28+low*.075*Math.sin(t*2.3+i);
   }else if(ears[i]){
    ears[i].rotation.x=low*Math.sin(t*4+i)*(.06+speed*.13);
    ears[i].rotation.z=-sign*.28+low*.075*Math.sin(t*2.3+i);
   }
  }
  if(human){
   const down=new T.Vector3(0,-1,0);
   for(let i=0;i<2;i++){
    const arm=arms[i],fore=forearms[i],finger=fingers[i];
    arm.rotation.z=0;
    const axis=down.clone().applyQuaternion(arm.quaternion);
    fore.position.copy(arm.position).addScaledVector(axis,.081);
    fore.quaternion.copy(arm.quaternion);finger.visible=false;
   }
   if(gesture==='fashion-3d'&&id==='chico'){
    const elapsed=clamped(1-gestureAge/2.2), blend=Math.min(smooth(elapsed/.19),smooth((1-elapsed)/.21));
    const sweep=smooth((elapsed-.23)/.51);
    head.rotation.y=-.23*blend;
    const arm=arms[1],fore=forearms[1],finger=fingers[1];
    // Follow the jaw from the cheek down to the chin using a two-link solution.
    const tip=new T.Vector3(.060-.044*sweep,.067-.035*sweep,.066+.018*sweep).applyQuaternion(head.quaternion).add(head.position);
    const goal=fore.position.clone().addScaledVector(down,.104).lerp(tip,blend);
    const target=goal.clone().sub(arm.position);
    const d=Math.max(.025,Math.min(.182,target.length())),axis=target.normalize();
    const upper=.081,lower=.104,along=(upper*upper-lower*lower+d*d)/(2*d);
    const pole=new T.Vector3(.9,-1,.36);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    const elbow=arm.position.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)));
    arm.quaternion.setFromUnitVectors(down,elbow.clone().sub(arm.position).normalize());
    fore.position.copy(elbow);fore.quaternion.setFromUnitVectors(down,goal.sub(elbow).normalize());
    finger.visible=blend>.35;
   }
  }
  if(airborne){for(const a of legs)a.rotation.x-=.33;for(const a of arms)a.rotation.x+=.23;if(!human)rig.position.y=0;}
  if(asleep){head.rotation.x=.24;head.rotation.y*=.19;}
  const eye=asleep?.075:still?1:1-.92*Math.max(0,1-Math.abs(t%4.5-4.24)/.095);
  for(const a of eyes)a.scale.y=eye;
  if(cp)tailLinks.forEach((link,i)=>{
   link.rotation.x=[.12,.33,.41,.42][i]+cp.stretch*(i===0?-.025:.05);
   link.rotation.y=cp.tail[i];
  });
 }
 return {root,head,tick,dispose(){root.parent?.remove(root);for(const resource of resources)resource.dispose();}};
}
host.EdenPetModels={build,rabbitPose,catPose,pawBase};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetModels;
})(typeof window==='undefined'?globalThis:window);
