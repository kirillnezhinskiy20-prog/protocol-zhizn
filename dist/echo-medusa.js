/* Layered translucent bells, original striation materials and soft articulated tendrils. */
(function(host){
'use strict';
function mount(T,kind,{low=false,reduced=false,doc}={}){
 const crown=kind==='crown',root=new T.Group(),body=new T.Group();root.add(body);const own=[];
 const keep=x=>(own.push(x),x);
 const colors=crown?[0x906ec1,0x552c82,0xdfa1df,0xecc1ec]:[0x808abb,0x3f4898,0x65b3d3,0xa1ebee];
 const n=(c,e,r,opacity=1)=>keep(new T.MeshPhysicalMaterial({
  color:c,emissive:e,emissiveIntensity:.23,roughness:r,metalness:.06,clearcoat:.37,
  transparent:opacity!==1,opacity,depthWrite:opacity===1,side:T.DoubleSide
 }));
 const m={skin:n(colors[0],colors[1],.38,.69),mantle:n(colors[1],colors[1],.51,.80),ridge:n(colors[0],colors[2],.32),cord:n(colors[2],colors[1],.51),pulse:n(colors[2],colors[2],.26,.77),heart:n(colors[3],colors[3],.24,.77)};
 const micro=host.Lumen?.surface(T,'stone',low);
 for(const layer of Object.values(m))if(layer.isMeshStandardMaterial&&!layer.transparent)micro?.apply(layer,.015);
 const u=keep(new T.SphereGeometry(1,low?10:17,low?8:12)),seed=71;
 if(doc){
  const c=doc.createElement('canvas');c.width=128;c.height=128;const p=c.getContext('2d');
  if(p){
   const image=p.createImageData(128,128);
   for(let i=0;i<16384;i++){
    const x=i%128,y=i>>7,k=i*4,fold=Math.cos(x*.94+Math.sin(y*.08)*3.2)*.13+Math.sin(y*.86+x*.075)*.06;
    const strand=Math.pow(.5+.5*Math.cos(x*.45+y*.13+Math.sin(y*.14)),4)*.26,b=.56+fold+strand+Math.sin((i+seed)*7.815)*.081;
    image.data[k]=149+91*b;image.data[k+1]=147+91*b;image.data[k+2]=168+84*b;image.data[k+3]=255;
   }
   p.putImageData(image,0,0);const map=keep(new T.CanvasTexture(c));map.encoding=T.sRGBEncoding;map.wrapS=T.RepeatWrapping;
   for(const a of [m.skin,m.mantle,m.cord,m.ridge])a.map=map;
  }
 }
 function obj(p,g,mat,x=0,y=0,z=0,a=1,b=1,c=1){
  const o=new T.Mesh(g,mat);p.add(o);o.position.set(x,y,z);o.scale.set(a,b,c);return o;
 }
 function shell(profiles,m0,mult=1){
  const v=[],uv=[],ix=[],N=low?27:50;
  for(const [i,[r,y]] of profiles.entries())for(let j=0;j<=N;j++){
   const a=j/N*2*Math.PI,t=r*(1+Math.cos(a*(crown?11:9))*.096+Math.sin(a*4+i*.52)*.04);
   v.push(Math.sin(a)*t*mult,y+.069*Math.sin(a*9+i*.58)*r,Math.cos(a)*t*mult);
   uv.push(j/N,i/(profiles.length-1));
   if(i&&j<N){const b=i*(N+1)+j,k=b-(N+1);ix.push(k,b,k+1,k+1,b,b+1);}
  }
  const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  return obj(body,geo,m0);
 }
 function tube(parent,ps,r,mat,end=.75){
  const curve=new T.CatmullRomCurve3(ps.map(q=>new T.Vector3(...q))),a=low?11:19,k=low?5:7,
    g=keep(new T.TubeGeometry(curve,a,r,k,false)),p=g.attributes.position;
  for(let i=0;i<=a;i++){
   const t=i/a,c=curve.getPointAt(t),size=(1-end*t)*(.95+.105*Math.cos(i*.83));
   for(let j=0;j<=k;j++){const v=i*(k+1)+j;p.setXYZ(v,c.x+(p.getX(v)-c.x)*size,c.y+(p.getY(v)-c.y)*size,c.z+(p.getZ(v)-c.z)*size);}
  }g.computeVertexNormals();return obj(parent,g,mat);
 }
 const bell=shell([[.01,1.08],[.25,1.04],[.52,.98],[.79,.86],[1.08,.64],[1.26,.39],[1.39,.11],[1.44,.015],[1.42,-.19],[1.32,-.35],[1.16,-.48],[.98,-.53]],m.skin,crown?1.13:1);
 const inner=shell([[.02,.85],[.25,.78],[.61,.64],[.89,.43],[1.04,.17],[1.20,-.06],[1.12,-.22],[.81,-.43],[.38,-.55]],m.mantle);
 const rim=shell([[1.05,-.35],[1.23,-.33],[1.38,-.37],[1.43,-.44],[1.36,-.49],[1.21,-.51],[1.04,-.48]],m.ridge,crown?1.17:1);
 const heart=obj(body,u,m.heart,0,.026,0,.55,.44,.55);
 const nodes=[];
 for(let i=0;i<(crown?13:10);i++){
  const a=i/(crown?13:10)*Math.PI*2,x=Math.sin(a),z=Math.cos(a);
  tube(body,[[x*.29, .982,z*.29],[x*.69,.82,z*.69],[x*1.04,.53,z*1.04],[x*1.26,.11,z*1.26],[x*1.31,-.34,z*1.31]],.044,m.ridge,.22);
  const a0=obj(body,u,m.pulse,x*1.29,-.40,z*1.29,.103,.071,.103);a0.scale.x*=crown?1.5:1;nodes.push({a0,a});
  if(crown){
   const p=new T.Group();p.position.set(x*1.03,.39,z*1.03);p.rotation.y=a;body.add(p);
   tube(p,[[0,0,0],[.15,.22,.21],[.18,.48,.41],[.09,.73,.60]],.112,m.ridge,.95);
  }
 }
 const tendrils=[];
 for(let i=0;i<(crown?11:9);i++){
  const a=i/(crown?11:9)*Math.PI*2,P=new T.Bone();P.position.set(Math.sin(a)*1.12,-.46,Math.cos(a)*1.12);P.rotation.y=a;body.add(P);
  const Q=new T.Bone(),U=new T.Bone();Q.position.set(.13,-.7,.148);P.add(Q);U.position.set(.045,-.69,-.02);Q.add(U);
  const d=i%3*.173;
  tube(P,[[0,0,0],[.123,-.223,.13],[.165,-.47,.201],[.13,-.70,.148]],.11,m.cord,.36);
  tube(Q,[[0,0,0],[.055,-.24,.071],[.10,-.44,.08],[.045,-.69,-.02]],.078,m.ridge,.57);
  tube(U,[[0,0,0],[.017,-.26,.10],[-.061,-.53-d,.064],[-.10,-.83-d,-.073]],.056,m.cord,.96);
  if(i%2===0)tube(P,[[0,-.08,.035],[-.151,-.294,.10],[-.19,-.66,-.02],[-.27,-1.03,-.112]],.038,m.pulse,.95);
  tendrils.push({P,Q,U,a,d});
 }
 let fall=0;
 function pose(q,dt,clock){
  const active=q.phase==='warn',dead=q.hp<=0;
  fall+=(Number(dead)-fall)*Math.min(1,dt*7);root.position.set(q.x,q.y-fall*1.09,q.z);root.rotation.y=q.yaw||0;
  root.rotation.z=fall*1.48+(!reduced?Math.sin(clock*1.31+q.seed)*.071:0);
  const beat=clock*(active?3.50:1.75)+q.seed,stretch=reduced?1:1+Math.sin(beat)*.078,fold=active?.19:0;
  bell.scale.set(stretch+fold,1+(1-stretch)*.78-fold*.56,stretch+fold);
  inner.scale.copy(bell.scale);rim.scale.set(stretch+fold,1,stretch+fold);
  const signal=q.hit>clock&&!reduced?.8:active?.57:.28;m.heart.emissiveIntensity=signal+(reduced?0:Math.sin(beat)*.11);
  heart.scale.set(.55*stretch,.40+stretch*.067,.55*stretch);
  for(const {a0,a} of nodes){a0.scale.y=.068+((reduced?0:.03)*Math.sin(beat+a));}
  for(const {P,Q,U,a} of tendrils){
    P.rotation.x=Math.sin(beat+a)*.18+(active?.29:0);P.rotation.z=Math.cos(beat*.84+a)*.12;
    Q.rotation.x=Math.sin(beat+a-.67)*.31;Q.rotation.z=Math.cos(beat*.84+a-.31)*.17;
    U.rotation.x=Math.sin(beat+a-1.10)*.39;U.rotation.z=Math.cos(beat*.84+a-.49)*.28;
  }
 }
 return {root,pose,dispose(){for(const q of own)q.dispose();}};
}
const api={mount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenEchoMedusa=api;
})(typeof globalThis==='undefined'?window:globalThis);
