/* Formed parts for the EDEN interior. Each section gives height, half-width,
   centre line, front offset, thickness and optional centre rib. */
(function(host){
 'use strict';
 function loft(T,keep,sections,n=36){
  const pos=[],uv=[],tri=[];
  const shape=t=>Math.sign(t)*Math.pow(Math.abs(t),.67);
  for(let j=0;j<sections.length;j++){
   const [y,w,c,z,d,r=0]=sections[j];
   for(let i=0;i<=n;i++){
    const a=2*Math.PI*i/n,s=Math.sin(a),q=Math.cos(a);
    const x=c+w*shape(s);
    pos.push(x,y,z+d*shape(q)+r*Math.pow(Math.max(0,q),10));
    uv.push(i/n,j/(sections.length-1));
    if(i&&j){const k=j*(n+1)+i;tri.push(k-n-2,k-n-1,k,k-n-2,k,k-1);}
   }
  }
  for(let i=1;i<n-1;i++){
   const end=(sections.length-1)*(n+1);
   tri.push(0,i+1,i,end,end+i,end+i+1);
  }
  const geo=keep(new T.BufferGeometry());
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(tri);geo.computeVertexNormals();
  // Smooth the UV seam down the centreline.
  const norm=geo.attributes.normal,v=new T.Vector3(),w=new T.Vector3();
  for(let k=0;k<pos.length/3;k+=n+1){
   v.fromBufferAttribute(norm,k).add(w.fromBufferAttribute(norm,k+n)).normalize();
   norm.setXYZ(k,v.x,v.y,v.z);norm.setXYZ(k+n,v.x,v.y,v.z);
  }
  return geo;
 }
 function finishes(T,keep,kind,targets){
  if(typeof Image==='undefined')return;
  const loader=new T.TextureLoader(),layers={};
  let ready=0,dead=false;
  keep({dispose(){dead=true}});
  for(const key of ['color','normal','surface']){
   const map=loader.load('art/eden16-'+kind+'-'+key+'.webp',obj=>{
    if(dead||++ready!==3)return;
    for(const [m,relief,tint=true] of targets){
     if(tint){m.map=layers.color;if(m.emissiveMap)m.emissiveMap=m.map;}
     m.normalMap=layers.normal;m.normalScale.set(relief,relief);
     if(tint)m.roughnessMap=layers.surface;
     m.metalnessMap=layers.surface;
     m.needsUpdate=true;
    }
   });
   map.encoding=key==='color'?T.sRGBEncoding:T.LinearEncoding;
   map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
   layers[key]=keep(map);
  }
 }
 // Swept pressings. The raised edge and the inner return have different
 // normals and occlusion. Looking along a row exposes the rolled lip.
 function fixtures(T,keep,doc){
  const ring=(w,h,r,cut,depth)=>{
   const p=[],uv=[],rgb=[],idx=[];
   const stack=[[0,-.55,.29],[0,.24,.64],[.18,.88,1],[.31,1,.95],[.56,1,.72],[.79,.72,.56],[1,.04,.32],[1,-.55,.16]];
   for(const [j,[k,z,t]] of stack.entries()){
    const x=w*.5-k*r,y=h*.5-k*r,c=cut-k*r*.58;
    const corners=[[-x+c,-y],[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c]];
    for(let i=0;i<8;i++){
     const [a,b]=corners[i];p.push(a,b,z*depth);uv.push(.5+a/w,.5+b/h);
     rgb.push(t,t,t);if(j){const n=j*8+i,l=j*8+(i+1)%8;idx.push(n-8,l-8,n,n,l-8,l);}
    }
   }
   const g=keep(new T.BufferGeometry());
   for(const [a,d,n] of [['position',p,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(a,new T.Float32BufferAttribute(d,n));
   g.setIndex(idx);g.computeVertexNormals();g.name='Eden-stamped-rim';return g;
  };
  const arc=(points,rad=.012,n=16)=>keep(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),n,rad,8));
  const bow=(w,h,r)=>arc([[-w/2,0,0],[-w*.49,0,h*.64],[-w*.38,0,h],[0,0,h],[w*.38,0,h],[w*.49,0,h*.64],[w/2,0,0]],r);
  const c=doc.createElement('canvas');c.width=512;c.height=256;
  const g=c.getContext('2d');g.fillStyle='#b8c5c6';g.fillRect(0,0,512,256);
  let seed=812;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<2700;i++){
   const x=rand()*512,y=rand()*256;
   g.fillStyle=i%4?'#f7ffff27':'#14232d32';g.fillRect(x,y,1+rand()*74,.25+rand()*.65);
  }
  for(let i=0;i<780;i++){
   const t=rand(),x=.5+rand()*511,y=rand()**3*22;
   g.fillStyle=t>.32?'#e1ececce':'#3e4242b5';g.fillRect(x,i%2?y:256-y,rand()*12,.9+rand()*2.2);
  }
  const map=keep(new T.CanvasTexture(c));map.anisotropy=4;map.encoding=T.sRGBEncoding;
  const rim=keep(new T.MeshStandardMaterial({map,vertexColors:true,metalness:.70,roughness:.36,roughnessMap:map,bumpMap:map,bumpScale:.0018,emissive:0x11191c,emissiveIntensity:.28}));
  rim.name='Eden-satin-cut-edge';
  return {ring,arc,bow,rim};
 }
 // A blade-space vascular network. Diffuse mottling, raised veins and the
 // waxy cuticle share the same coordinates on all bent and animated leaves.
 function venation(T,keep){
  const n=256,N=n*n,albedo=new Uint8Array(N*4),relief=new Uint8Array(N*4);
  let seed=34161;
  const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const channel=v=>Math.min(255,Math.max(0,Math.round(v)));
  for(let i=0;i<N;i++){
   const u=(i%n+.5)/n*2-1,t=(Math.floor(i/n)+.5)/n;
   const d=Math.abs(u),a=Math.max(0,1-t);
   const v=t*10.4-1.11*d-.90*d*d+Math.sin(d*3+t*11)*.08+(u>0?.32:0);
   const delta=v-Math.round(v);
   const midrib=Math.exp(-d/(.012+.033*a)),lateral=Math.exp(-Math.abs(delta)/(.025+.032*a))*(1-d);
   const fine=Math.abs(7*d+2.7*delta+.21*Math.sin(v*6.28));
   const cross=Math.exp(-Math.abs(fine-Math.round(fine))/.074)*Math.sin(d*Math.PI);
   const vein=midrib*.85+lateral*.60+cross*.13;
   const pigment=10*Math.sin(t*23+u*5)+6*Math.cos(d*15+v*1.12)+29*(noise()-.5)-19*d**4;
   const dry=(d**7+.37*t**6)*(.54+.46*Math.sin(t*35+u*4));
   albedo.set([channel(107+pigment+115*vein+85*dry),channel(164+pigment+63*vein+34*dry),channel(85+pigment*.8+52*vein-29*dry),255],4*i);
   relief.set([channel(94+135*vein+9*Math.sin(v*6.28)+noise()*16),channel(176+46*dry-53*vein+noise()*26),253,255],4*i);
  }
  const map=(name,bytes)=>{
   const m=keep(new T.DataTexture(bytes,n,n,T.RGBAFormat));m.name='eden-leaf-'+name;
   m.anisotropy=4;m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;m.needsUpdate=true;
   return m;
  };
  const color=map('cuticle',albedo),height=map('veins',relief);color.encoding=T.sRGBEncoding;
  return {map:color,bumpMap:height,roughnessMap:height,emissiveMap:color};
 }
 host.EdenCasting={loft,finishes,fixtures,venation};
})(window);
