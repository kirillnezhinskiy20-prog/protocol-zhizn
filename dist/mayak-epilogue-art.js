/* Epilogue overlay: polar globe, animated alerts and the existing crew of Mayak. */
(function(host){
'use strict';
const rad=n=>n*Math.PI/180;
function mount(T,R,E,doc,{base,irisFactory,vectorFactory,atlasFactory,low=false,reduced=false}={}){
 const b=base.mount(T,R,doc,{low,reduced,mayak:true}),scene=b.scene;
 const iris=irisFactory.mount(T,doc,scene,{low,reduced}),vector=vectorFactory.mount(T,scene,doc,{low,reduced,hologram:false}),atlas=atlasFactory.create(T);
 scene.add(atlas.root);atlas.root.position.set(-5.4,0,-12.1);atlas.root.rotation.y=.78;
 const globe=new T.Group();globe.position.set(-6.48,2.4,-59.6);scene.add(globe);
 const disk=new T.Mesh(new T.SphereGeometry(1.71,low?23:43,low?16:28),new T.MeshStandardMaterial({color:0x31516a,roughness:.7,metalness:.20,emissive:0x15344a,emissiveIntensity:.43,transparent:true,opacity:.91}));
 globe.add(disk);
 function geo(lat,lon,r){const p=rad(lat),t=rad(lon);return new T.Vector3(r*Math.cos(p)*Math.sin(t),r*Math.sin(p),r*Math.cos(p)*Math.cos(t));}
 const meridian=new T.LineBasicMaterial({color:0x8db7d0,transparent:true,opacity:.33});
 for(const lat of [-65,-45,-20,0,20,45,65]){
  const v=[];for(let i=0;i<=72;i++)v.push(geo(lat,-180+i*5,1.76));
  const n=new T.Line(new T.BufferGeometry().setFromPoints(v),meridian);globe.add(n);
 }
 for(let lon=-180;lon<180;lon+=30){
  const v=[];for(let lat=-90;lat<=90;lat+=5)v.push(geo(lat,lon,1.761));
  globe.add(new T.Line(new T.BufferGeometry().setFromPoints(v),meridian));
 }
 const poles=[];
 for(const a of E.anomaly){
  const [lat,lon]=a,n=new T.Mesh(new T.SphereGeometry(.057,10,7),new T.MeshBasicMaterial({color:0xe9a7ca}));
  n.position.copy(geo(lat,lon,1.84));globe.add(n);poles.push(n);
 }
 const hoop=new T.Mesh(new T.TorusGeometry(1.98,.036,7,66),new T.MeshBasicMaterial({color:0xa9d2ec}));
 hoop.rotation.x=Math.PI*.5;hoop.position.y=-1.87;globe.add(hoop);
 const baseStand=new T.Mesh(new T.CylinderGeometry(.63,1.55,.25,17),new T.MeshStandardMaterial({color:0x52617f,roughness:.50,metalness:.46}));
 baseStand.position.set(-6.48,.153,-59.6);scene.add(baseStand);
 const colors=['#d1e6ed','#a9dee2','#f5c5a5'];
 function panel(x,y,z,title,copy,index){
  const c=doc.createElement('canvas');c.width=640;c.height=192;const p=c.getContext('2d');p.fillStyle='#153144';p.fillRect(0,0,640,192);
  p.strokeStyle=colors[index];p.lineWidth=4;p.strokeRect(4,4,632,184);p.fillStyle=colors[index];p.font='bold 43px system-ui';p.fillText(title,30,78,570);
  p.font='23px system-ui';p.fillText(copy,30,131,570);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const n=new T.Mesh(new T.PlaneGeometry(4.4,1.32),new T.MeshBasicMaterial({map:t}));n.position.set(x,y,z);scene.add(n);
 }
 panel(-2.39,3.54,-8.12,'ПРИЁМ ПАЦИЕНТОВ','ИРИС‑04 · ВЕДОМОСТЬ ЭВАКУАЦИИ',0);
 panel(3.21,3.97,-46.76,'С‑07 / НАБЛЮДЕНИЕ','ДОСТУП ПОД НАДЗОРОМ ИРИС',1);
 panel(1.75,3.61,-59.55,'ГЛОБАЛЬНЫЙ МОНИТОР','ОБРАБОТКА СИГНАЛОВ',2);
 function tick(cam,time,q,dt){
  b.tick(cam,dt,{time,locked:false,seal:0});
  globe.rotation.y=reduced?.42:time*.165+.42;globe.rotation.z=.36;
  for(const [i,n] of poles.entries()){n.visible=q.list.length>Math.min(2,i);n.scale.setScalar(reduced?1.13:1.04+.62*Math.sin(time*(1.9+i*.42)+i)*Math.sin(time*(1.9+i*.42)+i));}
  iris.root.position.set(-3.9,0,-10.51);
  iris.pose({x:-3.9,z:-10.51,yaw:.52,clock:time,inspecting:true,scanning:!q.manifest},{voice:false});
  atlas.pose(dt,{time,reduced,scan:reduced?0:.18*Math.sin(time*.91),aim:0});
  vector.pose({x:-3.47,z:-44.77,yaw:.74,speed:0,gesture:q.seventh?0:.26,phase:'idle',clock:time},{voice:false});
 }
 return {scene,tick};
}
const api={mount};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.EdenMayakEpilogueArt=api;
})(typeof globalThis==='undefined'?window:globalThis);
