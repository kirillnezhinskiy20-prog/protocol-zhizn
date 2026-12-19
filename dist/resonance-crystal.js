/* C-01 is fictional. Its visual structure is not a chemical formula. */
(function(host){
'use strict';
function crystal(T,{casework=true,reduced=false}={}){
 const root=new T.Group(),sample=new T.Group();root.add(sample);
 const geo=[],mats=[],deco=[];
 let seed=301114;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
 const remember=g=>(geo.push(g),g);
 const reg=m=>(mats.push(m),m);
 const clear=reg(new T.MeshPhysicalMaterial({
  color:0x50b4e1,metalness:.06,roughness:.17,transparent:true,opacity:.49,depthWrite:false,emissive:0x1d63bc,emissiveIntensity:.31,clearcoat:.71,clearcoatRoughness:.16,side:T.DoubleSide,vertexColors:true
 }));
 const facet=reg(new T.MeshStandardMaterial({color:0x3c97c9,metalness:.39,roughness:.25,emissive:0x1971af,emissiveIntensity:.25,vertexColors:true}));
 const inside=reg(new T.MeshBasicMaterial({color:0x63d4fb,transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
 const vein=reg(new T.LineBasicMaterial({color:0x9de8ff,transparent:true,opacity:.29,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
 const base=reg(new T.MeshStandardMaterial({color:0x2a4655,metalness:.64,roughness:.423}));
 const rail=reg(new T.MeshStandardMaterial({color:0x849da4,metalness:.70,roughness:.38}));
 const gasket=reg(new T.MeshStandardMaterial({color:0x18272c,metalness:.21,roughness:.88}));
 const lamp=reg(new T.MeshStandardMaterial({color:0x49b6eb,emissive:0x24bdf4,emissiveIntensity:1.55,metalness:.12,roughness:.45}));
 const glass=reg(new T.MeshPhysicalMaterial({color:0xa8dee9,transparent:true,opacity:.14,depthWrite:false,metalness:.12,roughness:.17,side:T.DoubleSide}));
 function prism(b,m,shift=0){
  const n=7, rings=[];
  for(const [j,Y] of [-.50,-.32,.08,.51,.89].entries()){
   const row=[];
   for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n+.25+shift+(j===0?.34:j===4?.31:.06*j);
    const r=(.74+rand()*.32)*[.43,.95,1,.75,.14][j];
    row.push([Math.cos(a)*r+.07*j,Y+(rand()-.5)*(j===4?.104:.22),Math.sin(a)*r+.035*j]);
   }
   rings.push(row);
  }
  const pos=[],col=[];
  function tri(a,b,c,light){pos.push(...a,...b,...c);for(let z=0;z<3;z++)col.push(.49*light,.82*light,.97*light);}
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
   const k=(i+1)%n,r=rings[j],t=rings[j+1];
   const q=.55+rand()*.53;tri(r[i],t[i],r[k],q);tri(r[k],t[i],t[k],q*(.74+rand()*.28));
  }
  for(const j of [0,rings.length-1])for(let i=0;i<n;i++){
   const a=rings[j][i],b=rings[j][(i+1)%n];tri(a,b,[.13,j?1.01:-.55,.09],.71+rand()*.24);
  }
  const g=remember(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const o=new T.Mesh(g,m);b.add(o);return o;
 }
 const body=prism(sample,clear,.04);body.scale.set(.173,.38,.177);body.position.y=.257;body.rotation.set(.19,.261,-.34);body.renderOrder=4;
 const shades=[
  [ .09,.152,.036,.088,.254,.093,.05,-.2,-.61],[-.079,.113,.029,.083,.194,.087,-.41,.4,.52],
  [.019,.13,-.101,.079,.218,.088,.69,-.61,-.06],[-.046,.102,-.062,.087,.134,.090,.46,.88,.15]
 ];
 for(const [x,y,z,w,h,d,rx,ry,rz] of shades){
  const chip=prism(sample,facet,rand());chip.scale.set(w,h,d);chip.position.set(x,y,z);chip.rotation.set(rx,ry,rz);
 }
 const heart=prism(sample,inside,.23);heart.scale.set(.061,.227,.072);heart.position.set(.041,.247,.027);heart.rotation.set(.235,.31,-.27);heart.renderOrder=5;
 const points=[];
 for(let i=0;i<30;i++){
  const t=rand(),r=(rand()-.5)*.24,b=(rand()-.5)*.17;
  const x=r+.132*t,y=.13+t*.363,z=b;
  points.push(x,y,z,x+(rand()-.24)*.075,y+(rand()-.25)*.065,z+(rand()-.5)*.058);
 }
 const rays=remember(new T.BufferGeometry());rays.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const strokes=new T.LineSegments(rays,vein);sample.add(strokes);strokes.renderOrder=7;
 if(casework){
  const stand=new T.Group();root.add(stand);
  const c=remember(new T.CylinderGeometry(.5,.46,1,16)),b=remember(new T.BoxGeometry(1,1,1)),r=remember(new T.TorusGeometry(.35,.028,8,32));
  function put(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);stand.add(o);return o;
  }
  put(c,gasket,0,.043,0,.615,.086,.615);put(c,base,0,.091,0,.55,.09,.55);
  put(c,rail,0,.153,0,.449,.047,.449);put(r,lamp,0,.183,0,.511,.511,.86,Math.PI/2);
  put(c,base,0,.637,0,.536,.091,.536);put(c,rail,0,.687,0,.421,.03,.421);
  const cyl=remember(new T.CylinderGeometry(.224,.224,.459,36,1,true));
  const shroud=put(cyl,glass,0,.386,0,1,1,1);shroud.renderOrder=8;
  put(r,rail,0,.584,0,.655,.655,.61,Math.PI/2);put(r,rail,0,.205,0,.655,.655,.61,Math.PI/2);
  for(let i=0;i<4;i++){const a=i*Math.PI*.5+Math.PI*.25;put(b,gasket,Math.cos(a)*.214,.38,Math.sin(a)*.214,.034,.444,.034,0,a,0);}
  for(let i=0;i<6;i++)deco.push(put(b,i<2?lamp:rail,(i-2.5)*.046,.106,.251,.023,.023,.023));
  sample.position.y=.128;sample.scale.setScalar(.91);
 }
 let glow=0;
 function sync(delta,meter={intensity:18},time=0,{spin=false,rise=false}={}){
  const want=Math.max(0,Math.min(1,((meter?.intensity??18)-18)/66));
  glow+= (want-glow)*-Math.expm1(-Math.max(0,delta)*4.3);
  const breath=reduced?0:Math.sin(time*1.52)*.039;
  clear.emissiveIntensity=.20+glow*.92+breath;inside.opacity=.18+glow*.62+breath;
  vein.opacity=.18+glow*.38;lamp.emissiveIntensity=.96+glow*1.34;
  if(spin&&!reduced)sample.rotation.y+=delta*(.13+.14*glow);
  if(rise&&!reduced)sample.position.y=.05*Math.sin(time*1.2);
 }
 function dispose(){geo.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());}
 return {root,sample,sync,dispose,get glow(){return glow;}};
}
function lattice(T){
 const root=new T.Group(),radius=.078,g=new T.SphereGeometry(radius,13,9),axis=new T.Vector3(0,1,0),dv=new T.Vector3();
 const bond=new T.CylinderGeometry(.009,.009,1,6),ions=[
  new T.MeshStandardMaterial({color:0xd9a97b,roughness:.57,emissive:0x684d27,emissiveIntensity:.29}),
  new T.MeshStandardMaterial({color:0x52bad7,roughness:.52,emissive:0x25608b,emissiveIntensity:.52})
 ],l=new T.MeshBasicMaterial({color:0x67818b,transparent:true,opacity:.56});
 const knots=[],span=.22;
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++){
  const q=(i+j+k)%2,n=new T.Mesh(g,ions[q]);n.position.set((i-1.5)*span,(j-1.5)*span,(k-1.5)*span);
  n.scale.setScalar(q?.98:.72);root.add(n);knots.push(n);
 }
 const links=new T.Group();root.add(links);
 const slot=(i,j,k)=>(i*4+j)*4+k;
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++){
  const p=knots[slot(i,j,k)].position;
  for(const [a,b,c] of [[i+1,j,k],[i,j+1,k],[i,j,k+1]]){
   if(a>3||b>3||c>3)continue;
   const q=knots[slot(a,b,c)].position,m=new T.Mesh(bond,l);
   dv.copy(q).sub(p);m.position.copy(p).addScaledVector(dv,.5);m.scale.y=dv.length();
   m.quaternion.setFromUnitVectors(axis,dv.normalize());links.add(m);
  }
 }
 return {root,links,knots,dispose(){g.dispose();bond.dispose();l.dispose();ions.forEach(m=>m.dispose());}};
}
const api={crystal,lattice};
host.EdenResonanceArt=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
