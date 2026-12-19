/* Expansion of the rift into a cargo shaft, with actual moving pod batches. */
(function(host){
'use strict';
function mount(T,R,doc,{low=false,reduced=false,base}={}){
 const b=base.mount(T,{...R,starts:[]},doc,{low,reduced,finale:true}),scene=b.scene;
 scene.fog=new T.FogExp2(0x28263f,.014);
 const standard=(c,r=.55,m=.35)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),
       light=c=>new T.MeshBasicMaterial({color:c});
 const m={ink:standard(0x1d2336,.54,.67),plate:standard(0x6a7286,.49,.59),rail:standard(0xa0a4b8,.47,.45),
  root:standard(0x413049,.72,.15),roots:standard(0x64425e,.61,.12),purple:light(0xc9a8ec),blue:light(0x8ddcef),amber:light(0xf5c596),warn:light(0xffa4bc),
  glass:new T.MeshPhysicalMaterial({color:0x9ac4d7,opacity:.27,transparent:true,roughness:.27,metalness:.25,depthWrite:false,clearcoat:.6}),
  light:new T.MeshPhysicalMaterial({color:0xb1b5d8,emissive:0x7d57a4,emissiveIntensity:.3,roughness:.48,metalness:.1,opacity:.81,transparent:true,depthWrite:false}),
  patient:standard(0xa8a8b8,.71,.04),skin:standard(0xb58978,.74,.03),ghost:new T.MeshBasicMaterial({color:0x2a233e,transparent:true,opacity:.0,depthWrite:false})};
 const micro=host.Lumen?.surface(T,'alloy',low);
 for(const layer of Object.values(m))if(layer.isMeshStandardMaterial&&!layer.transparent)micro?.apply(layer,.015);
 const unit=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.50,.50,1,low?12:22),ball=new T.SphereGeometry(1,low?10:17,low?7:13),
      coil=new T.TorusGeometry(1,.039,8,low?35:65),oct=new T.IcosahedronGeometry(1,0),temp=new T.Object3D(),bat=new Map(),dials=[];
 function mesh(p,key,g,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const n=new T.Mesh(g,m[key]);p.add(n);n.position.set(x,y,z);n.scale.set(w,h,d);n.rotation.set(rx,ry,rz);return n;
 }
 function inst(k,x,y,z,w,h,d,ry=0,rz=0){
  const a=[k,Math.floor(x/20),Math.floor(z/16)].join('_');if(!bat.has(a))bat.set(a,{k,q:[]});bat.get(a).q.push([x,y,z,w,h,d,ry,rz]);
 }
 function pipe(p,k,at,r,d=22){
  return mesh(p,k,new T.TubeGeometry(new T.CatmullRomCurve3(at.map(v=>new T.Vector3(...v))),low?Math.round(d*.59):d,r,low?6:9,false));
 }
 function sign(x,y,z,w,h,title,small,color='#c5d6e7'){
  const c=doc.createElement('canvas');c.width=640;c.height=192;const g=c.getContext('2d');
  function paint(time,live){
   g.fillStyle=live?'#203444':'#222337';g.fillRect(0,0,640,192);g.lineWidth=4;g.strokeStyle=color;g.strokeRect(4,4,632,184);
   g.fillStyle=color;g.font='bold 39px system-ui';g.fillText(title,35,77,570);g.fillStyle='#d5dae8';g.font='23px system-ui';g.fillText(small,35,130,570);
   for(let j=0;j<20;j++){g.fillStyle=color;g.globalAlpha=.16+.62*Math.sin(time*.49+j*.67)**2;g.fillRect(35+j*26.8,150,17,5);}
   g.globalAlpha=1;
  }
  paint(0,false);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;
  const n=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));n.position.set(x,y,z);scene.add(n);inst('ink',x,y,z-.059,w+.12,h+.12,.103);
  dials.push({t,paint,i:-1});
 }
 // Vault skeleton and perspective strongly different from the exposed ridge.
 for(const side of [-1,1]){
  const x=side*28.5;
  for(let i=0;i<5;i++){
   const z=-19.2-i*8.15,y=R.terrain(x,z);
   inst('ink',x,y+6.6,z,1.63,13.2,1.35);inst('plate',x-side*.804,y+5.9,z,.23,11.4,1.12);
   inst(i%2?'purple':'blue',x-side*.936,y+7.82,z+.25,.055,3.54,.169);
   inst('rail',x-side*1.6,y+12.44,z,3.26,.51,1.21);
   for(let j=0;j<5;j++)inst('plate',x-side*.78,y+2.55+j*.77,z+.64,.33,.127,.10);
  }
  for(const z of [-17.2,-28.3,-40.5,-53.8]){
   const w=17.3;
   pipe(scene,'plate',[[side*29.0,12.85,z],[side*24.95,15.95,z+.41],[side*16.38,18.43,z+.77],[side*9.5,19.41,z+1.12],[0,20.05,z+1.49]],.52,28);
   pipe(scene,'root',[[side*27.8,12.5,z+.49],[side*23.63,14.4,z+.80],[side*14.19,17.4,z+1.18],[side*5.49,18.32,z+1.45]],.38,28);
  }
  for(let z=-68.1;z>=-86.0;z-=3.9){
   inst('plate',side*21.7,3.94,z,.49,7.88,.75);inst('amber',side*21.4,4.76,z,.043,2.26,.45);
  }
  for(let i=0;i<5;i++){const z=-68.5-i*3.07;inst('rail',side*5.25,.134+R.terrain(side*5.25,z),z,.183,.16,2.8);inst('plate',side*4.86,.137+R.terrain(side*4.86,z),z,.093,.142,2.8);}
 }
 for(const s of [-1,1]){
  inst('plate',s*15.0,2.77,-64,18.75,5.51,.64);inst('ink',s*15.0,2.91,-63.61,18.62,3.8,.21);
  for(let i=0;i<8;i++){const x=s*(6.61+i*2.08);inst('rail',x,2.68,-63.39,.143,4.62,.17);inst('purple',x,3.72,-63.29,.061,.55,.055);}
 }
 const collapse=[];
 for(const a of R.crash){
  const p=new T.Group();p.position.set(a.x,R.terrain(a.x,a.z),a.z);scene.add(p);
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.49,z=(i%2-.5)*a.r*.79,h=.23+i*.15;
   mesh(p,i%2?'ink':'plate',oct,x,h,z,.56+i*.04,.29+i*.072,.59,.22,i*1.8,.29);
  }
  const lamp=mesh(p,'warn',coil,0,.142,0,a.r*.75,a.r*.75,1,Math.PI*.50);lamp.visible=false;collapse.push({p,lamp});
 }
 for(const [i,p] of [...R.nodes,R.stage,R.relay,R.sample].entries()){
  const y=R.terrain(p.x,p.z),x=p.x,z=p.z;
  inst('plate',x,y+.10,z,.91,.20,.74);inst('ink',x,y+.58,z,.42,.90,.41);inst('rail',x,y+1.045,z,.73,.11,.61);
  inst(i>=4?'amber':'blue',x,y+1.127,z,.46,.046,.33);
  sign(x,y+2.29,z-.23,3.36,.98,p.label,['ЛЕВЫЙ ОБХОД','ПРАВЫЙ ОБХОД','КОНТУР АТЛАСА','ВХОД В ШАХТУ','ЗАКРЫТЫЕ КАПСУЛЫ','ПОЛЕВОЙ ТЕСТ'][i],i>=4?'#efd4ad':'#ade4e9');
 }
 const gateZ=-84.15,exit=new T.Group();exit.position.set(0,3.9,gateZ);scene.add(exit);
 mesh(exit,'plate',coil,0,0,0,3.12,3.58,2.7);mesh(exit,'purple',coil,0,0,.20,2.98,3.40,1.14);
 for(let i=0;i<18;i++){
  const a=i/18*Math.PI*2;
  mesh(exit,'ink',unit,Math.sin(a)*3.11,Math.cos(a)*3.57,.14,.53,.63,.40,0,0,-a);
  mesh(exit,'blue',unit,Math.sin(a)*2.97,Math.cos(a)*3.40,.33,.38,.071,.047,0,0,-a);
 }
 const voidMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{time:{value:0},gain:{value:.41}},vertexShader:`varying vec2 eUv;void main(){eUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 eUv;uniform float time;uniform float gain;
  void main(){vec2 p=eUv-.5;float r=length(p)*2.0,a=atan(p.y,p.x);float q=.5+.5*sin(a*8.+r*22.-time*2.7+sin(a*4.-time)*.8);
   float q2=.5+.5*cos(r*29.+cos(a*5.)*2.+time*1.46);vec3 c=mix(vec3(.089,.146,.31),vec3(.69,.48,.91),q*q2*.66+pow(r,6.)*.53);
   gl_FragColor=vec4(c,(1.-smoothstep(.866,1.,r))*gain);
   #include <encodings_fragment>
  }`});
 const portal=new T.Mesh(new T.PlaneGeometry(6.11,6.83),voidMat);portal.position.z=.29;exit.add(portal);
 sign(0,8.35,gateZ+.54,4.69,.99,'ОБРАТНЫЙ ПЕРЕХОД','СТЫКОВОЧНОЕ ПОЛЕ · КАНАЛ МАЯКА','#c7b2f3');
 const carriers=[];
 for(let i=0;i<10;i++){
  const p=new T.Group();scene.add(p);p.rotation.x=Math.PI*.5;const pods=p;
  mesh(pods,'ink',cyl,0,.16,0,1.69,.24,1.69);
  mesh(pods,'plate',cyl,0,.34,0,1.54,.14,1.54);
  mesh(pods,'glass',cyl,0,1.36,0,1.48,1.97,1.48).renderOrder=4;
  mesh(pods,'plate',cyl,0,2.40,0,1.63,.18,1.63);
  mesh(pods,'purple',coil,0,2.287,0,.759,.758,.703,Math.PI*.50);
  mesh(pods,'blue',unit,.602,1.55,-.4,.109,.72,.07);
  mesh(pods,'patient',ball,0,1.34,.04,.235,.435,.151);
  mesh(pods,'skin',ball,0,1.886,.086,.146,.168,.135);
  for(const s of [-1,1]){
   mesh(pods,'rail',unit,s*.65,1.36,-.35,.105,1.87,.11);
   mesh(pods,'patient',ball,s*.137,.812,.035,.086,.403,.092);
  }
  carriers.push(p);
 }
 const shade=new T.Group();scene.add(shade);
 mesh(shade,'ghost',ball,0,10.4,-5.7,7.1,13.7,6.1);
 mesh(shade,'ghost',ball,1.1,20.2,-5.8,3.6,6.5,4.7);
 for(const a of [-1,1])for(let i=0;i<3;i++)
  pipe(shade,'ghost',[[a*4.2,12.6+i*2,-5.7],[a*8.5,12.2+i*3,-5.9],[a*13.4,6.7+i*2.0,-6.7],[a*18.6,3.4+i*1.1,-7.2]],1.37,27);
 shade.position.set(-23,2,gateZ-2.02);
 for(const {k,q} of bat.values()){
  const a=new T.InstancedMesh(unit,m[k],q.length);scene.add(a);
  q.forEach(([x,y,z,w,h,d,ry,rz],i)=>{temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,ry,rz);temp.updateMatrix();a.setMatrixAt(i,temp.matrix);});
  a.instanceMatrix.needsUpdate=true;a.computeBoundingSphere?.();
 }
 function tick(v,state){
  const t=v.clock;b.tick(v,state.cleared);
  voidMat.uniforms.time.value=reduced?0:t;voidMat.uniforms.gain.value=state.groups===3?.92:v.batch?.69:.29;
  for(const a of collapse){a.p.visible=state.cleared>=1;a.lamp.visible=state.cleared===1||state.cleared===2;a.lamp.position.y=.23+(reduced?0:Math.sin(t*3.05)*.07);}
  const batch=v.batch;
  for(const [i,p] of carriers.entries()){
   const xSide=i%2?-1:1,band=i>>1,u=batch?Math.max(0,Math.min(1,(batch.progress-i*.044)/.63)):0;
   p.visible=!!batch&&batch.progress>i*.044&&u<1;
   if(p.visible){
    const ease=u*u*(3-2*u);
    p.position.set(xSide*(7.9+band*1.51)*(1-ease),.76+Math.sin(u*Math.PI)*.41,-69.19+band*.77-ease*(16.8+band*.77));
    p.rotation.set(Math.PI*.5,0,xSide*(1-ease)*.14);
   }
  }
  shade.visible=v.shadow>0; shade.position.x=22-44*(v.shadow/4.3);
  m.ghost.opacity=v.shadow>0?Math.min(.53,(4.3-v.shadow)*.41,v.shadow*.43):0;
  for(const d of dials){const i=Math.floor(t*4);if(i!==d.i){d.i=i;d.paint(t,state.cleared===3||v.exposed);d.t.needsUpdate=true;}}
 }
 return {scene,tick};
}
const api={mount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenEvacuationArt=api;
})(typeof globalThis==='undefined'?window:globalThis);
