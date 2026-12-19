/* EDEN, room 02: hydroponics and mixture stations. In-world readings follow the experiments; interaction anchors are unchanged. */
(function(host){
'use strict';
const labPalette=Object.freeze({
 structuralIce:0xa2d7ff,darkChannelReady:0x344c64,darkChannelMeasure:0x95bffd,darkChannelDone:0xc2dcff,
 secondaryText:'#c7dcff',chemistryStatus:0x93dfee,chemistryIdle:0x8dbce3,
 referenceSand:0xc49359,referenceSuspension:0x926939
});

const biologyActions=Object.freeze({light:'ЗАМЕР · СВЕТ',dark:'ЗАМЕР · ТЕМНОТА',lightOn:'ВКЛЮЧЕНИЕ СВЕТА',darkOff:'ОТКЛЮЧЕНИЕ СВЕТА',writeBio:'ЗАПИСЬ · O₂'});
const chemistryActions=Object.freeze({add:'ПЕРЕЛИВ',filter:'ФИЛЬТРАЦИЯ',writeChem:'ЗАПИСЬ · СМЕСЬ'});
// Explicitly virtual, symmetrically controlled experiment: both chambers use
// equal time and equal water, so light remains the variable being compared.
function plantConditions(value={}){
 const minutes=[5,10,15].includes(value?.minutes)?value.minutes:10;
 const water=value?.water==='low'?'low':'normal';
 const time=minutes/10;
 const rounded=n=>Math.round(n*10)/10;
 return {minutes,water,baseline:8,light:rounded(8+(.9-(water==='low'?.28:0))*time),dark:rounded(8-.2*time)};
}
const formatOxygen=n=>Number.isFinite(n)?n.toFixed(1).replace('.',','):'—';
function instrumentReadout(lit,dark,water,filtered,wake,work={}){
 const kind=work.kind||'';
 const bio=Object.hasOwn(biologyActions,kind)?biologyActions[kind]:'';
 const chem=Object.hasOwn(chemistryActions,kind)?chemistryActions[kind]:'';
 const p=Number.isFinite(work.phase)?Math.min(1,Math.max(0,work.phase)):0;
 const step=bio||chem?Math.floor(p*8):null,conditions=plantConditions(work.plant);
 return {
  oxygen:{light:lit?conditions.light:null,dark:dark?conditions.dark:null,conditions,action:bio,step:bio?step:null,lamp:!!(work.lit??lit),cover:!!(work.darkOff??dark),recorded:wake>=2},
  mixture:{action:chem,step:chem?step:null,state:chem|| (wake>=3?'В ЖУРНАЛЕ':filtered?'ФИЛЬТР ПРОЙДЕН':water?'РАЗБАВЛЕНО':'ПОДГОТОВКА'),sample:filtered?'ПЕСОК НА ФИЛЬТРЕ • СОЛЬ В РАСТВОРЕ':water?'ВСЕ КОМПОНЕНТЫ В СМЕСИ':'ГРУБЫЕ ЧАСТИЦЫ ВО ВЗВЕСИ'}
 };
}

// Sequence a physical neck grasp, vertical clearance of the bench lip,
 // then lateral carry. The reverse trajectory ends on the same recess.
function flaskPickupPose(progress,tilt=0){
 const u=Math.max(0,Math.min(1,Number(progress)||0));
 const e=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 const clear=e((u-.25)/.29),carry=e((u-.51)/.49);
 return {x:.24-.57*carry,y:1.084+.182*clear+.257*carry,z:.237-.237*carry,
  angle:Math.max(0,Math.min(.46,Number(tilt)||0))*e((u-.57)/.43),grasp:e(u/.25)};
}
// Interactive alternate to the one-click story pour. Only the volume
 // already transferred can remain after the vessel is straightened.
function manualTransfer(state,running,dt){
 const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
 const step=Math.max(0,Math.min(.2,Number(dt)||0));
 let progress=clamp(state?.progress),pose=clamp(state?.pose);
 const drive=!!running&&progress<1;
 pose=clamp(pose+(drive?2.6:-3.8)*step);
 const stream=drive?clamp((pose-.67)/.33):0;
 progress=clamp(progress+stream*step*.59);
 return {progress,pose,stream:progress===1?0:stream};
}
function chemistryIndicatorStates(water,filtered,kind,addProgress=0,filterProgress=0){
 if(filtered)return ['done','done','done'];
 return [
  water?'done':kind==='add'&&addProgress>.04?'active':'idle',
  kind==='filter'?'active':'idle',
  kind==='filter'&&filterProgress>.08?'active':'idle'
 ];
}
const pipProfiles=Object.freeze({
 low:Object.freeze({idle:[0x3e5869,.56],active:[0x94cfff,1],done:[0xc0ebe5,.82]}),
 balanced:Object.freeze({idle:[0x304656,.51],active:[0x9edbff,1],done:[0xa0e6d7,.78]}),
 high:Object.freeze({idle:[0x293d4d,.49],active:[0xc1ebff,1],done:[0xa4e3d8,.75]})
});
function indicatorProfile(quality,state){
 const family=quality==='low'?pipProfiles.low:['high','ultra','cinema'].includes(quality)?pipProfiles.high:pipProfiles.balanced;
 return family[state]||family.idle;
}

// Cross-sectional geometry, not an arbitrary interpolated donor height.
const donorProfile=[[.096,.026],[.099,.054],[.086,.092],[.035,.242],[.028,.273],[.028,.320]];
function fluidVolume(height,profile=donorProfile){
 let total=0;
 for(let i=1;i<profile.length;i++){
  const [r0,y0]=profile[i-1],[r1,y1]=profile[i];
  const depth=Math.max(0,Math.min(y1-y0,height-y0)),r=r0+(r1-r0)*depth/(y1-y0);
  total+=depth*Math.PI*(r0*r0+r0*r+r*r)/3;
 }
 return total;
}
const donorFill=.162, donorCapacity=fluidVolume(donorFill), baseMixture=.176, receiverArea=Math.PI*.141**2;
function transferState(amount){
 const p=Number.isFinite(amount)?Math.min(1,Math.max(0,amount)):0;
 const sent=donorCapacity*p,remaining=donorCapacity-sent;
 if(p===0||p===1)return {remaining,sent,donorHeight:p===1?0:donorFill,mixture:baseMixture+sent/receiverArea};
 let lo=donorProfile[0][1],hi=donorFill;
 for(let i=0;i<16;i++){const m=(lo+hi)*.5;if(fluidVolume(m)<remaining)lo=m;else hi=m;}
 return {remaining,sent,donorHeight:(lo+hi)*.5,mixture:baseMixture+sent/receiverArea};
}
const fullMixture=transferState(1).mixture;
function build(T,scene,doc,{still=false,compact=false}={}){
 const root=new T.Group();root.name='eden-room02-lab';scene.add(root);
 const trash=[],keep=o=>(trash.push(o),o),boxGeo=keep(new T.BoxGeometry(1,1,1)),paneGeo=keep(new T.PlaneGeometry(1,1));
 const stock=keep(new T.CylinderGeometry(1,1,1,18)),glassGeo=keep(new T.CylinderGeometry(1,1,1,22,1,true));
 function mat(color,roughness=.66,metalness=.1,emissiveIntensity=0){
  return keep(new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity}));
 }
 function texture(canvas,gamma=true){
  const t=keep(new T.CanvasTexture(canvas));if(gamma)t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;
 }
 const cv=(w,h)=>{const a=doc.createElement('canvas');a.width=w;a.height=h;return a;};
 const random=(s)=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296),rng=random(8049);
 const enamel=host.ProtocolArt?.maps(T,keep,false,compact?128:256);
 const frame=mat(0x788b91,.37,.53),shell=mat(0x91a7af,.53,.27),rubber=mat(0x172b32,.89),porcelain=mat(0xd1dde0,.44,.08);
 const rail=mat(0x233d44,.52,.33),copper=mat(0xb66a38,.49,.69),green=mat(0x6bbd92,.50,.1,.76),warm=mat(0x87c9f5,.45,.16,.73);
 enamel?.apply(copper,.42);enamel?.apply(rail,.23);
 const microFinish=host.Lumen?.surface(T,'alloy');
 for(const m of [rail,copper])microFinish?.apply(m,.005);
 const glass=mat(0x91cfcb,.24,.14);glass.transparent=true;glass.opacity=.16;glass.depthWrite=false;glass.side=T.DoubleSide;
 const batches=new Map(),tmp=new T.Object3D();
 const batch=(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
  const key=g.id+':'+m.id;
  if(!batches.has(key))batches.set(key,{g,m,pos:[]});
  batches.get(key).pos.push([x,y,z,w,h,d,rx,ry,rz]);
 };
 const box=(m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>batch(boxGeo,m,x,y,z,w,h,d,rx,ry,rz);
 function plane(name,m,x,y,z,w,h,rx=0,ry=0){
  const o=new T.Mesh(paneGeo,m);o.name=name;if(name.endsWith('-screen'))host.EdenScreenMotion?.apply(m);o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.set(rx,ry,0);root.add(o);return o;
 }
 const supplyRuns=new Map();
 function railCurve(points,r,m,joined=false){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const geo=new T.TubeGeometry(curve,24,r,8,false);
  if(!joined){root.add(new T.Mesh(keep(geo),m));return;}
  if(!supplyRuns.has(m))supplyRuns.set(m,[]);
  supplyRuns.get(m).push(geo);
 }
 function joinSupplyRuns(){
  for(const [m,parts] of supplyRuns){
   const out=keep(new T.BufferGeometry()),count=parts.reduce((sum,g)=>sum+g.attributes.position.count,0);
   for(const [key,n] of [['position',3],['normal',3],['uv',2]]){
    const data=new Float32Array(count*n);let off=0;
    for(const g of parts){const buf=g.attributes[key].array;data.set(buf,off);off+=buf.length;}
    out.setAttribute(key,new T.BufferAttribute(data,n));
   }
   const index=[];let offset=0;
   for(const g of parts){for(const i of g.index.array)index.push(i+offset);offset+=g.attributes.position.count;g.dispose();}
   out.setIndex(index);out.computeBoundingSphere();
   const mesh=new T.Mesh(out,m);mesh.name='lab02-joined-supply-rails';root.add(mesh);
  }
  supplyRuns.clear();
 }
 // Layered pressure hull and inset lamp banks follow the medbay's construction:
 // dark panels, narrow seams, recessed rows of six lenses, and copper services.
 const soffit=mat(0x1d282f,.69,.30,.055),rib=mat(0x465961,.46,.48,.045);
 const lensCanvas=cv(256,128),lc=lensCanvas.getContext('2d');
 const gradient=lc.createLinearGradient(0,0,256,0);
 for(const [at,color] of [[0,'#343c42'],[.065,'#8e9ba1'],[.19,'#e3eaeb'],[.49,'#fffdfa'],[.80,'#ebeeee'],[.935,'#9b9e9c'],[1,'#41474c']])gradient.addColorStop(at,color);
 lc.fillStyle=gradient;lc.fillRect(0,0,256,128);
 for(let y=2;y<128;y+=4){lc.fillStyle=y%8===2?'rgba(75,97,102,.14)':'rgba(107,117,127,.05)';lc.fillRect(0,y,256,1);}
 const lenses=keep(new T.MeshBasicMaterial({map:texture(lensCanvas),toneMapped:false}));
 // Keep practical sources bright against the dark pressure shell.
 const hullMap=cv(256,128),hc=hullMap.getContext('2d');
 hc.fillStyle='#2e3b45';hc.fillRect(0,0,256,128);
 const hullWash=hc.createRadialGradient(114,72,8,114,72,122);
 hullWash.addColorStop(0,'#596873');hullWash.addColorStop(.58,'#3b4e5e');hullWash.addColorStop(1,'#1c2834');
 hc.fillStyle=hullWash;hc.fillRect(0,0,256,128);
 hc.strokeStyle='#1a262d';hc.lineWidth=3;hc.strokeRect(4,4,248,120);
 const slab=mat(0x526576,.67,.40,.16);slab.map=texture(hullMap);slab.emissiveMap=slab.map;slab.emissiveIntensity=.08;
 const endBays=[18.70,21.55,24.40], lampSpacing=.318,lampWidth=.216,lampDepth=.46,lampY=3.182;
 const spineY=3.350,spineStep=.192,spineWidth=.70,spineDepth=.080;
 for(const z of endBays){
  box(soffit,0,3.636,z,17.42,.156,2.77);
  box(rail,0,3.512,z,1.42,.127,2.56);
  box(rubber,0,3.435,z,1.20,.06,2.28);
  for(const s of [-1,1]){
   box(rib,s*.649,3.417,z,.112,.069,2.43);
   box(frame,s*.587,3.387,z,.029,.028,2.12);
  }
  for(let n=0;n<19;n++){
   const rz=z+(n-9)*.112;
   box(rib,0,3.385,rz,1.11,.029,.052,.17);
   box(rubber,0,3.414,rz-.037,.99,.028,.027);
  }
  // White strips inside the central ladder, visible through the rib shadows.
  // Keep the new sources in the same material batch as the older ceiling lenses.
  for(let n=0;n<11;n++){
   const rz=z+(n-5)*spineStep;
   box(rubber,0,spineY+.025,rz,.820,.041,.134);
   batch(paneGeo,lenses,0,spineY,rz,spineWidth,spineDepth,1,Math.PI/2);
  }
  for(const a of [-1,1]){
   box(rail,0,3.403,z+a*1.127,1.23,.077,.102);
   for(const a2 of [-1,1])batch(stock,frame,a2*.478,3.359,z+a*1.126,.024,.021,.024);
  }
  for(const s of [-1,1]){
   const x=s*3.13;
   box(slab,s*4.74,3.523,z,8.06,.105,2.72);
   box(rail,s*4.74,3.437,z-1.339,8.02,.1,.111);
   box(rib,s*4.74,3.372,z-1.339,8.00,.035,.086);
   box(rubber,x,3.396,z,2.36,.213,.97);
   box(rib,x,3.259,z,2.31,.080,.828);
   box(rubber,x,3.207,z,2.080,.039,.614);
   for(let j=0;j<6;j++){
    const lx=x+(j-2.5)*lampSpacing;
    box(frame,lx,3.197,z,.266,.033,.526,0,0,-.045);
    batch(paneGeo,lenses,lx,lampY,z,lampWidth,lampDepth,1,Math.PI/2,0,-.045);
   }
   for(const e of [-1,1]){
    box(frame,x+e*1.092,3.202,z,.112,.057,.665,0,0,-e*.16);
    box(frame,x,3.203,z+e*.338,2.21,.059,.067,e*.122);
    box(rib,x+e*1.144,3.255,z,.169,.108,.781,0,0,-e*.16);
    for(const a of [-1,1])batch(stock,frame,x+e*1.020,3.174,z+a*.269,.023,.017,.023);
    for(let i=0;i<5;i++)box(rail,x+e*(.787+i*.066),3.309,z+e*.440,.022,.037,.028,0,0,.17);
   }
   box(s<0?green:warm,x+s*1.014,3.162,z+.213,.042,.016,.045);
   for(const k of [.0,.22]){
    batch(stock,k?copper:frame,s*(5.32+k),3.369,z,.049,2.784,.049,Math.PI/2);
    batch(stock,rubber,s*(5.32+k),3.369,z-.96,.073,.105,.073,Math.PI/2);
   }
   for(const q of [-1,1])box(rib,s*1.13+q*.087,3.437,z,.050,.104,2.64);
  }
 }
 box(rib,0,3.54,25.79,17.31,.135,.075);
 // Ceiling service lanes sit outside the six existing optical banks.
 // Wires terminate at a junction cover, not in the visible open aisle.
 const upperDuct=mat(0x667f91,.48,.40,.026),hatchSeal=mat(0x1d3039,.83,.03);
 const serviceKey=new T.Shape();
 serviceKey.moveTo(-.405,-.245);serviceKey.lineTo(.405,-.245);serviceKey.lineTo(.405,.245);serviceKey.lineTo(-.405,.245);serviceKey.closePath();
 const hatchGeo=keep(new T.ExtrudeGeometry(serviceKey,{depth:.052,bevelEnabled:true,bevelThickness:.012,bevelSize:.014,bevelSegments:1,steps:1}).translate(0,0,-.026));
 host.EdenShipFinish?.panelUV(hatchGeo,.810,.49,.076);
 for(const side of [-1,1]){
  const cx=side*6.66;
  for(const z of endBays){
   box(hatchSeal,cx,3.475,z,1.10,.081,2.48);
   box(upperDuct,cx,3.418,z,1.04,.082,2.39);
   box(rail,cx+side*.519,3.359,z,.056,.031,2.33);
   box(rail,cx-side*.519,3.359,z,.056,.031,2.33);
   batch(hatchGeo,upperDuct,cx,3.335,z-.57,1,1,1,Math.PI/2);
   for(const dx of [-.31,.31])for(const dz of [-.19,.19])batch(stock,frame,cx+dx,3.306,z-.57+dz,.023,.014,.023);
   for(const lane of [-1,1]){
    const x=cx+lane*.175;
    batch(stock,lane===1?frame:copper,x,3.347,z+.43,.036,1.292,.036,Math.PI/2);
    for(const zc of [-.16,.41,1.01])box(rubber,x,3.357,z+zc,.119,.047,.048);
   }
   box(rib,cx,3.331,z+1.128,.78,.076,.124);
  }
 }

 // Coordinate the satin steel panels with the actual ceiling banks installed above.
 const floorZ0=17.19,floorZ1=25.80,tileX=1.752,tileZ=(floorZ1-floorZ0)/6,floorMid=(floorZ1+floorZ0)*.5;
 // Finishes from CC0 scanned steel; see art/eden-r2/SOURCES.txt.
 const surfaceScan=(id,repeatX=1,repeatY=1)=>Object.fromEntries(['color','normal','rough'].map(kind=>{
  let t=host.EdenPressureMaterials?.create(T,id+'-'+kind,kind==='color');
  if(t){keep(t);}
  else{
   const image=cv(4,4),g=image.getContext('2d');
   g.fillStyle=kind==='normal'?'#8080ff':kind==='rough'?'#a1a1a1':'#9a9da0';g.fillRect(0,0,4,4);
   t=texture(image,kind==='color');
  }
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeatX,repeatY);return [kind,t];
 }));
 const hullPhoto=surfaceScan('hull'),treadPhoto=surfaceScan('tread');
 const physical=(scan,color,roughness=.65,metalness=.15,strength=.65)=>keep(new T.MeshStandardMaterial({
  map:scan.color,color,roughness,metalness,roughnessMap:scan.rough,normalMap:scan.normal,
  emissive:0x5c6e7c,emissiveIntensity:.31,emissiveMap:scan.color,
  normalScale:new T.Vector2(strength,strength)
 }));
 const deck=physical(hullPhoto,0x8298a7,.61,.27,.39),newAisle=physical(hullPhoto,0x7d8c93,.28,.48,.21);
 host.EdenMachining?.finish(T,keep,newAisle,1);
 newAisle.emissiveIntensity=.115;
 // Match the exact deck texture set already used in the medbay on the walkable aisle.
 host.EdenCasting?.finishes(T,keep,'deck',[[newAisle,.53]]);
 const deepHull=physical(hullPhoto,0x9cadb7,.69,.29,.80),edgeSteel=physical(hullPhoto,0xc0d2d7,.55,.31,.55);
 const deckGrate=physical(treadPhoto,0xa7aeb1,.74,.34,.82);
 const darkSeam=mat(0x101419,.90,.04),darkRough=mat(0x182732,.65,.32,.006);
 const amberLens=mat(0xa6cde8,.37,.10,.95),coolLens=mat(0x97e2f5,.36,.06,1.18),warmGuard=mat(0x825c40,.66,.23,.033);
 plane('lab02-deck-gaskets',mat(0x091016,.84,.12,.006),0,.003,floorMid,17.52,floorZ1-floorZ0, -Math.PI/2);
 for(let i=0;i<10;i++)for(let j=0;j<6;j++)
  batch(paneGeo,i===4||i===5?newAisle:deck,(i-4.5)*tileX,.007,floorZ0+(j+.5)*tileZ,tileX-.018,tileZ-.016,1,-Math.PI/2);

 // Recessed paired drains and anchor shoes follow the actual deck spacing.
 for(const s of [-1,1]){
  const X=s*2.19;
  box(darkSeam,X,.012,21.5,.409,.008,8.48);
  for(const a of [-1,1])box(frame,X+a*.193,.017,21.5,.019,.019,8.48);
  for(let n=0;n<94;n++){
   const Z=17.321+n*.09;
   box(n%3?deckGrate:frame,X,.029,Z,.362,.019,.035);
   if(n%8===0)box(coolLens,X-s*.244,.014,Z,.034,.008,.148);
  }
  for(let j=0;j<6;j++)for(const a of [-1,1]){
   const Z=floorZ0+(j+.5+a*.412)*tileZ;
   for(const t of [.098,1.638,2.77]){
    box(rubber,s*t,.012,Z,.092,.008,.098);
    batch(stock,edgeSteel,s*t,.019,Z,.033,.011,.033);
    box(rail,s*t,.024,Z,.036,.004,.008,0,-.55,0);
   }
  }
  for(let i=0;i<3;i++){
   const X=s*(2.71+i*.144),r=.053-i*.009;
   batch(stock,i===1?rail:frame,X,2.63-i*.055,21.5,r,8.42,r,Math.PI/2);
   for(const Z of [17.36,18.64,20.78,23.05,25.39,25.68]){
    batch(stock,rubber,X,2.63-i*.055,Z,r+.017,.119,r+.017,Math.PI/2);
    batch(stock,frame,X,2.63-i*.055,Z,r+.021,.055,r+.021,Math.PI/2);
    if(i===1)box(rail,X,2.752,Z,.52,.368,.065);
   }
  }
  // Service panels with a vent channel, backing seals and working clearance in front of the wall.
  for(const Z of [18.38,20.41,22.69,24.87]){
   const X=s*7.92;
   box(rubber,X,2.41,Z,.152,.525,1.906);
   box(edgeSteel,X-s*.091,2.411,Z,.073,.464,1.812);
   box(rail,X-s*.137,2.421,Z,.063,.323,1.382);
   for(let j=-3;j<=3;j++)box(frame,X-s*.181,2.422+j*.04,Z,.057,.015,1.29,0,0,s*.31);
   for(const t of [-1,1]){
    box(darkSeam,X-s*.129,2.431,Z+t*.803,.044,.398,.097);
    box(t===1?coolLens:frame,X-s*.164,2.489,Z+t*.804,.023,.163,.028);
   }
  }
  // Suspended task lights, shielded so the middle aisle stays in shadow.
  for(const Z of [18.79,21.25,23.71]){
   const X=s*1.04;
   box(rail,X,2.954,Z,.425,.076,1.27);
   box(coolLens,X,2.913,Z,.337,.016,1.147);
   for(const a of [-1,1])box(rubber,X+a*.197,2.921,Z,.051,.056,1.231);
   for(let j=-4;j<=4;j++)box(frame,X,2.895,Z+j*.128,.348,.022,.015);
  }
 }
 // The old straight shapes are replaced with a deep, chamfered pressure shell.
 // Everything overhead stays above the player; trim never masquerades as a wall.
 const roofProfile=[[-4.55,3.54],[-4.55,2.52],[-3.63,2.52],[-2.28,3.04],[2.30,3.04],
  [3.65,2.52],[4.55,2.52],[4.55,3.54]];
 function pressureProfile(points,depth,bevel){
  const ring=new T.Shape();
  points.forEach(([x,y],i)=>i?ring.lineTo(x,y):ring.moveTo(x,y));ring.closePath();
  const g=keep(new T.ExtrudeGeometry(ring,{depth,steps:1,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:2}));
  const pos=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)*.27+pos.getZ(i)*.5,pos.getY(i)*.60+pos.getZ(i)*.31);
  return g;
 }
 const deepRing=pressureProfile(roofProfile,.32,.028);
 const frontRing=pressureProfile([[-4.44,2.61],[-3.66,2.61],[-2.29,3.13],[2.29,3.13],[3.67,2.61],[4.44,2.61],
  [4.44,2.75],[3.68,2.75],[2.35,3.29],[-2.35,3.29],[-3.69,2.75],[-4.44,2.75]],.047,.015);
 for(const [bay,z] of [18.64,20.78,23.05,25.39].entries()){
  batch(deepRing,deepHull,0,0,z,1,1,1);
  batch(frontRing,edgeSteel,0,0,z+.31,1,1,1);
  box(darkSeam,0,3.135,z+.378,4.0,.028,.019);
  // Removable ventilation cartridges and service clips.
  for(const side of [-1,1]){
   const x=side*1.63;
   box(rubber,x,2.978,z+.148,.647,.113,.382);
   for(let j=0;j<9;j++)box(frame,x+(j-4)*.066,2.910,z+.148,.033,.052,.304,0,.0,.27);
   for(const sign of [-1,1]){
    box(rail,x,2.932,z+.148+sign*.183,.67,.092,.032);
    batch(stock,edgeSteel,x+sign*.298,2.882,z+.331,.015,.013,.015);
   }
   box(bay===2?green:coolLens,x,2.930,z+.351,.153,.015,.012);
  }
  for(const sgn of [-1,1]){
   const x=sgn*(.92+(bay%2)*.24);
   box(darkSeam,x,3.023,z+.145,.91,.068,.23);
   box(coolLens,x,2.995,z+.152,.74,.027,.09);
   box(edgeSteel,sgn*3.86,2.534,z+.18,.36,.08,.23);
   box(amberLens,sgn*3.69,2.488,z+.15,.18,.025,.115);
   for(const dx of [-.24,.24])box(warmGuard,sgn*3.68+dx,2.557,z+.31,.039,.037,.029);
  }
  for(const sgn of [-1,1]){
   const x=sgn*2.19;
   box(edgeSteel,x,.031,z-.23,.40,.016,.089);
   for(const dx of [-.16,.16])batch(stock,frame,x+dx,.04,z-.23,.021,.012,.021);
   box(coolLens,x+sgn*.235,.032,z-.23,.033,.010,.204);
  }
 }
 for(const sgn of [-1,1]){
  for(const [x,y,r] of [[2.66,3.302,.078],[2.94,3.238,.057],[3.13,3.19,.049]]){
   const pipe=keep(new T.CylinderGeometry(r,r,7.36,12,1,false));
   batch(pipe,edgeSteel,sgn*x,y,21.64,1,1,1,Math.PI/2);
  }
 }
 // Use the actual six broad fixtures for glass and satin highlights.
 const deckLights=endBays.flatMap(z=>[-1,1].map(side=>new T.Vector3(side*3.13,lampY,z)));
 const finish=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{guides:{value:[-2.20,2.20].map(x=>new T.Vector3(x,.46,17.598))},sources:{value:deckLights},spine:{value:endBays.map(z=>new T.Vector3(0,spineY,z))},captured:{value:new T.Matrix4()},reflectedFixtures:{value:null},reflectionOn:{value:0},reflectionStep:{value:new T.Vector2(1/320,1/180)},strength:{value:.65},guideOn:{value:0},cold:{value:new T.Color(0xc1f3eb)},warm:{value:new T.Color(0xff9440)},low:{value:0}},
  vertexShader:'uniform mat4 captured;varying vec3 p;varying vec4 projected;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;projected=captured*w;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec3 p;varying vec4 projected;uniform sampler2D reflectedFixtures;uniform vec2 reflectionStep;uniform vec3 sources[6],spine[3],guides[2],cold,warm;uniform float strength,low,guideOn,reflectionOn;
  void main(){
   vec3 eye=normalize(cameraPosition-p);
   vec3 reflected=vec3(-eye.x,eye.y,-eye.z);
   float travel=${(lampY-.009).toFixed(3)}/max(.11,reflected.y);
   vec2 hit=p.xz+reflected.xz*travel;
   float polish=${host.EdenShipFinish?.polishedLaneShader('lab','p')||'0.'}*(1.-low*.32);
   float fresnel=.58+.42*pow(1.-eye.y,2.);
   float blur=(.24+min(.47,travel*.048)+low*.13)*mix(1.13,.63,polish);
   vec3 color=vec3(0.);
   for(int i=0;i<6;i++){
    vec2 delta=hit-sources[i].xz;
    vec2 outside=max(abs(delta)-vec2(${(2.5*lampSpacing+.5*lampWidth).toFixed(3)},${(lampDepth*.5).toFixed(3)}),0.);
    vec2 satin=outside*vec2(1.13,.77);
    float shape=exp(-dot(satin,satin)/(blur*blur));
    float slot=abs((fract(delta.x/${lampSpacing})-.5)*${lampSpacing});
    float lenses=1.-smoothstep(.07,.159,slot);
    float grill=mix(1.,.90+.10*lenses,1.-low);
    vec2 pool=(p.xz-sources[i].xz)*vec2(.48,.62);
    float wash=exp(-dot(pool,pool))*.175;
    float sheen=shape*grill*mix(.79,1.34,polish)/(1.+travel*travel*.035)*smoothstep(.045,.20,eye.y);
    color+=mix(cold,warm,step(0.,sources[i].x))*(wash+sheen);
   }
   float taskTravel=2.904/max(.11,reflected.y);
   vec2 taskHit=p.xz+reflected.xz*taskTravel;
   // The shielded thermal line runs parallel to the cold ceiling strips.
   vec2 duct=p.xz+reflected.xz*(2.62/max(.11,reflected.y));
   float ends=smoothstep(17.60,18.05,duct.y)*(1.-smoothstep(25.15,25.55,duct.y));
   float along=abs(duct.x-2.84+.018*sin(p.z*92.));
   color+=vec3(1.,.345,.077)*ends*exp(-along*(3.7+polish*2.7))*fresnel*.87;
   vec2 taskDelta=vec2(abs(taskHit.x)-1.04,clamp(floor((taskHit.y-18.79)/2.46+.5),0.,2.)*2.46+18.79-taskHit.y);
   vec2 taskRim=max(abs(taskDelta)-vec2(.17,.57),0.);
   float taskGlint=exp(-dot(taskRim,taskRim)/(.035+.005*taskTravel));
   float grille=.68+.32*smoothstep(.09,.26,abs(fract(taskDelta.y/.128+.5)-.5));
   color+=vec3(.68,.88,1.)*grille*taskGlint*fresnel*.86/(1.+.035*taskTravel*taskTravel);
   float coreTravel=${(spineY-.009).toFixed(3)}/max(.11,reflected.y);
   vec2 coreHit=p.xz+reflected.xz*coreTravel;
   for(int i=0;i<3;i++){
    vec2 delta=coreHit-spine[i].xz;
    vec2 core=max(abs(delta)-vec2(${(.5*spineWidth).toFixed(3)},${(5*spineStep+.5*spineDepth).toFixed(3)}),0.);
    float soft=(.16+min(.38,coreTravel*.048)+low*.10)*mix(1.12,.66,polish);
    float shape=exp(-dot(core,core)/(soft*soft));
    float spacing=abs(fract(delta.y/${spineStep.toFixed(3)}+.5)-.5);
    float ribs=mix(.73+.27*(1.-smoothstep(.15,.43,spacing)),1.,low);
    color+=vec3(.59,.79,1.)*shape*ribs*mix(.78,1.27,polish)/(1.+coreTravel*coreTravel*.027)*smoothstep(.045,.20,eye.y);
   }
   float lowTravel=.451/max(.11,reflected.y);
   for(int i=0;i<2;i++){
    vec2 delta=p.xz+reflected.xz*lowTravel-guides[i].xz;
    vec2 spread=vec2(max(0.,abs(delta.x)-.24)*2.12,delta.y*1.72);
    float shape=exp(-dot(spread,spread))*smoothstep(.045,.20,eye.y);
    color+=mix(vec3(.48,.76,1.),vec3(.66,.83,1.),float(i))*shape*.38*guideOn/(1.+lowTravel*.13);
   }
   vec2 last=fract((p.xz-vec2(-8.76,${floorZ0}))/vec2(${tileX},${tileZ.toFixed(5)}));
   vec2 e=min(last,1.-last);
   float grout=mix(.25,1.,smoothstep(.003,.014,min(e.x,e.y)));
   float bounds=smoothstep(${floorZ0},${floorZ0+.34},p.z)*(1.-smoothstep(${floorZ1-.34},${floorZ1},p.z));
   vec2 tile=fract(vec2(p.x/${tileX.toFixed(3)},(p.z-${floorZ0.toFixed(3)})/${tileZ.toFixed(4)})+vec2(.5,0.));
   vec2 narrow=min(tile,1.-tile);
   float seam=smoothstep(.002,.021,min(narrow.x,narrow.y));
   if(reflectionOn>.5&&projected.w>0.){
    vec2 sampleAt=projected.xy/projected.w*.5+.5;
    float edge=min(min(sampleAt.x,sampleAt.y),min(1.-sampleAt.x,1.-sampleAt.y));
    if(edge>.007){
     vec2 d=reflectionStep;
     vec3 shine=texture2D(reflectedFixtures,sampleAt).rgb*.44;
     shine+=(texture2D(reflectedFixtures,sampleAt+vec2(d.x,0.)).rgb+texture2D(reflectedFixtures,sampleAt-vec2(d.x,0.)).rgb+
       texture2D(reflectedFixtures,sampleAt+vec2(0.,d.y)).rgb+texture2D(reflectedFixtures,sampleAt-vec2(0.,d.y)).rgb)*.14;
     float area=(1.-smoothstep(1.35,2.24,abs(p.x)))*(1.-smoothstep(3.12,3.83,abs(p.z-21.51)));
     float distanceTerm=distance(cameraPosition,p);
     color+=shine*1.65*fresnel*area/(1.+.035*distanceTerm*distanceTerm);
    }
   }
   float drops=sin(p.x*7.3+sin(p.z*5.2))*sin(p.z*4.3+p.x*1.8);
   float trail=.63+.42*smoothstep(-.4,.7,drops)+.09*sin(p.z*154.+p.x*4.);
   color*=mix(.38,1.,seam)*trail;
   gl_FragColor=vec4((1.-exp(-color*.95))*bounds*grout,strength);
  }`}));
 const sheenPlane=plane('lab02-deck-satin-sheen',finish,0,.009,floorMid,17.50,floorZ1-floorZ0,-Math.PI/2);
 sheenPlane.renderOrder=1;
 // Replace only the wall facing, not the hull outline, passages or furniture collision.
 const labWallPanel=new T.Shape();
 labWallPanel.moveTo(-1.16,-.95);labWallPanel.lineTo(1.16,-.95);labWallPanel.lineTo(1.16,.95);labWallPanel.lineTo(-1.16,.95);labWallPanel.closePath();
 const labWallField=keep(new T.ExtrudeGeometry(labWallPanel,{depth:.077,bevelEnabled:true,bevelThickness:.018,bevelSize:.038,bevelSegments:1,steps:1,curveSegments:1}).translate(0,0,-.0385));
 const nicheFace=new T.Shape();nicheFace.moveTo(-.38,-.16);nicheFace.lineTo(.38,-.16);nicheFace.lineTo(.38,.16);nicheFace.lineTo(-.38,.16);nicheFace.closePath();
 const labNicheField=keep(new T.ExtrudeGeometry(nicheFace,{depth:.035,bevelEnabled:true,bevelThickness:.009,bevelSize:.018,bevelSegments:1,steps:1}).translate(0,0,-.0175));
 const servicePanel=mat(0x617c89,.55,.18,.022),nichePanel=mat(0x2d4551,.52,.21,.016);
 host.EdenShipFinish?.panelUV(labWallField,2.32,1.90,.114);
 host.EdenShipFinish?.panelUV(labNicheField,.76,.32,.053);
 servicePanel.map=hullPhoto.color;servicePanel.normalMap=hullPhoto.normal;servicePanel.roughnessMap=hullPhoto.rough;
 servicePanel.normalScale.set(.66,.66);servicePanel.color.setHex(0x9eacb4);servicePanel.roughness=.67;microFinish?.apply(servicePanel,.024);
 nichePanel.map=hullPhoto.color;nichePanel.normalMap=hullPhoto.normal;nichePanel.roughnessMap=hullPhoto.rough;nichePanel.normalScale.set(.45,.45);
 const sidemark=[
  ['Б-01','ХРАНЕНИЕ ОБРАЗЦОВ'],['Б-02','НАБЛЮДЕНИЕ РАСТЕНИЙ'],['Б-03','ПИТАНИЕ КАМЕР'],
  ['Х-01','ЧИСТАЯ ПОСУДА'],['Х-02','ОТБОР ВОДЫ'],['Х-03','СБОР ПРОБ']
 ];
 const sidemarkWidth=512,sidemarkHeight=256,decalAtlas=cv(sidemarkWidth,sidemarkHeight),inkMark=decalAtlas.getContext('2d');
 for(const [id,[code,legend]] of sidemark.entries()){
  const x=(id%2)*256,y=Math.floor(id/2)*80;
  inkMark.fillStyle='#15313c';inkMark.fillRect(x+4,y+4,248,72);
  inkMark.fillStyle='#8fd7e6';inkMark.fillRect(x+9,y+10,5,60);
  inkMark.fillStyle='#edf9fa';inkMark.font='700 25px monospace';inkMark.fillText(code,x+24,y+34);
  inkMark.fillStyle='#b9e2e8';inkMark.font='700 13px monospace';inkMark.fillText(legend,x+24,y+60);
 }
 const sidemarkMaterial=keep(new T.MeshBasicMaterial({map:texture(decalAtlas),toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 function addWallMark(side,bay,z){
  const id=(side<0?0:3)+bay,[code,legend]=sidemark[id];
  const geo=keep(new T.PlaneGeometry(.48,.145)),uv=geo.attributes.uv;
  const x0=(id%2)*256,y0=Math.floor(id/2)*80;
  for(let i=0;i<uv.count;i++){
   const u=(x0+7+uv.getX(i)*242)/sidemarkWidth;
   const v=1-(y0+7+(1-uv.getY(i))*66)/sidemarkHeight;
   uv.setXY(i,u,v);
  }
  const mark=new T.Mesh(geo,sidemarkMaterial);mark.name='lab02-wall-sidemark-'+id;mark.position.set(side*7.979,2.966,z-.43);mark.rotation.y=-side*Math.PI/2;
  mark.userData.label=code+' · '+legend;mark.userData.stationary=true;root.add(mark);
 }


 for(const s of [-1,1]){
  const lamp=s<0?green:warm;
  for(const [bay,z] of endBays.entries()){
   addWallMark(s,bay,z);
   box(rubber,s*8.46,2.35,z,.56,2.32,2.78);
   batch(labWallField,servicePanel,s*8.14,2.43,z,1,1,1,0,s*Math.PI/2);
   batch(labNicheField,nichePanel,s*8.016,2.98,z-.43,1,1,1,0,s*Math.PI/2);
   box(rubber,s*8.009,2.98,z-.43,.034,.216,.61);
   box(rib,s*7.987,3.072,z-.43,.015,.025,.63);
   for(const edge of [-1,1])for(const y of [2.979-.128,2.979+.128]){
    batch(stock,frame,s*7.976,y,z-.43+edge*.352,.020,.013,.020,0,0,Math.PI/2);
   }
   // Functional seams, stiffeners and removable edges, all behind the
   // faces of the existing cabinets and against the original hull.
   for(const edge of [-1,1]){
    box(rubber,s*8.047,2.42,z+edge*1.17,.029,1.82,.095);
    box(rib,s*8.013,2.43,z+edge*1.17,.028,1.75,.034);
    for(const y of [1.71,2.95])batch(stock,frame,s*8.001,y,z+edge*1.07,.024,.018,.024,0,0,Math.PI/2);
   }
   for(const y of [2.78,3.17])box(rail,s*8.027,y,z-.32,.031,.044,1.38);
   box(frame,s*8.03,2.53,z,.11,.08,2.33);
   if(host.EdenShipFinish?.installWallJoin)host.EdenShipFinish.installWallJoin(box,
    {field:rubber,rail:frame,post:rib,splice:frame},
    {side:s,x:7.975,y:1.509,z,width:2.31,height:.287,depth:.11});
   else box(frame,s*8.03,1.52,z,.11,.11,2.36);
   box(rail,s*8.01,2.40,z+.57,.035,.43,1.04);
   for(let i=0;i<8;i++)box(frame,s*7.983,2.236+i*.049,z+.57,.031,.016,.79);
   box(lamp,s*7.97,2.78,z+.51,.058,.063,.81);
  }
  for(const j of [-.18,0,.18]){
   const h=s>0?2.585:2.914;
   // Feed conduits from the top plates so they never cut through the shelves.
   box(rail,s*7.40,h,21.61+j,.115,.063,.104);
   railCurve([[s*7.40,h+.026,21.61+j],[s*7.49,3.019,21.64+j],[s*6.82,3.285,21.91+j],[s*3.39,3.375,23.05+j]],j===0?.033:.024,s<0?frame:copper,true);
  }

 }
 // Independent plant cabinet on the left wall, with clear glass and rooted vegetation.
 function leafVariant(kind){
  const leaf=keep(new T.BufferGeometry()),verts=[],uv=[],faces=[];
  const low=kind==='rosette',reed=kind==='grass',rows=reed?13:18,cols=reed?4:6;
  for(let j=0;j<=rows;j++){
   const t=j/rows,blade=Math.max(0,(t-.09)/.91),wave=Math.sin(Math.PI*blade);
   const radius=reed?.055*Math.pow(wave,.65):low?.211*Math.pow(wave,.61):(.19-.034*blade)*Math.pow(wave,.73);
   for(let i=0;i<=cols;i++){
    const u=i/cols*2-1,edge=Math.abs(u),lobe=1+edge**3*(.047*Math.sin(61*t+1.6*u)+.03*Math.sin(27*t-u));
    const w=radius*lobe+.003*(1-t),rib=wave*(.015*(1-edge)-.037*Math.sin(Math.PI*edge)*.6);
    let x=u*w+.024*t*t+.008*Math.sin(7*t);
    let y=(reed?.732:low?.195:.57)*t+wave*(low?.096:.062)-edge*w*.35+rib;
    let z=(reed?.241:low?.489:.431)*t*t+wave*(reed?.07:.2);
    y+=u*wave*(.043*Math.sin(6*t)+.014)+.009*edge*edge*wave*Math.sin(t*35+u);
    z+=u*wave*.042*Math.sin(2.4*t);
    verts.push(x,y,z);uv.push(i/cols,t);
    if(j&&i){const k=j*(cols+1)+i;faces.push(k-cols-2,k-cols-1,k-1,k-cols-1,k,k-1);}
   }
  }
  leaf.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  leaf.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  leaf.setIndex(faces);leaf.computeVertexNormals();leaf.computeBoundingBox();
  leaf.userData.packedAttributeBytes=host.EdenShipFinish?.compactSurface?.(T,leaf)??0;
  return leaf;
 }
 const leafGeo=leafVariant('stem'),rosetteLeaf=leafVariant('rosette'),grassLeaf=leafVariant('grass');
 const foliage=host.EdenCasting.venation(T,keep);
 const stems=mat(0x567439,.73,.01,.16),leaves=mat(0xacc180,.61,.018,.25),buds=mat(0xe5e799,.60,.01,.23);
 const airflow189={value:0},growth189={value:0};
 for(const m of [leaves,buds]){
  m.onBeforeCompile=s=>{
   s.uniforms.airflow189=airflow189;s.uniforms.growth189=growth189;
   s.vertexShader='uniform float airflow189,growth189;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float blade189=uv.y*uv.y;float flutter189=sin(airflow189+instanceMatrix[3].x*5.+instanceMatrix[3].z*2.7+uv.y*1.6);transformed.x+=blade189*.037*flutter189;transformed.y+=blade189*(.018*flutter189+growth189);\n#endif\n');
  };
 }
 for(const m of [leaves,buds]){
  Object.assign(m,foliage,{bumpScale:.00125,side:T.DoubleSide});
  const deform=m.onBeforeCompile;
  m.onBeforeCompile=s=>{
   deform(s);
   // Light diffuses through the back of a blade under a grow light.
   s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',[
    'float scatter194=.09+.16*max(0.,-dot(normal,normalize(vViewPosition)));',
    'if(!gl_FrontFacing)gl_FragColor.rgb+=diffuseColor.rgb*scatter194;',
    '#include <tonemapping_fragment>'].join('\n'));
  };
 }
 const gravel=keep(new T.IcosahedronGeometry(1,0)),drip=keep(new T.SphereGeometry(1,8,5));
 const mist=keep(new T.MeshPhysicalMaterial({color:0xb8e0de,metalness:.06,roughness:.08,transparent:true,opacity:.39,depthWrite:false,clearcoat:1,emissive:0x366865,emissiveIntensity:.23}));
 const moss=mat(0x364229,.94,.01,.04),rootMat=mat(0xafa783,.69,.01,.09);
 const bioSeed=random(76124);

 // The observation glass is clear head-on. At grazing angles it picks up
 // broad highlights from the three visible grow-side banks rather than a painted glare.
 const cabinetGlazing=keep(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{lamps:{value:deckLights.filter(l=>l.x<0)}},
  vertexShader:`varying vec3 worldPoint;varying vec2 pane;void main(){
   pane=uv;vec4 p=modelMatrix*vec4(position,1.);worldPoint=p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
  }`,
  fragmentShader:`varying vec3 worldPoint;varying vec2 pane;uniform vec3 lamps[3];
   void main(){
    vec3 eye=normalize(cameraPosition-worldPoint);
    vec3 ray=reflect(-eye,vec3(1.,0.,0.));
    float grazing=pow(1.-clamp(abs(eye.x),0.,1.),4.);
    float rise=smoothstep(.04,.23,ray.y);
    float gleam=0.;
    for(int i=0;i<3;i++){
     float reach=(lamps[i].y-worldPoint.y)/max(.09,ray.y);
     vec2 target=worldPoint.xz+ray.xz*reach-lamps[i].xz;
     vec2 soften=max(abs(target)-vec2(.72,.23),0.);
     gleam+=exp(-dot(soften,soften)*5.)*rise/(1.+reach*reach*.025);
    }
    vec2 inset=min(pane,1.-pane);
    float bevel=1.-smoothstep(.006,.026,min(inset.x,inset.y));
    gl_FragColor=vec4(mix(vec3(.48,.71,.73),vec3(.79,.93,.95),clamp(gleam,0.,1.)),
     clamp(.022+.16*grazing+.19*gleam+.095*bevel,0.,.31));
   }`
 }));
 const planterBed=mat(0x30332b,.93,.018),irrigation=mat(0x45646b,.54,.27,.030);
 const damp=mat(0x568b87,.30,.15,.13);
 // Pressed metal door fronts instead of white cuboids. The chamfer catches
 // overhead light while the recessed pull stays behind the aisle-side lip.
 const shelfEdgeGeo=keep(host.EdenShipFinish?.beveledBox(T,.717,.086,1.58,.017)??new T.BoxGeometry(.717,.086,1.58));
 const serviceDoorShape=new T.Shape();
 [[-.41,-.49],[.41,-.49],[.49,-.41],[.49,.41],[.41,.49],[-.41,.49],[-.49,.41],[-.49,-.41]].forEach(([x,y],i)=>i?serviceDoorShape.lineTo(x,y):serviceDoorShape.moveTo(x,y));
 serviceDoorShape.closePath();
 const serviceDoor=keep(new T.ExtrudeGeometry(serviceDoorShape,{depth:.50,bevelEnabled:true,bevelThickness:.19,bevelSize:.014,bevelSegments:2,steps:1}).translate(0,0,-.25));
 const gasketDoor=mat(0x10232b,.83,.09,.015),serviceCool=mat(0x355360,.50,.40,.18),serviceWarm=mat(0x46525b,.54,.39,.17);
 const pullPocket=mat(0x081b23,.89,.09,.012),pullRim=mat(0x728a94,.37,.57,.075);
 const simpleMetal=mat(0x6e8790,.41,.42,.045);
 const screwHead=keep(new T.CylinderGeometry(1,1,1,10));
 const fix=host.EdenCasting.fixtures(T,keep,doc);
 const jamb=fix.ring(.35,.578,.021,.054,.018);
 const lipPull=fix.bow(.195,.023,.009),tallGrip=fix.arc([[0,-.093,0],[0,-.08,.033],[0,-.045,.04],[0,.045,.04],[0,.08,.033],[0,.093,0]],.011);
 const access=fix.ring(.676,.469,.021,.068,.018),plantSeal=fix.ring(1.269,1.56,.032,.12,.021);
 const labDrawHandle=fix.bow(.269,.035,.011),labDrawerRim=fix.ring(.534,.23,.015,.038,.015);
 host.EdenMachining?.finish(T,keep,serviceCool,2);
 host.EdenMachining?.finish(T,keep,serviceWarm,0);
 function serviceFront(x,z,sign,width,height,base,tint){
  const yaw=sign*Math.PI/2,at=d=>x+sign*d;
  batch(serviceDoor,gasketDoor,at(.010),base,z,width+.015,height+.019,.038,0,yaw);
  batch(serviceDoor,tint,at(.026),base,z,width,height,.047,0,yaw);
  for(let j=0;j<4;j++)box(pullPocket,at(.054),base-height*(.13+j*.053),z,.009,.012,width*.51);
  box(tint===serviceCool?green:warm,at(.059),base-height*.18,z+width*.33,.012,.048,.016);
  box(pullPocket,at(.052),base+height*.18,z,.009,.085,width*.63);
  batch(jamb,fix.rim,at(.046),base,z,width/.356,height/.586,1,0,yaw);
  batch(lipPull,frame,at(.052),base+height*.19,z,width/.356,1,1,0,yaw);
  for(const end of [-1,1]){
   batch(screwHead,rail,at(.056),base+height*.19,z+end*width*.273,.017,.016,.017,0,0,Math.PI/2);
  }
  for(const s of [-1,1]){
   box(pullRim,at(.058),base+height*.195,z+s*width*.309,.014,.061,.012);
   for(const v of [-1,1]){
    batch(screwHead,simpleMetal,at(.056),base+v*height*.38,z+s*width*.365,.018,.009,.018,0,0,Math.PI/2);
   }
  }
  box(simpleMetal,at(.055),base-height*.278,z,.011,.010,width*.30);
  // Rolled hinge barrels with three interleaved knuckles, all inside the cabinet lip.
  for(const band of [-.29,.29]){
   const hingeZ=z+width*.425,hy=base+height*band;
   box(rubber,at(.047),hy,hingeZ,.016,.112,.060);
   for(let n=-1;n<=1;n++)batch(screwHead,n===0?rail:simpleMetal,at(.064),hy+n*.029,hingeZ,.011,.024,.011);
  }
  box(tint===serviceCool?green:warm,at(.055),base-height*.337,z-width*.210,.009,.009,width*.24);
 }
 // Three shallow drain channels stay entirely behind the plant panes.
 // A single instanced mesh carries the rib inserts and reduces draw calls.
 const drainMesh=keep(new T.InstancedMesh(boxGeo,simpleMetal,24));
 drainMesh.name='lab02-root-tray-drains';const drainPose=new T.Object3D();
 drainMesh.frustumCulled=false;root.add(drainMesh);let drainIndex=0;
 for(const [bay,z] of [19.25,21.5,23.76].entries()){
  const x=-7.23,shape=bay===0?rosetteLeaf:bay===2?grassLeaf:leafGeo;
  box(rubber,x+.244,1.255,z,.077,.020,1.075);
  for(let i=0;i<8;i++){
   const tz=z+(i-3.5)*.136;
   drainPose.position.set(x+.246,1.269,tz);
   drainPose.scale.set(.067,.009,.019);drainPose.updateMatrix();
   drainMesh.setMatrixAt(drainIndex++,drainPose.matrix);
  }
  box(simpleMetal,x+.242,1.247,z+.534,.091,.089,.073);
  batch(stock,frame,x+.242,1.194,z+.543,.057,.086,.057);
  box(rubber,x,.114,z,.72,.15,1.35);
  box(rail,x,.526,z,.70,.82,1.35);
  for(const j of [-.39,0,.39])serviceFront(x+.330,z+j,1,.356,.586,.545,serviceCool);
  box(rib,x+.352,.211,z,.042,.044,1.30);
  box(rail,x+.317,.886,z,.040,.035,1.28);
  box(rail,x,.99,z,.76,.14,1.42);box(porcelain,x,1.12,z,.70,.14,1.28);
  box(soffit,x-.349,1.93,z,.047,1.56,1.28);
  box(frame,x+.364,1.168,z,.025,.048,1.30);
  box(frame,x+.364,2.704,z,.025,.045,1.30);
  box(green,x+.382,.94,z+.42,.012,.018,.11);

  box(rail,x,2.83,z,.74,.15,1.41);box(green,x,2.743,z,.53,.027,1.18);
  for(const j of [-1,1]){
   box(frame,x+.35,1.95,z+j*.625,.07,1.62,.08);
   box(frame,x-.35,1.95,z+j*.625,.07,1.62,.08);
  }
  // Thin hardware remains behind the glass and clear of the aisle.
  for(const end of [-1,1]){
   box(rubber,x+.351,1.934,z+end*.603,.029,1.485,.034);
   box(frame,x+.375,1.185,z+end*.547,.034,.103,.119);
  }
  box(irrigation,x,1.215,z,.59,.056,1.234);
  box(planterBed,x,1.25,z,.454,.037,1.137);
  box(damp,x+.250,1.255,z,.039,.018,1.134);
  box(rubber,x-.239,1.274,z,.029,.017,1.171);
  for(let n=0;n<6;n++)batch(stock,frame,x-.239,1.284,z+(n-2.5)*.177,.023,.016,.024);
  batch(plantSeal,fix.rim,x+.374,1.93,z,1,1,1,0,Math.PI/2);
  batch(tallGrip,frame,x+.393,1.847,z+.582,1,1,1,0,Math.PI/2);
  for(const y of [1.32,2.50]){
   batch(stock,rail,x+.386,y,z-.602,.024,.185,.024);
   for(const off of [-.059,.059])batch(stock,frame,x+.386,y+off,z-.602,.027,.049,.027);
  }
  for(let j=0;j<42;j++){
   const dz=(bioSeed()-.5)*1.13,yy=1.254+bioSeed()**2*.63,r=.0015+bioSeed()**3*.006;
   batch(drip,mist,x+.362,yy,z+dz,r*.63,r*(1+bioSeed()*.67),r);
  }
  const screen=plane('lab02-glass-cabinet',cabinetGlazing,x+.363,1.93,z,1.26,1.55,0,Math.PI/2);screen.renderOrder=2;
  for(let n=0;n<6;n++){
   const tz=z+(n-2.5)*.151,px=x+(n%2?.087:-.087),size=rng();
   const h=bay===0?.092+size*.045:bay===2?.41+size*.21:.28+size*.46;
   batch(stock,rail,px,1.245,tz,.072,.097,.072);
   batch(stock,frame,px,1.290,tz,.073,.012,.073);
   box(planterBed,px,1.296,tz,.110,.008,.110);
   for(let grain=0;grain<11;grain++){
    const a=grain*2.39996,r=.018+.039*bioSeed(),d=.008+.008*bioSeed();
    batch(gravel,grain%3?moss:planterBed,px+r*Math.sin(a),1.301,tz+r*Math.cos(a),d,d*.63,d*.76,a,.24,a*.3);
   }
   for(const sign of [-1,1]){
    railCurve([[px,1.316,tz],[px+.025,1.318,tz+sign*.012],[px+.043,1.308,tz+sign*.030],[px+.052,1.30,tz+sign*.027]],.0026,rootMat,true);
   }
   batch(stock,stems,px,1.296+h*.48,tz,.009,h,.009);
   // Root leaves curl upwards while the older outer whorl opens to the aisle.
   for(let j=0;j<3;j++){
    const dy=1.30+h*(.84+j*.05);
    batch(shape,j===0?buds:leaves,px,dy,tz,.32,.30+.024*j,.32,-.22,n*2.08+j*2.094,.06);
   }
   for(let j=0;j<5;j++){
    const length=.53+rng()*.27,wide=.52+rng()*.29,deep=.48+rng()*.13;
    if(bay===0)batch(shape,leaves,px,1.322+(j%2)*.021,tz,wide*.81,length*.69,deep*.58,-.26+j*.05,n+j*1.26,(j%2?.08:-.08));
    else if(bay===2)batch(shape,leaves,px,1.33+h*j*.128,tz,wide*.76,length*.97,deep*.81,.04+j*.056,n+j*2.39,(j%2?.16:-.12));
    else batch(shape,(n+j)%3?leaves:buds,px,1.33+h*j*.175,tz,wide*.94,length,deep*.69,j*.125-.23,n+j*2.39,(j%2?.13:-.09));
   }
  }
 }
 // Recessed storage on the chemistry wall. Glass, seals and labels are separate
 // profiles, not opaque blocks; all three bay footprints remain as before.
 const edgeGlass=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,
 uniforms:{tint:{value:new T.Color(0x9fdae5)}},
 vertexShader:'varying vec3 v,n;varying vec2 p;void main(){p=uv;vec4 q=modelViewMatrix*instanceMatrix*vec4(position,1.);v=-q.xyz;mat3 s=mat3(instanceMatrix);vec3 d=vec3(dot(s[0],s[0]),dot(s[1],s[1]),dot(s[2],s[2]));n=normalMatrix*s*(normal/max(d,vec3(.000001)));gl_Position=projectionMatrix*q;}',
 fragmentShader:`varying vec3 v,n;varying vec2 p;uniform vec3 tint;void main(){
  float g=pow(1.-clamp(abs(dot(normalize(v),normalize(n))),0.,1.),2.55);
  float line=exp(-abs(fract(p.x+.21)-.5)*55.)*.17;
  gl_FragColor=vec4(mix(tint,vec3(.78,.93,1.),g),.043+.35*g+line);
 }`}));
 const shelfMeniscus=keep(new T.TorusGeometry(1,.052,5,16));
 const shelfLiquidEdge=mat(0x8ddbd6,.22,.07,.29);
 const vialA=mat(0x3e8498,.28,.18,.17),vialB=mat(0x946342,.34,.16,.19),white=mat(0xa6b3b0,.43,.13);
 const bottleProfile=[[0,0],[.85,0],[1,.055],[1,.69],[.92,.76],[.55,.86],[.53,1]];
 const bottle=keep(new T.LatheGeometry(bottleProfile.map(([r,y])=>new T.Vector2(r,y)),16));
 const rackCard=cv(320,56),rc=rackCard.getContext('2d');
 rc.fillStyle='#152a30';rc.fillRect(0,0,320,56);rc.fillStyle=labPalette.secondaryText;rc.fillRect(12,9,4,38);
 rc.fillStyle='#def1ee';rc.font='700 18px monospace';rc.fillText('ОБРАЗЦЫ / РЕЗЕРВ',29,35);
 for(let i=0;i<10;i++)rc.fillRect(249+i*5,18,1+i%2,20);
 const cardMat=keep(new T.MeshBasicMaterial({map:texture(rackCard),toneMapped:false}));
 const shelfWindow=keep(glass.clone());shelfWindow.opacity=.096;shelfWindow.color.setHex(0x8dbdc7);
 const sealLabel=cv(128,64),sc=sealLabel.getContext('2d');
 sc.fillStyle='#1e3036';sc.fillRect(0,0,128,64);sc.fillStyle='#b8d5d6';sc.font='700 18px monospace';sc.fillText('ЭД-02',11,24);
 for(let i=0;i<18;i++)sc.fillRect(10+i*6,34,2+i%2,19);
 const sealMat=keep(new T.MeshBasicMaterial({map:texture(sealLabel),toneMapped:false}));
 for(const [rackId,z] of [19.22,21.56,23.82].entries()){
  const x=7.23;
  box(rail,x,.513,z,.747,.91,1.55);
  box(rubber,x,.112,z,.755,.135,1.62);
  for(const j of [-.48,0,.48]){
   serviceFront(x-.362,z+j,-1,.432,.656,.54,serviceWarm);
   box(warm,x-.414,.682,z+j+.145,.009,.015,.025);
  }
  box(rib,x-.350,.179,z,.042,.049,1.47);
  box(rail,x-.377,.924,z,.025,.039,1.48);
  box(soffit,x+.352,1.755,z,.078,1.56,1.58);
  box(rail,x,2.51,z,.745,.112,1.63);
  plane('lab02-stock-card',cardMat,x-.382,2.52,z,.398,.074,0,-Math.PI/2);
  for(const j of [-.774,.774]){
   box(frame,x-.337,1.71,z+j,.070,1.63,.068);
   box(rail,x,1.732,z+j,.681,1.56,.057);
  }
  for(const y of [1.32,1.98]){
   const panelZ=z+(rackId===1?-.36:.36),front=x-.379;
   const sash=plane('lab02-stock-glazing',shelfWindow,front,y+.332,panelZ,.673,.465,0,-Math.PI/2);
   sash.renderOrder=2;
   for(const edge of [-1,1]){
    box(frame,front-.01,y+.332,panelZ+edge*.335,.027,.483,.028);
    box(rail,front-.009,y+.332+edge*.232,panelZ,.029,.028,.676);
   }
   batch(access,fix.rim,front-.016,y+.332,panelZ,1,1,1,0,-Math.PI/2);
   batch(tallGrip,frame,front-.004,y+.302,panelZ-.278,1,1,1,0,-Math.PI/2);
   for(const offset of [-.222,.222]){
    batch(screwHead,rail,front-.018,y+.539,panelZ+offset,.028,.021,.028,0,0,Math.PI/2);
    batch(screwHead,simpleMetal,front-.032,y+.539,panelZ+offset,.016,.012,.016,0,0,Math.PI/2);
   }
   plane('lab02-stock-seal',sealMat,front-.038,y+.119,panelZ+.207,.124,.062,0,-Math.PI/2);
   box(warm,x-.08,y+.553,z,.036,.011,1.36);

   batch(shelfEdgeGeo,rail,x,y,z,1,1,1);box(frame,x-.358,y+.035,z,.067,.111,1.60);
   box(soffit,x-.208,y+.054,z,.20,.027,1.50);
   box(warm,x-.26,y+.219,z-.64,.021,.028,.096);
   for(let i=0;i<5;i++){
    const zz=z+(i-2)*.265,r=.071+((i+rackId)%3)*.014,h=.172+((i+2*rackId+(y>1.5?1:0))%4)*.045;
    batch(stock,rubber,x,y+.05,zz,r+ .016,.017,r+.016);
    batch(bottle,edgeGlass,x,y+.062,zz,r,h,r);
    const fh=(.36+(i%4)*.085)*h;
    batch(stock,i%2?vialB:vialA,x,y+.069+fh*.5,zz,r*.86,fh,r*.86);
    batch(shelfMeniscus,shelfLiquidEdge,x,y+.069+fh,zz,r*.84,r*.84,r*.84,Math.PI/2);
    batch(stock,frame,x,y+h+.072,zz,r*.58,.039,r*.58);
    batch(stock,rail,x,y+h+.090,zz,r*.56,.009,r*.56);
    batch(stock,rubber,x,y+h+.048,zz,r*.55,.013,r*.55);
    box(white,x-r-.0006,y+.148,zz,.008,.057,r*.99);
    for(let n=0;n<3;n++)box(soffit,x-r-.005,y+.145+n*.012,zz-.003,.006,.003,.06-n*.017);
   }
  }
 }
 // Printed crew sticker on an end cap. The player can see it directly;
 // it does not change the minimap or add an interaction.
 const markX=7.20,markY=1.453,markZ=22.373;
 const stickerMat=keep(new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}));
 if(typeof Image!=='undefined'){
  const stickerTexture=keep(new T.TextureLoader().load('art/lab-stock-mark.webp',()=>{stickerMat.needsUpdate=true;}));
  stickerTexture.encoding=T.sRGBEncoding;stickerTexture.anisotropy=4;stickerMat.map=stickerTexture;
 }
 box(rail,markX,markY,markZ,.389,.389,.018);
 const stockMark=plane('lab02-crew-print',stickerMat,markX,markY,markZ+.011,.350,.350);
 stockMark.userData.fixedDecoration=true;
 // A different print from the medbay portrait, tucked onto the
 // lab worktop. Canvas art is built once; no runtime network dependency.
 const catCard=cv(320,216),cat=catCard.getContext('2d');
 const ellipse=(x,y,w,h,tone)=>{cat.fillStyle=tone;cat.beginPath();cat.ellipse(x,y,w,h,0,0,Math.PI*2);cat.fill();};
 const triangle=(a,b,c,tone)=>{cat.fillStyle=tone;cat.beginPath();cat.moveTo(...a);cat.lineTo(...b);cat.lineTo(...c);cat.closePath();cat.fill();};
 const labWash=cat.createLinearGradient(0,0,320,216);
 labWash.addColorStop(0,'#1b4e51');labWash.addColorStop(1,'#78978a');
 cat.fillStyle='#efe7d5';cat.fillRect(0,0,320,216);cat.fillStyle=labWash;cat.fillRect(7,7,306,178);
 for(let i=0;i<16;i++)ellipse((i*71)%264+23,(i*53)%118+22,7+i%5,11+i%8,i%2?'#96b49d4a':'#27605e75');
 ellipse(172,159,95,20,'#183b3a');ellipse(181,131,75,44,'#d7dad4');
 ellipse(192,127,59,39,'#f1efe3');ellipse(233,155,25,10,'#faf1e0');
 ellipse(124,130,45,36,'#f8f2e7');
 triangle([88,117],[88,70],[119,102],'#e9eee7');triangle([129,99],[158,79],[162,125],'#faf2e6');
 triangle([94,105],[95,83],[108,103],'#d2aba8');triangle([141,104],[154,89],[155,115],'#d9b6b0');
 cat.strokeStyle='#566b64';cat.lineWidth=2;
 for(const x of [104,137]){cat.beginPath();cat.moveTo(x-7,130);cat.quadraticCurveTo(x,136,x+8,130);cat.stroke();}
 ellipse(120,142,5,3,'#b88380');ellipse(140,153,17,7,'#e2dfd5');
 cat.fillStyle='#415750';cat.font='700 15px monospace';cat.fillText('СНЕЖКА / ЛАБОРАТОРИЯ 02',12,204);
 const catMat=keep(new T.MeshBasicMaterial({map:texture(catCard),toneMapped:false}));
 const catFrame=new T.Group();catFrame.position.set(-5.84,1.406,20.44);catFrame.rotation.y=.17;
 catFrame.name='lab02-white-cat-frame';root.add(catFrame);
 const cardBack=new T.Mesh(boxGeo,rail);cardBack.scale.set(.404,.268,.024);catFrame.add(cardBack);
 const card=new T.Mesh(paneGeo,catMat);card.scale.set(.376,.250,1);card.position.z=.013;catFrame.add(card);
 card.name='lab02-white-cat-print';card.userData.fixedDecoration=true;
 // Working-height rear cabinet. Keep the existing 2.30 x 1.50 footprint.
 // End pedestals support the bench while the shallow front recess reads as knee space.
 const rearPlinth=keep(host.EdenShipFinish?.beveledBox(T,.64,.97,1.24,.020)??new T.BoxGeometry(.64,.97,1.24));
 const rearDrawer=keep(host.EdenShipFinish?.beveledBox(T,.54,.24,.055,.011)??new T.BoxGeometry(.54,.24,.055));
 for(const x of [-5.4]){
  const z=20, lamp=x<0?green:warm;
  box(frame,x,1.18,z,2.30,.106,1.50);box(rail,x,1.249,z,2.22,.046,1.435);
  box(rubber,x,.937,z-.557,1.46,.39,.066);box(soffit,x,1.054,z,1.52,.092,.84);
  // The shallow accessory tray and clipboard are bolted to the rear worktop.
  // Keep the central bench clear and do not add a false gameplay interaction.
  const surface=1.272;
  const prop=(name,m,px,y,pz,w,h,d)=>{
   const item=new T.Mesh(boxGeo,m);item.name=name;item.position.set(px,y,pz);item.scale.set(w,h,d);
   item.userData.decorative=true;item.userData.supportY=surface;root.add(item);return item;
  };
  // Retrofit the crew bench's old decorative rack as a sealed five-tube reader.
  const rx=x+.765,rz=z+.147;
  box(rail,rx,1.318,rz,.587,.092,.402);
  box(shell,rx,1.405,rz-.086,.547,.17,.207);
  box(rubber,rx,1.493,rz-.092,.50,.024,.15);
  for(let i=0;i<5;i++){
   const X=rx+(i-2)*.092,H=.102+.018*(i%3);
   batch(stock,rubber,X,1.374,rz+.096,.039,.037,.039);
   batch(stock,glass,X,1.396+H*.5,rz+.096,.031,H+.016,.031);
   batch(stock,i%2?green:warm,X,1.392+H*.30,rz+.096,.026,H*.60,.026);
   batch(stock,frame,X,1.410+H,rz+.096,.034,.021,.034);
   for(let k=0;k<4;k++)box(white,X,1.406+.017*k,rz+.127,k%2?.014:.028,.003,.003);
   batch(stock,rail,X,1.401+H,rz+.096,.035,.006,.035);
   box(i%2?green:warm,X,1.329,rz+.205,.043,.011,.008);
  }
  for(const sign of [-1,1]){
   railCurve([[rx+sign*.24,1.46,rz-.13],[rx+sign*.28,1.66,rz-.17],[rx+sign*.21,1.73,rz-.12],[rx+sign*.15,1.508,rz-.09]],.013,rubber,true);
  }
  box(rubber,rx,1.539,rz-.126,.482,.149,.032);
  const scope=cv(480,144),sg=scope.getContext('2d');
  sg.fillStyle='#06151d';sg.fillRect(0,0,480,144);sg.fillStyle='#dbfaff';sg.font='bold 22px monospace';sg.fillText('EDEN   /   05',18,31);
  for(let j=0;j<5;j++){
   sg.fillStyle=j%2?'#7fd2c4':'#81c5ff';sg.fillRect(18+88*j,55,62,3);sg.fillRect(18+88*j,113-8*j,62,15+8*j);
   sg.fillStyle='#acdaed';sg.fillText('0'+(j+1),26+88*j,80);
  }
  plane('eden-five-channel-screen',keep(new T.MeshBasicMaterial({map:texture(scope),toneMapped:false})),rx,1.539,rz-.107,.445,.13);
  const tx=x-.55,tz=z-.21;
  prop('lab02-rear-accessory-tray',rail,tx,surface+.010,tz,.352,.020,.222);
  for(const side of [-1,1]){
   box(rubber,tx+side*.176,surface+.041,tz,.028,.044,.232);
   box(rubber,tx,surface+.041,tz+side*.111,.346,.044,.027);
   box(frame,tx+side*.143,surface+.024,tz,.023,.009,.023);
  }
  box(frame,tx-.072,surface+.034,tz-.018,.135,.028,.050);
  box(rail,tx+.073,surface+.032,tz+.035,.083,.024,.044);
  // The reader occupies the rear right of the worktop; keep paper clear of its chassis.
  const clipX=x+.295,clipZ=z+.397;
  const clipboard=prop('lab02-rear-clipboard',shell,clipX,surface+.009,clipZ,.215,.018,.293);clipboard.rotation.y=-.09;
  box(white,clipX,surface+.020,clipZ-.002,.183,.004,.248,0,-.09);
  box(frame,clipX+.01,surface+.029,clipZ-.124,.064,.016,.029,0,-.09);
  prop('lab02-rear-station-power-socket',frame,x+.413,surface+.059,z-.532,.131,.118,.043);
  for(const dx of [-.034,.034])box(soffit,x+.413+dx,surface+.061,z-.508,.034,.035,.009);

  for(const q of [-1,1]){
   const px=x+q*.725;
   box(rubber,px,.071,z,.67,.142,1.26);
   batch(rearPlinth,soffit,px,.619,z,1,1,1);
   for(const y of [.356,.625,.894]){
    batch(rearDrawer,shell,px,y,z+.640,1,1,1);
    batch(labDrawerRim,fix.rim,px,y,z+.666,1,1,1);
    box(rubber,px,y+.023,z+.67,.286,.07,.009);
    batch(labDrawHandle,frame,px,y+.023,z+.672,1,1,1);
   }
   box(lamp,px,.210,z+.653,.094,.012,.013);
   for(const side of [-1,1]){
    box(rubber,px+side*.263,.132,z+.604,.073,.088,.085);
    box(frame,px+side*.265,.103,z+.619,.070,.022,.091);
   }
   for(const y of [.356,.625,.894]){
    box(rubber,px-.190,y+.019,z+.672,.037,.036,.012);
    batch(screwHead,frame,px-.190,y+.019,z+.683,.010,.008,.010,Math.PI/2);
   }
  }
 }
 // One worn satin finish for instrument bezels and worktop lips.
 const brushedMap=cv(256,128),brushedCtx=brushedMap.getContext('2d'),grain=random(1417);
 const brushing=brushedCtx.createLinearGradient(0,0,0,128);
 brushing.addColorStop(0,'#939c9e');brushing.addColorStop(.33,'#687980');
 brushing.addColorStop(.72,'#53636a');brushing.addColorStop(1,'#384850');
 brushedCtx.fillStyle=brushing;brushedCtx.fillRect(0,0,256,128);
 for(let i=0;i<700;i++){
  const y=grain()*128,x=grain()*256;
  brushedCtx.fillStyle=i%4?'#dce8f10a':'#0a161a19';
  brushedCtx.fillRect(x,y,5+grain()*65,grain()>.96?1.5:.6);
 }
 const brushed=mat(0x758993,.44,.47,.12);brushed.map=texture(brushedMap);brushed.emissiveMap=brushed.map;
 const enamel2=mat(0x283941,.58,.36,.078);
 const chamfer=new T.Shape();
 [[-.46,-.46],[.46,-.46],[.49,-.40],[.49,.40],[.43,.46],[-.43,.46],[-.49,.40],[-.49,-.40]].forEach(([x,y],i)=>i?chamfer.lineTo(x,y):chamfer.moveTo(x,y));chamfer.closePath();
 const instrumentCase=keep(new T.ExtrudeGeometry(chamfer,{depth:.8,bevelEnabled:true,bevelThickness:.10,bevelSize:.01,bevelSegments:1}).translate(0,0,-.4));
 const instrumentUV=instrumentCase.attributes.uv;
 for(let i=0;i<instrumentUV.count;i++)instrumentUV.setXY(i,instrumentUV.getX(i)+.5,instrumentUV.getY(i)+.5);
 const idCard=cv(320,56),idInk=idCard.getContext('2d');
 idInk.fillStyle='#19282f';idInk.fillRect(0,0,320,56);idInk.fillStyle='#9dc4c5';
 idInk.fillRect(8,10,3,36);idInk.font='700 18px monospace';idInk.fillText('ЭД-02   /   ПАНЕЛЬ',23,35);
 for(let i=0;i<10;i++)idInk.fillRect(268+i*4,15,1+i%2,26);
 const idCardMat=keep(new T.MeshBasicMaterial({map:texture(idCard),toneMapped:false}));
 // The bench's actual two virtual O₂ readings are visible on the instruments,
 // independently of the interaction dialog. All hardware sits on the old worktops.
 const chalk=cv(512,160),c=chalk.getContext('2d'),label=texture(chalk);
 const display=keep(new T.MeshBasicMaterial({map:label,toneMapped:false}));
 box(rail,-6.84,2.98,22.58,.44,.60,1.67);plane('lab02-status-screen',display,-6.61,2.98,22.58,1.52,.49,0,Math.PI/2);
 const oxygenMount={x:-4.90,y:2.367,z:21.95,w:1.75,h:.702},
       filterMount={x:4.90,y:2.24,z:21.70,w:1.80,h:.566};
 const panels=[[oxygenMount,'oxygen'],[filterMount,'filter']].map(([mount,key])=>{
  const oxygen=key==='oxygen',{x,y,z,w:width,h:height}=mount;
  const tile=cv(768,oxygen?288:220),tex=texture(tile);
  batch(instrumentCase,enamel2,x,y,z,width,height,.148);
  batch(instrumentCase,brushed,x,y,z+.065,width-.016,height-.014,.022);
  batch(instrumentCase,rubber,x,y,z+.079,width-.046,height-.028,.017);
  box(enamel2,x,y-height*.5+.011,z+.095,width-.150,.015,.013);
  for(const s of [-1,1]){
   for(const v of [-1,1])batch(stock,frame,x+s*(width*.5-.027),y+v*(height*.5-.035),z+.087,.010,.011,.010,Math.PI/2);
   for(let i=0;i<5;i++)box(rail,x+s*(width*.5-.008),y-.04+i*.031,z-.009,.010,.012,.064);
   box(s<0?green:warm,x+s*(width*.5-.13),y-height*.5+.013,z+.108,.068,.011,.004);
  }
  plane('lab02-'+key+'-plate',idCardMat,x+.012,y-height*.5-.038,z+.061,.260,.043);
  box(enamel2,x+.012,y-height*.5-.035,z+.030,.281,.062,.060);
  for(const s of [-1,1]){
   if(oxygen)box(rail,x+s*.53,2.01,z,.099,.085,.189);
   else{
    box(rail,x+s*.782,1.53,z,.108,1.04,.104);
    box(frame,x+s*.782,1.27,z+.055,.032,.42,.015);
   }
   box(frame,x+s*(width*.5-.027),y,z+.086,.021,height-.08,.018);
   box(rubber,x+s*(width*.5-.048),y+height*.5-.052,z+.086,.035,.035,.021);
  }
  box(frame,x,y-height*.5+.017,z+.082,width-.065,.019,.016);
  const panel=plane('lab02-'+key+'-screen',keep(new T.MeshBasicMaterial({map:tex,toneMapped:false})),x,y,z+.093,width-.09,height-.055);
  return {c:tile.getContext('2d'),tex,panel};
 });
 // A brief sensor sweep is purely visual: no fabricated extra samples and no texture upload per frame.
 const sampleMat=keep(new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{phase:{value:-1}},
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float phase;void main(){
   float d=p.x-phase;
   float x=exp(-abs(d)*73.)*.23+exp(-abs(d+.018)*24.)*.07;
   float y=smoothstep(.03,.13,p.y)*(1.-smoothstep(.88,.97,p.y));
   gl_FragColor=vec4(.34,.91,.74,x*y*smoothstep(0.,.07,phase)*(1.-smoothstep(.92,1.,phase)));
  }`
 }));
 const scan=plane('lab02-oxygen-sweep',sampleMat,oxygenMount.x-.146,oxygenMount.y-.025,oxygenMount.z+.085,.99,.38);
 scan.visible=false;
 function oxygenPlot({c,tex,panel},status){
  const {recorded,action,step,lamp,cover}=status,lit=status.light!==null,dark=status.dark!==null;
  const cyan='#9ff2dc',controlColor=labPalette.secondaryText,muted='#a1babc';
  const base=8, hi=status.light??base, lo=status.dark??base, x0=85,x1=537, y=v=>227-(v-7.5)*82;
  const line=(x,a,b,d,ink,w=1)=>{
   c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.moveTo(x,a);c.lineTo(b,d);c.stroke();
  };
  const dot=(x,y,r,color)=>{
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  };
  c.fillStyle='#061419';c.fillRect(0,0,768,288);
  c.fillStyle='#112930';c.fillRect(0,0,768,52);
  c.fillStyle='#d5ede9';c.font='bold 27px sans-serif';c.fillText('КИСЛОРОД · мг/л',27,34);
  c.font='bold 19px sans-serif';c.fillStyle=recorded?cyan:muted;c.textAlign='right';
  c.fillText(action|| (recorded?'В ЖУРНАЛЕ':lit&&dark?'ЗАМЕРЫ ГОТОВЫ':'КАМЕРЫ 01 / 02'),741,33);c.textAlign='left';
  c.fillStyle='#0a1e24';c.fillRect(x0-8,63,x1-x0+17,171);
  for(const n of [7.5,8,8.5,9,9.5]){
   line(x0,y(n),x1,y(n),n===8?'#4c7478':'#254149',n===8?2:1);
   c.font='18px sans-serif';c.fillStyle=muted;c.fillText(n.toFixed(1).replace('.',','),29,y(n)+6);
  }
  for(const n of [0,.5,1]){
   const x=x0+(x1-x0)*n;
   line(x,72,x,228,'#254149');
  }
  for(const [active,end,color,dashed] of [[lit,hi,cyan,false],[dark,lo,controlColor,true]]){
   if(!active)continue;
   c.setLineDash(dashed?[12,8]:[]);
   line(x0,y(base),x1,y(end),color,4);
   c.setLineDash([]);dot(x1,y(end),6,color);
  }
  dot(x0,y(base),6,'#e1f3eb');
  line(560,71,560,229,'#36545a',2);
  for(const [i,name,value,color] of [[0,'01  СВЕТ',formatOxygen(status.light),cyan],[1,'02  ТЕМНОТА',formatOxygen(status.dark),controlColor]]){
   const y=90+87*i;
   c.fillStyle=color;c.font='bold 18px sans-serif';c.fillText(name,585,y);
   c.font='bold 40px monospace';c.fillText(value,585,y+42);
  }
  c.fillStyle=muted;c.font='17px sans-serif';
  c.fillText('0 мин',74,259);c.fillText(status.conditions.minutes+' мин',491,259);
  if(action)drawSteps(c,step,584,254,144,7,cyan);
  else c.fillText('СИМУЛЯЦИЯ',585,259);
  c.fillStyle=lamp?cyan:muted;c.fillRect(566,82,8,8);
  c.fillStyle=cover?controlColor:muted;c.fillRect(566,169,8,8);
  panel.userData.reading=formatOxygen(status.light)+'   /   '+formatOxygen(status.dark);
  panel.userData.samples={start:base,light:status.light,dark:status.dark};
  panel.userData.operation={action,step,lamp,cover};
  tex.needsUpdate=true;
 }
 const lightSleep=new T.Color(0x344c47),lightActive=new T.Color(0x93f1bb);
 const darkLit=new T.Color(labPalette.darkChannelMeasure),darkReady=new T.Color(labPalette.darkChannelReady),darkRead=new T.Color(labPalette.darkChannelDone);
 const lampMat=keep(new T.MeshBasicMaterial({color:0x344c47,toneMapped:false}));
 const darkMat=keep(new T.MeshBasicMaterial({color:0xb07d4f,toneMapped:false}));
 const filterMat=keep(new T.MeshBasicMaterial({color:0x90613b,toneMapped:false}));
 // The optical chamber is clear; the control has the same footprint and a light-tight hood.
 const trialGlass=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:'varying vec2 p;varying vec3 v,n;void main(){p=uv;vec4 mv=modelViewMatrix*vec4(position,1.);v=-mv.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*mv;}',
 fragmentShader:`varying vec2 p;varying vec3 v,n;void main(){
 float border=1.-smoothstep(.006,.11,min(min(p.x,1.-p.x),min(p.y,1.-p.y)));
 float edge=pow(1.-abs(dot(normalize(v),normalize(n))),3.);
 float line=exp(-abs(p.y-.94-p.x*.035)*37.);
 gl_FragColor=vec4(.55,.82,.79,.023+.22*edge+.09*border+.10*line);}`}));
 // Clear feed lines and detachable capillaries run behind the chamber glass.
 const nutrient=mat(0x8ac4a1,.38,.15,.13);
 const rootFiber=mat(0xa6bf68,.65,.05,.18);
 const wet=mat(0x507e77,.27,.12,.20),stone=mat(0x484534,.94,.04), aqua=mat(0x66b6ac,.23,.05,.22);
 aqua.transparent=true;aqua.opacity=.29;aqua.depthWrite=false;
 const activeGlow=keep(new T.MeshBasicMaterial({color:0x649b79,transparent:true,opacity:.20,depthWrite:false,toneMapped:false}));
 let glow;
 const camX=[-5.31,-4.49], trialZ=21.93;
 for(const [i,x] of camX.entries()){
  const z=trialZ;
  box(rail,x,1.083,z,.69,.14,.56);box(frame,x,1.047,z+.185,.68,.052,.23);
  batch(instrumentCase,enamel2,x,1.490,z,.69,.094,.55);
  box(brushed,x,1.441,z+.235,.61,.038,.057);
  box(rubber,x,1.415,z+.239,.602,.015,.027);
  for(const s of [-1,1]){
   box(brushed,x+s*.328,1.47,z+.002,.034,.054,.481);
   for(const zz of [-.205,.204])batch(stock,frame,x+s*.287,1.542,z+zz,.013,.012,.013);
   box(brushed,x+s*.299,1.085,z+.284,.078,.073,.018);
  }
  box(i===0?lampMat:darkMat,x,1.489,z+.280,.27,.030,.018);
  box(rail,x,1.295,z-.243,.62,.34,.037);
  for(const s of [-1,1]){
   for(const t of [-1,1]){
    box(frame,x+s*.305,1.288,z+t*.231,.035,.333,.032);
    box(rubber,x+s*.308,1.144,z+t*.232,.064,.038,.058);
   }
   box(rubber,x+s*.305,1.185,z,.035,.028,.44);
  }
  if(i===0){
   const glassFront=plane('lab02-trial-glass',trialGlass,x,1.312,z+.246,.601,.292);
   glassFront.renderOrder=3;
   for(const side of [-1,1])plane('lab02-trial-glass-side',trialGlass,x+side*.301,1.312,z,.476,.292,0,Math.PI/2).renderOrder=3;
   box(stone,x,1.189,z,.573,.034,.419);
   box(aqua,x,1.308,z,.569,.011,.416);
   // Lit meniscus and rooted stems, not a second animated overlay or light source.
   box(wet,x,1.308,z+.211,.568,.009,.014);
   for(let j=0;j<9;j++){
    const u=x-.229+j*.058,v=z-.085+(j%3)*.080,h=.12+(j%4)*.031;
    const sway=(j-3)*.038;
    batch(stock,stems,u,1.204+h*.5,v,.004,h,.004,0,0,sway);
    for(let n=0;n<3;n++){
     const a=j*2.39+n*2.1;
     railCurve([[u,1.214,v],[u+.012*Math.cos(a),1.211,v+.007*Math.sin(a)],[u+.019*Math.cos(a+.37),1.207,v+.021*Math.sin(a)]],.00145,rootMat,true);
    }
    for(let n=0;n<4;n++)batch(leafGeo,(n+j)%3?leaves:buds,u-h*(n*.15-.20)*Math.tan(sway),1.204+h*(.30+n*.15),v,.115,.084+n*.011,.17,.07,j*.8+n*1.293,0);
   }
   for(let j=0;j<9;j++){
    const u=x-.228+j*.057,v=z-.085+(j%3)*.080;
    for(const dir of [-1,1])batch(stock,rootFiber,u+dir*.009,1.199,v,.0019,.031+(j%3)*.004,.0019,0,.2*dir,dir*.54);
   }
   for(let j=0;j<15;j++){
    const u=x-.253+rng()*.50,v=z-.17+rng()*.34,d=.018+rng()*.016;
    box(j%4?stone:porcelain,u,1.211,v,d,.008,d*.8,0,rng()*Math.PI,0);
   }
   for(let j=0;j<93;j++){
    const a=.008*bioSeed()+.002;
    batch(gravel,j%5?stone:moss,x+.53*(bioSeed()-.5),1.207,z+.384*(bioSeed()-.5),a,.67*a,.80*a,0,j*.63,j);
   }
   box(wet,x,1.441,z,.53,.013,.37);
   glow=plane('lab02-grow-diffuser',activeGlow,x,1.429,z,.49,.35,Math.PI/2);
  }else{
   box(rubber,x,1.303,z,.605,.277,.461);
   box(shell,x,1.310,z+.236,.555,.244,.019);
   for(let j=0;j<5;j++)box(rail,x,1.258+j*.018,z+.249,.38,.008,.009);
   box(frame,x,1.366,z+.260,.145,.030,.024);
  }
  for(const s of [-1,1]){
   const u=x+s*.241;
   railCurve([[u,1.107,z-.181],[u,1.217,z-.181],[u+.023,1.398,z-.195],[u+.065,1.45,z-.187]],.009,i===0?nutrient:rubber,true);
   batch(screwHead,frame,u,1.187,z-.181,.018,.039,.018);
   batch(stock,s===1?wet:rail,u+.027,1.393,z-.191,.014,.026,.014);
  }
  box(rail,x,1.171,z+.248,.58,.033,.016);
  for(const side of [-1,1]){
   box(frame,x+side*.247,1.166,z+.260,.038,.032,.018);
   box(copper,x+side*.202,1.169,z+.262,.017,.014,.013);
  }
 }
 const lampSwitches=camX.map((x,i)=>{
  const sx=x+(i?.258:-.258),z=trialZ+.306;
  box(rail,sx,1.473,z,.122,.103,.057);
  box(frame,sx,1.476,z+.035,.093,.076,.022);
  const a=new T.Group();a.name='lab02-lamp-switch-'+i;a.position.set(sx,1.475,z+.049);root.add(a);
  const lever=new T.Mesh(boxGeo,rubber);lever.scale.set(.061,.067,.033);a.add(lever);
  const lit=new T.Mesh(boxGeo,i?darkMat:lampMat);lit.scale.set(.029,.012,.014);lit.position.set(0,.019,.019);a.add(lit);
  return a;
 });
 // Etched plate on the front of the instrument, readable at touch distance.
 const chamberID=cv(512,68), chamberPen=chamberID.getContext('2d');
 chamberPen.fillStyle='#142328';chamberPen.fillRect(0,0,512,68);
 chamberPen.fillStyle='#9dc8b3';chamberPen.font='bold 29px monospace';chamberPen.fillText('01 / СВЕТ',28,44);
 chamberPen.fillStyle=labPalette.secondaryText;chamberPen.fillText('02 / ТЕМНОТА',268,44);
 const chamberIDMat=keep(new T.MeshBasicMaterial({map:texture(chamberID),toneMapped:false}));
 for(const [i,x] of camX.entries()){
  const labelTex=keep(chamberIDMat.map.clone());labelTex.repeat.set(.5,1);labelTex.offset.x=i*.5;labelTex.needsUpdate=true;
  const labelMat=keep(chamberIDMat.clone());labelMat.map=labelTex;
  plane('lab02-chamber-id-'+i,labelMat,x,1.109,trialZ+.284,.44,.066);
 }
 // Put the working demonstration on the actual interactive foreground bench.
 const mixX=4.90,mixZ=21.93,fromX=mixX-.516,toX=mixX+.516,vesselBottom=1.092;
 const settledMat=mat(labPalette.referenceSand,.67,.04,.16),waterCloud=mat(labPalette.referenceSuspension,.41,.05,.22),
       waterClear=mat(0x3e9094,.25,.10,.34),coat=mat(0x456367,.40,.44);
 // Physical glazed fronts over the liquid, with opaque supports and no refraction pass.
 const tallGlass=keep(new T.MeshPhysicalMaterial({color:0xa8e4ed,roughness:.19,metalness:0,transparent:true,opacity:.17,depthWrite:false,clearcoat:.72,clearcoatRoughness:.20,side:T.FrontSide}));
 waterClear.transparent=true;waterClear.opacity=.52;waterClear.depthWrite=false;
 const menisci=keep(new T.MeshBasicMaterial({color:0x8ddedf,transparent:true,opacity:.66,depthWrite:false,toneMapped:false}));
 const liquidLip=keep(new T.TorusGeometry(1,.044,6,26));
 const filterCone=keep(new T.CylinderGeometry(.201,.057,.225,26,1,true));
 function liquid(name,x,y,h,r,m,z=mixZ){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);root.add(g);
  const o=new T.Mesh(stock,m);o.position.y=h*.5;o.scale.set(r,h,r);if(m.transparent)o.renderOrder=2;g.add(o);
  if(name!=='lab02-filter-residue'){
   const edge=new T.Mesh(liquidLip,menisci);edge.position.y=h;edge.rotation.x=-Math.PI/2;edge.scale.setScalar(r*.981);edge.renderOrder=4;g.add(edge);
  }
  return g;
 }
 // Two travelling highlights on the instrument glass follow the actual viewing angle.
 tallGlass.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',[
   'float rim189=1.-abs(dot(normalize(normal),normalize(vViewPosition)));',
   'float glint189=pow(max(0.,dot(reflect(-normalize(vViewPosition),normal),normalize(vec3(-.72,.31,.75)))),44.);',
   'gl_FragColor.rgb+=vec3(.69,.86,1.)*(glint189+rim189*rim189*.52);',
   'gl_FragColor.a=min(.77,gl_FragColor.a+.36*rim189*rim189+.46*glint189);',
   '#include <tonemapping_fragment>'].join('\n'));
 };
 const mixTopGeo=keep(host.EdenShipFinish?.beveledBox(T,1.68,.059,.685,.013)??new T.BoxGeometry(1.68,.059,.685));
 batch(mixTopGeo,rail,mixX,1.041,mixZ,1,1,1);
 // Layered gasket and brushed folded lip beneath the clear worktop.
 batch(instrumentCase,enamel2,mixX,.993,mixZ+.295,1.64,.073,.105);
 box(brushed,mixX,1.020,mixZ+.354,1.601,.025,.014);
 box(rubber,mixX,.984,mixZ+.359,1.558,.016,.012);
 for(const side of [-1,1]){
  box(brushed,mixX+side*.749,1.060,mixZ+.274,.136,.014,.101);
  batch(stock,frame,mixX+side*.742,1.069,mixZ+.282,.012,.010,.012);
  for(let i=0;i<6;i++)box(rail,mixX+side*.791,.917,mixZ+.186-i*.061,.014,.018,.040);
 }
 box(frame,mixX,1.071,mixZ+.312,1.63,.023,.042);
 box(rubber,mixX,1.374,mixZ-.336,1.60,.62,.045);
 box(rail,mixX,1.370,mixZ-.316,1.57,.601,.018);
 for(const side of [-1,1])box(frame,mixX+side*.787,1.380,mixZ-.291,.035,.614,.036);
 for(const side of [-1,1]){box(frame,mixX+side*.799,1.068,mixZ,.046,.023,.592);box(copper,mixX+side*.705,1.073,mixZ-.283,.064,.017,.041);}
 // Working deck: recessed spill tray and two removable vessel holders.
 box(rubber,mixX,1.071,mixZ,1.54,.013,.580);
 box(enamel2,mixX,1.079,mixZ,1.50,.009,.535);
 for(const side of [-1,1]){
  box(brushed,mixX+side*.748,1.091,mixZ,.022,.018,.559);
  box(rail,mixX+side*.729,1.087,mixZ,.015,.013,.530);
  for(const z of [-.224,.221]){
   batch(stock,frame,mixX+side*.706,1.088,mixZ+z,.013,.016,.013);
  }
  for(const t of [-1,0,1])box(rubber,mixX+side*.495+t*.037,1.086,mixZ-.22,.017,.007,.072);
 }
 // Machined bowl seats and a grated drain positioned below the moving glass.
 const bowl=keep(new T.LatheGeometry([[.151,1.094],[.159,1.092],[.166,1.098],[.172,1.109],[.179,1.111],[.182,1.107],[.182,1.09]].map(v=>new T.Vector2(...v)),48));
 for(const x of [fromX,toX]){
  batch(bowl,frame,x,0,mixZ,1,1,1);
  for(let j=0;j<24;j++){
   const a=j*Math.PI/12;
   box(rubber,x+.175*Math.cos(a),1.11,mixZ+.175*Math.sin(a),.011,.003,.006,0,-a);
  }
  for(const z of [-.228,.228])for(let n=-4;n<=4;n++){
   box(rubber,x+.028*n,1.084,mixZ+z,.011,.003,.048);
  }
 }
 const rails=fix.ring(.364,.215,.014,.042,.016);
 batch(rails,fix.rim,mixX,1.177,mixZ+.256,1,1,1);
 const pivotWater=new T.Group();pivotWater.name='lab02-water-flask';root.add(pivotWater);
 // Follow a cross-section up the outer wall and back down the inner one.
 // Keep the mouth open and the interior at least as wide as the simulated fluid.
 const profile=[[0,0],[.103,0],[.107,.018],[.106,.054],[.096,.088],[.042,.239],[.035,.273],[.035,.319],[.045,.326],[.043,.338]];
 const inner=[[.031,.338],[.029,.326],[.029,.273],[.036,.239],[.089,.088],[.101,.054],[.100,.026],[.093,.012],[0,.012]];
 const vessel=keep(new T.LatheGeometry([...profile,...inner].map(([r,y])=>new T.Vector2(r,y)),36));
 const flaskWall=new T.Mesh(vessel,tallGlass);flaskWall.name='lab02-water-glass-wall';flaskWall.renderOrder=3;pivotWater.add(flaskWall);
 const flaskRim=new T.Mesh(liquidLip,menisci);flaskRim.name='lab02-flask-lip';flaskRim.position.y=.332;flaskRim.rotation.x=-Math.PI*.5;flaskRim.scale.setScalar(.040);flaskRim.renderOrder=4;pivotWater.add(flaskRim);
 // A rolled glass thread stays attached to the neck during pouring.
 const threadPts=Array.from({length:61},(_,i)=>new T.Vector3(.0358*Math.sin(i*.27),.282+.033*i/60,.0358*Math.cos(i*.27)));
 const thread=new T.Mesh(keep(new T.TubeGeometry(new T.CatmullRomCurve3(threadPts),60,.00145,5)),tallGlass);
 thread.name='lab02-neck-thread';thread.renderOrder=4;pivotWater.add(thread);
 // Etch calibrated height marks along the outer contour, all moving with the flask.
 const markVerts=[],bandSpan=.26;
 for(let j=0;j<7;j++){
  const y=.046+.021*j;
  const hi=profile.findIndex(p=>p[1]>=y);
  const a=profile[hi-1],b=profile[hi];
  const r=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+.0018;
  const span=j%2===0?bandSpan:.158;
  for(let i=0;i<4;i++)for(const pin of [i,i+1]){
   const u=-.11+span*pin/4;markVerts.push(r*Math.sin(u),y,r*Math.cos(u));
  }
 }
 const etched=keep(new T.BufferGeometry());
 etched.setAttribute('position',new T.Float32BufferAttribute(markVerts,3));
 const etchedInk=keep(new T.LineBasicMaterial({color:0xbce0e2,transparent:true,opacity:.83,depthWrite:false,toneMapped:false}));
 const ticks=new T.LineSegments(etched,etchedInk);ticks.name='lab02-water-flask-graduations';ticks.renderOrder=5;pivotWater.add(ticks);
 // A parked service cap is seated in a shallow holder; no invisible lid
 // crosses the transfer stream or changes the existing reach/pour action.
 const capX=mixX+.439,capZ=mixZ+.227;
 batch(stock,rubber,capX,1.088,capZ,.069,.014,.069);
 batch(stock,frame,capX,1.111,capZ,.047,.031,.047);
 const capBody=new T.Group();capBody.name='lab02-water-parked-cap';capBody.position.set(capX,1.111,capZ);root.add(capBody);
 for(let j=0;j<10;j++){
  const u=j*Math.PI/5;box(rubber,capX+.041*Math.cos(u),1.111,capZ+.041*Math.sin(u),.012,.022,.009,0,-u);
 }
 // Clip the interior of a lathed vessel against a gravity-aligned surface.
 // This keeps the liquid in the *moving* glass while its free surface levels itself.
 function vesselFluid(name,parent,ringProfile,material){
  const sections=24,faces=[],rings=ringProfile.map(([r,y])=>Array.from({length:sections},(_,i)=>{
   const a=i/sections*Math.PI*2;return [r*Math.cos(a),y,r*Math.sin(a)];
  }));
  for(let j=1;j<rings.length;j++)for(let i=0;i<sections;i++){
   const k=(i+1)%sections;faces.push([rings[j-1][k],rings[j-1][i],rings[j][i],rings[j][k]]);
  }
  faces.push(rings[0],rings.at(-1).slice().reverse());
  // Midpoint integration over the circular cross sections; solve for the plane
  // offset that holds the requested volume even when the neck points sideways.
  const beds=[];
  for(let j=1;j<ringProfile.length;j++){
   const [r0,y0]=ringProfile[j-1],[r1,y1]=ringProfile[j];
   if(y1-y0<.0001)continue;
   const n=Math.max(2,Math.ceil((y1-y0)*82));
   for(let i=0;i<n;i++){const f=(i+.5)/n,r=r0+(r1-r0)*f;beds.push([r,y0+(y1-y0)*f,r*r*(y1-y0)/n]);}
  }
  const geo=keep(new T.BufferGeometry()),verts=new T.BufferAttribute(new Float32Array(6144),3),norms=new T.BufferAttribute(new Float32Array(6144),3);
  verts.setUsage(T.DynamicDrawUsage);norms.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',verts);geo.setAttribute('normal',norms);
  const local=keep(material.clone());local.side=T.DoubleSide;
  const skin=keep(material.clone());skin.roughness=.19;skin.side=T.DoubleSide;skin.color.lerp(new T.Color(0x9bd6d4),.30);
  const mesh=new T.Mesh(geo,[local,skin]);mesh.name=name;mesh.frustumCulled=false;if(material.transparent)mesh.renderOrder=2;parent.add(mesh);
  const bottom=ringProfile[0][1],top=ringProfile.at(-1)[1];
  const projected=new Float64Array(beds.length*3);
  let prevA=Infinity,prevP=Infinity,prevH=Infinity;
  function set(height,angle,pitch=0){
   const h=Math.min(top,Math.max(bottom,height));
   mesh.visible=h>bottom+.003;
   if(!mesh.visible)return;
   if(Math.abs(prevA-angle)<.0017&&Math.abs(prevP-pitch)<.0017&&Math.abs(prevH-h)<.0008)return;
   prevA=angle;prevP=pitch;prevH=h;
   const pc=Math.cos(pitch),nx=Math.sin(angle)*pc,ny=Math.cos(angle)*pc,nz=-Math.sin(pitch);
   const radial=Math.hypot(nx,nz);
   let level=h;
   if(radial>.001||ny<0){
    // Project once per tilt rather than recomputing each slice for every volume probe.
    let target=0;
    for(let i=0;i<beds.length;i++){
     const [r,y,v]=beds[i],span=radial*r,o=i*3;
     projected[o]=ny*y;projected[o+1]=span;projected[o+2]=v;
     if(y<h)target+=v;
    }
    let lo=-.48,hi=.52;
    for(let i=0;i<14;i++){
     const mid=(lo+hi)*.5;let sum=0;
     for(let j=0;j<projected.length;j+=3){
      const offset=mid-projected[j],span=projected[j+1],v=projected[j+2];
      if(offset>=span){sum+=v;continue;}
      if(offset<=-span)continue;
      const q=offset/span;sum+=v*(.5+(Math.asin(q)+q*Math.sqrt(1-q*q))/Math.PI);
     }
     if(sum<target)lo=mid;else hi=mid;
    }
    level=(lo+hi)*.5;
   }
   let n=0;
   const cap=[], distance=p=>p[0]*nx+p[1]*ny+p[2]*nz-level;
   function tri(a,b,c,capFace=false){
    const u0=b[0]-a[0],u1=b[1]-a[1],u2=b[2]-a[2],v0=c[0]-a[0],v1=c[1]-a[1],v2=c[2]-a[2];
    let x=u1*v2-u2*v1,y=u2*v0-u0*v2,z=u0*v1-u1*v0;
    const l=Math.hypot(x,y,z)||1;
    if(capFace){x=nx;y=ny;z=nz;}else{x/=l;y/=l;z/=l;}
    for(const q of [a,b,c]){verts.setXYZ(n,...q);norms.setXYZ(n++,x,y,z);}
   }
   for(const face of faces){
    const wet=[];
    let a=face.at(-1),d=distance(a);
    for(const q of face){
     const s=distance(q);
     if((d<=0)!==(s<=0)){
      const f=d/(d-s),p=[a[0]+(q[0]-a[0])*f,a[1]+(q[1]-a[1])*f,a[2]+(q[2]-a[2])*f];
      wet.push(p);cap.push(p);
     }
     if(s<=0)wet.push(q);
     a=q;d=s;
    }
    for(let i=2;i<wet.length;i++)tri(wet[0],wet[i-1],wet[i]);
   }
   const sideCount=n;
   if(cap.length>=3){
    const center=cap.reduce((o,p)=>{o[0]+=p[0]/cap.length;o[1]+=p[1]/cap.length;o[2]+=p[2]/cap.length;return o;},[0,0,0]);
    const len=Math.hypot(nx,ny)||1;
    const turn=p=>{
     const x=p[0]-center[0],y=p[1]-center[1],z=p[2]-center[2];
     return Math.atan2(z*len-(x*nx+y*ny)*nz/len,(x*ny-y*nx)/len);
    };
    cap.sort((a,b)=>turn(b)-turn(a));
    for(let i=0;i<cap.length;i++)tri(center,cap[i],cap[(i+1)%cap.length],true);
   }
   geo.clearGroups();geo.addGroup(0,sideCount,0);geo.addGroup(sideCount,n-sideCount,1);
   geo.setDrawRange(0,n);verts.needsUpdate=norms.needsUpdate=true;
   mesh.userData.surface={angle,pitch,level,requestedHeight:h,sideCount,vertices:n};
  }
  return {mesh,set};
 }
 const pouredWater=vesselFluid('lab02-gravity-water',pivotWater,donorProfile,waterClear);
 const lowerLip=new T.Mesh(liquidLip,menisci);lowerLip.rotation.x=-Math.PI/2;lowerLip.position.y=.018;lowerLip.scale.setScalar(.103);pivotWater.add(lowerLip);
 const pourSource=new T.Group();pourSource.name='lab02-filter-vessel';root.add(pourSource);
 const sourceFluid=vesselFluid('lab02-gravity-mixture',pourSource,[[.136,.01],[.143,.031],[.143,.347]],waterCloud);
 const jetUp=new T.Vector3(0,1,0),jetStart=new T.Vector3(),jetEnd=new T.Vector3(),jetDir=new T.Vector3(),prev=new T.Vector3(),next=new T.Vector3();
 const jets=Array.from({length:4},(_,i)=>{const jet=new T.Mesh(stock,waterClear);jet.name='lab02-pour-jet-'+i;jet.visible=false;root.add(jet);return jet;});

 // Follow the vessel's own transform: graduations must tilt with it, not
 // stay floating upright on the bench. One shared curved, transparent print.
 const scaleCanvas=cv(128,192),scaleInk=scaleCanvas.getContext('2d');
 for(let i=0;i<9;i++){
  const y=170-17*i,isMajor=i%2===0;
  scaleInk.fillStyle=isMajor?'#dcefee':'#adc7c9';
  scaleInk.fillRect(61,y,isMajor?54:36,isMajor?3:2);
 }
 const scaleMaterial=keep(new T.MeshBasicMaterial({map:texture(scaleCanvas),transparent:true,depthWrite:false,toneMapped:false}));
 const scaleGeometry=keep(new T.CylinderGeometry(.1545,.1545,.232,8,1,true,-.32,.64));
 for(const x of [fromX,toX]){
  batch(stock,rubber,x,1.077,mixZ,.202,.031,.202);
  batch(stock,frame,x,1.087,mixZ,.181,.024,.181);
  const moving=x===fromX,g=moving?pourSource:root;
  const wall=new T.Mesh(glassGeo,tallGlass);wall.name=moving?'lab02-mixture-glass-wall':'lab02-receiver-glass-wall';wall.renderOrder=3;wall.position.set(moving?0:x,moving?.183:1.275,moving?0:mixZ);wall.scale.set(.153,.373,.153);g.add(wall);
  for(const y of [1.119,1.440]){const rim=new T.Mesh(liquidLip,y>1.3?menisci:frame);rim.position.set(moving?0:x,moving?y-vesselBottom:y,moving?0:mixZ);rim.rotation.x=-Math.PI/2;rim.scale.setScalar(.154);if(y>1.3)rim.renderOrder=4;g.add(rim);}
  const printedScale=new T.Mesh(scaleGeometry,scaleMaterial);
  printedScale.name=moving?'lab02-mixture-graduations':'lab02-receiver-graduations';
  printedScale.position.set(moving?0:x,moving?.165:vesselBottom+.165,moving?0:mixZ);
  printedScale.renderOrder=4;g.add(printedScale);
 }
 const intake=liquid('lab02-unfiltered-mixture',fromX,vesselBottom,.176,.141,waterCloud);
 const diluted=liquid('lab02-diluted-level',fromX,vesselBottom,fullMixture,.141,waterCloud);
 const filtrate=liquid('lab02-filtered-water',toX,vesselBottom,.207,.141,waterClear);
 // The sediment remains on the paper, not in the receiving vessel.
 const residue=liquid('lab02-filter-residue',mixX,1.633,.036,.101,settledMat);
 const sandMat=mat(0xbb8b57,.75,.03,.20),sandGeo=keep(new T.IcosahedronGeometry(1,0));
 for(const [container,base] of [[intake,.16],[diluted,.268],[residue,.031]]){
  const grains=keep(new T.InstancedMesh(sandGeo,sandMat,22));grains.frustumCulled=false;
  for(let j=0;j<22;j++){
   const a=j*2.39996,r=(container===residue?.087:.126)*Math.sqrt((j+.5)/22),s=.0035+(j%5)*.0015;
   tmp.position.set(Math.sin(a)*r,base+(container===residue?j%3*.009:-(j%5)*.017),Math.cos(a)*r);tmp.rotation.set(a,a*.81,0);tmp.scale.set(s*1.6,s,s*1.1);tmp.updateMatrix();grains.setMatrixAt(j,tmp.matrix);
  }
  container.add(grains);
 }
 const paper=keep(porcelain.clone());paper.side=T.DoubleSide;
 const funnel=new T.Mesh(filterCone,tallGlass);funnel.renderOrder=3;funnel.position.set(mixX,1.612,mixZ);root.add(funnel);
 // Pleated fibre follows the cone, and the folds taper towards the spout.
 const linerGeo=keep(new T.CylinderGeometry(.131,.052,.132,96,4,true));
 const pleat=linerGeo.attributes.position;
 for(let j=0;j<pleat.count;j++){
  const u=linerGeo.attributes.uv.getY(j),a=(j%97)*Math.PI*.5;
  const r=1+u*(.038*Math.sin(a)+.008*Math.sin(a*.25));
  pleat.setXYZ(j,pleat.getX(j)*r,pleat.getY(j)+u*.002*Math.sin(a*.25),pleat.getZ(j)*r);
 }
 linerGeo.computeVertexNormals();
 const pulp=cv(128,128),fiber=pulp.getContext('2d'),noisePaper=random(1176);
 fiber.fillStyle='#cecabb';fiber.fillRect(0,0,128,128);
 for(let i=0;i<2000;i++){
  fiber.fillStyle=i%2?'#736f6429':'#ffffff53';fiber.fillRect(noisePaper()*128,noisePaper()*128,noisePaper()*4+.6,.75);
 }
 paper.map=texture(pulp);paper.bumpMap=paper.map;paper.bumpScale=.0006;paper.roughness=.91;
 const liner=new T.Mesh(linerGeo,paper);liner.name='lab02-filter-paper';liner.position.set(mixX,1.571,mixZ);root.add(liner);
 for(const [y,r,m] of [[1.725,.207,frame],[1.55,.105,coat],[1.499,.066,copper]]){
  const ring=new T.Mesh(liquidLip,m);ring.position.set(mixX,y,mixZ);ring.rotation.x=-Math.PI/2;ring.scale.setScalar(r);root.add(ring);
 }
 for(const s of [-1,1]){
  batch(stock,frame,mixX+s*.234,1.343,mixZ-.15,.026,.566,.026);
  for(const y of [1.124,1.552,1.615]){
   batch(stock,rubber,mixX+s*.234,y,mixZ-.15,.041,.045,.041);
   batch(stock,brushed,mixX+s*.234,y+.004,mixZ-.15,.043,.019,.043);
   batch(screwHead,frame,mixX+s*.234,y,mixZ-.102,.018,.022,.018,Math.PI/2);
  }
  box(rail,mixX+s*.153,1.605,mixZ-.107,.159,.048,.12);
 }
 const pipePts=[[mixX,1.498,mixZ],[mixX,1.405,mixZ-.123],[mixX+.255,1.421,mixZ-.193],[toX,1.541,mixZ-.11],[toX,1.488,mixZ]];
 railCurve(pipePts,.029,coat);
 const clampGeo=keep(new T.TorusGeometry(.030,.005,6,16));
 const curve195=new T.CatmullRomCurve3(pipePts.map(v=>new T.Vector3(...v)));
 for(const t of [.095,.115,.295,.32,.705,.73,.904,.923]){
  const p=curve195.getPointAt(t),r=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),curve195.getTangentAt(t)));
  batch(clampGeo,frame,p.x,p.y,p.z,1,1,1,r.x,r.y,r.z);
 }
 box(rail,mixX,1.18,mixZ+.229,.317,.197,.052);
 box(filterMat,mixX,1.225,mixZ+.259,.236,.026,.014);
 for(let i=0;i<4;i++)box(frame,mixX-.077+i*.052,1.15,mixZ+.259,.026,.031,.014);
 // The status pips mirror the simulated sequence without adding point lights.
 const chemistryPips=Array.from({length:3},(_,i)=>{
  const m=keep(new T.MeshBasicMaterial({color:0x26373e,toneMapped:false}));
  const x=mixX+(i-1)*.067;
  box(rail,x,1.126,mixZ+.269,.050,.020,.022);
  const lens=plane('lab02-chemistry-pip-'+i,m,x,1.126,mixZ+.281,.038,.010);
  return lens;
 });
 let lastPips='';
 function updateChemistryPips(water,filtered,operation,addProgress,filterProgress){
  const flags=chemistryIndicatorStates(water,filtered,operation,addProgress,filterProgress);
  const key=quality+':'+flags.join(',');
  if(key===lastPips)return;
  for(const [i,lens] of chemistryPips.entries()){
   const [tone,width]=indicatorProfile(quality,flags[i]);
   lens.material.color.setHex(tone);lens.scale.x=.038*width;lens.userData.stage=flags[i];
  }
  lastPips=key;
 }
 const stream=new T.Mesh(stock,waterClear);
 stream.name='lab02-filter-flow';stream.position.set(toX,1.380,mixZ);stream.scale.set(.009,.211,.009);root.add(stream);stream.visible=false;
 const strip=cv(512,80),legend=strip.getContext('2d');
 legend.fillStyle='#061d24';legend.fillRect(0,0,512,80);legend.font='bold 22px sans-serif';legend.fillStyle=labPalette.secondaryText;
 legend.fillText('01 СМЕСЬ',27,48);legend.fillStyle='#cbe0dc';legend.fillText('ФИЛЬТР',216,48);legend.fillStyle='#8cd8dc';legend.fillText('02 ВЫХОД',365,48);
 plane('lab02-filter-legend',keep(new T.MeshBasicMaterial({map:texture(strip),toneMapped:false})),mixX,.998,mixZ+.397,1.61,.09);
 const filterFX=keep(sampleMat.clone());
 filterFX.blending=T.NormalBlending;
 filterFX.fragmentShader=`varying vec2 p;uniform float phase;void main(){
 float row=smoothstep(.71,.74,p.y)*(1.-smoothstep(.74,.77,p.y));
 float m=smoothstep(.022,.035,p.x)*(1.-smoothstep(.949,.975,p.x));
 float beam=exp(-abs(fract(p.x-phase+.5)-.5)*12.);
 gl_FragColor=vec4(.98,.70,.38,m*row*(.15+.62*beam));}`;
 const activityStrip=plane('lab02-filter-screen-activity',filterFX,filterMount.x,filterMount.y,filterMount.z+.084,filterMount.w-.12,filterMount.h-.063);
 activityStrip.visible=false;
 const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
 const wave189=keep(new T.MeshBasicMaterial({color:0xc9f2ff,transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending}));
 const ripples189=new T.InstancedMesh(liquidLip,wave189,3);ripples189.name='eden-transfer-waves';ripples189.frustumCulled=false;ripples189.visible=false;ripples189.renderOrder=5;root.add(ripples189);
 let lastDrop189=-9999;
 const splashMaterial=keep(menisci.clone());
 const splash=keep(new T.InstancedMesh(keep(new T.SphereGeometry(1,6,4)),splashMaterial,10));
 const dropletTint=new T.Color(0xffffff);
 for(let i=0;i<10;i++)splash.setColorAt(i,dropletTint);
 splash.name='lab02-liquid-impact';splash.frustumCulled=false;splash.renderOrder=5;splash.visible=false;root.add(splash);
 let effectTime=0;
 const drawJet=(container,mouth,x,y,z,strength)=>{
  const run=strength>.008;
  jets.forEach(j=>j.visible=run);
  splash.visible=run&&!still&&quality!=='low';
  if(!run)return;
  if(splash.visible){
   for(let i=0;i<10;i++){
    const u=(effectTime*.0029+i*.618)%1,theta=i*2.39996,r=.018+.073*u;
    const size=.006*Math.sqrt(Math.max(0,1-u))*Math.max(.15,strength);
    tmp.position.set(x+Math.cos(theta)*r,y+.12*u*(1-u),z+Math.sin(theta)*r);
    tmp.rotation.set(0,0,0);tmp.scale.set(size,size*(1+u),size);tmp.updateMatrix();splash.setMatrixAt(i,tmp.matrix);
   }
   splash.instanceMatrix.needsUpdate=true;
  }
  container.updateMatrixWorld(true);jetStart.copy(container.localToWorld(mouth));jetEnd.set(x,y,z);prev.copy(jetStart);
  for(let i=0;i<jets.length;i++){
   const a=(i+1)/jets.length;next.copy(jetStart).lerp(jetEnd,a);next.y+=.074*a*(1-a);
   const j=jets[i];jetDir.subVectors(next,prev);
   j.position.copy(prev).addScaledVector(jetDir,.5);j.quaternion.setFromUnitVectors(jetUp,jetDir.normalize());
   const radius=.014*(1-.44*a)*Math.max(.09,strength);
   j.scale.set(radius,prev.distanceTo(next)+.008,radius);prev.copy(next);
  }
 };
 const fill=(group,h,reference)=>{
  const body=group.children[0],rim=group.children[1];body.scale.y=h;body.position.y=h*.5;if(rim)rim.position.y=h;
  const particles=group.children[2];if(particles)particles.position.y=h-reference;
 };
 const pourMouth=new T.Vector3(),filterMouth=new T.Vector3();
 const graspLocal=new T.Vector3(),graspWorld=new T.Vector3(),sleeveBase=new T.Vector3(),sleeveDir=new T.Vector3();
 const elbow=new T.Vector3(),axisX=new T.Vector3(),axisY=new T.Vector3(),axisZ=new T.Vector3(),bendOffset=new T.Vector3();
 const frameBasis=new T.Matrix4(),handOffset=new T.Vector3();
 const hold=new T.Group();hold.name='lab02-grip-glove';hold.visible=false;root.add(hold);
 const cloth=mat(0x243139,.84,.04,.034),knuckle=mat(0x40525b,.54,.24,.082);
 const shoulderPlate=mat(0x40525b,.48,.28,.072),forePlate=mat(0x40525b,.43,.32,.086);
 const padEdge=mat(0x657785,.52,.33,.041),gloveSeam=mat(0x738a91,.75,.14,.037);
 const soft=keep(new T.SphereGeometry(1,14,9));
 const sleeveG=keep(new T.LatheGeometry([
  [.067,-.5],[.103,-.42],[.112,-.23],[.097,.05],[.075,.30],[.064,.46],[.052,.5]
 ].map(([r,y])=>new T.Vector2(r,y)),16));
 const upperG=keep(new T.LatheGeometry([
  [.074,-.5],[.132,-.46],[.139,-.24],[.123,.07],[.103,.36],[.090,.5]
 ].map(([r,y])=>new T.Vector2(r,y)),16));
 const knit=cv(96,96),kg=knit.getContext('2d');
 kg.fillStyle='#c1c6c7';kg.fillRect(0,0,96,96);
 for(let i=0;i<96;i+=4){kg.fillStyle=i%8?'#dce1e0':'#a7acaf';kg.fillRect(0,i,96,1);kg.fillRect(i,0,1,96);}
 const knitMap=texture(knit);knitMap.wrapS=knitMap.wrapT=T.RepeatWrapping;knitMap.repeat.set(3,3);cloth.map=knitMap;
 function glovePart(geo,material,x,y,z,w,h,d,parent=hold){
  const o=new T.Mesh(geo,material);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
 }
 const arm=glovePart(sleeveG,cloth,0,0,0,1,1,1,root),upper=glovePart(upperG,cloth,0,0,0,1,1,1,root);
 const fore=new T.Group(),upperCover=new T.Group();fore.name='lab02-suit-bracer';upperCover.name='lab02-suit-elbow';root.add(fore,upperCover);
 arm.name='lab02-suit-forearm';upper.name='lab02-suit-upper-arm';
 const cuff=glovePart(stock,knuckle,0,.187,0,.075,.061,.071,fore);
 cuff.name='lab02-suit-gauntlet-cuff';
 glovePart(stock,rubber,0,.225,0,.068,.018,.065,fore);
 glovePart(stock,padEdge,0,.149,0,.078,.016,.075,fore);
 // Bracer has a broad chromatic plate and softer black bellows underneath.
 const shellPad=glovePart(instrumentCase,forePlate,0,.026,.076,.162,.204,.044,fore);
 shellPad.name='lab02-suit-forearm-plate';
 glovePart(instrumentCase,forePlate,0,-.116,.101,.179,.104,.038,fore);
 glovePart(instrumentCase,padEdge,0,-.041,.103,.119,.021,.015,fore);
 for(const side of [-1,1]){
  const raillet=glovePart(instrumentCase,padEdge,side*.075,-.015,.070,.034,.227,.029,fore);raillet.rotation.y=side*.39;
  for(const y of [.072,-.113])glovePart(stock,frame,side*.055,y,.106,.009,.009,.009,fore).rotation.x=Math.PI/2;
 }
 for(let i=0;i<3;i++)glovePart(stock,rubber,0,-.194+i*.019,0,.092-i*.004,.009,.093,fore);
 const foreLamp=mat(0x8ddcef,.27,.12,.55);
 const emblem=glovePart(boxGeo,foreLamp,0,.101,.107,.079,.016,.013,fore);
 emblem.name='lab02-suit-wrist-light';
 glovePart(soft,rubber,0,.149,0,.109,.115,.098,upperCover);
 glovePart(instrumentCase,shoulderPlate,0,.124,.091,.171,.171,.067,upperCover);
 glovePart(instrumentCase,shoulderPlate,0,-.030,.122,.184,.151,.049,upperCover);
 glovePart(boxGeo,padEdge,0,.196,.137,.116,.017,.019,upperCover);
 hold.visible=arm.visible=upper.visible=fore.visible=upperCover.visible=false;
 glovePart(soft,cloth,.039,-.021,.010,.082,.062,.047);
 glovePart(instrumentCase,knuckle,.051,-.017,.049,.103,.070,.034);
 const fingers=[];
 for(let i=0;i<4;i++){
  const f=glovePart(soft,cloth,-.004,.022-i*.021,-.015,.054-i*.004,.012,.024);
  const tip=glovePart(soft,cloth,-.038,.022-i*.021,-.021,.020-i*.001,.010,.013);
  const pad=glovePart(instrumentCase,knuckle,.007,.022-i*.021,.003,.027,.014,.013);
  fingers.push({f,tip,pad});f.rotation.y=.27+i*.09;
  glovePart(boxGeo,gloveSeam,.015,.022-i*.021,.004,.024,.004,.010);
 }
 glovePart(soft,cloth,.002,-.063,.033,.049,.017,.018).rotation.z=.34;
 const suitPlate=glovePart(instrumentCase,knuckle,.055,-.017,.068,.064,.043,.009);
 const badgeMat=keep(green.clone());
 const wristBadge=glovePart(boxGeo,badgeMat,.061,-.045,.073,.023,.017,.009);
 const suitedCuff=keep(knuckle.clone());cuff.material=suitedCuff;
 const fieldBook=new T.Group();fieldBook.name='lab02-field-notebook';fieldBook.visible=false;root.add(fieldBook);
 const cover=mat(0x302a1e,.80,.10,.045),paperMat=mat(0xbab693,.79,.02,.22),ink=mat(0x203b43,.91,0,.12);
 glovePart(boxGeo,cover,0,0,0,.477,.027,.325,fieldBook);
 for(const s of [-1,1]){
  const page=glovePart(boxGeo,paperMat,s*.118,.018,0,.230,.010,.30,fieldBook);page.rotation.z=s*.038;
  for(let i=0;i<6;i++)glovePart(boxGeo,frame,s*.115,.024,-.105+i*.041,.193,.0011,.0017,fieldBook);
 }
 const fold=glovePart(stock,rubber,0,.025,0,.010,.301,.010,fieldBook);fold.rotation.x=Math.PI/2;
 for(const side of [-1,1]){
  glovePart(boxGeo,rail,side*.223,.002,0,.016,.023,.324,fieldBook);
  for(const end of [-1,1])glovePart(boxGeo,frame,side*.208,.020,end*.147,.035,.012,.026,fieldBook);
 }
 for(let j=0;j<5;j++)glovePart(stock,frame,0,.034,-.111+j*.055,.010,.019,.010,fieldBook);

 const strokePoints=Array.from({length:34},(_,i)=>{
  const a=i/33;return new T.Vector3(.028+.159*a,.032,-.062+.011*Math.sin(i*.68)+.004*Math.sin(i*2.15));
 });
 const inkCurve=keep(new T.TubeGeometry(new T.CatmullRomCurve3(strokePoints),33,.0037,4,false));
 const stroke=new T.Mesh(inkCurve,ink);stroke.name='lab02-pen-stroke';fieldBook.add(stroke);
 const pen=new T.Group();pen.name='lab02-writing-pen';fieldBook.add(pen);
 glovePart(stock,frame,.022,.061,.012,.009,.112,.009,pen).rotation.z=-.42;
 glovePart(stock,rubber,.006,.020,.003,.007,.035,.007,pen).rotation.z=-.42;
 const handPoint=new T.Vector3();
 const materialFinish={shade:null,base:null,accent:null,lit:null};
 function gripAt(work,camera,part,point,amount,angle=0,fromRight=false,pitch=0){
  hold.visible=arm.visible=upper.visible=fore.visible=upperCover.visible=!still&&!!work.open&&!!camera?.localToWorld&&amount>.055;
  if(!hold.visible)return;
  part.updateMatrixWorld(true);graspWorld.copy(part.localToWorld(point));hold.rotation.set(pitch,0,angle);
  const suit=work.armor,base=suit?.[1]??0x40525b,accent=suit?.[2]??0x8ddcef;
  const shade=work.armorShade,lit=!!suit&&work.illuminate!==false;
  if(materialFinish.shade!==shade||materialFinish.base!==base||materialFinish.accent!==accent||materialFinish.lit!==lit||shade&&forePlate.map!==shade.map){
  Object.assign(materialFinish,{shade,base,accent,lit});
  for(const [m,trim] of [[forePlate,1],[shoulderPlate,.86]]){
   if(shade){
    m.color.copy(shade.color).multiplyScalar(trim);m.emissive.copy(shade.emissive);
    m.roughness=shade.roughness;m.metalness=shade.metalness;
    if(m.map!==shade.map||m.bumpMap!==shade.bumpMap){
     m.map=shade.map;m.bumpMap=shade.bumpMap;m.needsUpdate=true;
    }
    m.bumpScale=shade.bumpScale;
   }else{
    m.color.setHex(base).multiplyScalar(trim);m.emissive.setHex(base);
    if(m.map){m.map=m.bumpMap=null;m.needsUpdate=true;}
   }
  }
  knuckle.color.setHex(base).multiplyScalar(.78);
  suitedCuff.color.setHex(base).multiplyScalar(.92);suitedCuff.emissive.setHex(base);
  badgeMat.color.setHex(accent);badgeMat.emissive.setHex(accent);
  foreLamp.color.setHex(accent);foreLamp.emissive.setHex(accent);
  emblem.visible=wristBadge.visible=lit;
  }
  fore.userData.palette=suit?.[0]??null;fore.userData.finish=shade?.map?shade.map.id:null;
  for(let i=0;i<fingers.length;i++){
   const {f,tip,pad}=fingers[i],bend=.19+i*.069+ease((amount-.43-i*.052)/.36)*(.29+i*.045);
   f.rotation.y=bend;tip.rotation.y=bend+.36*amount;pad.rotation.y=bend*.52;
   tip.position.x=f.position.x-Math.cos(bend)*(.038-i*.002);
   tip.position.z=f.position.z+Math.sin(bend)*(.038-i*.002);
  }
  camera.updateMatrixWorld(true);sleeveBase.set(fromRight?.51:-.54,-.54,-.40);camera.localToWorld(sleeveBase);
  if(amount<1)graspWorld.lerp(sleeveBase,1-amount);
  hold.position.copy(graspWorld);
  const out=fromRight?1:-1, span=sleeveBase.distanceTo(graspWorld);
  bendOffset.set(out*.155,-.130,.066).applyQuaternion(camera.quaternion).multiplyScalar(ease(span/.65));
  elbow.copy(sleeveBase).lerp(graspWorld,.48).add(bendOffset);
  // Change the visible silhouette with two joined segments, not one thin rod.
  sleeveDir.subVectors(elbow,sleeveBase);upper.scale.y=sleeveDir.length()*1.14;
  upper.quaternion.setFromUnitVectors(jetUp,sleeveDir.normalize());upper.position.copy(sleeveBase).lerp(elbow,.51);
  upperCover.quaternion.copy(upper.quaternion);upperCover.position.copy(elbow).addScaledVector(sleeveDir,-.148);
  upperCover.scale.y=Math.max(.56,Math.min(1.13,upper.scale.y/.61));
  handOffset.copy(graspWorld);
  sleeveDir.subVectors(handOffset,elbow);
  arm.scale.y=Math.max(.005,sleeveDir.length()*1.02);
  axisY.copy(sleeveDir).normalize();
  axisZ.set(0,0,1).applyQuaternion(camera.quaternion);
  axisZ.addScaledVector(axisY,-axisZ.dot(axisY));
  if(axisZ.lengthSq()<.001){axisZ.set(0,1,0);axisZ.addScaledVector(axisY,-axisY.y);}
  axisZ.normalize();
  axisX.crossVectors(axisY,axisZ).normalize();axisZ.crossVectors(axisX,axisY);
  frameBasis.makeBasis(axisX,axisY,axisZ);
  arm.quaternion.setFromRotationMatrix(frameBasis);
  arm.position.copy(elbow).lerp(handOffset,.50);
  fore.quaternion.copy(arm.quaternion);
  fore.scale.y=Math.max(.39,Math.min(1.19,arm.scale.y/.61));
  // Reference the cuff to the wrist. Short reaches cannot slide the armor
  // past the fingers or cover the pen.
  fore.position.copy(handOffset).addScaledVector(axisY,-.225*fore.scale.y-.031);
 }
 function tactile(work,camera,k,ph){
  const n=k==='lightOn'?0:k==='darkOff'?1:-1;
  const book=k==='writeBio'||k==='writeChem';
  fieldBook.visible=book&&!still&&!!work.open;
  if(n>=0){
   const lever=lampSwitches[n],reach=ease(ph/.43)*ease((1-ph)/.29);
   gripAt(work,camera,lever,handPoint.set(.010,-.022,.076-(reach*.029)),reach,-.40,n===1);
   return true;
  }
  if(book){
   const up=ease(ph/.22)*ease((1-ph)/.18),writing=ease((ph-.30)/.44);
   fieldBook.position.set(k==='writeBio'?-4.84:5.09,1.032+.230*up,22.17+.118*up);
   fieldBook.rotation.x=.14+.25*(1-up);
   const dot=writing*33,i=Math.min(32,Math.floor(dot));
   pen.position.copy(strokePoints[i]).lerp(strokePoints[i+1],dot-i);pen.position.y+=.028*(1-ease((ph-.22)/.09));
   stroke.geometry.setDrawRange(0,Math.floor(dot)*4*6);
   gripAt(work,camera,pen,handPoint.set(.059,.060,.050),up,-.64,true);
   return true;
  }
  return false;
 }
 function useBench(work,camera,lit,dark,water,filtered){
  const k=work.kind,ph=work.phase||0,manual=work.manualPour,isAdd=k==='add'||!!manual,isFilter=k==='filter',active=isAdd||isFilter;
  const rise=active?ease(ph/.16)*ease((1-ph)/.22):0,tilt=ease((ph-.15)/.16)*ease((.88-ph)/.16);
  const sourceLift=isFilter?rise:0,moving=sourceLift>.01;
  const addP=manual?manual.progress:isAdd?ease((ph-.28)/.49):0,filterP=isFilter?ease((ph-.34)/.48):0;
  poleLamp(lit,dark,work);
  pivotWater.visible=!water;const lift=isAdd?Math.max(work.lift||0,rise):(work.lift||0);
  const put=contacts?.userData.setWeight;
  if(put){
   put(flaskContactIndex,water?0:.61*(1-ease(lift*1.35)));
   put(flaskContactIndex+1,filtered?0:.47*(1-sourceLift));
  }

  const pickup=flaskPickupPose(lift,work.inspectTilt);
  pivotWater.position.set(mixX+pickup.x,pickup.y,mixZ+pickup.z);
  pivotWater.rotation.set(isAdd?0:Math.max(-.31,Math.min(.31,work.inspectPitch||0))*pickup.angle/.46,0,isAdd?1.52*(manual?ease(manual.pose):tilt):pickup.angle);
  const transfer=transferState(water?1:addP);
  pivotWater.userData.transfer=transfer;
  const slosh=!still&&isAdd?.073*Math.sin(ph*13)*Math.sin(Math.PI*ph)+.037*ease((ph-.72)/.1)*Math.sin(ph*56)*(1-ease((ph-.83)/.17)):0;
  pouredWater.set(transfer.donorHeight,pivotWater.rotation.z+slosh,pivotWater.rotation.x);
  pourSource.position.set(fromX+.23*sourceLift,vesselBottom+.84*sourceLift,mixZ);
  pourSource.rotation.z=isFilter?-1.42*tilt:0;
  updateChemistryPips(water,filtered,k,addP,filterP);
  const mix=water?diluted:intake;
  mix.position.copy(pourSource.position);
  mix.rotation.z=moving?pourSource.rotation.z*.39:0;
  fill(intake,Math.max(.009,(water?baseMixture:transfer.mixture)-.166*filterP),baseMixture);
  fill(diluted,Math.max(.009,fullMixture-(fullMixture-.009)*filterP),fullMixture);
  intake.visible=!water&&!filtered&&!moving;diluted.visible=water&&!filtered&&!moving;
  sourceFluid.set(moving?Math.max(.007,(water?fullMixture:.176)*(1-filterP)):0,pourSource.rotation.z-.070*Math.sin(ph*12)*Math.sin(Math.PI*ph));
  filtrate.visible=filtered||filterP>.008;residue.visible=filtered||filterP>.23;
  fill(filtrate,filtered?.207:Math.max(.008,.207*filterP),.207);
  const residueH=filtered?.036:Math.max(.007,.036*filterP);residue.children[0].scale.y=residueH;
  if(isAdd)drawJet(pivotWater,pourMouth.set(0,.338,0),fromX,vesselBottom+transfer.mixture,mixZ,manual?manual.stream:ease((ph-.28)/.065)*ease((.79-ph)/.075));
  else if(isFilter)drawJet(pourSource,filterMouth.set(.125,.35,0),mixX,1.693,mixZ,ease((ph-.29)/.065)*ease((.81-ph)/.075));
  else{jets.forEach(j=>j.visible=false);splash.visible=false;}
  if(isAdd&&splash.visible)lastDrop189=effectTime;
  const since189=(effectTime-lastDrop189)/530;
  ripples189.visible=!still&&quality!=='low'&&since189>=0&&since189<1&&!isFilter&&!filtered;
  if(ripples189.visible){
   wave189.opacity=.34*(1-since189);
   for(let i=0;i<3;i++){
    const u=(effectTime*.0024+i/3)%1;
    tmp.position.set(fromX,vesselBottom+(water?fullMixture:transfer.mixture)+.0025,mixZ);
    tmp.scale.set(.011+.103*u,.011+.103*u,.065*(1-u));tmp.rotation.set(-Math.PI/2,0,0);
    tmp.updateMatrix();ripples189.setMatrixAt(i,tmp.matrix);
   }
   ripples189.instanceMatrix.needsUpdate=true;
  }
  if(!tactile(work,camera,k,ph)){
   const r=isFilter?.139:.051;
   gripAt(work,camera,isFilter?pourSource:pivotWater,graspLocal.set(r+.008,isFilter?.22:.219,.025),isFilter?sourceLift:pickup.grasp,isFilter?pourSource.rotation.z:pivotWater.rotation.z,false,isFilter?0:pivotWater.rotation.x);
  }
  return {isFilter,ph};
 }
 function rockerDetent(progress){
  if(progress<.52)return .38*ease((progress-.39)/.13);
  const x=Math.min(1,(progress-.52)/.13);
  const base=.38+.62*ease(x);
  const q=(progress-.65)/.25;
  return q>0&&q<1?1+.042*Math.sin(q*Math.PI*2)*(1-q):base;
 }
 function poleLamp(lit,dark,work){
  const on=work.lit??lit,off=work.darkOff??dark;
  const progress=work.phase||0;
  const lightTravel=!still&&work.kind==='lightOn'?rockerDetent(progress):+on;
  const darkTravel=!still&&work.kind==='darkOff'?rockerDetent(progress):+off;
  const intensity=!still&&work.kind==='lightOn'?ease((progress-.52)/.25):+on;
  lampMat.color.copy(lightSleep).lerp(lightActive,intensity);
  glow.visible=intensity>.001;glow.material.opacity=.20*intensity;
  aqua.opacity=.22+.18*intensity;
  darkMat.color.copy(darkLit).lerp(dark?darkRead:darkReady,Math.max(0,Math.min(1,darkTravel)));
  lampSwitches[0].rotation.x=.22-.44*lightTravel;
  lampSwitches[1].rotation.x=-.22+.44*darkTravel;
  for(const [i,lever] of lampSwitches.entries()){
   lever.userData.detent=i?(off?'dark':'lit'):(on?'lit':'unpowered');
   lever.userData.contact=work.kind===(i?'darkOff':'lightOn')&&progress>=.52&&progress<.67;
  }
 }
 let lastStatus='',lastOxygen='',lastFilter='';
 function drawSteps(ctx,step,x,y,width,height,color){
  const cell=width/8;
  for(let i=0;i<8;i++){
   ctx.fillStyle=i<step?color:'#2d454f';
   ctx.fillRect(x+cell*i,y,cell-4,height);
  }
 }
 function screenAt(lit,dark,water,filtered,wake,view){
  const {oxygen,mixture}=view;
  const summary=JSON.stringify([oxygen.light,oxygen.dark,wake>=2]);
  if(summary+''!==lastStatus){
   c.fillStyle='#071d20';c.fillRect(0,0,512,160);
   c.fillStyle=wake>=2?'#8fdfaa':'#79c9c4';c.fillRect(18,19,6,121);
   c.font='700 25px monospace';c.fillText('КАМЕРЫ / O₂',39,57);
   c.fillStyle='#abc8c0';c.font='19px monospace';c.fillText('СВЕТ '+formatOxygen(oxygen.light)+'  /  ТЕМНОТА '+formatOxygen(oxygen.dark),39,106);
   label.needsUpdate=true;lastStatus=summary+'';
  }
  const oxygenKey=JSON.stringify(oxygen);
  if(oxygenKey!==lastOxygen){oxygenPlot(panels[0],oxygen);lastOxygen=oxygenKey;}
  const {c:fc,tex,panel}=panels[1],color=labPalette.secondaryText;
  const filterReading=JSON.stringify(mixture);
  if(filterReading!==lastFilter){
   fc.fillStyle='#0b1c22';fc.fillRect(0,0,768,220);
   fc.strokeStyle=color;fc.lineWidth=2;fc.strokeRect(12,12,744,196);
   fc.font='700 28px monospace';fc.fillStyle='#b9cccd';fc.fillText('ВОДА / ПЕСОК / СОЛЬ',34,52);
   fc.font='700 48px monospace';fc.fillStyle=color;fc.fillText(mixture.state,34,113,700);
   if(mixture.action)drawSteps(fc,mixture.step,35,131,698,13,color);
   fc.font='22px monospace';fc.fillStyle='#d5e0dc';fc.fillText(mixture.sample,34,184,701);
   tex.needsUpdate=true;panel.userData.reading=mixture.state;
   panel.userData.operation={action:mixture.action,step:mixture.step};
   lastFilter=filterReading;
  }
  filterMat.color.setHex(filtered?0x93f1bb:labPalette.chemistryIdle);
 }
 const lightMat=keep(new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{clock:{value:0},tint:{value:new T.Color(0x87dea5)},air:{value:.55}},
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform vec3 tint;uniform float clock,air;void main(){
   float depth=1.-p.y,spread=mix(.11,.35,depth);
   float core=max(0.,1.-abs(p.x-.5)/spread);core=core*core;
   float fade=smoothstep(.04,.31,p.y)*(1.-smoothstep(.88,.996,p.y));
   float drift=.88+.12*sin(p.x*39.+p.y*27.+clock*1.1);
   float haze=core*fade*(.033+.042*air)*drift;
   gl_FragColor=vec4(tint,haze);
  }`}));
 const benchHaze=keep(lightMat.clone());benchHaze.uniforms.tint.value.setHex(0xff9849);
 function fixtureShaft(name,m,side){
  const source=new T.Vector3(side*3.13,lampY,endBays[1]);
  const end=new T.Vector3(side*4.29,.83,endBays[1]+.32);
  const mid=source.clone().add(end).multiplyScalar(.5);
  const o=plane(name,m,mid.x,mid.y,mid.z,1.58,source.distanceTo(end));
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),source.clone().sub(end).normalize());
  o.userData.source=source.toArray();o.userData.end=end.toArray();
  return o;
 }
 // Heat recovery circuit. All traversing runs are above head clearance.
 const hot=keep(new T.MeshBasicMaterial({color:0xff2304,toneMapped:false})),lined=mat(0x263336,.67,.47,.03);
 enamel?.apply(lined,.34);
 const ax=Math.PI/2,ring02=keep(new T.TorusGeometry(1,.071,6,36));
 const ducts=pressureProfile([[-.21,-.064],[-.17,-.106],[.153,-.106],[.205,-.05],[.205,.081],[-.21,.081]],.086,.008);
 const armature=pressureProfile([[-.54,0],[-.45,-.093],[-.21,-.18],[.23,-.18],[.47,-.075],[.52,.02],[.48,.093],[-.51,.086]],.082,.013);
 for(const side of [-1,1]){
  const X=side*2.84;
  for(let j=0;j<3;j++){
   const x=X+side*(j-1)*.233,r=j===1?.103:.067;
   const y=j===1?2.685:2.732;
   batch(stock,j===1?(side>0?hot:coolLens):j===0?copper:lined,x,y,21.56,r,7.72,r,ax);
   for(let i=0;i<17;i++){
    const z=17.79+i*.464;
    batch(stock,i%4?frame:lined,x,y,z,r+.016,i%4?.032:.114,r+.016,ax);
   }
  }
  for(const z of [18.64,20.78,23.05,25.39]){
   batch(armature,lined,X,2.686,z,1,1,1);
   for(const a of [-1,1]){
    box(frame,X+a*.365,2.836,z+.04,.066,.26,.085);
    batch(stock,copper,X+a*.372,2.673,z+.097,.037,.026,.037,ax);
   }
   box(side>0?hot:coolLens,X,2.573,z+.086,.301,.02,.018);
  }
  if(side>0){
   for(let j=0;j<16;j++){
    const z=17.97+j*.463;
    box(lined,X,2.569,z,.129,.054,.369);
    box(hot,X,2.54,z,.094,.014,.319);
    box(hot,X-.068,2.554,z,.009,.025,.319);
   }
  }
  for(const a of [-1,1]){
   const x=X+a*.131;
   railCurve([[x,2.716,17.756],[x,2.716,17.685],[x,2.17,17.64],[x+side*.071,1.97,17.64],[x+side*.071,.29,17.64],[x+side*.1,.23,17.52]],.058,copper,true);
   for(const y of [.42,1.31,2.27])box(lined,x+(y<2?side*.071:0),y,17.646,.165,.078,.172);
  }
  for(let j=0;j<7;j++)box(side>0?hot:coolLens,X+side*.067,.56+j*.095,17.65,.046,.048,.045);
  // Service raceway and interrupted edge markings alongside the drains.
  for(let j=0;j<6;j++){
   const z=17.86+j*tileZ;
   box(lined,side*1.83,.015,z,.191,.011,1.368);
   for(let t=-2;t<=2;t++)box(t===0?edgeSteel:warmGuard,side*1.83,.022,z+t*.15,.148,.005,.069,0,-.57*side);
  }
 }
 const rotorBlade=pressureProfile([[.04,-.033],[.208,-.092],[.305,-.031],[.31,.064],[.16,.037],[.056,.059]],.014,.004);
 const rotors=[];
 for(const [x,y] of [[-3.86,2.16],[3.86,1.55]]){
  batch(stock,rubber,x,y,17.642,.376,.05,.376,ax);
  batch(ring02,edgeSteel,x,y,17.70,.362,.362,.29);
  batch(ring02,x>0?hot:coolLens,x,y,17.699,.316,.316,.09);
  const impeller=keep(new T.InstancedMesh(rotorBlade,frame,8));root.add(impeller);
  impeller.name='lab02-extractor';impeller.position.set(x,y,17.679);impeller.frustumCulled=false;
  for(let j=0;j<8;j++){
   tmp.position.set(0,0,0);tmp.scale.set(1,1,1);tmp.rotation.set(.16,0,j*Math.PI/4,'ZXY');
   tmp.updateMatrix();impeller.setMatrixAt(j,tmp.matrix);
  }
  tmp.rotation.order='XYZ';rotors.push(impeller);
  batch(stock,copper,x,y,17.72,.083,.061,.083,ax);
  for(let j=1;j<=3;j++)batch(ring02,lined,x,y,17.737,.084*j,.084*j,.14);
  for(let j=0;j<3;j++)box(lined,x,y,17.738,.019,.72,.025,0,0,j*Math.PI/3);
 }
 // Bench-mounted dosing pumps, with return lines, gaskets and a working pressure wheel.
 const pumps=[];
 for(const s of [-1,1]){
  const x=mixX+s*.699,z=mixZ+.339,y=.831;
  batch(ducts,lined,x,y,z-.061,.68,1,.95);
  batch(stock,rubber,x,y,z+.035,.087,.033,.087,ax);
  batch(ring02,copper,x,y,z+.055,.087,.087,.09);
  const wheel=new T.Group();wheel.name='lab02-feed-wheel';wheel.position.set(x,y,z+.058);
  root.add(wheel);pumps.push(wheel);
  const roller=keep(new T.InstancedMesh(stock,brushed,3));roller.frustumCulled=false;wheel.add(roller);
  for(let j=0;j<3;j++){
   const a=j*2*Math.PI/3;
   tmp.position.set(.051*Math.sin(a),.051*Math.cos(a),0);tmp.rotation.set(ax,0,0);
   tmp.scale.set(.019,.028,.019);tmp.updateMatrix();roller.setMatrixAt(j,tmp.matrix);
  }
  railCurve([[x,y-.08,z],[x,y-.17,z-.026],[x-s*.18,y-.22,z-.04],[x-s*.27,.73,z-.175],[x-s*.27,1.04,z-.175]],.014,copper,true);
  for(const h of [1.124,1.267,1.41,1.553]){
   const px=mixX+s*.695;
   box(edgeSteel,px,h,mixZ-.288,.122,.019,.027);
   batch(stock,copper,px,h,mixZ-.267,.018,.032,.018,ax);
  }
  for(const q of [-1,1]){
   const px=mixX+s*.516+q*.096;
   batch(stock,brushed,px,1.127,mixZ+.136,.014,.078,.014);
  }
 }
 let feedPhase=0,airPhase=0;
 joinSupplyRuns();
 const shafts=[fixtureShaft('lab02-grow-haze',lightMat,-1),fixtureShaft('lab02-bench-haze',benchHaze,1)];
 const motesGeo=keep(new T.BufferGeometry()),moteXYZ=[];
 for(let i=0;i<32;i++){
  const side=i%2?1:-1;const t=.15+rng()*.82;
  moteXYZ.push(side*(3.13+t*1.16)+(rng()-.5)*t*.94,3.18-t*2.34,endBays[1]+t*.32+(rng()-.5)*t*.59);
 }
 motesGeo.setAttribute('position',new T.Float32BufferAttribute(moteXYZ,3));
 const motesMat=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0}},blending:T.AdditiveBlending,
 vertexShader:`uniform float time;varying float pulse;void main(){
  vec3 p=position;p.x+=.052*sin(time*.45+position.y*5.);p.y+=.057*sin(time*.32+position.x*11.);
  vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(7./max(1.,-q.z),1.,3.);
  pulse=.18+.11*sin(position.x*19.+time*.8);
 }`,
 fragmentShader:`varying float pulse;void main(){float a=1.-smoothstep(.0,.50,length(gl_PointCoord-.5));gl_FragColor=vec4(.59,.80,.91,pulse*a);}`}));
 const motes=new T.Points(motesGeo,motesMat);motes.name='lab02-practical-light-motes';motes.visible=false;root.add(motes);
 for(const {g,m,pos} of batches.values()){
  const b=keep(new T.InstancedMesh(g,m,pos.length));b.frustumCulled=false;root.add(b);
  if(g===drip)b.name='lab02-condensation';
  if(g===leafGeo||g===rosetteLeaf||g===grassLeaf){
   b.name=g===rosetteLeaf?'lab02-rosette-leaves':g===grassLeaf?'lab02-grass-leaves':m===leaves?'lab02-leaf-blades':'lab02-leaf-buds';
   b.userData.botanicalForm=g===rosetteLeaf?'low-rosette':g===grassLeaf?'upright-blade':'broad-stem';
   const chosen=new T.Color();
   pos.forEach(([x,y,z,wx,h,wz,a],i)=>{
    const tucked=Math.max(0,Math.min(1,(y-1.30)*1.45));
    const swing=Math.sin((i+1)*2.39996+x*.8+z*.13)*.062;
    chosen.setRGB(.73+tucked*.13+swing,.78+tucked*.14+swing*.74,.70+tucked*.10+swing*.39);
    b.setColorAt(i,chosen);
   });
  }
  if(m===edgeGlass){b.name='lab02-storage-optical-glass';b.renderOrder=3;}
  if(g===shelfMeniscus)b.name='lab02-storage-liquid-levels';
  if(g===paneGeo&&m===deck)b.name='lab02-grip-deck';
  if(g===labWallField)b.name='lab02-beveled-wall-fields';
  if(g===labNicheField)b.name='lab02-wall-service-niches';
  if(g===hatchGeo)b.name='lab02-ceiling-service-hatches';
  if(g===mixTopGeo)b.name='lab02-chemistry-table-beveled-top';
  if(g===shelfEdgeGeo)b.name='lab02-storage-beveled-shelves';
  if(g===rearPlinth)b.name='lab02-workbench-plinths';
  if(g===rearDrawer)b.name='lab02-workbench-functional-drawers';
  if(m===soffit&&g!==rearPlinth)b.name='lab02-insulated-panels';
  if(m===irrigation)b.name='lab02-irrigation-trays';
  if(g===serviceDoor&&m!==gasketDoor)b.name='lab02-service-door-'+(m===serviceCool?'grow':'stock');
  if(m===lenses){
   b.name='lab02-ceiling-optics';
   pos.forEach(([x],i)=>b.setColorAt(i,new T.Color(x===0?0x98b7cf:x<0?0x91b7b4:0xa4b8c2)));
  }
  pos.forEach(([x,y,z,w,h,d,a,beta,r],i)=>{tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(a,beta,r);tmp.updateMatrix();b.setMatrixAt(i,tmp.matrix);});
 }
 const finishSelect=host.EdenShipFinish?.install(T,doc,keep,[[fix.rim,'steel'],[frame,'steel'],[porcelain,'shellPolymer'],[shell,'mattePolymer'],[rubber,'rubber']],'lab');
 const contacts=host.EdenShipFinish?.floorContact(T,doc,keep,root,[
  ...[19.25,21.5,23.76].flatMap(z=>[[-7.23,z,1.56,1.77,.42],[7.23,z,1.52,1.73,.42]]),
  ...[-1,1].flatMap(side=>[[-7.94*side,21.48,.57,7.64,.33],[-5.40+side*.725,20,.89,1.57,.57]]),
  ...[-4.9,4.9].flatMap(x=>[[x,21.90,2.28,1.40,.23],
   ...[-1,1].flatMap(s=>[-1,1].map(t=>[x+s*.655,21.90+t*.235,.56,.52,.67]))]),
  [5.87,19.03,1.44,1.24,.35],
  [mixX+.24,mixZ+.237,.25,.19,.61,1.086],
  [fromX,mixZ,.30,.23,.47,1.087],
  [toX,mixZ,.29,.21,.56,1.088]
 ]);
 const flaskContactIndex=(contacts?.count??0)-3;
 const roomGlow=new T.Color(),initialRoomGlow=new T.Color(0xffffff);
 lenses.color.copy(initialRoomGlow);
 let lastGlow=null;
 const roomMirror=host.EdenShipFinish?.fixtureMirror?.(T,keep,root,root.getObjectByName('lab02-ceiling-optics'),sheenPlane);
 let quality,screenCache='',lastSample=0,sweepPending=false,sweepAt=-1,hasVisited=false,lastFiltered=false,flowPending=false,flowAt=-1;
 function tick(time,preset,camera,lit=false,dark=false,water=false,filtered=false,wake=0,dialog=false,work={}){
  root.visible=work.sector!==false&&(!camera||camera.position.z>14&&camera.position.z<29.4);
  if(!root.visible)return;
  const previousMotion=still;
  still=work.reduced??still;
  if(preset!==quality||previousMotion!==still){quality=preset;finish.uniforms.low.value=preset==='low'?1:0;finish.uniforms.strength.value=preset==='low'?.67:preset==='high'?.95:.84;shafts.forEach((s,i)=>s.visible=!still&&(preset==='high'||preset==='medium'&&i===0));}
  finishSelect?.(preset,!!(work.lit??lit));
  motes.visible=!work.lessDust&&!still&&quality==='high'&&!!work.orbital;
  motesMat.uniforms.time.value=time*.001;
  finish.uniforms.guideOn.value=work.orbital?1:0;
  const field=work.roomLighting;
  const dt=lastGlow===null?0:Math.min(.09,Math.max(0,(time-lastGlow)*.001));lastGlow=time;
  for(const pump of pumps){
   const p=camera?.position;
   pump.visible=preset!=='low'||!Number.isFinite(p?.x)||!Number.isFinite(p?.y)||pump.position.distanceToSquared(p)<20;
  }
  if(!still){
   const activeFlow=work.kind==='filter'||work.kind==='add'&&(!work.manualPour||work.manualPour.stream>0);
   if(activeFlow)feedPhase+=dt*5.2;
   airPhase+=dt*(field?.gain??1)*1.74;
   for(let i=0;i<2;i++){
    rotors[i].rotation.z=airPhase*(i?1:-.87);
    pumps[i].rotation.z=feedPhase*(i?1:-1);

   }
  }
  if(field){
   roomGlow.setHex(field.colors[1]).multiplyScalar(.50+.50*field.gain);
   lenses.color.lerp(roomGlow,still?1:1-Math.exp(-dt*5.2));
  }

  const state=(lit?1:0)+(dark?2:0)+(water?4:0)+(filtered?8:0)+16*Math.min(wake,3);
  const k=work.kind||'';
  const progress=(k&&Number.isFinite(work.phase))?Math.floor(Math.min(1,Math.max(0,work.phase))*8):0;
  const visualKey=state+':'+k+':'+progress+':'+Number(!!work.lit)+Number(!!work.darkOff);
  if(visualKey!==screenCache){screenAt(lit,dark,water,filtered,wake,instrumentReadout(lit,dark,water,filtered,wake,work));screenCache=visualKey;}
 airflow189.value=still||quality==='low'?0:time*.00172;
 growth189.value+=((lit?.058:0)-(dark?.036:0)-growth189.value)*(still?1:1-Math.exp(-dt*3.1));
 effectTime=time;
 const {isFilter,ph}=useBench(work,camera,lit,dark,water,filtered);
 activityStrip.visible=!still&&wake<3;filterFX.uniforms.phase.value=((time*.00058)%1);
  const sample=state&3;
  // Restoring an existing save should show the old readings without replaying the animation.
  if(camera&&hasVisited&&!still&&(sample&~lastSample))sweepPending=true;
  if(camera&&hasVisited&&!still&&filtered&&!lastFiltered&&!work.manual)flowPending=true;
  lastFiltered=filtered;
  if(flowPending&&!dialog){flowAt=time;flowPending=false;}
  stream.visible=(isFilter&&ph>.37&&ph<.86)||(filtered&&!dialog&&flowAt>=0&&time-flowAt<2250);
  if(stream.visible){const pulse=.78+.22*Math.sin(time*.026);stream.scale.x=stream.scale.z=.009*pulse;}
  if(camera)hasVisited=true;
  lastSample=sample;
  if(sweepPending&&!dialog){sweepAt=time;sweepPending=false;}
  const taking=work.kind==='light'||work.kind==='dark';
  scan.visible=!still&&(taking||(!dialog&&sweepAt>=0&&time-sweepAt<1600));
  if(scan.visible)sampleMat.uniforms.phase.value=taking?work.phase:Math.max(0,(time-sweepAt)/1600);
  lightMat.uniforms.clock.value=benchHaze.uniforms.clock.value=still?0:time/1000;
  lightMat.uniforms.air.value=((work.lit??lit)?1:.48)*(field?.gain??1);
  benchHaze.uniforms.air.value=work.kind==='add'||work.kind==='filter'?.68:.55;
 }
 tick(0,'medium',null,false);
 return {root,tick,reflection:roomMirror?.render,dispose(){scene.remove(root);for(const r of trash)r.dispose?.();}};
}
host.EdenPlantLab={labPalette,flaskPickupPose,manualTransfer,instrumentReadout,chemistryIndicatorStates,indicatorProfile,plantConditions,formatOxygen,fluidVolume,transferState,build};
})(window);
