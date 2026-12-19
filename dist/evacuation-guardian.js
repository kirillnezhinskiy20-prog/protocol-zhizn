/* A giant quadrupedal guardian: sloping plates, three optical organs, curved segmented arms. */
(function(host){
'use strict';
function mount(T,R,doc,{low=false,reduced=false}={}){
 const root=new T.Group(),body=new T.Group();root.add(body);root.position.set(R.boss.x,.14,R.boss.z-.41);
 const own=[],keep=x=>(own.push(x),x);
 const tex=doc.createElement('canvas');tex.width=tex.height=192;
 const c=tex.getContext('2d'),im=c.createImageData(192,192);
 for(let i=0;i<192*192;i++){
  const u=i%192,v=Math.floor(i/192),j=i*4,fold=.50+.50*Math.sin(.31*v+2*Math.cos(u*.067)+1.2*Math.sin(u*.19)),
  scale=.58+.24*fold+.16*Math.cos(.156*v+.047*u)**2+.105*Math.sin(Math.sin(u*.69)*7.3+v*1.1);
  im.data[j]=112+scale*113;im.data[j+1]=101+scale*102;im.data[j+2]=121+scale*107;im.data[j+3]=255;
 }
 c.putImageData(im,0,0);const map=keep(new T.CanvasTexture(tex));map.encoding=T.sRGBEncoding;map.wrapS=map.wrapT=T.RepeatWrapping;
 const norm=(u,e,r)=>keep(new T.MeshPhysicalMaterial({color:u,emissive:e,emissiveIntensity:.23,roughness:r,clearcoat:.22,metalness:.1,map,side:T.DoubleSide}));
 const m={skin:norm(0x563b63,0x522645,.55),armor:norm(0x30374e,0x40334b,.61),pale:norm(0x807b9e,0x664069,.50),
  seam:norm(0x975e85,0x8c4075,.47),shade:norm(0x2d233b,0x2d2443,.51),
  cyan:keep(new T.MeshBasicMaterial({color:0xb8e6e1})),violet:keep(new T.MeshBasicMaterial({color:0xf2aace})),
  light:keep(new T.MeshPhysicalMaterial({color:0xa8d8dd,emissive:0x9fe5ee,emissiveIntensity:.76,roughness:.27,metalness:.18,transparent:true,opacity:.85,clearcoat:.62})),
  shield:keep(new T.MeshBasicMaterial({color:0x9c98ec,transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending,wireframe:true}))};
 const micro=host.Lumen?.surface(T,'stone',low);
 for(const layer of Object.values(m))if(layer.isMeshStandardMaterial&&!layer.transparent)micro?.apply(layer,.015);
 const ball=keep(new T.SphereGeometry(1,low?13:21,low?9:17)),ico=keep(new T.IcosahedronGeometry(1,1)),ring=keep(new T.TorusGeometry(1,.044,8,low?31:50));
 function obj(p,k,g,x=0,y=0,z=0,a=1,b=1,c=1){
  const n=new T.Mesh(g,m[k]);n.position.set(x,y,z);n.scale.set(a,b,c);p.add(n);return n;
 }
 function pipe(p,k,at,r,d=27,end=.81){
  const q=new T.CatmullRomCurve3(at.map(v=>new T.Vector3(...v))),n=low?Math.round(d*.59):d,s=low?6:10,
    g=keep(new T.TubeGeometry(q,n,r,s,false)),ps=g.attributes.position;
  for(let i=0;i<=n;i++){
   const t=i/n,a=q.getPointAt(t),size=(1-end*t)*(.93+.15*Math.sin(i*.77)+.069*Math.cos(i*.32));
   for(let j=0;j<=s;j++){const v=i*(s+1)+j;ps.setXYZ(v,a.x+(ps.getX(v)-a.x)*size,a.y+(ps.getY(v)-a.y)*size,a.z+(ps.getZ(v)-a.z)*size);}
  }
  g.computeVertexNormals();return obj(p,k,g);
 }
 function shell(p,k,ps,oct=low?19:31){
  const vertices=[],uv=[],ix=[];
  for(const [j,[y,w,d,z]] of ps.entries())for(let i=0;i<=oct;i++){
   const a=i/oct*2*Math.PI,f=1+.082*Math.cos(a*6+j*.61)+.061*Math.sin(a*9-j*.271);
   vertices.push(Math.cos(a)*w*f,y+.081*Math.sin(a*3+j*.31)*d,Math.sin(a)*d*f+z);uv.push(i/oct,j/(ps.length-1));
   if(j&&i<oct){const t=j*(oct+1)+i,k=t-oct-1;ix.push(k,t,k+1,k+1,t,t+1);}
  }
  const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return obj(p,k,geo);
 }
 shell(body,'armor',[[.23,.42,.49,-1.7],[.94,1.9,1.81,-1.2],[1.84,2.46,2.09,-.91],[2.78,2.8,2.2,-.68],[4.2,2.6,2.22,-.38],[5.00,2.24,2.21,-.19],[6.68,1.91,1.8,-.25],[7.29,1.02,1.1,-.38],[8.46,.39,.45,-.66],[8.98,.11,.14,-.94]]);
 shell(body,'skin',[[1.7,.32,.13,1.7],[2.24,1.16,.65,1.8],[3.3,1.86,.97,1.27],[4.05,2.07,1.05,1.12],[5.49,1.92,.88,1.27],[6.6,1.29,.70,1.51],[7.31,.27,.15,1.20]]);
 const limbs=[],horns=[],fins=[];
 for(const a of [-1,1]){
  const hood=new T.Group();hood.position.set(a*1.23,6.03,.82);body.add(hood);
  pipe(hood,'pale',[[0,0,0],[a*.71,.71,.37],[a*1.51,1.37,.18],[a*2.52,2.56,-.11],[a*3.23,3.83,-.69],[a*3.51,4.76,-1.52]],.63,36,.97);
  pipe(hood,'seam',[[a*.20,-.35,.27],[a*1.08,.61,.41],[a*1.71,1.06,.40],[a*2.71,2.90,.19],[a*3.10,3.43,-.11]],.17,25,.89);
  horns.push({hood,a});
  for(let i=0;i<4;i++){
   const y=2.11+i*1.0,sp=new T.Group();sp.position.set(a*(1.70+.18*Math.sin(i*.88)),y,1.08-i*.084);body.add(sp);
   pipe(sp,'pale',[[0,0,0],[a*.58,.44,.49],[a*.77,.36,1.07],[a*.34,-.11,1.54],[a*.12,-.41,1.23]],.34,26,.76);
   pipe(sp,'seam',[[a*.12,-.08,.11],[a*.63,.27,.49],[a*.69,.21,1.05],[a*.35,-.10,1.46]],.094,21,.93);
   fins.push({sp,a,i});
  }
  for(const [i,y] of [2.91,4.44,6.1].entries()){
   const arm=new T.Bone(),fore=new T.Bone(),claw=new T.Bone();arm.position.set(a*2.20,y,-i*.79);body.add(arm);
   fore.position.set(a*(2.85-i*.24),-.80,.08);arm.add(fore);
   claw.position.set(a*(1.48-i*.12),-1.10,.76);fore.add(claw);
   pipe(arm,'armor',[[0,0,0],[a*1.09,.19,-.22],[a*2.10,.02,-.10],[a*(2.85-i*.24),-.80,.08]],.56+i*.10,28,.44);
   pipe(arm,'pale',[[a*.11,.26,.11],[a*.88,.62,.18],[a*2.02,.37,.09],[a*(2.74-i*.23),-.47,.21]],.25,28,.90);
   obj(fore,'skin',ball,0,0,0,.49,.59,.56);
   pipe(fore,'armor',[[0,0,0],[a*.52,-.30,.14],[a*1.08,-.83,.48],[a*(1.48-i*.12),-1.10,.76]],.47,29,.59);
   pipe(fore,'seam',[[a*.10,.05,.22],[a*.63,-.43,.31],[a*1.14,-.66,.57]],.104,22,.86);
   for(let k=0;k<4;k++){
    const o=(k-1.5)*.24;
    pipe(claw,'pale',[[0,o,0],[a*.41,o-.09,.25],[a*.66,o-.36,.49],[a*.42,o-.58,.66]],.13+k*.011,18,.97);
   }
   limbs.push({arm,fore,claw,a,i});
  }
 }
 const head=new T.Group();head.position.set(0,7.23,1.20);body.add(head);
 shell(head,'armor',[[.0,.22,.21,.87],[.31,.62,.54,.60],[.73,1.18,.81,.56],[1.16,1.32,.90,.34],[1.80,.95,.73,.02],[2.21,.48,.41,-.36],[2.56,.04,.05,-.86]]);
 for(const [i,[x,y,z]] of [[0,1.01,1.30],[-.58,.81,1.29],[.58,.81,1.29]].entries()){
  const lens=obj(head,'cyan',ball,x,y,z,i===0?.37:.25,i===0?.185:.125,.136);lens.rotation.z=i===1?.44:i===2?-.44:0;
  obj(head,'shade',ring,x,y,z-.045,i===0?.38:.28,i===0?.19:.14,.21);
 }
 const core=new T.Group();obj(core,'light',ico,0,0,0,1.09,.93,.84);
 const field=obj(core,'shield',ball,0,0,0,1.48,1.18,1.05);
 const radius=obj(core,'violet',ring,0,0,.056,1.24,1.16,1);
 const gills=[];
 for(let i=0;i<18;i++){
  const a=i/18*Math.PI*2;
  const rib=obj(head,'armor',ball,1.08*Math.sin(a),.89*Math.cos(a),.42,.16,.47,.23);rib.rotation.z=-a;
  obj(rib,'violet',ball,0,.41,.81,.24,.31,.25);gills.push(rib);
 }
 let fall=0,previous=0,impact=0;
 function pose(q,dt,visible){
  const time=q.clock,dead=q.dead===true,waiting=q.wave<0&&!dead,warn=q.strike.some(s=>!s.done);
  root.visible=visible;core.visible=visible&&q.wave>=0&&q.bossHp>0;
  const t=q.bossPoint;core.position.set(t.x,t.y,t.z);field.visible=!q.exposed;radius.visible=q.exposed;
  fall+=(Number(dead)-fall)*Math.min(1,dt*1.16);
  body.position.y=-1.52*fall+(waiting?-.4:0)+(!reduced?Math.sin(time*.95)*.14:0);
  body.rotation.x=.14*fall+(warn?.13:0);body.rotation.z=fall*1.08;
  head.rotation.x=(warn?-.15:.033)+(!reduced?Math.cos(time*1.3)*.035:0);
  for(const {hood,a} of horns)hood.rotation.z=a*(warn?.13:.027)+(!reduced?Math.sin(time*1.04+a)*.04:0);
  for(const {sp,a,i} of fins)sp.rotation.z=a*(-.053+Math.sin(time*1.43+i*.42)*.072+(warn?.085:0));
  for(const {arm,fore,claw,a,i} of limbs){
   const f=time*(q.wave===2?1.11:.74)+i*.89;
   arm.rotation.z=a*(.18+Math.sin(f+a)*.09+(warn?-.17:0)+fall*.08);
   fore.rotation.x=.06+Math.cos(f*1.83+a)*.13+(warn?.19:0);
   claw.rotation.z=a*(Math.sin(f*1.38)*.17+(warn?.30:.063));
  }
  impact=reduced?0:Math.max(0,previous>q.bossHp&&q.bossHp>0?1:impact-dt*4);
  previous=q.bossHp;
  for(let i=0;i<gills.length;i++){
   const k=gills[i];k.rotation.x=(q.exposed?.85:.19)+(reduced?0:.092*Math.sin(i+time*3.1))+.49*impact;
  }
  head.rotation.x+=impact*.21;
  radius.rotation.z=reduced?0:time*.39;
 }
 return {root,core,pose};
}
const api={mount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenEvacuationGuardian=api;
})(typeof globalThis==='undefined'?window:globalThis);
