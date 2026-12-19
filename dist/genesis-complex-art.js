/* Layered access galleries, emergency grids, original capsule fixtures and heavy gates. */
(function(host){
'use strict';
function mount(T,R,doc,{low=false,reduced=false}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x12162a);scene.fog=new T.FogExp2(0x19192e,.030);
 scene.add(new T.HemisphereLight(0xa5bed7,0x383149,.61));
 const key=new T.DirectionalLight(0xb7cfe9,.61);key.position.set(6,11,9);scene.add(key);
 const localLight=new T.PointLight(0x94b9d1,.65,19,1.35);scene.add(localLight);
 const lights=[],resources=[],groups=new Map(),decor=[],signs=[],staticGeo=[],batched=[];
 const keep=x=>(resources.push(x),x),std=(c,r=.68,m=.18)=>keep(new T.MeshStandardMaterial({color:c,roughness:r,metalness:m})),
  lit=(c)=>keep(new T.MeshBasicMaterial({color:c}));
 const mat={concrete:std(0x596271,.77,.08),slab:std(0x4c5568,.64,.26),wall:std(0x515569,.58,.32),ice:std(0x8795a0,.48,.41),
  steel:std(0x6a7281,.36,.56),black:std(0x232934,.72,.24),dark:std(0x30374a,.44,.28),desat:std(0x50687a,.58,.23),
  amber:lit(0xe4a37e),cyan:lit(0x85e2ef),white:lit(0xc6deec),violet:lit(0xab92cb),rose:lit(0xdf889a),
  glass:keep(new T.MeshPhysicalMaterial({color:0x9eb8d4,transparent:true,opacity:.36,depthWrite:false,roughness:.26,metalness:.25,clearcoat:.71})),
  dirty:std(0x584754,.69,.15),rust:std(0x68505b,.56,.27)};
 const coating=host.Lumen?.surface(T,'alloy',low);
 for(const layer of [mat.steel,mat.rust,mat.slab,mat.wall,mat.concrete])coating?.apply(layer,.03);
 const geo=keep(new T.BoxGeometry(1,1,1)),pane=keep(new T.PlaneGeometry(1,1)),cy=keep(new T.CylinderGeometry(.50,.50,1,low?12:21)),
 faceted=keep(new T.CylinderGeometry(.48,.75,1,6)),sphere=keep(new T.SphereGeometry(1,low?12:19,low?7:13));
 const shapes={geo,cy,faceted,sphere};let seed=572142;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
 function box(k,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(Math.min(w,h,d)<.002||!mat[k])return;
  const id=k+'|'+(R.area(x,z)?.id??Math.round(z/6));
  if(!groups.has(id))groups.set(id,{k,items:[]});groups.get(id).items.push([x,y,z,w,h,d,rx,ry,rz]);
 }
 function mesh(k,g,x,y,z,w,h,d,rx=0,ry=0,rz=0,base=scene){
  const n=new T.Mesh(g,mat[k]);n.position.set(x,y,z);n.scale.set(w,h,d);n.rotation.set(rx,ry,rz);base.add(n);return n;
 }
 function sign(x,y,z,w,h,ang,title,text,tint='#94d9e3',animated=false){
  const c=doc.createElement('canvas');c.width=640;c.height=192;const a=c.getContext('2d');if(!a)return;
  const paint=(i)=>{
   const bg=a.createLinearGradient(0,0,640,192);bg.addColorStop(0,'#2d3347');bg.addColorStop(1,'#141a27');a.fillStyle=bg;a.fillRect(0,0,640,192);
   a.strokeStyle=tint;a.lineWidth=4;a.strokeRect(4,4,632,184);a.fillStyle=tint;a.font='bold 47px system-ui';a.fillText(title,43,82,571);
   a.fillStyle='#cee1ed';a.font='24px system-ui';a.fillText(text,43,133,557);
   a.fillStyle=tint;for(let j=0;j<20;j++){a.globalAlpha=.16+(j+i)%7*.093;a.fillRect(46+j*27,155,15,4);}a.globalAlpha=1;
  };paint(0);
  const a1=keep(new T.CanvasTexture(c));a1.encoding=T.sRGBEncoding;const mt=keep(new T.MeshBasicMaterial({map:a1})),t=new T.Mesh(pane,mt);
  t.position.set(x,y,z);t.scale.set(w,h,1);t.rotation.y=ang;scene.add(t);
  box('dark',x-.065*Math.sin(ang),y,z-.065*Math.cos(ang),w+.14,h+.09,.112,0,ang);
  if(animated)signs.push({paint,texture:a1,t:-1});
 }
 const sourceCanvas=doc.createElement('canvas');sourceCanvas.width=sourceCanvas.height=128;
 const src=sourceCanvas.getContext('2d');
 if(src){
  const noise=src.createImageData(128,128);
  for(let i=0;i<128*128;i++){
   const j=i*4,u=i%128,v=i>>7,a=100+52*random()+31*Math.sin(u*Math.PI/16)*Math.cos(v*Math.PI/32)+27*Math.cos((u-v)*Math.PI/64);
   noise.data[j]=noise.data[j+1]=noise.data[j+2]=a;noise.data[j+3]=255;
  }
  src.putImageData(noise,0,0);
  const texture=keep(new T.CanvasTexture(sourceCanvas));texture.wrapS=texture.wrapT=T.RepeatWrapping;
  for(const name of ['concrete','slab','wall','dark','steel','rust','dirty'])mat[name].onBeforeCompile=s=>{
   s.uniforms.grain={value:texture};s.vertexShader='varying vec3 worldMark;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vec4 genesisWorldVertex=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   genesisWorldVertex=instanceMatrix*genesisWorldVertex;
   #endif
   worldMark=(modelMatrix*genesisWorldVertex).xyz;
   #include <project_vertex>
   `);
   s.fragmentShader='varying vec3 worldMark;uniform sampler2D grain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 norm=abs(normalize(cross(dFdx(worldMark),dFdy(worldMark))));
   vec2 uv= norm.y>.68 ? worldMark.xz : (norm.x>.68 ? worldMark.zy : worldMark.xy);
   float gr=texture2D(grain,uv*.86).r;
   float br=texture2D(grain,uv*.155).r;
   diffuseColor.rgb*=mix(.60,1.18,gr)*mix(.66,1.16,br);
   `);
  };
 }
 for(const r of R.rooms){
  const w=r.x1-r.x0,d=r.z1-r.z0,x=(r.x0+r.x1)*.5,z=(r.z0+r.z1)*.5;
  box('concrete',x,-.15,z,w,.299,d);box('wall',x,r.h+.076,z,w+.14,.152,d+.11);
  for(let u=r.x0+.36;u<r.x1;u+=2.38)box('black',u,.008,z,.023,.014,d-.043);
  for(let k=r.z0+.4;k<r.z1;k+=2.22)box('black',x,.006,k,w-.048,.012,.029);
  for(let k=r.z0+.64;k<r.z1;k+=3.54){
   box('dark',x,r.h-.22,k,w,.35,.27);box('steel',x,r.h-.414,k,w-.37,.10,.41);
   for(const a of [-1,1]){
    const u=x+a*w*.257;
    box('steel',u,r.h-.60,k,1.89,.16,.51);
    box((r.id==='link'||r.id==='control'||r.id==='crossover')&&a===1?'amber':'white',u,r.h-.688,k,1.69,.035,.40);
    if(k>r.z0+2.3&&lights.length<25)lights.push([u,r.h-.78,k]);
   }
  }
  for(const a of [-1,1]){
   const u=x+a*(w*.5-.34);
   mesh('steel',cy,u,r.h-.74,z,.18,d-.2,.18,Math.PI*.5);
   mesh(a===1?'rust':'dark',cy,u+a*.21,r.h-.54,z,.14,d-.28,.14,Math.PI*.5);
   box('steel',u,.023,z,.053,.045,d-.31);
  }
  if(r.id==='pad'||r.id==='lobby'||r.id==='control'){
   for(let j=0;j<7;j++){
    const u=x-3.54+j*1.12;box('amber',u,.012,r.z1-1.10,.27,.014,.85,0,-.55);
   }
  }
 }
 for(const a of R.walls){
  const cross=a.axis==='x',span=cross?a.d:a.w,at=cross?a.z:a.x;
  box('wall',a.x,a.h*.5,a.z,a.w,a.h,a.d);
  for(const s of [-1,1]){
   const f=(k,u,v,n,w,h,d,ang=0)=>cross?box(k,a.x+n*s,v,u,d,h,w,0,0,ang):box(k,u,v,a.z+n*s,w,h,d,0,0,ang);
   f('concrete',at,.68,.168,span,1.22,.050);f('dark',at,.17,.192,span,.245,.076);f('black',at,a.h-.27,.209,span,.346,.12);
   for(let u=at-span*.5+.37,i=0;u<at+span*.5-.29;u+=1.17,i++){
    f('steel',u,a.h*.5,.204,.082,a.h-.34,.091);
    if(i%3===0)f('desat',u+.43,1.94,.198,.60,1.22,.082);
    if(i%4===0)f('amber',u+.36,1.33,.266,.090,.037,.026);
    if(i%2===0)f('dark',u+.43,2.77,.195,.51,.077,.068);
   }
  }
 }
 for(const a of R.doors){
  const u=(a.lo+a.hi)*.5,len=a.hi-a.lo,x=a.axis==='x';
  const f=(k,v,y,n,w,h,d)=>x?box(k,a.at+n,y,v,d,h,w):box(k,v,y,a.at+n,w,h,d);
  f('dark',u,3.54,0,len+.28,.57,.79);f('white',u,3.231,0,len*.76,.043,.82);
  for(const s of [-1,1]){
   f('steel',u+s*(len*.5-.055),1.67,0,.219,3.34,.73);
   f(a.id==='gate'?'amber':'cyan',u+s*(len*.5-.115),1.49,.405,.071,1.91,.039);
  }
 }
 sign(0,4.82,-2.02,6.42,1.36,0,'ГЕНЕЗИС','СЕКТОР ПОДЗЕМНЫХ ИССЛЕДОВАНИЙ','#94d8e6');
 sign(0,4.38,-14.05,5.64,1.18,0,'ГРУЗОВОЙ ШЛЮЗ','РАЗРЕШЕНИЕ АВАРИЙНОГО КОНТУРА','#edbd94',true);
 sign(0,4.27,-25.99,5.96,1.04,0,'КОНТУР А','МЕДИЦИНСКИЕ КАПСУЛЫ / НАБЛЮДЕНИЯ','#b6c5ed');
 sign(-12.09,3.79,-32.04,3.91,.84,Math.PI/2,'СМОТРОВАЯ','УЧЁТ КАПСУЛ');
 sign(12.12,3.8,-32.69,3.93,.84,-Math.PI/2,'ГАЛЕРЕЯ','РЕЗЕРВНОЕ ПИТАНИЕ');
 sign(-6.01,3.62,-47.18,3.56,.84,Math.PI/2,'КРЫЛО Б','БИОЛОГИЧЕСКИЙ УЗЕЛ');
 sign(6.01,3.63,-47.13,3.60,.84,-Math.PI/2,'КРЫЛО С','КРИСТАЛЛОГРАФИЯ');
 sign(0,3.86,-50.5,4.64,.96,0,'КРЫЛО М','МЕМБРАННЫЙ КОНТУР');
 function fixture(a){
  const {kind,x,z,w,d,h}=a;
  box('black',x,.10,z,w*.94,.20,d*.92);
  if(kind==='vehicle'){
   mesh('slab',faceted,x,1.62,z,w*.83,d*.86,h*.77,Math.PI*.5);
   mesh('glass',sphere,x,2.53,z+d*.16,w*.40,h*.24,d*.46,.06);
   for(const s of [-1,1]){
    box('steel',x+s*w*.46,1.04,z,w*.14,h*.43,d*.74,0,0,s*.14);
    box('cyan',x+s*w*.51,1.17,z,.058,.056,d*.65);
    for(const t of [-1,1])box('dark',x+s*w*.39,.45,z+t*d*.287,.54,.87,1.18,0,0,s*.26);
   }
   sign(x,3.46,z+d*.51,w*.79,.79,0,'ТЯЖЁЛЫЙ МОДУЛЬ','МАРШРУТ «МАЯК»');
  }else if(kind==='capsule'){
   mesh('black',cy,x,.22,z,w*.89,.41,d*.88);mesh('steel',cy,x,.49,z,w*.81,.19,d*.79);
   mesh('glass',cy,x,h*.55,z,w*.75,h*.62,d*.79);
   mesh('ice',cy,x,h-.18,z,w*.83,.27,d*.87);
   mesh('dirty',cy,x,h*.56,z,w*.207,h*.54,d*.211);
   for(let k=0;k<6;k++){
    const i=k*Math.PI/3,u=x+Math.sin(i)*w*.375,v=z+Math.cos(i)*d*.374;
    box('steel',u,h*.54,v,.081,h*.62,.097,0,i);
    mesh('cyan',cy,u,h-.327,v,.098,.064,.098);
   }
   box('rust',x+w*.48,h*.56,z,.14,h*.57,d*.64);
   sign(x,1.31,z+d*.51,w*.64,.51,0,'КАПСУЛА','МОДУЛЬ ПУСТ','#a1bada',true);
  }else if(kind==='terminal'||kind==='counter'){
   box('slab',x,h*.49,z,w*.84,h*.84,d*.84);box('ice',x,h-.083,z,w,.16,d);
   box('dark',x,h*.52,z+d*.474,w*.88,.39,.066);box('cyan',x,h*.57,z+d*.521,w*.67,.038,.023);
   sign(x,h+.33,z+d*.51,Math.min(w+.59,3.35),.67,0,a.id==='entryTerminal'?'ВОРОТА':a.id==='controlScan'?'КОНТУР А':'ДАННЫЕ',a.id==='entryTerminal'?'ЛОКАЛЬНЫЙ ПРИВОД':'КОНТРОЛЬ ПРИСУТСТВИЯ','#94d4df',true);
  }else if(kind==='broken'){
   box('rust',x,h*.43,z,w*.87,h*.74,d*.85,0,.14,.18);
   box('dark',x+.19,h*.51,z+.22,w*.72,h*.49,d*.63,.16,.23,-.16);
   for(let i=0;i<12;i++){
    const a=2.399*i,ds=.29+.21*random(),x1=x+Math.sin(a)*ds*w,z1=z+Math.cos(a)*ds*d;
    box(i%3?'steel':'rust',x1,.052+random()*.21,z1,.12+random()*.22,.060+random()*.15,.12+random()*.21,.19,i*.7,i*.4);
   }
  }else{
   box('slab',x,h*.51,z,w*.96,h*.82,d*.92);box('steel',x,h-.085,z,w,.17,d);
   for(const s of [-1,1]){
    box('dark',x+s*w*.42,h*.55,z,.13,h*.81,d*.92);
    box('amber',x+s*w*.38,h*.68,z+d*.471,.16,.034,.032);
   }
   for(let i=0;i<5;i++)box('steel',x+(i-2)*w*.16,h*.56,z+d*.48,w*.093,.079,.060);
  }
 }
 R.items.filter(a=>!R.researchFixtures?.includes(a)).forEach(fixture);
 const experiments=host.EdenGenesisResearchArt?.mount({T,R,scene,box,mesh,sign,mat,resources,shapes,low,reduced});
 // Broken cladding and hanging conductors mark separate roots of the organic invasion.
 for(const a of R.tendrils){
  const x=a.x,z=a.z,b=a.side;
  box('dark',x-b*.18,a.y-.11,z,.34,1.56,2.91,0,.06,b*.08);
  for(let i=0;i<8;i++){
   const j=i-3.5;
   box(i%3?'steel':'rust',x+b*(.21+random()*.31),a.y+j*.12,z+j*.276,.17+.18*random(),.24+random()*.47,.49+random()*.16,.23*j,.17*i,.39*j);
  }
  for(let i=0;i<3;i++){
   const ps=[new T.Vector3(x-b*.27,a.y+2.0,z+(i-1)*.33),new T.Vector3(x+b*.18,a.y+1.17,z+(i-1)*.58),new T.Vector3(x+b*.67,a.y+.68,z+(i-1)*.81),new T.Vector3(x+b*.92,a.y+.62,z+(i-1)*.89)];
   const wire=keep(new T.TubeGeometry(new T.CatmullRomCurve3(ps),low?11:21,.037,5,false));
   scene.add(new T.Mesh(wire,i%2?mat.rust:mat.black));
  }
 }
 const doors=R.gates.map(q=>{
  const root=new T.Group();scene.add(root);root.position.set(q.x,0,q.z);root.rotation.y=q.axis==='x'?Math.PI/2:0;
  const w=q.hi-q.lo;const halves=[];
  for(const s of [-1,1]){
   const g=new T.Group();root.add(g);g.position.x=s*w*.249;halves.push({g,s});
   mesh('dark',geo,0,1.58,0,w*.494,3.16,.52,0,0,0,g);
   mesh('steel',faceted,0,1.68,.259,w*.402,2.76,.115,Math.PI/2,0,0,g);
   mesh('slab',geo,0,1.07,.327,w*.401,.21,.103,0,0,0,g);
   mesh(q.id==='gate'?'amber':'rose',geo,0,1.43,.345,w*.382,.062,.025,0,0,0,g);
   for(let i=0;i<7;i++)mesh('black',geo,-w*.186+i*w*.061,2.46,.337,.092,.18,.065,0,0,.17,g);
   for(const i of [-1,1])mesh('black',bolt(),i*w*.202,.78,.316,.114,.075,.114,Math.PI/2,0,0,g);
  }
  return {q,halves,w};
 });
 function bolt(){return cy;}
 const organics=host.EdenGenesisOrganics.mount(T,R,scene,doc,{low,reduced});
 const o=new T.Object3D();
 for(const {k,items} of groups.values()){
  const m=new T.InstancedMesh(geo,mat[k],items.length);m.frustumCulled=false;const bb=new T.Box3();
  for(let i=0;i<items.length;i++){
   const [x,y,z,w,h,d,rx,ry,rz]=items[i];o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix();m.setMatrixAt(i,o.matrix);
   const v=Math.max(w,d)*.65;bb.expandByPoint(new T.Vector3(x-v,y-h*.63,z-v));bb.expandByPoint(new T.Vector3(x+v,y+h*.63,z+v));
  }
  scene.add(m);batched.push({m,bb});
 }
 const f=new T.Frustum(),pv=new T.Matrix4();
 function tick(cam,time,{gate=0,scanning=false,research=0,finalDown=false,sampleTaken=false,works={}}={}){
  cam.updateMatrixWorld();pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);f.setFromProjectionMatrix(pv);
  for(const {m,bb} of batched)m.visible=f.intersectsBox(bb);
  if(lights.length){const a=lights.reduce((a,b)=>Math.hypot(a[0]-cam.position.x,a[2]-cam.position.z)<Math.hypot(b[0]-cam.position.x,b[2]-cam.position.z)?a:b);localLight.position.set(...a);}
  const c=R.area(cam.position.x,cam.position.z);localLight.color.setHex(c?.id==='control'||c?.id==='link'?0xe49184:0xa1c8ee);
  localLight.intensity=reduced?.68:.62+Math.sin(time*.6)*.035;
  for(const {q,halves,w} of doors)for(const s of halves)s.g.position.x=s.s*w*(.249+(q.id==='gate'?gate:research)*.49);
  if(!reduced){const j=Math.floor(time*.7);for(const q of signs)if(q.t!==j){q.t=j;q.paint(j);q.texture.needsUpdate=true;}}
  organics.tick(cam,time,{scanning});experiments?.tick(time,{finalDown,sampleTaken,works});
 }
 return {scene,tick,dispose(){organics.dispose();resources.forEach(x=>x.dispose());}};
}
host.EdenGenesisComplexArt={mount};
})(window);
