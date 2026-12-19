/* Chapter One sequencing; old checkpoints intentionally keep their original flow. */
(function(host){
'use strict';
function milestone({active=false,wake=0,diagnosed=false,suited=false,opened=false}={}){
 if(!active)return null;
 if(wake===0)return 'journal';
 if(!diagnosed&&wake<=2)return 'scan';
 if(!suited&&wake<=2)return 'suit';
 if(wake===1)return 'plants';
 if(wake===2)return 'chemistry';
 if(wake===3)return opened?'emitter':'locker';
 return 'complete';
}
function locker(T,parent,doc){
 const group=new T.Group();group.name='eden-prologue-locker-shroud';parent.add(group);
 const geo=new T.BoxGeometry(1,1,1),resources=[geo];
 const mat=(color,roughness=.49,metalness=.38,emissiveIntensity=.08)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity});resources.push(m);return m;};
 const amber=mat(0xe4a153,.55,.42,.23);
 const metal=mat(0x677e91),skin=mat(0xb7c9d4,.47,.35),black=mat(0x162533,.75,.22),lamp=mat(0x70dcef,.25,.19,1.08);
 const block=(g,m,x,y,z,w,h,d)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o;};
 block(group,black,0,1.213,-.287,1.34,.62,.083);
 for(const side of [-1,1]){
  block(group,skin,side*.638,1.223,-.004,.088,.613,.650);
  block(group,metal,side*.638,1.218,.327,.121,.618,.061);
  block(group,lamp,side*.603,1.224,.366,.016,.320,.014);
 }
 block(group,skin,0,1.528,-.015,1.35,.105,.645);
 block(group,black,0,1.473,.307,1.207,.069,.061);
 // The fixed header and diagonal amber corner marks remain visible when the door opens.
 for(const side of [-1,1])for(let n=0;n<3;n++){
  const stripe=block(group,amber,side*.638,1.44-n*.082,.380,.032,.056,.013);
  stripe.name='eden-sh01-amber-marker';stripe.rotation.z=-.49;
 }
 const mark=doc.createElement('canvas');mark.width=448;mark.height=96;
 const mc=mark.getContext('2d');mc.fillStyle='#261b12';mc.fillRect(0,0,448,96);
 mc.fillStyle='#f4bb68';mc.fillRect(10,9,7,78);mc.fillStyle='#fff0d4';
 mc.font='700 36px monospace';mc.fillText('ИЗЛУЧАТЕЛЬ',36,44);
 mc.font='18px monospace';mc.fillText('АВАРИЙНОЕ СНАРЯЖЕНИЕ / Ш-01',36,77);
 const markMap=new T.CanvasTexture(mark);markMap.encoding=T.sRGBEncoding;
 const markGeo=new T.PlaneGeometry(1.02,.216),markMat=new T.MeshBasicMaterial({map:markMap,toneMapped:false});
 const nameplate=new T.Mesh(markGeo,markMat);nameplate.name='eden-sh01-fixed-header';
 nameplate.position.set(0,1.675,.321);group.add(nameplate);resources.push(markGeo,markMat,markMap);
 const shutter=new T.Group();shutter.name='eden-emergency-locker-shutter';group.add(shutter);
 for(let i=0;i<6;i++)block(shutter,i%2?skin:metal,0,(i-2.5)*.084,0,1.177,.075,.042);
 block(shutter,black,0,-.268,.012,1.18,.063,.050);
 block(shutter,skin,0,-.249,.048,.282,.041,.046);
 // Moving grab bar and fixed seal follow the real shutter at every angle.
 if(host.EdenCasting?.fixtures){
  const keep=g=>(resources.push(g),g),kit=host.EdenCasting.fixtures(T,keep,doc);
  const fitting=(g,shape,m,x,y,z)=>{const a=new T.Mesh(shape,m);a.position.set(x,y,z);g.add(a);return a;};
  fitting(group,kit.ring(1.385,.683,.045,.098,.034),kit.rim,0,1.216,.358);
  fitting(shutter,kit.bow(.312,.044,.014),metal,0,-.248,.044);
  const screw=keep(new T.CylinderGeometry(.017,.017,.023,6));
  for(const e of [-1,1]){
   for(const y of [1.009,1.486])fitting(group,screw,metal,.65*e,y,.389).rotation.x=Math.PI/2;
   for(const i of [-2,-1,0,1])block(shutter,black,e*.437,i*.084,.024,.18,.012,.008);
  }
 }
 const graphic=doc.createElement('canvas');graphic.width=320;graphic.height=96;const c=graphic.getContext('2d');
 c.fillStyle='#061d29';c.fillRect(0,0,320,96);c.fillStyle='#f0b970';c.fillRect(9,8,7,80);c.fillStyle='#e6fbff';c.font='bold 23px monospace';c.fillText('АВАРИЙНЫЙ ШКАФ',27,39);c.font='16px monospace';c.fillText('ИЗЛУЧАТЕЛЬ / Ш-01',27,70);
 const t=new T.CanvasTexture(graphic);t.encoding=T.sRGBEncoding;const plate=new T.MeshBasicMaterial({map:t,toneMapped:false}),g=new T.PlaneGeometry(.61,.163),face=new T.Mesh(g,plate);resources.push(t,plate,g);face.position.set(0,.047,.029);shutter.add(face);
 let progress=0;
 function sync({active=false,opened=false,used=false,focus=false,dt=0,still=false,instant=false}={}){
  const level=active&&!used&&focus?.92:.30;
  lamp.color.setHex(focus?0xcaefff:0x70b3d0);
  lamp.emissive.setHex(focus?0xb7e8ff:0x5ea7c3);
  lamp.emissiveIntensity=level;
  group.userData.currentFocus=!!(active&&!used&&focus);
  group.visible=active;
  progress=still||instant?+opened:progress+(Number(!!opened)-progress)*(1-Math.exp(-dt*8));
  shutter.position.set(0,1.223+progress*.27,.326-progress*.27);shutter.rotation.x=-progress*1.35;
  if(parent.userData.displayUnit)parent.userData.displayUnit.visible=!used&&(!active||progress>.72);
 }
 return {group,shutter,sync,dispose(){parent.remove(group);for(const r of resources)r.dispose();}};
}
host.EdenChapterOne={milestone,locker};
if(typeof module==='object'&&module.exports)module.exports=host.EdenChapterOne;
})(typeof window==='undefined'?globalThis:window);
