/* A fictional damaged maintenance machine with asymmetric mobile growth. */
(function(host){
'use strict';
function mount(T,scene,{low=false,reduced=false}={}){
 const root=new T.Group();scene.add(root);const kept=[],own=x=>(kept.push(x),x);
 const box=own(new T.BoxGeometry(1,1,1)),bolt=own(new T.CylinderGeometry(.50,.50,1,low?10:17)),
  sphere=own(new T.SphereGeometry(1,low?12:19,low?9:13));
 const steel=(color,roughness=.54,metalness=.45,emissive=0,emissiveIntensity=0)=>own(new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity}));
 const mat={plate:steel(0x7d7b79),rust:steel(0x795650,.66,.43),deep:steel(0x27323a,.5,.5),claw:steel(0x354648,.37,.45),
  tissue:steel(0x967297,.40,.12,0x632347,.55),purge:steel(0xa982aa,.39,.11,0x5b2b65,.40),wire:steel(0x57415b,.61,.41),
  orange:own(new T.MeshBasicMaterial({color:0xffa07f})),blue:own(new T.MeshBasicMaterial({color:0x89d7ee}))};
 const micro=host.Lumen?.surface(T,'alloy',low);
 for(const layer of Object.values(mat))if(layer.isMeshStandardMaterial&&!layer.transparent)micro?.apply(layer,.015);
 function armor(p,depth=.084){
  const n=new T.Shape();p.forEach(([x,y],i)=>i?n.lineTo(x,y):n.moveTo(x,y));n.closePath();
  const g=own(new T.ExtrudeGeometry(n,{depth,bevelEnabled:true,bevelSegments:low?1:3,bevelSize:.034,bevelThickness:.018,curveSegments:2}));
  g.translate(0,0,-depth*.5);return g;
 }
 const ta=armor([[-.31,-.23],[-.41,-.083],[-.365,.179],[-.266,.214],[-.03,.256],[.078,.103],[.204,.134],[.386,.014],[.344,-.212],[.214,-.283],[-.076,-.294]],.13);
 const plate=armor([[-.09,-.182],[-.13,-.057],[-.108,.163],[.067,.169],[.127,.106],[.105,-.143],[.064,-.19]],.099);
 const skull=armor([[-.163,-.137],[-.211,-.058],[-.187,.096],[-.111,.176],[.088,.183],[.172,.104],[.205,.012],[.167,-.121],[.061,-.171]],.15);
 const j=(p,x,y,z)=>{const a=new T.Bone();a.position.set(x,y,z);p.add(a);return a;};
 const part=(o,id,g,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0)=>{
  const a=new T.Mesh(g,mat[id]);a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(rx,ry,rz);o.add(a);return a;
 };
 const core=j(root,0,1.08,0),torso=j(core,0,.53,0),head=j(torso,-.011,.415,.053),breeders=[];
 part(core,'deep',sphere,0,.04,0,.276,.145,.218);
 part(core,'rust',plate,0,-.011,.188,1.75,1.0,1.15,.12,0);
 for(let i=0;i<5;i++)part(core,'deep',bolt,0,.071+i*.059,-.012,.415-i*.019,.035,.337-i*.041);
 part(torso,'deep',ta,0,-.013,-.179,1.01,1.07,1);
 part(torso,'plate',ta,-.041,-.013,.071,1.11,1.08,1.03);
 part(torso,'rust',ta,-.041,-.06,-.143,1.05,1.07,1.02,0,Math.PI);
 part(torso,'claw',plate,-.139,.083,.176,.94,.71,.81,0,.12,-.33);
 part(torso,'orange',box,-.127,.120,.225,.161,.021,.022,0,0,-.24);
 for(let i=0;i<7;i++)part(torso,'deep',bolt,-.24+Math.sin(i*.48)*.18,-.21+i*.054,.201,.031,.023,.031,Math.PI*.5);
 part(head,'deep',skull,-.02,.024,0,1.10,1.04,1.15);
 part(head,'plate',skull,-.047,.096,.061,.92,.78,.85,0,0,.10);
 part(head,'claw',plate,0,-.065,.149,1.13,.53,.85,.042);
 part(head,'deep',box,-.05,.077,.165,.252,.073,.043,0,0,.088);
 part(head,'blue',box,-.111,.081,.192,.096,.024,.021,0,0,.088);
 const eye=part(head,'orange',sphere,.078,.073,.207,.042,.034,.022);
 function stem(parent,p,r,m){
  const path=new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),g=own(new T.TubeGeometry(path,low?13:24,r,low?6:9,false));
  const attr=g.attributes.position,size=low?13:24,n=low?6:9;
  for(let i=0;i<=size;i++){
   const k=i/size,c=path.getPointAt(k),w=(1-k*.84)*(.92+Math.sin(i*.72)*.092);
   for(let j=0;j<=n;j++){const v=i*(n+1)+j;attr.setXYZ(v,c.x+(attr.getX(v)-c.x)*w,c.y+(attr.getY(v)-c.y)*w,c.z+(attr.getZ(v)-c.z)*w);}
  }
  g.computeVertexNormals();return part(parent,m,g,0,0,0);
 }
 const limbs=[];
 for(const a of [-1,1]){
  const h=j(core,a*.19,-.057,-.04),k=j(h,0,-.42,.044),ft=j(k,0,-.403,.026);
  part(h,'deep',sphere,0,-.012,0,.124,.130,.105);
  part(h,a===1?'rust':'plate',plate,0,-.16,.093,1.16,.96,.90,.04,0,a*.12);
  part(k,'deep',sphere,0,.005,.024,.101,.116,.107);
  part(k,'claw',bolt,0,-.198,-.013,.178,.336,.186);
  part(k,'rust',plate,0,-.178,.079,.90,.88,.86,.12);
  part(ft,'deep',box,0,-.081,.083,.188,.18,.371,-.16);
  part(ft,'plate',plate,0,-.013,.102,.69,.66,.87,Math.PI*.43);
  const arm=j(torso,a*.401,.123,.012),elbow=j(arm,a*.047,-.367,.042),wrist=j(elbow,0,-.338,.047);
  part(arm,'deep',sphere,0,0,0,.152,.162,.135);
  part(arm,a===1?'deep':'plate',ta,a*.025,.011,.078,.53,.45,.54,0,0,a*-.43);
  part(arm,'claw',bolt,0,-.211,.002,.148,.294,.141);
  part(elbow,'rust',sphere,0,.018,.012,.097,.097,.092);
  part(elbow,a===1?'claw':'plate',plate,a*.038,-.131,.061,.84,.83,.80);
  part(wrist,'deep',sphere,0,-.014,.047,.089,.092,.093);
  for(let f=0;f<3;f++)part(wrist,a===1?'wire':'claw',bolt,(f-1)*.056,-.144,.071,.047,a===1?.193:.099,.055,.18,0,(f-1)*.23);
  if(a===1){
   for(let v=0;v<(low?4:8);v++){
    const s=v%2?1:-1,k=v/8;
    const o=j(arm,.024,-.023,.051);
    stem(o,[[0,.03,.046],[.217+k*.071,-.11+k*.12,s*.132],[.257+k*.107,-.28,s*.29],[.19+k*.23,-.52,s*.22]],.098-k*.042,v%2?'tissue':'purge');
    part(o,'tissue',sphere,.187+k*.071,-.156,s*.103,.098,.070,.08);breeders.push(o);
   }
   for(let i=0;i<4;i++){
    const q=j(torso,.19,.139,.166);stem(q,[[0,-.06,0],[.11,i*.047,.119],[.26,.19,i*.088],[.37,.35,i*.126]],.12-i*.015,i%2?'purge':'tissue');
    breeders.push(q);
   }
  }else{
   const q=j(arm,-.06,.051,-.12);
   stem(q,[[.02,0,-.03],[-.12,.18,-.14],[-.26,.28,-.189],[-.30,.42,-.22]],.056,'wire');
  }
  limbs.push({a,h,k,ft,arm,elbow,wrist});
 }
 const sparkMat=own(new T.PointsMaterial({color:0xf8c19c,size:.036,transparent:true,opacity:.83,depthWrite:false,blending:T.AdditiveBlending}));
 const points=new Float32Array(14*3),pGeo=own(new T.BufferGeometry());pGeo.setAttribute('position',new T.BufferAttribute(points,3));
 const spark=new T.Points(pGeo,sparkMat);torso.add(spark);spark.frustumCulled=false;
 const ease=x=>Math.min(1,Math.max(0,x));
 function pose(q,at){
  const walk=q.speed>.08&&q.mode!=='dead',tell=['tell','strike'].includes(q.mode),dead=q.mode==='dead',
   crack=q.mode==='stagger',time=Number(at)||0,h=dead?ease(q.time/.80):0;
  root.position.set(q.x,q.y-h*.55,q.z);root.rotation.set(tell?-.11:0,q.yaw,h*.91);
  core.position.y=1.08+(walk?Math.sin(time*8.15)*.024:0);
  torso.rotation.set(crack?-.16:tell?.189:0,walk?Math.sin(time*5.22)*.032:0,(!reduced?Math.sin(time*13.8)*.026:0)*(tell?1.8:1));
  head.rotation.x=(walk?Math.sin(time*4)*.03:0)+(tell?-.192:reduced?0:Math.pow(Math.sin(time*3.1),8)*.179);
  head.rotation.y=reduced?0:Math.sin(time*3.0)*.048;
  eye.visible=reduced||Math.sin(time*11.3)>.15||tell;
  for(const a of limbs){
   const f=Math.sin(time*5.3+a.a*1.57),lag=a.a===1?.52:1;
   a.h.rotation.x=walk?f*.48*lag:0;a.k.rotation.x=walk?Math.max(0,-f)*.51:.099;
   a.arm.rotation.x=tell?(a.a===1?-1.27:-.68):walk?f*.24*lag:a.a===1?-.22:-.03;
   a.arm.rotation.z=a.a*(tell?.23:.09);a.elbow.rotation.x=tell?-.57:-.25;
  }
  for(const [i,p] of breeders.entries())p.scale.setScalar(reduced?1:1+(.05+tell*.06)*Math.sin(time*4.8+i*.55));
  spark.visible=!low&&!reduced&&!dead&&(tell||crack||Math.sin(time*2.7)>.67);
  if(spark.visible){
   for(let i=0;i<14;i++){const u=(time*2.2+i*.361)%1,theta=i*2.399;
    points[i*3]=.27+Math.sin(theta)*u*.42;points[i*3+1]=.19+u*.36-.57*u*u;points[i*3+2]=.235+Math.cos(theta)*u*.45;
   }pGeo.attributes.position.needsUpdate=true;
  }
 }
 return {root,pose,dispose(){scene.remove(root);kept.forEach(x=>x.dispose());}};
}
host.EdenGenesisInfected={mount};
if(typeof module==='object'&&module.exports)module.exports={mount};
})(typeof window==='undefined'?globalThis:window);
