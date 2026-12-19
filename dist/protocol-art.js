/* ПРОТОКОЛ • Original surfaces. All procedural maps are linear data.
   Height and slope come from the same periodic field as the roughness. */
(function(host){
'use strict';
function maps(T,keep,stone=false,n=256){
 let seed=stone?311:210;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const v=new Float32Array(n*n),shade=new Uint8Array(n*n*4),normal=new Uint8Array(n*n*4);
 const index=(x,y)=>(x&(n-1))+n*(y&(n-1)),fade=t=>t*t*(3-2*t);
 for(let m=4;m<=n;m*=2){
  const grid=Float32Array.from({length:m*m},rand),at=(x,y)=>grid[x%m+m*(y%m)];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const a=x*m/n,b=y*m/n,i=a|0,j=b|0,u=fade(a-i),w=fade(b-j);
   const p=at(i,j)*(1-u)+at(i+1,j)*u,q=at(i,j+1)*(1-u)+at(i+1,j+1)*u;
   v[index(x,y)]+=((p+(q-p)*w)-.5)*Math.pow(4/m,stone?.55:.75);
  }
 }
 if(!stone)for(let k=0;k<n*.72;k++){
  const x=rand()*n,y=rand()*n,s=rand()-.5,len=4+rand()*n*.21;
  for(let j=0;j<len;j++)v[index(x+j,y+s*j)]-=.26*Math.sin(Math.PI*j/len);
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=index(x,y),k=i*4,t=v[i],d=stone?3.5:1.55;
  const dx=(v[index(x-1,y)]-v[index(x+1,y)])*d,dy=(v[index(x,y-1)]-v[index(x,y+1)])*d;
  const f=127/Math.hypot(dx,dy,1);
  normal.set([128+dx*f,128+dy*f,128+f,255],k);
  shade.set([Math.max(0,Math.min(255,195+65*t)),Math.max(36,Math.min(255,186+t*119)),230,255],k);
 }
 function data(values){
  const map=keep(new T.DataTexture(values,n,n,T.RGBAFormat));
  map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;
  return map;
 }
 const bump=data(normal),rough=data(shade);
 return {bump,rough,apply(m,strength=.44){
  m.normalMap=bump;m.normalScale.setScalar(strength);m.roughnessMap=rough;
  return m;
 }};
}
// Geological layers share the existing height function and collision envelopes.
function climate(T,scene,R,ground,stone,{warm,low,reduced,comfort={}}){
 const field=maps(T,x=>x,true,low||comfort.smallMaps?128:256),clock={value:0},height=R.height||R.terrain;
 const fog=warm?0xb7ae9f:0x556c87;
 scene.fog=new T.FogExp2(fog,warm?.0056:.012);scene.background=new T.Color(fog);
 if(comfort.thinFog)scene.fog.density*=.68;
 const sun=scene.children.find(o=>o.isDirectionalLight),ambient=scene.children.find(o=>o.isHemisphereLight);
 sun.color.setHex(warm?0xffdeac:0xaccfff);sun.intensity=warm?1.56:1.04;
 sun.position.set(warm?32:-24,warm?23:33,-65);
 ambient.color.setHex(warm?0xbbd8ed:0x92aecb);ambient.groundColor.setHex(warm?0x423930:0x282433);ambient.intensity=warm?.49:.47;
 const edge=scene.children.filter(o=>o.isDirectionalLight)[1];
 edge.color.setHex(warm?0xacb7c8:0x8c879c);edge.intensity=.23;
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{clock},defines:{DAY:warm?1:0,OCT:low?3:5},
 vertexShader:`varying vec3 ray;
 void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
 fragmentShader:`varying vec3 ray;uniform float clock;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float grain(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
 }
 float layer(vec2 p){
  float n=0.,w=.55;
  for(int j=0;j<OCT;j++){n+=grain(p)*w;p=mat2(1.63,-1.34,1.34,1.63)*p+13.8;w*=.49;}
  return n;
 }
 void main(){
  vec3 d=normalize(ray);float y=clamp(d.y,0.,1.);
  vec2 p=d.xz/(y+.095)+vec2(clock*.013,.002*clock);
  float n=layer(p*1.56+layer(p*.66)),h=exp(-y*4.8);
  #if DAY==1
   float sun=length(d-normalize(vec3(.48,.36,-1.)));
   vec3 c=mix(vec3(.038,.105,.18),vec3(.79,.71,.58),h);
   float cloud=smoothstep(.22,.71,n);
   c=mix(c,mix(vec3(.085,.12,.17),vec3(.36,.43,.48),n),cloud*.86);
   float beam=layer(vec2(d.x*14.+d.y*9.,d.y*.32)+clock*.006);
   c+=vec3(.51,.32,.13)*pow(beam,2.)*exp(-sun*4.);
   c+=vec3(1.,.72,.35)*(.06*smoothstep(.22,.86,n)+1.84*exp(-sun*4.6)*(1.-n)+2.7*exp(-sun*36.));
   float orbit=length(d-normalize(vec3(-.44,.37,-.84)));
   vec3 planet=vec3(.56,.59,.63)*(.85+.13*sin(d.y*197.+n*9.));
   c=mix(c,planet,(1.-smoothstep(.163,.168,orbit))*.56);
   c+=vec3(.39,.21,.08)*exp(-abs(orbit-.166)*158.);
   c=mix(c,vec3(.64,.59,.53),.53*exp(-y*12.));
  #else
   float sun=length(d-normalize(vec3(-.29,.49,-1.)));
   vec3 c=mix(vec3(.015,.029,.063),vec3(.121,.174,.26),h);
   c+=vec3(.48,.69,.97)*(.16+.96*exp(-sun*3.1))*(1.-smoothstep(.21,.76,n));
   c*=1.-.61*smoothstep(.38,.72,n);
   c+=vec3(.28,.49,.79)*pow(max(0.,sin(clock*.26)),36.)*.12;
  #endif
  gl_FragColor=vec4(c,1.);
  #include <encodings_fragment>
 }`});
 const sky=new T.Mesh(new T.SphereGeometry(10,24,16),skyMat);sky.name='protocol-sky';sky.frustumCulled=false;sky.renderOrder=10000;scene.add(sky);
 const g=ground.geometry,p=g.attributes.position,uv=g.attributes.uv,cl=g.attributes.color;
 const obstacles=warm?R.boulders:R.props.map(q=>[q.x,q.z,q.w*.58,q.d/q.w]);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);let shadow=1;
  for(const [a,b,r,k] of obstacles){
   const u=(x-a)/r,v=(z-b)/(k*r);
   shadow=Math.min(shadow,.27+.73*T.MathUtils.smoothstep(u*u+v*v,.4,2.24));
  }
  uv.setXY(i,x*.185,z*.185);
  const t=(.42*cl.getX(i)+.58*cl.getZ(i))*shadow;
  cl.setXYZ(i,t*(warm?.48:.181),t*(warm?.38:.198),t*(warm?.31:.246));
 }
 const m=ground.material;
 const strataMap=host.Lumen?.surface(T,'stone',low||comfort.smallMaps);
 ground.receiveShadow=true;
 if(!low&&!comfort.contactOnly){
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-45,right:45,bottom:-45,top:45,near:.5,far:190});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.068;sun.shadow.bias=-.00038;
  scene.add(sun.target);
 }
 for(const material of stone)strataMap?.apply(material,.15);

 field.apply(m,warm?.86:1.12);m.roughness=warm?.89:.74;m.metalness=warm?.13:.26;
 const prev=m.onBeforeCompile;
 m.customProgramCacheKey=()=>warm?'valley-1':'ridge-1';
 m.onBeforeCompile=function(s,r){
  prev.call(this,s,r);s.uniforms.pTime=clock;
  s.fragmentShader='uniform float pTime;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec2 worldUV=vUv;
   float bed=texture2D(roughnessMap,worldUV*.27).g;
   float water=(1.-smoothstep(.48,.73,bed))*${warm?'.37':'.79'};
   float strata=texture2D(roughnessMap,worldUV*3.72).g;
   roughnessFactor=mix(roughnessFactor,.21+.12*strata,water);
   diffuseColor.rgb*=mix(.41,1.23,smoothstep(.32,.93,strata))*(1.-.47*water);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec2 rip=texture2D(normalMap,worldUV*vec2(1.6,4.2)+pTime*vec2(.007,.019)).xy-.5;
   vec3 upP=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));
   normal=normalize(mix(normal,upP,water*.85)+water*vec3(rip*.14,0.));
  `).replace('#include <tonemapping_fragment>',`
   vec3 spec=reflect(-normalize(vViewPosition),normal);
   vec3 skyP=normalize(mat3(viewMatrix)*vec3(${warm?'.48,.36':'-.29,.49'},-1.));
   float fres=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   gl_FragColor.rgb+=${warm?'vec3(1.,.55,.19)':'vec3(.31,.53,.85)'}*water*(.38*fres+pow(max(0.,dot(spec,skyP)),51.)*.72);
   #include <tonemapping_fragment>
  `);
 };
 let seed=18713;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const basalt=field.apply(new T.MeshStandardMaterial({roughness:.89,metalness:.09,vertexColors:true,side:T.DoubleSide}),.94);
 const rockTint=warm?new T.Color(.171,.109,.074):new T.Color(.062,.075,.105);
 for(const mat of stone){field.apply(mat,.89);if(strataMap)mat.roughnessMap=strataMap.texture;mat.color.copy(rockTint);mat.roughness=warm?.86:.72}
 // Uneven bedding planes and longitudinal fractures, in one mesh per ridge.
 function ridge(name,build){
  const xyz=[],index=[],uv=[],rgb=[];
  function layer(center,radial,axis,rx,rz,length,phase,first,lum){
   const count=low?8:13;
   for(let j=0;j<=count;j++){
    const a=2*Math.PI*j/count,f=1+.14*Math.sin(a*3+phase)+.088*Math.sin(a*5+length*.31+phase);
    const v=center.clone().addScaledVector(radial,rx*f*Math.cos(a)).addScaledVector(axis,rz*f*Math.sin(a));
    v.y+=rx*.055*Math.sin(a*4+length*.18+phase);
    const i=xyz.length/3,level=lum*(.94+.18*Math.cos(3*a+phase));
    xyz.push(v.x,v.y,v.z);uv.push(j*3/count,length*.16);
    rgb.push(rockTint.r*level,rockTint.g*level,rockTint.b*level);
    if(!first&&j){const k=i-count-1;index.push(k-1,i-1,k,k,i-1,i)}
   }
  }
  const X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1);
  function peak(x,z,r,h,lean,y=-5){
   const phase=rand()*6.28,n=low?5:10;
   for(let i=0;i<=n;i++){
    const t=i/n,w=r*(1-.63*t+.12*Math.sin(i+phase)),center=new T.Vector3(x+lean*t*t,y+t*h,z+Math.sin(phase)*t*r*.59);
    layer(center,X,Z,w,w*.86,t*h,phase,!i,.63+t*.51);
    if(i>0&&i<n&&!low)layer(center.clone().addScaledVector(new T.Vector3(0,1,0),.19),X,Z,w*.93,w*.78,t*h+.19,phase,false,.36+t*.28);
    if(i===n)layer(center.clone().addScaledVector(new T.Vector3(0,1,0),r*.32),X,Z,.02,.02,t*h+1,phase,false,1.32);
   }
  }
  build(peak,layer,Z);
  const geo=new T.BufferGeometry();
  for(const [k,a,d] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(k,new T.Float32BufferAttribute(a,d));
  geo.setIndex(index);geo.computeVertexNormals();
  const o=new T.Mesh(geo,basalt);o.name=name;o.castShadow=o.receiveShadow=!low;scene.add(o);
 }
 for(const sign of [-1,1])ridge('protocol-escarpment',peak=>{
  for(let i=0;i<(low?20:35);i++){
   const h=12+rand()*39,r=3+rand()*7;
   peak(sign*((warm?78:54)+rand()*12),18-rand()*(warm?169:125),r,h,sign*(rand()-.5)*8);
   peak(sign*rand()*(warm?81:55),(warm?-142:-97)-rand()*16,r*.75,h,sign*rand()*5);
  }
 });
 ridge('protocol-crown',(peak,layer,Z)=>{
  if(warm){
   for(const [x,z,r,k,h] of R.boulders){
    for(let i=-1;i<=1;i++)peak(x+i*r*.35,z,.43*r,h*(i===0?2.36:1.62),i*r*.44,height(x,z)-1.4);
   }
   for(const sign of [-1,1])for(let i=0;i<5;i++)peak(4+sign*(6+i*3),-121-i*2,3.8,56-i*6,-sign*3);
  }else{
   // Roots stay beyond the two sides of the playable compound.
   for(let j=0;j<3;j++){
    const radius=46+j*3,z=-30-j*4;
    for(let k=0;k<=54;k++){
     const a=k*Math.PI/54,u=Math.cos(a),v=Math.sin(a),w=(3.47-j*.72)*(1+.18*Math.sin(a*17+j));
     layer(new T.Vector3(radius*u+v*5,-3+v*(25+j*5),z+u*5),new T.Vector3(u,v,0),Z,w,w*.82,k*2,2+j,!k,k%4===0?.68:1.13);
    }
   }
   for(const q of R.props)if(q.kind==='rock')peak(q.x,q.z,q.w*.33,q.h,.55,height(q.x,q.z)-1.1);
  }
 });
 // Hanging fragments grow down from the arch, entirely above the courtyard.
 if(!warm)ridge('protocol-arch-faults',(peak,layer,Z)=>{
  for(let i=0;i<34;i++){
   const a=.39+rand()*2.36,u=Math.cos(a),v=Math.sin(a),w=.38+rand()*1.25;
   for(let j=0;j<=5;j++){
    const t=j/5;
    layer(new T.Vector3(46*u+v*5+t,-3+v*25-(1-t)*w*5,-30+u*5+rand()*.31),new T.Vector3(1,0,0),Z,.03+w*t,w*t,j*1.1,a,!j,.54+rand()*.52);
   }
  }
 });
 const ember=new T.MeshBasicMaterial({color:warm?0xffad48:0xff5221});
 for(const sign of [-1,1]){
  const points=[];
  for(let j=0;j<16;j++){
   const t=j/15;
   points.push(new T.Vector3(warm?4+sign*(6-3*t*t)+rand()*.64:46*sign*Math.cos(.59*t)+5*Math.sin(.59*t)+rand()*.52,
    warm?41*t:25*Math.sin(.59*t),warm?-117:-26+sign*5));
  }
  const seam=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),32,.12,5),ember);scene.add(seam);
 }
 // Instanced debris hugs terrain. No boulders or walls added in navigable space.
 strataMap?.apply(basalt,.22);
 const chip=new T.DodecahedronGeometry(1,0),count=low?420:1400;
 const chips=new T.InstancedMesh(chip,new T.MeshStandardMaterial({color:warm?0x493525:0x242830,roughness:.74}),count);
 const ob=new T.Object3D();
 for(let i=0;i<count;i++){
  const x=(rand()-.5)*(warm?85:36),z=18-rand()*(warm?123:23),a=(warm&&R.trail(x,z)<1.9?.32:1)*(.024+.197*Math.pow(rand(),3));
  ob.position.set(x,height(x,z)-.023,z);ob.scale.set(a,a*.45,a*1.33);ob.rotation.set(rand()*.36,rand()*6,rand()*.4);ob.updateMatrix();chips.setMatrixAt(i,ob.matrix);
 }
 chips.name='protocol-shale';chips.frustumCulled=false;scene.add(chips);
 const dustG=new T.BufferGeometry(),dots=[];
 for(let i=0;i<(low?110:420);i++)dots.push((rand()-.5)*60,rand()*10,20-rand()*(warm?130:55));
 dustG.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 const dust=new T.Points(dustG,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock},
 vertexShader:`uniform float clock;varying float alpha;
 void main(){
 float age=fract(position.y*.1+clock*.091);
 vec3 p=position+vec3(3.2*sin(age*4.+position.z),age*2.,.61*age);
 vec4 v=modelViewMatrix*vec4(p,1.);
 alpha=sin(age*3.14159)*smoothstep(1.,4.,-v.z)*(1.-smoothstep(18.,50.,-v.z));
 gl_Position=projectionMatrix*v;gl_PointSize=clamp(23./max(1.,-v.z),1.,4.);}`,
 fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(${warm?'1.,.71,.32':'.82,.90,1.'},.54*alpha*(1.-smoothstep(.08,.51,length(gl_PointCoord-.5))));}`}));
 if(comfort.lessDust)dustG.setDrawRange(0,low?28:105);
 dust.name='protocol-drift';scene.add(dust);
 const origin=sun.position.clone();
 return (t,camera)=>{
  clock.value=reduced?0:t;
  if(sun.castShadow&&camera){
   const p=camera.position;
   sun.target.position.set(Math.round(p.x/3)*3,0,Math.round(p.z/3)*3-12);
   sun.position.copy(origin).add(sun.target.position);
  }
 };
}
host.ProtocolArt={maps,climate};
})(typeof window==='undefined'?globalThis:window);
