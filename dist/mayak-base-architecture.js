/* Frame, routing signs and ceiling for the permanent campaign base. Dressing goes in a separate module. */
(function(host){
'use strict';
function mount(T,R,doc,{low=false,reduced=false,decorate=()=>{}}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x243b51);scene.fog=new T.FogExp2(0x467483,.018);
 scene.add(new T.HemisphereLight(0xdbf8ff,0x405775,.92));
 const key=new T.DirectionalLight(0xe4f6ff,.82);key.position.set(1,11,6);scene.add(key);
 const accent=new T.PointLight(0x69e3ff,.75,18,1.3);scene.add(accent);
 const std=(c,r=.61,m=.15)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),led=c=>new T.MeshBasicMaterial({color:c});
 const mat={base:std(0x475f72,.47,.29),wall:std(0x9cb6c2),dark:std(0x284456,.51,.30),
  ice:std(0xafc2c9,.51,.15),steel:std(0x657d8a,.37,.45),darkSteel:std(0x344c61,.42,.49),pad:std(0xc8d7dc,.85,.03),
  cyan:led(0x88e2ff),mint:led(0x9ce1d2),amber:led(0xefc196),white:led(0xd0e9fa),
  glass:new T.MeshPhysicalMaterial({color:0x9bd4e4,opacity:.31,transparent:true,roughness:.25,metalness:.15,depthWrite:false,clearcoat:.77})};
 const cache=new Map(),assets=[],screens=[],groupBox=[],stagePts=[];
 const cube=new T.BoxGeometry(1,1,1),p=new T.PlaneGeometry(1,1),cy=new T.CylinderGeometry(.50,.50,1,low?12:20),ov=new T.SphereGeometry(1,low?13:19,low?8:12);
 assets.push(cube,p,cy,ov,...Object.values(mat));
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
  for(const name of ['base','wall','steel','ice','darkSteel']){
   const surface=mat[name];
   surface.onBeforeCompile=shader=>{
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
 function box(k,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(Math.min(w,h,d)<.002||!mat[k])return;
  const id=k+'|'+(R.area(x,z)?.id??Math.round(z/9));
  if(!cache.has(id))cache.set(id,{k,a:[]});cache.get(id).a.push([x,y,z,w,h,d,rx,ry,rz]);
 }
 function mesh(k,g,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const n=new T.Mesh(g,mat[k]);n.position.set(x,y,z);n.scale.set(w,h,d);n.rotation.set(rx,ry,rz);scene.add(n);return n;
 }
 function sign(x,y,z,w,h,ang,title,text,tint='#87dceb',animate=false){
  const c=doc.createElement('canvas');c.width=640;c.height=192;const q=c.getContext('2d');if(!q)return;
  const paint=(i)=>{
   const bg=q.createLinearGradient(0,0,640,192);bg.addColorStop(0,'#1c4960');bg.addColorStop(1,'#0e2634');
   q.fillStyle=bg;q.fillRect(0,0,640,192);q.lineWidth=4;q.strokeStyle=tint;q.strokeRect(4,4,632,184);
   q.fillStyle=tint;q.fillRect(22,28,8,122);q.font='bold 47px system-ui';q.fillText(title,47,83,560);
   q.fillStyle='#cee8ed';q.font='24px system-ui';q.fillText(text,47,132,551);
   q.fillStyle=tint;for(let j=0;j<20;j++){q.globalAlpha=.16+(j+i)%7*.104;q.fillRect(45+j*27,155,15,4);}q.globalAlpha=1;
  };paint(0);
  const a=new T.CanvasTexture(c);a.encoding=T.sRGBEncoding;const mt=new T.MeshBasicMaterial({map:a});const tile=new T.Mesh(p,mt);
  tile.position.set(x,y,z);tile.scale.set(w,h,1);tile.rotation.y=ang;scene.add(tile);assets.push(a,mt);
  box('dark',x-.053*Math.sin(ang),y,z-.053*Math.cos(ang),w+.13,h+.10,.101,0,ang);
  if(animate)screens.push({paint,a,t:-1});
 }
 const cold={
 hangar:'ТЯЖЁЛЫЙ МОДУЛЬ · СТАНЦИЯ 07',spine:'РАЗВОДЯЩАЯ ГАЛЕРЕЯ',quarters:'СЕКТОР ПЕРСОНАЛА · 07',chem:'ХИМИЧЕСКИЙ КОНТРОЛЬ',bio:'КУЛЬТУРЫ И ТЕСТОВЫЕ КАМЕРЫ',
 workshop:'СЕРВОПРИВОДЫ И РЕМОНТ',medical:'МОНИТОРИНГ И РЕАБИЛИТАЦИЯ',armoury:'СНАБЖЕНИЕ И КОМПЛЕКТЫ',shop:'ТЕРМИНАЛ ОБМЕНА ЖЕТОНОВ',
 storage:'КАССЕТЫ / ГРУЗОВОЙ МАРШРУТ',archive:'АРТЕФАКТЫ · ЛОКАЛЬНЫЕ КОПИИ',command:'ЛОКАЛЬНЫЙ РЕТРАНСЛЯТОР'
 };
 for(const a of R.rooms){
  const w=a.x1-a.x0,d=a.z1-a.z0,x=(a.x1+a.x0)*.5,z=(a.z1+a.z0)*.5;
  box('base',x,-.128,z,w,.25,d);box('wall',x,a.h+.1,z,w+.14,.20,d+.13);
  stagePts.push([x,a.h-.52,z]);
  for(let u=a.x0+.45;u<a.x1;u+=2.16)box('darkSteel',u,.009,z,.022,.014,d-.04);
  for(let v=a.z0+.45;v<a.z1;v+=2.55)box('darkSteel',x,.009,v,w-.04,.014,.025);
  for(let v=a.z0+.64;v<a.z1;v+=3.92){
   box('dark',x,a.h-.28,v,w,.36,.33);
   box('steel',x,a.h-.48,v,w-.33,.10,.41);
   for(const s of [-1,1]){
    box('ice',x+s*w*.23,a.h-.62,v,w*.26,.16,.69);
    for(let i=0;i<3;i++)box('white',x+s*w*.23,a.h-.708,v+(i-1)*.178,w*.241,.038,.115);
   }
  }
  for(const s of [-1,1]){
   const u=x+s*(w*.5-.51);
   box('steel',u,a.h-.45,z,.17,.16,d);
   box('cyan',u,a.h-.542,z,.075,.030,d-.03);
   box('ice',u,.012,z,.087,.015,d-.27);
  }
  if(a.id==='spine')for(let v=1.5;v>a.z0+.8;v-=1.07)for(const s of [-1,1])box('cyan',s*3.13,.027,v,.11,.041,.37);
 }
 for(const a of R.walls){
  const slash=a.axis==='x',span=slash?a.d:a.w,at=slash?a.z:a.x,show=slash&&Math.abs(a.at)===6.15&&span>1.3;
  if(show){
   box('wall',a.x,.48,a.z,a.w,.96,a.d);box('wall',a.x,a.h*.5+1.25,a.z,a.w,a.h-2.50,a.d);
   box('glass',a.x,1.74,a.z,a.w*.81,1.53,a.d*.99);
  }else box('wall',a.x,a.h*.5,a.z,a.w,a.h,a.d);
  for(const s of [-1,1]){
   const f=(k,u,v,n,w,h,d)=>slash?box(k,a.x+n*s,v,u,d,h,w):box(k,u,v,a.z+n*s,w,h,d);
   f('dark',at,.15,.166,span,.26,.061);f('steel',at,1.05,.184,span,.094,.084);
   f('ice',at,a.h-.66,.17,span,.076,.085);
   for(let v=at-span*.5+.14;v<at+span*.5-.10;v+=1.38){
    f('steel',v,2.13,.17,.062,a.h-.28,.067);
    if(v+.38<at+span*.5-.18){f('ice',v+.43,.56,.18,.76,.49,.07);f('darkSteel',v+.29,.66,.221,.112,.028,.021);}
   }
  }
 }
 for(const a of R.doors){
  const mid=(a.lo+a.hi)*.5,w=a.hi-a.lo,is=a.axis==='x',id=a.id,section=R.rooms.find(q=>q.id===id);
  const f=(k,u,y,v,w,h,d)=>is?box(k,a.at+v,y,u,d,h,w):box(k,u,y,a.at+v,w,h,d);
  f('dark',mid,3.349,0,w+.18,.39,.69);
  f('mint',mid,3.132,0,w*.81,.050,.71);
  for(const s of [-1,1]){
   f('steel',mid+s*(w*.5-.036),1.60,0,.13,3.20,.71);
   f('cyan',mid+s*(w*.5-.104),1.55,.37,.070,1.97,.016);
  }
  if(section&&id!=='hangar'){
   const side=a.at<0?1:-1;
   sign(is?a.at+side*.41:mid,3.965,is?mid:a.at+.41,Math.min(w+.57,6.43),.98,is?side*Math.PI/2:0,section.label.toUpperCase(),cold[id],'#a2e8ef',true);
  }
 }
 sign(0,4.64,5.25,8.35,1.7,0,'МАЯК','НАУЧНО-ИССЛЕДОВАТЕЛЬСКАЯ БАЗА · ГЕНЕЗИС','#99edef',true);
 sign(-7.23,3.55,5.41,4.97,1.14,0,'ПРИЧАЛ 01','ТЯЖЁЛЫЙ МОДУЛЬ · СТАНЦИЯ 07','#a8e7e8',true);
 for(let j=0;j<6;j++){
  const z=4.83-j*7.31;
  box('darkSteel',0,.019,z,5.35,.03,.063);
  for(const a of [-1,1]){
   box('steel',a*5.96,.29,z,.20,.53,.27);
   box(j%3?'mint':'amber',a*5.96,.59,z,.16,.086,.19);
  }
 }
 const extra=decorate({T,R,scene,box,mesh,sign,mat,assets,geo:{cube,cy,ov,p},low,reduced});
 const o=new T.Object3D();
 for(const {k,a} of cache.values()){
  const m=new T.InstancedMesh(cube,mat[k],a.length);m.frustumCulled=false;const bb=new T.Box3();
  a.forEach(([x,y,z,w,h,d,rx,ry,rz],i)=>{
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix();m.setMatrixAt(i,o.matrix);
   const v=Math.max(w,d)*.64;bb.expandByPoint(new T.Vector3(x-v,y-h*.6,z-v));bb.expandByPoint(new T.Vector3(x+v,y+h*.6,z+v));
  });scene.add(m);groupBox.push({m,bb});
 }
 const f=new T.Frustum(),pv=new T.Matrix4();
 function tick(cam,time,data={}){
  cam.updateMatrixWorld();pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);f.setFromProjectionMatrix(pv);
  for(const {m,bb} of groupBox)m.visible=f.intersectsBox(bb);
  const mid=stagePts.reduce((a,b)=>Math.hypot(a[0]-cam.position.x,a[2]-cam.position.z)<Math.hypot(b[0]-cam.position.x,b[2]-cam.position.z)?a:b);accent.position.set(...mid);
  if(!reduced){const j=Math.floor(time*.7);for(const q of screens)if(q.t!==j){q.t=j;q.paint(j);q.a.needsUpdate=true;}}
  extra?.tick?.(time,data);
 }
 return {scene,tick,dispose(){extra?.dispose?.();assets.forEach(x=>x.dispose());}};
}
host.EdenMayakArchitecture={mount};
})(window);
