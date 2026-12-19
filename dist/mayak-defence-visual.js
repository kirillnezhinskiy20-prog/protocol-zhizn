/* Fictional base security effects and first-person pulse view. No mapping to real hardware. */
(function(host){
'use strict';
function mount(T,scene,cam,R,{low=false,reduced=false}={}){
 scene.add(cam);const root=new T.Group();cam.add(root);
 const geo=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,low?10:17,low?6:11),
  tracer=new T.CylinderGeometry(.075,1,1,5),ring=new T.TorusGeometry(1,.038,7,30);
 const lit=c=>new T.MeshBasicMaterial({color:c}),std=c=>new T.MeshStandardMaterial({color:c,roughness:.43,metalness:.48});
 const m={skin:std(0x273c51),alloy:std(0x8ea7b8),hand:std(0x67818f),aqua:lit(0x8de4ff),gold:lit(0xc9a3ff),mint:lit(0x9fe5cd),amber:lit(0xffcb96),danger:lit(0xffaa89)};
 const part=(parent,mat,g,x,y,z,w,h,d)=>{const a=new T.Mesh(g,mat);a.position.set(x,y,z);a.scale.set(w,h,d);parent.add(a);return a;};
 part(root,m.skin,geo,0,.03,-.35,.174,.149,.64);
 part(root,m.alloy,geo,0,.10,-.27,.155,.040,.41);
 part(root,m.skin,geo,0,.04,-.665,.142,.118,.24);part(root,m.aqua,geo,0,.041,-.791,.072,.054,.021);
 part(root,m.hand,sphere,.06,-.17,-.18,.088,.071,.202);
 part(root,m.skin,sphere,-.085,-.089,-.51,.067,.068,.142);
 for(const s of [-1,1]){
  part(root,m.alloy,geo,s*.096,.062,-.36,.039,.096,.39);
  part(root,m.aqua,geo,s*.124,.069,-.46,.025,.042,.164);
  for(let i=0;i<4;i++)part(root,m.skin,geo,s*.076,.117,-.18-i*.055,.019,.016,.027);
 }
 const coil=part(root,m.gold,geo,0,.095,-.56,.102,.049,.15);
 const lamps=[],mark=new T.Group();scene.add(mark);
 const coords=[[-5.7,3.8,-10.41],[5.91,4.27,-20.4],[-5.73,4.16,-31.0],[-10.88,3.4,-45.5],[5.86,3.5,-42.25]];
 for(const p of coords){
  lamps.push(part(scene,m.danger,geo,p[0],p[1],p[2],.24,.104,.29));
 }
 const console=part(mark,m.amber,ring,-14.73,1.30,-34.56,.37,.37,.37);console.rotation.x=-Math.PI*.5;
 const specimen=part(mark,m.mint,ring,3.84,.23,-45.64,.41,.41,.41);specimen.rotation.x=-Math.PI*.5;
 const sparksGeo=new T.BufferGeometry(),dots=new Float32Array(20*3),sparksMat=new T.PointsMaterial({color:0xffe6ab,size:.054,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending});
 sparksGeo.setAttribute('position',new T.BufferAttribute(dots,3));const sparks=new T.Points(sparksGeo,sparksMat);sparks.frustumCulled=false;scene.add(sparks);
 const light=new T.PointLight(0xff8e64,0,13,1.6);scene.add(light);
 const trails=[],up=new T.Vector3(0,1,0);let kick=0;
 function event(q){
  if(q.type==='pulse')kick=1;
  if(!['pulse','allyPulse','repair'].includes(q.type)||!q.from||!(q.to||q.at))return;
  const to=q.to||q.at,a=new T.Vector3(q.from.x,q.from.y,q.from.z),b=new T.Vector3(to.x,to.y,to.z),v=b.sub(a),d=v.length();
  if(d<.09)return;
  if(trails.length>=40)scene.remove(trails.shift().mesh);
  const c=q.type==='repair'?m.mint:q.resonator?m.gold:m.aqua,w=q.type==='pulse'?.071:.031;
  const t=part(scene,c,tracer,a.x+v.x*.5,a.y+v.y*.5,a.z+v.z*.5,w,d,w);
  t.quaternion.setFromUnitVectors(up,v.normalize());trails.push({mesh:t,age:q.type==='repair'?.23:.12});
 }
 function tick(dt,time,{phase='lab',aim=false,extra=false,x=0,z=0}={}){
  const alert=phase==='alert'||phase==='fight',power=phase==='power';
  root.visible=phase==='fight';
  kick=Math.max(0,kick-dt*6.4);root.position.set(aim?.088:.29,-.266+(reduced?0:Math.sin(time*5.7)*.006),-.52+kick*.074);root.rotation.x=reduced?0:-kick*.146;
  coil.visible=extra;console.visible=power;specimen.visible=phase==='repair';
  const p=coords.reduce((best,p)=>Math.hypot(p[0]-x,p[2]-z)<Math.hypot(best[0]-x,best[2]-z)?p:best,coords[0]);
  light.position.set(...p);light.intensity=alert?(reduced?.59:.68+Math.sin(time*2.35)*.13):power?.30:0;
  lamps.forEach(a=>a.visible=alert||power);
  sparks.visible=(power||phase==='repair')&&!reduced&&!low;
  if(sparks.visible){
   for(let j=0;j<20;j++){
    const u=((time*2+j*.521)%1),k=j*2.399;
    dots[j*3]=-14.73+Math.sin(k)*u*.65;dots[j*3+1]=1.20+u*.44-.33*u*u;dots[j*3+2]=-34.56+Math.cos(k)*u*.65;
   }
   sparksGeo.attributes.position.needsUpdate=true;
  }
  for(let i=trails.length-1;i>=0;i--){
   const q=trails[i];q.age-=dt;if(q.age<=0){scene.remove(q.mesh);trails.splice(i,1);}
  }
 }
 return {event,tick,dispose(){[geo,sphere,tracer,ring,sparksGeo,sparksMat,...Object.values(m)].forEach(a=>a.dispose());}};
}
host.EdenMayakDefenceVisual={mount};
})(window);
