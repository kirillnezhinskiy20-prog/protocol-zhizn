/* СЕДЬМОЙ • set construction and shot choreography in metres. */
(function(host){
'use strict';
const ease=(t,a,b)=>{let k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
function workshop(T,scene){
 let seed=1793;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const box=new T.BoxGeometry(),pipe=new T.CylinderGeometry(1,1,1,24),ball=new T.SphereGeometry(1,32,20);
 const add=(parent,o,x=0,y=0,z=0)=>{parent.add(o);o.position.set(x,y,z);return o};
 const group=(p,...args)=>add(p,new T.Group(),...args);
 const mesh=(p,g,m,x,y,z,w=1,h=w,d=w,rx=0,ry=0,rz=0)=>{
  const o=add(p,new T.Mesh(g,m),x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);
  o.castShadow=!m.transparent&&!m.isMeshBasicMaterial;o.receiveShadow=true;return o;
 };
 const slab=(p,m,...a)=>mesh(p,box,m,...a),rod=(p,m,...a)=>mesh(p,pipe,m,...a);
 const loop=(p,m,r,b,x,y,z,rx=0)=>mesh(p,new T.TorusGeometry(r,b,8,72),m,x,y,z,1,1,1,rx);
 const line=(p,m,w,points)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),32,w,7),m,0,0,0);
 const metal=(color,roughness=.42,metalness=.6)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const lit=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const steel=metal(0x536571),black=metal(0x172129,.6,.34),brass=metal(0xab7143),white=metal(0xc8cecb,.32,.35),ice=lit(0x63ffe5),fire=lit(0xff690d);
 // Batch rigid siblings only, leaving moving joints and lenses independent.
 function batch(p){
  const list=new Map();
  for(const o of p.children)if(o.isMesh&&!o.isInstancedMesh&&(o.geometry===box||o.geometry===pipe)&&!o.name){
   const key=o.geometry.id+'/'+o.material.id;if(!list.has(key))list.set(key,[]);list.get(key).push(o);
  }
  for(const arr of list.values())if(arr.length>=4){
   const a=arr[0],b=new T.InstancedMesh(a.geometry,a.material,arr.length);b.frustumCulled=false;b.castShadow=a.castShadow;b.receiveShadow=true;
   arr.forEach((v,i)=>{v.updateMatrix();b.setMatrixAt(i,v.matrix);p.remove(v)});p.add(b);
  }
 }
 function drift(p,n,w,h,z,color,size){
  const g=new T.BufferGeometry(),a=new Float32Array(n*3);
  for(let i=0;i<n;i++)a.set([(rand()-.5)*w,rand()*h,(rand()-.5)*w+z],3*i);
  g.setAttribute('position',new T.BufferAttribute(a,3));
  const dots=new T.Points(g,new T.PointsMaterial({color,size,depthWrite:false,transparent:true,opacity:.57,blending:T.AdditiveBlending}));
  return add(p,dots);
 }
 return {rand,add,group,mesh,slab,rod,loop,line,metal,lit,steel,black,brass,white,ice,fire,ball,batch,drift};
}
function director(camera,shots,t,calm){
 const k=shots.findIndex(v=>v[0]>t),i=k<0?shots.length-1:k-1;
 const [start,a,b]=shots[i],u=calm?.45:ease(t,start,shots[i+1]?.[0]??shots.end);
 const v=a.map((x,j)=>x+(b[j]-x)*u);
 camera.position.set(v[0],v[1],v[2]);camera.lookAt(v[3],v[4],v[5]);
 camera.fov=v[6]+Math.max(0,1.52-camera.aspect)*24;camera.updateProjectionMatrix();
}
function polar(T,scene,cam,calm){
 const {rand,add,group,mesh,slab,rod,loop,line,metal,lit,steel,black,brass,white,ice,fire,batch,drift}=workshop(T,scene),P=Math.PI;
 scene.fog=new T.FogExp2(0x68819a,.009);
 const sky=new T.Mesh(new T.SphereGeometry(380,36,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;
 void main(){
 vec3 n=normalize(d);float h=max(n.y,0.);
 float s=max(0.,dot(n,normalize(vec3(.44,.108,-1.))));
 float c=sin(n.z*34.+sin(n.x*14.)+n.y*92.+cos(n.x*16.));
 vec3 col=mix(vec3(.77,.78,.85),vec3(.055,.137,.25),smoothstep(.0,.56,h));
 col+=vec3(.26,.115,.01)*pow(s,14.)+vec3(.75,.56,.27)*pow(s,250.)+.04*c*(1.-s);
 gl_FragColor=vec4(col,1.);}`}));
 scene.add(sky);
 add(scene,new T.HemisphereLight(0xa2c8ff,0x597599,.47));
 add(scene,new T.DirectionalLight(0xffcca2,2.65),20,9,-30);
 const snow=metal(0xd0e3fa,.91,0),rock=metal(0x273342,.77,.1);
 const grain=host.ProtocolArt.maps(T,x=>x,true,512);
 grain.apply(snow,.66);grain.apply(rock,1.1);grain.apply(steel,.45);
 const terrain=new T.PlaneGeometry(320,300,156,150);terrain.rotateX(-P/2);
 const a=terrain.attributes.position;
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),z=a.getZ(i),k=ease(Math.hypot(x,z),8,70);
  terrain.attributes.uv.setXY(i,x*.084,z*.084);
  a.setY(i,-.2+(.18+10*k)*(Math.sin(.09*x+.05*z)*.55+.33*Math.sin(.28*z+.13*x)+rand()*.16)+k*k*6);
 }
 const oc=[];
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),z=a.getZ(i),k=.24+.76*ease(Math.hypot(Math.max(0,Math.abs(x)-6.3),Math.max(0,Math.abs(z+1)-2.5)),0,5);
  oc.push(k,k,k);
 }
 terrain.setAttribute('color',new T.Float32BufferAttribute(oc,3));snow.vertexColors=true;
 terrain.computeVertexNormals();mesh(scene,terrain,snow,0,0,0);
 const peak=new T.DodecahedronGeometry(1,2);
 const pts=peak.attributes.position;
 for(let i=0;i<pts.count;i++){
  const x=pts.getX(i),y=pts.getY(i),z=pts.getZ(i),w=1+.14*Math.sin(x*11+y*8)*Math.cos(14*z);
  pts.setXYZ(i,x*w,y*w,z*w);
 }
 peak.computeVertexNormals();
 const summit=snow.clone();summit.vertexColors=false;
 for(let i=0;i<130;i++){
  let x=rand()*280-140,z=-33-rand()*91,h=rand()*19+4;
  if(Math.abs(x)<16)h*=.44;
  const r=rand()*.6;mesh(scene,peak,rock,x,0,z,9,h,11,.16,r,.29);
  mesh(scene,peak,summit,x-.43,h*.17,z,8.74,h*.90,10.8,.16,r,.29);
 }
 const tower=group(scene),red=lit(0xff2806);
 for(let i=0;i<5;i++){
  const p=group(tower,-5+i*2.6,.65,-1.1);slab(p,steel,0,0,0,2.47,1.75,4.2);
  slab(p,white,0,.68,0,2.56,.63,4.28);slab(p,summit,0,1,0,2.59,.095,4.31);
  slab(p,black,0,.27,2.124,2.4,.51,.1);
  for(let j=-2;j<=2;j++)slab(p,i===3?ice:fire,j*.437,.26,2.19,.38,.28,.036);
  for(const x of [-1,1])slab(p,black,x,-.38,2.16,.11,.82,.22);batch(p);
 }
 for(let i=-1;i<=1;i++)for(const z of [-1,1]){
  const x=i*1.1;rod(tower,black,x,5,z,.085,7,.085);
  line(tower,steel,.025,[[x,8,z],[x*3,3,z*3],[x*6,-.1,z*6]]);
  for(let j=0;j<7;j++)slab(tower,steel,x,2+j,z,.14,.08,.23);
 }
 for(let j=0;j<7;j++)for(const s of [-1,1]){
  slab(tower,steel,0,2+j,s,2.35,.105,.11);
  slab(tower,steel,0,2.5+j,s,2.45,.073,.073,0,0,(j%2?1:-1)*.43);
 }
 rod(tower,black,0,8.66,0,1.86,.48,1.86);rod(tower,fire,0,8.8,0,1.88,.07,1.88);
 const mount=group(tower,0,9,0),dish=group(mount,0,1.88,0);dish.rotation.x=-.48;
 for(const x of [-.68,.68])slab(mount,steel,x,.74,0,.29,2.27,.53);
 const curve=Array.from({length:28},(_,i)=>new T.Vector2(.03+i*.105,.00135*i*i));
 const face=metal(0x697885,.37,.58);face.side=T.DoubleSide;grain.apply(face,.6);
 for(let i=1;i<=5;i++)loop(dish,steel,i*.55,.018,0,0,.037+i*i*.037);
 for(const side of [-1,1]){
  rod(tower,steel,side*4,1.55,0,.53,.73,.53);
  for(let i=0;i<6;i++)rod(tower,black,side*4,1.42+i*.082,0,.61,.047,.61);
  line(tower,brass,.075,[[side*.93,2.52,0],[side*2,1.39,0],[side*3.89,1.67,0]]);
  for(let i=0;i<18;i++)slab(tower,steel,side*(i*.33+.2),1.87,1.1,.044,.069,.29);
 }
 rod(dish,black,0,0,.075,.63,.24,.63,P/2);loop(dish,fire,.41,.035,0,0,.209);

 mesh(dish,new T.LatheGeometry(curve,64),face,0,0,0,1,1,1,P/2);
 loop(dish,black,2.86,.063,0,0,.98);
 for(let i=0;i<16;i++){
  const p=group(dish);p.rotation.z=i*P/8;
  line(p,steel,.04,[[0,0,-.05],[1.45,0,.17],[2.86,0,.98]]);
  if(i%4===0)line(p,black,.031,[[2.86,0,1],[1.41,0,1.7],[0,0,2.4]]);
 }
 rod(dish,black,0,0,2.43,.25,.6,.25,P/2);const eye=rod(dish,red,0,0,2.75,.157,.08,.157,P/2);
 const aerial=group(scene,5,0,-1);rod(aerial,steel,0,8,0,.079,16,.079);
 for(let i=0;i<20;i++)slab(aerial,i%5?white:fire,0,5+.53*i,0,1.32-.04*i,.076,.064);
 const halo=add(aerial,new T.PointLight(0xff5716,0,8),0,15,0);
 batch(aerial);batch(tower);
 const snowflakes=drift(scene,1800,110,34,0,0xffffff,.046);
 const shots=[[0,[3,10,10,0,11,0,42],[-3,11,9,0,11,0,46]],[8,[-11,1.5,9,1,3,0,44],[-13,4,13,0,7,0,48]],[16,[10,7,23,0,7,0,43],[25,15,48,0,9,0,49]]];shots.end=32;
 return time=>{
  const t=calm?0:time;
  mount.rotation.y=-.44+ease(t,1,12)*1.46;
  dish.rotation.x=-.31-.38*ease(t,6,14);
  const pulse=Math.sin(t*4.4)>.6;
  eye.material=pulse?ice:fire;halo.intensity=pulse?1.4:0;
  snowflakes.position.set(t*.71-11,-t*.26,0);
  director(cam,shots,time,calm);
 };
}
host.StoryArt={polar,workshop,director,ease};
})(typeof window==='undefined'?globalThis:window);
