/* Central plaza, transport concourse and protective architecture, in world units from the collision route. */
(function(host){
'use strict';
function mount(T,R,doc,{low=false,reduced=false}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x101b30);scene.fog=new T.FogExp2(0x25354b,.020);
 scene.add(new T.HemisphereLight(0xadc2ed,0x303144,.68));
 const dir=new T.DirectionalLight(0xbecffa,.68);dir.position.set(13,25,-30);scene.add(dir);
 const point=new T.PointLight(0x9addea,.86,23,1.17);point.position.set(0,7,-24);scene.add(point);
 const E=0x65cad8,W=0xb3dcef,C=0xfcc382;
 const std=(c,r=.68,m=.11)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const emit=(c)=>new T.MeshBasicMaterial({color:c});
 const palette={
  asphalt:std(0x101a24,.39,.27),deck:std(0x475367,.58,.18),slab:std(0x556578,.57),steel:std(0x708597,.42,.49),
  dark:std(0x203544,.37,.45),light:std(0x8793a1),glass:std(0x234052,.21,.53),shade:std(0x142232,.72),
  wall:std(0x3e4c59,.65),w2:std(0x465663,.58),w3:std(0x625e61,.61),yellow:std(0xb78349,.43,.21),
  turquoise:emit(E),white:emit(W),amber:emit(C),magenta:emit(0xe288b2),glow:emit(0x547b95),black:std(0x111a22),wire:std(0x39464d)
 };
 const groups=new Map(),assets=[],screens=[],lamps=[];
 const geo=new T.BoxGeometry(1,1,1),plane=new T.PlaneGeometry(1,1),o=new T.Object3D();
 assets.push(geo,plane,...Object.values(palette));
 let seed=547131;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
 const grainCanvas=doc.createElement('canvas');grainCanvas.width=grainCanvas.height=128;
 const grainCtx=grainCanvas.getContext('2d');
 if(grainCtx){
  const pixels=grainCtx.createImageData(128,128);
  for(let i=0;i<128*128;i++){
   const k=i*4,u=i%128,v=Math.floor(i/128);
   const v1=.5+.5*Math.sin(u*Math.PI/16)*Math.cos(v*Math.PI/32),v2=.5+.5*Math.cos((u+2*v)*Math.PI/64);
   const n=Math.floor(72+68*random()+v1*54+v2*30);pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=n;pixels.data[k+3]=255;
  }
  grainCtx.putImageData(pixels,0,0);
  const texture=new T.CanvasTexture(grainCanvas);texture.wrapS=texture.wrapT=T.RepeatWrapping;
  assets.push(texture);
  for(const name of ['asphalt','deck','wall','slab','w2','w3']){
   const mat=palette[name];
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
     diffuseColor.rgb *= mix(.59,1.17,n1) * mix(.72,1.22,n2);
    `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor = clamp(roughnessFactor + (n2-.58)*.28, .16, 1.);
    `);
   };
  }
 }
 const skyGeo=new T.SphereGeometry(112,low?20:36,12);
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color(0x050915)},bottom:{value:new T.Color(0x314467)}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top;uniform vec3 bottom;varying vec3 d;void main(){float v=normalize(d).y;gl_FragColor=vec4(mix(bottom,top,smoothstep(-.075,.59,v)),1.); #include <tonemapping_fragment>\n#include <encodings_fragment>\n}'.replace('; #',';\n#')});
 const sky=new T.Mesh(skyGeo,skyMat);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);assets.push(skyGeo,skyMat);
 function box(k,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(Math.min(w,h,d)<.002)return;
  const key=k+'|'+Math.round(x/23)+'|'+Math.round(z/29);
  if(!groups.has(key))groups.set(key,{k,m:[]});groups.get(key).m.push({x,y,z,w,h,d,rx,ry,rz});
 }
 function make(mat,x,y,z,w,h,d){const a=new T.Mesh(geo,mat);a.position.set(x,y,z);a.scale.set(w,h,d);scene.add(a);return a;}
 function sign(x,y,z,w,h,yaw,name,lines,tint='#78d9e3',animated=false){
  const c=doc.createElement('canvas');c.width=640;c.height=192;const p=c.getContext('2d');if(!p)return;
  function paint(i){
   const grad=p.createLinearGradient(0,0,640,192);grad.addColorStop(0,'#1c344b');grad.addColorStop(1,'#0e1b28');
   p.fillStyle=grad;p.fillRect(0,0,640,192);p.lineWidth=4;p.strokeStyle=tint;p.strokeRect(4,4,632,184);
   p.fillStyle=tint;p.font='bold 47px system-ui';p.fillText(name,44,86,571);
   p.fillStyle='#cae3ef';p.font='24px system-ui';p.fillText(lines[Math.floor(i/8)%lines.length],46,130,560);
   p.fillStyle=tint;
   for(let j=0;j<16;j++){p.globalAlpha=.22+(j+i)%7*.094;p.fillRect(45+j*34,155,25,5);}
   p.globalAlpha=1;
  }
  paint(0);
  const texture=new T.CanvasTexture(c);texture.encoding=T.sRGBEncoding;
  const mat=new T.MeshBasicMaterial({map:texture});const face=new T.Mesh(plane,mat);
  face.position.set(x,y,z);face.scale.set(w,h,1);face.rotation.y=yaw;scene.add(face);assets.push(texture,mat);
  box('dark',x-.065*Math.sin(yaw),y,z-.065*Math.cos(yaw),w+.18,h+.14,.12,0,yaw);
  if(animated)screens.push({texture,paint,step:0});
 }
 const B=R.bounds,t=R.tunnel;
 for(let i=0;i<30;i++){
  const col=i%3,x=col===0?-42-random()*17:col===1?43+random()*17:(random()-.5)*91;
  const z=col===2?-71-random()*18:-64+random()*76,h=17+random()*34,w=5.1+random()*9,d=8+random()*7;
  box('w2',x,h*.5,z,w,h,d);
  box('shade',x+.6,h+.87,z,w*.64,1.73,d*.58);
  if(i%3===0)box('magenta',x,h+1.77,z,.17,.13,.17);
 }
 for(const s of [-1,1]){
  const x=s*13.8,z=-5.0;
  box('steel',x,3.8,z,.105,7.6,.105);
  box('dark',x+s*.84,6.69,z,1.68,1.51,.091);
  box(s<0?'amber':'turquoise',x+s*.84,7.49,z,1.68,.041,.087);
  sign(x+s*.87,6.68,z+.062,1.51,1.33,0,'07',['ГОРОДСКАЯ СЕТЬ'],'#9cdcfa');
 }
 // Four flat slabs leave the physical stair cutout open instead of hiding depth under a plane.
 box('asphalt',-(36+6.2)*.5,-.17,-26,36-6.2,.33,78);
 box('asphalt',(36+6.2)*.5,-.17,-26,36-6.2,.33,78);
 box('asphalt',0,-.17,(-47.6+13)*.5,12.4,.33,60.6);
 for(let z=-44.8;z<12.5;z+=2.76){
  for(const x of [-14.14,14.14])box('deck',x,.003,z,17.1,.033,2.7);
  for(const x of [-6.91,6.91])box('light',x,.024,z,.15,.046,2.66);
  for(const x of [-3.34,3.34])if(Math.abs(z+25.7)>2.7)box('light',x,.018,z,.078,.01,1.22);
 }
 for(let z=-45;z<11;z+=5){
  for(let x=-28;x<28;x+=6.23){
   if(!R.pass(x,z,.58)||Math.abs(R.terrain(x,z))>.04)continue;
   box('dark',x,.029,z,.44,.047,.45);
   for(let i=0;i<5;i++)box('steel',x-.16+i*.081,.055,z,.018,.008,.37);
  }
 }
 for(const z of [-4.6,-40.3])for(let x=-5.4;x<6;x+=.68)box('light',x,.018,z,.32,.014,2.13);
 for(const a of R.walls){
  const tunnelWall=a.id.startsWith('tube');
  if(tunnelWall){box('wall',a.x,-.23,a.z,a.w,5.25,a.d);box('turquoise',a.x,2.29,a.z,a.w+.025,.045,a.d);continue;}
  const high=a.kind==='tower',mat=high?a.x<0?'w2':'w3':'wall';
  box(mat,a.x,a.h*.5,a.z,a.w,a.h,a.d);box('steel',a.x,a.h+.12,a.z,a.w+.16,.24,a.d+.16);
  if(high)box('shade',a.x,a.h+1.05,a.z,a.w*.81,1.89,a.d*.65);
  for(const s of [-1,1])for(const axis of ['x','z']){
   const is=axis==='x',len=is?a.d:a.w,at=is?a.z:a.x,face=is?a.x+s*a.w*.5:a.z+s*a.d*.5;
   const f=(k,u,v,n,w,h,d)=>is?box(k,face+s*n,v,u,d,h,w):box(k,u,v,face+s*n,w,h,d);
   const count=Math.floor(len/2.39),step=len/count;
   for(let i=0;i<=count;i++)f('slab',at-len*.5+i*step,a.h*.5,.087,.15,a.h,.19);
   for(let y=1.84;y<a.h-.95;y+=2.63){
    f('dark',at,y-.98,.093,len,.12,.19);
    for(let i=0;i<count;i++){
     if(low&&y>16&&i%2===0)continue;
     const x=at-len*.5+(i+.5)*step,c=random();
     f('dark',x,y,.048,step*.82,1.65,.097);f(c<.12?'glow':c<.16?'amber':'glass',x,y,.11,step*.71,1.4,.041);
     if(!low||y<7)f('steel',x-.18,y,.139,.035,1.46,.037);
    }
   }
  }
 }
 const beams=[[-5.7,-9.6],[5.9,-8.7],[-13.06,-26.44],[12.33,-22.9],[-8.75,-37.4],[9.26,-41.41],[-3.4,-45.28],[3.3,-45.28]];
 for(let i=0;i<beams.length;i++){
  const [x,z]=beams[i],sign=x<0?1:-1;
  box('dark',x,.26,z,.29,.52,.33);box('steel',x,2.66,z,.113,5.32,.114);
  box('steel',x+sign*.82,5.25,z,1.72,.13,.14);
  box('dark',x+sign*1.72,5.24,z,.77,.24,.31);box(i<6?'white':'amber',x+sign*1.72,5.11,z,.58,.025,.22);
  lamps.push([x+sign*1.72,5.11,z]);
 }
 for(const p of R.cover){
  const {x,z,w,d,h,kind}=p;
  if(kind==='beacon'){
   box('shade',x,.32,z,w,.64,d);box('slab',x,.72,z,w*.88,.24,d*.85);
   box('steel',x,1.18,z,w*.71,.72,d*.69);box('dark',x,3.24,z,w*.43,3.6,d*.48);
   for(const a of [-1,1])for(const b of [-1,1]){
    box('steel',x+a*w*.217,3.23,z+b*d*.25,.26,3.57,.26);
    box('turquoise',x+a*w*.218,3.23,z+b*(d*.25+.139),.101,3.18,.026);
   }
   box('glass',x,5.22,z,2.15,.85,1.55);
   sign(x,3.79,z+.999,1.76,.74,0,'ПЛОЩАДЬ',['СВЯЗЬ ПОДЗЕМНОГО ПЕРЕХОДА','РЕЖИМ ЭВАКУАЦИИ'],'#86e7ee',true);
  }else if(kind==='vehicle'){
   box('dark',x,.47,z,w,.54,d);box('slab',x,1.15,z,w*.92,.66,d*.64);
   box('glass',x,1.57,z,w*.81,.38,d*.54);box('steel',x,1.79,z,w*.87,.083,d*.49);
   for(const a of [-1,1])for(const b of [-1,1]){
    box('black',x+a*w*.44,.33,z+b*d*.31,.31,.61,.66);
    box('steel',x+a*w*.49,.34,z+b*d*.31,.07,.29,.26);
    box(b>0?'magenta':'amber',x+a*w*.35,.70,z+b*d*.502,.33,.083,.045);
   }
  }else if(kind==='hologram'){
   box('dark',x,.24,z,w,.48,d);box('steel',x,1.42,z,w*.62,2.37,d*.51);
   sign(x,2.82,z+.36,2.84,1.12,0,'ПЛОЩАДЬ',['ПЕШИЙ ПЕРЕХОД · УРОВЕНЬ −1','ГОРОДСКАЯ СЕТЬ · АВАРИЙНЫЙ КАНАЛ'],'#9ccfff',true);
  }else{
   const b=R.terrain(x,z);
   box('dark',x,b+.13,z,w,.26,d);box(kind==='shield'?'slab':'wall',x,b+h*.50,z,w*.96,h*.82,d*.92);
   box('steel',x,b+h-.091,z,w,.16,d);
   for(const a of [-1,1]){
    box('shade',x+a*w*.44,b+h*.5,z,w*.10,h*.89,d+.055);
    box(kind==='repair'?'turquoise':'amber',x+a*w*.29,b+h*.73,z+d*.485,w*.31,.061,.027);
   }
   if(kind==='repair'){sign(x,b+h+.49,z+d*.50,3.26,.94,0,'СЕРВИС',['АВТОНОМНЫЙ РЕМОНТ','ПРОВЕРКА ПИТАНИЯ ОТРЯДА'],'#84e2cf',true);}
  }
 }
 for(const s of R.stairs){
  const x=(s.x0+s.x1)*.5;
  for(const [a,b,y0,y1] of [[s.z1,s.l0,0,s.high],[s.l0,s.l1,s.high,s.high],[s.l1,s.z0,s.high,0]]){
   const length=Math.hypot(a-b,y1-y0),ang=Math.atan2(y1-y0,a-b),mid=(a+b)*.5,dy=(y0+y1)*.5;
   box('deck',x,dy-.087,mid,s.x1-s.x0,.17,length,ang);
   for(const edge of [s.x0+.11,s.x1-.11]){
    box('dark',edge,dy+.62,mid,.13,.134,length,ang);
    box('white',edge,dy+.705,mid,.058,.024,length,ang);
    for(let z=a-.28;z>b;z-=1.11)box('steel',edge,R.terrain(x,z)+.28,z,.10,.53,.092);
   }
   for(let z=a-.23;z>b;z-=.44)box('dark',x,R.terrain(x,z)+.015,z,s.x1-s.x0-.38,.027,.039,ang);
  }
  box('steel',x,s.high*.50,(s.l0+s.l1)*.5,s.x1-s.x0-.09,s.high,s.l0-s.l1);
 }
 const top=(t.x0+t.x1)*.5,y=-t.deep*.5,z=(t.l0+t.l1)*.5,inc=Math.atan2(-t.deep,t.l0-t.l1);
 box('deck',top,y-.087,z,t.x1-t.x0,.21,Math.hypot(t.l0-t.l1,t.deep),inc);
 box('deck',0,-t.deep-.087,(t.l1+t.z0)*.5,t.x1-t.x0,.18,t.l1-t.z0);
 for(let i=0;i<18;i++){
  const s=i/18,k=t.l0+(t.l1-t.l0)*s;
  box('steel',0,R.terrain(0,k)+.015,k,t.x1-t.x0-.19,.031,.072,inc);
 }
 for(const s of [-1,1]){
  const x=s*5.96;
  box('dark',x,y+.77,z,.099,.12,Math.hypot(t.l0-t.l1,t.deep),inc);
  box('turquoise',x,y+.84,z,.06,.021,Math.hypot(t.l0-t.l1,t.deep),inc);
  for(let a=t.l0;a>t.l1;a-=1.06)box('steel',x,R.terrain(x,a)+.39,a,.069,.78,.08);
 }
 box('wall',0,2.61,-47.63,13.07,.6,1.35);
 for(const side of [-1,1])box('steel',side*6.2,1.20,-47.64,.42,2.4,1.49);
 sign(0,3.18,-46.93,6.03,1.08,0,'ПОДЗЕМНЫЙ ПЕРЕХОД',['БОЛЬНИЦА / ВОСТОЧНЫЙ ВЫХОД'],'#cce8f8');
 sign(0,-.33,-63.62,4.27,1.06,0,'МЕДИЦИНСКИЙ СЕКТОР',['СЕТЬ БОЛЬНИЦЫ АКТИВНА'],'#e0cba9',true);
 const g=R.gates[0],gateMat=std(0x486778,.43,.48),edgeMat=emit(0xe69d61);assets.push(gateMat,edgeMat);
 const barrier1=make(gateMat,-3.095,-.72,g.z,6.2,g.h,.26),barrier2=make(gateMat,3.095,-.72,g.z,6.2,g.h,.26);
 const bands=[1,2,3].map(i=>make(edgeMat,0,-1.2+i*.33,g.z+.136,10.8,.046,.017));
 let opening=0;
 const frustum=new T.Frustum(),pv=new T.Matrix4(),batches=[];
 for(const {k,m} of groups.values()){
  const a=new T.InstancedMesh(geo,palette[k],m.length);a.frustumCulled=false;const b=new T.Box3();
  for(let i=0;i<m.length;i++){
   const {x,y,z,w,h,d,rx,ry,rz}=m[i];o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix();a.setMatrixAt(i,o.matrix);
   const pad=Math.max(w,d)*.58;b.expandByPoint(new T.Vector3(x-pad,y-Math.max(h,d*Math.abs(rx))*.55,z-pad));b.expandByPoint(new T.Vector3(x+pad,y+Math.max(h,d*Math.abs(rx))*.55,z+pad));
  }
  scene.add(a);batches.push({a,b});
 }
 function tick(cam,time,{open=false,dt=.016}={}){
  sky.position.copy(cam.position);cam.updateMatrixWorld();pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(pv);
  for(const {a,b} of batches)a.visible=frustum.intersectsBox(b);
  opening=reduced?+open:opening+(+open-opening)*Math.min(1,dt*4.8);
  barrier1.position.x=-3.095-opening*5.8;barrier2.position.x=3.095+opening*5.8;
  bands.forEach(x=>x.visible=opening<.13);
  for(const s of screens){const i=Math.floor(time*.8);if(reduced||s.step===i)continue;s.step=i;s.paint(i);s.texture.needsUpdate=true;}
 }
 return {scene,tick,dispose(){assets.forEach(v=>v.dispose());}};
}
host.EdenNightSquareArt={mount};
})(window);
