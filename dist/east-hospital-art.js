/* East sector public hospital: a clean white clinic, powered without people. */
(function(host){
'use strict';
function mount(T,R,doc,{low=false,reduced=false}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x536d83);scene.fog=new T.FogExp2(0x6a8292,.019);
 scene.add(new T.HemisphereLight(0xdcf1ff,0x637681,.92));
 const key=new T.DirectionalLight(0xe4f6ff,.83);key.position.set(1,9,3);scene.add(key);
 const wood=new T.PointLight(0xb9dcf4,.58,16,1.3);scene.add(wood);
 const fixLight=[[0,4.0,1.59],[-9.25,4,-12.7],[9.0,3.98,-12.4],[-12.52,4.25,-25.5],[11.3,4.2,-26.4],[0,3.9,-41]];
 const d=new T.Object3D(),grouped=new Map(),assets=[],screens=[],boxes=[];
 const standard=(c,r=.61,m=.11)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const emit=(c)=>new T.MeshBasicMaterial({color:c});
 const m={
 ice:standard(0xadc2c9,.47),chalk:standard(0xb9cbd3,.61),floor:standard(0x6b8495,.41,.23),
 wall:standard(0x95afb9,.61),alum:standard(0x667c87,.35,.55),frame:standard(0x455b67,.39,.39),deep:standard(0x213848,.35,.38),
 rubber:standard(0x202c38,.86),grid:standard(0x546580,.49,.21),paleBlue:standard(0x789fab,.49,.16),aqua:standard(0x397d89,.47,.29),
 pad:standard(0xcee2e7,.83),gray:standard(0x8897a0,.67),amber:emit(0xeabf94),white:emit(0xcfe8ff),cyan:emit(0x9fe0ff),pink:emit(0xe1b0cc),
 glass:new T.MeshPhysicalMaterial({color:0x9bd4ea,roughness:.22,metalness:.18,transparent:true,opacity:.30,depthWrite:false,clearcoat:.70}),
 glassBlue:new T.MeshPhysicalMaterial({color:0x77bdce,roughness:.24,metalness:.28,transparent:true,opacity:.56,depthWrite:false,clearcoat:.85})
 };
 const g=new T.BoxGeometry(1,1,1),p=new T.PlaneGeometry(1,1),cy=new T.CylinderGeometry(.50,.50,1,low?12:24);
 const soft=new T.SphereGeometry(1,low?10:17,low?7:13);assets.push(g,p,cy,soft,...Object.values(m));
 let serial=88170934;
 const rand=()=>{serial=(Math.imul(serial,1664525)+1013904223)|0;return(serial>>>0)/4294967296};
 const grainCanvas=doc.createElement('canvas');grainCanvas.width=grainCanvas.height=128;
 const grainCtx=grainCanvas.getContext('2d');
 if(grainCtx){
  const pixels=grainCtx.createImageData(128,128);
  for(let i=0;i<128*128;i++){
   const k=i*4,u=i%128,v=Math.floor(i/128);
   const v1=.5+.5*Math.sin(u*Math.PI/16)*Math.cos(v*Math.PI/32),v2=.5+.5*Math.cos((u+2*v)*Math.PI/64);
   const n=Math.floor(113+43*rand()+v1*41+v2*17);pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=n;pixels.data[k+3]=255;
  }
  grainCtx.putImageData(pixels,0,0);
  const texture=new T.CanvasTexture(grainCanvas);texture.wrapS=texture.wrapT=T.RepeatWrapping;
  assets.push(texture);
  for(const name of ['floor','wall','alum','ice']){
   const mat=m[name];
   mat.onBeforeCompile=shader=>{
    shader.uniforms.cityGrain={value:texture};
    shader.vertexShader='varying vec3 cityPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     vec4 cityV = vec4(transformed,1.);
     #ifdef USE_INSTANCING
     cityV = instanceMatrix * cityV;
     #endif
     cityPos = (modelMatrix * cityV).xyz;
     #include <project_vertex>
    `);
    shader.fragmentShader='varying vec3 cityPos; uniform sampler2D cityGrain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 axis = abs(normalize(cross(dFdx(cityPos), dFdy(cityPos))));
     vec2 uv = axis.y > .7 ? cityPos.xz : (axis.x > .7 ? cityPos.zy : cityPos.xy);
     float n1 = texture2D(cityGrain,uv * 0.96).r;
     float n2 = texture2D(cityGrain,uv * 0.173).r;
     diffuseColor.rgb *= mix(.74,1.12,n1) * mix(.84,1.12,n2);
    `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor = clamp(roughnessFactor + (n2-.58)*.28, .16, 1.);
    `);
   };
  }
 }
 function box(k,x,y,z,w,h,depth,rx=0,ry=0,rz=0){
  if(Math.min(w,h,depth)<.003)return;
  const region=R.area(x,z)?.id??'overlap',code=k+'|'+region;
  if(!grouped.has(code))grouped.set(code,{k,items:[]});
  grouped.get(code).items.push([x,y,z,w,h,depth,rx,ry,rz]);
 }
 function mesh(k,geom,x,y,z,w,h,dep,rx=0,ry=0,rz=0){const t=new T.Mesh(geom,m[k]);t.position.set(x,y,z);t.scale.set(w,h,dep);t.rotation.set(rx,ry,rz);scene.add(t);return t;}
 function sign(x,y,z,w,h,theta,title,line,tint='#94e3eb',animated=false){
  const c=doc.createElement('canvas');c.width=640;c.height=192;const a=c.getContext('2d');if(!a)return;
  const paint=(i)=>{
   const bg=a.createLinearGradient(0,0,640,192);bg.addColorStop(0,'#1c4859');bg.addColorStop(1,'#0c2531');a.fillStyle=bg;a.fillRect(0,0,640,192);
   a.strokeStyle=tint;a.lineWidth=4;a.strokeRect(4,4,632,184);
   a.fillStyle=tint;a.fillRect(24,22,6,137);a.font='bold 47px system-ui';a.fillText(title,49,82,560);
   a.fillStyle='#cbe9ef';a.font='23px system-ui';a.fillText(line,49,133,560);
   a.fillStyle=tint;
   for(let j=0;j<20;j++){a.globalAlpha=.16+(j+i)%7*.107;a.fillRect(53+j*26,155,15,4+((i+j)%3)*2);}a.globalAlpha=1;
  };paint(0);
  const texture=new T.CanvasTexture(c);texture.encoding=T.sRGBEncoding;const mat=new T.MeshBasicMaterial({map:texture});
  const t=new T.Mesh(p,mat);t.position.set(x,y,z);t.scale.set(w,h,1);t.rotation.y=theta;scene.add(t);assets.push(texture,mat);
  box('frame',x-Math.sin(theta)*.041,y,z-Math.cos(theta)*.041,w+.10,h+.09,.08,0,theta);
  if(animated)screens.push({paint,texture,last:0});
 }
 const colorFor={reception:'paleBlue',hall:'alum',wards:'paleBlue',diag:'aqua',surgery:'paleBlue',biology:'aqua',archives:'grid'};
 for(const r of R.rooms){
  const midX=(r.x0+r.x1)*.5,midZ=(r.z0+r.z1)*.5,w=r.x1-r.x0,l=r.z1-r.z0;
  box('floor',midX,-.11,midZ,w,.219,l);
  box('wall',midX,r.h+.075,midZ,w+.21,.15,l+.11);
  for(let x=r.x0+.09;x<r.x1-.12;x+=1.67)box('grid',x,.004,midZ,.022,.008,l-.05);
  for(let z=r.z0+.10;z<r.z1-.11;z+=1.57)box('grid',midX,.004,z,w-.046,.007,.019);
  for(let z=r.z0+.5;z<r.z1;z+=3.0){
   box('frame',midX,r.h-.17,z,w,.16,.13);
   if(w<8){box('ice',midX,r.h-.282,z,2.1,.092,.52);box('white',midX,r.h-.337,z,1.96,.028,.37);}
   else for(const s of [-1,1]){
    box('alum',midX+s*w*.24,r.h-.32,z,2.91,.146,.49);
    for(let i=0;i<3;i++)box('white',midX+s*w*.24,r.h-.408,z+(i-1)*.124,2.72,.026,.084);
   }
  }
  for(const s of [-1,1])box(colorFor[r.id],midX+s*(w*.5-.36),.013,midZ,.101,.012,l-.36);
 }
 for(const a of R.edges){
  const side=a.axis==='x',span=side?a.d:a.w,at=side?a.z:a.x;
  const glass=side&&Math.abs(a.at)===3.22&&a.h<4.8;
  // Some sections are sealed observation windows. Collision volume stays solid for glass.
  if(glass&&span>1.3){
   box('wall',a.x,.50,a.z,a.w,1.0,a.d);box('wall',a.x,a.h-.61,a.z,a.w,1.22,a.d);
   box('glass',a.x,1.78,a.z,a.w*.81,1.56,a.d*.99);
  }else box('wall',a.x,a.h*.5,a.z,a.w,a.h,a.d);
  for(const s of [-1,1]){
   const f=(k,u,v,n,w,h,d)=>side?box(k,a.x+n*s,v,u,d,h,w):box(k,u,v,a.z+n*s,w,h,d);
   f('frame',at,.12,.171,span,.22,.059);f('paleBlue',at,1.01,.172,span,.11,.052);
   f('deep',at,a.h-.25,.183,span,.31,.069);f('ice',at,a.h-.43,.188,span,.066,.094);
   for(let u=at-span*.5+.32;u<at+span*.5-.2;u+=1.8){
    f('alum',u,a.h*.49,.171,.037,a.h-.24,.058);
    if(u+.47<at+span*.5-.13)f('chalk',u+.43,.53,.174,.67,.40,.043);
   }
  }
 }
 for(const a of R.doors){
  const n=(a.lo+a.hi)*.5,w=a.hi-a.lo,x=a.axis==='x';
  const f=(k,u,y,v,w,h,d)=>x?box(k,a.at+v,y,u,d,h,w):box(k,u,y,a.at+v,w,h,d);
  f('deep',n,3.17,0,w+.3,.31,.69);f('cyan',n,2.993,0,w*.82,.048,.73);
  for(const s of [-1,1]){f('alum',n+s*(w*.5-.032),1.52,0,.13,3.03,.68);f('white',n+s*(w*.5-.09),1.47,.36,.065,1.78,.023);}
 }
 sign(0,3.76,-4.18,5.25,1.04,0,'ВОСТОЧНАЯ БОЛЬНИЦА','РЕГИСТРАТУРА И ПАЦИЕНТСКИЙ ОТСЕК','#96e8f0',true);
 sign(-2.81,3.14,-11.2,3.49,.78,Math.PI/2,'ПАЛАТЫ','УХОД И НАБЛЮДЕНИЕ');
 sign(2.84,3.15,-11.83,3.64,.77,-Math.PI/2,'ДИАГНОСТИКА','ПУСТЫЕ СЛОТЫ');
 sign(-2.84,3.28,-25.17,3.66,.77,Math.PI/2,'ОПЕРАЦИОННАЯ','ОБСЛУЖИВАНИЕ');
 sign(2.84,3.30,-25.02,3.8,.80,-Math.PI/2,'БИОЛАБОРАТОРИЯ','СРАВНЕНИЕ КЛЕТОК');
 sign(0,3.87,-33.16,4.65,.97,0,'АРХИВ','ДОСТУП ПОСЛЕ ДИАГНОСТИКИ','#a5d5ef');
 sign(4.09,3.37,-.92,3.46,.86,0,'ИРИС–04','МЕДИЦИНСКАЯ СМЕНА · СИСТЕМЫ В НОРМЕ','#8ce9ee',true);
 sign(11.3,2.14,-28.87,4.52,.98,0,'МИКРОСКОПИЯ','ТРИ ОБРАЗЦА / ВИРТУАЛЬНОЕ ИССЛЕДОВАНИЕ','#b0daf5',true);
 // Tiny bureaucratic details remain powered after evacuation.
 sign(-7.93,2.41,-4.42,3.14,.91,0,'ОЧЕРЕДЬ','АКТИВНЫХ ПАЦИЕНТОВ: 0','#9fdce6',true);
 sign(8.10,3.49,-4.40,3.05,.83,0,'КЛИНИКА','ЭКСТРЕННЫЙ КАНАЛ АКТИВЕН','#a5d5ef');
 box('cyan',4.13,.418,1.015,5.08,.037,.031);
 for(let i=0;i<5;i++){
  const u=2.27+i*.81;box('alum',u,1.154,-.02,.52,.045,.36);box('deep',u,1.242,-.10,.44,.16,.265,.29);
  box('glassBlue',u,1.286,.035,.394,.071,.032,.29);
 }
 for(let i=0;i<7;i++){
  const x=-9.66+i*.632;
  box('ice',x,1.102,5.02,.37,.025,.278,0,.03*i);
  if(i%3===0)box('grid',x,1.118,5.02,.19,.015,.22);
 }
 sign(0,3.53,-46.41,5.42,1.08,0,'ТЕХНИЧЕСКИЙ ВЫХОД','МАРШРУТ К БАЗЕ «МАЯК»','#8ad3d8',true);
 for(const a of R.fixtures){
  const {x,z,w,d,h,kind}=a;
  if(kind==='bed'||kind==='surgery'){
   const surgery=kind==='surgery',r=surgery?.93:1;
   box('deep',x,.15,z,w*.76,.29,d*.74);box('alum',x,.44,z,w*.64,.30,d*.64);
   box('ice',x,h-.37,z,w*.99,.30,d*.93);
   mesh('pad',soft,x,h-.14,z,w*.48,.18,d*.475);
   mesh('pad',soft,x,h+.013,z-d*.28,w*.36,.11,d*.142);
   for(const side of [-1,1]){
    box('alum',x+side*w*.48,h-.21,z,.10,.46,d*.66);
    box('cyan',x+side*w*.493,h-.42,z,.023,.052,d*.58);
    box('ice',x+side*w*.482,h-.085,z,.12,.09,d*.71);
   }
   for(const s of [-1,1])box('chalk',x,h-.19,z+s*d*.463,w*.95,.52,.13);
   if(surgery){
    mesh('alum',cy,x,3.66,z,1.59,.23,1.59);
    for(let j=0;j<9;j++){const k=j*Math.PI*2/9;mesh('white',cy,x+.55*Math.sin(k),3.532,z+.55*Math.cos(k),.20,.029,.20);}
    box('alum',x,4.15,z,.14,.82,.16);
    box('glassBlue',x+w*.639,2.18,z,.12,2.87,d*1.03);
   }else{
    const mon=mesh('deep',g,x-w*.42,1.87,z-d*.28,.68,.44,.112);mon.rotation.x=.07;
    sign(x-w*.42,1.87,z-d*.28+.058,.62,.365,0,'СТАТУС','ОЖИДАНИЕ','#a9dcf1',true);
   }
  }else if(kind==='diagnostic'){
   box('deep',x,.27,z,w*.9,.52,d*.85);box('alum',x,.67,z,w,.29,d*.83);
   box('ice',x,.97,z,w*.89,.21,d*.64);box('pad',x,1.12,z,w*.67,.13,d*.41);
   for(const s of [-1,1]){
    mesh('chalk',cy,x+s*w*.40,1.59,z,.39,1.73,.41);
    mesh('cyan',cy,x+s*w*.40,2.43,z,.51,.069,.51);
   }
   mesh('ice',cy,x,2.5,z,w*.83,.192,d*.79);mesh('glassBlue',cy,x,2.39,z,w*.68,.066,d*.65);
  }else if(kind==='seats'){
   for(let i=0;i<4;i++){const u=x+(i-1.5)*w*.24;box('alum',u,.29,z,.067,.58,d*.66);mesh('paleBlue',soft,u,.52,z,w*.114,.091,d*.48);
    mesh('paleBlue',soft,u,.799,z-d*.37,w*.112,.31,.10);box('ice',u+w*.109,.682,z,.059,.053,d*.76);}
  }else if(kind==='terminal'){
   box('frame',x,.11,z,w*.96,.22,d*.88);box('alum',x,.63,z,w*.51,1.15,d*.51);
   box('deep',x,h-.17,z,w,.30,d,.17);box('cyan',x,h-.172,z+d*.52,w*.74,.051,.041);
  }else{
   const deep=kind==='archive'||kind==='cabinet',desk=['reception','cart','microscope','samples'].includes(kind);
   box('deep',x,.11,z,w*.95,.22,d*.96);box(deep?'frame':'wall',x,h*.51,z,w*.97,h*.83,d*.95);
   box('ice',x,h-.061,z,w*1.01,.123,d*1.01);
   for(let j=0;j<4;j++){
    const u=x+(j-1.5)*w*.233;box(deep?'glassBlue':'alum',u,h*.58,z+d*.491,w*.20,h*.38,.071);
    box('cyan',u,h*.68,z+d*.532,w*.134,.024,.021);
   }
   if(kind==='microscope'){
    for(const s of [-1,1]){
     const lensX=x+s*w*.283;
     mesh('alum',cy,lensX,h+.071,z,.46,.14,.44);
     box('deep',lensX,h+.42,z-.16,.21,.76,.16,0,0,s*.14);
     mesh('ice',cy,lensX,h+.80,z+.19,.22,.59,.22,-.72);
     mesh('deep',cy,lensX,h+1.01,z+.37,.19,.12,.19,-.72);
    }
   }
   if(kind==='samples'){
    for(let i=0;i<9;i++){
     const v=x+(i-4)*w*.094,hv=.24+(i%3)*.075;
     mesh('glassBlue',cy,v,h+hv*.5,z,hv*.44,hv,hv*.44);
     mesh(i%3?'ice':'cyan',cy,v,h+hv+.038,z,hv*.48,.075,hv*.48);
    }
   }
  }
 }
 const gate=new T.Group();scene.add(gate);
 for(const a of [-1,1]){
  const t=new T.Mesh(g,m.deep),s=new T.Mesh(g,m.ice),light=new T.Mesh(g,m.cyan);
  const x=a*1.23;t.position.set(x,1.49,-33.5);t.scale.set(2.45,3.01,.24);
  s.position.set(x,1.58,-33.36);s.scale.set(2.21,1.84,.089);
  light.position.set(x,.69,-33.31);light.scale.set(1.9,.065,.016);gate.add(t,s,light);
  t.userData={x,a};s.userData={x,a};light.userData={x,a};
 }
 for(const [_,{k,items}] of grouped){
  const a=new T.InstancedMesh(g,m[k],items.length),bound=new T.Box3();
  a.frustumCulled=false;
  for(let i=0;i<items.length;i++){
   const [x,y,z,w,h,dep,rx,ry,rz]=items[i];d.position.set(x,y,z);d.scale.set(w,h,dep);d.rotation.set(rx,ry,rz);d.updateMatrix();a.setMatrixAt(i,d.matrix);
   const p=Math.max(w,dep)*.65;bound.expandByPoint(new T.Vector3(x-p,y-h*.64,z-p));bound.expandByPoint(new T.Vector3(x+p,y+h*.64,z+p));
  }
  a.userData.clip=bound;scene.add(a);boxes.push(a);
 }
 const clip=new T.Frustum(),pv=new T.Matrix4();let fade=0;
 function tick(cam,time,{archive=false,dt=.016}={}){
  cam.updateMatrixWorld();pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);clip.setFromProjectionMatrix(pv);
  for(const a of boxes)a.visible=clip.intersectsBox(a.userData.clip);
  const at=fixLight.reduce((best,p)=>Math.hypot(p[0]-cam.position.x,p[2]-cam.position.z)<Math.hypot(best[0]-cam.position.x,best[2]-cam.position.z)?p:best,fixLight[0]);wood.position.set(...at);
  const j=Math.floor(time*.8);if(!reduced)for(const s of screens)if(s.last!==j){s.last=j;s.paint(j);s.texture.needsUpdate=true;}
  fade=reduced?+archive:fade+(+archive-fade)*Math.min(1,dt*4.8);
  for(const a of gate.children)a.position.x=a.userData.x+a.userData.a*fade*2.7;
 }
 return {scene,tick,dispose(){assets.forEach(x=>x.dispose());}};
}
host.EdenEastHospitalArt={mount};
})(window);
