/* Fictional support emitter, scaled from the Eden pickup model. */
(function(host){
'use strict';
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
function friendlyOnBeam(origin,ray,range,f){
 const x=f.x-origin.x,z=f.z-origin.z,flat=ray.x*ray.x+ray.z*ray.z;
 if(!flat)return false;
 const t=(x*ray.x+z*ray.z)/flat;
 if(t<0||t>=range)return false;
 const bodyY=origin.y+t*ray.y;
 return (t*ray.x-x)**2+(t*ray.z-z)**2<f.r*f.r&&bodyY>=(f.y??0)&&bodyY<=(f.y??0)+(f.h??1.8);
}
function pick(T,{origin,view,forward,targets,friends=[],blocked,worldClear}){
 const choices=[];
 for(const q of targets){
  if(!q||q.alive===false||q.shielded||!Number.isFinite(q.x)||!Number.isFinite(q.z))continue;
  const to=new T.Vector3(q.x,q.y??.72,q.z),v=to.clone().sub(view);
  if(dot(v.normalize(),forward)<.75)continue;
  const ray=to.clone().sub(origin),distance=ray.length();
  if(distance<.74||distance>12.5)continue;
  ray.divideScalar(distance);
  if(blocked?.(ray,distance,origin)||worldClear&&!worldClear(origin,to)||friends.some(f=>friendlyOnBeam(origin,ray,distance,f)))continue;
  choices.push({q,to,distance,ray});
 }
 return choices.sort((a,b)=>a.distance-b.distance)[0]??null;
}
function mount(T,scene,root,id){
 const parts=host.EdenEquipment?.create?.(T,false,{display:true});if(!parts)return null;
 const human=['jordan','chico'].includes(id),pivot=new T.Group();pivot.name='companion-mini-emitter:'+id;
 pivot.position.set(human?.15:.128,human?.235:.306,human?.01:.018);
 const gun=parts.rig;gun.scale.setScalar(human?.228:.213);pivot.add(gun);root.add(pivot);
 const coreGeo=new T.SphereGeometry(.027,10,7),rayGeo=new T.CylinderGeometry(.010,.013,1,7,1);
 const cap=new T.MeshBasicMaterial({color:0xb6f8ff,toneMapped:false}),beam=new T.MeshBasicMaterial({color:0x42c8fa,transparent:true,opacity:.85,depthWrite:false,toneMapped:false});
 const pulse=new T.Mesh(coreGeo,cap),line=new T.Mesh(rayGeo,beam);
 pulse.visible=line.visible=false;scene.add(pulse,line);
 const forward=new T.Vector3(0,0,-1),up=new T.Vector3(0,1,0),q=new T.Quaternion(),origin=new T.Vector3(),aim=new T.Vector3(),target=new T.Vector3();
 let t=1,hold=0,cool=0;
 function fire(args){
  if(cool>0||!pivot.visible||!root.visible)return false;
  pivot.getWorldPosition(origin);
  const c=pick(T,{...args,origin});if(!c)return false;
  target.copy(c.to);aim.copy(c.ray);
  q.setFromUnitVectors(forward,aim);
  pivot.quaternion.copy(root.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
  parts.flash.getWorldPosition(origin);
  // Recheck the actual optical origin, not merely the pet’s shoulder.
  const final=pick(T,{...args,origin,targets:[c.q]});
  if(!final){pivot.quaternion.identity();return false;}
  aim.copy(final.ray);t=0;hold=.20;cool=.68;
  c.q.apply?.();return true;
 }
 function tick(dt,enabled,visible){
  cool=Math.max(0,cool-dt);hold=Math.max(0,hold-dt);pivot.visible=enabled&&visible;
  if(!pivot.visible){line.visible=pulse.visible=false;t=1;return;}
  if(!hold){pivot.quaternion.slerp(new T.Quaternion(),Math.min(1,dt*11));gun.position.z=0;}
  else gun.position.z=.026*hold/.20;
  const total=origin.distanceTo(target),span=total/38,old=Math.max(0,t-.039);t+=dt;
  pulse.visible=line.visible=t<span+.04;
  if(line.visible){
   const h=Math.min(t*38,total),tail=Math.min(old*38,h),length=Math.max(.018,h-tail);
   line.position.copy(origin).addScaledVector(aim,h-length*.5);
   line.scale.set(1,length,1);line.quaternion.setFromUnitVectors(up,aim);
   pulse.position.copy(origin).addScaledVector(aim,h);beam.opacity=Math.min(.91,Math.max(0,1-(t-span)*26));
  }
 }
 function dispose(){root.remove(pivot);scene.remove(pulse,line);gun.userData.dispose?.();beam.dispose();cap.dispose();coreGeo.dispose();rayGeo.dispose();}
 return {tick,fire,dispose};
}
host.EdenPetEmitter={mount,pick,friendlyOnBeam};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetEmitter;
})(typeof window==='undefined'?globalThis:window);
