/* Containment guardian: layered original sculpt, articulated appendages, luminous weak point. */
(function(host){
'use strict';
function mount(T,scene,R,{low=false,reduced=false,doc=null}={}){
 const root=new T.Group(),body=new T.Group(),jaw=new T.Group(),resources=[];
 const keep=x=>(resources.push(x),x);scene.add(root);root.add(body);body.add(jaw);
 const material=(color,emissive,roughness=.46,opacity=1)=>keep(new T.MeshPhysicalMaterial({
  color,emissive,emissiveIntensity:.23,roughness,metalness:.08,transparent:opacity<1,opacity,depthWrite:opacity===1,clearcoat:.22,side:T.DoubleSide
 }));
 const motley=material(0x825c72,0x522645),tissue=material(0x765076,0x6d2b63),shell=material(0x54475a,0x452a48,.59),
  dark=material(0x3e354c,0x352143,.54),vein=material(0xc08bac,0x8e426d,.36),edge=material(0x8f7993,0x5c3963,.61),
  tooth=material(0xc1aa9b,0x6b5750,.45),light=keep(new T.MeshBasicMaterial({color:0xbda2f6,transparent:true,opacity:.76,depthWrite:false})),
  coreMat=material(0xa6c2f0,0x9071d5,.31,.89),ringMat=keep(new T.MeshBasicMaterial({color:0xa8e9ff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));
 const points=new T.SphereGeometry(1,low?12:19,low?8:14),shard=new T.IcosahedronGeometry(1,low?0:1),
  ringGeo=new T.TorusGeometry(.90,.024,8,low?48:64);resources.push(points,shard,ringGeo);
 let seed=812838;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
 if(doc){
  const c=doc.createElement('canvas');c.width=128;c.height=256;const p=c.getContext('2d');if(p){
   const image=p.createImageData(128,256);
   for(let i=0;i<128*256;i++){
    const u=i%128,v=i>>7,k=i*4,a=Math.max(.31,.72+.26*Math.sin(v*.33+4.4*Math.sin(u*.081)+Math.cos(v*.066))+.12*Math.sin(u*.142-v*.06));
    const b=a*(.78+.22*Math.cos(u*.28+v*.09))+.17*rand();
    image.data[k]=161*b+58;image.data[k+1]=132*b+46;image.data[k+2]=157*b+49;image.data[k+3]=255;
   }
   p.putImageData(image,0,0);const map=keep(new T.CanvasTexture(c));map.encoding=T.sRGBEncoding;map.wrapS=map.wrapT=T.RepeatWrapping;
   for(const m of [motley,tissue,shell,dark,vein,edge,tooth])m.map=map;
  }
 }
 const scales=host.Lumen?.surface(T,'stone',low);
 for(const m of [motley,tissue,shell,dark,vein,edge,tooth])scales?.apply(m,.038);
 const blob=(p,g,m,x,y,z,w=1,h=1,d=1)=>{
  const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o;
 };
 const limb=(p,xyz)=>{
  const a=new T.Bone();a.position.set(...xyz);p.add(a);return a;
 };
 function spine(p,lines,radius,mat,tail=.82,steps=34){
  const curve=new T.CatmullRomCurve3(lines.map(a=>new T.Vector3(...a))),n=low?Math.round(steps*.64):steps,k=low?7:11;
  const geo=keep(new T.TubeGeometry(curve,n,radius,k,false)),a=geo.attributes.position;
  for(let i=0;i<=n;i++){
   const t=i/n,g=curve.getPointAt(t),w=(1-tail*t)*(.93+.19*Math.sin(i*.72)+.15*Math.sin(i*.27));
   for(let j=0;j<=k;j++){const v=i*(k+1)+j;a.setXYZ(v,g.x+(a.getX(v)-g.x)*w,g.y+(a.getY(v)-g.y)*w,g.z+(a.getZ(v)-g.z)*w);}
  }
  geo.computeVertexNormals();return blob(p,geo,mat,0,0,0);
 }
 function shellProfile(p,rings,mat,side=low?13:24){
  const pos=[],uv=[],ix=[];
  for(const [i,[height,w,d,offset]] of rings.entries())for(let j=0;j<=side;j++){
   const a=j/side*2*Math.PI,def=1+.09*Math.sin(a*7+i*.61)+.068*Math.cos(a*4-i*.38);
   pos.push(w*Math.cos(a)*def,height+.029*Math.sin(a*4),d*Math.sin(a)*def+offset);
   uv.push(j/side,i/(rings.length-1));
   if(i>0&&j<side){const p=(i-1)*(side+1)+j,n=i*(side+1)+j;ix.push(p,n,p+1,p+1,n,n+1);}
  }
  const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  return blob(p,geo,mat,0,0,0);
 }
 shellProfile(body,[[.47,.36,.33,-.77],[.81,1.28,1.02,-.64],[1.44,2.0,1.62,-.54],[2.28,2.38,1.78,-.44],[3.17,2.17,1.80,-.31],[3.96,2.0,1.48,-.17],[4.58,1.67,1.26,-.054],[5.16,1.16,.90,.09],[5.76,.86,.73,.081],[6.26,.68,.48,.12],[6.94,.04,.05,-.015]],tissue);
 shellProfile(body,[[3.64,.24,.21,.67],[3.90,.82,.59,.56],[4.28,1.02,.68,.57],[4.84,1.11,.69,.52],[5.25,.84,.59,.45],[5.56,.42,.31,.32]],dark);
 // Heavy ribs follow the backbone; narrow illuminated recesses show moving tissue.
 const chitin=[],arms=[],feelers=[];
 for(const a of [-1,1]){
  for(let i=0;i<5;i++){
   const y=1.77+i*.61,x=a*(1.32+.23*Math.sin(i*.64)),z=.72+.13*Math.cos(i*.52);
   const p=limb(body,[x,y,z]);p.rotation.set(-.05-i*.031,a*.16,-a*.23);
   spine(p,[[0,-.17,-.41],[a*.33,.19,-.09],[a*.45,.09,.21],[a*.21,-.19,.47]],.30,shell,.74,30);
   const rim=spine(p,[[a*.05,-.27,-.32],[a*.44,.027,.02],[a*.40,-.12,.33],[a*.18,-.21,.56]],.061,vein,.79,27);
   chitin.push({p,a,i});
   if(i%2===0)blob(p,shard,edge,a*.22,.08,-.13,.53,.27,.54).rotation.z=a*.71;
  }
  const horn=limb(body,[a*.62,5.67,.35]);horn.rotation.z=a*-.14;
  spine(horn,[[0,0,0],[a*.20,.52,-.23],[a*.29,.94,-.35],[a*.63,1.36,-.21]],.28,edge,.96,31);
  spine(horn,[[a*.01,-.20,.04],[a*.37,.16,.10],[a*.57,.38,.15],[a*.68,.56,.27]],.19,shell,.97,26);
  for(let ix=0;ix<3;ix++){
   const eye=blob(body,points,light,a*(.34+ix*.24),5.41-ix*.19,1.01-ix*.09,.11-ix*.022,.069-ix*.012,.065);
   eye.rotation.z=a*(.33+ix*.11);
  }
  for(const h of [2.78,4.49]){
   const upper=limb(body,[a*1.54,h,.20]),lower=limb(upper,[a*1.60,.31,.27]),claw=limb(lower,[a*1.56,-.52,.40]);
   spine(upper,[[0,0,0],[a*.64,.21,.13],[a*1.27,.39,.24],[a*1.63,.32,.27]],.46,h>3?tissue:motley,.53,30);
   spine(upper,[[a*.12,.17,.22],[a*.51,.42,.27],[a*1.05,.44,.33],[a*1.62,.31,.31]],.18,edge,.90,25);
   blob(lower,points,dark,0,.03,.015,.32,.36,.30);
   spine(lower,[[0,0,0],[a*.41,-.09,.12],[a*1.01,-.11,.25],[a*1.54,-.48,.41]],.333,motley,.67,32);
   for(let i=0;i<3;i++)spine(claw,[[0,0,(i-1)*.12],[a*.49,-.037,(i-1)*.23],[a*.54,-.29,(i-1)*.33],[a*.24,-.56,(i-1)*.41]],.17-i*.031,tooth,.97,22);
   arms.push({a,upper,lower,claw,h});
  }
  for(let i=0;i<(low?4:7);i++){
   const p=limb(body,[a*(.79+i*.197),.93+i*.16,-.48+Math.sin(i)*.27]);
   spine(p,[[0,.04,0],[a*.48,-.22,.13],[a*(1.04+i*.089),-.49,.55],[a*(1.52+i*.136),-.74,.62+i*.32]],.14+rand()*.17,i%3===0?vein:dark,.96,31);
   feelers.push({a,p,i});
  }
 }
 jaw.position.set(0,4.92,1.26);
 blob(jaw,points,dark,0,-.115,.066,.64,.27,.48);
 for(let i=0;i<7;i++){
  const x=(i-3)*.131;
  spine(jaw,[[x,-.18,.41],[x,-.085,.46],[x*.98,.038,.48],[x*.91,.098,.41]],.069+.013*Math.cos(i),tooth,.97,12);
 }
 const core=blob(scene,shard,coreMat,0,4,0,.65,.71,.56);
 const halo=new T.Mesh(ringGeo,ringMat);scene.add(halo);
 const sparksGeo=keep(new T.BufferGeometry()),dots=new Float32Array((low?13:28)*3);sparksGeo.setAttribute('position',new T.BufferAttribute(dots,3));
 const spark=blob(scene,sparksGeo,keep(new T.PointsMaterial({color:0xc9a3f6,transparent:true,opacity:.66,size:.063,depthWrite:false,blending:T.AdditiveBlending})),0,0,0);
 scene.remove(spark);const stars=new T.Points(sparksGeo,spark.material);scene.add(stars);stars.frustumCulled=false;
 let at0;
 function pose(q,{visible=true,down=false,cam=null}={}){
  const t=q.clock??0,w=Math.max(0,Math.min(2,q.wave)),attack=q.attack,
   hit=attack?Math.min(1,attack.t/attack.wind):0,hot=!!q.shield,fall=down?1:0;
  root.position.set(R.boss.x,.22-fall*2.15,R.boss.z);root.visible=visible;
  body.rotation.y=attack?Math.sin(attack.aim)*(.19+hit*.34):Math.sin(t*.61)*.138;
  body.rotation.z=(reduced?0:Math.cos(t*1.13)*.045)+fall*.29;
  body.scale.y=1+(reduced?0:Math.sin(t*2.20+w*.89)*.033)+(attack?.type==='rings'?-.07*hit:0);
  jaw.rotation.x=(attack?.done?.44:attack?.21:.06);
  for(const r of chitin)r.p.rotation.z=r.a*(-.23+(reduced?0:Math.sin(t*1.15+r.i*.73)*.041)+(hot?.135:0));
  for(const a of arms){
   const b=Math.sin(t*1.71+a.a*.97+a.h);
   a.upper.rotation.set((attack?.done?.38:attack?-.25*hit:0)+(reduced?0:b*.153),a.a*(.12+(attack?.45*hit:0)),a.a*(.17+(attack?.39*hit:0)));
   a.lower.rotation.y=a.a*((reduced?0:b*.19)+(attack?.done?.73:.17));
   a.claw.rotation.x=(reduced?0:Math.cos(t*3.1+a.h)*.14)+(hot?.19:0);
  }
  for(const a of feelers)a.p.rotation.y=reduced?0:a.a*Math.sin(t*.80+a.i*.55)*.17;
  const b=q.boss;
  core.visible=visible&&!down;core.position.set(b.x,b.y,b.z);core.rotation.set(t*.45,t*.58,t*.24);
  core.scale.setScalar(hot?.79:.54);coreMat.emissiveIntensity=hot?1.31:.41;halo.visible=visible&&hot&&!down;
  halo.position.copy(core.position);if(cam)halo.quaternion.copy(cam.quaternion);ringMat.opacity=halo.visible?.68:0;
  if(halo.visible)halo.scale.setScalar(1.0+(!reduced?Math.sin(t*7.9)*.055:0));
  stars.visible=visible&&hot&&!reduced&&!down;
  if(stars.visible){
   for(let i=0;i<dots.length/3;i++){
    const u=(t*1.83+i*.112)%1,theta=i*2.399;
    dots[i*3]=b.x+Math.sin(theta)*u*1.28;dots[i*3+1]=b.y+u*.36+Math.cos(theta)*u*.71;dots[i*3+2]=b.z+u*.88;
   }sparksGeo.attributes.position.needsUpdate=true;
  }
 }
 return {root,pose,dispose(){scene.remove(root,core,halo,stars);resources.forEach(x=>x.dispose());}};
}
host.EdenGenesisGuardian={mount};
if(typeof module==='object'&&module.exports)module.exports={mount};
})(typeof window==='undefined'?globalThis:window);
