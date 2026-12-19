/* Five original/reused machine roles, posed from the base's physical schedules. */
(function(host){
'use strict';
function mount(T,R,doc,scene,{low=false,reduced=false}={}){
 const byId=new Map(),assets=[];
 const cyl=new T.CylinderGeometry(.50,.50,1,low?10:17),box=new T.BoxGeometry(1,1,1),bevel=new T.CylinderGeometry(.49,.65,1,6),
 shell=new T.SphereGeometry(1,low?11:19,low?7:13),ring=new T.TorusGeometry(.24,.028,8,24);
 const s=(c,r=.55,m=.35)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),led=c=>new T.MeshBasicMaterial({color:c});
 const mat={dark:s(0x263e50),light:s(0xb5c4c9),steel:s(0x667882),amber:s(0x988b67),olive:s(0x658778),glass:s(0x497e97,.25,.49),
  cyan:led(0x91e8ff),mint:led(0xa6efd7),gold:led(0xffcb88),black:s(0x151d27,.62,.27),pad:s(0x638d91,.72,.24)};
 assets.push(cyl,box,bevel,shell,ring,...Object.values(mat));
 const n=()=>new T.Group();
 function joint(o,x,y,z){const g=n();g.position.set(x,y,z);o.add(g);return g;}
 function part(o,k,g,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const m=new T.Mesh(g,mat[k]);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);o.add(m);return m;
 }
 function transport(){
  const root=n();scene.add(root);const pallet=joint(root,0,.50,0);
  part(root,'dark',box,0,.32,0,.88,.36,1.15);part(root,'steel',box,0,.491,0,.89,.16,1.21);
  part(root,'olive',bevel,0,.546,-.21,.91,.32,.5,Math.PI*.5);
  part(root,'mint',box,0,.552,.59,.56,.05,.024);
  const wheels=[];
  for(const a of [-1,1])for(const b of [-1,0,1]){
   const w=joint(root,a*.43,.21,b*.365);part(w,'black',cyl,0,0,0,.366,.10,.366,0,0,Math.PI*.5);
   part(w,'steel',cyl,a*.064,0,0,.226,.054,.226,0,0,Math.PI*.5);
   for(let j=0;j<4;j++)part(w,'mint',box,a*.097,.069*Math.cos(j*Math.PI*.5),.069*Math.sin(j*Math.PI*.5),.015,.034,.029);
   wheels.push(w);
  }
  for(const a of [-1,1]){
   part(root,'olive',box,a*.32,.45,.52,.13,.14,.67,-.05);
   part(root,'gold',box,a*.324,.417,.857,.102,.049,.025);
  }
  const mast=joint(root,.20,.63,-.376);
  part(mast,'dark',cyl,0,.23,0,.109,.539,.109);
  part(mast,'light',shell,0,.485,0,.20,.10,.13);
  part(mast,'mint',shell,0,.485,.08,.14,.061,.084);
  part(pallet,'olive',box,0,.23,.04,.68,.424,.84);
  part(pallet,'dark',box,0,.443,.04,.71,.075,.88);
  for(const a of [-1,1])part(pallet,'gold',box,a*.228,.31,.466,.131,.035,.016);
  return {root,pose(o){
   root.position.set(o.x,0,o.z);root.rotation.y=o.yaw;
   pallet.visible=o.carried||o.working;pallet.position.y=.49+(o.working?Math.sin(Math.min(1,o.time/2.5)*Math.PI)*.17:0);
   mast.rotation.y=reduced?0:Math.sin(o.clock*.63)*.24;
   for(const w of wheels)w.rotation.x=o.clock*o.speed*3.4;
  }};
 }
 function tall(role){
  const root=n();scene.add(root);
  const isEng=role==='engineer',isScience=role==='science';
  const base=isEng?'amber':isScience?'light':'dark',signal=isEng?'gold':isScience?'mint':'cyan';
  const spine=joint(root,0,1.04,0),head=joint(spine,0,.70,.051),arms=[],legs=[];
  part(spine,'dark',shell,0,.28,0,.31,.35,.226);
  part(spine,base,bevel,0,.29,.118,.63,.36,.49,Math.PI*.5);
  part(spine,'steel',bevel,0,.24,-.20,.56,.25,.39,Math.PI*.5);
  part(spine,signal,box,0,.32,.367,.26,.061,.047);
  for(const a of [-1,1]){
   part(spine,'dark',bevel,a*.216,.24,.227,.15,.23,.17,Math.PI*.5,0,a*.26);
   for(let j=0;j<5;j++)part(spine,'steel',box,a*.20,.11+j*.044,-.311,.082,.022,.028);
  }
  part(head,'dark',bevel,0,.11,0,isScience?.52:.55,.31,.31,Math.PI*.5);
  part(head,base,shell,0,.182,-.034,.27,.12,.19);
  part(head,'glass',shell,0,.15,.145,.226,.117,.077);
  if(isScience){
   for(const a of [-1,1])part(head,signal,cyl,a*.085,.15,.226,.102,.073,.102,Math.PI*.5);
   part(head,'steel',cyl,.18,.291,-.08,.037,.24,.037,0,0,-.17);
  }else{
   part(head,signal,box,0,.151,.22,.34,.044,.023);
   for(const a of [-1,1])part(head,'steel',cyl,a*.251,.12,.03,.13,.091,.13,0,0,Math.PI*.5);
  }
  const tablet=joint(spine,0,.20,.48);
  part(tablet,'dark',box,0,.02,0,.36,.041,.29);
  part(tablet,'glass',box,0,.049,0,.32,.016,.25);
  part(tablet,signal,box,0,.061,-.062,.20,.012,.018);
  for(const a of [-1,1]){
   const arm=joint(spine,a*.403,.405,0),fore=joint(arm,0,-.322,.043);
   part(arm,'black',shell,0,0,0,.129,.135,.12);
   part(arm,base,shell,a*.029,-.05,.049,isEng?.146:.108,.185,.126);
   part(arm,'steel',cyl,0,-.19,0,.136,.239,.133);
   part(fore,'dark',shell,0,0,0,.085,.097,.083);
   part(fore,base,bevel,0,-.163,0,.132,.276,.15);
   part(fore,'steel',shell,0,-.309,.065,.09,.08,.10);
   if(isEng&&a===1){
    part(fore,'dark',cyl,0,-.315,.166,.119,.243,.113,Math.PI*.5);
    part(fore,'gold',cyl,0,-.315,.295,.073,.047,.067,Math.PI*.5);
   }
   for(let k=0;k<3;k++)part(fore,'dark',shell,(k-1)*.056,-.361,.115,.024,.044,.025);
   arms.push({a,arm,fore});
   const hip=joint(spine,a*.147,-.058,-.03),knee=joint(hip,0,-.416,.01),foot=joint(knee,0,-.386,.035);
   part(hip,'dark',shell,0,0,0,.111,.108,.107);
   part(hip,base,bevel,0,-.229,.043,.209,.375,.235);
   part(knee,'dark',shell,0,.033,.032,.097,.086,.084);
   part(knee,'steel',cyl,0,-.175,0,.161,.315,.161);
   part(knee,base,shell,a*.029,-.155,.054,.106,.161,.092);
   part(foot,'black',shell,0,-.078,.055,.113,.055,.166);
   part(foot,'steel',shell,0,-.039,.089,.111,.068,.139);
   legs.push({a,hip,knee,foot});
  }
  return {root,pose(o){
   root.position.set(o.x,0,o.z);root.rotation.y=o.yaw+(o.working&&isEng?-.25:0);
   const wobble=o.speed>.1,phase=o.clock*8.6;
   spine.position.y=1.04+(wobble?Math.sin(phase*2)*.021:reduced?0:Math.sin(o.clock*.88)*.007);
   head.rotation.x=o.working?(isScience?.24:-.15):0;
   head.rotation.y=!reduced&&!wobble?Math.sin(o.clock*.94)*.179:0;
   tablet.visible=o.working&&isScience;
   for(const l of legs){const f=Math.sin(phase+l.a*1.57);
    l.hip.rotation.x=wobble?f*.48:0;l.knee.rotation.x=wobble?Math.max(0,-f)*.63:.075;
   }
   for(const r of arms){
    r.arm.rotation.x=o.working&&r.a===1?(isEng?-1.27+(reduced?0:Math.sin(o.time*7.2)*.19):isScience?-1.01:.0):wobble?Math.sin(phase+r.a*1.57)*.41:-.1;
    r.fore.rotation.x=r.a===1&&o.working?(isEng?-.61:-1.06):-.27;
   }
  }};
 }
 const sparkMat=new T.PointsMaterial({color:0xffe6aa,size:.052,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),sparkGeo=new T.BufferGeometry(),dots=new Float32Array(14*3);
 sparkGeo.setAttribute('position',new T.BufferAttribute(dots,3));assets.push(sparkMat,sparkGeo);
 const spark=new T.Points(sparkGeo,sparkMat);spark.frustumCulled=false;scene.add(spark);
 for(const q of R.robots){
  if(q.role==='medical'){const a=host.EdenIris04.mount(T,null,scene,{low,reduced});
   byId.set(q.id,{root:a.root,pose:o=>a.pose({x:o.x,z:o.z,yaw:o.yaw,clock:o.clock,speed:o.speed,inspecting:o.working}),dispose:a.dispose});
  }else byId.set(q.id,q.role==='transport'?transport():tall(q.role));
 }
 function tick(roster){
  for(const o of roster)byId.get(o.id)?.pose(o);
  const o=roster.find(a=>a.role==='engineer');spark.visible=!!o&&o.working&&!reduced&&!low;
  if(spark.visible){
   for(let i=0;i<14;i++){
    const u=(o.clock*2.7+i*.235)%1,psi=i*2.399;
    dots[i*3]=o.x+Math.sin(o.yaw)*.57+Math.sin(psi)*u*.38;
    dots[i*3+1]=1.20+u*.36-.28*u*u;
    dots[i*3+2]=o.z+Math.cos(o.yaw)*.57+Math.cos(psi)*u*.38;
   }
   spark.geometry.attributes.position.needsUpdate=true;
  }
 }
 return {tick,setVisible(v){byId.forEach(x=>{x.root.visible=v;});if(!v)spark.visible=false;},dispose(){byId.forEach(x=>{scene.remove(x.root);x.dispose?.();});assets.forEach(x=>x.dispose());}};
}
host.EdenMayakRobots={mount};
})(window);
