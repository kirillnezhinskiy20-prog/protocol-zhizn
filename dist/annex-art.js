/* The annex is intentionally local: no geometry, lighting or gameplay changes in other sectors. */
(function(host){
'use strict';
function build(T,scene,doc,{still=false}={}){
 const root=new T.Group();root.name='annex-service-and-array';root.visible=false;scene.add(root);
 const live=[];const keep=v=>(live.push(v),v);
 const mat=(color,roughness=.66,metalness=0,glow=0)=>keep(new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:glow}));
 const graphite=mat(0x293740,.7,.21),steel=mat(0x798590,.45,.53),copper=mat(0x946959,.49,.5);
 const voidBlack=mat(0x141d25,.85,.05),blue=mat(0x7dc7ea,.48,.12,.58),warm=mat(0xde875d,.55,.09,.66);
 const pulse=mat(0xcea075,.56,.05,.52),wire=mat(0x3c4651,.7,.18);
 const B=keep(new T.BoxGeometry(1,1,1)), C=keep(new T.CylinderGeometry(1,1,1,10));
 const staging=new Map(),pose=new T.Object3D();
 function part(g,m,x,y,z,w,h,d,a=0,b=0,c=0){
  let group=staging.get(m.id+':'+g.id);
  if(!group){group={g,m,s:[]};staging.set(m.id+':'+g.id,group);}
  group.s.push([x,y,z,w,h,d,a,b,c]);
 }
 const box=(...args)=>part(B,...args);
 // Keep equipment against the far walls. The two workstations stand further inward at x=±7.
 for(const side of [-1,1]){
  const lamp=side<0?blue:warm;
  for(const z of [-78.25,-83.9,-89.55]){
   const x=side*12.67;
   box(graphite,x,.31,z,1.08,.61,2.1);
   box(steel,x,.64,z,1.14,.12,2.18);
   part(C,steel,x,1.1,z,.45,.71,.45,Math.PI/2);
   part(C,copper,x,1.1,z+.41,.51,.14,.51,Math.PI/2);
   part(C,voidBlack,x,1.1,z+.51,.30,.10,.30,Math.PI/2);
   box(lamp,x,1.1,z+.567,.29,.04,.027);
   box(graphite,side*13.02,1.1,z-.55,.49,.68,.85);
   box(steel,side*13.01,1.47,z-.56,.50,.083,.86);
   for(let j=0;j<4;j++)box(voidBlack,side*12.756,.92+j*.109,z-.55,.021,.043,.62);
   box(graphite,side*11.87,2.96,z,1.38,.22,.59);
   box(lamp,side*11.87,2.829,z,1.19,.041,.19);
  }
  part(C,copper,side*12.52,2.37,-83.66,.086,17.4,.086,Math.PI/2);
  part(C,steel,side*12.77,2.48,-83.66,.061,17.4,.061,Math.PI/2);
  for(let i=0;i<6;i++){
   const z=-76.65-i*2.85;
   box(steel,side*12.66,2.47,z,.70,.076,.122);
   box(graphite,side*2.75,.026,z,.13,.025,1.56);
   box(lamp,side*2.75,.043,z,.038,.010,.79);
  }
  box(graphite,side*6.28,1.87,-93.47,.36,3.68,.37);
  box(steel,side*6.23,1.85,-93.25,.25,3.11,.16);
  box(lamp,side*6.24,2.96,-93.153,.068,.37,.025);
  box(graphite,side*8.6,2.07,-103.43,1.34,3.77,.43);
  box(steel,side*8.6,2.09,-103.177,1.18,3.53,.094);
  box(wire,side*8.6,1.98,-103.112,.87,2.56,.055);
  for(let i=0;i<8;i++)box(graphite,side*8.6,1.08+i*.214,-103.07,.75,.084,.045);
  box(lamp,side*8.6,3.44,-103.10,.81,.053,.041);
 }
 box(graphite,0,3.851,-93.37,12.79,.245,.44);
 box(steel,0,3.696,-93.36,12.20,.069,.42);

 // Shallow receiver at the far wall; never covers the freestanding return console.
 box(graphite,0,2.18,-103.44,4.77,3.43,.34);
 box(steel,0,.62,-103.20,4.54,.20,.14);
 const lathe=new T.LatheGeometry(
  Array.from({length:15},(_,i)=>{const u=i/14;return new T.Vector2(.03+1.57*u,.36*u*u);}),28
 );
 keep(lathe);
 const dish=mat(0x33474b,.74,.28);dish.side=T.DoubleSide;
 const mesh=new T.Mesh(lathe,dish);mesh.name='array-parabolic-dish';mesh.rotation.x=Math.PI/2;mesh.position.set(0,2.27,-103.23);root.add(mesh);
 const seamPoints=[];
 const zAt=r=>-103.22+.36*((r-.03)/1.57)**2;
 for(let spoke=0;spoke<12;spoke++){
  const a=spoke*Math.PI/6;
  for(let n=0;n<6;n++)for(const r of [.22+n*.219,.22+(n+1)*.219]){
   seamPoints.push(r*Math.cos(a),2.27+r*Math.sin(a),zAt(r));
  }
 }
 const seams=keep(new T.BufferGeometry());seams.setAttribute('position',new T.Float32BufferAttribute(seamPoints,3));
 root.add(new T.LineSegments(seams,keep(new T.LineBasicMaterial({color:0x304249}))));
 const rim=keep(new T.TorusGeometry(1.61,.045,7,32));
 const ring=new T.Mesh(rim,pulse);ring.name='array-status-ring';ring.position.set(0,2.27,-102.864);root.add(ring);
 part(C,graphite,0,2.27,-102.98,.094,.72,.094,Math.PI/2);
 part(C,steel,0,2.27,-102.59,.188,.19,.188,Math.PI/2);
 part(C,pulse,0,2.27,-102.473,.12,.052,.12,Math.PI/2);
 for(const side of [-1,1]){
  box(wire,side*.73,2.26,-102.79,1.18,.042,.062);
  box(steel,side*2.02,2.27,-103.15,.45,.27,.12);
 }
 for(const {g,m,s} of staging.values()){
  const o=keep(new T.InstancedMesh(g,m,s.length));root.add(o);o.frustumCulled=false;
  s.forEach(([x,y,z,w,h,d,a,b,c],i)=>{pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(a,b,c);pose.updateMatrix();o.setMatrixAt(i,pose.matrix);});
 }
 let phase=-1;
 function tick(now,quality,camera,relay,won){
  root.visible=!!camera&&camera.position.z<-68.5;
  if(!root.visible)return;
  const next=won?2:relay>=3?1:0;
  if(next!==phase){phase=next;const color=next===2?0xd7faff:next===1?0x76ecdb:0xcea075;pulse.color.setHex(color);pulse.emissive.setHex(color);}
  pulse.emissiveIntensity=phase===2?1.26:phase===1?.93:still||quality==='low'?.48:.45+.14*Math.sin(now*.0018);
 }
 return {root,tick,dispose(){scene.remove(root);for(const v of live)v.dispose?.();}};
}
host.EdenAnnexArt={build};
})(window);
