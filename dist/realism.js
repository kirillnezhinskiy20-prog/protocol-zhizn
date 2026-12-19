/* Original set dressing for the EDEN infirmary and nighttime street. */
(function(host){
 'use strict';
 function build(T,scene,R){
 const root=new T.Group();scene.add(root);
 const geo=new Map(),mats=[],dynamic=[],fx=[],batch=new Map();
 const G=(x,y,z)=>{let k=[x,y,z].join();if(!geo.has(k))geo.set(k,new T.BoxGeometry(x,y,z));return geo.get(k)};
 const M=(color,metalness=.1,roughness=.7,emissive=0)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity:emissive});mats.push(m);return m};
 const box=(x,y,z,sx,sy,sz,m)=>{const g=G(sx,sy,sz),k=g.id+':'+m.id;if(!batch.has(k))batch.set(k,{g,m,at:[]});batch.get(k).at.push([x,y,z]);};
 const beam=(a,b,r,m)=>{const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start),g=new T.CylinderGeometry(r,r,dir.length(),8);
 const mesh=new T.Mesh(g,m);mesh.position.copy(start.add(end).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());root.add(mesh);geo.set('beam'+mesh.id,g);return mesh;};
 const steel=M(0x899aa4,.52,.45),dark=M(0x202c33,.5,.75),lining=M(0xc3cdd0,.27,.68),rubber=M(0x344c50,.03,.98),ceramic=M(0x71898e,.14,.67),tube=M(0x54797d,.47,.54);
 const lumen=M(0xbde9ed,.12,.3,1.3),warning=M(0xf89149,.39,.45,.6),signal=M(0x42cfa9,.35,.3,.85),asphalt=M(0x26373d,.33,.41),paint=M(0x8c7962,.22,.85);
 // Side wall and ceiling fittings only. The recovery bed is owned
 // by wake-art so it cannot overlap the legacy rendered placeholder.
 for(const side of [-1,1]){
   for(const z of [28,30.1,32.3,34.5]){
    box(side*3.1,3.54,z,.55,.21,1.63,dark);box(side*3.1,3.42,z,.39,.037,1.39,lumen);
   }
   beam([side*4.94,3.36,26.8],[side*4.94,3.36,35.18],.07,tube);
   beam([side*5.13,3.35,27.2],[side*5.13,3.35,35.2],.044,warning);
 }
 // Wet pavement, seams, drainage grates and midnight road markings.
 const rippleMap=host.document.createElement('canvas');rippleMap.width=rippleMap.height=128;
 const wet=rippleMap.getContext('2d'),wetGrad=wet.createRadialGradient(64,64,5,64,64,63);
 wetGrad.addColorStop(0,'rgba(255,255,255,.62)');wetGrad.addColorStop(.61,'rgba(255,255,255,.38)');wetGrad.addColorStop(1,'rgba(255,255,255,0)');
 wet.fillStyle=wetGrad;wet.fillRect(0,0,128,128);
 const wetTex=new T.CanvasTexture(rippleMap),wetMat=new T.MeshStandardMaterial({color:0x34494f,map:wetTex,metalness:.26,roughness:.31,transparent:true,opacity:.67,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const puddleGeo=new T.PlaneGeometry(1,1);const puddles=new T.InstancedMesh(puddleGeo,wetMat,24);root.add(puddles);geo.set('puddles',puddleGeo);mats.push(wetMat);
 const drop=new T.Object3D();
 for(let i=0;i<24;i++){
   const z=-14-i*.96,x=(i%2?1:-1)*(.51+(i*29%13)*.24);
   drop.position.set(x,-.004,z);drop.rotation.set(-Math.PI/2,0,(i%7)*.53);drop.scale.set(.36+(i%4)*.26,.84+(i%3)*.51,1);drop.updateMatrix();puddles.setMatrixAt(i,drop.matrix);
   if(i%3===0)box(0,.024,z,.12,.017,1.03,paint);
 }
 for(let i=0;i<10;i++)for(const side of [-1,1])box(side*5.34,.04,-14.5-i*2.6,.58,.055,.12,steel);
 if(T.InstancedMesh){const temp=new T.Object3D();for(const {g,m,at} of batch.values()){const mesh=new T.InstancedMesh(g,m,at.length);at.forEach(([x,y,z],i)=>{temp.position.set(x,y,z);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix)});mesh.receiveShadow=true;root.add(mesh)}}
 // Rain uses one draw call; only render when the player is outdoors.
 const data=new Float32Array(180*6);
 let seed=709;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
 const seeds=Array.from({length:180},()=>[random()*28-14,random()*7,-13.2-random()*25,.22+random()*.22]);
 const rainG=new T.BufferGeometry(),rainAttr=new T.BufferAttribute(data,3);rainG.setAttribute('position',rainAttr);
 const rainMat=new T.LineBasicMaterial({color:0x91bbc9,transparent:true,opacity:.35,depthWrite:false,blending:T.AdditiveBlending});
 const rain=new T.LineSegments(rainG,rainMat);rain.frustumCulled=false;root.add(rain);rain.visible=false;
 let last=0;
 function tick(time,q,camera){
  rain.visible=q!=='low'&&camera.position.z<-12.4&&camera.position.z>-38.8;
  if(!rain.visible||time-last<32)return;last=time;
  const count=q==='high'?180:100;rainG.setDrawRange(0,count*2);
  for(let i=0;i<count;i++){const [x,v,z,len]=seeds[i],y=(v+7-(time*.013%7))%7,t=i*6;
   data[t]=x;data[t+1]=y;data[t+2]=z;data[t+3]=x+.13;data[t+4]=y+len;data[t+5]=z+.04;}
  rainAttr.needsUpdate=true;
 }
 return {tick,dispose(){scene.remove(root);for(const g of geo.values())g.dispose();for(const m of mats)m.dispose();rainG.dispose();rainMat.dispose();wetTex.dispose();}};
 }
 host.EdenRealism={build};
})(window);
