/* EDEN / recovery bay. Geometry stays behind existing collision and interaction anchors. */
(function(host){
'use strict';
// Innermost visible edges of the cladding, shared with the walk bounds.
const telemetry=Object.freeze({x:-4.01,z:28.49,w:1.28,d:.79});
const cladding=Object.freeze({side:8.385,back:35.972,from:26.38});
const berths=Object.freeze([[-5.35,30.4,1],[5.10,31.8,-1],[0,34.62,1]].map(Object.freeze));
// Cabinet dimensions are also the source of truth for player movement.
const storage=Object.freeze([
 ...[-1,1].flatMap(side=>[27.97,30.19,32.41,34.63].map((z,index)=>({type:'tall',side:-side,x:side*8.09,z,w:1.10,d:1.78,index}))),
 ...[[-5.35,33.02,1],[-5.35,35.04,1],[5.10,34.46,-1]].map(([x,z,side],index)=>({type:'drawers',side,x,z,w:1.68,d:1.70,index})),
 ...[-1,1].map((side,index)=>({type:'stock',side:-side,x:side*5.98,z:27.72,w:1.02,d:1.04,index}))
].map(Object.freeze));

function fallPose(torn,fall){
 const u=torn?Math.min(1,Math.max(0,Number(fall)||0)):0;
 const curve=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 // The bench tips after the berth moves; both still settle in the same saved wreck positions.
 return {berth:curve(u),rack:curve((u-.24)/.76),shadow:torn&&u>.87};
}
function build(T,scene,doc,{still=false,registerLight=null}={}){
 const root=new T.Group();root.name='wake-art-bay';scene.add(root);
 const resources=[],keep=o=>(resources.push(o),o),makeCanvas=(w,h=w)=>{const a=doc.createElement('canvas');a.width=w;a.height=h;return a;};
 const random=(initial)=>()=>((initial=(Math.imul(initial,1664525)+1013904223)>>>0)/4294967296);
 function tex(c,srgb=true){const t=keep(new T.CanvasTexture(c));if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;}
 const shape=keep(new T.BoxGeometry(1,1,1)),panelFace=keep(new T.PlaneGeometry(1,1)),tube=keep(new T.CylinderGeometry(1,1,1,12)),bolt=keep(new T.CylinderGeometry(1,1,1,6));
 const instanceGroups=new Map(),tmp=new T.Object3D();
 const leftBerth=new T.Group(),intactReturn=new T.Group();leftBerth.name='wake-left-berth';intactReturn.name='wake-intact-left-return';
 const berthHome=[...berths[0]];leftBerth.position.set(berthHome[0],0,berthHome[1]);root.add(leftBerth,intactReturn);
 const tornSockets=new T.Group();tornSockets.name='wake-torn-berth-sockets';tornSockets.visible=false;root.add(tornSockets);
 let collecting=null;
 const solid=(color,roughness=.7,metalness=.1,em=0)=>keep(new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:em}));
 const append=(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
  const key=g.id+':'+m.id+':'+(collecting?.name||'room');if(!instanceGroups.has(key))instanceGroups.set(key,{g,m,entries:[],parent:collecting||root});
  instanceGroups.get(key).entries.push([x-(collecting?.position.x||0),y,z-(collecting?.position.z||0),w,h,d,rx,ry,rz]);
 };
 const box=(m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>append(shape,m,x,y,z,w,h,d,rx,ry,rz);
 function face(name,m,x,y,z,w,h,rx=0,ry=0,rz=0){
  const o=new T.Mesh(panelFace,m);o.name=name;if(/(?:telemetry|diagnostic-live)$/.test(name))host.EdenScreenMotion?.apply(m);o.position.set(x-(collecting?.position.x||0),y,z-(collecting?.position.z||0));o.scale.set(w,h,1);o.rotation.set(rx,ry,rz);(collecting||root).add(o);return o;
 }
 function coat(){
  const color=makeCanvas(384),height=makeCanvas(384),c=color.getContext('2d'),h=height.getContext('2d'),rand=random(721);
  const grad=c.createLinearGradient(0,0,384,384);grad.addColorStop(0,'#616b71');grad.addColorStop(.42,'#424e55');grad.addColorStop(1,'#222e35');
  c.fillStyle=grad;c.fillRect(0,0,384,384);h.fillStyle='#888';h.fillRect(0,0,384,384);
  for(let i=0;i<5800;i++){
   const x=rand()*384,y=rand()*384,w=1+rand()*12;
   c.fillStyle=i%4?'#cadce419':'#00091336';c.fillRect(x,y,w,rand()>.94?1.7:.6);
   h.fillStyle=i%3?'#acacac':'#676767';h.fillRect(x,y,w,.62);
  }
  for(const [x,y,a,b] of [[5,5,374,374],[17,18,348,348]]){
   c.lineWidth=x===5?5:1;c.strokeStyle=x===5?'#16252d':'#89939a85';c.strokeRect(x,y,a,b);
   h.lineWidth=x===5?4:1;h.strokeStyle=x===5?'#353535':'#b8b8b8';h.strokeRect(x,y,a,b);
  }
  for(let i=0;i<135;i++){
   const x=rand()*384,y=rand()*384,haze=i%4?'#7866510b':'#9f785c20';
   const g=c.createRadialGradient(x,y,0,x,y,14+rand()*29);g.addColorStop(0,haze);g.addColorStop(1,'#69675200');
   c.fillStyle=g;c.fillRect(x-44,y-44,88,88);
  }
  for(const x of [13,371])for(const y of [13,371]){
   c.fillStyle='#0c161b';c.fillRect(x-3,y-3,6,6);c.fillStyle='#8c989b';c.fillRect(x-2,y-2,4,2);
  }
  return [tex(color),tex(height,false)];
 }
 const [skinMap,relief]=coat(),skin=solid(0x9ca7a9,.64,.31),paint=solid(0x39464d,.59,.22),carbon=solid(0x131e25,.76,.22),gasket=solid(0x15191c,.93,.01);
 const steel=solid(0x64818b,.41,.62),oxidized=solid(0x736047,.49,.5),ledCold=solid(0x79d4e5,.44,.17,.94),ledHot=solid(0xceeaff,.43,.34,.81),ceramic=solid(0xa6afa6,.57,.11);
 skin.map=skinMap;
 const rustyMat=keep(skin.clone());rustyMat.color.setHex(0x8c8172);
 const panels=[skin,rustyMat];
 // The newly empty left berth mounts remain seated in the deck, never on
 // the animated frame. Use existing metal batches and stay within its footprint.
 collecting=tornSockets;
 for(const side of [-1,1])for(const end of [-1,1]){
  const x=berthHome[0]+side*.62,z=berthHome[1]+end*.94;
  box(carbon,x,.012,z,.231,.021,.252);
  box(steel,x+side*.035,.039,z,.108,.038,.171,0,end*.16,side*.26);
 }
 collecting=null;
 // The medbay deck gets its own fitted brushed-alloy plates. Light and
 // surface relief are separate: underside highlights are never baked here.
 const deckPattern=makeCanvas(384,256),deckHeight=makeCanvas(256,128);
 const dpc=deckPattern.getContext('2d'),dph=deckHeight.getContext('2d'),deckRand=random(9158);
 dph.scale(256/384,.5);
 for(const [pen,colors] of [[dpc,['#344751','#687d85','#85969d','#465963','#263942']],[dph,['#4a4a4a','#969696','#909090','#808080','#545454']]]){
  pen.fillStyle=colors[0];pen.fillRect(0,0,384,256);
  const bevel=pen.createLinearGradient(0,1,0,255);
  for(const [i,t] of [0,.025,.048,.955,1].entries())bevel.addColorStop(t,colors[i]);
  pen.fillStyle=bevel;pen.fillRect(3,2,378,252);
  pen.strokeStyle=colors[3];pen.lineWidth=1.5;pen.strokeRect(7,6,370,244);
  for(const u of [16,368])for(const v of [13,243]){
   pen.fillStyle=colors[0];pen.fillRect(u-3,v-3,6,6);
   pen.fillStyle=colors[2];pen.fillRect(u-1,v-1,2,2);
  }
 }
 for(let i=0;i<6500;i++){
  const u=9+deckRand()*365,v=8+deckRand()*239,w=Math.min(374-u,1+deckRand()*25);
  dpc.fillStyle=i%4?'#dceaf20b':'#111d2516';dpc.fillRect(u,v,w,.62);
  dph.fillStyle=i%4?'#bcbcbc19':'#15151519';dph.fillRect(u,v,w,.52);
 }
 const deckColor=tex(deckPattern),deckNormal=tex(deckHeight,false);
 const source=(id,gamma)=>{const t=host.EdenPressureMaterials?.create(T,id,gamma);return t?keep(t):null;};
 const scannedDeck=source('hull-color',true),scannedRough=source('hull-rough',false),scannedNormal=source('hull-normal',false);
 const deckA=solid(0x77858b,.39,.48,.065),deckB=solid(0x58646b,.35,.52,.059);
 for(const m of [deckA,deckB]){
  m.map=scannedDeck||deckColor;m.color.convertSRGBToLinear();m.emissive.convertSRGBToLinear();
  if(scannedRough)m.roughnessMap=scannedRough;
  if(scannedNormal){m.normalMap=scannedNormal;m.normalScale.set(.27,.27);}
 }
 // Machined service panels alternate with the original scanned coating.
 host.EdenMachining?.finish(T,keep,deckB,0);
 const access06=solid(0x687172,.43,.51,.052);
 host.EdenMachining?.finish(T,keep,access06,1);
 box(carbon,0,-.009,31.29,17.63,.022,9.64);
 for(let ix=0;ix<10;ix++)for(let iz=0;iz<8;iz++){
  const x=-7.92+ix*1.76,z=27.09+iz*1.20;
  append(panelFace,(ix===4||ix===5)?(iz%3===0?access06:deckB):(ix+iz)%3===1?deckB:deckA,x,.004,z,1.746,1.186,1,-Math.PI/2,0,(ix+iz)%2*Math.PI);
 }
 // 11. Recessed service trenches. Keep the existing walk plane and underlying
 // deck continuous. The top of the anti-slip bar sits 9 mm above the plate.
 const guideHousing=solid(0x1d282e,.52,.52,.08);
 const guideLens=keep(new T.MeshBasicMaterial({color:0xbde5ff,toneMapped:false}));
 const fin11=keep(new T.BoxGeometry(1,1,1));
 const gold11=solid(0xb07d42,.47,.45,.12);
 for(const sign of [-1,1])for(let i=0;i<8;i++){
  const x=sign*1.61,z=27.09+i*1.20;
  box(guideHousing,x,.006,z,.313,.006,1.173);
  for(const a of [-1,1]){
   box(steel,x+sign*a*.151,.009,z,.016,.009,1.166);
   box(gold11,x-sign*.198,.006,z+a*.277,.021,.005,.54);
   box(carbon,x,.009,z+a*.525,.268,.005,.104);
   for(const e of [-1,1])append(bolt,steel,x+e*.10,.012,z+a*.525,.019,.005,.019);
  }
  for(let j=-9;j<=9;j++){
   if(Math.abs(j)<3)continue;
   append(fin11,steel,x,.010,z+j*.049,.251,.006,.022,0,sign*.066);
  }
  box(gasket,x,.009,z,.258,.006,.222);
  for(const a of [-1,1])box(guideLens,x+sign*a*.022,.012,z,.028,.003,.174);
 }
 // Flush removable centre hatches. Align seams to the existing tile grid.
 for(let i=0;i<8;i++)for(const a of [-1,1]){
  const z=27.09+i*1.20;
  box(carbon,a*1.174,.005,z,.017,.003,1.17);
  for(const end of [-1,1]){
   const x=a*1.059,Z=z+end*.47;
   box(guideHousing,x,.006,Z,.134,.005,.088);
   box(steel,x,.009,Z,.093,.004,.014);
   for(const e of [-1,1])append(bolt,steel,x+e*.044,.009,Z+.024,.008,.003,.008);
  }
 }
 // Bedside scanner: the gantry is fastened to the overhead hull, not the
 // floor. No new collision volume or contribution to the floor reflections.
 box(carbon,-3.96,3.257,31.10,.48,.41,.53);
 box(steel,-3.96,3.421,31.10,.78,.28,.68);
 box(steel,-3.61,3.11,31.15,.85,.23,.42,0,0,.15);
 box(carbon,-3.36,3.08,31.17,.54,.088,.29,0,0,-.10);
 for(const side of [-1,1]){
  const z=31.22+side*.25;
  box(steel,-3.05,3.095,z,.61,.145,.09,0,0,-.16);
  append(tube,carbon,-2.84,3.055,z,.118,.15,.118,Math.PI/2);
  append(bolt,steel,-2.84,3.055,z+side*.079,.066,.023,.066,Math.PI/2);
  box(gasket,-3.38,3.175,z,.21,.162,.13,0,0,-.14);
 }
 const SX=-2.69,SZ=31.24;
 box(paint,SX,2.973,SZ,.83,.297,.67);
 box(skin,SX,3.125,SZ,.74,.075,.60);
 box(carbon,SX,2.84,SZ,.78,.128,.64);
 box(gasket,SX,2.775,SZ,.698,.032,.563);
 box(steel,SX,2.922,SZ+.339,.74,.196,.035);
 box(carbon,SX,2.930,SZ+.362,.657,.138,.027);
 for(const s of [-1,1]){
  box(steel,SX+s*.407,2.964,SZ,.051,.23,.618);
  box(steel,SX+s*.345,2.752,SZ,.051,.036,.55);
  box(oxidized,SX+s*.295,3.048,SZ+.344,.076,.032,.025);
  for(const z of [-.24,.24]){
   append(bolt,steel,SX+s*.300,2.739,SZ+z,.040,.016,.040);
   box(carbon,SX+s*.403,2.965,SZ+z,.066,.137,.103);
  }
  for(let j=0;j<4;j++)box(gasket,SX+s*.434,2.918+j*.042,SZ-.004,.013,.022,.205);
 }
 const scanMark=makeCanvas(448,88),pen=scanMark.getContext('2d');
 pen.fillStyle='#132426';pen.fillRect(0,0,448,88);
 pen.fillStyle='#92babd';pen.font='bold 34px monospace';pen.fillText('СКАНЕР / МЕД-01',23,46);
 pen.fillStyle='#476c70';pen.fillRect(24,62,264,3);
 for(let i=0;i<8;i++){pen.fillStyle=i%3?'#98c6c1':'#6b8f91';pen.fillRect(341+i*9,13,3+i%2,48);}
 face('wake-scanner-id',keep(new T.MeshBasicMaterial({map:tex(scanMark),toneMapped:false})),SX,2.935,SZ+.379,.62,.116);
 const lensMetal=solid(0x2d5a69,.30,.62,.14),lensWell=solid(0x172b32,.36,.25);
 for(const q of [-1,0,1]){
  for(const z of [-.12,.12]){
   append(tube,lensMetal,SX+q*.196,2.755,SZ+z,.082,.038,.082);
   append(tube,lensWell,SX+q*.196,2.735,SZ+z,.066,.013,.066);
  }
 }
 const scannerLamp=keep(new T.ShaderMaterial({
  uniforms:{phase:{value:.44},ready:{value:0}},
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float phase;uniform float ready;void main(){
   vec2 c=(fract(p*vec2(3.,2.))-.5)*vec2(.196,.24);
   float d=length(c);
   if(d>.054)discard;
   float ring=smoothstep(.037,.045,d)*(1.-smoothstep(.049,.054,d));
   float scan=exp(-abs(p.x-phase)*10.);
   float lens=(1.-smoothstep(.014,.044,d));
   vec3 tint=mix(vec3(.74,.49,.27),vec3(.31,.82,.96),ready);
   float shine=(1.-smoothstep(.003,.019,length(c-vec2(-.011,.012))));
   gl_FragColor=vec4(vec3(.047,.090,.098)+tint*(.16+.48*ring+.15*lens+.32*lens*scan+.34*shine),1.);
  }`
 }));
 face('wake-scanner-optics',scannerLamp,SX,2.723,SZ,.588,.48,Math.PI/2);
 const readyLamp=keep(new T.MeshBasicMaterial({color:0xceeaff,toneMapped:false}));
 face('wake-scanner-status',readyLamp,SX+.285,2.826,SZ+.338,.076,.022);
 // Medbay-only data drop terminates in the existing scanner mount.
 box(gasket,-3.90,3.373,31.59,.188,.113,.52);
 box(steel,-3.90,3.32,31.65,.149,.031,.45);
 const link=(m,points,r)=>{
  const curve=new T.CatmullRomCurve3(points.map(x=>new T.Vector3(...x)));
  const mesh=new T.Mesh(keep(new T.TubeGeometry(curve,24,r,7,false)),m);root.add(mesh);return mesh;
 };
 const scannerPower=link(steel,[[-3.97,3.44,31.2],[-4.45,3.38,30.35],[-5.65,3.42,28.28],[-7.69,3.25,28.13]],.043);
 const scannerData=link(oxidized,[[-3.90,3.42,31.13],[-4.28,3.21,30.32],[-5.63,3.22,28.16],[-7.69,3.13,28.02]],.029);
 scannerPower.name='wake-scanner-power-conduit';scannerData.name='wake-scanner-data-conduit';
 const clampRecords=[];
 function cableSaddle(conduit,t,kind){
  const curve=conduit.geometry.parameters.path,point=curve.getPointAt(t),tangent=curve.getTangentAt(t);
  const orient=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),tangent));
  const radius=conduit.geometry.parameters.radius,collar=radius+.013;
  append(tube,carbon,point.x,point.y,point.z,2*collar,.069,2*collar,orient.x,orient.y,orient.z);
  for(const s of [-1,1]){
   const edge=point.clone().addScaledVector(tangent,s*.034);
   append(tube,steel,edge.x,edge.y,edge.z,2*(collar-.002),.013,2*(collar-.002),orient.x,orient.y,orient.z);
  }
  if(kind==='deck'){
   const mount=3.503,base=point.y+collar*.72;
   box(gasket,point.x,(mount+base)*.5,point.z,.095,mount-base,.091);
   box(carbon,point.x,mount,point.z,.204,.044,.127);
   for(const dx of [-.077,.077])append(bolt,steel,point.x+dx,mount-.027,point.z,.028,.017,.028);
  }else if(kind==='inlet'){
   const inlet=curve.getPointAt(0),seatY=(inlet.y+point.y)*.5;
   box(carbon,(point.x+inlet.x)*.5,seatY,(point.z+inlet.z)*.5,.123,.117,.127);
  }
  clampRecords.push({conduit:conduit.name,t,kind,center:point.toArray(),radius:collar});
 }
 for(const pipe of [scannerPower,scannerData]){
  cableSaddle(pipe,.045,'inlet');
  for(const t of [.29,.50,.70,.85])cableSaddle(pipe,t,'deck');
 }
 root.userData.scannerCableClamps=clampRecords;
 link(gasket,[[4.75,3.58,29.3],[5.42,3.25,29.25],[6.91,3.21,28.88],[7.74,2.72,28.32],[7.86,1.98,28.12]],.037);
 box(carbon,5.61,3.23,29.20,.19,.15,.25);
 box(carbon,6.70,3.19,28.98,.17,.14,.24);
 box(carbon,7.79,2.79,28.35,.20,.16,.245);
 // Pressure hull: a dark graphite ceiling with inset lamps, asymmetrical warm/cold recovery lanes.
 const rubber=solid(0x192127,.83,.05),hull=solid(0x38434c,.78,.28),hullWet=solid(0x5b524a,.58,.36),rib=solid(0x596978,.42,.57);
 hull.map=skinMap;hullWet.map=skinMap;panels.push(hullWet);
 // 14 — paired compression frames and suspended supply lines.
 // Y stays above 2.34 m except at the existing jamb colliders.
 const graphite14=solid(0x27323a,.45,.57,.055),alloy14=solid(0x77796f,.39,.66,.065);
 const bronze14=solid(0x95633a,.48,.57,.07);
 if(scannedRough)for(const m of [graphite14,alloy14,bronze14])m.roughnessMap=scannedRough;
 const beacon14=keep(new T.MeshBasicMaterial({color:0xd3efff,toneMapped:false}));
 const throat14=new T.Shape();
 [[-3.76,2.35],[-3.37,2.35],[-2.40,2.78],[-1.67,2.91],[1.67,2.91],[2.40,2.78],[3.37,2.35],[3.76,2.35],[3.76,2.78],[2.29,3.25],[-2.29,3.25],[-3.76,2.78]].forEach(([x,y],i)=>i?throat14.lineTo(x,y):throat14.moveTo(x,y));
 throat14.closePath();
 const span14=keep(new T.ExtrudeGeometry(throat14,{depth:.116,bevelSize:.018,bevelThickness:.014,steps:1,bevelSegments:2}).translate(0,0,-.058));
 for(const z of [27.60,30.42,33.41]){
  append(span14,graphite14,0,0,z+.15,1,1,1);
  for(const faceSide of [-1,1]){
   if(z===27.60&&faceSide<0)continue;
   const Z=z+.15+faceSide*.232;
   box(carbon,0,2.987,Z,3.41,.138,.107);
   box(alloy14,0,2.94,Z+faceSide*.053,3.32,.019,.023);
   for(const e of [-1,1]){
    box(graphite14,e*2.02,2.937,Z,.76,.185,.196,0,0,-e*.173);
    box(alloy14,e*2.02,2.86,Z+faceSide*.091,.716,.028,.041,0,0,-e*.173);
    box(carbon,e*2.93,2.676,Z,1.29,.238,.23,0,0,-e*.417);
    box(bronze14,e*2.93,2.596,Z+faceSide*.109,1.19,.037,.038,0,0,-e*.417);
    for(let j=0;j<5;j++){
     const x=2.51+j*.211;
     box(alloy14,e*x,2.68-(x-2.93)*.444,Z+faceSide*.121,.084,.212,.05,0,0,-e*.417);
    }
    for(const x of [.74,1.49]){
     box(steel,e*x,2.994,Z+faceSide*.058,.107,.162,.033);
     append(bolt,carbon,e*x,2.99,Z+faceSide*.084,.029,.027,.029,Math.PI/2);
    }
    box(beacon14,e*1.16,2.997,Z+faceSide*.056,.292,.016,.014);
   }
  }
  for(const e of [-1,1]){
   box(graphite14,e*3.54,2.51,z+.15,.43,.32,.56);
   box(steel,e*3.54,2.375,z+.15,.353,.091,.46);
   box(beacon14,e*3.54,2.322,z+.15,.16,.018,.307);
  }
 }
 for(const e of [-1,1]){
  // Conduits follow the upper service chase. Clips meet the roof stringers.
  for(let j=0;j<3;j++){
   const x=e*(3.94+j*.19),r=j===0?.082:.061;
   append(tube,j===1?bronze14:graphite14,x,2.72,31.17,r,9.24,r,Math.PI/2);
   for(const z of [26.63,28.36,29.97,31.55,32.98,34.24,35.67])
    append(tube,alloy14,x,2.72,z,r+.017,.086,r+.017,Math.PI/2);
  }
  for(const z of [26.63,28.36,29.97,31.55,32.98,34.24,35.67]){
   box(carbon,e*4.128,2.875,z,.636,.172,.10);
   box(steel,e*4.128,3.096,z,.121,.357,.085);
  }
  // Door flank: stay within the standing medical column, clear of its status screen.
  const X=e*3.92;
  for(const y of [.25,1.97,2.37]){
   box(graphite14,X,y,27.96,.713,.269,.142);
   box(alloy14,X,y+.083,28.037,.652,.034,.032);
   for(const k of [-1,1])append(bolt,steel,X+k*.273,y,28.04,.034,.037,.034,Math.PI/2);
  }
  box(carbon,X,1.123,27.96,.553,1.602,.161);
  for(let j=0;j<9;j++)box(alloy14,X,.446+.161*j,28.039,.425,.074,.061,.45);
  for(const k of [-1,1])box(bronze14,X+k*.281,1.115,28.016,.035,1.48,.057);
  box(beacon14,X,1.786,28.05,.307,.044,.025);
  const id=makeCanvas(384,160),ink=id.getContext('2d');
  ink.fillStyle='#142026';ink.fillRect(0,0,384,160);
  ink.fillStyle='#d4d9ce';ink.font='bold 134px monospace';ink.fillText(e<0?'01':'02',16,126);
  ink.fillStyle='#f2af64';ink.fillRect(193,22,5,115);
  ink.font='bold 37px monospace';ink.fillText('МЕД',222,65);
  ink.fillStyle='#9abbae';ink.font='bold 23px monospace';ink.fillText('СЕКТОР',222,104);
  box(carbon,X,2.162,27.981,.744,.321,.15);
  face('eden-14-sector',keep(new T.MeshBasicMaterial({map:tex(id),toneMapped:false})),X,2.162,28.061,.69,.286);
 }
 // Source positions drive the soft reflected light on the metal below.
 // Add slotted heat shields under the cable runs and a bank of cold inspection lamps.
 for(const side of [-1,1])for(const z of [29.54,32.48,35.44]){
  const X=side*2.83;
  box(carbon,X,2.77,z,.238,.052,1.77);
  box(ledHot,X,2.738,z,.09,.015,1.528);
  for(let n=-5;n<=5;n++)box(steel,X,2.728,z+n*.15,.22,.022,.023);
  for(const e of [-1,1])box(paint,X+e*.101,2.757,z,.034,.105,1.821);
 }
 const deckLights=[];
 const lampSpacing=.318,lampWidth=.216,lampDepth=.46;
 const bayArch=solid(0x586671,.48,.42,.075);
 if(scannedDeck){bayArch.map=scannedDeck;bayArch.emissiveMap=scannedDeck;bayArch.roughnessMap=scannedRough;bayArch.normalMap=scannedNormal;bayArch.normalScale.set(.38,.38);}
 const archOutline=new T.Shape();
 [[-4.39,3.54],[-4.39,2.52],[-3.63,2.52],[-2.15,3.02],[2.15,3.02],[3.63,2.52],[4.39,2.52],[4.39,3.54]].forEach(([x,y],i)=>i?archOutline.lineTo(x,y):archOutline.moveTo(x,y));archOutline.closePath();
 const archMesh=keep(new T.ExtrudeGeometry(archOutline,{depth:.30,steps:1,bevelEnabled:true,bevelThickness:.025,bevelSize:.034,bevelSegments:2,curveSegments:2}));
 const archUV=archMesh.attributes.uv,verts=archMesh.attributes.position;
 for(let i=0;i<archUV.count;i++)archUV.setXY(i,verts.getX(i)*.27+verts.getZ(i)*.40,verts.getY(i)*.56+verts.getZ(i)*.43);
 for(const z of [27.60,30.42,33.41]){
  // Visible from the capsule: laminated haunches on both faces of each arch.
  for(const e of [-1,1]){
   const Z=z+.15+e*.183;
   box(carbon,0,3.126,Z,4.245,.187,.076);
   box(rib,0,3.203,Z+e*.037,4.236,.029,.041);
   for(const a of [-1,1]){
    const tilt=-a*Math.atan2(.5,1.48);
    box(carbon,a*2.886,2.877,Z,1.58,.226,.083,0,0,tilt);
    box(rib,a*2.886,2.813,Z+e*.039,1.56,.04,.055,0,0,tilt);
    for(let n=0;n<6;n++){
     const x=2.27+n*.233,y=3.123-(x-2.15)*.5/1.48;
     box(steel,a*x,y,Z+e*.055,.059,.216,.063,0,0,tilt-.28*a);
    }
    box(steel,a*2.095,3.114,Z+e*.055,.165,.247,.066);
    box(ledHot,a*2.095,3.11,Z+e*.09,.045,.112,.01);
    for(let j=0;j<4;j++)box(rib,a*(.18+j*.496),3.124,Z+e*.047,.078,.164,.045);
   }
  }
  append(archMesh,bayArch,0,0,z,1,1,1);
  box(steel,0,3.057,z+.315,4.29,.041,.045);
  for(const sgn of [-1,1]){
   box(carbon,sgn*3.93,2.52,z+.152,.50,.042,.28);
   box(ledCold,sgn*3.93,2.490,z+.152,.26,.014,.15);
  }
 }
 if(typeof registerLight==='function'){
  registerLight(0,2.91,31.76,0xc0eaff,1.08,4.2,'practical','medbay');
  registerLight(-5.71,2.36,26.86,0xcdeaff,.67,5.0,'practical','medbay');
 }
 const lampBody=solid(0x46525b,.49,.48,.12),lampCap=solid(0x7d909d,.42,.55,.13),lampHole=solid(0x141b20,.84,.14,.08);
 const lensFaceMap=(()=>{const c=makeCanvas(128,96),g=c.getContext('2d'),v=g.createLinearGradient(0,0,0,96);
  v.addColorStop(0,'#616e73');v.addColorStop(.12,'#b3c2c8');v.addColorStop(.27,'#f1f5f5');v.addColorStop(.57,'#fff');v.addColorStop(.81,'#eff6f7');v.addColorStop(1,'#737d80');
  g.fillStyle=v;g.fillRect(0,0,128,96);
  const x=g.createLinearGradient(0,0,128,0);x.addColorStop(0,'#26303969');x.addColorStop(.22,'#686d7100');x.addColorStop(.79,'#686d7100');x.addColorStop(1,'#26303978');
  g.fillStyle=x;g.fillRect(0,0,128,96);
  g.fillStyle='#575b6014';for(let i=8;i<93;i+=5)g.fillRect(0,i,128,1);
  return tex(c);
 })();
 const coldCeiling=keep(new T.MeshBasicMaterial({color:0xc2ecff,map:lensFaceMap,toneMapped:false}));
 const warmCeiling=keep(new T.MeshBasicMaterial({color:0xe3f6ff,map:lensFaceMap,toneMapped:false}));
 const copper=solid(0x876044,.36,.45);
 // Removable ceiling sections. The shared soft pool is baked into the coating,
 // so the six existing emitters still own the real local lighting and floor sheen.
 function ceilingCoat(side){
  const c=makeCanvas(640,216),g=c.getContext('2d'),rnd=random(8301);
  g.fillStyle='#18252e';g.fillRect(0,0,640,216);
  for(const [x,w] of [[4,151],[163,145],[316,155],[478,158]]){
   const bevel=g.createLinearGradient(0,8,0,207);
   bevel.addColorStop(0,'#67767b');bevel.addColorStop(.045,'#414d54');bevel.addColorStop(.15,'#36434d');
   bevel.addColorStop(.82,'#2c3943');bevel.addColorStop(.98,'#212e38');bevel.addColorStop(1,'#34414a');
   g.fillStyle=bevel;g.fillRect(x,5,w,206);
   g.strokeStyle='#101e29';g.lineWidth=2;g.strokeRect(x+4,10,w-8,194);
   g.strokeStyle='#879ca329';g.lineWidth=1;g.strokeRect(x+9,15,w-18,184);
   for(const u of [x+13,x+w-13])for(const v of [22,194]){
    g.fillStyle='#131c25';g.fillRect(u-2,v-2,4,4);
    g.fillStyle='#a1b0b06b';g.fillRect(u-1,v-1,2,1);
   }
  }
  for(let i=0;i<1150;i++){
   const x=rnd()*640,y=10+rnd()*195;
   g.fillStyle=i%4?'#a2b9c50a':'#141c2816';g.fillRect(x,y,1+rnd()*7,.65);
  }
  const lampU=side<0?474:166,spill=g.createRadialGradient(lampU,152,6,lampU,152,174);
  spill.addColorStop(0,side<0?'#b487605e':'#749fb771');
  spill.addColorStop(.56,side<0?'#88644630':'#4e8fb135');spill.addColorStop(1,'#304d6600');
  g.fillStyle=spill;g.fillRect(0,0,640,216);
  g.font='600 12px monospace';g.fillStyle='#b9cac28e';
  g.fillText(side<0?'EDEN / MED-01A':'EDEN / MED-01B',side<0?24:504,43,112);
  return tex(c);
 }
 const ceilingBanks=[-1,1].map(side=>{
  const map=ceilingCoat(side);
  return keep(new T.MeshStandardMaterial({color:0xb6c1ca,map,roughness:.71,metalness:.25,emissive:0xc2cccf,emissiveMap:map,emissiveIntensity:.42}));
 });
 // 04. Suspended service spines and deck drainage channels.
 // Reuse the room's instance batches and keep the playable volume clear.
 for(const side of [-1,1]){
  const X=side*1.52;
  for(let n=0;n<3;n++){
   const z=28.28+n*2.96;
   box(gasket,X,3.102,z,.47,.12,2.88);
   for(let j=0;j<3;j++){
    const x=X+side*(j-1)*.134;
    const r=j===1?.069:.049;
    append(tube,j===1?steel:carbon,x,2.997,z,r,2.90,r,Math.PI/2);
    for(const d of [-1.18,0,1.18])append(tube,j===1?carbon:steel,x,2.997,z+d,r+.011,.074,r+.011,Math.PI/2);
   }
   for(const d of [-.97,.97]){
    box(paint,X,2.918,z+d,.49,.055,.098);
    box(steel,X,2.886,z+d,.28,.012,.056);
    box(ledCold,X-side*.196,2.884,z+d,.041,.013,.047);
   }
   // Squared-off overhead frames with angled shoulders.
   const Z=z+.15;
   if(side===1)box(carbon,0,2.904,Z,2.60,.165,.194);
   if(side===1)box(steel,0,2.813,Z,2.16,.024,.114);
   box(gasket,side*1.59,2.769,Z,.796,.176,.208,0,0,-side*.41);
   box(paint,side*1.595,2.71,Z,.61,.087,.234,0,0,-side*.41);
   box(ledCold,side*.95,2.796,Z,.18,.017,.068);
   box(steel,side*2.025,2.89,Z,.21,.56,.18);
   box(carbon,side*2.025,2.632,Z,.25,.115,.24);
   for(const at of [-1,1])box(ledHot,side*2.025,2.638,Z+.123*at,.081,.027,.01);
  }
  for(let k=0;k<8;k++){
   const z=27.29+k*1.124,x=side*1.39;
   box(gasket,x,.012,z,.27,.012,1.103);
   for(const d of [-1,1])box(steel,x+d*.134,.019,z,.018,.012,1.092);
   for(let j=0;j<11;j++)box(paint,x,.021,z+(j-5)*.092,.228,.009,.038,0,side*.15);
   box(carbon,x-side*.21,.014,z,.107,.012,.32);
   box(k%3===0?ledHot:ledCold,x-side*.21,.022,z,.024,.006,.173);
   for(const j of [-1,1])append(bolt,steel,x-side*.21,.022,z+j*.127,.014,.006,.014);
  }
 }
 // Central negative-pressure return: a black throat behind a perforated grille.
 // Grille and latches share existing opaque hardware batches.
 for(const z of [28.22,31.18,34.14]){
  box(carbon,0,3.239,z,1.31,.153,2.52);
  box(lampHole,0,3.153,z,.88,.056,2.19);
  for(const sign of [-1,1]){
   box(rib,sign*.50,3.136,z,.103,.071,2.43);
   box(lampBody,sign*.438,3.116,z,.026,.031,2.16);
  }
  for(let i=0;i<19;i++)box(steel,0,3.113,z+(i-9)*.105,.803,.025,.048,.12);
  for(const end of [-1,1]){
   box(lampCap,0,3.131,z+end*1.12,.84,.042,.071);
   for(const x of [-.35,.35])append(bolt,steel,x,3.102,z+end*1.12,.023,.013,.023);
  }
 }
 for(const z of [28.82,31.76,34.72])for(const side of [-1,1]){
  const x=side*4.48,fx=side*2.10,fz=z+.72,fy=3.036;
  const branch=side<0?warmCeiling:coldCeiling;
  deckLights.push(new T.Vector3(fx,fy,fz));
  box(ceilingBanks[side<0?0:1],x,3.335,z,8.93,.13,2.92);
  box(carbon,x,3.238,z,8.82,.15,.16);
  box(rib,x,3.157,z,8.76,.068,.118);
  box(lampHole,fx,3.243,fz,2.39,.202,.90);
  box(lampBody,fx,3.137,fz,2.31,.102,.828);
  box(lampHole,fx,3.080,fz,2.092,.039,.614);
  for(const sign of [-1,1]){
   box(lampCap,fx,3.079,fz+sign*.342,2.219,.065,.067,sign*.15);
   box(lampCap,fx+sign*1.096,3.079,fz,.113,.063,.620,0,0,-sign*.17);
   box(lampBody,fx+sign*1.125,3.130,fz,.180,.13,.756,0,0,-sign*.17);
   for(const end of [-1,1])append(bolt,steel,fx+sign*1.049,3.047,fz+end*.265,.021,.012,.021);
   for(let j=0;j<4;j++)box(lampHole,fx+sign*(.878+j*.057),3.216,fz+sign*.422,.029,.056,.024,0,0,.18);
  }
  for(let j=0;j<6;j++){
   const lx=fx+(j-2.5)*lampSpacing;
   box(lampCap,lx,3.055,fz,.269,.035,.525,0,0,-.055);
   append(panelFace,branch,lx,fy,fz,lampWidth,lampDepth,1,Math.PI/2,0,-.055);
  }
  box(ledCold,fx+(side<0?-1.073:1.073),3.048,fz-.247,.040,.011,.036);
  for(let j=0;j<7;j++)box(oxidized,side*5.55+(j-3)*.28,3.24,z-.67,.19,.054,.39,0,0,.13);
  for(const u of [-1,1]){
   box(carbon,side*1.16+u*.09,3.20,z-.35,.092,.127,2.68);
   box(rib,side*1.16+u*.09,3.134,z-.35,.037,.026,2.58);
  }
  for(const q of [-1,1]){
   append(tube,side<0?copper:steel,side*(3.46+q*.087),3.124,z,.046,2.88,.046,Math.PI/2);
   for(const at of [-1.17,.77])append(tube,carbon,side*(3.46+q*.087),3.124,z+at,.067,.095,.067,Math.PI/2);
  }
 }
 for(const side of [-1,1]){
  const xe=side*3.92,accent=side<0?ledHot:ledCold;
  box(hull,xe,1.48,27.48,.69,2.9,.58);
  box(hullWet,xe,1.45,27.80,.58,2.8,.20);
  box(carbon,xe-.10*side,1.70,27.92,.39,2.29,.12);
  box(accent,xe-side*.321,1.45,27.814,.044,2.21,.106);
  for(const y of [.47,.74,2.36,2.64])append(bolt,steel,xe+.24*side,y,27.906,.047,.041,.047,Math.PI/2);

 }
 box(hull,0,3.48,27.04,8.20,.35,.50);
 box(rubber,0,3.277,27.26,6.97,.116,.25);
 box(ledHot,-1.94,3.202,27.32,2.93,.055,.09);
 box(ledCold,1.94,3.202,27.32,2.93,.055,.09);
 // Two views of the same emergency circuit: a large bulkhead display and
 // a separate crew terminal. The fixtures are baked into the existing batches.
 const route=keep(new T.MeshBasicMaterial({color:0xfaa064,toneMapped:false})),routeDark=solid(0x302722,.56,.25),screenAccent=solid(0x42545b,.61,.43);
 const header=makeCanvas(768,144),crew=makeCanvas(512,256),headerMap=tex(header),crewMap=tex(crew);
 box(carbon,0,2.964,27.23,4.27,.78,.28);
 box(steel,0,2.963,27.389,4.09,.629,.048);
 box(gasket,0,2.964,27.417,3.98,.54,.028);
 const panelHeader=face('wake-recovery-bulkhead',keep(new T.MeshBasicMaterial({map:headerMap,toneMapped:false})),0,2.966,27.436,3.89,.51);
 // The two screens share a real floor-mounted medical rack. Its desk
 // envelope is also used by player collision, so the console never floats.
 const TX=telemetry.x,TZ=telemetry.z;
 const rackFall=new T.Group();rackFall.name='wake-falling-telemetry';rackFall.position.set(TX,0,TZ);root.add(rackFall);collecting=rackFall;
 const panelYaw=.16,screenZ=TZ+.284;
 const wallPlug=(mat,x,y,z,w,h,d)=>box(mat,TX+x,y,TZ+z,w,h,d);
 wallPlug(carbon,0,.098,0,1.26,.19,.77);
 wallPlug(steel,0,.231,0,1.14,.11,.73);
 wallPlug(gasket,0,.278,.032,1.02,.024,.64);
 wallPlug(carbon,0,1.135,-.185,.84,1.72,.35);
 wallPlug(skin,0,1.144,-.015,.718,1.57,.14);
 wallPlug(screenAccent,0,.82,.055,.62,1.01,.058);
 wallPlug(carbon,0,.864,.091,.53,.78,.026);
 wallPlug(oxidized,0,.821,.11,.285,.068,.015);
 wallPlug(skin,0,1.369,.064,1.02,.065,.63);
 wallPlug(gasket,0,1.411,.075,.928,.025,.59);
 for(const side of [-1,1]){
  wallPlug(steel,side*.374,1.308,-.11,.118,2.08,.44);
  wallPlug(carbon,side*.463,1.53,.036,.10,1.81,.34);
  wallPlug(ledCold,side*.474,2.069,.210,.023,.47,.018);
  wallPlug(ledHot,side*.479,1.102,.213,.027,.090,.021);
  wallPlug(steel,side*.546,.24,.18,.13,.109,.36);
  wallPlug(carbon,side*.54,2.46,.04,.109,.108,.45);
  for(let i=0;i<5;i++)wallPlug(steel,side*.135,.537+i*.055,.106,.236,.015,.018);
  for(const yy of [.405,1.237,2.37])append(bolt,steel,TX+side*.456,yy,TZ+.228,.046,.023,.046,Math.PI/2);
 }
 wallPlug(carbon,0,2.485,.06,1.16,.098,.53);
 wallPlug(steel,0,2.523,.079,1.05,.029,.44);
 wallPlug(ledCold,0,2.423,.176,.85,.022,.277);
 box(carbon,TX,2.15,screenZ-.095,1.072,.550,.14,0,panelYaw);
 box(screenAccent,TX,2.152,screenZ-.017,1.012,.476,.030,0,panelYaw);
 const crewFace=face('wake-crew-telemetry',keep(new T.MeshBasicMaterial({map:crewMap,toneMapped:false})),TX,2.152,screenZ+.001,.928,.406,0,panelYaw);
 crewFace.userData.rack=true;collecting=null;

 for(const side of [-1,1]){
  const x=side*3.65;
  box(routeDark,x,1.60,28.02,.075,1.32,.031);
  for(let i=0;i<8;i++)box(route,x,1.08+i*.144,28.043,.038,.077,.011);
  for(const xend of [1.73,1.87])box(route,side*xend,2.667,27.438,.092,.032,.011);
 }
 // Two laminated observation panels on the existing bulkhead. Layered
 // highlights and silhouettes are baked, so the apparent depth needs no
 // reflection pass, point lights, off-screen camera or extra transparent layer.
 const berth=makeCanvas(448,192),bc=berth.getContext('2d'),berthNoise=random(2884);
 const enamel=bc.createLinearGradient(0,0,0,192);
 enamel.addColorStop(0,'#4b6269');enamel.addColorStop(.38,'#2e464e');enamel.addColorStop(1,'#141f29');
 bc.fillStyle=enamel;bc.fillRect(0,0,448,192);
 for(let i=0;i<850;i++){
  const x=berthNoise()*448,y=berthNoise()*192;
  bc.fillStyle=i%4?'#d7e5df1e':'#070d1235';bc.fillRect(x,y,1+berthNoise()*4,.8);
 }
 bc.strokeStyle='#7fa6aa';bc.lineWidth=3;bc.strokeRect(10,11,428,170);
 bc.fillStyle='#192e36';bc.fillRect(18,21,412,39);bc.fillRect(18,155,412,14);
 bc.fillStyle='#e8f4ec';bc.font='bold 22px monospace';bc.fillText('ЭДЕМ / КОЙКА',31,48);
 bc.fillStyle='#67bcb4';bc.fillRect(30,73,170,7);
 bc.fillStyle='#adc4be';bc.font='15px monospace';bc.fillText('МЕДИЦИНСКИЙ МОДУЛЬ',31,112);
 bc.fillStyle='#9dc4bd';bc.fillRect(354,74,57,58);
 bc.fillStyle='#264b4b';bc.fillRect(380,84,7,38);bc.fillRect(365,99,37,8);
 for(const x of [31,396]){bc.fillStyle='#93b8b2';bc.fillRect(x,155,8,7);}
 // Beveled recovery lockers replace the oversized white placeholder blocks.
 // Reuse two existing finish batches, with subtle contrast at every seam.
 const profile=new T.Shape();
 profile.moveTo(-.435,-.375);profile.lineTo(.435,-.375);profile.lineTo(.435,.375);profile.lineTo(-.435,.375);profile.closePath();
 const lockerGeo=keep(new T.ExtrudeGeometry(profile,{depth:.87,steps:1,bevelEnabled:true,bevelThickness:.065,bevelSize:.065,bevelSegments:1,curveSegments:1}).translate(0,0,-.435).scale(1,1/.88,1));
 const lockerSurface=keep(steel.clone());lockerSurface.color.setHex(0x75848c);
 // Cover the stock speckled wall with full-depth, flush fitting hull plates.
 // Panels share geometry/material groups; visible lines are seams, not decals.
 const liner=solid(0x46525b,.64,.27,.11),seamMetal=solid(0x253139,.80,.17,.08);
 const upperCold=solid(0x566976,.55,.31,.095),upperWarm=solid(0x635b51,.54,.32,.11);
 const lowerSkin=solid(0x33414a,.60,.25,.10),edgeMetal=solid(0x6a808a,.46,.39,.09);
 for(const m of [liner,seamMetal,upperCold,upperWarm,lowerSkin,edgeMetal]){
  m.color.convertSRGBToLinear();m.emissive.convertSRGBToLinear();
 }
 const filterAperture=solid(0x19262c,.69,.14,.12);
 filterAperture.color.convertSRGBToLinear();
 const ruptureSignal=keep(new T.MeshBasicMaterial({color:0x9bd5e7,toneMapped:false}));
 const normalSignal=new T.Color(0x9bd5e7),dangerSignal=new T.Color(0xf6a37b);
 let lastRuptureSignal=-1;
 function breachSignal(level){
  const v=Number.isFinite(level)?Math.max(0,Math.min(.86,level)):0;
  if(v===lastRuptureSignal)return;
  ruptureSignal.color.copy(normalSignal).lerp(dangerSignal,v);
  lastRuptureSignal=v;
 }
 const casingSign=makeCanvas(432,80),ls=casingSign.getContext('2d');
 ls.fillStyle='#19282f';ls.fillRect(0,0,432,80);
 ls.fillStyle='#86c8c8';ls.fillRect(12,13,5,54);ls.font='bold 22px monospace';ls.fillText('ЭДЕМ / МЕДИЦИНСКИЙ БЛОК',31,35);
 ls.fillStyle='#a5b4b8';ls.font='14px monospace';ls.fillText('ИЗОЛЯЦИОННЫЙ КОНТУР • ВЕНТИЛЯЦИЯ',31,59);
 const hullID=keep(new T.MeshBasicMaterial({map:tex(casingSign),toneMapped:false}));
 for(const sign of [-1,1]){
  const X=value=>value*sign, color=sign>0?upperCold:upperWarm, channel=ledCold;
  // Bowed pressure ribs connect wall shoes to overhead cable trays.
  const bow16=new T.CatmullRomCurve3([[8.53,2.24],[8.29,2.35],[8.16,2.82],[7.93,3.09],[7.49,3.24],[7.17,3.45]].map(([x,y])=>new T.Vector3(X(x),y,0)));
  const spine16=keep(new T.TubeGeometry(bow16,24,.115,8));
  const gasket16=keep(new T.TubeGeometry(bow16,24,.038,8));
  for(let j=0;j<=4;j++){
   const z=26.42+j*1.98;
   append(spine16,seamMetal,0,0,z,1,1,1.14);
   for(const s of [-1,1])append(gasket16,edgeMetal,0,0,z+s*.126,1,1,1);
   for(const t of [.18,.47,.79]){
    const p=bow16.getPointAt(t),v=bow16.getTangentAt(t),r=Math.atan2(-v.x,v.y);
    box(edgeMetal,p.x,p.y,z,.258,.097,.354,0,0,r);
    box(channel,p.x-X(.13*v.y),p.y+X(.13*v.x),z,.016,.024,.186,0,0,r);
   }
  }
  box(liner,X(8.691),1.713,31.345,.135,3.414,9.934);
  for(let i=0;i<5;i++){
   const z=27.37+i*1.98;
   append(lockerGeo,lowerSkin,X(8.582),.997,z,.148,1.94,1.946);
   append(lockerGeo,color,X(8.573),2.591,z,.171,1.18,1.947);
   if(host.EdenShipFinish?.installWallJoin)host.EdenShipFinish.installWallJoin(box,
    {field:seamMetal,rail:edgeMetal,post:seamMetal,splice:edgeMetal},
    {side:sign,x:8.435,y:2.084,z,width:1.885,height:.32,depth:.11});
   else{box(seamMetal,X(8.506),2.05,z,.086,.129,1.965);box(edgeMetal,X(8.458),2.091,z,.045,.046,1.901);}
   for(const e of [-1,1]){
    box(seamMetal,X(8.506),2.644,z+e*.917,.071,.986,.052);
    for(const y of [2.208,3.098])append(bolt,edgeMetal,X(8.475),y,z+e*.817,.035,.033,.035,0,0,Math.PI/2);
   }
   if(i===1||i===3){
    box(seamMetal,X(8.485),2.613,z,.109,.585,1.159);
    box(filterAperture,X(8.434),2.603,z,.068,.486,1.049);
    for(let k=0;k<8;k++)box(edgeMetal,X(8.418),2.423+k*.051,z,.048,.019,.976);
    box(channel,X(8.420),2.916,z-.40,.032,.025,.160);
   }else if(i===2){
    box(seamMetal,X(8.487),2.605,z,.11,.375,1.477);
    face('wake-liner-identification',hullID,X(8.426),2.607,z,1.396,.259,0,-sign*Math.PI/2);
    box(channel,X(8.430),2.355,z+.55,.034,.027,.175);
   }
  }
  // These profiles tuck behind the face and finish the room at floor and ceiling.
  box(seamMetal,X(8.510),.104,31.345,.146,.204,9.868);
  box(edgeMetal,X(8.475),.187,31.345,.089,.027,9.80);
  box(seamMetal,X(8.548),3.266,31.345,.147,.178,9.88);
  box(edgeMetal,X(8.493),3.265,31.345,.042,.044,9.80);
  // Return panel beside the sealed door. This is above / clear of the cabinet.
  for(const zc of [X(4.480),X(6.19),X(7.890)]){
   collecting=sign<0&&zc>-7?intactReturn:null;
   box(liner,zc,1.493,26.246,1.671,2.966,.10);
   append(lockerGeo,lowerSkin,zc,.608,26.293,1.589,1.182,.076);
   append(lockerGeo,color,zc,2.080,26.277,1.588,1.698,.055);
   collecting=null;
  }
  box(edgeMetal,X(6.144),.150,26.334,4.545,.043,.037);
  box(seamMetal,X(6.142),3.124,26.246,4.542,.406,.128);
  box(edgeMetal,X(6.138),3.282,26.319,4.48,.064,.043);
  box(sign<0?ruptureSignal:channel,X(6.40),3.017,26.330,2.52,.040,.026);
  for(const z of [29.50,34.45])registerLight?.(X(7.52),2.61,z,sign>0?0x80bde8:0xccecff,sign>0?.73:.62,4.15,'task','medbay');
  for(const x of [X(5.265),X(7.455)]){
   box(liner,x,1.68,36.153,2.155,3.354,.141);
   append(lockerGeo,lowerSkin,x,1.078,36.063,2.04,1.846,.117);
   append(lockerGeo,color,x,2.669,36.062,2.039,1.04,.115);
   box(edgeMetal,x,2.059,35.998,2.015,.043,.039);
   for(const u of [-1,1])append(bolt,edgeMetal,x+u*.88,2.941,35.984,.039,.037,.039,Math.PI/2);
  }
  // Corner rib meets both panels; not a new walkable obstacle.
  box(seamMetal,X(8.56),1.638,36.029,.186,3.266,.128);
  box(edgeMetal,X(8.462),1.628,35.993,.072,3.149,.074);
 }

 // Rounded upholstery, smooth sewn edges, and layered manufactured frames.
 // The rim and pillow are geometry, not high-frequency texture painted on a box.
 function padded(width,depth,round,belly){
  const q=new T.Shape(),w=width*.5,d=depth*.5,r=round;
  q.moveTo(-w+r,-d);q.lineTo(w-r,-d);q.quadraticCurveTo(w,-d,w,-d+r);q.lineTo(w,d-r);q.quadraticCurveTo(w,d,w-r,d);
  q.lineTo(-w+r,d);q.quadraticCurveTo(-w,d,-w,d-r);q.lineTo(-w,-d+r);q.quadraticCurveTo(-w,-d,-w+r,-d);
  return keep(new T.ExtrudeGeometry(q,{depth:belly*.25,steps:1,bevelEnabled:true,bevelThickness:belly*.375,bevelSize:round*.40,bevelSegments:3,curveSegments:5}).translate(0,0,-belly*.125).rotateX(-Math.PI/2));
 }
 const padGeo=padded(1.43,1.53,.12,.19),backGeo=padded(1.42,.68,.10,.19),pillowGeo=padded(.94,.39,.14,.17),blanketGeo=padded(1.23,.70,.115,.068);
 const foam=solid(0x9baab0,.90,.01,.15),linen=solid(0x7c96a4,.94,.0,.19),pillow=solid(0xd6dfdf,.92,.0,.17),blanket=solid(0x515f66,.92,.0,.14);
 // The pillow crown is broad and soft rather than a flat extruded cushion.
 const crown=pillowGeo.getAttribute('position');
 for(let i=0;i<crown.count;i++){
  const y=crown.getY(i);
  if(y<=.012)continue;
  const x=crown.getX(i),z=crown.getZ(i);
  const shape=Math.max(0,1-(x/.516)**2)*Math.max(0,1-(z/.261)**2);
  crown.setY(i,y+.037*shape*Math.min(1,y/.078));
 }
 pillowGeo.computeVertexNormals();
 // Tessellate the existing top triangles once: an extruded cap otherwise
 // has no reliable interior vertices to take the weight of the impression.
 const padding=padGeo.getAttribute('position'),padUV=padGeo.getAttribute('uv'),padNormals=padGeo.getAttribute('normal');
 const paddedP=[],paddedUV=[],paddedN=[];
 let roof=-Infinity;for(let i=0;i<padding.count;i++)roof=Math.max(roof,padding.getY(i));
 function padVertex(i){return [padding.getX(i),padding.getY(i),padding.getZ(i),padUV.getX(i),padUV.getY(i),padNormals.getX(i),padNormals.getY(i),padNormals.getZ(i)];}
 function padMid(a,b){return a.map((v,i)=>(v+b[i])*.5);}
 function writePad(v,top){
  let [x,y,z,u,w,nx,ny,nz]=v;
  if(top){
   const sx=Math.max(0,1-(x/.56)**2),sz=Math.max(0,1-((z-.045)/.64)**2);
   y-=.024*sx*sx*sz*sz;
   nx=-.096*x*sx*sz*sz/.56**2;ny=1;nz=-.096*(z-.045)*sz*sx*sx/.64**2;
   const f=1/Math.hypot(nx,ny,nz);nx*=f;ny*=f;nz*=f;
  }
  paddedP.push(x,y,z);paddedUV.push(u,w);paddedN.push(nx,ny,nz);
 }
 for(let i=0;i<padding.count;i+=3){
  const a=padVertex(i),b=padVertex(i+1),c=padVertex(i+2);
  if([a,b,c].every(v=>Math.abs(v[1]-roof)<.0001)){
   const ab=padMid(a,b),bc=padMid(b,c),ca=padMid(c,a);
   for(const v of [a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca])writePad(v,true);
  }else for(const v of [a,b,c])writePad(v,false);
 }
 padGeo.clearGroups();
 padGeo.setAttribute('position',new T.Float32BufferAttribute(paddedP,3));
 padGeo.setAttribute('normal',new T.Float32BufferAttribute(paddedN,3));
 padGeo.setAttribute('uv',new T.Float32BufferAttribute(paddedUV,2));
 padGeo.computeBoundingBox();padGeo.computeBoundingSphere();
 // A subdued woven finish is visible nearby, but stays smooth at a distance.
 const fabricCanvas=makeCanvas(128),fc=fabricCanvas.getContext('2d'),fr=random(778);
 fc.fillStyle='#dedede';fc.fillRect(0,0,128,128);
 for(let y=0;y<128;y+=4){
  fc.fillStyle=y%8?'#d3d3d3':'#e9e9e9';fc.fillRect(0,y,128,1);
 }
 for(let x=0;x<128;x+=4){
  fc.fillStyle=x%8?'#c5c5c56b':'#f1f1f165';fc.fillRect(x,0,1,128);
 }
 for(let i=0;i<190;i++){fc.fillStyle=i%2?'#ffffff27':'#33333319';fc.fillRect(fr()*128,fr()*128,2,1);}
 const weave=tex(fabricCanvas);weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(3,3);
 for(const m of [foam,linen,pillow,blanket])m.map=weave;
 foam.color.setHex(0xb5c2c7);pillow.color.setHex(0xe0e7e5);
 // Continuous piping on the mattress edge, inside its original envelope.
 function sewnEdge(hw,hd,r,y){
  const pts=[];
  for(const [x,z,start] of [[hw-r,hd-r,0],[-hw+r,hd-r,90],[-hw+r,-hd+r,180],[hw-r,-hd+r,270]])for(let i=0;i<=6;i++){
   const a=(start+i*15)*Math.PI/180;
   pts.push(new T.Vector3(x+r*Math.cos(a),y,z+r*Math.sin(a)));
  }
  return keep(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true,'centripetal'),76,.009,5,true));
 }
 const mattressSeam=sewnEdge(.756,.807,.145,.041),pillowSeam=sewnEdge(.512,.228,.151,.009);
 const sewn=solid(0xb5c5c9,.94,.02,.045);
 const berthTagCanvas=makeCanvas(256,72),bt=berthTagCanvas.getContext('2d');
 bt.fillStyle='#16272c';bt.fillRect(0,0,256,72);bt.fillStyle='#88cdce';bt.fillRect(11,10,5,51);
 bt.font='bold 31px monospace';bt.fillText('МЕДБЛОК',29,41);
 bt.fillStyle='#adc4c8';bt.font='bold 12px monospace';bt.fillText('ОПОРНАЯ СЕКЦИЯ',29,58);
 for(let i=0;i<7;i++)bt.fillRect(194+i*7,19,3,28+i%3*3);
 const berthTag=keep(new T.MeshBasicMaterial({map:tex(berthTagCanvas),toneMapped:false}));
 const trim=solid(0xabc0c6,.40,.32,.08),stripe=solid(0x26383c,.68,.21,.11),blueStatus=keep(new T.MeshBasicMaterial({color:0x65dfee,toneMapped:false}));
 // Clean rounded fabric drape, sculpted in geometry without a busy material.
 const drapeGeo=keep(new T.PlaneGeometry(1.568,.73,20,16)).rotateX(-Math.PI/2);
 const folds=drapeGeo.getAttribute('position');
 for(let i=0;i<folds.count;i++){
  const x=folds.getX(i),z=folds.getZ(i),edge=Math.pow(Math.abs(x)/.784,9);
  folds.setY(i,.012*Math.sin(x*22.+z*7.)+.009*Math.cos(x*39.-z*11.)-.115*edge+.022*(1-edge));
 }
 drapeGeo.computeVertexNormals();blanket.side=T.DoubleSide;
 // The two unused berths have soft, retained restraint ribbons. These
 // bend back from the rail into the pad and don't enter the player canopy.
 const webbing=keep(linen.clone());webbing.color.setHex(0x435762);
 webbing.roughness=.97;webbing.metalness=0;webbing.side=T.DoubleSide;
 const webPath=new T.CatmullRomCurve3([
  [.691,.795,.035],[.692,.871,.032],[.626,.933,.010],
  [.546,.950,-.030],[.490,.936,-.070],[.463,.922,-.105]
 ].map(v=>new T.Vector3(...v)));
 const webPositions=[],webUV=[],webIndex=[];
 for(let i=0;i<=14;i++){
  const u=i/14,point=webPath.getPoint(u),w=.032+.006*Math.sin(u*Math.PI);
  webPositions.push(point.x,point.y-.001,point.z-w,point.x,point.y+.001,point.z+w);
  webUV.push(0,u,1,u);
  if(i){const at=i*2;webIndex.push(at-2,at,at+1,at-2,at+1,at-1);}
 }
 const ribbon=keep(new T.BufferGeometry());
 ribbon.setAttribute('position',new T.Float32BufferAttribute(webPositions,3));
 ribbon.setAttribute('uv',new T.Float32BufferAttribute(webUV,2));
 ribbon.setIndex(webIndex);ribbon.computeVertexNormals();

 const berthActuator=keep(new T.CylinderGeometry(1,1,1,9));
 const berthUnderside=x=>x===0?'ПОДЪЁМ ЗАБЛОКИРОВАН':'ОПОРА ЗАФИКСИРОВАНА';
 const berthControl=makeCanvas(384,120),bs=berthControl.getContext('2d');
 bs.fillStyle='#10232e';bs.fillRect(0,0,384,120);bs.fillStyle='#94e3dd';bs.fillRect(16,18,7,84);
 bs.fillStyle='#e2f5f4';bs.font='bold 32px monospace';bs.fillText('ОПОРА / ФИКСАЦИЯ',37,51,328);
 bs.fillStyle='#9bbabd';bs.font='bold 20px monospace';bs.fillText(berthUnderside(1),38,89,325);
 const berthControlMat=keep(new T.MeshBasicMaterial({map:tex(berthControl),toneMapped:false}));
 // 12. Side chassis in bed-local coordinates. Attached before support sampling.
 const strut12=keep(new T.CylinderGeometry(1,1,1,12));
 const guard12=new T.Shape();
 [[-.46,-.08],[-.32,-.163],[.30,-.163],[.46,-.055],[.46,.079],[.37,.156],[-.38,.156],[-.46,.077]].forEach(([x,y],j)=>j?guard12.lineTo(x,y):guard12.moveTo(x,y));
 guard12.closePath();
 const shell12=keep(new T.ExtrudeGeometry(guard12,{depth:.045,bevelThickness:.008,bevelSize:.008,bevelSegments:2}).translate(0,0,-.0225));
 for(const [x,z,side] of berths){
  collecting=x===berthHome[0]?leftBerth:null;
  for(const a of [-1,1]){
   const X=x+a*.86;
   for(const b of [-1,1]){
    const Z=z+b*.925;
    append(tube,gasket,X,.53,Z,.048,.42,.048);
    append(tube,steel,X,.668,Z,.034,.32,.034);
    for(const y of [.385,.598,.785])append(tube,steel,X,y,Z,.062,.025,.062);
    append(tube,carbon,X,.775,Z,.052,.126,.052,0,0,Math.PI/2);
    append(bolt,steel,X+a*.066,.775,Z,.032,.016,.032,0,0,Math.PI/2);
   }
   append(tube,steel,X,.797,z,.018,1.84,.018,Math.PI/2);
   for(let j=0;j<12;j++)box(j===0?ledCold:gasket,X+a*.083,.706,z+(j-5.5)*.069,.016,.041,.039,0,0,.22*a);
  }
  append(lockerGeo,carbon,x,.149,z,1.48,.234,2.28);
  append(lockerGeo,hull,x,.348,z,1.62,.373,2.35);
  append(lockerGeo,lockerSurface,x,.535,z,1.72,.209,2.42);
  append(lockerGeo,trim,x,.644,z,1.88,.179,2.46);
  append(lockerGeo,gasket,x,.753,z,1.56,.075,2.21);
  if(x!==0)for(const e of [-1,1]){
   const X=x+e*.852;
   for(const end of [-1,1]){
    const Z=z+end*.536;
    append(shell12,carbon,x+e*.826,.343,Z,1,1,1,0,e*Math.PI/2);
    append(shell12,trim,X,.341,Z,.94,.87,.82,0,e*Math.PI/2);
    box(gasket,x+e*.875,.322,Z,.021,.161,.692);
    // Opposed diagonal piston assemblies with centred socket pins.
    for(const k of [-1,1]){
     const pinZ=Z+k*.292,pinY=.327+k*end*.075;
     append(tube,carbon,x+e*.895,pinY,pinZ,.058,.092,.058,0,0,Math.PI/2);
     append(bolt,steel,x+e*.938,pinY,pinZ,.031,.018,.031,0,0,Math.PI/2);
    }
    append(strut12,steel,x+e*.906,.327,Z,.022,.604,.022,Math.atan2(.584,end*.15));
    append(tube,paint,x+e*.906,.30,Z-end*.105,.042,.32,.042,Math.atan2(.584,end*.15));
    append(tube,edgeMetal,x+e*.906,.336,Z+end*.035,.046,.026,.046,Math.atan2(.584,end*.15));
   }
  }
  // Foot-end instrument cassette and recessed carrying handles, side beds only.
  if(x!==0){
   const F=z-1.189;
   append(lockerGeo,carbon,x,.399,F,1.51,.384,.070);
   append(lockerGeo,steel,x,.431,F-.024,.656,.283,.057);
   append(lockerGeo,gasket,x,.435,F-.048,.583,.219,.038);
   for(let j=0;j<12;j++){
    const h=[.025,.023,.04,.027,.063,.13,.051,.022,.032,.054,.038,.025][j];
    box(j===5?ledHot:ledCold,x+(j-5.5)*.039,.396+h/2,F-.068,.024,h,.006);
   }
   for(const e of [-1,1]){
    const X=x+e*.537;
    for(const k of [-1,1])append(lockerGeo,trim,X+k*.155,.403,F-.038,.065,.185,.092);
    append(tube,steel,X,.431,F-.07,.027,.318,.027,0,0,Math.PI/2);
    append(tube,rubber,X,.431,F-.07,.032,.208,.032,0,0,Math.PI/2);
    for(const k of [-1,1]){
     const Z=z+k*.984;
     append(lockerGeo,carbon,x+e*.882,.69,Z,.119,.265,.231);
     append(lockerGeo,steel,x+e*.897,.705,Z,.101,.195,.188);
     append(tube,carbon,x+e*.938,.705,Z,.069,.023,.069,0,0,Math.PI/2);
     append(bolt,edgeMetal,x+e*.951,.705,Z,.044,.014,.044,0,0,Math.PI/2);
    }
    const Xs=x+e*.882;
    append(lockerGeo,carbon,Xs,1.036,z+.807,.142,.598,.209,-.34);
    append(lockerGeo,steel,Xs+e*.022,1.036,z+.807,.122,.548,.172,-.34);
    for(let i=0;i<5;i++){
     const y=.906+i*.065;
     box(i===4?ledCold:gasket,Xs+e*.084,y,z+.807-(y-1.036)*.354,.009,.032,.11,-.34);
    }
   }
  }
  // Folding bed rail: twin hinges, telescopic rods, rubber grip and end catches.
  for(const s of [-1,1]){
   const X=x+s*.837;
   for(const e of [-1,1]){
    const Z=z-.24+e*.49;
    box(gasket,X,.743,Z,.103,.096,.137);
    append(bolt,steel,X,.787,Z,.052,.129,.052,0,0,Math.PI/2);
    append(tube,carbon,X,.875,Z,.032,.17,.032);
    append(tube,steel,X,.967,Z,.021,.118,.021);
    append(tube,paint,X,1.012,Z,.043,.088,.043,Math.PI/2);
    box(ledCold,X+s*.045,.765,Z,.019,.016,.061);
   }
   append(tube,steel,X,1.012,z-.24,.024,.98,.024,Math.PI/2);
   append(tube,gasket,X,1.012,z-.24,.034,.45,.034,Math.PI/2);
   for(const t of [-1,1])append(tube,steel,X,1.012,z-.24+t*.22,.038,.025,.038,Math.PI/2);
  }
  append(padGeo,foam,x,.845,z-.30,1,1,1);
  append(backGeo,linen,x,.935,z+.71,1,1,1,-.24);
  append(pillowGeo,pillow,x,1.054,z+.810,1,1,1,-.24);
  if(x!==0){
   append(blanketGeo,blanket,x,.947,z-.67,1,1,1);
   append(drapeGeo,blanket,x,.988,z-.66,1,1,1);
  }
  append(mattressSeam,sewn,x,.845,z-.30,1,1,1);
  append(pillowSeam,sewn,x,1.054,z+.810,1,1,1,-.24);
  if(x!==0)for(const u of [-1,1]){
   append(ribbon,webbing,x,0,z,1,1,1,0,u===1?0:Math.PI);
   box(edgeMetal,x+u*.698,.797,z+u*.035,.053,.041,.108);
   box(gasket,x+u*.700,.811,z+u*.035,.034,.015,.069);
  }
  // Visible inset decking, service fasteners and dark undercut around the frame.
  for(const sign of [-1,1]){
   const edge=x+sign*.849;
   append(lockerGeo,paint,edge,.512,z-.115,.092,.218,1.40);
   box(edgeMetal,edge+sign*.032,.579,z-.115,.038,.030,1.29);
   box(carbon,edge+sign*.047,.486,z-.117,.020,.073,.884);
   for(let j=0;j<8;j++)box(steel,edge+sign*.057,.493,z-.43+j*.090,.018,.024,.044,sign*.15);
   for(const zOff of [-.79,.65])append(bolt,steel,edge+sign*.059,.546,z+zOff,.024,.015,.024,0,0,Math.PI/2);
  }
  for(const u of [-1,1]){
   const railX=x+u*.88,ax=x+u*.938;
   box(stripe,railX,.598,z-.11,.087,.108,1.94);
   if(x===0)box(blueStatus,x+u*.802,.248,z+.02,.020,.032,1.47);
   box(blueStatus,ax,.677,z+.33,.023,.023,.76);
   append(lockerGeo,trim,railX,1.010,z+.824,.120,.874,.139,-.34);
   if(x===0)box(blueStatus,railX+side*.064,1.094,z+.854,.022,.52,.032,-.34);
   for(const end of [-1,1]){
    append(lockerGeo,rubber,x+u*.62,.086,z+end*.94,.267,.158,.335);
    append(lockerGeo,steel,x+u*.62,.199,z+end*.94,.174,.147,.276);
    append(lockerGeo,lockerSurface,x+u*.76,.496,z+end*.974,.285,.179,.275);
    append(bolt,oxidized,ax,.555,z+end*.932,.047,.044,.047,0,0,Math.PI/2);
   }
   if(x===0){
    append(lockerGeo,hull,railX,.982,z-.74,.120,.704,.127);
    box(trim,railX,1.01,z-.09,.104,.66,.112);
    box(trim,railX,1.335,z-.41,.104,.073,.77);
    box(blueStatus,railX,1.37,z-.39,.034,.013,.61);
   }
  }
  box(hull,x,.91,z+1.13,1.48,.39,.15);
  box(gasket,x,1.017,z+1.21,1.31,.073,.042);
  box(blueStatus,x,1.019,z+1.233,.58,.022,.013);
  append(lockerGeo,steel,x,.864,z+1.179,.61,.143,.076);
  face('wake-berth-service-tag',berthTag,x,.865,z+1.229,.51,.121);
  if(x!==0){
   // New corner locking joints stay inside the old 2.0 × 2.58 m footprint.
   for(const u of [-1,1])for(const end of [-1,1]){
    const bx=x+u*.661,bz=z+end*.995;
    append(berthActuator,steel,bx,.114,bz,.080,.188,.080);
    append(berthActuator,carbon,bx,.232,bz,.112,.128,.112);
    append(berthActuator,rubber,bx,.026,bz,.121,.052,.121);
   }
   box(gasket,x,.627,z+1.196,.475,.171,.097);
   face('wake-berth-load-lock',berthControlMat,x,.626,z+1.248,.420,.148);
  }

  for(const d of [-1,1])append(bolt,gasket,x+d*.27,.863,z+1.230,.020,.016,.020,Math.PI/2);
  collecting=null;
 }

 // Three cabinet families share a graphite plinth, chamfered components,
 // satin metal and physically recessed handles instead of a flat block.
 const cabinetBody=solid(0x46525b,.54,.32,.045),cabinetDoor=solid(0x697b87,.49,.35,.035),cabinetCap=solid(0x8798a0,.45,.43,.045);
 const panelBlack=solid(0x172b33,.64,.19,.075),stripeCyan=keep(new T.MeshBasicMaterial({color:0x79d9dc,toneMapped:false}));
 const stripeAmber=keep(new T.MeshBasicMaterial({color:0xc4eaff,toneMapped:false}));
 const capsules=solid(0xb7c7c8,.34,.15,.07),darkGlass=solid(0x223d4b,.37,.22,.11);
 // The two supply trolleys share compact rubber wheels, a metal tray and
 // capped medical canisters. New parts stay within the established floor plans.
 const cartTread=solid(0x161b23,.89,.06),cartHub=solid(0x72838a,.42,.49,.038),cartEnamel=solid(0x4d6e7c,.49,.39,.072);
 const canBody=solid(0x7d969e,.48,.46,.075),canSleeve=solid(0x293f4c,.69,.27,.030);
 const canGeo=keep(new T.LatheGeometry([[0,0],[.85,0],[.96,.041],[1,.10],[1,.78],[.95,.85],[.71,.91],[.66,.97],[0,.97]].map(([r,v])=>new T.Vector2(r,v)),20));
 const supplyLabel=cvLabel();
 function cvLabel(){
  const c=makeCanvas(256,96),g=c.getContext('2d');
  g.fillStyle='#192e35';g.fillRect(0,0,256,96);g.fillStyle='#78cdc3';g.fillRect(10,11,7,72);
  g.fillStyle='#e3eeec';g.font='bold 30px monospace';g.fillText('МЕД / 01',31,46);
  g.fillStyle='#a8c0bc';g.font='bold 13px monospace';g.fillText('РАСХОДНЫЕ МАТЕРИАЛЫ',31,72);
  for(let i=0;i<8;i++)g.fillRect(194+i*6,22,2+i%2,25);
  return keep(new T.MeshBasicMaterial({map:tex(c),toneMapped:false}));
 }
 const enamel10=solid(0x76888b,.37,.38,.038);
 enamel10.roughnessMap=relief;
 const flask10=keep(new T.LatheGeometry([[0,0],[.82,0],[.965,.021],[1,.066],[1,.86],[.97,.91],[.84,.951],[.56,.982],[.36,.988],[.36,1],[0,1]].map(([r,h])=>new T.Vector2(r,h)),20));
 const casting16=host.EdenCasting;
 const brushed16=solid(0x9ca8a7,.61,.58,.054),liner16=solid(0x40525a,.72,.44,.037);
 const leaf16=casting16.loft(T,keep,[
  [-.54,.18,0,-.045,.011],[-.512,.248,0,-.035,.029],[-.435,.315,0,-.029,.041],
  [-.368,.336,0,-.016,.047],[-.27,.342,0,-.008,.049,.008],
  [-.12,.33,0,-.001,.052,.009],[.176,.331,0,-.004,.052,.008],
  [.32,.30,0,-.015,.049],[.446,.235,0,-.031,.041],[.508,.164,0,-.048,.033],[.535,.095,0,-.066,.016]
 ]);
 const dome16=casting16.loft(T,keep,[
  [-.068,.829,0,-.02,.413],[-.03,.86,0,-.023,.425],[.029,.835,0,-.051,.419],
  [.10,.736,0,-.084,.376],[.17,.617,0,-.129,.312],[.216,.424,0,-.186,.235],[.228,.376,0,-.191,.199]
 ]);
 const dial16=keep(new T.TorusGeometry(.181,.019,8,36));
 const round16=keep(new T.CylinderGeometry(1,1,1,32));
 const feed16=keep(new T.TubeGeometry(new T.CatmullRomCurve3([
  [0,0,0],[0,.166,0],[0,.338,-.126],[0,.502,-.436],[0,.704,-.449],[0,.894,-.456]
 ].map(v=>new T.Vector3(...v))),16,.047,8,false));
 casting16.finishes(T,keep,'steel',[[brushed16,.56],[liner16,.35],[cabinetBody,.35],[enamel10,.43],[graphite14,.35],[alloy14,.33],[upperCold,.38],[upperWarm,.38]]);
 casting16.finishes(T,keep,'deck',[[deckA,1.05],[deckB,.90]]);
 const fix=casting16.fixtures(T,keep,doc);
 const outerFrame=fix.ring(1.528,1.166,.063,.151,.068);
 const sidePanel=fix.ring(.704,1.418,.049,.112,.028);
 const dogRing=keep(new T.TorusGeometry(.221,.013,6,40));
 const clasp=fix.arc([[0,-.183,0],[0,-.151,.053],[0,-.106,.069],[0,.106,.069],[0,.151,.053],[0,.183,0]],.019);
 const cartPull=fix.bow(.287,.025,.009),drawerPull=fix.bow(.442,.029,.010);
 const flex=fix.arc([[0,0,0],[0,.077,.037],[.055,.128,.073],[.147,.107,.079],[.165,-.044,.081],[.156,-.236,.047],[.130,-.289,-.015]],.012);
 const guard=fix.arc([[-.135,0,0],[-.133,.118,0],[-.117,.180,0],[0,.199,0],[.117,.180,0],[.133,.118,0],[.135,0,0]],.012);
 const dialCanvas=makeCanvas(192),ink=dialCanvas.getContext('2d');
 ink.fillStyle='#19282f';ink.fillRect(0,0,192,192);
 ink.beginPath();ink.arc(96,96,87,0,Math.PI*2);ink.fillStyle='#c2cec9';ink.fill();
 for(let i=0;i<41;i++){
  const a=-.77*Math.PI+i*1.54*Math.PI/40;
  ink.strokeStyle=i>32?'#b04630':i>15&&i<28?'#127567':'#0a1e2a';ink.lineWidth=i%5?2:5;
  ink.beginPath();for(const r of [i%5?66:55,79])ink.lineTo(96+Math.sin(a)*r,96-Math.cos(a)*r);ink.stroke();
 }
 ink.fillStyle='#182328';ink.font='bold 22px monospace';ink.fillText('MPa',76,142);
 const meter=keep(new T.MeshBasicMaterial({map:tex(dialCanvas),toneMapped:false}));
 const gaugeFace=keep(new T.CircleGeometry(.051,24));
 const valveRing=keep(new T.TorusGeometry(.063,.009,6,18).rotateX(Math.PI/2));
 const sideGrill=fix.ring(.442,.468,.025,.063,.016);
 const equipmentSkin=solid(0x435762,.57,.53,.06);
 host.EdenMachining?.finish(T,keep,equipmentSkin,1);
 const half=keep(new T.PlaneGeometry(1,1));
 const headerColors=['#78dadb','#a6cfe1','#90cabe','#abc4d3'];
 const headers=headerColors.map((c,i)=>{
  const sign=makeCanvas(512,96),g=sign.getContext('2d');
  g.fillStyle='#0c191f';g.fillRect(0,0,512,96);
  g.fillStyle=c;g.font='800 61px monospace';g.fillText('0'+(i+1),14,70);
  g.fillRect(105,17,3,61);g.font='bold 26px monospace';g.fillText(i%2?'МЕДИЦИНА':'КИСЛОРОД',130,44);
  g.fillStyle='#9aa9ae';g.font='17px monospace';g.fillText(i%2?'БЛОК ХРАНЕНИЯ':'БАЛЛОНЫ  /  O₂',131,71);
  for(let n=0;n<27;n++)g.fillRect(352+n*5,25,1+(i+n)%3,44);
  return keep(new T.MeshBasicMaterial({map:tex(sign),toneMapped:false}));
 });
 for(const k of storage){
  const {type,x,z,w,d,side,index}=k, front=x+side*(w*.5-.09);
  const lip=(m,y,dz,width,height,depth,offset=0)=>box(m,front+side*offset,y,z+dz,width,height,depth);
  const status=index%3===1?stripeAmber:stripeCyan;
  box(carbon,x,type==='stock'?.181:.046,z,w-.19,type==='stock'?.055:.092,d-.14);
  for(const u of [-1,1])for(const v of [-1,1]){
   const px=x+u*(w*.5-.17),pz=z+v*(d*.5-.18);
   if(type!=='stock')append(lockerGeo,rubber,px,.058,pz,.216,.115,.22);
   else{
    box(gasket,px,.134,pz,.142,.082,.140);
    append(tube,cartTread,px,.068,pz,.064,.071,.064,0,0,Math.PI/2);
    append(tube,cartHub,px+u*.036,.068,pz,.032,.012,.032,0,0,Math.PI/2);
    box(cabinetCap,px,.109,pz+v*.051,.072,.020,.059);
   }
  }
  if(type==='tall'){
   // 10. Local u follows the aisle, n is depth towards the player.
   // Keep the side sticker and the original solid collision envelope.
   const put=(geo,m,u,y,n,a,b,c,rx=0,ry=0,rz=0)=>
    append(geo,m,front+side*n,y,z+u,a,b,c,rx,ry,rz);
   const p=(m,u,y,n,a,b,c)=>put(lockerGeo,m,u,y,n,a,b,c);
   const open=index%2===0,yaw=side*Math.PI/2;
   put(outerFrame,fix.rim,0,1.124,.016,1,1,1,0,yaw);
   for(const e of [-1,1]){
    // Side inspection hatch wraps around the plenum. Leave the crew sticker clear.
    const hatch=z+e*.865,xc=front-side*.396;
    append(half,equipmentSkin,xc,1.074,hatch+e*.012,.656,1.356,1,0,e<0?Math.PI:0);
    append(sidePanel,fix.rim,xc,1.074,hatch,1,1,1,0,e<0?Math.PI:0);
    if(!(index===0&&e===-1&&side===-1)){
     const vent=hatch+e*.020;
     box(panelBlack,xc,1.303,vent,.412,.416,.012);
     append(sideGrill,fix.rim,xc,1.303,vent,1,1,1,0,e<0?Math.PI:0);
     for(let j=0;j<7;j++)box(steel,xc,1.165+j*.046,vent+e*.011,.361,.017,.024,-.50*e);
    }
    for(const f of [-1,1])append(bolt,alloy14,xc+f*.245,.491,hatch+e*.023,.025,.021,.025,Math.PI/2);
    // A pinched collar at each end of the supply conduit.
    for(let n=0;n<5;n++)put(tube,n===2?bronze14:steel,e*.269,2.117+n*.029,-.404,n===2?.093:.081,.018,n===2?.093:.081);
   }
   // Recessed catch, hinge barrels and paired lock pins, seated in the jamb.
   for(const e of [-1,1])for(const y of [.57,1.51]){
    p(carbon,e*.802,y,.052,.049,.245,.093);
    put(tube,steel,e*.806,y,.077,.022,.217,.022);
    for(const a of [-1,1])put(tube,carbon,e*.806,y+a*.064,.077,.028,.026,.028);
   }
   for(let j=0;j<7;j++)p(steel,.42,1.805+j*.019,.021,.029,.008,.312);
   p(cabinetBody,0,1.02,-.606,.418,1.83,1.75);
   p(carbon,0,.19,-.394,.90,.245,1.74);
   put(dome16,liner16,0,1.94,-.344,1,1,1,0,side*Math.PI/2);
   for(const e of [-1,1]){
    put(feed16,e<0?carbon:bronze14,e*.269,2.073,-.404,1,1,1,0,side*Math.PI/2);
    put(tube,alloy14,e*.269,2.155,-.404,.075,.144,.075);
    put(tube,graphite14,e*.269,2.817,-.851,.069,.112,.069);
   }
   p(steel,0,2.971,-.85,.163,.136,.853);
   p(gasket,0,1.095,-.389,.028,1.59,1.60);
   for(const e of [-1,1]){
    p(cabinetBody,e*.804,1.09,-.208,.48,1.61,.14);
    p(enamel10,e*.799,1.093,.037,.087,1.555,.102);
    for(const y of [.435,1.773]){
     p(steel,e*.791,y,.049,.075,.16,.154);
     put(bolt,carbon,e*.791,y,.081,.026,.016,.026,0,0,Math.PI/2);
    }
    // Side ribs are visible end-on on approach.
    for(const a of [-.657,-.21])p(steel,e*.875,1.035,a,.08,1.55,.019);
   }
   p(carbon,0,1.782,-.146,.421,.204,1.48);
   p(status,.49,1.787,.070,.012,.038,.31);
   face('wake-cabinet-id',headers[index],front+side*.067,1.78,z-.19,.849,.159,0,yaw);
   p(steel,0,.548,-.161,.439,.064,1.49);
   p(cabinetDoor,0,.416,-.146,.38,.204,1.48);
   p(panelBlack,0,.415,.049,.022,.118,1.23);
   for(let j=0;j<3;j++)put(shape,cabinetCap,0,.372+j*.041,.063,.036,.012,1.176,0,0,-side*.37);
   if(open){
    // Cylinders rest on the shelf at y=.58. Neck, regulator and protective bands.
    for(let i=0;i<3;i++){
     const u=(i-1)*.434;
     put(flask10,i===1?steel:enamel10,u,.58,-.16,.168,.82,.168);
     for(const y of [.68,1.238])put(tube,carbon,u,y,-.16,.173,.064,.173);
     put(tube,status,u,1.185,-.16,.169,.028,.169);
     put(tube,steel,u,1.433,-.16,.063,.083,.063);
     p(oxidized,u,1.497,-.16,.106,.07,.19);
     put(tube,carbon,u,1.507,-.086,.061,.095,.061,0,0,Math.PI/2);
     put(gaugeFace,meter,u,1.507,-.035,1,1,1,0,yaw);
     const a=.63-i*.414;
     put(shape,carbon,u-.016*Math.sin(a),1.507+.016*Math.cos(a),-.031,.005,.041,.004,a);
     put(bolt,bronze14,u,1.507,-.025,.006,.008,.006,0,0,Math.PI/2);
     put(guard,steel,u,1.373,-.179,1,1,1,0,yaw);
     put(flex,carbon,u,1.51,-.137,1,1,1,0,yaw);
     put(valveRing,bronze14,u,1.584,-.176,1,1,1);
     put(tube,alloy14,u,1.56,-.176,.016,.076,.016);
     for(let j=0;j<3;j++)put(shape,bronze14,u,1.584,-.176,.125,.01,.009,0,j*Math.PI/3);
     for(const y of [.758,1.134]){
      put(tube,alloy14,u,y,-.160,.169,.014,.169);
      put(tube,carbon,u,y+.013,-.160,.17,.009,.17);
     }
    }
    for(const y of [.704,1.26]){
     p(steel,0,y,.045,.054,.049,1.54);
     for(const e of [-1,1])p(cabinetCap,e*.722,y,.023,.123,.096,.073);
    }
    p(ledCold,0,1.669,-.171,.082,.022,1.36);
   }else{
    // Deep recessed halves share a circular pressure latch across their seam.
    p(gasket,0,1.127,-.252,.328,1.094,1.456);
    for(const e of [-1,1]){
     put(leaf16,brushed16,e*.357,1.125,-.069,1,1,1,0,side*Math.PI/2);
     for(const y of [.82,1.36]){
      put(tube,steel,e*.676,y,-.066,.045,.18,.045);
      put(tube,bronze14,e*.676,y,-.066,.055,.049,.055);
     }
     for(let j=0;j<4;j++)put(shape,carbon,e*.409,1.33+j*.047,-.034-j*.006,.026,.022,.223,0,0,.22*side);
     put(clasp,alloy14,e*.504,1.06,-.035,1,1,1,0,yaw);
     put(half,equipmentSkin,e*.334,1.08,-.003,.214,.451,1,0,yaw);
     for(const end of [-1,1])put(bolt,steel,e*.334,1.08+end*.185,.001,.012,.014,.012,0,0,Math.PI/2);
     for(const y of [.881,1.239])put(round16,alloy14,e*.504,y,-.007,.054,.106,.054,0,0,Math.PI/2);
     for(const y of [.757,1.525])put(shape,bronze14,e*.252,y,-.027,.023,.024,.237,e*(y>1?-.345:.345));
    }
    const latch=(material,r,h,n)=>put(round16,material,0,1.092,n,r,h,r,0,0,Math.PI/2);
    put(dogRing,alloy14,0,1.092,.056,1,1,1,0,yaw);
    for(let j=0;j<24;j++){
     const a=j*Math.PI/12;
     put(bolt,j%3?alloy14:bronze14,.206*Math.sin(a),1.092+.206*Math.cos(a),.058,j%3?.006:.012,.015,j%3?.006:.012,0,0,Math.PI/2);
    }
    latch(carbon,.246,.149,-.038);latch(steel,.222,.036,.035);
    latch(gasket,.19,.021,.054);latch(bronze14,.096,.018,.069);
    put(dial16,alloy14,0,1.092,.064,1,1,1,0,side*Math.PI/2);
    for(let j=0;j<6;j++){
     const a=j*Math.PI/3;
     put(shape,j===0?status:brushed16,.127*Math.sin(a),1.092+.127*Math.cos(a),.073,.022,.113,.035,a);
    }
    put(bolt,carbon,0,1.092,.079,.062,.015,.062,0,0,Math.PI/2);
    put(bolt,steel,0,1.092,.087,.033,.005,.033,0,0,Math.PI/2);
   }
   if(side===-1&&index===0){
    const mount=z-(d-.03)*.5-.019,px=x-.09,py=1.387;
    append(lockerGeo,carbon,px,py,mount,.525,.525,.033);
    const picture=keep(new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}));
    if(typeof Image!=='undefined'){
     const art=keep(new T.TextureLoader().load('art/crew-sticker.webp',()=>{picture.needsUpdate=true;}));
     art.encoding=T.sRGBEncoding;art.anisotropy=4;picture.map=art;
    }
    const sticker=face('wake-cabinet-sticker',picture,px,py,mount-.018,.482,.482,0,Math.PI);
    sticker.userData.cabinet={x:k.x,z:k.z,index:k.index};sticker.userData.side='bulkhead';
    for(const a of [-1,1])for(const v of [-1,1])box(steel,px+a*.248,py+v*.248,mount-.019,.023,.023,.014);
   }

  }else if(type==='drawers'){
   append(lockerGeo,cabinetBody,x,.438,z,w-.09,.682,d-.06);
   append(lockerGeo,cabinetCap,x,.818,z,w-.067,.107,d-.089);
   lip(gasket,.467,0,.039,.619,d-.197,.015);
   for(const y of [.273,.467,.661]){
    lip(cabinetDoor,y,0,.035,.159,d-.251,.043);
    lip(panelBlack,y,0,.009,.082,.53,.064);
    append(drawerPull,alloy14,front+side*.052,y+.009,z,1,1,1,0,side*Math.PI/2);
    lip(status,y,.558,.018,.019,.082,.078);
   }
   for(const u of [-1,1])lip(steel,.474,u*.692,.044,.552,.044,.063);
  }else{
   append(lockerGeo,cabinetBody,x,.769,z,w-.095,1.162,d-.10);
   for(const e of [-1,1]){
    const p=z+e*(d*.5-.045);
    append(lockerGeo,cartEnamel,x,.745,p,w-.27,.866,.040);
    box(cartHub,x,.852,p+e*.026,.37,.056,.031);
    box(cartTread,x,.830,p+e*.032,.291,.033,.024);
    for(const t of [-1,1])append(bolt,cartHub,x+t*.261,.403,p+e*.026,.034,.014,.034,Math.PI/2);
   }
   append(lockerGeo,cabinetCap,x,1.383,z,w-.076,.102,d-.069);
   append(lockerGeo,panelBlack,x,1.457,z,.785,.056,.816);
   lip(gasket,.749,0,.035,1.072,.77,.024);
   for(const y of [.347,.662,.978]){
    lip(cabinetDoor,y,0,.048,.259,.712,.040);
    lip(panelBlack,y+.056,0,.009,.078,.365,.069);
    append(cartPull,alloy14,front+side*.057,y+.066,z,1,1,1,0,side*Math.PI/2);
   }
   lip(status,1.306,-.288,.018,.020,.091,.068);
   lip(cartEnamel,1.304,0,.045,.112,.680,.050);
   face('wake-supply-tag',supplyLabel,front+side*.074,1.307,z+.096,.419,.101,0,side*Math.PI/2);
   for(const u of [-1,1]){
    box(cartHub,x+u*.396,1.476,z,.033,.065,.818);
    box(carbon,x,1.466,z+u*.402,.783,.048,.030);
    lip(cartHub,.223,u*.421,.033,.134,.034,.045);
   }
   for(const [n,[dz,h,size]] of [[-.278,.244,.092],[-.008,.299,.105],[.287,.218,.088]].entries()){
    const k=x+side*(n===1?-.033:.043);
    append(tube,cartTread,k,1.491,z+dz,size+.032,.030,size+.032);
    append(canGeo,canBody,k,1.506,z+dz,size,h,size);
    append(tube,canSleeve,k,1.506+h*.425,z+dz,size+.001,h*.214,size+.001);
    append(tube,n===1?oxidized:cartHub,k,1.513+h*.91,z+dz,size*.73,.048,size*.73);
    append(tube,cartTread,k,1.524+h*.98,z+dz,size*.65,.014,size*.65);
    for(let i=0;i<12;i++){
     const a=i*Math.PI/6, r=size*.71;
     box(cartHub,k+Math.cos(a)*r,1.512+h*.91,z+dz+Math.sin(a)*r,.014,.026,.010,0,-a,0);
    }
    box(n===1?stripeAmber:stripeCyan,k+side*size,1.51+h*.41,z+dz,.012,.025,size*.95);
   }
  }
 }
 for(const x of [-4.03,4.03]){
  box(gasket,x,2.13,36.15,.34,1.94,.19);
  box(steel,x,2.15,36.038,.17,1.78,.065);
  box(blueStatus,x*.986,2.18,35.991,.025,.72,.031);
 }
 for(const y of [1.234,3.026]){
  box(gasket,0,y,36.143,8.12,.29,.19);box(rib,0,y,36.033,7.87,.083,.052);
 }
 box(hull,0,.599,36.143,8.34,1.13,.15);
 const plateMap=tex(berth),plate=solid(0xc9d2cc,.50,.30,.15);
 plate.map=plateMap;
 for(const [x,z,side] of [[-5.35,30.4,1],[5.1,31.8,-1]]){
  collecting=x===berthHome[0]?leftBerth:null;
  const ox=x+side*.858;
  box(cabinetBody,ox-side*.029,.433,z,.062,.290,1.34);
  face('wake-medical-berth-plaque',plate,ox+side*.006,.433,z,1.27,.262,0,side*Math.PI/2);
  box(steel,ox-side*.012,.659,z,.031,.024,1.39);
  box(side>0?ledHot:ledCold,ox+side*.010,.394,z-.81,.022,.037,.176);
  collecting=null;
 }
 const partitionPanes=[];
 for(const side of [-1,1]){
  collecting=side<0?intactReturn:null;
  const x=side*5.47,z=26.365;
  const paneCanvas=makeCanvas(448,224),glassMap=tex(paneCanvas);
  const pane=face('wake-observation-pane',keep(new T.MeshBasicMaterial({map:glassMap,toneMapped:false})),x,1.98,z+.062,2.77,1.25);
  box(gasket,x,1.98,z-.015,3.04,1.54,.135);
  box(steel,x,2.717,z+.04,3.00,.075,.074);
  box(steel,x,1.247,z+.04,3.00,.075,.074);
  for(const end of [-1,1]){
   box(carbon,x+end*1.443,1.98,z+.043,.111,1.39,.074);
   for(const y of [1.32,2.64])append(bolt,oxidized,x+end*1.38,y,z+.08,.042,.044,.042,Math.PI/2);
  }
  partitionPanes.push([paneCanvas,glassMap,pane,side]);collecting=null;
 }
 function paintPartition(canvas,map,pane,side,online){
  const c=canvas.getContext('2d'),warm=side<0&&!online;
  const [ink,shade,light,back]=warm?['#172224','#462b20','#ffbd82','#682f17']:['#10202a','#20414a','#afebe7','#234d5f'];
  c.fillStyle='#13202a';c.fillRect(0,0,448,224);
  const base=c.createLinearGradient(0,8,0,215);base.addColorStop(0,ink);base.addColorStop(.59,shade);base.addColorStop(1,'#0e161d');
  c.fillStyle=base;c.fillRect(9,8,430,208);
  const pool=c.createRadialGradient(239,126,8,239,126,186);
  pool.addColorStop(0,back);pool.addColorStop(1,ink+'00');
  c.fillStyle=pool;c.fillRect(12,12,424,200);
  c.fillStyle='#131b22';
  for(let i=0;i<5;i++){
   const x=96+i*60,y=78+Math.round(Math.cos(i*1.1)*12);
   c.fillRect(x,y,38,100-y*.38);c.fillRect(x-8,157,56,8);
   c.fillStyle=light+'34';c.fillRect(x+4,y+11,28,2);c.fillStyle='#131b22';
  }
  c.fillStyle=light+'52';c.fillRect(13,49,422,2);c.fillRect(13,173,422,2);
  const rng=random(side<0?140:148);
  for(let j=0;j<250;j++){
   const x=14+rng()*418,y=13+rng()*196;
   c.fillStyle=j%3?'#b0d7dc17':'#d7e4dc22';c.fillRect(x,y,1+rng()*3,.7+rng()*.65);
  }
  c.strokeStyle=light+'27';c.lineWidth=2;
  for(const [x,y,w,h] of [[89,16,65,112],[102,16,41,74],[350,27,51,96]]){
   c.beginPath();c.moveTo(x,y);c.lineTo(x-w,y+h);c.stroke();
  }
  c.fillStyle='#15252d';c.fillRect(14,183,420,26);c.fillRect(14,15,420,29);
  c.fillStyle=light;c.font='bold 17px monospace';
  c.fillText(side<0?'ЭДЕМ / НАБЛЮДЕНИЕ':'ЭДЕМ / ЛАБОРАТОРИИ',26,36);
  c.fillStyle=online?'#a0e6dd':'#ffd09b';c.fillRect(407,25,11,8);
  c.font='13px monospace';c.fillStyle='#cad8d7';
  c.fillText(online?'ОСНОВНОЕ ПИТАНИЕ':'ПИТАНИЕ ОТ РЕЗЕРВА',26,201);
  pane.userData.online=online;map.needsUpdate=true;
 }
 let stationState=null;
 function setStation(wake){
  const online=wake>=1;if(online===stationState)return;
  stationState=online;for(const entry of partitionPanes)paintPartition(...entry,online);panelHeader.userData.online=online;crewFace.userData.online=online;
  const color=online?'#89e7d8':'#ffc480',hex=online?0x69e1ca:0xfaa064;
  route.color.setHex(hex);
  function paint(canvas,map,cw,ch,label,main,foot){
   const c=canvas.getContext('2d');
   c.fillStyle='#101d22';c.fillRect(0,0,cw,ch);
   c.fillStyle='#1b2b30';c.fillRect(11,10,cw-22,31);c.fillRect(11,ch-44,cw-22,31);
   c.strokeStyle='#31484f';c.lineWidth=2;c.strokeRect(4,4,cw-8,ch-8);
   c.font='bold 20px monospace';c.fillStyle='#c0d0d0';c.fillText(label,25,32);
   c.fillStyle=color;c.fillRect(cw-38,20,11,11);
   c.font='bold '+(cw>600?38:29)+'px monospace';c.fillText(main,24,ch*.56);
   c.font=(cw>600?21:18)+'px monospace';c.fillStyle='#dce6e6';c.fillText(foot,24,ch-22);
   map.needsUpdate=true;
  }
  paint(header,headerMap,768,144,'ЭДЕМ / МЕДОТСЕК 01',online?'ПРОХОД ОТКРЫТ':'ОТСЕК ИЗОЛИРОВАН',online?'↓  ЛАБОРАТОРИИ / 02':'ВОССТАНОВИТЕ ПИТАНИЕ У БОРТОВОГО ЖУРНАЛА');
  paint(crew,crewMap,512,256,'03:17 / СВЯЗЬ С ЭКИПАЖЕМ','ОТВЕТА НЕТ',online?'ПИТАНИЕ ВОССТАНОВЛЕНО':'РЕЗЕРВНЫЙ КОНТУР АКТИВЕН');
 }
 const guardLights=[
  [-3.08,2.744,29.5,0xf08143,1.55,6.9],
  [3.00,2.788,28.55,0x69a7f7,1.32,6.6],
  [-3.95,1.65,27.965,0xed7c32,.82,4.85],
  [3.92,1.65,27.965,0x5abce7,.51,4.85]
 ];
 for(const [x,y,z,color,intensity,distance] of guardLights){
  if(registerLight){registerLight(x,y,z,color,intensity,distance,y>2?'task':'signal','medbay');continue;}
  const l=new T.PointLight(color,intensity,distance,1.32);
  l.position.set(x,y,z);l.name='wake-practical-local';root.add(l);
 }
 // Bake all contact pools into one static texture, including the capsule,
 // rather than layering six transparent meshes over the same deck.
 const contactTex=makeCanvas(448,256),shadow=contactTex.getContext('2d');
 for(const [x,z,w,d] of [...storage.map(k=>[k.x,k.z,k.w+.41,k.d+.41]),[0,34.62,2.38,2.86],[-4.97,31.45,2.87,3.4],[5.14,31.68,2.87,3.7],[-3.98,27.78,1.8,1.65],[3.96,27.78,1.8,1.65],[.35,29.42,2.02,1.75],[telemetry.x,telemetry.z,1.63,1.14]]){
  shadow.save();
  shadow.translate((x+8.8)*25.45,(z-27.0)*25.6);
  shadow.scale(w*12.725,d*12.8);
  const rad=shadow.createRadialGradient(0,0,.045,0,0,1);
  rad.addColorStop(0,'rgba(5,8,14,.68)');rad.addColorStop(.43,'rgba(5,8,14,.36)');rad.addColorStop(1,'rgba(5,8,14,0)');
  shadow.fillStyle=rad;shadow.fillRect(-1,-1,2,2);
  shadow.restore();
 }
 for(const [x,z] of berths.slice(1))for(const sx of [-1,1])for(const sz of [-1,1]){
  const tx=(x+sx*.62+8.8)*25.45,ty=(z+sz*.94-27.)*25.6;
  const fade=shadow.createRadialGradient(tx,ty,1,tx,ty,8.4);
  fade.addColorStop(0,'rgba(6,15,20,.43)');fade.addColorStop(.38,'rgba(6,15,20,.26)');fade.addColorStop(1,'rgba(6,15,20,0)');
  shadow.fillStyle=fade;shadow.fillRect(tx-9,ty-9,18,18);
 }
 const shadowMat=keep(new T.MeshBasicMaterial({map:tex(contactTex),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 const bakedContact=face('wake-baked-contact',shadowMat,0,.0094,32,17.6,10,-Math.PI/2);
 bakedContact.renderOrder=1;

 // Flat analog dials and label graphics sit inside two recessed alloy
 // panels without adding obstacles or point lights to the medical aisle.
 const pressure=makeCanvas(512,256),pd=pressure.getContext('2d');
 const grad=pd.createLinearGradient(0,0,512,256);
 grad.addColorStop(0,'#1b3337');grad.addColorStop(1,'#0e1c24');
 pd.fillStyle=grad;pd.fillRect(0,0,512,256);
 pd.strokeStyle='#629a97';pd.lineWidth=2;pd.strokeRect(12,12,488,232);
 pd.font='bold 22px monospace';pd.fillStyle='#bad6d3';pd.fillText('МЕДОТСЕК / ВЕНТИЛЯЦИЯ',29,41);
 for(const [i,x] of [152,360].entries()){
  pd.strokeStyle='#5e7a7f';pd.lineWidth=8;pd.beginPath();pd.arc(x,139,61,Math.PI*.78,Math.PI*2.22);pd.stroke();
  const angle=i?Math.PI*1.72:Math.PI*1.37;
  pd.strokeStyle=i?'#ffa270':'#71ded4';pd.lineWidth=5;pd.beginPath();pd.arc(x,139,51,Math.PI*.78,angle);pd.stroke();
  for(let n=0;n<11;n++){
   const k=Math.PI*(.78+n*.144);pd.lineWidth=2;pd.beginPath();
   pd.moveTo(x+Math.cos(k)*65,139+Math.sin(k)*65);pd.lineTo(x+Math.cos(k)*73,139+Math.sin(k)*73);pd.stroke();
  }
  pd.lineWidth=4;pd.beginPath();pd.moveTo(x,139);pd.lineTo(x+Math.cos(angle)*42,139+Math.sin(angle)*42);pd.stroke();
  pd.fillStyle='#d5e0dc';pd.font='bold 19px monospace';pd.textAlign='center';pd.fillText(i?'РЕЗЕРВ':'ПОТОК',x,221);
 }
 const pressurePanel=keep(new T.MeshBasicMaterial({map:tex(pressure),toneMapped:false}));
 for(const side of [-1,1]){
  const x=side*3.54,z=27.37,axis=.16*side;
  box(gasket,x,2.44,z,.70,.384,.064,0,axis);
  face('wake-ventilation-dials',pressurePanel,x,2.44,z+.039,.65,.325,0,axis);
 }
 // Two physical duct rotors behind separate protective grille slots. The
 // motor speeds and phase depend on actual side and room power.
 const fanPos=[],fanTriangles=[];
 for(let blade=0;blade<5;blade++){
  const theta=blade*Math.PI*2/5,corner=fanPos.length/3;
  for(const [r,a] of [[.031,-.23],[.144,-.26],[.151,.14],[.070,.34]]){
   fanPos.push(r*Math.cos(theta+a),r*Math.sin(theta+a),0);
  }
  fanTriangles.push(corner,corner+1,corner+2,corner,corner+2,corner+3);
 }
 const fanGeo=keep(new T.BufferGeometry());
 fanGeo.setAttribute('position',new T.Float32BufferAttribute(fanPos,3));fanGeo.setIndex(fanTriangles);fanGeo.computeVertexNormals();
 const fanMat=keep(new T.MeshStandardMaterial({color:0x718992,roughness:.48,metalness:.38,side:T.DoubleSide}));
 const fans=keep(new T.InstancedMesh(fanGeo,fanMat,2)),fanCentres=[-3.54,3.54],fanAngles=[.32,1.42];
 let motorLast=null;
 fans.name='wake-independent-ventilation-rotors';root.add(fans);
 for(const [i,x] of fanCentres.entries()){
  box(carbon,x,2.788,27.385,.338,.338,.063);
  for(const side of [-1,1])box(steel,x+side*.169,2.788,27.460,.022,.365,.039);
  for(const y of [2.615,2.961])box(steel,x,y,27.460,.344,.024,.039);
  for(let n=0;n<6;n++)box(seamMetal,x,2.652+n*.053,27.460,.312,.013,.024);
  append(bolt,steel,x,2.788,27.437,.039,.028,.039,Math.PI/2);
 }
 function moveFans(time,quality,wake,onScreen){
  const first=motorLast===null,d=first?0:Math.min(.07,Math.max(0,(time-motorLast)*.001));
  motorLast=time;
  if(!first&&(still||quality==='low'||!onScreen||d===0))return;
  for(const [i,x] of fanCentres.entries()){
   fanAngles[i]=(fanAngles[i]+d*(i===0?1.52:-1.17)*(wake>=1?1:.64))%(2*Math.PI);
   tmp.position.set(x,2.788,27.427);tmp.rotation.set(0,0,fanAngles[i]);tmp.scale.set(1,1,1);tmp.updateMatrix();
   fans.setMatrixAt(i,tmp.matrix);
  }
  fans.instanceMatrix.needsUpdate=true;
 }
 const display=makeCanvas(512,256),dc=display.getContext('2d'),displayMap=tex(display);
 const panel=new T.MeshBasicMaterial({map:displayMap,toneMapped:false});keep(panel);
 collecting=rackFall;
 box(carbon,TX,1.722,screenZ-.091,1.064,.518,.15,0,panelYaw);
 box(steel,TX,1.722,screenZ-.017,.997,.451,.034,0,panelYaw);
 const vitalFace=face('wake-diagnostic-live',panel,TX,1.721,screenZ+.002,.933,.396,0,panelYaw);collecting=null;
 vitalFace.userData.rack=true;
 let lastTime=-900,stateBefore=-1;
 function displayAt(t,wake){
  vitalFace.userData.online=!!wake;
  dc.fillStyle='#0c191e';dc.fillRect(0,0,512,256);
  dc.fillStyle='#20343c';dc.fillRect(11,10,490,43);dc.fillRect(11,213,490,33);
  for(const [y, color] of [[85,'#193740'],[155,'#1c3238']]){
   dc.fillStyle=color;
   for(let j=74;j<501;j+=14)dc.fillRect(j,y-18,1,55);
   for(let j=0;j<6;j++)dc.fillRect(69,y-18+j*10,428,1);
  }
  const shade=wake?'#81dbc0':'#f1bc86';
  dc.fillStyle='#bddfe2';dc.font='700 21px monospace';dc.fillText('КАПСУЛА 01 / ДИАГНОСТИКА',24,39);
  dc.fillStyle=shade;dc.fillRect(465,23,12,12);
  for(const [i,y,color] of [[0,94,'#77c9d4'],[1,169,'#c7a576']]){
   dc.fillStyle=color;dc.font='600 17px monospace';dc.fillText(i?'ДАВЛ':'ПУЛЬС',17,y+2);
   dc.strokeStyle=color;dc.lineWidth=2;dc.beginPath();
   for(let j=0;j<=206;j++){
    const p=(j+t*(i?.027:.05))%64,s=p/64,x=79+j*2;
    const rise=p>=21&&p<28?24*Math.sin((p-21)*Math.PI/7):p>=28&&p<33?-9*Math.sin((p-28)*Math.PI/5):.9*Math.sin(j*.5+t*.009);
    const val=i?(Math.pow(Math.sin(s*Math.PI),3)*14+Math.sin(s*Math.PI*4)*2.1):rise;
    if(j===0)dc.moveTo(x,y-val);else dc.lineTo(x,y-val);
   }
   dc.stroke();
  }
  dc.fillStyle=shade;dc.font='700 16px monospace';dc.fillText(wake?'МАГИСТРАЛЬ ВКЛЮЧЕНА':'РЕЗЕРВНОЕ ПИТАНИЕ',24,236);
  displayMap.needsUpdate=true;
 }
 // Sample the ceiling along the floor's reflected view ray. The actual
 // recessed lens array leaves a faint, rough-edged rectangular impression.
 // No secondary render, reflection texture or marks drawn onto the deck.
 // 15. One continuous surface across tile seams. Red is a patchy film of
 // condensate, green/blue are slopes in deck space. No extra render pass.
 const finish15=(()=>{
  const n=256,rand=random(15077),data=new Uint8Array(n*n*4);
  const height=new Float32Array(n*n);
  for(const size of [8,16,32,64,128]){
   const grid=Float32Array.from({length:size*size},()=>rand()-.5);
   const get=(x,y)=>grid[(y%size)*size+x%size];
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const X=i*size/n,Y=j*size/n,x=X|0,y=Y|0;
    let u=X-x,v=Y-y;u=u*u*(3-2*u);v=v*v*(3-2*v);
    height[j*n+i]+=Math.sqrt(8/size)*((1-v)*((1-u)*get(x,y)+u*get(x+1,y))+v*((1-u)*get(x,y+1)+u*get(x+1,y+1)));
   }
  }
  const at=(x,y)=>height[((y+n)%n)*n+(x+n)%n];
  const byte=v=>Math.min(255,Math.max(0,Math.round(v)));
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const k=(j*n+i)*4;
   data[k]=byte(255*T.MathUtils.smoothstep(at(i,j),.022,.32));
   data[k+1]=byte(128+390*(at(i+1,j)-at(i-1,j)));
   data[k+2]=byte(128+390*(at(i,j+1)-at(i,j-1)));
   data[k+3]=255;
  }
  const tex=keep(new T.DataTexture(data,n,n,T.RGBAFormat));tex.name='eden-condensate';
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
 })();
 const deckSheen=keep(new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{finish15:{value:finish15},sources:{value:deckLights},strength:{value:.70},
   lens:{value:new T.Vector3(lampSpacing,lampWidth,lampDepth)},
   cold:{value:new T.Color(0x9bd5f7)},warm:{value:new T.Color(0xffddba)}},
  vertexShader:`varying vec3 deckPosition;void main(){vec4 w=modelMatrix*vec4(position,1.);deckPosition=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 deckPosition;uniform vec3 sources[6];uniform sampler2D finish15;uniform float strength;uniform vec3 cold;uniform vec3 warm;uniform vec3 lens;
   void main(){
    vec3 eye=normalize(cameraPosition-deckPosition);
    float grazing=pow(1.-clamp(eye.y,0.,1.),2.);
    vec3 film15=texture2D(finish15,deckPosition.xz*vec2(.127,.181)).rgb;
    float wet15=film15.r*(1.-smoothstep(2.,6.,abs(deckPosition.x)));
    vec2 tilt15=(film15.gb-.5)*(.009+.065*wet15);
    vec3 reflected=reflect(-eye,normalize(vec3(tilt15.x,1.,tilt15.y)));
    vec3 result=vec3(0.);
    float polish=${host.EdenShipFinish?.polishedLaneShader('medbay','deckPosition')||'0.'};
    for(int i=0;i<6;i++){
     vec3 toLamp=sources[i]-deckPosition;
     vec3 ray=normalize(toLamp);
     vec3 halfway=normalize(eye+ray);
     float facing=max(0.,halfway.y);
     float spec=pow(facing,42.+wet15*47.)*(.46+.33*wet15);
     vec2 offset=toLamp.xz*vec2(.36,.52);
     float bounce=.038*exp(-dot(offset,offset));
     float throwoff=1./(1.+.118*dot(toLamp,toLamp));
     // Floor roughness broadens each footprint with travel distance.
     float travel=toLamp.y / max(.10,reflected.y);
     vec2 hit=deckPosition.xz+reflected.xz*travel-sources[i].xz;
     float streak=sin(deckPosition.z*92.+sin(deckPosition.x*15.))*sin(deckPosition.z*37.);
     hit.y+=.057*streak*min(1.,5./travel);
     float blur=clamp(.106+.023*travel,.165,.49)*mix(1.09,.72,polish)*(1.-.52*wet15);
     vec2 extent=vec2(2.5*lens.x+.5*lens.y,.5*lens.z);
     vec2 center=abs(hit)-extent;
     vec2 outside=max(center,0.);
     float shape=exp(-dot(outside,outside)/(blur*blur));
     float nearest=abs((fract(hit.x/lens.x+.5)-.5)*lens.x);
     float leaves=1.-smoothstep(lens.y*.38,lens.x*.52,nearest);
     float within=1.-smoothstep(extent.x*.78,extent.x+.15,abs(hit.x));
     float imprint=shape*(.47+.53*leaves*within)*(.54+.46*grazing)*mix(1.49,2.34,polish);
     float front=smoothstep(.04,.17,reflected.y);
     float depth=1./(1.+.029*travel*travel);
     result+=mix(warm,cold,step(0.,sources[i].x))*(spec*throwoff*max(.18,ray.y)+bounce*throwoff+imprint*depth*front);
    }
    vec2 uv=fract((deckPosition.xz+vec2(8.8,-26.49))/vec2(1.76,1.20));
    vec2 e=min(uv,1.-uv);
    float tile=mix(.28,1.,smoothstep(.002,.012,min(e.x,e.y)));
    float fade=smoothstep(26.56,27.06,deckPosition.z)*(1.-smoothstep(35.92,36.071,deckPosition.z));
    // Rough reflections of recessed amber markers. Modulate by plate boundaries.
    vec2 track14=vec2(abs(deckPosition.x)-1.61,mod(deckPosition.z-27.09+.60,1.20)-.60);
    float smear14=exp(-27.*abs(track14.x)-6.5*abs(track14.y));
    float wear14=sin(deckPosition.x*117.+sin(deckPosition.z*32.))*sin(deckPosition.z*83.);
    result=result*(.63+.64*wet15+.06*wear14)+vec3(.26,.65,.90)*smear14*(.74+grazing+.54*wet15);
    result=vec3(1.)-exp(-result*.84);
    gl_FragColor=vec4(result*tile*fade,.62*strength);
   }`
 }));
 const deckLight=face('wake-deck-soft-light',deckSheen,0,.008,31.29,17.55,9.58,-Math.PI/2);
 deckLight.renderOrder=1;
 // Local soft occlusion makes grounded furniture read as part of the room.
 // One instanced draw; no new light, collision, or full-screen reflection pass.
 const contactCanvas=makeCanvas(96),cg=contactCanvas.getContext('2d');
 const contactFalloff=cg.createRadialGradient(48,48,1,48,48,47);
 contactFalloff.addColorStop(0,'rgba(4,9,13,.64)');
 contactFalloff.addColorStop(.42,'rgba(4,9,13,.52)');
 contactFalloff.addColorStop(.74,'rgba(4,9,13,.24)');
 contactFalloff.addColorStop(1,'rgba(4,9,13,0)');
 cg.fillStyle=contactFalloff;cg.fillRect(0,0,96,96);
 const contact=keep(new T.MeshBasicMaterial({map:tex(contactCanvas),transparent:true,depthWrite:false,toneMapped:false}));
 for(const [x,z] of berths){
  append(panelFace,contact,x,.012,z,2.50,3.35,1,-Math.PI/2);
  for(const u of [-1,1])for(const v of [-1,1]){
   append(panelFace,contact,x+u*.62,.012,z+v*.94,.65,.77,1,-Math.PI/2);
  }
 }
 for(const {x,z,w,d} of storage)append(panelFace,contact,x,.012,z,w+.70,d+.62,1,-Math.PI/2);
 append(panelFace,contact,telemetry.x,.012,telemetry.z,1.9,1.43,1,-Math.PI/2);
 const haze=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{clock:{value:0}},
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float clock;varying vec2 p;void main(){
   float a=abs(p.x-.5-(1.-p.y)*.13)/(.25+.26*(1.-p.y));
   float inner=pow(max(0.,1.-a*a),2.);
   float grain=.8+.20*sin(p.y*37.+p.x*24.+clock*.44);
   float fade=smoothstep(.04,.44,p.y)*(1.-smoothstep(.85,1.,p.y));
   gl_FragColor=vec4(.36,.58,.64,inner*fade*grain*.11);
  }`}));
 const wear=host.EdenShipFinish?.install(T,doc,keep,[[fix.rim,'steel'],[steel,'steel'],[edgeMetal,'rail'],[hull,'mattePolymer'],[rubber,'rubber']],'medbay');
 const warmHaze=keep(haze.clone());warmHaze.fragmentShader=warmHaze.fragmentShader.replace('vec4(.36,.58,.64,','vec4(.60,.78,.90,');
 const shafts=[face('wake-haze',warmHaze,-3.55,1.72,29.1,4.05,3.14,0,.78,-.31),face('wake-haze',haze,3.99,1.75,30.22,3.9,3.25,0,-.68,.21)];
 // One small mote field for cinematic modes. Shader colors are softly
 // blended, and all animation is disabled with reduced motion.
 const dustData=new Float32Array(69*3),noise=random(1409);
 for(let i=0;i<dustData.length;i+=3){
  dustData[i]=(noise()-.5)*8.4;dustData[i+1]=.47+noise()*2.49;dustData[i+2]=27.7+noise()*7.65;
 }
 const dustGeo=keep(new T.BufferGeometry());
 dustGeo.setAttribute('position',new T.BufferAttribute(dustData,3));
 const dustMat=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock:{value:0}},
 vertexShader:`uniform float clock;varying float alpha;varying float tint;void main(){
  vec3 p=position;p.y+=.16*sin(clock*.36+p.z*1.9);p.x+=.12*cos(clock*.31+p.y*2.3);
  vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(10./max(1.,-v.z),1.,4.);
  alpha=smoothstep(.52,2.,-v.z)*(.38+.19*sin(p.x*3.+clock*.44));tint=smoothstep(-1.5,2.,p.x);
 }`,
 fragmentShader:`varying float alpha;varying float tint;void main(){
  float d=distance(gl_PointCoord,vec2(.5));vec3 col=mix(vec3(.79,.88,.94),vec3(.62,.85,.98),tint);
  gl_FragColor=vec4(col,alpha*(1.-smoothstep(.08,.51,d)));
 }`}));
 const motes=new T.Points(dustGeo,dustMat);motes.name='wake-lit-dust';root.add(motes);
 for(const {g,m,entries,parent} of instanceGroups.values()){
  const batch=keep(new T.InstancedMesh(g,m,entries.length));batch.frustumCulled=false;batch.receiveShadow=true;parent.add(batch);
  if(g===leaf16)batch.name='eden-cast-hatches';
  else if(g===span14)batch.name="eden-compression-frames";
  else if(g===strut12)batch.name='eden-12-pistons';
  else if(g===fin11)batch.name='eden-11-drain';
  else if(g===flask10)batch.name=m===steel?'eden-10-steel':'eden-10-enamel';
  else if(m===guideLens)batch.name='wake-recessed-aisle-lens';
  else if(g===canGeo)batch.name='wake-supply-canisters';
  else if(g===tube&&m===cartTread)batch.name='wake-supply-wheels-and-rings';
  else if(g===berthActuator)batch.name='wake-berth-locking-joints';
  else if(g===ribbon)batch.name='wake-berth-retained-webbing';
  else if(g===padGeo){batch.name='wake-berth-contact-impression';batch.castShadow=true;}
  else if(g===mattressSeam||g===pillowSeam)batch.name=g===mattressSeam?'wake-mattress-piping':'wake-pillow-piping';
  else if(m===warmCeiling||m===coldCeiling)batch.name='wake-practical-lenses';
  else if(ceilingBanks.includes(m))batch.name='wake-pressure-ceiling';
  else if(m===contact){batch.name='wake-contact-shadows';batch.renderOrder=2;}
  else if(m===ruptureSignal)batch.name='wake-bulkhead-local-emergency';
  else if(g===panelFace)batch.name='wake-clean-deck';
  else if([liner,lowerSkin,upperCold,upperWarm,edgeMetal,seamMetal,filterAperture].includes(m))batch.name='wake-cladding';
  entries.forEach(([x,y,z,w,h,d,rx,ry,rz],i)=>{tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();batch.setMatrixAt(i,tmp.matrix);});
 }
 let mode;
 function tick(time,quality,camera,wake=0){
  root.visible=!camera||camera.position.z>21;
  for(const o of root.children){if(o.isPointLight)o.visible=!camera||camera.position.z>26.67;}
  if(mode!==quality){
   mode=quality;
   for(const m of panels){m.bumpMap=mode==='low'?null:relief;m.bumpScale=mode==='high'?.039:.024;m.needsUpdate=true;}
   for(const m of [deckA,deckB]){m.bumpMap=mode==='low'?null:deckNormal;m.bumpScale=mode==='high'?.007:.004;m.needsUpdate=true;}
   shafts.forEach((s,i)=>s.visible=!still&&(mode==='high'||mode==='medium'&&i===0));
   motes.visible=!still&&mode!=='low';
   deckSheen.uniforms.strength.value=mode==='high'?1:mode==='medium'?.81:.70;
  }
  if(!root.visible)return;
  moveFans(time,quality,wake,!camera||camera.position.z>26.38);
  wear?.(quality,wake>=1);
  setStation(wake);
  const online=wake>=1?1:0;
  if(scannerLamp.uniforms.ready.value!==online){
   scannerLamp.uniforms.ready.value=online;readyLamp.color.setHex(online?0x8eedf0:0xceeaff);
  }
  scannerLamp.uniforms.phase.value=still||mode==='low'?.44:.5+.44*Math.sin(time*.00135);
  haze.uniforms.clock.value=warmHaze.uniforms.clock.value=still?0:time/1000;
  if(motes.visible)dustMat.uniforms.clock.value=time/1000;
  if(wake!==stateBefore||!still&&mode!=='low'&&time-lastTime>=115){
   lastTime=time;stateBefore=wake;displayAt(still?0:time,wake);
  }
 }
 tick(0,'medium',null,0);
 // Use rendered instance vertices (not oversized bounding rectangles) to seat
 // each toppled prop on the deck. Sample the sweep once, not every frame.
 const point=new T.Vector3(),pose=new T.Euler(),local=new T.Matrix4(),rot=new T.Matrix4(),full=new T.Matrix4();
 const samples=32,berthRoll=-Math.PI*.50,rackRoll=Math.PI*.50;
 function supports(group,roll){
  const values=Array(samples+1).fill(Infinity);
  for(const child of group.children){
   const verts=child.geometry?.attributes.position;if(!verts)continue;
   child.updateMatrix();
   for(let i=0;i<(child.isInstancedMesh?child.count:1);i++){
    if(child.isInstancedMesh)child.getMatrixAt(i,local);else local.copy(child.matrix);
    for(let k=0;k<=samples;k++){
     pose.set(0,0,roll*k/samples);rot.makeRotationFromEuler(pose);full.multiplyMatrices(rot,local);
     const m=full.elements;let min=values[k];
     for(let v=0;v<verts.count;v++)min=Math.min(min,m[1]*verts.getX(v)+m[5]*verts.getY(v)+m[9]*verts.getZ(v)+m[13]);
     values[k]=min;
    }
   }
  }
  return values.map(y=>Number.isFinite(y)?-y:0);
 }
 const berthSupport=supports(leftBerth,berthRoll),rackSupport=supports(rackFall,rackRoll);
 function floorHeight(support,q){
  const k=q*samples,i=Math.floor(k);
  return T.MathUtils.lerp(support[i],support[Math.min(samples,i+1)],k-i)*Math.min(1,q*20);
 }
 const fallenShadow=face('wake-fallen-berth-contact',contact,-5.12,.014,30.47,1.98,2.88,-Math.PI/2);
 fallenShadow.renderOrder=2;fallenShadow.visible=false;
 // This fixture reads the real state of the wall, not whether the player
 // happens to own an item or be looking towards the scripted event.
 const sealSheet=doc.createElement('canvas');sealSheet.width=512;sealSheet.height=132;
 const sealInk=sealSheet.getContext('2d'),sealTexture=keep(new T.CanvasTexture(sealSheet));sealTexture.encoding=T.sRGBEncoding;
 const sealMat=keep(new T.MeshBasicMaterial({map:sealTexture,toneMapped:false}));
 const pressureScreen=face('wake-bulkhead-pressure-status',sealMat,-5.80,2.80,26.232,1.30,.335);
 pressureScreen.userData.sealVersion=null;
 function paintSeal(broken){
  const fault=!!broken;if(fault===pressureScreen.userData.sealVersion)return;
  pressureScreen.userData.sealVersion=fault;
  const shade=fault?'#ffab80':'#a6e2de';
  sealInk.fillStyle='#061820';sealInk.fillRect(0,0,512,132);
  sealInk.fillStyle=shade;sealInk.fillRect(10,12,10,106);sealInk.font='bold 34px monospace';
  sealInk.fillText(fault?'КОНТУР НАРУШЕН':'КОНТУР ГЕРМЕТИЧЕН',33,60,454);
  sealInk.fillStyle='#b8cbd0';sealInk.font='bold 23px monospace';
  sealInk.fillText(fault?'ОТКЛЮЧЁН ДАТЧИК СЕКЦИИ':'СТЕНКА 01 · ШТАТНЫЙ РЕЖИМ',33,104,448);
  sealTexture.needsUpdate=true;
 }
 paintSeal(false);
 function rupture(torn,fall){
  intactReturn.visible=!torn;paintSeal(torn);
  const {berth,rack,shadow}=fallPose(torn,fall);
  leftBerth.rotation.set(0,0,berthRoll*berth);
  leftBerth.position.set(berthHome[0]-.10*berth,floorHeight(berthSupport,berth),berthHome[1]+.07*berth);
  rackFall.rotation.set(0,0,rackRoll*rack);
  rackFall.position.set(TX-.48*rack,floorHeight(rackSupport,rack),TZ+.07*rack);
  fallenShadow.visible=shadow;
  tornSockets.visible=torn&&berth>.84;
 }
 function particleBudget(count){
  const allowed=Math.max(0,Math.min(69,Number.isFinite(count)?Math.floor(count):69));
  if(dustGeo.drawRange.count!==allowed)dustGeo.setDrawRange(0,allowed);
 }
 return {root,practicals:deckLights,tick,rupture,breachSignal,particleBudget,leftBerth,intactReturn,rackFall,dispose(){scene.remove(root);for(const r of resources)r.dispose?.();}};
}
host.EdenWakeArt={build,berths,storage,cladding,telemetry,fallPose};
})(window);
