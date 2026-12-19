/* A short diegetic journal interaction; no input authority or save state. */
(function(host){
'use strict';
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const duration=.79;
function create(T,camera,clear,onOpen,onContact){
 const rig=new T.Group();rig.name='eden-journal-reach';camera.add(rig);rig.visible=false;
 const resources=[],keep=r=>(resources.push(r),r);
 const m=(color,roughness,metalness=0,emissive=0)=>keep(new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:emissive}));
 const knit=m(0x263646,.84,.04,.16),rib=m(0x394857,.75,.07,.15),steel=m(0x657785,.48,.43,.13),light=m(0x65c8cd,.33,.2,.55);
 const glove=m(0x242b2f,.77,.1,.15),skin=m(0x916656,.67,.03,.20),nail=m(0xb78d7b,.61,.03,.23);
 const soft=keep(new T.SphereGeometry(1,10,7)),shaft=keep(new T.CylinderGeometry(.75,1,1,11));
 const cube=keep(new T.BoxGeometry(1,1,1)),axis=new T.Vector3(0,1,0);
 function mesh(parent,g,mat,x=0,y=0,z=0,w=1,h=1,d=1){
  const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
 }
 const fore=mesh(rig,shaft,knit),sleeve=mesh(rig,shaft,rib),edge=mesh(rig,shaft,steel);
 const hand=new T.Group();rig.add(hand);
 const palm=mesh(hand,soft,skin,0,.037,0,.054,.072,.036);
 const heel=mesh(hand,soft,skin,.002,.003,.006,.046,.039,.037);
 const plate=mesh(hand,soft,steel,0,.039,.030,.042,.049,.015);
 const diode=mesh(hand,cube,light,.017,.041,.045,.012,.02,.004);
 const fingers=[];
 for(let i=0;i<5;i++){
  const thumb=i===4,l=thumb?.048:[.061,.070,.062,.047][i],r=thumb?.014:[.0125,.013,.012,.010][i];
  const base=new T.Group();base.position.set(thumb?-.052:(i-1.5)*.026,thumb?.03:.081-Math.abs(i-1)*.006,thumb?.006:0);
  hand.add(base);
  const mid=new T.Group();mid.position.y=l*.61;base.add(mid);
  const a=mesh(base,soft,skin,0,l*.24,0,r,l*.39,r*.83);
  const joint=mesh(base,soft,skin,0,l*.58,0,r*.98,r*.89,r*.88);
  const b=mesh(mid,soft,skin,0,l*.20,0,r*.84,l*.31,r*.72);
  const tip=mesh(mid,soft,nail,0,l*.36,r*.49,r*.62,l*.119,r*.29);
  fingers.push({base,mid,a,b,joint,tip,l,thumb});
 }
 const origin=new T.Vector3(),end=new T.Vector3(),look=new T.Vector3(),point=new T.Vector3(),normal=new T.Vector3(),
  shoulder=new T.Vector3(),wrist=new T.Vector3(),elbow=new T.Vector3(),segment=new T.Vector3(),travel=new T.Vector3(),
  offset=new T.Vector3(), fingertip=new T.Vector3(),toward=new T.Vector3(),away=new T.Vector3(),startRot=new T.Quaternion(),endRot=new T.Quaternion();
 const aimCamera=new T.PerspectiveCamera();
 let item=null,elapsed=0,contact=false,suited=false,suitLights=true,profile=null;
 function reset(cancelled=true){
  const previous=profile;profile=null;
  if(item){camera.position.copy(origin);camera.quaternion.copy(startRot);camera.updateMatrixWorld(true);}
  if(item?.userData.journalFX){item.userData.journalFX.alpha(0);item.userData.journalFX.progress?.(0);}
  item=null;rig.visible=false;elapsed=0;
  if(cancelled)previous?.onCancel?.();
 }
 function begin(prop,armor,palette,lights=true,options=null){
  if(item)return true;
  const fx=prop?.userData.journalFX;if(!fx)return false;
  prop.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  point.set(0,0,0);fx.touch.localToWorld(point);
  normal.set(0,0,1).transformDirection(fx.touch.matrixWorld);
  const projected=travel.copy(point).project(camera);
  if(projected.z< -1||projected.z>1||Math.abs(projected.x)>.83||Math.abs(projected.y)>.78)return false;
  away.copy(camera.position).sub(point);
  if(away.dot(normal)<.51)return false; // no reaching through the back or side of the screen
  origin.copy(camera.position);startRot.copy(camera.quaternion);
  end.copy(point).addScaledVector(normal,.86);
  end.y=Math.min(origin.y,point.y+.31);
  end.x+=Math.max(-.37,Math.min(.37,(origin.x-point.x)*.22));
  if(options?.stationary||origin.distanceTo(point)<1.07)end.copy(origin);
  for(let i=1;i<=9;i++){travel.copy(origin).lerp(end,i/9);if(!clear(travel.x,travel.z))return false;}
  aimCamera.position.copy(end);aimCamera.lookAt(look.copy(point).add(new T.Vector3(.05,.13,0)));endRot.copy(aimCamera.quaternion);
  item=prop;elapsed=0;contact=false;suited=!!armor;suitLights=lights;profile=options;
  steel.color.setHex(suited&&palette?palette[1]:0x657785);light.color.setHex(suited&&palette?palette[2]:0x65c8cd);
  rig.visible=true;return true;
 }
 function link(obj,a,b,w,d){
  obj.position.copy(a).lerp(b,.5);segment.copy(b).sub(a);obj.scale.set(w,segment.length(),d);
  obj.quaternion.setFromUnitVectors(axis,segment.normalize());
 }
 function tick(dt){
  if(!item)return false;
  elapsed+=Math.max(0,Math.min(Number(dt)||0,.064));
  if(elapsed>=duration){const complete=profile?.onOpen||onOpen;reset(false);complete();return true;}
  const focus=ease(elapsed/.34)*(1-ease((elapsed-.56)/.20));
  camera.position.copy(origin).lerp(end,focus);
  camera.quaternion.copy(startRot).slerp(endRot,focus);camera.updateMatrixWorld(true);
  const extend=ease((elapsed-.054)/.37),retract=ease((elapsed-.488)/.235),amt=extend*(1-retract);
  const hit=elapsed>=.428;
  offset.copy(point).addScaledVector(normal,(1-amt)*.14);
  camera.worldToLocal(offset);
  // Up-axis of the hand tracks the direction of the extended finger.
  wrist.set(.27,-.46,-.50);
  toward.set(-.35,.61,-.58).normalize();
  wrist.lerp(travel.copy(offset).addScaledVector(toward,-.137),amt);
  hand.position.copy(wrist);hand.quaternion.setFromUnitVectors(axis,toward);
  plate.visible=suited;diode.visible=suited&&suitLights;palm.material=heel.material=suited?glove:skin;
  fingers.forEach((v,i)=>{
   v.a.material=v.b.material=v.joint.material=suited?glove:skin;v.tip.visible=!suited;
   const curl=i===0?.52*(1-amt):.45+.53*amt;
   v.base.rotation.x=v.thumb?.19:curl*.91;v.base.rotation.z=v.thumb?.58:(i-1.5)*-.045*(1-amt);
   v.mid.rotation.x=v.thumb?.28:curl*.88;
  });
  // Position the articulated index pad exactly on the glass at contact.
  const finger=fingers[0];
  hand.updateWorldMatrix(true,true);
  finger.mid.localToWorld(fingertip.set(0,finger.l*.50,0));
  camera.worldToLocal(fingertip);
  hand.position.addScaledVector(travel.copy(offset).sub(fingertip),amt*.99);
  wrist.copy(hand.position);
  shoulder.set(.36,-.51,-.20);
  elbow.copy(wrist).lerp(shoulder,.77);elbow.x+=.109;elbow.y-=.03;
  link(fore,elbow,wrist,.044,.038);
  link(sleeve,shoulder,elbow,.067,.058);
  link(edge,travel.copy(wrist).lerp(elbow,.07),segment.copy(wrist).lerp(elbow,.23),.046,.043);
  const a=hit?.14*(1-ease((elapsed-.46)/.30)):0;
  item.userData.journalFX.alpha(a);
  item.userData.journalFX.progress?.(ease((elapsed-.428)/.25));
  if(hit&&!contact){contact=true;(profile?.onContact||onContact)?.();}
  return true;
 }
 return {get active(){return !!item;},begin,tick,reset,dispose(){reset();camera.remove(rig);resources.forEach(o=>o.dispose());}};
}
host.EdenJournalTap={create,duration};
})(typeof window==='undefined'?globalThis:window);
