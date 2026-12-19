/* Fictional civil transport capsule with original hull sections and cockpit. */
(function(host){
'use strict';
function craft(T,doc,{heavy=false}={}){
 const root=new T.Group();root.name=heavy?'edem-heavy-module':'edem-capsule-07';
 const buckets=new Map(),assets=[],marks=[],resources=new Set();
 const boxG=new T.BoxGeometry(1,1,1),cylG=new T.CylinderGeometry(.5,.46,1,16),globeG=new T.SphereGeometry(.5,11,7),ringG=new T.TorusGeometry(.36,.045,7,30);
 for(const g of [boxG,cylG,globeG,ringG])resources.add(g);
 const mat=(c,r=.68,m=.4,glow=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:c,emissiveIntensity:glow});
 const hard=mat(heavy?0x799094:0xb8c5c6,.49,.59),aux=mat(heavy?0x647882:0x7d969f,.61,.58),deck=mat(0x243849,.71,.40),
  black=mat(0x182637,.78,.28),rail=mat(0xa6bac4,.47,.77),rim=mat(0x50687a,.58,.67),
  cyan=mat(0x71d4ef,.46,.21,1.3),gold=mat(0xffb779,.55,.16,1.03),window=mat(0x2d6c92,.22,.48,.21);
 window.transparent=false;
 const materials=[hard,aux,deck,black,rail,rim,cyan,gold,window];
 function mesh(p,g,m,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);p.add(o);return o;
 }
 const R=heavy?[
  [-3.61,1.02,1.02],[-3.13,1.67,1.34],[-2.81,1.76,1.38],[2.08,1.80,1.37],[3.62,1.44,.99]
 ]:[
  [-3.27,.68,.44],[-2.82,1.45,.81],[-2.12,2.13,1.22],[-.81,2.39,1.54],[.84,2.44,1.66],[2.08,2.30,1.53],[3.23,1.82,1.10]
 ],segments=16,Y=heavy?1.69:1.55;
 const ring=(r,k,scale=1)=>{
  const [z,w,h]=r,a=2*Math.PI*k/segments;
  const x=w*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.81*scale;
  const y=Y+h*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.8*scale;
  return [x,y,z];
 };
 function addTri(m,a,b,c){
  const s=buckets.get(m)||[];s.push(...a,...b,...c);buckets.set(m,s);
 }
 for(let j=0;j<R.length-1;j++)for(let k=0;k<segments;k++){
  const n=(k+1)%segments,a=ring(R[j],k),b=ring(R[j],n),c=ring(R[j+1],n),d=ring(R[j+1],k);
  // Upper forward windscreen; darker graphite lower quarter and thermal nose panels.
  const u=j>=1&&j<=2&&k>=1&&k<=6&&!heavy;
  const m=u?window:k>=9&&k<=14?black:j===0?aux:(k%5===0?aux:hard);
  addTri(m,a,b,d);addTri(m,b,c,d);
 }
 for(let k=0;k<segments;k++){
  const n=(k+1)%segments;
  addTri(heavy?rim:aux,ring(R[0],k),[0,Y,-3.36],ring(R[0],n));
  // Leave the actual hatch aperture open behind its animated leaves.
  const a=ring(R.at(-1),k),b=ring(R.at(-1),n);
  const lip=p=>[p[0]*.57,Y+(p[1]-Y)*.94,p[2]+.025];
  addTri(deck,a,b,lip(a));addTri(deck,b,lip(b),lip(a));
 }
 for(const [m,positions] of buckets){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();resources.add(g);
  mesh(root,g,m,0,0,0);
 }
 const w=heavy?1.59:1.99;
 for(const s of [-1,1]){
  const x=s*w;
  mesh(root,boxG,deck,x,.72,-.06,.62,.34,4.52);
  mesh(root,boxG,rail,x,.88,-.08,.41,.13,4.16);
  mesh(root,boxG,cyan,x,.936,-.13,.263,.061,3.98);
  for(const z of [-2.05,1.79]){
   mesh(root,cylG,rail,x,.52,z,.155,.75,.154,0,0,s*.169);
   mesh(root,cylG,black,x+s*.104,.32,z,.236,.34,.22,0,0,s*.164);
   mesh(root,boxG,deck,x+s*.132,.135,z,.54,.215,.82);
   mesh(root,boxG,rim,x+s*.132,.235,z,.437,.035,.70);
  }
  for(const z of [-1.89,-1.43,-.97,.78,1.16,1.57]){
   mesh(root,boxG,black,x+s*.218,1.19,z,.269,.209,.118);
   mesh(root,boxG,rail,x+s*.238,1.23,z,.275,.051,.071);
  }
  mesh(root,cylG,rail,x+s*.12,1.29,2.27,.41,.69,.41,Math.PI/2);
  mesh(root,ringG,deck,x+s*.12,1.31,2.635,.58,.58,1.6);
  mesh(root,ringG,cyan,x+s*.12,1.31,2.64,.384,.384,1.1);
  mesh(root,boxG,gold,x*.83,1.93,2.36,.096,.545,.071,-.24,0,-s*.10);
 }
 for(let i=0;i<5;i++){
  mesh(root,boxG,rail,0,2.89,i*.365-.32,1.40,.08,.23);
  mesh(root,boxG,deck,0,2.972,i*.365-.327,1.14,.083,.15);
 }
 if(!heavy){
  for(const [x,y,z,w,h,d,rx,ry,rz] of [[.98,2.423,-2.16,.12,.064,1.63,.37,-.43,-.42],[-.98,2.423,-2.16,.12,.064,1.63,.37,.43,.42],[0,2.34,-2.517,.09,.08,1.38,.54,0,0]]){
   mesh(root,boxG,rail,x,y,z,w,h,d,rx,ry,rz);
  }
 }
 const zDoor=R.at(-1)[0]+.09;
 if(!heavy){
  const fabric=mat(0x263e50,.94,.13);materials.push(fabric);
  mesh(root,boxG,deck,0,.561,.76,2.50,.159,4.52);
  mesh(root,boxG,aux,0,.656,.54,1.21,.060,4.32);
  for(const a of [-1,1]){
   mesh(root,boxG,deck,a*.805,1.032,-.55,.65,.69,.74,.196);
   mesh(root,boxG,fabric,a*.805,1.415,-.365,.638,.813,.22,.175);
   mesh(root,boxG,rail,a*.805,1.865,-.44,.466,.18,.27,.12);
   mesh(root,boxG,rim,a*.805,.791,-.54,.55,.278,.70);
   mesh(root,boxG,rail,a*.805,1.395,-.222,.475,.107,.041);
   mesh(root,boxG,gold,a*.805,1.423,-.198,.190,.073,.018);
   mesh(root,boxG,rail,a*1.35,1.11,1.49,.182,.205,1.04);
   mesh(root,boxG,cyan,a*1.35,1.223,1.47,.112,.049,.85);
  }
  mesh(root,boxG,deck,0,.992,-2.015,2.676,.421,.48,-.10);
  mesh(root,boxG,cyan,0,1.259,-1.879,1.55,.050,.093);
 }
 
 for(const s of [-1,1]){
  mesh(root,boxG,rim,s*1.065,1.49,zDoor,.18,2.11,.232);
  mesh(root,boxG,cyan,s*1.057,1.62,zDoor+.132,.042,1.49,.044);
 }
 mesh(root,boxG,rail,0,2.56,zDoor,2.31,.14,.208);
 mesh(root,boxG,deck,0,.341,zDoor+.084,2.26,.265,.527);
 mesh(root,boxG,rail,0,.225,zDoor+.31,1.93,.077,.401);
 mesh(root,boxG,deck,0,.11,zDoor+.48,1.91,.094,.344);
 mesh(root,boxG,cyan,0,.161,zDoor+.575,1.41,.03,.067);
 const leaves=[];
 for(const a of [-1,1]){
  const door=new T.Group();door.position.set(a*.474,1.45,zDoor+.093);root.add(door);leaves.push([a,door]);
  mesh(door,boxG,heavy?aux:hard,0,0,0,.938,1.96,.14);
  mesh(door,boxG,deck,0,.22,.10,.723,1.121,.064);
  for(let i=0;i<4;i++)mesh(door,boxG,rim,0,-.61+i*.38,.148,.64,.166,.03,0,0,a*.136);
  mesh(door,boxG,cyan,-a*.406,.18,.142,.043,.564,.033);
 }
 function mark(label,sub,x,z,az){
  if(!doc?.createElement)return;
  const c=doc.createElement('canvas');c.width=512;c.height=192;const p=c.getContext('2d');if(!p)return;
  p.fillStyle='#192e3d';p.fillRect(0,0,512,192);p.strokeStyle='#9fbdc8';p.lineWidth=4;p.strokeRect(4,4,504,184);
  p.fillStyle='#c9e6ef';p.font='bold 54px monospace';p.fillText(label,26,93);
  p.fillStyle='#82bbcf';p.font='24px sans-serif';p.fillText(sub,28,141,455);
  const texture=new T.CanvasTexture(c);texture.encoding=T.sRGBEncoding;assets.push(texture);
  const m=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false});materials.push(m);
  const geo=new T.PlaneGeometry(1.34,.49);resources.add(geo);marks.push(mesh(root,geo,m,x,2.19,z,1,1,1,0,az));
 }
 mark(heavy?'АТЛАС / Т':'ЭДЕМ / 07',heavy?'ГРУЗОВОЙ МОДУЛЬ':'СПУСКАЕМЫЙ АППАРАТ',w+.34,.53,Math.PI/2);
 mark(heavy?'АТЛАС / Т':'ЭДЕМ / 07',heavy?'ГРУЗОВОЙ МОДУЛЬ':'СПУСКАЕМЫЙ АППАРАТ',-w-.34,.53,-Math.PI/2);
 let f=0;function tick(dt,open=false,reduced=false){
  const to=open?1:0;f=reduced?to:f+(to-f)*Math.min(1,dt*4.3);
  for(const [a,leaf] of leaves){leaf.position.x=a*(.474+.83*f);leaf.visible=f<.991;}
 }
 function dispose(){resources.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());assets.forEach(x=>x.dispose());}
 return {root,leaves,tick,dispose};
}
function interior(T,scene,doc){
 const root=new T.Group();root.name='capsule-cockpit';scene.add(root);
 const G={box:new T.BoxGeometry(1,1,1),tube:new T.CylinderGeometry(.5,.48,1,18)};
 const dark=new T.MeshStandardMaterial({color:0x192a38,roughness:.80,metalness:.25});
 const trim=new T.MeshStandardMaterial({color:0x6a8594,roughness:.53,metalness:.58});
 const light=new T.MeshStandardMaterial({color:0x7acee7,emissive:0x4ea0d4,emissiveIntensity:1.44,roughness:.44});
 const warm=new T.MeshStandardMaterial({color:0xa87854,emissive:0xb36a40,emissiveIntensity:.84,roughness:.56});
 const pad=new T.MeshStandardMaterial({color:0x223845,roughness:.93});
 const rails=[],gauges=[];
 function p(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const o=new T.Mesh(G[g],m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);root.add(o);return o;
 }
 p('box',dark,0,.59,-.60,5.15,.62,3.75);p('box',trim,0,.894,-1.51,4.70,.094,.81,-.091);
 p('box',dark,0,.79,-1.82,4.78,.44,.38);p('box',light,0,.930,-1.53,2.65,.054,.044);
 p('box',dark,0,3.48,-1.30,5.34,.42,1.65);p('box',trim,0,3.238,-2.11,4.78,.21,.148);
 for(const s of [-1,1]){
  p('box',dark,s*2.50,1.91,-.32,.48,3.95,3.70);
  p('box',trim,s*2.03,1.98,-1.97,.233,2.97,.25,-.11,s*.15,s*.16);
  p('box',dark,s*1.72,2.16,-2.08,.17,2.41,.185,-.11,s*.12,s*.13);
  p('box',light,s*1.67,2.57,-1.95,.067,.78,.08,-.09,0,s*.11);
  p('box',pad,s*1.13,.605,1.07,.752,.24,.83);
  p('box',pad,s*1.13,1.15,1.55,.707,1.04,.264,.17,0,0);
  p('box',trim,s*1.13,.343,1.21,.66,.23,.69);
  for(let i=0;i<7;i++){
   rails.push(p('box',i%3===0?warm:light,s*(.455+i*.197),.96,-1.62,.081,.099,.098,-.111));
  }
 }
 p('box',trim,0,1.021,-1.77,.679,.23,.101,-.12);
 p('box',dark,0,1.028,-1.7,.616,.177,.081,-.12);
 for(let i=0;i<7;i++)p('box',light,(i-3)*.075,1.047,-1.646,.048,.062+(i%3)*.02,.024,-.12);
 for(const side of [-1,1]){
  p('box',trim,side*.857,.944,-.30,1.11,.121,.68,-.088,side*.06);
  p('box',dark,side*.857,1.038,-.339,.97,.043,.55,-1.27,0,side*.052);
  p('box',pad,side*1.56,1.011,.287,.495,.12,.941,0,-side*.12);
  for(let i=0;i<5;i++){
   p('box',trim,side*(1.46+i*.048),1.080,.37+(i%2)*.116,.041,.045,.089,0,side*.087);
   p('box',i%3===0?warm:light,side*(1.46+i*.048),1.105,.37+(i%2)*.116,.024,.016,.06,0,side*.087);
  }
  p('box',trim,side*1.898,1.334,-.89,.099,.272,.612,0,0,side*.27);
  p('box',pad,side*2.00,1.918,-.53,.125,1.249,1.870,0,-side*.11,0);
  p('box',trim,side*2.03,1.94,-.77,.066,.059,1.44,0,-side*.11,0);
  if(doc?.createElement){
   const el=doc.createElement('canvas');el.width=420;el.height=208;const c=el.getContext('2d');
   if(c){const tex=new T.CanvasTexture(el);tex.encoding=T.sRGBEncoding;
    const m=new T.MeshBasicMaterial({map:tex,toneMapped:false,side:T.DoubleSide});
    const screen=new T.Mesh(new T.PlaneGeometry(.91,.514),m);
    screen.position.set(side*.857,1.077,-.317);screen.rotation.set(-1.27,0,side*.052);root.add(screen);
    gauges.push({c,tex,side});
   }
  }
 }
 for(const s of [-1,1])p('box',pad,s*.623,.963,.777,.487,.10,.53,0,s*.14);
 p('box',trim,0,.97,.40,.45,.096,.68,0,.05);
 for(let i=0;i<4;i++)p('box',i%2?light:warm,(i-1.5)*.084,1.027,.60,.056,.031,.061);
 let lastFrame=-9;
 
 function sync(frame){
  warm.emissiveIntensity=.59+.59*frame.heat;
  light.emissiveIntensity=1.18+.31*frame.ground;
  for(let i=0;i<rails.length;i++)rails[i].visible=i%4<1+Math.ceil((frame.atmosphere+frame.ground)*1.75);
  const moment=Math.floor(frame.elapsed*4);
  if(moment!==lastFrame){lastFrame=moment;
   for(const {c,tex,side} of gauges){
    c.fillStyle='#102832';c.fillRect(0,0,420,208);c.strokeStyle='#4b9db6';c.lineWidth=2;c.strokeRect(5,5,410,198);
    c.fillStyle='#9dd8ea';c.font='bold 30px monospace';c.fillText(side<0?'ЭДЕМ / 07':'КОНТУР СПУСКА',24,53,369);
    c.fillStyle='#74b1ca';c.font='21px monospace';c.fillText(side<0?'ПРИЁМНАЯ 07  /  ОК':'СТАДИЯ '+String(frame.phase+1).padStart(2,'0')+' / 08',24,91);
    c.strokeStyle=frame.heat>.1?'#e7b08c':'#65bdd1';c.lineWidth=2;c.beginPath();
    for(let i=0;i<48;i++){const X=22+i*7.9,Y=139+Math.sin(i*.26+moment*.43)*(7.0+(frame.atmosphere+frame.ground)*7);i?c.lineTo(X,Y):c.moveTo(X,Y);}
    c.stroke();c.fillStyle='#3e7186';c.fillRect(24,181,375,7);
    c.fillStyle='#8de4e4';c.fillRect(24,181,375*Math.min(1,frame.elapsed/29),7);tex.needsUpdate=true;
   }
  }
 }
 return {root,sync};
}
const api={craft,interior};
host.EdenDescentCapsule=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
