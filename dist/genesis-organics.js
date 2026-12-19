/* Fictional organic structures: geometry, layered membranes and restrained proximity response. */
(function(host){
'use strict';
function mount(T,R,scene,doc,{low=false,reduced=false}={}){
 const resources=[],keep=a=>(resources.push(a),a),patches=[];
 const skin=keep(new T.MeshStandardMaterial({color:0x71546c,roughness:.48,metalness:.036,emissive:0x36213e,emissiveIntensity:.23}));
 const edge=keep(new T.MeshStandardMaterial({color:0x74617d,roughness:.35,metalness:.09,emissive:0x372b52,emissiveIntensity:.28}));
 const velvet=keep(new T.MeshStandardMaterial({color:0x413145,roughness:.79,metalness:.07,emissive:0x251a2d,emissiveIntensity:.11}));
 const pale=keep(new T.MeshStandardMaterial({color:0x99779d,roughness:.50,metalness:.03,emissive:0x4c2854,emissiveIntensity:.23}));
 const droplet=keep(new T.SphereGeometry(1,low?10:17,low?7:13));
 const small=keep(new T.IcosahedronGeometry(1,low?0:1));
 const textures=[];
 if(doc){
  const c=doc.createElement('canvas');c.width=128;c.height=256;
  const g=c.getContext('2d');if(g){
   const image=g.createImageData(128,256);let s=7971131;
   for(let i=0;i<128*256;i++){
    s=(Math.imul(s,1664525)+1013904223)|0;
    const u=i%128,v=i>>7,k=i*4;
    const v1=.5+.5*Math.sin(v*.34+3.4*Math.sin(u*.087)+Math.sin(v*.048)),v2=Math.pow(Math.abs(Math.cos(u*.206+2*Math.cos(v*.064))),.45);
    const v3=.5+.5*Math.cos(u*.16+v*.083),nd=(s>>>0)/4294967296;
    const n=96+v1*54+v2*61+v3*13+nd*21;
    image.data[k]=n;image.data[k+1]=n*.86;image.data[k+2]=n*.96;image.data[k+3]=255;
   }
   g.putImageData(image,0,0);
   const tex=keep(new T.CanvasTexture(c));tex.encoding=T.sRGBEncoding;tex.wrapS=tex.wrapT=T.RepeatWrapping;
   textures.push(tex);skin.map=tex;edge.map=tex;velvet.map=tex;pale.map=tex;
  }
 }
 function stem(points,radius,joints,parent,mat,taper=.70){
  const curve=new T.CatmullRomCurve3(points),steps=low?Math.max(9,Math.floor(joints*.65)):joints,rings=low?6:9;
  const g=keep(new T.TubeGeometry(curve,steps,radius,rings,false)),a=g.attributes.position;
  for(let i=0;i<=steps;i++){
   const k=i/(steps||1),p=curve.getPointAt(k),w=Math.max(.08,1-taper*k)*(.93+.12*Math.sin(k*57+radius*7));
   for(let j=0;j<=rings;j++){
    const n=i*(rings+1)+j;
    a.setXYZ(n,p.x+(a.getX(n)-p.x)*w,p.y+(a.getY(n)-p.y)*w,p.z+(a.getZ(n)-p.z)*w);
   }
  }
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,mat);parent.add(mesh);return {mesh,curve};
 }
 function membrane(parent,mat,rng,o,w,span){
  const pos=[],uv=[],indices=[];
  const h=low?9:16,k=low?5:9,bend=.38+rng()*.46;
  for(let i=0;i<=h;i++){
   const u=i/h,edge=Math.pow(Math.sin(Math.PI*u),.76)*w*(.57+.43*Math.sin(Math.PI*u*.91));
   for(let j=0;j<=k;j++){
    const v=j/k*2-1;
    const ridge=Math.max(0,1-Math.abs(v))*.21;
    pos.push(o.x+u*span, o.y-(v*edge)*.87+Math.sin(u*2.7)*.23, o.z+v*edge*.48+Math.sin(u*6.28+v*.9)*bend*.18+ridge);
    uv.push(u,j/k);
    if(i>0&&j<k){const p=(i-1)*(k+1)+j,n=i*(k+1)+j;indices.push(p,p+1,n,p+1,n+1,n);}
   }
  }
  const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mat);parent.add(mesh);return mesh;
 }
 function blob(parent,mat,x,y,z,w,h,d,geo=droplet){
  const a=new T.Mesh(geo,mat);a.position.set(x,y,z);a.scale.set(w,h,d);parent.add(a);return a;
 }
 for(const q of R.tendrils){
  let seed=q.s;
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
  const cluster=new T.Group();cluster.position.set(q.x,q.y,q.z);cluster.rotation.y=q.side===1?0:Math.PI;scene.add(cluster);
  const localPulse=keep(new T.MeshPhysicalMaterial({color:0xa768a1,roughness:.33,clearcoat:.37,transparent:true,opacity:.61,depthWrite:false,emissive:0x6d265e,emissiveIntensity:.25,side:T.DoubleSide,map:textures[0]??null}));
  const bright=keep(new T.MeshBasicMaterial({color:0xa98dcc,transparent:true,opacity:.62,depthWrite:false,toneMapped:true}));
  // A dense root meets the damaged fixture; secondary vessels grow from branches, not from arbitrary points.
  const trunk=new T.Group();cluster.add(trunk);
  blob(trunk,velvet,-.05,-.08,0,.52,.67,.67);
  blob(trunk,edge,.24,-.20,.05,.47,.33,.41);
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const span=q.span*.54;
  const backbone=stem([v(-.21,-.13,0),v(.27,-.032,-.10),v(span*.43,.24,.25),v(span*.62,.18,.59),v(span,.31,.85)],.147,39,trunk,skin,.84);
  const tie=stem([v(-.17,.23,.36),v(.33,.56,.47),v(span*.48,.86,.54),v(span*.91,.72,.68),v(span*1.03,1.02,1.06)],.093,31,trunk,edge,.86);
  const down=stem([v(-.31,-.34,.27),v(.27,-.56,.36),v(span*.31,-.87,-.08),v(span*.52,-1.12,-.19),v(span*.91,-1.31,-.02)],.113,36,trunk,skin,.89);
  const limbs=[];
  for(let j=0;j<(low?7:12);j++){
   const side=j%2===0?1:-1,k=(j+.75)/(low?8:13),b=j%3===0?tie.curve:j%3===1?backbone.curve:down.curve;
   const o=b.getPointAt(k),jitter=(rng()-.5)*.51;
   const q1=v(o.x+.27+rng()*.48,o.y+side*(.14+rng()*.48),o.z+jitter+.21);
   const q2=v(q1.x+.29+rng()*.67,q1.y+side*(.27+rng()*.43),q1.z+side*(.26+rng()*.41));
   const q3=v(q2.x+.19+rng()*.62,q2.y+side*.21,q2.z+side*.16);
   const v1=stem([o,q1,q2,q3],.038+rng()*.044,27,trunk,j%3===0?pale:edge,.95);
   if(j%3===1){
    const t=v1.curve.getPointAt(.51),p=v1.curve.getPointAt(.80);
    blob(trunk,localPulse,t.x,t.y,t.z,.087+rng()*.06,.097,.083);
    blob(trunk,bright,p.x,p.y,p.z,.037,.036,.028,small);
   }
   if(!low||j%3===2)limbs.push(membrane(trunk,localPulse,rng,o,.11+rng()*.15,.39+rng()*.81));
  }
  const spores=[];
  for(let i=0;i<(low?9:17);i++){
   const a=backbone.curve.getPointAt(.15+(i*.143)% .76),b=(rng()-.5)*.77;
   const p=blob(trunk,i%4===0?bright:localPulse,a.x+b,a.y+b*.93,a.z-.13+b,.055+rng()*.06,.063,.056,small);
   spores.push({p,h:p.position.y,x:p.position.x,z:p.position.z,n:rng()*6});
  }
  patches.push({q,cluster,trunk,localPulse,bright,limbs,spores,k:0});
 }
 function tick(cam,time,{scanning=false}={}){
  for(const a of patches){
   const dist=Math.hypot(cam.position.x-a.q.x,cam.position.z-a.q.z),
    response=(scanning?.18:0)+(1-Math.min(1,dist/6.4))*.74;
   a.k+=(response-a.k)*.10;a.cluster.visible=dist<(low?17:24);
   if(!a.cluster.visible)continue;
   const k=a.k,
    wave=reduced?0:Math.sin(time*(.9+a.q.s%5*.17)+a.q.s%7)*(.029+k*.06);
   a.trunk.scale.set(1+wave*.47,1+wave,1+wave*.46);
   a.localPulse.emissiveIntensity=.20+k*.65;a.localPulse.opacity=.52+k*.11;
   a.bright.opacity=.38+k*.54;
   for(const [i,p] of a.limbs.entries())p.rotation.y=reduced?0:Math.sin(time*1.83+i*.83)*(.016+.035*k);
   if(!reduced)for(const p of a.spores){p.p.position.y=p.h+Math.sin(time*1.8+p.n)*(.014+k*.026);p.p.rotation.z=time*.16+p.n;}
  }
 }
 return {tick,dispose(){patches.forEach(x=>scene.remove(x.cluster));resources.forEach(x=>x.dispose());},patches};
}
host.EdenGenesisOrganics={mount};
if(typeof module==='object'&&module.exports)module.exports={mount};
})(typeof window==='undefined'?globalThis:window);
