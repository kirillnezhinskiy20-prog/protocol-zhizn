/* Metal archive stacks, multilevel containment terrain, telegraph surfaces and an original portal shader. */
(function(host){
'use strict';
function mount(T,R,doc,{low=false,reduced=false}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x171a2a);scene.fog=new T.FogExp2(0x26263d,.020);
 scene.add(new T.HemisphereLight(0xb7cfe9,0x514050,.68));const l=new T.DirectionalLight(0xb1c9ee,.71);l.position.set(13,17,10);scene.add(l);
 const ambient=new T.PointLight(0x8dbfe2,.93,21,1.3);ambient.position.set(0,4.23,2.4);scene.add(ambient);
 const geo=new T.BoxGeometry(1,1,1),planes=new T.PlaneGeometry(1,1),cy=new T.CylinderGeometry(.50,.50,1,low?10:21),assets=[geo,planes,cy];
 const std=(c,r=.55,m=.35)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),led=color=>new T.MeshBasicMaterial({color});
 const m={wall:std(0x50576a,.64,.19),floor:std(0x475568,.47,.29),black:std(0x1d2636),steel:std(0x707b91,.39,.61),slab:std(0x57617a,.63,.24),
  armor:std(0x959aac,.49,.38),deep:std(0x342e4d,.51,.26),wine:std(0x65516a,.57,.17),cyan:led(0x90d6f1),white:led(0xc9dcec),
  amber:led(0xfbc18d),violet:led(0xc3a3f2),rose:led(0xe292a0),glass:new T.MeshPhysicalMaterial({color:0x9ac4d7,opacity:.37,transparent:true,roughness:.22,metalness:.25,depthWrite:false,clearcoat:.73})};
 const coating=host.Lumen?.surface(T,'alloy',low);
 for(const layer of [m.wall,m.floor,m.slab,m.armor,m.steel])coating?.apply(layer,.035);
 assets.push(...Object.values(m));
 const groups=new Map(),screen=[],network=[],allVisible=[];
 let srand=4601791;
 const rand=()=>{srand=(Math.imul(srand,1664525)+1013904223)|0;return(srand>>>0)/4294967296};
 function box(k,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(Math.min(w,h,d)<.002||!m[k])return;
  const code=k+'|'+Math.round(x/15)+'|'+Math.round(z/16);
  if(!groups.has(code))groups.set(code,{k,items:[]});groups.get(code).items.push([x,y,z,w,h,d,rx,ry,rz]);
 }
 function mesh(k,g,x,y,z,w,h,d,rx=0,ry=0,rz=0,p=scene){
  const a=new T.Mesh(g,m[k]);a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(rx,ry,rz);p.add(a);return a;
 }
 function sign(x,y,z,w,h,a,title,copy,tint='#a1d9e8',animate=false){
  const c=doc.createElement('canvas');c.width=640;c.height=192;const p=c.getContext('2d');if(!p)return;
  function paint(i){
   const b=p.createLinearGradient(0,0,640,192);b.addColorStop(0,'#2d4861');b.addColorStop(1,'#152137');
   p.fillStyle=b;p.fillRect(0,0,640,192);p.strokeStyle=tint;p.lineWidth=4;p.strokeRect(4,4,632,184);
   p.fillStyle=tint;p.font='bold 47px system-ui';p.fillText(title,46,82,553);
   p.fillStyle='#cee2ef';p.font='24px system-ui';p.fillText(copy,46,131,557);
   p.fillStyle=tint;for(let j=0;j<20;j++){p.globalAlpha=.16+(j+i)%7*.095;p.fillRect(45+j*27,155,15,4);}p.globalAlpha=1;
  }
  paint(0);const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;const mt=new T.MeshBasicMaterial({map}),q=new T.Mesh(planes,mt);
  q.position.set(x,y,z);q.scale.set(w,h,1);q.rotation.y=a;scene.add(q);assets.push(map,mt);
  box('black',x-.062*Math.sin(a),y,z-.062*Math.cos(a),w+.14,h+.10,.12,0,a);
  if(animate)screen.push({paint,map,i:-1});
 }
 const tc=doc.createElement('canvas');tc.width=tc.height=128;
 const gc=tc.getContext('2d');
 if(gc){
  const p=gc.createImageData(128,128);
  for(let i=0;i<128*128;i++){
   const k=i*4,u=i%128,v=i>>7,n=116+57*rand()+31*Math.sin(u*Math.PI/16)*Math.cos(v*Math.PI/32)+18*Math.cos(v*Math.PI/32);
   p.data[k]=p.data[k+1]=p.data[k+2]=n;p.data[k+3]=255;
  }
  gc.putImageData(p,0,0);const tex=new T.CanvasTexture(tc);tex.wrapS=tex.wrapT=T.RepeatWrapping;assets.push(tex);
  for(const a of ['floor','wall','slab','steel'])m[a].onBeforeCompile=s=>{
   s.uniforms.grainArchive={value:tex};
   s.vertexShader='varying vec3 archivePos;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vec4 archiveVertex = vec4(transformed,1.);
   #ifdef USE_INSTANCING
   archiveVertex = instanceMatrix*archiveVertex;
   #endif
   archivePos=(modelMatrix*archiveVertex).xyz;
   #include <project_vertex>
   `);
   s.fragmentShader='varying vec3 archivePos;uniform sampler2D grainArchive;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 normArchive=abs(normalize(cross(dFdx(archivePos),dFdy(archivePos))));
   vec2 worldUV=normArchive.y>.7 ? archivePos.xz : (normArchive.x>.7 ? archivePos.zy : archivePos.xy);
   diffuseColor.rgb*=mix(.67,1.16,texture2D(grainArchive,worldUV*.79).r)*mix(.74,1.13,texture2D(grainArchive,worldUV*.148).r);
   `);
  };
 }
 for(const r of R.rooms){
  const w=r.x1-r.x0,d=r.z1-r.z0,x=(r.x0+r.x1)*.5,z=(r.z0+r.z1)*.5;
  box('floor',x,-.15,z,w,.299,d);box('wall',x,r.h+.096,z,w+.14,.191,d+.12);
  for(let u=r.x0+.41;u<r.x1;u+=2.68)box('black',u,.007,z,.027,.014,d-.03);
  for(let u=r.z0+.39;u<r.z1;u+=2.33){
   box('black',x,.006,u,w-.03,.014,.025);
   if(r.id==='arena'&&u>r.z0+.9&&u<r.z1-.8){
    for(const s of [-1,1])box('amber',x+s*(w*.5-.69),.022,u,.084,.013,.87);
   }
  }
  for(let u=r.z0+.52;u<r.z1;u+=4.13){
   box('black',x,r.h-.26,u,w,.37,.31);box('steel',x,r.h-.47,u,w-.31,.14,.48);
   for(const s of [-1,1]){box('slab',x+s*w*.268,r.h-.74,u,3.98,.20,.63);box(r.id==='arena'?'violet':'white',x+s*w*.268,r.h-.854,u,3.78,.036,.52);}
  }
  for(const a of [-1,1]){
   const u=x+a*(w*.5-.34);
   mesh('steel',cy,u,r.h-.93,z,.31,d-.22,.31,Math.PI*.5);
  }
 }
 for(const a of R.partitions){
  const side=a.axis==='x',span=side?a.d:a.w,at=side?a.z:a.x;
  box('wall',a.x,a.h*.5,a.z,a.w,a.h,a.d);
  for(const s of [-1,1]){
   const f=(k,u,v,n,w,h,d)=>side?box(k,a.x+n*s,v,u,d,h,w):box(k,u,v,a.z+n*s,w,h,d);
   f('black',at,.165,.191,span,.30,.080);f('slab',at,1.42,.19,span,.15,.076);
   f('black',at,a.h-.23,.199,span,.31,.095);
   for(let j=0,u=at-span*.5+.35;u<at+span*.5-.29;u+=1.46,j++){
    f('steel',u,a.h*.47,.21,.076,a.h-.38,.11);
    if(j%2===0)f('slab',u+.59,2.448,.194,.81,1.44,.05);
    if(j%3===0)f('amber',u+.40,1.249,.249,.121,.046,.023);
   }
  }
 }
 for(const d of R.doors){
  const x=(d.lo+d.hi)*.5,w=d.hi-d.lo;
  box('steel',x,3.30,d.at,w+.30,.34,.78);box('cyan',x,3.104,d.at,w*.85,.046,.82);
  for(const s of [-1,1])box('steel',x+s*(w*.5-.038),1.53,d.at,.183,3.08,.72);
 }
 sign(2.03,3.04,2.44,4.53,1.07,0,'ЗАПИСЬ 03:17','СЕКРЕТНЫЙ АРХИВ / ВОССТАНОВЛЕНИЕ','#b3dcf0',true);
 sign(-5.41,3.49,-2.16,3.61,.80,0,'ФАЙЛ A–17','ЗАКРЫТЫЙ СЛУЖЕБНЫЙ АРХИВ','#e7c4a0');
 sign(0,4.26,-14.25,5.51,1.08,0,'ЦЕНТРАЛЬНАЯ УСТАНОВКА','СЕКТОР СДЕРЖИВАНИЯ','#edbf97',true);
 sign(0,4.24,-45.88,5.41,1.11,0,'ПРОСТРАНСТВЕННЫЙ КОНТУР','ЭКСПЕРИМЕНТАЛЬНЫЙ МОДУЛЬ','#acd8f0');
 for(const s of R.platforms){
  const x=(s.x0+s.x1)*.5,w=s.x1-s.x0;
  for(const [a,b,y0,y1] of [[s.z1,s.c0,0,s.h],[s.c0,s.c1,s.h,s.h],[s.c1,s.z0,s.h,0]]){
   const len=Math.hypot(a-b,y1-y0),phi=Math.atan2(y1-y0,a-b),z=(a+b)*.5,h=(y0+y1)*.5;
   box('floor',x,h-.092,z,w,.18,len,phi);
   for(let k=a-.19;k>b;k-=.42)box('black',x,R.terrain(x,k)+.011,k,w-.11,.023,.047,phi);
   for(const edge of [s.x0+.08,s.x1-.08]){
    box('steel',edge,h+.72,z,.116,.107,len,phi);box('cyan',edge,h+.785,z,.049,.026,len,phi);
    for(let k=a-.3;k>b;k-=1.23)box('slab',edge,R.terrain(x,k)+.366,k,.106,.70,.092);
   }
  }
  box('black',x,s.h*.47,(s.c0+s.c1)*.5,w-.02,s.h*.94,s.c0-s.c1);
 }
 for(const q of R.props){
  const {kind,x,z,w,d,h}=q;
  if(kind==='reactor'){
   mesh('black',cy,x,h*.53,z,w*.80,h*.94,d*.80);
   for(const y of [.23,h*.39,h*.76,h-0.1])mesh('steel',cy,x,y,z,w*.98,.20,d*.98);
   for(const a of [-1,1])box('violet',x+a*w*.37,h*.56,z+d*.365,.084,h*.75,.132);
   network.push(mesh('violet',cy,x,h+.19,z,w*.78,.077,d*.76));
   continue;
  }
  if(kind==='core'){
   mesh('black',cy,x,.22,z,w,.42,d);
   mesh('steel',cy,x,.62,z,w*.92,.29,d*.91);
   mesh('deep',cy,x,1.23,z,w*.84,1.0,d*.84);
   mesh('wine',cy,x,1.79,z,w*.76,.20,d*.70);
   for(let j=0;j<9;j++){
    const a=j*2*Math.PI/9,u=x+Math.sin(a)*w*.351,v=z+Math.cos(a)*d*.359;
    box('steel',u,1.19,v,.40,1.44,.51,0,a,-.11);
    box('violet',u,1.79,v,.195,.065,.201,0,a);
   }
   continue;
  }
  box('black',x,.16,z,w*.94,.30,d*.94);box(kind==='towers'?'black':'wall',x,h*.49,z,w*.89,h*.80,d*.93);
  box('armor',x,h-.101,z,w,.18,d);
  for(const s of [-1,1]){
   box('steel',x+s*w*.43,h*.5,z,.127,h*.81,d);
   box('cyan',x+s*w*.31,h*.68,z+d*.479,.164,.058,.027);
  }
  for(let i=0;i<6;i++)box('steel',x+(i-2.5)*w*.122,h*.57,z+d*.48,w*.093,.079,.049);
  if(kind==='archive')box('glass',x,h*.57,z+d*.505,w*.90,h*.60,.036);
 }
 for(const [i,id] of ['left','right','inner'].entries()){
  const [x,z]=R.targets[id],y=R.terrain(x,z);
  mesh('black',cy,x,y+.09,z,.88,.17,.89);box('steel',x,y+.56,z,.240,.89,.24);box('cyan',x,y+1.04,z,.59,.12,.43);
  sign(x,y+1.46,z+.257,1.55,.59,0,'КОНТУР '+['А','Б','В'][i],'СТАБИЛИЗАТОР','#a7dfe9',true);
 }
 // The installation feeds into floor-anchored growths rather than floating props.
 const bits=[];
 const tendrilMat=std(0x482334,.49,.09),veinMat=std(0x8d3f61,.51,.04);
 assets.push(tendrilMat,veinMat);
 function conduit(at,r,mat) {
  const curve=new T.CatmullRomCurve3(at.map(v=>new T.Vector3(...v)));
  const g=new T.TubeGeometry(curve,low?17:28,r,low?6:9,false);
  const a=g.attributes.position,n=low?17:28,k=low?6:9;
  for(let i=0;i<=n;i++){
   const t=i/n,c=curve.getPointAt(t),size=(.40+.60*Math.pow(Math.sin(Math.PI*t),.55))*(.75+.25*Math.cos(i*.88));
   for(let j=0;j<=k;j++){const v=i*(k+1)+j;a.setXYZ(v,c.x+(a.getX(v)-c.x)*size,c.y+(a.getY(v)-c.y)*size,c.z+(a.getZ(v)-c.z)*size);}
  }
  g.computeVertexNormals();assets.push(g);
  return new T.Mesh(g,mat);
 }
 for(let i=0;i<10;i++){
  const theta=i*2.399,x=Math.sin(theta)*(4.7+rand()*2.2),z=R.boss.z+Math.cos(theta)*(4.5+rand()*2.1);
  const p=new T.Group();p.position.set(x,.04,z);p.rotation.y=theta;scene.add(p);
  for(const [j,side] of [-1,0,1].entries()){
   const len=.82+rand()*.84;
   p.add(conduit([[side*.18,.05,1.05],[side*.48,.18,len*.50],[side*.23,.47+rand()*.23,.14],[side*.08,.32,-.37],[side*.30,.065,-len]],.18+rand()*.13,j===1?veinMat:tendrilMat));
  }
  bits.push({a:p,x,z,t:theta});
 }
 for(const side of [-1,1]){
  const x=side*20.8;
  for(let i=0;i<6;i++){
   const z=-18.7-i*4.85;
   box('black',x,8.78,z,1.14,5.51,.64);
   box('steel',x+side*.33,8.78,z,.115,5.36,.44);
   box('violet',x-side*.37,7.44,z,.055,2.4,.51);
   box('amber',x-side*.38,6.04,z,.064,.23,.49);
   const p=new T.PointLight(i%3===0?0xc98594:0x626fff,.55,10,1.7);
   if(i%3===0){p.position.set(x-side*3,5.1,z+.2);scene.add(p);}
  }
  for(const y of [2.78,4.52,5.02]){
   box('black',side*25.03,y,-30.58,.33,.15,28.20);
   box('steel',side*24.83,y+.05,-30.58,.15,.13,27.80);
  }
  for(let i=0;i<5;i++){
   const z=-20.8-i*5.22,x=side*(11.46-.11*(i%2));
   box('armor',x,.014,z,.59,.013,1.39);
   box(i%2===0?'cyan':'violet',x,.024,z,.35,.013,.11);
  }
 }
 const rimCable=new T.Group();scene.add(rimCable);
 for(let i=0;i<6;i++){
  const a=i/6*Math.PI*2;
  rimCable.add(conduit([[Math.sin(a)*2.5,2,R.boss.z+Math.cos(a)*2.5],[Math.sin(a)*3.25,1.2,R.boss.z+Math.cos(a)*3.25],[Math.sin(a)*4.22,.13,R.boss.z+Math.cos(a)*4.22],[Math.sin(a)*5.16,.06,R.boss.z+Math.cos(a)*5.16]],.15,i%2?tendrilMat:veinMat));
 }
 const doorGroups=R.gates.map(q=>{
  const ge=new T.Group();scene.add(ge);ge.position.set(q.x,0,q.z);
  const doors=[];
  for(const s of [-1,1]){
   const d=new T.Group();d.position.x=s*q.w*.25;ge.add(d);
   mesh('black',geo,0,1.61,0,q.w*.497,3.18,.39,0,0,0,d);
   mesh('slab',geo,0,1.67,.224,q.w*.422,2.73,.093,0,0,0,d);
   mesh('amber',geo,0,1.42,.305,q.w*.383,.059,.044,0,0,0,d);
   for(let j=0;j<6;j++)mesh('steel',geo,(j-2.5)*q.w*.057,2.49,.304,.085,.19,.075,0,0,.19,d);
   doors.push({d,s});
  }
  return {q,doors};
 });
 const arch=new T.Group();arch.position.set(0,3.06,-61.34);scene.add(arch);
 const ringGeo=new T.TorusGeometry(2.25,.211,11,low?56:92),smallRing=new T.TorusGeometry(2.11,.049,8,low?62:112);
 assets.push(ringGeo,smallRing);
 const frame=new T.Mesh(ringGeo,m.steel);frame.scale.set(1,1.21,.99);arch.add(frame);
 const rimLight=new T.Mesh(smallRing,m.violet);rimLight.scale.set(1,1.21,1);arch.add(rimLight);
 for(let i=0;i<14;i++){
  const a=i/14*Math.PI*2;
  mesh('deep',geo,Math.sin(a)*2.29,Math.cos(a)*2.76,.05,.563,.31,.46,0,0,-a,arch);
  mesh('cyan',geo,Math.sin(a)*2.31,Math.cos(a)*2.72,.291,.42,.055,.049,0,0,-a,arch);
 }
 const portalMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{time:{value:0},gain:{value:0}},
  vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec2 vUV;uniform float time;uniform float gain;
   void main(){
    vec2 p=(vUV-.5)*2.;float r=length(p);
    if(r>1.) discard;
    float a=atan(p.y,p.x),ring=sin(r*37.+sin(4.*a-time*.51)*1.57-time*1.72);
    float bands=sin(7.*a-r*34.+time*.91)+.28*sin(23.*a+r*22.-time*1.21);
    float haze=.33+.35*sin(a*3.+r*21.+time)*sin(a*5.-r*13.-time*.6)+.18*ring;
    float glow=pow(max(0.,1.-abs(.89-r)*7.0),2.)+.54*max(0.,haze+bands*.34);
    vec3 col=mix(vec3(.11,.15,.30),vec3(.30,.54,.88),smoothstep(.0,.68,haze));
    col=mix(col,vec3(.63,.39,.85),clamp(.19+.26*bands,0.,.78));col+=glow*vec3(.26,.26,.45);
    gl_FragColor=vec4(col,gain*min(.92,(1.0-smoothstep(.937,1.,r))*(.56+glow*.42)));
   }`});
 const field=new T.Mesh(planes,portalMat);field.scale.set(4.28,5.17,1);field.position.z=.044;arch.add(field);assets.push(portalMat);
 sign(0,6.45,-61.06,5.37,.93,0,'ПОРТАЛ','ИЗОЛИРОВАННЫЙ ПРОСТРАНСТВЕННЫЙ КАНАЛ','#bba8ff',true);
 const ringEffect=keepRing();
 function keepRing(){
  const ring=new T.TorusGeometry(1,.039,8,low?48:90),mat=new T.MeshBasicMaterial({color:0xfca58c,transparent:true,opacity:.44,depthWrite:false,side:T.DoubleSide});
  const m=new T.Mesh(ring,mat);m.rotation.x=-Math.PI*.5;m.frustumCulled=false;scene.add(m);assets.push(ring,mat);return m;
 }
 const oval=keepRing(),fan=new T.Mesh(new T.CircleGeometry(1,32,-.56,1.12),new T.MeshBasicMaterial({color:0xfea383,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide}));
 scene.add(fan);assets.push(fan.geometry,fan.material);
 const mountD=new T.Object3D();
 for(const {k,items} of groups.values()){
  const o=new T.InstancedMesh(geo,m[k],items.length),bb=new T.Box3();o.frustumCulled=false;
  for(let i=0;i<items.length;i++){
   const [x,y,z,w,h,d,rx,ry,rz]=items[i];mountD.position.set(x,y,z);mountD.scale.set(w,h,d);mountD.rotation.set(rx,ry,rz);mountD.updateMatrix();o.setMatrixAt(i,mountD.matrix);
   const p=Math.max(w,d)*.64;bb.expandByPoint(new T.Vector3(x-p,y-h*.64,z-p));bb.expandByPoint(new T.Vector3(x+p,y+h*.64,z+p));
  }
  scene.add(o);allVisible.push({o,bb});
 }
 const f=new T.Frustum(),pv=new T.Matrix4(),mix={gate:0,portal:0,field:0};
 function tick(cam,dt,time,q){
  cam.updateMatrixWorld();pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);f.setFromProjectionMatrix(pv);
  for(const {o,bb} of allVisible)o.visible=f.intersectsBox(bb);
  if(!reduced){const i=Math.floor(time*.7);for(const q of screen)if(q.i!==i){q.i=i;q.paint(i);q.map.needsUpdate=true;}}
  const gate=q.phase!=='archive',ex=['portal','crossing','crossed'].includes(q.phase);
  mix.gate=reduced?+gate:mix.gate+(+gate-mix.gate)*Math.min(1,dt*4.3);
  mix.portal=reduced?+ex:mix.portal+(+ex-mix.portal)*Math.min(1,dt*4.3);
  mix.field=reduced?+q.portal:mix.field+(+q.portal-mix.field)*Math.min(1,dt*1.5);
  for(const {q,doors} of doorGroups)for(const d of doors)d.d.position.x=d.s*q.w*(.25+(q.id==='arena'?mix.gate:mix.portal)*.51);
  const opening=q.portal===true;
  portalMat.uniforms.gain.value=mix.field;portalMat.uniforms.time.value=reduced?0:time;
  field.visible=mix.field>.005;
  litFront(opening,q);
  for(const p of bits){const grow=q.phase==='fight'?(q.wave+1)*.11:0;p.a.scale.y=1+grow+(reduced?0:Math.sin(time*1.7+p.t)*.17);}
  const a=q.attack;
  ringEffect.visible=!!a&&a.type==='strike';oval.visible=!!a&&a.type==='rings';fan.visible=!!a&&a.type==='sweep';
  if(a){
   const n=Math.max(0,Math.min(1,a.t/a.wind));
   if(a.type==='strike'){ringEffect.position.set(a.mark.x,a.mark.y+.045,a.mark.z);ringEffect.scale.setScalar(2.58);ringEffect.material.opacity=.32+.53*n;}
   else if(a.type==='rings'){oval.position.set(R.boss.x,.065,R.boss.z);oval.scale.setScalar(6.6+n*5.8);oval.material.opacity=.32+.43*n;}
   else{
    fan.position.set(0,.039,R.boss.z);fan.rotation.set(-Math.PI/2,0,a.aim-Math.PI*.5);fan.scale.set(a.range,a.range,1);fan.material.opacity=.15+.19*n;
   }
  }
 }
 function litFront(open,q){
  const p=R.area(0,ambient.position.z);
  ambient.position.set(0,q.phase==='archive'?3.85:q.phase==='fight'?5.72:4.39,q.phase==='archive'?.41:q.phase==='fight'?-30.66:open?-59.7:-21.14);
  ambient.color.setHex(open?0xa78eea:q.phase==='fight'?(q.wave===1?0xe1ad85:0xc38fcf):0x9cc9e2);
  ambient.intensity=q.phase==='fight'?.76+q.wave*.24:open?1.32:.93;
  network.forEach(o=>o.visible=q.phase!=='archive');
 }
 return {scene,tick,dispose(){assets.forEach(x=>x.dispose());}};
}
host.EdenGenesisArchiveArt={mount};
})(window);
