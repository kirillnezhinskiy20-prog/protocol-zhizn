/* EDEN 190. A service bench viewed from the operator's side. One WebGL context
   and one rig, shared by the three optional exercises and their inspection routes. */
(function(host){
 'use strict';
 const clamp=t=>Math.max(0,Math.min(1,t));
 const ramp=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
 const presets={
  water:{mode:'bio',water:20,level:60,growth:1},
  dose:{mode:'mix',total:50,ml:20},
  gas:{mode:'gas',pressure:108.21,oxygen:21,kelvin:313.15}
 };
 function build(T,doc){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.045,8);
  const all=new Set(),keep=x=>(all.add(x),x),group=(p,x=0,y=0,z=0)=>{
   const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;
  };
  const deck=group(scene),base=group(deck);
  const steel=(hex,metal=.49,rough=.43)=>{
   const c=new T.Color(hex).convertSRGBToLinear();
   return keep(new T.MeshStandardMaterial({color:c,metalness:metal,roughness:rough,emissive:c,emissiveIntensity:.064}));
  };
  const glow=(hex,alpha=1)=>keep(new T.MeshBasicMaterial({color:new T.Color(hex).convertSRGBToLinear(),toneMapped:false,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}));
  const graphite=steel(0x344858),inlay=steel(0x13202b,.14,.62),alloy=steel(0x97adbb,.52,.27);
  const enamel=steel(0xccd9dc,.19,.36),copper=steel(0xb17a46,.48,.38),seal=steel(0x081219,.04,.85);
  const brushed=host.EdenMachining?.panel(T,keep,2),plate=host.EdenMachining?.panel(T,keep,0);
  if(brushed)for(const mat of [graphite,alloy,copper,enamel]){
   Object.assign(mat,brushed);
   mat.normalScale.set(.56,.56);
  }
  const hull=steel(0x415464,.46,.37);
  if(plate)Object.assign(hull,plate);
  const ice=glow(0xaff6ff),iceDim=glow(0x518eab),signal=glow(0x61edcc);
  const glass=keep(new T.MeshPhysicalMaterial({color:0xa4d4ee,roughness:.09,metalness:.025,clearcoat:.9,transparent:true,opacity:.106,depthWrite:false}));
  const glint=glow(0xc8f3ff,.38),waterMat=steel(0x4997af,.04,.19);
  Object.assign(waterMat,{transparent:true,opacity:.66,depthWrite:false});
  const cube=keep(new T.BoxGeometry(1,1,1)),shaft=keep(new T.CylinderGeometry(1,1,1,32)),bolt=keep(new T.CylinderGeometry(1,1,1,6)),globe=keep(new T.SphereGeometry(1,16,10));
  const thin=keep(new T.TorusGeometry(1,.022,6,40)),fat=keep(new T.TorusGeometry(1,.088,8,40));
  function mesh(p,geo,m,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
   const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);
   if(m.transparent)o.renderOrder=m===waterMat?1:m===glass?2:3;
   p.add(o);return o;
  }
  const block=(p,m,x,y,z,w,h,d,a=0)=>mesh(p,cube,m,x,y,z,w,h,d,a);
  const drum=(p,m,x,y,z,r,h,ax=0,az=0)=>mesh(p,shaft,m,x,y,z,r,h,r,ax,0,az);
  const ring=(p,m,x,y,z,r,heavy=false)=>mesh(p,heavy?fat:thin,m,x,y,z,r,r,r,Math.PI/2);
  const line=(p,m,points,r)=>mesh(p,keep(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),20,r,7,false)),m,0,0,0);
  const round=host.EdenShipFinish?.beveledBox;
  const panel=(p,m,x,y,z,w,h,d,r=.007)=>round?mesh(p,keep(round(T,w,h,d,r)),m,x,y,z):block(p,m,x,y,z,w,h,d);
  const frontBolt=(p,x,y,z)=>mesh(p,bolt,alloy,x,y,z,.007,.005,.007,Math.PI/2);
  // Join identical stationary components before uploading. Motion is always local to a carriage.
  function batch(p){
   const bins=new Map();
   for(const a of p.children){
    if(!a.isMesh||a.material.transparent||a.isInstancedMesh)continue;
    const key=a.geometry.id+'-'+a.material.id;
    if(!bins.has(key))bins.set(key,[]);bins.get(key).push(a);
   }
   for(const list of bins.values())if(list.length>1){
    const o=keep(new T.InstancedMesh(list[0].geometry,list[0].material,list.length));
    list.forEach((a,i)=>{a.updateMatrix();o.setMatrixAt(i,a.matrix);p.remove(a)});
    o.frustumCulled=false;p.add(o);
   }
  }
  scene.add(new T.HemisphereLight(0xcde5fa,0x3f506d,.49));
  const key=new T.DirectionalLight(0xeffcff,1.72);key.position.set(-.46,1,.74);scene.add(key);
  const back=new T.DirectionalLight(0x82cbff,1.89);back.position.set(.85,.84,-1);scene.add(back);
  const spill=new T.PointLight(0x9cdffd,.48,.95,2);spill.position.set(0,.66,.09);scene.add(spill);
  // Bed, shock absorbers, spill tray and console spine.
  // A continuous plinth and soft occlusion tie the apparatus to the front of the bench.
  panel(base,inlay,0,-.25,-.004,1.43,.274,.698,.025);
  panel(base,hull,0,-.087,0,1.49,.061,.726,.013);
  for(const s of [-1,1]){
   block(base,seal,s*.493,-.09,.364,.404,.053,.012);
   block(base,iceDim,s*.493,-.084,.372,.359,.006,.009);
   for(let i=0;i<4;i++)block(base,graphite,s*(.34+i*.018),-.086,.376,.006,.027,.008);
  }
  const shadowData=new Uint8Array(64*64*4);
  for(let x=0;x<64;x++)for(let y=0;y<64;y++){
   const r=Math.hypot(x-31.5,y-31.5)/32;
   shadowData[(x+y*64)*4+3]=Math.round(212*(1-ramp(.58,1,r)));
  }
  const shadowMap=keep(new T.DataTexture(shadowData,64,64,T.RGBAFormat));
  shadowMap.magFilter=T.LinearFilter;shadowMap.minFilter=T.LinearFilter;shadowMap.needsUpdate=true;
  const contact=keep(new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}));
  const plane=keep(new T.PlaneGeometry(1,1));
  for(const [x,r] of [[-.065,.57],[-.392,.292],[.327,.33]]){
   mesh(base,plane,contact,x,.0915,.047,r,r*.827,1,-Math.PI/2).renderOrder=0;
   mesh(base,plane,contact,x,.313,-.215,r*.88,.397,1).renderOrder=0;
  }
  for(const s of [-1,1])mesh(base,plane,contact,s*.55,-.0559,.195,.214,.151,1,-Math.PI/2).renderOrder=0;
  panel(base,graphite,0,.017,0,1.22,.089,.522,.018);
  panel(base,alloy,0,.065,0,1.182,.018,.51,.006);
  block(base,seal,0,.078,0,1.092,.012,.452);
  for(let i=0;i<32;i++)block(base,graphite,(i-15.5)*.033,.087,0,.023,.008,.434);
  for(const s of [-1,1]){
   panel(base,inlay,s*.57,.034,0,.077,.124,.564);
   for(const z of [-.201,.20]){
    drum(base,seal,s*.55,-.034,z,.049,.044);
    drum(base,alloy,s*.55,-.019,z,.047,.018);
   }
   for(let n=0;n<7;n++)block(base,n%3?seal:iceDim,s*(.294+.034*n),.018,.264,.018,.03,.009);
   for(const q of [-1,1])frontBolt(base,s*.572,.02+q*.031,.284);
   panel(base,graphite,s*.53,.383,-.198,.086,.601,.102);
   block(base,seal,s*.528,.393,-.141,.063,.478,.016);
   block(base,ice,s*.528,.416,-.13,.012,.407,.005);
   for(let n=0;n<5;n++)block(base,alloy,s*.528,.175+n*.094,-.12,.053,.007,.012);
  }
  panel(base,inlay,0,.408,-.244,1.026,.58,.034);
  for(let i=0;i<33;i++)block(base,graphite,(i-16)*.03,.397,-.221,.004,.515,.008);
  panel(base,hull,0,.712,-.112,1.179,.071,.307,.015);
  for(const s of [-1,1]){
   frontBolt(base,s*.563,.713,.043);frontBolt(base,s*.534,.713,.043);
   for(let n=0;n<9;n++)block(base,seal,s*(.25+n*.028),.713,.043,.016,.033,.005);
  }
  panel(base,seal,0,.713,.046,.377,.046,.007);
  for(let n=0;n<4;n++)block(base,n===0?signal:iceDim,-.156+n*.016,.713,.051,.008,.02,.004);
  for(let j=0;j<2;j++)block(base,graphite,.044,.706+.013*j,.051,.231-j*.054,.006,.004);
  block(base,ice,0,.673,-.058,.943,.013,.13);
  for(let i=0;i<17;i++)block(base,seal,(i-8)*.054,.665,-.058,.005,.012,.158);
  // Readout and needle share the simulated sample values. No scene pixels are uploaded.
  const screen=doc.createElement('canvas');screen.width=512;screen.height=288;
  const ctx=screen.getContext('2d'),map=keep(new T.CanvasTexture(screen));map.encoding=T.sRGBEncoding;map.anisotropy=4;
  const readout=keep(new T.MeshBasicMaterial({map,toneMapped:false}));
  const bezel=group(base,.327,.442,-.077);bezel.rotation.y=-.19;
  panel(bezel,graphite,0,0,0,.331,.214,.087,.013);
  block(bezel,seal,0,0,.046,.306,.185,.018);
  mesh(bezel,keep(new T.PlaneGeometry(.287,.161)),readout,0,0,.057);
  for(const s of [-1,1])for(const e of [-1,1])frontBolt(bezel,s*.149,e*.093,.05);
  for(let i=0;i<6;i++)block(bezel,i===0?signal:alloy,(i-2.5)*.042,-.121,.007,.028,.015,.029);
  line(base,seal,[[.367,.384,-.083],[.411,.223,-.071],[.311,.158,-.157],[.381,.094,-.101]],.014);
  line(base,copper,[[.293,.384,-.091],[.212,.298,-.118],[.262,.192,-.089],[.247,.094,-.152]],.006);
  // Pressure cartridge on the left, open receiver in the middle.
  const vessel=-.065;
  for(const [x,r] of [[vessel,.207],[-.392,.092],[.327,.111]]){
   drum(base,seal,x,.103,.048,r,.026);drum(base,alloy,x,.12,.048,r*.921,.013);
   drum(base,inlay,x,.133,.048,r*.876,.019);ring(base,iceDim,x,.142,.048,r*.793);
  }
  const bottle=group(base,-.392,.142,.048);
  drum(bottle,graphite,0,.156,0,.084,.295);
  for(let j=0;j<5;j++)drum(bottle,j===2?copper:alloy,0,.032+j*.055,0,.087,.009);
  drum(bottle,alloy,0,.310,0,.068,.036);
  drum(bottle,seal,0,.344,0,.042,.053);
  drum(bottle,alloy,0,.382,0,.051,.029);
  block(bottle,ice,0,.148,.084,.012,.114,.006);
  line(base,alloy,[[-.392,.54,.049],[-.392,.6,.04],[-.324,.618,-.056],[-.276,.65,-.189]],.011);
  for(let i=0;i<18;i++){
   const a=i*Math.PI/9;
   block(bottle,inlay,.044*Math.sin(a),.346,.044*Math.cos(a),.006,.042,.006);
  }
  const tank=group(base,vessel,.142,.048);
  drum(tank,glass,0,.117,0,.143,.232);
  for(const y of [.008,.229])ring(tank,glint,0,y,0,.143);
  for(let j=0;j<10;j++)block(tank,j%2?iceDim:ice,-.039,.03+j*.019,.139,j%2?.015:.029,.0018,.003);
  for(const t of [.78,1.09,2.38])block(tank,glint,.143*Math.cos(t),.122,.143*Math.sin(t),.0036,.19,.002);
  const filling=group(deck,vessel,.15,.048);
  drum(filling,waterMat,0,.5,0,.138,1);ring(filling,glint,0,1,0,.137);
  drum(base,alloy,.328,.151,.048,.065,.019);
  for(const s of [-1,1])block(base,graphite,.329+s*.071,.183,.049,.015,.081,.044);
  batch(tank);batch(bottle);batch(bezel);batch(base);

  // Physical dial. It stays in sight even when the corresponding HUD scrolls.
  const dial=group(deck,.329,.226,.057);dial.rotation.x=-.24;dial.rotation.y=-.09;
  drum(dial,alloy,0,0,0,.087,.078,Math.PI/2);
  drum(dial,seal,0,0,.041,.078,.009,Math.PI/2);
  for(let j=0;j<25;j++){
   const a=2.5*(j/24-.5);
   mesh(dial,cube,j%4?iceDim:ice,.057*Math.sin(a),.057*Math.cos(a),.048,.002,j%4?.008:.016,.003,0,0,-a);
  }
  drum(dial,copper,0,0,.055,.012,.016,Math.PI/2);
  const needle=group(dial,0,0,.052);needle.name='sample-needle';
  block(needle,signal,0,.023,0,.004,.065,.004);
  for(let n=0;n<4;n++)block(dial,n===0?ice:graphite,(n-1.5)*.014,-.042,.049,.01,.008,.003);
  batch(dial);
  // Servo rail, plunger and detachable pressure head.
  const rail=group(deck,0,.615,.043),slide=group(rail);
  slide.name='sample-carriage';
  for(const y of [-.02,.015]){
   drum(rail,alloy,-.075,y,-.054,.008,.634,0,Math.PI/2);
   for(const x of [-.37,.205])block(rail,inlay,x,y,-.029,.034,.038,.093);
  }
  for(let i=0;i<43;i++)block(rail,i%5?graphite:alloy,-.33+i*.012,.002,-.042,.006,.016,.012);
  panel(slide,graphite,0,0,-.006,.091,.063,.105);
  frontBolt(slide,-.029,0,.048);frontBolt(slide,.029,0,.048);
  block(slide,ice,0,.01,.049,.026,.006,.004);
  const lift=group(slide,0,0,.024),pipette=group(lift),sensor=group(lift);
  drum(lift,alloy,0,-.021,0,.014,.161);
  drum(lift,inlay,0,-.087,0,.029,.045);
  drum(lift,copper,0,-.104,0,.032,.009);
  drum(pipette,glass,0,-.143,0,.022,.07);
  const dose=group(pipette,0,-.178,0);
  drum(dose,waterMat,0,.5,0,.018,1);
  drum(dose,enamel,0,1,0,.021,.078);
  for(let i=0;i<5;i++)block(pipette,iceDim,.012,-.121-i*.011,.016,.011,.002,.005);
  drum(pipette,alloy,0,-.183,0,.022,.014);
  mesh(pipette,keep(new T.CylinderGeometry(.018,.006,.026,20)),graphite,0,-.201,0);
  drum(pipette,alloy,0,-.22,0,.0045,.016);
  drum(sensor,alloy,0,-.137,0,.016,.083);
  drum(sensor,inlay,0,-.16,0,.041,.042);
  drum(sensor,signal,0,-.167,0,.042,.006);
  drum(sensor,copper,0,-.186,0,.026,.017);
  const cap=group(deck,vessel,.375,.048);
  drum(cap,graphite,0,0,0,.15,.022);
  ring(cap,alloy,0,.011,0,.134);
  drum(cap,alloy,0,.021,.019,.053,.026);
  drum(cap,seal,0,.034,.019,.042,.004);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   mesh(cap,bolt,alloy,.115*Math.sin(a),.012,.115*Math.cos(a),.006,.008,.006);
  }
  drum(cap,alloy,0,-.082,.019,.012,.15);
  for(const p of [rail,slide,pipette,cap])batch(p);
  // A suspended growth cup with visible roots and a perforated clay bed.
  const planter=group(deck,vessel,.297,.048),shoot=group(planter,.012,.015,-.003);
  const soil=steel(0x503b2e,.015,.95),vein=steel(0x95be67,.015,.64),root=steel(0xccbb94,.01,.75);
  drum(planter,inlay,0,-.018,0,.129,.025);
  ring(planter,alloy,0,-.004,0,.129);
  drum(planter,soil,0,0,0,.118,.011);
  for(let j=0;j<104;j++){
   const a=2.39996*j,d=Math.sqrt(j/104)*.109;
   mesh(planter,globe,j%4?soil:copper,Math.cos(a)*d,.006,Math.sin(a)*d,.008,.004+(j%5)*.001,.008);
  }
  for(let j=0;j<10;j++){
   const x=.09*Math.sin(j*2.4),z=.09*Math.cos(j*2.4);
   line(planter,root,[[x,-.025,z],[x+.01,-.056,z-.01],[x-.008,-.083,z+.014],[x+.011,-.113-j*.002,z-.009]],.0018);
  }
  line(shoot,vein,[[0,-.009,0],[.014,.05,0],[.004,.126,0],[.017,.201,.001]],.005);
  const leafColors=[0x458c47,0x7eb34d,0x609644].map(v=>{const m=steel(v,.015,.59);m.side=T.DoubleSide;return m});
  const fronds=[];
  const surface=host.EdenCasting?.venation(T,keep);
  if(surface)for(const [i,m] of leafColors.entries()){
   Object.assign(m,surface,{bumpScale:.001,metalness:.015,roughness:.65});
   m.color.setHex([0x92be86,0xc1db89,0xaec573][i]);m.emissive.copy(m.color);
  }
  // Fold lamina along the midrib. Twist and a scalloped edge are shared by all veins.
  const coords=(t,s)=>{
   const w=Math.sin(Math.PI*t),lobe=1+.046*Math.sin(56*t+s*1.72)*Math.abs(s)**3;
   return [t,.41*Math.sin(2.91*t)-.16*t+.092*s*s*w+.044*s*Math.sin(6.7*t)+.014*Math.cos(t*42)*s*s*w,s*.311*lobe*Math.pow(w,.82)];
  };
  const pos=[],tri=[],uv=[];
  for(let j=0;j<=32;j++)for(let k=0;k<=8;k++){
   pos.push(...coords(j/32,(k-4)/4));uv.push(k/8,j/32);const i=j*9+k;
   if(j&&k)tri.push(i-10,i-9,i-1,i-9,i,i-1);
  }
  const blade=keep(new T.BufferGeometry());
  blade.setAttribute('position',new T.Float32BufferAttribute(pos,3));blade.setAttribute('uv',new T.Float32BufferAttribute(uv,2));blade.setIndex(tri);blade.computeVertexNormals();
  const veinPaths=[];
  for(let j=0;j<5;j++)for(const s of [-1,1]){
   const pts=[0,.3,.65,.93].map(u=>coords(.12+j*.128+.156*u,s*u));
   for(let k=0;k<3;k++)for(const pt of pts.slice(k,k+2))veinPaths.push(pt[0],pt[1]+.006,pt[2]);
  }
  const veinGeo=keep(new T.BufferGeometry()),ink=keep(new T.LineBasicMaterial({color:new T.Color(.22,.42,.075)}));
  veinGeo.setAttribute('position',new T.Float32BufferAttribute(veinPaths,3));
  const stemGeo=keep(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:12},(_,i)=>new T.Vector3(...coords(i/12,0)))),14,.009,5,false));
  for(let j=0;j<9;j++){
   const g=group(shoot,.011,.042+j*.018,0);g.rotation.order='YXZ';g.rotation.y=2.4*j+.38;
   g.scale.setScalar(.142-.0094*j);mesh(g,blade,leafColors[j%3],0,0,0);
   mesh(g,stemGeo,vein,0,0,0);g.add(new T.LineSegments(veinGeo,ink));fronds.push(g);
  }
  // Transparent beads sit in leaf coordinates, so their highlights move with the canopy.
  const bead=keep(new T.MeshPhysicalMaterial({color:0xb1ebe5,transparent:true,opacity:.43,roughness:.067,clearcoat:1,depthWrite:false}));
  for(const [j,g] of fronds.entries()){
   if(j%2)continue;
   const [x,y,z]=coords(.39+.047*j,j%4?-.31:.39);
   mesh(g,globe,bead,x,y+.012,z,.035,.02,.025);
  }
  const granule=keep(new T.IcosahedronGeometry(1,0)),humus=steel(0x30271c,.02,.92);
  for(let i=0;i<78;i++){
   const a=i*2.39996323,r=.107*Math.sqrt(i/78),d=.003+.005*(.5+.5*Math.sin(i*42.31));
   mesh(planter,granule,i%3?humus:soil,Math.cos(a)*r,.008,Math.sin(a)*r,d,.59*d,.83*d,a,a*.7,0);
  }
  const wetSoil=keep(new T.MeshStandardMaterial({color:0x130e09,roughness:.33,transparent:true,opacity:.68,depthWrite:false}));
  const wetSpot=mesh(planter,globe,wetSoil,-.082,.011,.019,.01,.003,.01);
  const runners=keep(new T.TubeGeometry(new T.CatmullRomCurve3([[0,0,0],[.012,-.007,.003],[.017,-.015,.009],[.024,-.026,.007]].map(pt=>new T.Vector3(...pt))),7,.00072,5));
  for(let j=0;j<7;j++){
   const x=(j-3)*.022,z=.047+.01*Math.sin(j*2.1);
   line(planter,root,[[x,-.029,z],[x+.01,-.05,z],[x,-.071,z+.01],[x-.01,-.107,z+.014]],.0014);
   for(let v=0;v<3;v++)mesh(planter,runners,root,x+.01*(1-v),-.05-v*.021,z+v*.006,1,.76,1,0,v%2?2.9:.2);
  }
  batch(planter);
  const droplet=glow(0xb0efff,.85);
  const drops=Array.from({length:6},()=>mesh(deck,globe,droplet,0,0,0,.006,.013,.006));
  const ripples=[ring(deck,glint,0,0,0,.056),ring(deck,glint,0,0,0,.032)];
  // Matte glass highlights use projected arcs instead of an opaque white top.
  for(let j=0;j<3;j++){
   const arc=keep(new T.TorusGeometry(.142,.0014,5,14,.59));
   mesh(tank,arc,glint,0,.228,0,1,1,1,Math.PI/2,0,j*2.095);
  }
  const vp=new T.Vector4();
  let mode='',values={},enter=0,start=-Infinity,from=0,to=0,lastFace='',running=false,dead=false;
  function face(value,unit,extra,ratio){
   const txt=value+unit,stamp=mode+txt+extra;
   if(lastFace===stamp)return;
   lastFace=stamp;
   ctx.fillStyle='#06161f';ctx.fillRect(0,0,512,288);
   ctx.fillStyle='#15303a';for(let i=0;i<8;i++)ctx.fillRect(0,72+26*i,512,1);
   ctx.fillStyle='#9dc7cf';ctx.font='bold 28px sans-serif';
   ctx.fillText(mode==='gas'?'03    ГАЗОВАЯ ПРОБА':mode==='bio'?'01    ГИДРОПОНИКА':'02    ДОЗИРОВАНИЕ',24,43);
   ctx.fillStyle='#e1fcff';ctx.font='bold 78px sans-serif';ctx.fillText(txt,20,143,474);
   for(let i=0;i<38;i++){ctx.fillStyle=i<Math.round(38*ratio)?'#6af2d0':'#244250';ctx.fillRect(26+12.2*i,170,9,23)}
   ctx.fillStyle='#a1cde0';ctx.font='30px sans-serif';ctx.fillText(extra,24,249,464);
   map.needsUpdate=true;
  }
  function set(kind,read,act=false,now=performance.now()){
   if(dead||!['mix','gas','bio'].includes(kind))return;
   const changed=mode!==kind,gas=kind==='gas',bio=kind==='bio';
   if(changed)enter=now;
   const target=gas?read.pressure:bio?(read.water||0):(read.total||0);
   if(changed||act||target!==to||gas&&values.oxygen!==read.oxygen){
    const run=gas||act&&target>0;
    start=run?now:-Infinity;
    from=run?(gas?(changed?60:to):bio?0:Math.max(0,target-read.ml)):target;
    to=target;running=run;
   }
   mode=kind;values={...read};
   planter.visible=bio;filling.visible=!gas;cap.visible=sensor.visible=gas;pipette.visible=!gas;
   spill.intensity=bio?.04+.26*clamp(read.level/100):.36;
  }
  function update(now,still,demo){
   const elapsed=now-start,bio=mode==='bio',gas=mode==='gas';
   const u=still||!Number.isFinite(elapsed)?1:clamp((demo?elapsed%3500:elapsed)/2440);
   const seat=still?1:ramp(0,460,now-enter);
   deck.position.y=-.205*(1-seat);deck.position.z=-.336*(1-seat);deck.rotation.x=.038*(1-seat);
   cap.position.y=.375+.105*(1-seat);
   running=u<1||seat<1;
   const move=ramp(.02,.225,u)-(gas?0:ramp(.814,1,u));
   const reach=ramp(.22,.362,u)-(gas?0:ramp(.726,.81,u));
   slide.position.x=-.227+(vessel-(bio?.091:0)+.227)*move;
   lift.position.y=.047-reach*(gas?.057:bio?.065:.092);
   const progress=ramp(.404,.702,u),amount=from+progress*(to-from);
   dose.scale.y=.004+.059*(1-ramp(.368,.651,u)+ramp(.867,1,u));
   const ratio=clamp(gas?(amount-60)/90:amount/(bio?40:100));
   filling.scale.y=.001+ratio*(bio?.105:.207);filling.visible=!gas&&amount>0;
   needle.rotation.z=1.25-2.5*ratio;
   const growth=values.growth??.7;
   const state=.58+(growth-.58)*ramp(.42,.96,u);
   shoot.scale.setScalar(.68+.32*state);
   if(bio){
    const wet=to>0?ramp(.427,.89,u):0;
    wetSpot.visible=wet>.001;wetSpot.scale.set(.051*wet,.003,.039*wet);
    shoot.rotation.z=still?0:.012*Math.sin(3.1*now*.001)+.036*Math.sin((u-.45)*45)*ramp(.42,.49,u)*(1-ramp(.5,.85,u));
   }
   fronds.forEach((g,j)=>{
    const lag=still?state:.58+(growth-.58)*ramp(.42+j*.014,.87+j*.014,u);
    g.rotation.z=-.76+.74*lag+.092*j+(still?0:.026*Math.sin(now*.002+j));
   });
   const surface=bio?.31:.15+filling.scale.y, tip=.615+lift.position.y-.228;
   drops.forEach((d,i)=>{
    const t=(u-.369-i*.048)/.080;
    d.visible=!gas&&to>from&&t>=0&&t<=1;
    if(d.visible)d.position.set(slide.position.x,tip-(tip-surface)*t*t,.067);
   });
   ripples.forEach((r,j)=>{
    const t=(u-.442-.063*j)/.149;
    r.visible=!gas&&!bio&&to>from&&t>0&&t<2;
    if(r.visible){r.scale.setScalar(.008+.101*(t%1));r.position.set(vessel,surface+.002,.067)}
   });
   if(gas)face(u<.36?'—':amount.toFixed(1).replace('.',','),' кПа','O₂  '+values.oxygen+' %   /   '+values.kelvin+' K',ratio);
   else face(Math.round(amount),' мл',bio?'СВЕТ   '+values.level+' %':'ПОРЦИЯ   '+values.ml+' мл',ratio);
  }
  function draw(renderer,now,still,demo=false,reviewView=null){
   if(!mode||dead)return;
   update(now,still,demo);
   renderer.getViewport(vp);
   const clear=renderer.autoClear,portrait=vp.z/vp.w<=1.1;
   const w=demo||portrait?vp.z:Math.round(.57*vp.z),h=demo||!portrait?vp.w:Math.round(.44*vp.w);
   if(!w||!h)return;
   cam.aspect=w/h;
   const k=Math.max(1,1.47/cam.aspect);
   cam.position.set(.235+(demo&&!still?.1*Math.sin((now-3500)*.0012):0),.359+.329*k,1.706*k);
   cam.lookAt(0,.349,0);if(demo)reviewView?.apply(cam);cam.updateProjectionMatrix();
   try{
    renderer.autoClear=false;
    renderer.setViewport(vp.x,vp.y+vp.w-h,w,h);
    renderer.clearDepth();renderer.render(scene,cam);
   }finally{renderer.setViewport(vp.x,vp.y,vp.z,vp.w);renderer.autoClear=clear}
  }
  function hide(){mode='';running=false;start=-Infinity}
  return {set,draw,hide,get active(){return !!mode},get running(){return running},
   dispose(){hide();dead=true;for(const entry of all)entry.dispose?.();all.clear()}};
 }
 host.EdenInstrument3D={build,presets};
})(window);
