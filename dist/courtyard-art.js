/* Earth / first research court. Visuals only: do not move the station, walls or interactives. */
(function(host){
'use strict';
function build(T,scene,doc,{still=false,registerLight}={}){
 const root=new T.Group();root.name='earth-room04-research-court';scene.add(root);
 const resources=[],hold=o=>(resources.push(o),o);
 const B=hold(new T.BoxGeometry(1,1,1)),P=hold(new T.PlaneGeometry(1,1)),C=hold(new T.CylinderGeometry(1,1,1,14));
 const cv=(w,h=w)=>{const c=doc.createElement('canvas');c.width=w;c.height=h;return c;};
 const tex=(c,srgb=true)=>{const m=hold(new T.CanvasTexture(c));if(srgb)m.encoding=T.sRGBEncoding;m.anisotropy=4;return m;};
 const M=(color,roughness,metalness,glow=0)=>hold(new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:glow}));
 const coal=M(0x202833,.88,.08),steel=M(0x617078,.45,.51),rust=M(0x775545,.55,.42),concrete=M(0x686665,.88,.07),dark=M(0x28353c,.76,.28);
 const ash=M(0x685b52,.72,.15),cream=M(0xb8b4a4,.52,.26),warm=M(0xe5a35e,.47,.1,.88),cyan=M(0x89cacc,.33,.22,.87),moss=M(0x405843,.83,.04);
 const batches=new Map(),pose=new T.Object3D();
 function inst(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const id=g.id+':'+m.id;
  if(!batches.has(id))batches.set(id,{g,m,details:[]});batches.get(id).details.push([x,y,z,w,h,d,rx,ry,rz]);
 }
 const box=(m,...p)=>inst(B,m,...p);
 function put(name,g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const o=new T.Mesh(g,m);o.name=name;o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);root.add(o);return o;
 }
 let seed=2419;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const slab=cv(512),elev=cv(512),c=slab.getContext('2d'),e=elev.getContext('2d');
 c.fillStyle='#575959';c.fillRect(0,0,512,512);e.fillStyle='#888';e.fillRect(0,0,512,512);
 for(let i=0;i<12500;i++){
  const x=rng()*512,y=rng()*512,w=.55+rng()*4;
  c.fillStyle=i%5?'#bbc2bb1a':'#16182070';c.fillRect(x,y,w,.6+rng()*1.65);
  e.fillStyle=i%5?'#ababab':'#6a6a6a';e.fillRect(x,y,w,.67);
 }
 for(let n=0;n<38;n++){
  const x=rng()*512,y=rng()*512,r=20+rng()*70,d=c.createRadialGradient(x,y,2,x,y,r);
  d.addColorStop(0,n%2?'#20212069':'#9c887053');d.addColorStop(1,'#31343700');
  c.fillStyle=d;c.fillRect(x-r,y-r,r*2,r*2);
 }
 for(let j=0;j<6;j++){
  const path=[[rng()*512,rng()*512]];
  for(let i=0;i<11;i++){const [x,y]=path.at(-1);path.push([x+(rng()-.52)*33,y+(rng()-.22)*24]);}
  for(const [k,col,w] of [[c,'#2b3030b5',1.1],[e,'#585858',1.3]]){
   k.beginPath();path.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.strokeStyle=col;k.lineWidth=w;k.stroke();
  }
 }
 c.strokeStyle='#2b3235';c.lineWidth=8;c.strokeRect(4,4,504,504);e.strokeStyle='#494949';e.lineWidth=8;e.strokeRect(4,4,504,504);
 const slabMap=tex(slab),heightMap=tex(elev,false),yard=M(0x9a9d91,.73,.18);yard.map=slabMap;
 for(let xi=-2;xi<=2;xi++)for(let zi=-2;zi<=2;zi++){
  const x=xi*3.44,z=zi*4.42;
  put('court-cracked-slab',P,yard,x,.013+(xi+2)*.00007,z,3.39,4.38,1,-Math.PI/2,0,((xi+zi)%2)*Math.PI);
 }
 // Opposite laboratories keep their entrances open; strengthen the contrast at their edges.
 for(const s of [-1,1]){
  box(s>0?cream:ash,s*8.72,3.68,-4.3,.45,.31,13.64);
  for(const z of [-10.45,-7.78,-5.08,2.32,4.55,6.75]){
   box(coal,s*8.66,1.82,z,.20,3.61,.63);
   box(s>0?steel:rust,s*8.53,1.84,z,.12,3.36,.43);
   box(s>0?cyan:warm,s*8.453,2.82,z,.083,.54,.14);
   box(ash,s*8.48,.16,z,.29,.31,.77);
  }
  const left=-3.85,right=.72;
  for(const zz of [left,right]){
   box(coal,s*8.56,1.85,zz,.39,3.74,.42);
   box(steel,s*8.315,1.75,zz,.13,3.38,.36);
   box(s>0?cyan:warm,s*8.222,1.81,zz,.053,2.46,.092);
  }
  box(s>0?cream:rust,s*8.28,3.55,-1.56,1.27,.30,4.72);
  box(coal,s*8.30,3.365,-1.56,1.14,.094,4.63);
  box(s>0?cyan:warm,s*8.30,3.297,-1.56,.72,.048,4.01);
  for(const z of [-7.42,-6.07,3.55,5.3]){
   inst(C,steel,s*8.29,3.07,z,.054,1.26,.054,Math.PI*.5);
   inst(C,rust,s*8.22,3.23,z,.032,1.49,.035,Math.PI*.5);
  }
  for(let i=0;i<10;i++){
   const z=-10.45+i*2.16;
   box(dark,s*6.74,.023,z,.64,.035,.82);
   for(let k=0;k<5;k++)box(steel,s*6.74,.048,z-.31+k*.153,.52,.022,.032);
  }
 }
 // Mount the original flood fixtures on an actual overhead truss instead of letting them float.
 box(coal,0,4.10,0,18.1,.42,1.19);
 box(steel,0,3.91,.48,17.96,.165,.16);
 box(steel,0,3.91,-.49,17.96,.165,.16);
 for(const side of [-1,1]){
  box(steel,side*8.67,3.91,0,.28,.58,1.30);
  box(rust,side*7.89,3.89,0,1.46,.16,.14,0,0,side*.36);
  for(let i=0;i<5;i++){
   box(coal,side*(1.24+i*1.38),3.97,.02,1.28,.16,.17,0,(i%2?1:-1)*.39);
   box(ash,side*(1.24+i*1.38),4.30,.50,.09,.18,.14);
  }
 }
 for(const x of [-8,0,8]){
  box(coal,x,3.94,0,3.37,.14,.54);
  box(steel,x,3.867,0,3.12,.055,.51);
 }
 for(const x of [-3.8,3.8]){
  box(coal,x,4.55,.41,.13,.67,.13);
  box(steel,x,4.92,.41,.11,.16,.13);
  box(x<0?warm:cyan,x,5.01,.41,.11,.056,.11);
 }
 // Shipping gantry suspended above the route to the power relay, never in the walking plane.
 for(const x of [-4.16,4.16]){
  box(coal,x,1.78,-11.29,.49,3.52,.64);
  box(rust,x,2.03,-10.96,.28,2.92,.13);
  box(warm,x,2.11,-10.866,.094,1.54,.056);
 }
 box(coal,0,3.72,-11.19,9.10,.47,.69);box(steel,0,3.49,-10.95,8.70,.10,.31);
 box(warm,0,3.414,-10.93,2.7,.042,.16);
 // Sparse grass in slab joins; this is a compact, batched, fully solid mesh.
 const leaf=hold(new T.BufferGeometry());
 leaf.setAttribute('position',new T.Float32BufferAttribute([-.052,0,0,.052,0,0,.042,.34,.13,-.014,.26,.06,0,.54,.28],3));
 leaf.setIndex([0,1,2,0,2,3,3,2,4]);leaf.computeVertexNormals();moss.side=T.DoubleSide;
 for(let n=0;n<86;n++){
  const side=n%2?1:-1,x=side*(6.15+rng()*1.92),z=-10.26+rng()*20.72,k=.11+rng()*.65;
  inst(leaf,moss,x,.012,z,k,k,k,0,rng()*Math.PI*2);
 }
 function sign(name,hint,tint,x,y,z,w,heading){
  const a=cv(640,152),s=a.getContext('2d');s.fillStyle='#0c171c';s.fillRect(0,0,640,152);
  s.fillStyle=tint;s.fillRect(12,12,8,130);
  s.font='600 19px monospace';s.fillStyle='#a6b9b2';s.fillText('ПОЛЕВАЯ СТАНЦИЯ / 2089',42,39);
  s.fillStyle='#e7eee3';s.font='bold 40px sans-serif';s.fillText(name,42,86,565);
  s.fillStyle=tint;s.font='700 19px sans-serif';s.fillText(hint,42,125,565);
  return put('court-wayfinding',P,hold(new T.MeshBasicMaterial({map:tex(a)})),x,y,z,w,w*.2375,1,0,heading);
 }
 sign('БИОЛОГИЯ / A','← ЗАПАДНЫЙ ОТСЕК','#e7a76a',-8.12,2.97,1.30,2.48,.65);
 sign('ХИМИЯ / B','ВОСТОЧНЫЙ ОТСЕК →','#9ce4e3',8.12,2.97,1.30,2.48,-.65);
 sign('ЭНЕРГОУЗЕЛ','ПРОХОД В ГОРОД','#e5ac71',0,3.10,-10.79,2.8,0);
 const damp=hold(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock:{value:0},shine:{value:.85}},
  vertexShader:'varying vec2 p;varying vec3 at;void main(){p=uv;at=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(at,1.0);}',
  fragmentShader:`varying vec2 p;varying vec3 at;uniform float clock;uniform float shine;void main(){
   vec2 q=(p-.5)*vec2(1.,1.3);float wet=1.-smoothstep(.24,.53,length(q)+.02*sin(p.y*33.)+.02*sin(p.x*52.));
   vec3 d=normalize(cameraPosition-at);float fresnel=pow(clamp(1.-abs(d.y),0.,1.),3.);
   float ring=pow(max(0.,.5+.5*sin(length(vec2(p.x*.8,p.y)-vec2(.45,.64))*95.-clock*3.1)),14.);
   float reflection=pow(max(0.,sin(p.y*29.+.25*sin(p.x*12.+clock*.73))),12.);
   gl_FragColor=vec4(.42,.48,.49,wet*(.02+fresnel*.21+shine*(ring*.028+reflection*.085)));
  }`}));
 // Reflective patches use an inexpensive world-space shader.
 const water=[];
 for(const [x,z,w,d] of [[-4.38,7.6,2.2,4.4],[5.28,3.8,3.4,3.31],[-3.32,-4.4,2.2,2.68],[1.6,-8.8,3.2,3.5]]){
  water.push(put('court-wet-patch',P,damp,x,.021,z,w,d,1,-Math.PI/2));
 }
 for(const {g,m,details} of batches.values()){
  const mod=hold(new T.InstancedMesh(g,m,details.length));mod.frustumCulled=false;root.add(mod);
  details.forEach(([x,y,z,w,h,d,a,b,r],i)=>{pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(a,b,r);pose.updateMatrix();mod.setMatrixAt(i,pose.matrix);});
 }
 registerLight?.(-7.12,2.8,1.22,0xe9ae77,1.18,8);registerLight?.(7.13,2.9,1.22,0x7fd7ed,1.16,8);
 registerLight?.(0,3.12,-10.2,0xea8c54,1.08,7);
 let prev;
 function tick(now,quality,camera){
  root.visible=!camera||camera.position.z>-16&&camera.position.z<24;
  if(prev!==quality){
   prev=quality;yard.bumpMap=quality==='low'?null:heightMap;yard.bumpScale=quality==='high'?.042:.027;yard.needsUpdate=true;
   damp.uniforms.shine.value=quality==='high'?1:quality==='medium'?.64:0;
   water.forEach((p,i)=>p.visible=quality!=='low'||i<2);
  }
  damp.uniforms.clock.value=still||quality==='low'?0:now*.001;
 }
 tick(0,'medium',{position:{z:32}});
 return {root,tick,dispose(){scene.remove(root);for(const v of resources)v.dispose?.();}};
}
host.EdenCourtyardArt={build};
})(window);
