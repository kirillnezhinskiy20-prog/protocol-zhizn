/* The orbit-to-Earth branch. Art only; the level owns saves, input and collisions. */
(function(host){
'use strict';
const ring=Object.freeze({x:0,z:18.39,lockZ:18.79,limit:17.44,width:.79});
const control=Object.freeze({x:2.17,z:18.61,w:.82,d:.67});
const dais=Object.freeze([
 {near:20.33,far:20.78,half:1.55,h:.07},
 {near:19.79,far:20.33,half:1.42,h:.14},
 {near:17.63,far:19.79,half:1.33,h:.21}
].map(Object.freeze));
function deckHeight(x,z){return dais.find(d=>Math.abs(x)<d.half&&z>=d.near&&z<d.far)?.h??0;}
const earth=Object.freeze({x:0,z:59.78,minZ:52.54,maxZ:61.93,width:5.09});
const beacon=Object.freeze({x:1.75,z:55.43,w:2.10,d:.88});
const serviceLedge=Object.freeze({x:-1.32,z:55.90,w:1.55,d:1.12,h:.54,r:.34});
const landingFixtures=Object.freeze([
 {x:-3.67,z:54.70,w:1.27,d:1.35},{x:4.15,z:59.13,w:1.15,d:1.70},
 {x:-4.49,z:57.95,w:.84,d:2.0},{x:beacon.x,z:beacon.z,w:beacon.w,d:beacon.d}
]);
const clamp=x=>Math.min(1,Math.max(0,x));
const bend=x=>{x=clamp(x);return x*x*(3-2*x);};
function stageOf(state,progress){
 return state===2?3:state!==1?0:progress<.26?1:2;
}
// Share the actual cover-slide and lock timing with the audio to keep it aligned.
const coverSlideStart=.06,lockSlideStart=.84;
const machineBeats=Object.freeze([
 Object.freeze({at:coverSlideStart,id:'transferRail',x:0,y:.24,z:19.255}),
 Object.freeze({at:lockSlideStart+.09,id:'transferLock',x:0,y:1.04,z:ring.z})
]);
function liftCues(state,previous,progress){
 if(state!==1||!Number.isFinite(previous)||!Number.isFinite(progress)||progress<previous)return [];
 return machineBeats.filter(c=>previous<c.at&&progress>=c.at);
}
// Convert a projected portal into a legible iris origin, even at the edge of a narrow screen.
function pullFrame(blend,aspect,projection,calm=false){
 const t=bend(Number.isFinite(blend)?blend:0);
 if(calm)return {x:50,y:50,radius:100,opacity:.91*t,edge:0};
 const fit=clamp((aspect-.45)/1.20),x=projection?.x,y=projection?.y;
 const screen=n=>Math.max(-1,Math.min(1,Number.isFinite(n)?n:0));
 return {x:50+screen(x)*(15+8*fit)*(1-.32*t),y:50-screen(y)*14*(1-.32*t),
  radius:82-53*t,opacity:.92*t,edge:Math.sin(Math.PI*t)*(.44+.24*fit)};
}
const stages=['РЕЗЕРВ','ЗАРЯД КОЛЕЦ','РАСКРЫТИЕ ПОЛЯ','ПРОХОД ОТКРЫТ'];
function build(T,scene,doc,{still=false,registerLight}={}){
 const ship=new T.Group(),ground=new T.Group();ship.name='eden-transfer-lab02';ground.name='earth-arrival-relay';
 ship.visible=ground.visible=false;scene.add(ship,ground);
 const disposables=[],keep=o=>(disposables.push(o),o);
 const cube=keep(new T.BoxGeometry(1,1,1)),pane=keep(new T.PlaneGeometry(1,1)),ringFace=keep(new T.CircleGeometry(1,56));
 const rib=keep(new T.CylinderGeometry(1,1,1,12)),bolt=keep(new T.CylinderGeometry(1,1,1,6));
 const metal=(c,rough=.53,met=.16,light=0)=>keep(new T.MeshStandardMaterial({color:c,roughness:rough,metalness:met,emissive:c,emissiveIntensity:light}));
 const paint=metal(0x364b59,.54,.36,.065),carbon=metal(0x121e26,.80,.21,.057),silver=metal(0x7d9198,.38,.50,.058);
 const brass=metal(0x8c654a,.48,.48,.073),seal=metal(0x22343e,.68,.26,.055),earthSlate=metal(0x35454d,.72,.28,.085),earthTrim=metal(0x5d5f55,.65,.31,.06);
 const amber=metal(0xff9f58,.4,.18,.73), ice=metal(0x70e2dd,.36,.11,.73),white=metal(0xbbd8d1,.39,.2,.77), violet=metal(0x9e81ec,.42,.18,.52);
 const partition=metal(0x526571,.57,.45,.041),partitionInlay=metal(0xa6bac4,.64,.31,.053),actuator=metal(0x45535b,.41,.42,.033);
 const faint=keep(new T.MeshBasicMaterial({color:0x355e6b}));
 const mesh=(g,geo,mat,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0)=>{
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);g.add(o);return o;
 };
 const B=(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>mesh(g,cube,m,x,y,z,w,h,d,rx,ry,rz);
 const batches=new Map(),tmp=new T.Object3D();
 function batch(root,geo,mat,...pose){
  const key=root.id+':'+geo.id+':'+mat.id;if(!batches.has(key))batches.set(key,{root,geo,mat,poses:[]});
  batches.get(key).poses.push(pose);
 }
 const bs=(m,...pose)=>batch(ship,cube,m,...pose),bt=(m,...pose)=>batch(ground,cube,m,...pose);
 function bitmap(w,h){
  const c=doc.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];
 }
 function surface(canvas){const o=keep(new T.CanvasTexture(canvas));o.encoding=T.sRGBEncoding;o.anisotropy=4;return o;}
 const lettering=(g,name,title,sub,accent,x,y,z,w,h)=> {
  const [canvas,c]=bitmap(512,144);
  c.fillStyle='#061820';c.fillRect(0,0,512,144);c.strokeStyle=accent;c.lineWidth=2;c.strokeRect(7,7,498,130);
  c.fillStyle=accent;c.fillRect(18,18,8,105);c.font='700 36px sans-serif';c.fillText(title,43,62,440);
  c.font='19px monospace';c.fillStyle='#c2d6d6';c.fillText(sub,43,109,435);
  const a=mesh(g,pane,keep(new T.MeshBasicMaterial({map:surface(canvas),toneMapped:false})),x,y,z,w,h);
  a.name=name;if(name.endsWith('-screen'))host.EdenScreenMotion?.apply(a.material);return a;
 };
 // An opaque, sealed partition replaces the old view into ship compartment 03.
 const bulk=bs;
 bulk(carbon,0,1.76,17.245,17.58,3.54,.192);
 for(const side of [-1,1]){
  for(let n=0;n<4;n++){
   const x=side*(2.15+n*1.83),width=1.69;
   bulk(partition,x,1.73,17.372,width,3.08,.091);
   bulk(partitionInlay,x,2.38,17.427,width-.18,1.46,.048);
   bulk(seal,x,1.02,17.431,width-.25,.46,.052);
   for(const j of [-1,1]){
    bulk(actuator,x+j*(width*.5-.12),1.87,17.470,.048,2.62,.043);
    for(const y of [.36,2.98])batch(ship,bolt,silver,x+j*(width*.5-.19),y,17.479,.025,.015,.025,Math.PI/2);
   }
   for(let i=0;i<5;i++)bulk(carbon,x,.78+i*.076,17.465,width-.38,.027,.039);
  }
  bulk(carbon,side*2.20,.46,17.54,.60,.112,.12);
  bulk(white,side*2.20,.46,17.598,.485,.027,.014);
  bulk(silver,side*1.74,1.58,17.556,.16,3.17,.085);
  bulk(violet,side*1.65,2.298,17.626,.035,.42,.025);
 }
 bulk(silver,0,3.275,17.465,17.38,.13,.17);
 const transitScan=(kind,sRGB=false)=>{
  const loaded=host.EdenPressureMaterials?.create(T,'hull-'+kind,sRGB);
  if(loaded)return keep(loaded);
  const [canvas,c]=bitmap(4,4);
  c.fillStyle=kind==='normal'?'#8080ff':kind==='rough'?'#a1a1a1':'#9a9da0';c.fillRect(0,0,4,4);
  const t=surface(canvas);if(!sRGB)t.encoding=T.LinearEncoding;return t;
 };
 const bulkAlbedo=transitScan('color',true),bulkRough=transitScan('rough'),bulkNormal=transitScan('normal');
 for(const [surface,tint,microsurface] of [[partition,0xb0bec3,.70],[partitionInlay,0xc2c7c7,.62],[actuator,0xa0abb2,.48]]){
  surface.color.setHex(tint);surface.emissive.setHex(0x70838d);surface.emissiveIntensity=.26;surface.emissiveMap=bulkAlbedo;
  surface.map=bulkAlbedo;surface.roughnessMap=bulkRough;surface.normalMap=bulkNormal;surface.normalScale.set(microsurface,microsurface);
 }
 const silverEdge=metal(0x6a808b,.54,.36,.04),panelTrim=metal(0x344c5a,.64,.34);
 // Two recessed industrial service banks, on the sealed side of the door.
 // They deliberately break the repetition of the old plain bulkhead panels.
 const grille=metal(0x3f4b51,.62,.48,.034),copperTube=metal(0x90684c,.57,.45,.045);
 const serviceLED=metal(0xf4a668,.41,.13,1.31);
 for(const side of [-1,1]){
  const x=side*3.86,y=side<0?2.16:1.55,z=17.493;
  bulk(carbon,x,y,z,1.34,.88,.08);bulk(panelTrim,x,y+.409,z+.049,1.29,.073,.064);
  bulk(panelTrim,x,y-.409,z+.049,1.29,.073,.064);
  for(const a of [-1,1]){
   bulk(silverEdge,x+a*.64,y,z+.05,.052,.78,.062);
   for(const v of [-1,1])batch(ship,bolt,copperTube,x+a*.59,y+v*.345,z+.083,.033,.014,.033,Math.PI/2);
  }
  for(let i=0;i<10;i++)bulk(grille,x,y-.326+i*.071,z+.076,1.15,.027,.059,.19);
  const conduit=keep(new T.TubeGeometry(new T.CatmullRomCurve3([
   [x+side*.61,y-.33,z+.047],[x+side*.88,y-.41,z+.066],
   [x+side*.91,y-.67,z+.068],[x+side*.91,.42,z+.069]
  ].map(v=>new T.Vector3(...v))),16,.029,7,false));
  mesh(ship,conduit,copperTube,0,0,0);
  bulk(serviceLED,x-side*.55,y+.31,z+.082,.017,.081,.013);
 }
 for(const side of [-1,1])for(let n=1;n<4;n++){
  const x=side*(2.15+n*1.83);
  for(const y of [1.681,3.076])bulk(silverEdge,x,y,17.466,1.43,.033,.036);
  bulk(panelTrim,x,1.77,17.463,1.42,.10,.045);
  bulk(white,x-side*.583,2.68,17.478,.028,.474,.018);
  for(let i=0;i<5;i++)bulk(seal,x+side*.44,2.77-i*.064,17.469,.25,.016,.018);
 }

 // The shallow antechamber uses the existing doorway, not new room bounds.
 const platform=new T.Group();platform.name='eden-transfer-walkable-platform';ship.add(platform);
 const pocket={near:19.01,far:19.50,half:.78,rim:.21};
 const covers=new T.Group(),vault=new T.Group();covers.name='eden-transfer-floor-covers';vault.name='eden-transfer-underfloor-vault';platform.add(covers,vault);
 for(const d of dais){
  const slab=(lo,hi,x=0,w=d.half*2)=>B(platform,seal,x,d.h*.5,(lo+hi)/2,w,d.h,hi-lo);
  if(d.h===pocket.rim){
   slab(d.near,pocket.near);slab(pocket.far,d.far);
   const width=d.half-pocket.half;
   for(const side of [-1,1])slab(pocket.near,pocket.far,side*(pocket.half+width*.5),width);
  }else slab(d.near,d.far);

  for(const side of [-1,1]){
   B(platform,paint,side*(d.half-.053),d.h+.003,(d.near+d.far)/2,.070,.009,d.far-d.near);
   B(platform,ice,side*(d.half-.145),d.h+.007,d.far-.054,.041,.009,.092);
  }
  for(const x of [-.67,-.34,0,.34,.67])B(platform,silver,x,d.h+.005,d.far-.029,.195,.008,.021);
 }
 // A real, inset cavity, not a painted hole. Its horizontal metal safety
 // grate remains fitted at the walking height when both flush covers retract.
 const pocketZ=(pocket.near+pocket.far)*.5,pocketDepth=pocket.far-pocket.near;
 B(vault,carbon,0,.026,pocketZ,pocket.half*2,.048,pocketDepth);
 for(const face of [-1,1]){
  B(vault,paint,0,.102,pocketZ+face*(pocketDepth/2-.022),1.56,.16,.046);
  B(vault,actuator,face*(pocket.half-.02),.109,pocketZ,.041,.19,pocketDepth);
  B(vault,brass,0,.207,pocketZ+face*(pocketDepth/2-.026),1.55,.007,.039);
 }
 const grate=new T.Group();grate.name='eden-transfer-walkable-grate';vault.add(grate);
 for(let i=0;i<13;i++)batch(grate,cube,silver,(i-6)*.116,.196,pocketZ,.029,.026,pocketDepth-.08);
 for(const x of [-.47,.47]){
  batch(vault,cube,paint,x,.067,pocketZ,.17,.069,.362);
  batch(vault,cube,ice,x,.106,pocketZ,.050,.013,.26);
 }
 const coversides=[-1,1].map(side=>{
  const g=new T.Group();g.name='eden-transfer-cover-'+side;covers.add(g);
  B(g,paint,0,0,0,.765,.035,pocketDepth-.074);
  B(g,silver,-side*.343,.021,0,.029,.008,pocketDepth-.085);
  B(g,brass,side*.267,.019,.035,.133,.008,.109);
  return {g,side};
 });
 function releaseCover(progress){
  const slide=bend((progress-coverSlideStart)/.32),drop=bend(progress/.15);
  for(const {g,side} of coversides){
   g.position.set(side*(.389+.435*slide),.1925-.085*drop,pocketZ);
   g.visible=slide<.998;
  }
  grate.visible=drop>.24;
  covers.userData.open=slide;
 }
 releaseCover(0);
 for(const side of [-1,1]){
  const railX=side*1.72;
  bulk(brass,railX,.045,20.05,.08,.08,1.31,0,side*.075);
  bulk(carbon,railX,.027,19.01,.22,.051,.83);
  for(const z of [19.54,20.02,20.51])bulk(silver,railX,.097,z,.215,.08,.050);
 }
 lettering(ship,'eden-transfer-approach-marker','АНГАР 03:17','ПЛАТФОРМА  /  ПУСК СПРАВА','#91e6dc',2.52,2.52,17.63,1.70,.47);
 // The header shares its status with the console, not a decorative looping animation.
 const [signCanvas,signCtx]=bitmap(640,128),signMap=surface(signCanvas);
 const head=mesh(ship,pane,keep(new T.MeshBasicMaterial({map:signMap,toneMapped:false})),0,3.126,18.653,2.52,.403);
 head.name='eden-transfer-room-sign';host.EdenScreenMotion?.apply(head.material);
 for(const side of [-1,1]){
  const x=side*1.73;
  bulk(carbon,x,2.08,17.705,.284,1.56,.235);
  bulk(paint,x,2.141,17.836,.239,1.36,.063);
  for(let i=0;i<5;i++)bulk(seal,x,1.52+i*.082,17.879,.158,.036,.034);
  bulk(brass,x,2.559,17.864,.116,.258,.036);
  bulk(silver,side*1.47,2.843,17.756,.51,.092,.13,0,0,-side*.22);
  bulk(carbon,side*1.06,2.959,17.745,.47,.136,.147,0,0,-side*.15);
 }
 // Several individually mounted sectors read as a real machine rather than a flat circle.
 const panelZ=ring.z-.035,center=1.51,fieldScale=[.903,1.160];
 const hoist=new T.Group();hoist.name='eden-transit-rising-ring';hoist.visible=false;ship.add(hoist);
 const section=(m,...pose)=>batch(hoist,cube,m,...pose);
 bulk(carbon,0,.155,18.339,2.43,.30,1.24);
 bulk(paint,0,.304,18.299,2.27,.059,1.177);
 bulk(seal,0,.355,18.111,2.13,.061,.829);
 for(const side of [-1,1]){
  bulk(brass,side*.906,.317,18.58,.089,.030,.574);
  bulk(ice,side*.903,.342,18.56,.030,.014,.457);
  bulk(carbon,side*1.040,.712,18.268,.294,1.21,.584,0,0,-side*.08);
  bulk(paint,side*1.042,.658,18.613,.228,.62,.126,0,0,-side*.12);
  bulk(silver,side*1.142,1.539,18.076,.22,1.74,.277,0,0,side*.10);
 }
 // Exposed linear drives and lock dogs animate with the slab and ring.
 const drive=new T.Group();drive.name='eden-transit-floor-drive';ship.add(drive);
 const linkage=[-1,1].map(side=>{
  const x=side*1.30,z=panelZ-.172;
  B(drive,actuator,x,.46,z,.155,.60,.192);
  B(drive,brass,x,.751,z,.19,.08,.23);
  const rod=B(drive,silver,x,.79,z,.069,1,.075);
  const collar=B(drive,carbon,x,.93,z,.136,.104,.18);
  const latch=B(drive,brass,side*1.39,1.14,z,.20,.146,.26);
  const lockLens=B(drive,ice,side*1.39,1.14,z+.132,.081,.051,.022);
  return {side,rod,collar,latch,lockLens};
 });
 for(let i=0;i<14;i++){
  const a=i/14*Math.PI*2,x=1.100*Math.cos(a),y=center+1.358*Math.sin(a);
  section(carbon,x,y,panelZ-.135,.328,.290,.458,0,0,a);
  section(paint,x,y,panelZ+.041,.251,.279,.174,0,0,a);
  section(silver,x,y,panelZ+.143,.190,.262,.064,0,0,a);
  section(brass,x*1.094,center+(y-center)*1.061,panelZ+.182,.071,.163,.028,0,0,a);
  batch(hoist,bolt,seal,x*1.058,center+(y-center)*1.037,panelZ+.202,.021,.017,.021,Math.PI/2);
 }
 // Recessed paired emitters illuminate in order around the physical ring.
 const lensGeo=keep(new T.BoxGeometry(.115,.031,.034));
 lensGeo.setAttribute('sector',new T.InstancedBufferAttribute(Float32Array.from({length:28},(_,i)=>(i>>1)/14),1));
 const chargeMat=keep(new T.ShaderMaterial({
  uniforms:{amount:{value:0},ready:{value:0},time:{value:0}},
  vertexShader:`attribute float sector;varying float lane;void main(){
   lane=sector;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float lane;uniform float amount,ready,time;
  void main(){
   float live=smoothstep(lane-.05,lane+.045,amount)*smoothstep(0.,.04,amount);
   float trail=1.-smoothstep(.0,.24,abs(lane-amount));
   vec3 tint=mix(vec3(.94,.44,.17),vec3(.31,.96,.85),ready);
   gl_FragColor=vec4(mix(vec3(.11,.12,.13),tint,live*(.66+.23*trail+.06*sin(time*1.5+lane*15.))),1.);
  }`}));
 const charges=keep(new T.InstancedMesh(lensGeo,chargeMat,28));charges.frustumCulled=false;charges.name='eden-transfer-emitter-pairs';hoist.add(charges);
 for(let i=0;i<28;i++){
  const a=(i>>1)/14*Math.PI*2;
  const r=i%2?.978:1.027;
  tmp.position.set(Math.cos(a)*r,center+Math.sin(a)*r*1.245,panelZ+.212);
  tmp.rotation.set(0,0,a+Math.PI*.50);tmp.scale.set(1,1,1);tmp.updateMatrix();charges.setMatrixAt(i,tmp.matrix);
 }
 const guides=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{amount:{value:0},time:{value:0}},
  vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float amount,time;void main(){
   float a=atan(p.y,p.x+.00001),r=length(p);
   float s=sin(a*7.+time*.72);
   float rail=(1.-smoothstep(.0,.018,abs(r-.82-.016*s)))*.41+(1.-smoothstep(.0,.030,abs(r-.90+.011*s)))*.23;
   float gap=smoothstep(.15,.55,cos(a*3.0-time*.69));
   gl_FragColor=vec4(.49,.74,.98,rail*gap*amount);
  }`}));
 const bow=mesh(hoist,pane,guides,0,center,panelZ+.035,2.39,2.72);
 bow.name='eden-transfer-flux-arcs';bow.renderOrder=4;bow.visible=false;
 const sparksGeo=keep(new T.BufferGeometry()),dots=[];
 for(let i=0;i<46;i++){
  const a=i*2.39996323,d=.73+((i*37)%57)*.0057;
  dots.push(Math.cos(a)*d,center+Math.sin(a)*d*1.28,panelZ+.19+(i%7)*.035);
 }
 sparksGeo.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 const sparkMat=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock:{value:0},energy:{value:0}},
 vertexShader:`uniform float clock,energy;varying float v;void main(){float a=sin(position.x*46.+position.y*14.);vec3 p=position;p.x+=.048*sin(clock*.9+a*4.);p.y+=.061*cos(clock*.6+a*8.);v=(.48+.38*sin(a*12.+clock*2.3))*energy;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=3.0;}`,
 fragmentShader:`varying float v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.57,.91,1.,v*(1.-smoothstep(.06,.50,d)));}`}));
 const sparks=new T.Points(sparksGeo,sparkMat);sparks.frustumCulled=false;hoist.add(sparks);
 // The luminous funnel projects in front of the opening; particles occupy world depth,
 // and the paired spiral is legible from a side angle as well as head-on.
 const funnelGeo=keep(new T.BufferGeometry()),funnelAttr=[],count=96;
 for(let i=0;i<count;i++){
  const depth=i/(count-1),angle=depth*4.9*Math.PI+(i%2)*Math.PI;
  funnelAttr.push(angle,depth,(i%7)/6);
 }
 funnelGeo.setAttribute('position',new T.Float32BufferAttribute(funnelAttr,3));
 const funnelMat=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{clock:{value:0},energy:{value:0}},
  vertexShader:`uniform float clock,energy;varying float strength;void main(){
   float d=position.y,a=position.x-clock*.57+position.z*.24;
   float r=(.84-.58*d)*(.82+.18*energy);
   vec3 p=vec3(cos(a)*r,sin(a)*r*1.35,d*.93);
   strength=energy*(1.-d*.65)*(.60+position.z*.27);
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
   gl_PointSize=clamp(7.5/max(1.0,-mv.z),1.5,4.0);
  }`,
  fragmentShader:`varying float strength;void main(){
   float fall=1.-smoothstep(.055,.5,length(gl_PointCoord-.5));
   gl_FragColor=vec4(.48,.82,1.,fall*strength*.70);
  }`}));
 const funnel=new T.Points(funnelGeo,funnelMat);funnel.name='eden-transit-spatial-funnel';
 funnel.position.set(0,center,panelZ+.177);funnel.frustumCulled=false;funnel.renderOrder=6;hoist.add(funnel);
 const gateMat=keep(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{clock:{value:0},aperture:{value:0},hue:{value:0}},
  vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float clock,aperture,hue;
  void main(){
   float rr=length(p),a=atan(p.y,p.x+.00001),t=clock;
   float mx=aperture*(.90+.016*cos(a*7.+t*.73)+.010*sin(a*13.-t*.87));
   if(rr>max(.011,mx+.035))discard;
   float d=rr/max(.08,mx),warp=sin(a*3.+t*.58+d*7.)*.14;
   float spiral=a+t*.35+4.5*(1.-d)+warp;
   float bands=.5+.5*sin(spiral*3.+5.*d);
   float thread=pow(.5+.5*cos(spiral*7.-9.*d+t*.41),7.);
   float fine=pow(.5+.5*sin(spiral*11.+d*23.-t*.67),11.);
   float shell=abs(d-.944-.009*sin(a*9.+t*.87))*21.;
   float corona=exp(-shell*shell);
   float inner=abs(d-.66-.058*cos(a*3.-t*.38))*12.;
   float arc=exp(-inner*inner)*smoothstep(.04,.76,cos(a*3.+t*.62));
   float halo=smoothstep(.11,.76,d)*(1.-smoothstep(.88,1.04,d));
   float moving=sin(d*36.-t*1.25+a*3.+warp*2.);
   float mist=pow(.5+.5*cos(p.x*11.+p.y*21.+t*.48+2.*bands),4.);
   vec3 tint=mix(vec3(.34,.37,.93),vec3(.20,.87,.91),.54+.35*sin(a+d*2.+t*.29+hue));
   vec3 color=vec3(.009,.015,.045)+tint*(halo*(.22*bands+.42*thread+.18*fine+.08*mist)+.47*arc);
   // Logarithmic threads accelerate into the recessed centre of the aperture.
   float vortex=log(max(.052,d))*13.-a*3.+t*2.35;
   float filament=pow(.5+.5*cos(vortex+warp*3.),12.);
   float lens=smoothstep(.04,.31,d)*(1.-smoothstep(.72,.86,d));
   color+=lens*(tint*filament*.32+vec3(.065,.033,.18)*smoothstep(.34,.88,sin(vortex*.666)));
   color+=vec3(.34,.78,1.)*corona*(.54+.33*bands+.09*moving);
   float alpha=smoothstep(.04,.30,aperture)*(.83+.17*smoothstep(.21,.89,d))*(1.-smoothstep(mx+.014,mx+.035,rr));
   gl_FragColor=vec4(color,alpha);
  }`}));
 const field=mesh(hoist,ringFace,gateMat,0,center,panelZ+.154,fieldScale[0],fieldScale[1],1);
 field.name='eden-transit-field';field.renderOrder=5;
 // One parabolic annular shell, separate from the central field and its particles.
 // Its outer seam is fixed to the ring while the center bends away along Z.
 const vertices=[],normal=[],radial=[],indices=[];
 const rings=5,segments=56;
 for(let r=0;r<=rings;r++){
  const t=r/rings,v=.67+.275*t,depth=.194*(1-t)*(1-t);
  for(let i=0;i<=segments;i++){
   const angle=i/segments*Math.PI*2,c=Math.cos(angle),s=Math.sin(angle);
   vertices.push(v*c,v*s,depth);normal.push(.83*(1-t)*c,.83*(1-t)*s,.275);radial.push(t);
   if(r<rings&&i<segments){
    const j=r*(segments+1)+i,k=j+segments+1;indices.push(j,k,j+1,k,k+1,j+1);
   }
  }
 }
 const shellGeometry=keep(new T.BufferGeometry());
 shellGeometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 shellGeometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
 shellGeometry.setAttribute('radial',new T.Float32BufferAttribute(radial,1));shellGeometry.setIndex(indices);
 const shellMat=keep(new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{charge:{value:0}},vertexShader:`
   attribute float radial;varying float r,facing;
   void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    facing=abs(dot(normalize(normalMatrix*normal),normalize(-mv.xyz)));
    r=radial;gl_Position=projectionMatrix*mv;
   }`,fragmentShader:`
   uniform float charge;varying float r,facing;
   void main(){
    float rim=pow(1.-clamp(facing,0.,1.),1.80);
    float contour=smoothstep(.04,.44,r)*(1.-smoothstep(.76,1.,r));
    float opacity=charge*contour*(.055+.42*rim);
    gl_FragColor=vec4(mix(vec3(.48,.26,.88),vec3(.18,.79,1.),r),opacity);
   }`
 }));
 const shell=mesh(hoist,shellGeometry,shellMat,0,center,panelZ+.162,fieldScale[0],fieldScale[1],1);
 shell.name='eden-transit-membrane-depth';shell.renderOrder=5.1;shell.visible=false;

 const washMat=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{charge:{value:0},time:{value:0}},
 vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 p;uniform float charge,time;
 void main(){
  vec2 q=(p-.5)*vec2(4.0,4.7);
  float fall=exp(-dot(q,q))*smoothstep(.0,.13,p.y)*(1.-smoothstep(.88,1.,p.y));
  float wave=.70+.30*cos(p.y*8.-time*.72+q.x*.79);
  float w=.5+.5*sin(q.x*1.80+p.y*5.-time*.42);
  vec3 tint=mix(vec3(.42,.42,.99),vec3(.15,.83,.94),w);
  gl_FragColor=vec4(tint,fall*.32*charge*wave);
 }`}));
 const pool=mesh(ship,pane,washMat,0,.017,19.74,4.0,2.63,1,-Math.PI/2);
 pool.name='eden-transit-floor-light';pool.renderOrder=2;
 const collar=keep(new T.TorusGeometry(1,.018,8,54));
 const rims=[];
 for(const dir of [-1,1]){
  const m=dir<0?violet:ice;
  rims.push(mesh(hoist,collar,m,0,center,panelZ+dir*.110,.970,1.224,1));
 }
 const shutters=[-1,1].map(s=>{
  const g=new T.Group();g.name='eden-transit-shutter';ship.add(g);
  B(g,actuator,0,0,0,.91,1.94,.085);
  B(g,seal,-s*.340,0,.063,.20,1.87,.043);
  for(let i=0;i<7;i++)B(g,carbon,0,-.653+i*.210,.056,.721,.052,.033,0,0,-s*.23);
  B(g,partition,-s*.461,0,.080,.048,1.94,.028);
  return g;
 });
 const setupConsole=new T.Group();setupConsole.name='eden-transfer-console';ship.add(setupConsole);
 setupConsole.userData.tapAnchor=new T.Vector3(0,1.270,.253);
 B(setupConsole,carbon,0,.083,0,.84,.16,.71);B(setupConsole,paint,0,.648,-.059,.44,1.06,.387);
 B(setupConsole,silver,0,1.139,-.016,.86,.297,.580,-.125);
 B(setupConsole,seal,0,1.189,.071,.80,.284,.45,-.125);
 for(const s of [-1,1]){B(setupConsole,brass,s*.40,1.133,.120,.09,.250,.395,-.125);B(setupConsole,amber,s*.215,1.15,.297,.078,.024,.016);}
 const [device,dd]=bitmap(640,286),deviceMap=surface(device);
 const readout=mesh(setupConsole,pane,keep(new T.MeshBasicMaterial({map:deviceMap,toneMapped:false})),0,1.239,.332,.691,.245,1,-.12);
 readout.name='eden-transfer-readout';host.EdenScreenMotion?.apply(readout.material);
 let last=-1,lastHead=-1;
 function drawState(status,progress,phase){
  const percent=status===2?100:Math.min(99,Math.floor(progress*20)*5),key=phase*101+percent;
  if(key===last)return;last=key;
  const color=phase===3?'#9cfbe5':phase===2?'#b8baff':'#f3cc94';
  dd.fillStyle='#06151e';dd.fillRect(0,0,640,286);dd.fillStyle='#204453';dd.fillRect(0,0,640,48);
  dd.fillStyle='#cce8e8';dd.font='700 27px monospace';dd.fillText('ТРАНЗИТ   /   03:17',21,33);
  dd.font='700 51px sans-serif';dd.fillStyle=color;
  dd.fillText(stages[phase],21,121,592);
  dd.fillStyle='#1f4050';dd.fillRect(21,155,598,26);dd.fillStyle=color;dd.fillRect(21,155,Math.round(progress*598),26);
  dd.fillStyle='#bdd7d7';dd.font='22px monospace';dd.fillText(phase===3?'СТАНЦИЯ 07 • ВОЙДИ В ПОЛЕ':phase>0?'ВХОД ЗАБЛОКИРОВАН   •   '+percent+'%':'НАЗЕМНАЯ СТАНЦИЯ 07 • МАЯК ПРИЁМА',21,237,596);deviceMap.needsUpdate=true;
  if(phase===lastHead)return;lastHead=phase;
  signCtx.fillStyle='#081820';signCtx.fillRect(0,0,640,128);signCtx.strokeStyle='#456478';signCtx.lineWidth=2;signCtx.strokeRect(4,4,632,120);
  signCtx.fillStyle=color;signCtx.fillRect(16,18,8,90);signCtx.font='700 33px sans-serif';signCtx.fillText('АНГАР 03:17',42,51,572);
  signCtx.font='700 25px monospace';signCtx.fillText(stages[phase],42,94,550);
  signMap.needsUpdate=true;head.userData.phase=readout.userData.phase=phase;
 }
 // One sealed Earth landing/monitoring room. Its exterior is only scenery.
 const [deckC,deckBrush]=bitmap(128,128);
 deckBrush.fillStyle='#41474c';deckBrush.fillRect(0,0,128,128);
 const brushed=deckBrush.createLinearGradient(0,0,128,128);
 for(const [p,c] of [[0,'#2d363d'],[.15,'#3b464d'],[.56,'#465056'],[.84,'#424e55'],[1,'#2d363d']])brushed.addColorStop(p,c);
 deckBrush.fillStyle=brushed;deckBrush.fillRect(0,0,128,128);
 deckBrush.strokeStyle='#29343c';deckBrush.lineWidth=2;deckBrush.strokeRect(1,1,126,126);
 for(const x of [6,122])for(const y of [6,122]){
  deckBrush.fillStyle='#222a30';deckBrush.beginPath();deckBrush.arc(x,y,1.3,0,Math.PI*2);deckBrush.fill();
 }
 const groundDeck=metal(0x637b8f,.67,.29,.035);groundDeck.map=surface(deckC);
 const roomPanels=metal(0x3a4651,.66,.28,.044);
 const lensWarm=metal(0xffe6c6,.49,.17,.80);
 const windowShell=metal(0x515e58,.57,.34,.058);
 const cladEmber=metal(0x7d6953,.55,.31,.06);
 // The skyline is not stuck to the glass: three fixed distances preserve
 // parallax as the player walks along the inside of the observation window.
 const [pan,px]=bitmap(1024,496);
 const dusk=px.createLinearGradient(0,0,0,496);
 for(const [at,color] of [[0,'#13232d'],[.47,'#314450'],[.71,'#576874'],[.9,'#667579'],[1,'#394950']])dusk.addColorStop(at,color);
 px.fillStyle=dusk;px.fillRect(0,0,1024,496);
 let seed=547;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<38;i++){
  const x=rng()*1024,y=104+rng()*265,w=150+rng()*325,h=8+rng()*24;
  const cloud=px.createRadialGradient(x,y,0,x,y,w*.55);
  cloud.addColorStop(0,i%3?'#1f2c3940':'#b2b4a438');cloud.addColorStop(1,'#54677400');
  px.fillStyle=cloud;px.fillRect(x-w,y-h,w*2,h*2);
 }
 for(let layer=0;layer<3;layer++){
  px.beginPath();px.moveTo(0,496);
  for(let i=0;i<=64;i++)px.lineTo(i*16,290+layer*28+Math.sin(i*.22+layer*1.9)*(13+layer*9)+rng()*8);
  px.lineTo(1024,496);px.closePath();px.fillStyle=['#556875','#3d525d','#2b3f49'][layer];px.fill();
 }
 const skyTex=surface(pan);
 const sky=mesh(ground,pane,keep(new T.MeshBasicMaterial({map:skyTex,toneMapped:false})),0,3.54,39.88,72,17.1);
 sky.name='earth-window-outside';
 const [district,dp]=bitmap(1024,320);
 const streetHaze=dp.createLinearGradient(0,126,0,320);
 streetHaze.addColorStop(0,'#52636d00');streetHaze.addColorStop(.38,'#52636d32');streetHaze.addColorStop(.72,'#3d535a9a');streetHaze.addColorStop(1,'#1c313bef');
 dp.fillStyle=streetHaze;dp.fillRect(0,117,1024,203);
 for(let i=0;i<34;i++){
  const x=i*31+rng()*13,w=12+rng()*29,h=11+rng()*53,y=183-h;
  dp.fillStyle=i%2?'#223b47':'#293e47';dp.fillRect(x,y,w,h+36);
  dp.fillRect(x+w*.30,y-4,w*.49,5);
  if(i%5===0){dp.fillStyle='#748086';dp.fillRect(x+w*.47,y-15,1.3,15);}
  for(let j=0;j<10;j++)if(rng()>.57){
   dp.fillStyle=i%3?'#be9c71':'#6aa8ac';dp.fillRect(x+4+(j%3)*w*.22,y+7+Math.floor(j/3)*8,2.1,1.35);
  }
 }
 dp.fillStyle='#263a42';dp.beginPath();dp.moveTo(0,222);
 for(let i=0;i<=64;i++)dp.lineTo(i*16,221+Math.sin(i*.49)*4+Math.cos(i*.18)*10);
 dp.lineTo(1024,320);dp.lineTo(0,320);dp.closePath();dp.fill();
 const middle=mesh(ground,pane,keep(new T.MeshBasicMaterial({map:surface(district),transparent:true,depthWrite:false,toneMapped:false})),0,1.14,46.84,36,7.36);
 middle.name='earth-window-district';middle.renderOrder=1;
 // Near objects frame the valley behind the glass but add no accessible area.
 const outsideIron=metal(0x26373e,.77,.24,.055),outsideSeal=metal(0x182b34,.78,.28,.09);
 for(const side of [-1,1]){
  const x=side*3.79;
  bt(outsideIron,x,.81,50.43,.17,2.62,.29);
  bt(outsideSeal,x,1.87,50.61,.14,.53,.115);
  bt(outsideIron,x,2.150,50.44,.41,.09,.28);
  bt(side<0?amber:ice,x,2.208,50.52,.083,.045,.080);
  for(const yy of [.22,.74])bt(outsideIron,side*4.38,yy,50.38,1.13,.073,.11);
 }
 bt(outsideIron,0,.49,50.47,11.50,.083,.145);
 for(let x=-5.4;x<5.5;x+=1.2)bt(outsideSeal,x,.22,50.49,.069,.76,.14);
 const exteriorFocus=new T.Group();exteriorFocus.name='earth-window-depth-bounds';ground.add(exteriorFocus);
 exteriorFocus.userData.depth=[50.43,middle.position.z,sky.position.z];
 const rainMat=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{clock:{value:0}},
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float clock;
  float hash(vec2 p){return fract(sin(dot(mod(p,49.),vec2(23.3,17.7)))*4375.32);}
  void main(){vec2 q=vec2(p.x*73.+p.y*3.6,p.y*10.+clock*.42);
   vec2 f=fract(q),i=floor(q);float h=hash(i),dx=abs(f.x-(.18+.65*h));
   float l=(1.-smoothstep(.018,.083,dx))*smoothstep(.12,.22,f.y)*(1.-smoothstep(.49,.91,f.y))*step(.42,h);
   float d=length(vec2((fract(p.x*87.)-.5)*2.65,(fract(p.y*47.)-.5)*1.03));
   float bead=step(.73,hash(floor(p*vec2(87.,47.))))*(1.-smoothstep(.085,.43,d));
   float trim=pow(abs(p.x-.5)*2.,4.)*.52+.48;
   float glare=exp(-abs(p.y-.91-p.x*.069)*43.)*.054;
   gl_FragColor=vec4(.69,.86,.92,(l*.25+bead*.17)*trim+glare);
  }`}));
 const rains=mesh(ground,pane,rainMat,0,2.13,52.188,7.75,2.02);rains.name='earth-window-condensation';rains.renderOrder=2;
 const earthFloorMat=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{amount:{value:.56}},
 vertexShader:'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`varying vec3 p;uniform float amount;
 void main(){
  vec3 v=normalize(cameraPosition-p);
  float ray=3.33/max(.13,v.y);
  vec2 hit=p.xz-vec2(v.x,v.z)*ray;
  float dz=abs((fract((hit.y-53.31)/2.298+.5)-.5)*2.298);
  float dx=abs(abs(hit.x)-2.05);
  vec2 e=max(vec2(dx-.35,dz-.27),0.);
  float blur=.27+min(.42,ray*.034);
  float l=exp(-dot(e,e)/(blur*blur))/(1.+.037*ray*ray);
  vec2 g=fract((p.xz-vec2(-5.20,51.955))/vec2(1.30,1.43));
  float grout=mix(.26,1.,smoothstep(.004,.015,min(min(g.x,1.-g.x),min(g.y,1.-g.y))));
  vec3 c=mix(vec3(.92,.67,.43),vec3(.35,.68,.78),smoothstep(-2.,2.,p.x));
  gl_FragColor=vec4(c*l*grout*smoothstep(.15,.43,v.y)*.46,amount);
 }`}));
 const roomGlint=mesh(ground,pane,earthFloorMat,0,.017,57.22,10.36,9.90,1,-Math.PI/2);
 roomGlint.name='earth-satin-floor-light';roomGlint.renderOrder=1;
 bt(carbon,0,-.09,57.22,10.48,.18,9.96);
 for(let x=0;x<8;x++)for(let z=0;z<7;z++)
  bt(groundDeck,(x-3.5)*1.30,.007,52.67+z*1.43,1.281,.014,1.409);
 const ledge=serviceLedge;
 bt(earthSlate,ledge.x,.245,ledge.z,ledge.w,.49,ledge.d);
 bt(earthTrim,ledge.x,.503,ledge.z,ledge.w,.074,ledge.d);
 for(let i=-2;i<=2;i++)bt(ice,ledge.x+i*.21,.460,ledge.z+ledge.d*.5+.002,.11,.025,.008);
 lettering(ground,'earth-service-ledge','СЕРВИС','ПРЫЖОК','#a2eade',ledge.x,.338,ledge.z+ledge.d*.5+.008,.81,.19);
 bt(carbon,0,3.72,57.23,10.56,.31,9.98);
 bt(windowShell,0,.586,52.28,10.56,1.16,.22);bt(windowShell,0,3.48,52.28,10.56,.643,.22);
 bt(seal,0,1.105,52.43,8.0,.114,.198);bt(silver,0,3.173,52.43,8.0,.092,.183);
 for(const x of [-4.47,4.47]){
  bt(roomPanels,x,2.12,52.29,1.12,2.09,.27);
  bt(seal,x,.911,52.45,.95,.46,.096);
  for(let i=0;i<6;i++)bt(earthTrim,x,.787+i*.046,52.512,.762,.014,.032);
 }
 lettering(ground,'earth-pressure-print','EXT 07','ДАВЛЕНИЕ / НОРМА','#a2d4d7',-4.47,2.31,52.444,.698,.222);
 lettering(ground,'earth-local-print','СИГНАЛ','ОСТАЛАСЬ ТОЛЬКО НЕСУЩАЯ','#d7ad87',4.47,2.31,52.444,.698,.222);

 for(const x of [-3.88,0,3.88]){bt(carbon,x,2.13,52.46,.141,2.105,.223);bt(earthTrim,x,2.13,52.60,.073,1.985,.042);}
 for(const s of [-1,1]){
  bt(carbon,s*5.26,1.76,57.14,.29,3.5,9.99);
  for(let k=0;k<4;k++){
   const z=53.31+k*2.298;
   bt(roomPanels,s*5.070,1.76,z,.15,3.38,2.16);
   bt(earthSlate,s*4.965,2.061,z,.117,1.91,1.85);
   bt(seal,s*4.898,1.488,z,.045,.089,1.79);
   bt(s<0?cladEmber:earthTrim,s*4.853,.963,z+.642,.053,.631,.234);
   bt(s<0?amber:ice,s*4.821,1.036,z+.636,.014,.049,.142);
   for(let j=0;j<4;j++)bt(carbon,s*4.879,2.71+j*.083,z,.032,.021,1.55);
   batch(ground,bolt,silver,s*4.859,2.405,z+.718,.021,.016,.021,0,0,Math.PI/2);
   bt(earthTrim,s*4.96,2.814,z,.085,.607,1.88);
   bt(seal,s*4.9,.357,z,.159,.219,2.12);
   bt(earthTrim,s*4.870,1.64,z-.883,.121,2.71,.067);
   bt(paint,s*2.05,3.478,z,.87,.16,.79);
   bt(carbon,s*2.05,3.380,z,.77,.067,.71);
   for(let j=0;j<3;j++)bt(s<0?lensWarm:white,s*2.05+(j-1)*.211,3.337,z,.148,.025,.61);
   bt(brass,s*3.09,3.527,z,.053,.045,2.28);
   for(const j of [-.54,.56])bt(seal,s*3.09,3.514,z+j,.11,.08,.102);
  }
 }
 for(const z of [53.72,56.59,59.45]){
  bt(earthTrim,0,3.526,z,10.14,.169,.153);
  bt(seal,0,3.399,z,9.92,.069,.118);
 }
 bt(carbon,0,1.73,62.12,10.53,3.50,.32);
 bt(earthTrim,-3.64,1.483,61.911,2.03,2.71,.173);
 bt(seal,-3.64,1.487,61.814,1.71,2.39,.093);
 bt(amber,-4.269,1.19,61.724,.031,.91,.016);
 bt(earthTrim,0,.021,60.09,2.42,.040,2.23);
 bt(carbon,0,.046,60.09,2.10,.014,1.92);
 for(const x of [-.949,.949])bt(ice,x,.055,60.09,.029,.009,1.74);
 bt(seal,0,2.81,61.904,2.81,.238,.348);
 lettering(ground,'earth-receiver-id','ЗЕМЛЯ / ПРИЁМНАЯ 07','НАЗЕМНАЯ СТАНЦИЯ  /  РЕЗЕРВ','#a8e9df',0,2.822,61.705,2.60,.393).rotation.y=Math.PI;
 lettering(ground,'earth-door-mark','КОНТУР ЗАКРЫТ','СВЯЗЬ СЕТИ ПОТЕРЯНА','#eed0a4',-3.64,2.34,61.691,1.06,.185).rotation.y=Math.PI;
 for(const [x,z,width,depth] of [[-3.67,54.70,1.27,1.35],[4.15,59.13,1.15,1.70],[-4.49,57.95,.84,2.0]]){
  bt(carbon,x,.11,z,width,.22,depth);bt(earthSlate,x,.624,z,width,.91,depth);
  bt(earthTrim,x,1.116,z,width+.03,.084,depth);
  for(const s of [-1,1]){bt(paint,x+s*width*.265,.650,z+depth*.51,width*.41,.605,.083);bt(silver,x+s*width*.264,.804,z+depth*.56,width*.213,.044,.035);}
  for(let j=0;j<3;j++)bt(seal,x,.490+j*.073,z+depth*.56,width*.187,.026,.057);
 }
 // The left counter is a small intake station rather than a blank pedestal.
 bt(seal,-3.69,1.188,54.76,1.14,.043,.71);
 bt(roomPanels,-3.97,1.307,54.49,.52,.217,.43);
 bt(earthTrim,-3.97,1.401,54.49,.50,.037,.41);
 bt(amber,-3.96,1.352,54.708,.288,.021,.019);
 for(let i=0;i<4;i++)bt(brass,-4.13+i*.112,1.263,54.714,.054,.03,.021);
 bt(earthTrim,-3.43,1.232,54.86,.34,.046,.33,0,.18);
 bt(white,-3.429,1.261,54.86,.271,.012,.256,0,.18);
 bt(seal,-3.43,1.277,54.747,.077,.022,.042,0,.18);
 bt(seal,0,.691,52.48,7.23,.117,.121);
 for(let i=0;i<18;i++)bt(earthTrim,(i-8.5)*.352,.685,52.551,.261,.030,.049);
 const desk=new T.Group();desk.name='earth-receiver-desk';ground.add(desk);
 desk.userData.tapAnchor=new T.Vector3(0,1.32,.30);
 B(desk,carbon,0,.10,0,2.10,.17,.81);B(desk,earthSlate,0,.59,0,2.01,.92,.79);B(desk,earthTrim,0,1.09,0,2.12,.094,.88);
 B(desk,seal,0,1.245,.085,1.24,.104,.43,-.26);
 B(desk,carbon,0,1.438,-.215,1.72,.66,.145,-.113);
 B(desk,paint,0,1.430,-.132,1.54,.555,.102,-.113);
 lettering(desk,'earth-receiver-screen','ПРИЁМНАЯ СТАНЦИЯ','03:17 / СВЯЗЬ ПРЕРВАЛАСЬ','#a7ecd5',0,1.421,-.073,1.42,.424).rotation.x=-.113;
 for(let j=0;j<9;j++)for(let i=0;i<2;i++)B(desk,i?earthTrim:silver,(j-4)*.091,1.302+.012*i,.17+i*.061,.066,.013,.043,-.19);
 for(const s of [-1,1]){B(desk,seal,s*.898,.531,.414,.126,.759,.093);B(desk,amber,s*.874,.662,.472,.067,.018,.016);}
 for(const {root,geo,mat,poses} of batches.values()){
  const m=keep(new T.InstancedMesh(geo,mat,poses.length));m.frustumCulled=false;root.add(m);
  poses.forEach(([x,y,z,w,h,d,rx=0,ry=0,rz=0],i)=>{tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);});
 }
 registerLight?.(0,2.96,54.42,0xacc5e2,1.30,8.1);
 registerLight?.(-3.37,2.64,56.24,0xffc485,1.13,7.2);
 registerLight?.(3.63,2.77,59.26,0x84e8d8,.95,7.5);
 let visual={state:0,progress:0,phase:0};
 function visibility(legacy,onEarth,z=24){
  ship.visible=!legacy&&!onEarth&&z>17.15&&z<36.18;
  ground.visible=!legacy&&onEarth;
 }
 function tick(time,q,camera,state,progress,legacy,onEarth,{mobile=false,calm=false}={}){
  visibility(legacy,onEarth,camera?.position.z);
  if(ground.visible){rains.visible=true;rainMat.uniforms.clock.value=still?0:time/1000;earthFloorMat.uniforms.amount.value=q==='low'?.36:.57;return;}
  if(!ship.visible)return;
  const phase=stageOf(state,progress),steady=still||calm,clock=steady?0:time/1000;
  visual={state,progress,phase};
  releaseCover(state?progress:0);
  const open=bend((progress-.22)/.65);
  // All moving layers use one transform, so the aperture stays seated in its ring.
  const raised=bend(progress/.89);
  hoist.visible=state>0&&raised>.035;
  hoist.scale.y=.035+.965*raised;
  hoist.position.y=.36*(1-raised);
  const lock=bend((progress-lockSlideStart)/.16);
  for(const {side,rod,collar,latch,lockLens} of linkage){
   const stroke=.095+raised*.64;
   rod.scale.y=stroke;rod.position.y=.73+stroke*.5;
   collar.position.y=.76+stroke;
   latch.position.x=lockLens.position.x=side*(1.46-.23*lock);
   lockLens.visible=phase===3;
  }
  drive.userData.lock=lock;drive.userData.lift=raised;
  chargeMat.uniforms.amount.value=bend(progress/.54);
  chargeMat.uniforms.ready.value=phase===3?1:0;chargeMat.uniforms.time.value=clock;
  bow.visible=phase>=2;
  guides.uniforms.amount.value=bend((progress-.25)/.43)*(phase===3?.67:1);
  guides.uniforms.time.value=clock;
  const radius=bend((progress-.22)/.78);
  shell.visible=radius>.08;shell.scale.set(fieldScale[0]*radius,fieldScale[1]*radius,Math.max(.05,radius));
  shellMat.uniforms.charge.value=radius*(q==='low'?.73:1);
  field.visible=progress>.23;pool.visible=progress>.22;washMat.uniforms.charge.value=radius;washMat.uniforms.time.value=clock;
  gateMat.uniforms.clock.value=clock;gateMat.uniforms.aperture.value=radius;gateMat.uniforms.hue.value=progress;
  sparks.visible=!steady&&!mobile&&q!=='low'&&progress>.35;sparkMat.uniforms.clock.value=clock;sparkMat.uniforms.energy.value=radius;
  funnel.visible=progress>.38;funnelGeo.setDrawRange(0,steady||q==='low'?24:mobile||q==='medium'?48:count);
  funnelMat.uniforms.clock.value=clock;funnelMat.uniforms.energy.value=radius*(steady?.54:.83);
  shutters.forEach((g,i)=>{const s=i?1:-1;g.position.set(s*(.446+.841*open),center,panelZ+.25);g.rotation.y=s*.15*open;});
  rims[1].visible=state>0;
  drawState(state,progress,phase);
 }
 drawState(0,0,0);
 return {ship,ground,setupConsole,desk,tick,visibility,get visual(){return visual;},dispose(){scene.remove(ship,ground);for(const d of disposables)d.dispose?.();}};
}
host.EdenTransit={build,ring,control,deckHeight,earth,beacon,serviceLedge,stageOf,liftCues,pullFrame,footprints:landingFixtures};
})(window);
