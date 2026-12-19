/* The other world: mineral basins, floating land masses, bioluminescent reed beds and silent animals. */
(function(host){
'use strict';
function mount(T,R,{low=false,reduced=false}={}){
 const scene=new T.Scene(),fog=new T.FogExp2(0x30264b,.0096);scene.background=new T.Color(0x221b45);scene.fog=fog;
 const hemi=new T.HemisphereLight(0xb9c6f7,0x42304a,.79),key=new T.DirectionalLight(0xc9bbfa,.95);key.position.set(-38,49,-109);scene.add(hemi,key);
 const blue=new T.DirectionalLight(0x607ebe,.44);blue.position.set(45,12,25);scene.add(blue);
 const glow=(c,b=.42,r=.42)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:b,roughness:r,metalness:.18});
 const dark=(c,r=.68)=>new T.MeshStandardMaterial({color:c,roughness:r});
 const shaderSky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{time:{value:0}},vertexShader:`
  varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
  varying vec3 v;uniform float time;
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
  void main(){vec3 d=normalize(v);float h=clamp(.19+1.12*d.y,0.,1.);
  vec3 c=mix(vec3(.24,.18,.36),vec3(.039,.032,.14),h);
  vec2 q=vec2(atan(d.x,-d.z),d.y);float clouds=noise(vec2(q.x*2.7,q.y*8.)+vec2(time*.013,0.))*.66+noise(q*17.)*.34;
  c+=mix(vec3(.21,.089,.29),vec3(.045,.15,.25),smoothstep(.15,.83,clouds))*clouds*(1.-h)*.60;
  float band=exp(-abs(q.y-.29-.11*sin(q.x*1.6)-.028*sin(q.x*9.))*13.);
  c=mix(c,vec3(.17,.34,.44),band*clouds*.51);vec2 st=q*180.;c+=step(.994,hash(floor(st)))*exp(-23.*distance(fract(st),vec2(.5)))*max(0.,h)*1.5;
  float planet=acos(clamp(dot(normalize(vec3(-.44,.37,-.84)),d),-1.,1.));float disc=1.-smoothstep(.168,.171,planet);
  vec3 sphere=mix(vec3(.089,.12,.31),vec3(.49,.49,.79),clamp(.5+(d.x+.44)*3.1+(d.y-.37)*1.62,0.,1.));
  sphere+=.07*noise(q*42.)+.025*sin(q.y*245.+5.*noise(q*19.));c=mix(c,sphere,disc*.87);c+=exp(-abs(planet-.171)*73.)*.11;
  gl_FragColor=vec4(c,1.);
  #include <encodings_fragment>
 }`});
 const sky=new T.Mesh(new T.SphereGeometry(195,40,28),shaderSky);sky.renderOrder=-10;scene.add(sky);
 const ground=new T.PlaneGeometry(R.bounds.x1-R.bounds.x0+40,R.bounds.z1-R.bounds.z0+40,low?121:163,low?139:184);ground.rotateX(-Math.PI/2);
 ground.translate((R.bounds.x0+R.bounds.x1)*.5,0,(R.bounds.z0+R.bounds.z1)*.5);
 const pos=ground.getAttribute('position'),cols=new Float32Array(pos.count*3),c=new T.Color(),
  moss=new T.Color(0x2d6872),loColor=new T.Color(0x584966),bare=new T.Color(0x8672a0),path=new T.Color(0x917d9a);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),h=R.height(x,z),b=R.biome(x,z),dist=R.trail(x,z);
  pos.setY(i,h);c.copy(loColor).lerp(b<0?moss:bare,Math.abs(b)*.69);
  c.lerp(path,Math.max(0,1-dist/2.5)*.49);c.multiplyScalar(.81+(Math.sin(x*.81+z*.55)*Math.cos(z*.88-x*.27)+1)*.12);c.toArray(cols,i*3);
 }
 ground.computeVertexNormals();ground.setAttribute('color',new T.BufferAttribute(cols,3));
 const terrainMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,metalness:.08});
 terrainMat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 otherWorldGround;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\notherWorldGround=position;');
  s.fragmentShader=`varying vec3 otherWorldGround;
  float worldGrain(vec2 x){return fract(sin(dot(x,vec2(16.13,71.5)))*18361.12);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 w=otherWorldGround.xz;
  float grain=worldGrain(floor(w*101.))*.12+worldGrain(floor(w*8.46))*.06;
  diffuseColor.rgb*=(.86+grain+.11*abs(sin(w.x*.9+w.y*1.22+cos(w.y*.41)*3.1)));
  `);
 };
 scene.add(new T.Mesh(ground,terrainMat));
 const rockMat=dark(0x5c536f,.94),slate=dark(0x40394e,.88),mineral=glow(0x7f7cdc,.31,.31),waterline=glow(0x447f98,.38),indigo=glow(0x5470cf,.47),
  veins=glow(0x5aadbd,.43),stem=dark(0x315e6e,.77),scar=dark(0x50456d), leafDark=dark(0x426576,.73),leafGlow=glow(0x55a9a9,.12,.65);
 const strata=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:.15,flatShading:false});
 const geos=[],floating=[],plants=[],fauna=new Map();let seq=742288;
 const random=()=>{seq=(Math.imul(seq,1664525)+1013904223)|0;return(seq>>>0)/4294967296};
 const cache=(g)=>(geos.push(g),g);
 const unit=cache(new T.BoxGeometry(1,1,1)),glyph=cache(new T.TorusGeometry(.35,.028,5,21)),oval=cache(new T.SphereGeometry(1,low?9:15,low?6:11));
 function mesh(p,g,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){
  const n=new T.Mesh(g,m);n.position.set(x,y,z);n.scale.set(sx,sy,sz);p.add(n);return n;
 }
 function spine(points,size,mat,p){
  const g=cache(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),low?9:15,size,low?5:7,false));
  return mesh(p,g,mat);
 }
 function stoneProfile(floating=false){
  const count=low?11:21,profile=floating?[[.04,-1.7],[.39,-1.02],[.68,-.58],[1,-.28],[1.02,.08],[.92,.17],[.66,.25],[.03,.22]]:[[.18,-.21],[.84,-.13],[1.04,.17],[.91,.54],[.74,.94],[.46,1.01],[.12,.96]];
  const xyz=[],color=[],tris=[],pal=[0x302b46,0x8c7597,0x53476a,0x706192,0x4c446a];
  const phase=random()*9,a1=.17+random()*.18;
  for(let i=0;i<profile.length;i++)for(let j=0;j<=count;j++){
   const a=j/count*Math.PI*2,[r,h]=profile[i],f=1+a1*Math.sin(a*3+phase)+.093*Math.cos(a*7+i*.48);
   xyz.push(Math.cos(a)*r*f,h+(.12*Math.sin(a*4-.22*i)+.055*Math.cos(a*5+i))*r,Math.sin(a)*r*f);
   c.set(pal[(i+(j%8===0?1:0))%pal.length]).multiplyScalar(.89+.25*random()).toArray(color,color.length);
   if(i&&j<count){const k=i*(count+1)+j,l=k-(count+1);tris.push(l,k,l+1,l+1,k,k+1);}
  }
  const g=cache(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(tris);g.computeVertexNormals();return g;
 }
 const rockShapes=Array.from({length:6},()=>stoneProfile()),islandShapes=Array.from({length:7},()=>stoneProfile(true));
 for(const [i,[x,z,w,stretch,h]] of R.boulders.entries()){
  const y=R.height(x,z)-.66;
  mesh(scene,rockShapes[i%6],strata,x,y,z,w,h,w*stretch);
  const a=mesh(scene,rockShapes[(i+2)%6],rockMat,x+w*.63,y,z+w*.15,w*.51,h*.52,w*.60);a.rotation.y=i*1.5;
 }
 for(const [i,q] of R.stones.entries()){
  const p=new T.Group();p.position.set(q.x,q.y,q.z);p.rotation.y=q.tilt;scene.add(p);
  mesh(p,islandShapes[i%7],strata,0,0,0,q.size,q.size*.90,q.size*.77);
  mesh(p,islandShapes[(i+2)%7],slate,q.size*.53,-q.size*.50,-q.size*.24,q.size*.41,q.size*.55,q.size*.41);
  if(i%3===0)spine([[q.size*.51,q.size*.06,.3],[q.size*.58,-q.size*.27,.42],[q.size*.46,-q.size*.68,.55],[q.size*.22,-q.size*1.19,.67]],q.size*.026,veins,p);
  floating.push({p,q});
 }
 function crystalGeo(){
  const v=[],ix=[],n=7,profile=[[.63,0],[.8,.17],[1,.77],[.26,1], [.02,1.04]];
  for(let j=0;j<profile.length;j++)for(let k=0;k<=n;k++){
   const theta=k/n*Math.PI*2+j*.075; v.push(Math.cos(theta)*profile[j][0]*(1+Math.sin(k*2)*.13),profile[j][1]+Math.sin(k*2.3)*.035,Math.sin(theta)*profile[j][0]);
   if(j&&k<n){const at=j*(n+1)+k,last=at-(n+1);ix.push(last,at,last+1,last+1,at,at+1);}
  }
  const g=cache(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g;
 }
 const crystal=crystalGeo(),crystalMat=[mineral,indigo,waterline],reedShapes=[];
 for(let i=0;i<4;i++){
  const g=cache(new T.PlaneGeometry(1,1,low?4:6,low?12:19)),p=g.getAttribute('position');
  for(let k=0;k<p.count;k++){
   const x=p.getX(k),t=p.getY(k)+.5,b=Math.pow(Math.max(.005,Math.sin(Math.PI*t)),.71);
   p.setXYZ(k,x*b*(1+.11*Math.cos(37*t+i)),t,Math.sin(t*1.3)*t*(.94+i*.11)+.24*(1-Math.abs(x)*2)*b);
  }
  g.computeVertexNormals();reedShapes.push(g);
 }
 for(const m of [leafDark,leafGlow])m.side=T.DoubleSide;
 function cluster(p,x,z,s,slim=false){
  const q=new T.Group();q.position.set(x,R.height(x,z)-.10,z);p.add(q);
  for(let j=0;j<(slim?5:7);j++){
   const a=j*2.399+random()*.4,f=(.58+random()*.69)*s;
   const o=mesh(q,reedShapes[j%4],j%3===0?leafGlow:leafDark,Math.sin(a)*s*.13,.09,Math.cos(a)*s*.14,f*(slim?.56:1.04),f*(slim?.79:1.58),f*1.52);
   o.rotation.set((slim?.19:.36)+random()*.41,a,.16*Math.sin(a));
  }
  if(!slim){spine([[0,0,0],[.10,s*.43,.08],[.23,s*.99,.34],[.19,s*1.32,.37]],s*.034,stem,q);mesh(q,oval,waterline,.19,s*1.33,.37,s*.12,s*.22,s*.12);}
  return q;
 }
 // Tufts follow the flow of the ground, leaving the worn path legible.
 const tuftN=low?630:1210,tuft=new T.InstancedMesh(reedShapes[1],leafDark,tuftN),bolt=new T.Object3D();
 for(let i=0;i<tuftN;i++){
  const g=Math.floor(i/16),a=g*2.39996,rr=2.7+Math.sin(g*1.63)*2.7+(g%5)*.49;
  const z=13-g/(tuftN/16)*126+Math.sin(g*1.28)*5.3,x=Math.sin(a)*31+Math.sin(z*.067)*10.4;
  const b=i*2.399,dist=random()*rr,u=x+Math.sin(b)*dist,v=z+Math.cos(b)*dist;
  const valid=R.pass(u,v,.11),s=(.2+random()*.27)*(R.trail(u,v)<1.9?.48:1);
  bolt.position.set(u,R.height(u,v)-.06,v);bolt.scale.set(s*.41,valid?s:.001,s*.73);bolt.rotation.set(.19,b,.12*Math.sin(b));
  bolt.updateMatrix();tuft.setMatrixAt(i,bolt.matrix);c.setHex(R.biome(u,v)<-.1?0x788c94:0x9b8fab).multiplyScalar(.68+random()*.41);tuft.setColorAt(i,c);
 }
 tuft.instanceMatrix.needsUpdate=true;tuft.computeBoundingSphere?.();scene.add(tuft);
 const twigs=low?46:84;
 for(let i=0;i<twigs;i++){
  const x=(random()-.5)*99,z=15-random()*123;
  if(!R.pass(x,z,1)||R.trail(x,z)<2.1)continue;
  if(i%3===0){const s=random()*1.25+.60;plants.push({p:cluster(scene,x,z,s,R.biome(x,z)>.15),a:random()*8});}
  else{
   const kind=R.biome(x,z)<-.15?2:i%2,p=new T.Group();
   p.position.set(x,R.height(x,z)-.09,z);p.rotation.y=random()*6.28;scene.add(p);
   for(let j=0;j<4;j++){const h=.37+random()*1.53;const n=mesh(p,crystal,crystalMat[kind],(random()-.5)*1.32,0,(random()-.5)*1.32,h*.19,h,h*.22);n.rotation.z=(random()-.5)*.65;}
  }
 }
 for(const [id,q] of Object.entries(R.stops)){
  if(id==='gate'||id==='beacon')continue;
  const y=R.height(q.x,q.z),camp=new T.Group();camp.position.set(q.x,y,q.z);scene.add(camp);
  const m=id==='glow'||id==='glowControl'?waterline:veins;
  const ring=mesh(camp,glyph,m,0,.048,0,1.71);ring.rotation.x=Math.PI/2;
  for(let j=0;j<3;j++){const a=j*Math.PI*2/3,n=mesh(camp,unit,slate,Math.sin(a)*.67,.09,Math.cos(a)*.67,.13,.20,.31);n.rotation.y=a;}
  if(['root','crown','producer'].includes(id)){
   const size=id==='producer'?1:.99;
   for(let j=0;j<6;j++){const a=j*2.399,dist=j===0?.34:.95+(j%2)*.44;
    const x=q.x+Math.sin(a)*dist,z=q.z+Math.cos(a)*dist;
    plants.push({p:cluster(scene,x,z,size*(.68+random()*.47),id!=='root'),a:a+.89});
   }
  }else if(id==='glow'||id==='glowControl'){
   for(let j=0;j<11;j++){const a=j*2.399,d=.36+j*.09;
    const n=mesh(camp,id==='glow'?oval:crystal,id==='glow'?waterline:rockMat,Math.sin(a)*d,.13,Math.cos(a)*d,.10+random()*.11,.05+random()*.029,.09+random()*.12);n.rotation.y=a;
   }
  }
 }
 const gate=R.stops.gate,entrance=new T.Group();entrance.position.set(gate.x,R.height(gate.x,gate.z)+1.85,gate.z);scene.add(entrance);
 const ringMat=dark(0x5b587c,.48),liveGate=glow(0x8e8fef,.58);
 for(let i=0;i<18;i++){
  const a=i/18*Math.PI*2;
  const n=mesh(entrance,unit,ringMat,Math.cos(a)*1.89,Math.sin(a)*2.12,0,.36,.78,.42);n.rotation.z=a;
  const d=mesh(entrance,unit,liveGate,Math.cos(a)*1.89,Math.sin(a)*2.12,-.236,.062,.61,.038);d.rotation.z=a;
 }
 const bc=R.stops.beacon,by=R.height(bc.x,bc.z),sensor=new T.Group();sensor.position.set(bc.x,by,bc.z);scene.add(sensor);
 const casing=dark(0x344256,.52);mesh(sensor,unit,casing,0,.14,0,.91,.29,.80);mesh(sensor,unit,rockMat,0,.92,0,.138,1.83,.148);
 mesh(sensor,unit,veins,0,1.17,-.079,.057,.89,.036);
 const dish=mesh(sensor,oval,slate,0,2.01,0,.48,.10,.53);dish.rotation.z=.31;
 mesh(sensor,oval,mineral,0,2.16,0,.13,.053,.13);
 const dustSize=low?290:800,pollen=new Float32Array(dustSize*3),pollenBase=new Float32Array(pollen.length);
 for(let i=0;i<dustSize;i++){pollen[i*3]=(random()-.5)*115;pollen[i*3+2]=20-random()*132;pollen[i*3+1]=R.height(pollen[i*3],pollen[i*3+2])+random()*23;}
 pollenBase.set(pollen);
 const dust=cache(new T.BufferGeometry()),dp=new T.BufferAttribute(pollen,3);dust.setAttribute('position',dp);
 const dots=new T.Points(dust,new T.PointsMaterial({color:0xb8c9ec,size:low?.068:.12,transparent:true,opacity:.38,depthWrite:false}));scene.add(dots);
 function buildAnimal(a){
  const m=a.kind==='glider',p=new T.Group(),body=new T.Group();scene.add(p);p.add(body);
  const carapace=dark(m?0x655b89:0x435f74,.48), trim=glow(m?0xa287df:0x54bac1,.36),bodyMat=dark(0x302944,.61);
  const parts=[];
  if(m){
   mesh(body,oval,bodyMat,0,-.09,0,.41,.19,.64);
   mesh(body,oval,carapace,0,.02,.28,.31,.16,.50);
   mesh(body,oval,trim,0,.054,.662,.135,.066,.088);
   for(const side of [-1,1]){
    const f=new T.Group();f.position.x=side*.21;body.add(f);
    const v=[],uv=[],tri=[];
    for(let i=0;i<8;i++){
     const t=i/7,zz=.51*Math.sin(t*2.9)-.65*t,xx=side*t*1.35;
     for(let j=0;j<4;j++){const h=j/3;v.push(xx,Math.sin(t*2.3)*.10+h*.04,zz-.81*h*(1-t*t));uv.push(t,h);if(i&&j<3){const k=i*4+j;tri.push(k-4,k,k-3,k-3,k,k+1);}}
    }
    const geo=cache(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(tri);geo.computeVertexNormals();
    carapace.side=T.DoubleSide;mesh(f,geo,carapace);
    for(let i=0;i<4;i++){const t=i/4;spine([[0,0,.41-t*.12],[side*.54,.083,.46-t*.38],[side*(.91+t*.11),.073,.17-t*.49],[side*1.34,.08,-.29]],.025,trim,f);}
    parts.push({f,side,i:0});
   }
   for(const x of [-.11,.11])spine([[x,-.11,-.44],[x,-.19,-.87],[x*.8,-.34,-1.19],[x*.5,-.36,-1.43]],.035,bodyMat,body);
  }else{
   mesh(body,oval,bodyMat,0,.29,0,.53,.27,.68);
   mesh(body,oval,carapace,0,.32,.54,.27,.22,.33);
   for(let j=0;j<6;j++){
    const t=j/5,z=-.62+t*1.19,n=mesh(body,oval,carapace,0,.51+.16*Math.sin(t*Math.PI),z,.34+.21*Math.sin(t*Math.PI),.18,.22);
    n.rotation.x=.25-t*.55;
    for(const a of [-1,1])mesh(body,oval,trim,a*(.33+.13*Math.sin(t*Math.PI)),.54+.11*Math.sin(t*Math.PI),z+.025,.053,.041,.086);
   }
   for(const side of [-1,1])for(let i=0;i<3;i++){
    const f=new T.Group();f.position.set(side*.37,.34,.31-i*.37);body.add(f);
    spine([[0,0,0],[side*.23,.025,.052],[side*.37,-.15,.10],[side*.47,-.32,.16]],.052,bodyMat,f);
    spine([[side*.39,-.27,.14],[side*.49,-.33,.16],[side*.57,-.35,.20]],.037,carapace,f);parts.push({f,side,i});
   }
   for(const side of [-1,1]){
    mesh(body,oval,trim,side*.18,.42,.76,.063,.052,.086);
    spine([[side*.13,.43,.69],[side*.22,.57,.76],[side*.40,.65,.85],[side*.41,.61,1.04]],.039,carapace,body);
   }
  }
  return {p,body,parts,m};
 }
 function tick(cam,time,data){
  sky.position.copy(cam.position);shaderSky.uniforms.time.value=reduced?0:time;
  for(const {p,q} of floating)if(!reduced){p.position.y=q.y+Math.sin(time*.23+q.tilt)*.58;p.rotation.z=Math.sin(time*.14+q.tilt)*.042;}
  if(!reduced){for(const {p,a} of plants)p.rotation.z=Math.sin(time*.93+a)*.036;
   const shift=time*.37;if(Math.floor(time*25)!==tick.last){
    for(let i=0;i<dustSize;i++){pollen[i*3]=pollenBase[i*3]+Math.sin(shift+(i%88))*.40;pollen[i*3+1]=pollenBase[i*3+1]+Math.sin(shift*.85+(i%47))*.36;pollen[i*3+2]=pollenBase[i*3+2]+Math.cos(shift+(i%67))*.49;}
    dp.needsUpdate=true;tick.last=Math.floor(time*25);
   }
  }
  for(const a of data.fauna){
   let p=fauna.get(a.id);if(!p){p=buildAnimal(a);fauna.set(a.id,p);}
   p.p.position.set(a.x,a.y,a.z);p.p.rotation.y=a.direction;
   const t=time*(p.m?3.5:6.4)+a.phase;
   p.body.rotation.x=p.m?Math.sin(t*.43)*.071:Math.cos(t*2)*a.pace*.049;
   p.body.position.y=p.m?0:(a.hidden*-.11+Math.sin(t*2)*.037*a.pace);
   for(const l of p.parts){
    if(p.m){l.f.rotation.z=l.side*Math.sin(t)*(.19+a.hidden*.13);l.f.rotation.x=Math.sin(t+.72)*.11;}
    else{l.f.rotation.x=Math.cos(t+l.i*Math.PI*.72+(l.side>0?Math.PI:0))*.44*a.pace;l.f.rotation.z=l.side*a.hidden*.11;}
   }
  }
 }
 return {scene,tick};
}
const api={mount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenOtherWorldArt=api;
})(typeof globalThis==='undefined'?window:globalThis);
