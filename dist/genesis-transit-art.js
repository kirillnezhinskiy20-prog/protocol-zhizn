/* Short original overland service transport, with real cabin, traveling exterior and two companions. */
(function(host){
'use strict';
function mount(T,doc,{low=false,reduced=false}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x121e2e);scene.fog=new T.FogExp2(0x273148,.035);
 const cam=new T.PerspectiveCamera(57,1,.05,110);cam.position.set(.13,1.77,3.54);cam.rotation.order='YXZ';
 scene.add(new T.HemisphereLight(0xbcd8eb,0x4a5061,.76));
 const main=new T.DirectionalLight(0xc3d7ff,.66);main.position.set(1,6,-5);scene.add(main);
 const side=new T.PointLight(0x8ac7e6,1.45,12,1.55);side.position.set(-1.6,2.77,1.9);scene.add(side);
 const g=new T.BoxGeometry(1,1,1),cy=new T.CylinderGeometry(.50,.50,1,low?10:17),sphere=new T.SphereGeometry(1,low?11:20,low?8:12),resources=[g,cy,sphere];
 const m=new Map(),std=(color,roughness=.54,metalness=.33)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const create=(id,color,options={})=>{const mat=options.basic?new T.MeshBasicMaterial({color}):std(color,options.roughness,options.metalness);m.set(id,mat);resources.push(mat);};
 create('wall',0x667783);create('floor',0x41586c,{roughness:.72});create('dark',0x283c50);
 create('steel',0x728a94,{metalness:.63});create('rubber',0x202c38,{roughness:.79});create('ice',0xa0b8c2);
 create('cyan',0x8be4f3,{basic:true});create('light',0xd1e4f6,{basic:true});create('amber',0xe8c59d,{basic:true});
 create('tunnel',0x3a485a);create('mountain',0x323d53);create('cable',0x475262);
 const col=(base,key,geo,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
  const o=new T.Mesh(geo,m.get(key));base.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);return o;
 };
 const mine=(k,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>col(scene,k,g,x,y,z,w,h,d,rx,ry,rz);
 mine('floor',0,-.116,1.34,5.61,.228,8.06);
 for(let j=0;j<20;j++)mine('dark',0,.007,-2.445+j*.39,5.50,.019,.032);
 mine('wall',0,3.03,1.29,5.73,.19,7.99);
 for(let j=0;j<6;j++){
  const z=-2+j*.985;mine('dark',0,2.86,z,5.56,.19,.23);
  for(const s of [-1,1])mine('light',s*1.25,2.734,z,1.70,.037,.24);
 }
 for(const s of [-1,1]){
  mine('wall',s*2.83,.57,1.29,.21,1.17,8.02);
  mine('dark',s*2.85,2.74,1.30,.22,.52,8.02);
  mine('steel',s*2.73,2.41,1.30,.10,.08,7.90);mine('cyan',s*2.705,2.37,1.30,.06,.02,7.79);
  for(let i=0;i<5;i++){
   const z=-2.51+i*1.96;mine('steel',s*2.815,1.80,z,.17,1.33,.16);
  }
  for(const j of [1,2,3]){
   const z=-.04+j*.973;
   mine('rubber',s*2.20,.72,z,.71,.12,.87);
   mine('rubber',s*2.52,1.12,z,.13,.69,.74,0,0,s*.14);
   mine('steel',s*2.18,.37,z,.11,.73,.11);
  }
 }
 for(const s of [-1,1]){
  mine('wall',s*2.30,1.56,-2.68,.78,3.00,.24);
  mine('steel',s*1.87,1.67,-2.54,.18,2.25,.25);
  mine('dark',s*.83,.563,-2.64,.72,1.07,.20);
  mine('ice',s*.85,.892,-2.52,.62,.40,.081,.142);
 }
 mine('dark',0,.51,-2.64,4.14,1.01,.26);
 mine('steel',0,2.80,-2.56,4.32,.31,.32);
 mine('cyan',0,2.60,-2.40,3.54,.038,.029);
 mine('steel',0,1.79,-2.57,.108,1.61,.24);
 for(let i=0;i<8;i++)mine(i%2?'cyan':'amber',-.42+i*.12,.97,-2.46,.059,.044,.058,.24);
 const road=new T.Group();scene.add(road);
 const chunks=[];
 for(let i=0;i<9;i++){
  const a=new T.Group();road.add(a);chunks.push(a);
  col(a,'floor',g,0,-.72,-6,9.21,.30,12.09);
  for(const s of [-1,1]){
   col(a,'tunnel',g,s*5.08,1.51,-6,.76,4.64,12.1);
   col(a,'dark',g,s*4.596,.13,-6,.33,1.5,12.07);
   col(a,'steel',g,s*4.667,3.6,-6,.20,.18,11.88);
   col(a,'cable',cy,s*4.57,2.9,-6,.093,11.92,.093,Math.PI*.5);
   for(const z of [-2,-8]){
    col(a,'steel',g,s*4.57,2.51,z,.13,4.83,.16);
    col(a,i%3===0?'amber':'cyan',g,s*4.47,1.54,z,.044,.21,.091);
   }
  }
  col(a,'tunnel',g,0,4.67,-6,9.9,.45,12.08);
  col(a,'light',g,0,4.413,-1.47,2.12,.071,.32);
  col(a,'ice',g,0,-.552,-3.9,.11,.024,3.52);
 }
 const shutters=[mine('steel',-1.10,1.81,-2.73,2.19,1.71,.12),mine('steel',1.10,1.81,-2.73,2.19,1.71,.12)];
 const filmAtlas=host.EdenAtlas.create(T);
 filmAtlas.root.position.set(-1.87,.0,.73);filmAtlas.root.rotation.y=.72;scene.add(filmAtlas.root);
 const filmVector=host.EdenMayakVectorArt.mount(T,scene,doc,{low,reduced,hologram:false});
 function tick(q,dt,look=0){
  cam.position.set(.08,1.78+q.rock,3.54);cam.rotation.set(.017+q.rock*.65,-.04+look,0,'YXZ');
  for(let i=0;i<chunks.length;i++){
   const drift=((-q.tunnel)%12+12)%12;chunks[i].position.z=4.2-i*12+drift;
  }
  shutters.forEach((s,i)=>s.position.x=(i===0?-1:1)*(3.66-q.door*2.49));
  filmAtlas.pose(dt,{time:q.t,aim:0,scan:reduced?0:Math.sin(q.t*.81)*.13,reduced});
  filmVector.pose({x:1.75,z:1.11,yaw:-.58+Math.sin(q.t*.5)*.24,speed:0,gesture:q.t<17?.55:.24,phase:'idle',clock:q.t},{voice:q.t<17&&q.t>1.0});
  side.intensity=reduced?.88:1.05+.23*Math.sin(q.t*2.3);
 }
 function resize(w,h){cam.aspect=w/Math.max(1,h);cam.updateProjectionMatrix();}
 return {scene,cam,tick,resize,dispose(){filmAtlas.dispose?.();filmVector.dispose();resources.forEach(a=>a.dispose());}};
}
host.EdenGenesisTransitArt={mount};
})(window);
