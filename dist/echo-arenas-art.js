/* Original rift shapes, curved mineral arches, hanging roots and animated hazards. */
(function(host){
'use strict';
function mount(T,R,doc,{low=false,reduced=false,finale=false}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x171f38);scene.fog=new T.FogExp2(0x282643,.017);
 scene.add(new T.HemisphereLight(0xbcccf7,0x453747,.78));
 const sun=new T.DirectionalLight(0xa6c8f3,1.08);sun.position.set(-15,26,-32);scene.add(sun);
 const amb=new T.DirectionalLight(0xc893da,.36);amb.position.set(17,9,-7);scene.add(amb);
 const std=(c,r=.68,m=.16)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),
       lit=(c,alpha=1)=>new T.MeshBasicMaterial({color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1});
 const m={stone:std(0x393e55,.92),slate:std(0x645676,.87),root:std(0x503047,.76),rootLight:std(0x7d4860,.66),
  metal:std(0x404957,.49,.59),panel:std(0x818eaa,.54,.41),sand:std(0x625771,.87),
  ice:std(0x78b8cf,.38,.30),purple:std(0x7e72b8,.43,.27),amber:lit(0xf6c48f),pink:lit(0xc579d6),teal:lit(0xb7e9ef),dim:lit(0x879dbc),
  gate:lit(0x909ee8,.18),health:lit(0xa5ffcc),charge:lit(0xc8aae9),human:lit(0xefe9bc)};
 const micro=host.Lumen?.surface(T,'stone',low);
 for(const layer of Object.values(m))if(layer.isMeshStandardMaterial&&!layer.transparent)micro?.apply(layer,.015);
 const box=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,15,12),torus=new T.TorusGeometry(1,.038,7,40),
  oct=new T.OctahedronGeometry(1,0),geos=[],sparks=[],glows=[],barriers=[],batch=new Map();
 let seed=414528;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
 const include=g=>(geos.push(g),g);
 function part(p,key,g,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const n=new T.Mesh(g,m[key]);p.add(n);n.position.set(x,y,z);n.scale.set(w,h,d);n.rotation.set(rx,ry,rz);return n;
 }
 function pipe(p,key,at,r,d=25){
  const q=new T.CatmullRomCurve3(at.map(v=>new T.Vector3(...v)));
  return part(p,key,include(new T.TubeGeometry(q,low?d>>1:d,r,low?6:9,false)));
 }
 function ins(key,x,y,z,w,h,d,ry=0,rz=0){
  const id=[key,Math.floor(x/23),Math.floor(z/21)].join('_');if(!batch.has(id))batch.set(id,{key,values:[]});
  batch.get(id).values.push([x,y,z,w,h,d,ry,rz]);
 }
 // Equirectangular gradient brings back the blue-lavender sky of the valley.
 const skyCanvas=doc.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=512;
 const sk=skyCanvas.getContext('2d'),shade=sk.createLinearGradient(0,0,0,512);
 for(const [x,c] of [[0,'#1c2045'],[.30,'#313958'],[.48,'#635977'],[.63,'#272947'],[1,'#2c2744']])shade.addColorStop(x,c);
 sk.fillStyle=shade;sk.fillRect(0,0,1024,512);
 for(let i=0;i<420;i++){
  const x=rnd()*1024,y=rnd()*252,w=rnd()*.82+.25;
  sk.globalAlpha=(rnd()*.6+.12)*(1-y/431);sk.fillStyle=i%4===0?'#ead9ef':'#b8d6ef';sk.fillRect(x,y,w,w);
 }
 sk.globalAlpha=1;
 const skyMap=new T.CanvasTexture(skyCanvas);skyMap.encoding=T.sRGBEncoding;skyMap.mapping=T.EquirectangularReflectionMapping;
 scene.background=skyMap;
 const colors=[0x52667c,0x625370,0x655373,0x524460],c=new T.Color();
 const ground=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,metalness:.105});
 ground.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 echo_ground;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\necho_ground=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=`varying vec3 echo_ground;
  float echoGrain(vec2 x){return fract(sin(dot(x,vec2(54.21,17.114)))*38071.92);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 w=echo_ground.xz;
  diffuseColor.rgb*=.78+.12*echoGrain(floor(w*54.))+ .14*abs(sin(w.x*.89+w.y*1.1+sin(w.y*.38)*3.1))+.08*echoGrain(floor(w*5.));
  `);
 };
 const meshRooms=[];
 for(const a of R.rooms){
  const w=a.x1-a.x0,d=a.z1-a.z0,x=(a.x1+a.x0)*.5,z=(a.z1+a.z0)*.5,g=include(new T.PlaneGeometry(w,d,Math.ceil(w*(low?1.05:1.55)),Math.ceil(d*(low?1.08:1.49))));
  g.rotateX(-Math.PI/2);g.translate(x,0,z);
  const p=g.attributes.position,arr=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),h=R.terrain(x,z);p.setY(i,h);
   c.setHex(colors[a.region]).multiplyScalar(.82+.21*rnd()+Math.max(0,h)*.039);
   if(Math.abs(x)<4)c.lerp(new T.Color(0x826c84),.14*(1-Math.abs(x)/4));c.toArray(arr,i*3);
  }
  g.setAttribute('color',new T.BufferAttribute(arr,3));g.computeVertexNormals();scene.add(new T.Mesh(g,ground));meshRooms.push(g);
 }
 function ridge(ridged=false){
  const g=include(new T.IcosahedronGeometry(1,low?1:2)),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=.94+.085*Math.cos(x*7.71+z*2.9)*Math.cos(y*7.1)+.09*Math.sin(z*12.7+y*4.73);
   p.setXYZ(i,x*v*(1-(ridged?.23:.12)*Math.max(0,y)),y*v*(ridged?1.13:1),z*v);
  }g.computeVertexNormals();return g;
 }
 const rock=Array.from({length:3},(_,i)=>ridge(i%2===0));
 for(const [i,[x,z,w,d,h]] of R.boulders.entries()){
  const y=R.terrain(x,z);part(scene,i%3===0?'slate':'stone',rock[i%3],x,y+h*.42,z,w,h*.58,d,0,i*1.44,.07);
  part(scene,'slate',rock[(i+2)%3],x+w*.42,y+h*.24,z+d*.32,w*.64,h*.29,d*.59,.1,i*.71);
  for(let j=0;j<4;j++){
   const a=j*2.39+i*.41,px=x+Math.sin(a)*w*.73,pz=z+Math.cos(a)*d*.69;
   part(scene,i<6?'ice':'purple',oct,px,R.terrain(px,pz)+.17,pz,.19+rnd()*.23,.37+rnd()*.82,.23,0,a,.144);
  }
 }
 for(const room of R.rooms)for(const s of [-1,1]){
  const xx=s<0?room.x0:room.x1;
  for(let z=room.z0+.4;z<room.z1;z+=3.59+2.42*rnd()){
   const w=2.12+rnd()*2.2,h=2.67+rnd()*(room.region===0?2.45:6.14),x=xx+s*(w*.64);
   part(scene,rnd()>.72?'slate':'stone',rock[Math.floor(rnd()*3)],x,R.terrain(xx,z)+h*.49,z,w,h*.91,3.8+rnd()*1.7,.11*rnd(),rnd()*6.28,s*.12);
   if(room.region>0&&rnd()>.64)part(scene,room.region===1?'ice':'purple',oct,x-s*.93,h*.59,z+.38,.34+rnd()*.37,.91+rnd()*1.41,.4,0,rnd()*6.28,s*.38);
  }
 }
 // Familiar stone at the bridge, progressively denser living forms farther in.
 for(const [j,z] of (finale?[-22.4,-37.5,-50.4,-58.1,-72.6,-82.4]:[-21.2,-37.4,-66.4,-88.9,-116.7,-137.1]).entries()){
  const width=[14.4,19.1,22.4,19.1,23.2,21.8][j],h=[8.5,10.3,12.5,12,14.4,11.8][j],points=[];
  for(let i=0;i<=8;i++){
   const t=i/8*Math.PI,x=Math.cos(t)*width,y=Math.sin(t)*h+R.terrain(x,z)-.06;
   points.push([x,y,z+Math.sin(t*2.3)*2.65]);
  }
  const geom=pipe(scene,j<2?'stone':'root',points,j<2?.83:.66,42);
  if(j<2){
   for(let p=0;p<points.length;p++){
    const [x,y,z]=points[p],n=part(scene,'ice',oct,x,y+.74,z,.52+rnd()*.30,1.1+rnd()*1.3,.57,0,rnd()*6.28,.65*Math.sin(p*1.4));sparks.push({n,k:rnd()*6.28,z:n.position.z});
   }
  }else{
   pipe(scene,'rootLight',points.map(([x,y,z])=>[x,y-.45,z+.26]),.196,39);
   for(let i=1;i<8;i++){
    const [x,y,z]=points[i],v=.47+rnd()*2.05;
    pipe(scene,'rootLight',[[x,y,z],[x+.34,y-.72,z+.23],[x-.12,y-v,z+.15],[x-.32,y-v-.57,z-.33]],.084+rnd()*.03,14);
    glows.push({n:part(scene,j%2?'pink':'teal',sphere,x-.32,y-v-.54,z-.33,.13,.20,.14),k:i+j*.32});
   }
  }
  geom.rotateY(0);
 }
 for(let j=0;j<94;j++){
  const z=-3-rnd()*(-R.bounds.z0-7),a=R.rooms.find(q=>z>=q.z0&&z<=q.z1);if(!a)continue;const x=(rnd()-.5)*(a.x1-a.x0-.8);if(Math.abs(x)<4||!R.pass(x,z,.17,3))continue;
  const y=R.terrain(x,z),g=.21+rnd()*.68;
  if(a.region===1||rnd()>.35){const b=part(scene,a.region===1?'ice':'purple',oct,x,y+.18,z,g*.4,g*1.15,g*.53,0,rnd()*6.3,(rnd()-.5)*.49);sparks.push({n:b,k:j*.25,z});}
  else{
   pipe(scene,'root',[[x,y,z],[x+.1,y+.39,z],[x+.3,y+g,z+.39],[x+.22,y+g*.93,z+.65]],.043+g*.034,11);
   const n=part(scene,'pink',sphere,x+.22,y+g*.93,z+.65,.12,.17,.12);glows.push({n,k:j*.37});
  }
 }
 function sign(x,y,z,title,copy,tint){
  const c=doc.createElement('canvas');c.width=640;c.height=192;const p=c.getContext('2d');p.fillStyle='#192334';p.fillRect(0,0,640,192);
  p.strokeStyle=tint;p.lineWidth=4;p.strokeRect(4,4,632,184);p.fillStyle=tint;p.font='bold 41px system-ui';p.fillText(title,29,78,568);
  p.fillStyle='#d5deeb';p.font='22px system-ui';p.fillText(copy,29,128,568);
  for(let j=0;j<18;j++){p.fillStyle=j%3===0?tint:'#586776';p.fillRect(31+j*31,151,17,4);}
  const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;
  const n=new T.Mesh(new T.PlaneGeometry(3.41,1.02),new T.MeshBasicMaterial({map:tex}));n.position.set(x,y,z);scene.add(n);ins('metal',x,y,z-.053,3.56,1.16,.098);
 }
 for(const [i,g] of R.gates.entries()){
  const r=g.width*.5;
  for(const s of [-1,1]){
   ins('metal',s*(r-.06),2.13,g.z,.41,4.14,.55);ins('amber',s*(r-.12),2.15,g.z+.295,.097,3.53,.042);
  }
  ins('panel',0,4.28,g.z,g.width+.35,.26,.56);ins('teal',0,4.08,g.z+.28,g.width*.83,.063,.071);
  const n=part(scene,'gate',box,0,2.06,g.z,g.width*.99,4,.083);
  const b=[];for(let j=0;j<13;j++)b.push(part(scene,'dim',box,0,.24+j*.29,g.z+.05,g.width*.98,.020,.020));
  barriers.push({n,b});
 }
 for(const [i,p] of R.starts.entries()){
  const x=i===1?2.45:-2.45,z=p.z-.59,y=R.terrain(x,z);
  ins('metal',x,y+.64,z,.34,1.16,.45);ins('panel',x,y+1.23,z,.78,.17,.57);ins('teal',x,y+1.335,z,.54,.025,.42);
  sign(x,y+2.33,z+.16,['КАРСТОВЫЙ МОСТ','РЕЗОНАТОРНАЯ ЧАША','РАЗЛОМ СИГНАЛОВ'][i],'ДАТЧИК ЭКСПЕДИЦИИ','#9ad9ef');
 }
 if(!finale){
 const {x:rx,z:rz}=R.relay,ry=R.terrain(rx,rz);
 ins('panel',rx,ry+.16,rz,2.07,.31,1.64);ins('metal',rx,ry+.82,rz,.82,1.36,.63);ins('teal',rx,ry+1.55,rz,.72,.10,.55);
 sign(rx,ry+2.75,rz+.14,'СЛАБЫЙ СИГНАЛ','СКАНЕР • БИОМЕТРИЧЕСКАЯ ЗАПИСЬ','#e6ce9f');
 const {x:sx,z:sz}=R.sample,sy=R.terrain(sx,sz);
 ins('metal',sx,sy+.47,sz,.59,.94,.52);ins('panel',sx,sy+.97,sz,.88,.13,.69);
 part(scene,'purple',oct,sx,sy+1.31,sz,.22,.33,.23);part(scene,'ice',oct,sx-.25,sy+1.21,sz+.04,.101,.17,.13);
 sign(sx,sy+1.90,sz+.14,'С-06 / СВЕТ','ПОЛЕВОЙ ТЕСТ ОБРАЗЦА','#c9a9ee');
 }
 const packs=new Map();
 for(const q of R.supplies){
  const a=new T.Group();a.position.set(q.x,R.terrain(q.x,q.z)+.095,q.z);scene.add(a);
  part(a,'metal',box,0,.07,0,.84,.17,.63);part(a,'panel',box,0,.22,0,.71,.21,.53);part(a,q.kind,box,0,.337,0,.53,.012,.39);
  const outer=part(a,q.kind,torus,0,.45,0,.35,.35,.35,Math.PI*.5);packs.set(q.id,{a,outer});
 }
 const tmp=new T.Object3D();
 for(const {key,values} of batch.values()){
  const b=new T.InstancedMesh(box,m[key],values.length);scene.add(b);
  values.forEach(([x,y,z,w,h,d,ry,rz],i)=>{tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,ry,rz);tmp.updateMatrix();b.setMatrixAt(i,tmp.matrix);});
  b.instanceMatrix.needsUpdate=true;b.computeBoundingSphere?.();
 }
 const cueMat=new T.MeshBasicMaterial({color:0xffa4c4,transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide});
 const cueRing=new T.RingGeometry(.949,1,low?31:59);cueRing.rotateX(-Math.PI*.5);
 const cueInner=new T.CircleGeometry(1,low?31:59);cueInner.rotateX(-Math.PI*.5);
 const dangers=new Map();
 function tick(q,done){
  for(const [i,g] of barriers.entries()){const on=i>=done;g.n.visible=on;for(const [j,b] of g.b.entries()){b.visible=on;b.position.y=.24+(j*.29+(!reduced?q.clock*.53:0))%3.8;}}
  if(!reduced){
   for(const {n,k} of glows)n.scale.y=.17*(1+.19*Math.sin(q.clock*2.31+k));
   for(const {n,k} of sparks)n.rotation.y+=.0014*Math.sin(q.clock+k);
  }
  for(const [id,p] of packs){p.a.visible=!q.used.has(id);p.outer.position.y=.53+(reduced?0:Math.sin(q.clock*2.8)*.081);}
  const present=new Set();
  for(const s of q.strike){
   present.add(s.id);
   let a=dangers.get(s.id);
   if(!a){const g=new T.Group(),r=cueMat.clone(),f=cueMat.clone();f.opacity=.14;
    g.add(new T.Mesh(cueRing,r),new T.Mesh(cueInner,f));g.position.set(s.x,s.y+.05,s.z);scene.add(g);a={g,r,f};dangers.set(s.id,a);}
   const size=s.r*(s.done?1+(s.end-q.clock)*.14:1);a.g.scale.set(size,1,size);
   a.r.opacity=s.done?.54:.97;a.f.opacity=s.done?(reduced?.16:.38):.18+Math.max(0,.29-(s.at-q.clock)*.24);
   for(const layer of a.g.children){
    if(!layer.geometry.userData.follow){const m=layer.geometry.clone(),p=m.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,R.terrain(s.x+p.getX(i)*s.r,s.z+p.getZ(i)*s.r)-s.y+.025);m.userData.follow=true;layer.geometry=m;}
   }
  }
  for(const [id,a] of dangers)if(!present.has(id)){scene.remove(a.g);a.r.dispose();a.f.dispose();for(const n of a.g.children)n.geometry.dispose();dangers.delete(id);}
 }
 return {scene,tick};
}
const api={mount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenEchoArt=api;
})(typeof globalThis==='undefined'?window:globalThis);
