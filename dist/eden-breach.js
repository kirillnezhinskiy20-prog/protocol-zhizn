/* One fictional encounter on the existing orbital route. */
(function(host){
'use strict';
const spawn=[-2.67,27.3],loot=[-2.54,27.97],sample=[-2.34,28.77],impactAt=host.EdenBreachCue?.hit??2.30,climbEnds=host.EdenBreachCue?.climb??3.63;
const bulkhead={x:-5.34,left:-7.047,right:-3.6,z:26.38,aperture:-5.72};
function nextPoint(pass,sx,sz,tx,tz,r=.27){
 const dx=tx-sx,dz=tz-sz,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));
 let clear=true;for(let i=1;i<=n;i++)if(!pass(sx+dx*i/n,sz+dz*i/n,r)){clear=false;break;}
 if(clear)return [tx,tz];
 const cell=.40,nx=41,nz=44,x0=-8,z0=17.7;
 const point=i=>[x0+i%nx*cell,z0+Math.floor(i/nx)*cell];
 const id=(x,z)=>Math.max(0,Math.min(nx-1,Math.round((x-x0)/cell)))+nx*Math.max(0,Math.min(nz-1,Math.round((z-z0)/cell)));
 const first=id(sx,sz),q=[first],prev=new Int16Array(nx*nz).fill(-1);prev[first]=first;
 let best=first,score=(sx-tx)**2+(sz-tz)**2;
 for(let k=0;k<q.length;k++){
  const i=q[k],[x,z]=point(i),d=(x-tx)**2+(z-tz)**2;
  if(d<score){score=d;best=i;}if(d<.13)break;
  const col=i%nx,row=Math.floor(i/nx);
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const u=col+a,v=row+b;if(u<0||u>=nx||v<0||v>=nz)continue;
   const j=u+nx*v;if(prev[j]>=0)continue;
   const [px,pz]=point(j),[ox,oz]=i===first?[sx,sz]:[x,z];
   if(!pass(px,pz,r)||!pass((ox+px)/2,(oz+pz)/2,r))continue;
   prev[j]=i;q.push(j);
  }
 }
 if(best===first)return [sx,sz];
 while(prev[best]!==first)best=prev[best];
 return point(best);
}
function sampleGesture(remaining,reduced=false){
 if(reduced||!(remaining>0))return {sweep:0,returning:0};
 const t=Math.max(0,Math.min(1,1-remaining)),ease=x=>x*x*(3-2*x);
 return {sweep:t<=.28?ease(t/.28):1-ease((t-.28)/.72),returning:t<.34?0:Math.sin((t-.34)/.66*Math.PI)};
}
function build(T,scene,doc,camera,intactPanel=null){
 const root=new T.Group();root.name='eden-medbay-breach';root.visible=false;scene.add(root);
 const knife=new T.Group();knife.name='eden-held-service-knife';knife.visible=false;camera.add(knife);
 const lootGroup=new T.Group();lootGroup.name='eden-service-knife-loot';lootGroup.position.set(...[loot[0],0,loot[1]]);root.add(lootGroup);
 lootGroup.userData.tapAnchor=new T.Vector3(0,.27,0);
 const geos=new Set(),mats=new Set();
 const box=new T.BoxGeometry(1,1,1);geos.add(box);
 const mat=(color,metalness=.1,roughness=.70,emissive=0)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity:emissive});mats.add(m);return m;};
 const steel=mat(0x728a92,.57,.45),dark=mat(0x152934,.37),char=mat(0x080f15,.05,.97), copper=mat(0x97644c,.53,.55),teal=mat(0x48b4b8,.10,.39,.61),amber=mat(0xe28c44,.18,.43,.70),glove=mat(0x233541,.17,.81);
 function piece(g,x,y,z,w,h,d,m,rz=0,rx=0){
  const o=new T.Mesh(box,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);g.add(o);return o;
 }
 function shape(g,pts,z,depth,m){
  const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
  const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});geos.add(geo);
  const o=new T.Mesh(geo,m);o.position.z=z;g.add(o);return o;
 }
 // Closed inspection plates sit beneath the observation glass without changing the solid wall.
 const facing=new T.Group();facing.name='eden-bulkhead-closed-facing';intactPanel?.add(facing);
 const facingMat=mat(0x637787,.59,.48),edgeMat=mat(0x1e3643,.48,.64),latchMat=mat(0xa6c0c6,.64,.41);
 for(const x of [-1.06,0,1.06]){
  const skin=piece(facing,x,-.78,.372,1.038,.73,.067,facingMat);skin.name='eden-bulkhead-inspection-plate';
  piece(facing,x,-1.15,.402,1.012,.025,.026,edgeMat);
  piece(facing,x,-.43,.402,1.012,.026,.026,edgeMat);
  piece(facing,x,-.60,.414,.216,.047,.044,latchMat);
  for(const end of [-1,1])piece(facing,x+end*.438,-1.00,.417,.031,.034,.027,latchMat);
 }
 piece(facing,0,-.294,.405,3.124,.038,.045,edgeMat).name='eden-bulkhead-mullion';
 // The intact wall and observation panel are removed from this span.
 // The replacement is an extruded wall with an actual shaped aperture and a recessed service cavity.
 const opening=new T.Group();opening.name='eden-open-bulkhead';opening.position.set(bulkhead.x,1.47,bulkhead.z);root.add(opening);
 const outline=[[-.78,-.91],[-.43,-1.16],[.09,-1.11],[.31,-.92],[.83,-.80],[.97,-.41],[.76,-.22],[.98,.12],[.73,.54],[.51,.59],[.23,.99],[-.15,.85],[-.39,1.01],[-.67,.66],[-.62,.42],[-.91,.20],[-.76,-.16],[-.99,-.48]];
 const center=bulkhead.aperture-bulkhead.x;
 const hole=outline.map(([x,y])=>[x*.94+center,y*.97+.11]);
 const panelMat=mat(0x46565e,.58,.64),lip=mat(0x91a0a4,.72,.44),deeper=mat(0x1b262f,.46,.70);
 const cut=new T.Shape(),voidPath=new T.Path();
 [[bulkhead.left-bulkhead.x,-1.47],[bulkhead.right-bulkhead.x,-1.47],[bulkhead.right-bulkhead.x,1.52],[bulkhead.left-bulkhead.x,1.52]].forEach(([x,y],i)=>i?cut.lineTo(x,y):cut.moveTo(x,y));cut.closePath();
 hole.forEach(([x,y],i)=>i?voidPath.lineTo(x,y):voidPath.moveTo(x,y));voidPath.closePath();cut.holes.push(voidPath);
 const cutGeo=new T.ExtrudeGeometry(cut,{depth:.07,bevelEnabled:false});geos.add(cutGeo);
 const carved=new T.Mesh(cutGeo,[panelMat,deeper]);carved.name='eden-cut-through-wall';carved.position.z=-.048;opening.add(carved);
 // Actual surfaces join the hole at the outer skin to offset rings in the recess.
 // Each pair of rings shares vertices; there is no painted black quad at the near plane.
 const rim=new T.Group();rim.name='eden-bulkhead-layered-tunnel';opening.add(rim);
 const rings=Object.freeze([[0.016,1,0],[-.103,1.10,-.018],[-.303,.93,-.040],[-.58,.82,.055]]);
 for(let j=0;j<rings.length-1;j++){
  const out=[],tri=[];
  for(const [z,scale,xShift] of rings.slice(j,j+2)){
   for(const [x,y] of hole)out.push(center+(x-center)*scale+xShift,y*scale,z);
  }
  for(let i=0;i<hole.length;i++){
   const k=(i+1)%hole.length,back=hole.length;
   tri.push(i,k,i+back,k,k+back,i+back);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(out,3));geo.setIndex(tri);geo.computeVertexNormals();geos.add(geo);
  const layer=mat([0x66717a,0x354752,0x22343e][j],.48,.65);layer.side=T.DoubleSide;
  const mesh=new T.Mesh(geo,layer);mesh.name='eden-bulkhead-inner-skin-'+j;rim.add(mesh);
 }
 const recess=piece(opening,center,0,-.96,2.1,2.27,.09,char);recess.name='eden-bulkhead-recess';

 for(let j=0;j<5;j++)piece(opening,center-.84+j*.415,0,-.83,.07,2.02,.089,deeper);
 for(let j=0;j<3;j++)piece(opening,center,.41-j*.52,-.72,1.84,.045,.112,j===0?copper:dark,j%2?.13:-.09);
 piece(opening,center+.37,-.32,-.57,.14,.08,.105,amber,.14);
 const glimmer=mat(0x5ca6b7,.10,.55,.44);
 const emberM=mat(0xc78258,.43,.20,.10);
 const ember=piece(opening,center-.43,.31,-.34,.12,.17,.025,emberM,-.24);
 ember.name='eden-breach-contained-ember';ember.visible=false;
 piece(opening,center+.33,.54,-.48,.63,.039,.037,glimmer,-.23);
 piece(opening,center-.31,-.30,-.54,.047,.61,.038,glimmer,.31);
 for(const [x,y,a] of [[-.83,.32,.82],[1.34,.43,-.65],[-.21,-1.12,-.56],[.50,1.03,-.74]]){
  piece(opening,x+center,y,.048,.03,.24,.029,deeper,a);
 }
 const cableBend=new T.CatmullRomCurve3([[-.24,.79,-.08],[-.18,.54,.060],[-.38,.29,.098],[-.17,.16,.17]].map(a=>new T.Vector3(a[0]+center,a[1],a[2])));
 const cableGeo=new T.TubeGeometry(cableBend,20,.022,6,false);geos.add(cableGeo);
 for(const [i,t] of [copper,dark,teal].entries()){
  const wire=new T.Mesh(cableGeo,t);wire.position.x=(i-1)*.056;wire.rotation.z=(i-1)*.07;wire.name='eden-bulkhead-torn-cable-'+i;opening.add(wire);
 }
 const chipsGeo=new T.BufferGeometry(),dustGeo=new T.BufferGeometry();geos.add(chipsGeo);geos.add(dustGeo);
 const hot=new Float32Array(26*3),grit=new Float32Array(38*3);
 chipsGeo.setAttribute('position',new T.BufferAttribute(hot,3));dustGeo.setAttribute('position',new T.BufferAttribute(grit,3));
 const hotMat=new T.PointsMaterial({color:0xc2e9ff,size:.025,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const gritMat=new T.PointsMaterial({color:0x9cafbd,size:.058,transparent:true,opacity:.38,depthWrite:false,toneMapped:false});mats.add(hotMat);mats.add(gritMat);
 const sparks=new T.Points(chipsGeo,hotMat),dust=new T.Points(dustGeo,gritMat);sparks.frustumCulled=dust.frustumCulled=false;
 sparks.name='eden-breach-sparks';dust.name='eden-breach-airborne-dust';root.add(sparks,dust);sparks.visible=dust.visible=false;
 // Brief thin plume stays attached to the damaged left panel. It is
 // cosmetic, never a sight blocker, emitter, or game-world volume.
 const plumeGeo=new T.BufferGeometry(),plumePoints=new Float32Array(7*3),plumeAge=new Float32Array(7);
 plumeGeo.setAttribute('position',new T.BufferAttribute(plumePoints,3));
 plumeGeo.setAttribute('puffAge',new T.BufferAttribute(plumeAge,1));
 geos.add(plumeGeo);
 const plumeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{gain:{value:0}},
  vertexShader:`attribute float puffAge;varying float shade;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
    gl_PointSize=clamp((35.+puffAge*31.)/max(1.3,-p.z),3.,27.);
    shade=smoothstep(.03,.24,puffAge)*(1.-smoothstep(.76,1.,puffAge));
   }`,
  fragmentShader:`uniform float gain;varying float shade;void main(){
    vec2 p=gl_PointCoord-.5;float m=1.-smoothstep(.055,.50,length(p));
    gl_FragColor=vec4(.19,.27,.34,m*m*shade*gain);
   }`
 });
 mats.add(plumeMat);
 const plume=new T.Points(plumeGeo,plumeMat);
 plume.name='eden-breach-local-smoke';plume.visible=false;plume.frustumCulled=false;root.add(plume);
 function localSmoke(seconds,still,quality){
  const count=quality==='low'?0:quality==='medium'?3:7;
  plume.visible=!still&&seconds>=0&&seconds<2.66&&count>0;
  plumeGeo.setDrawRange(0,plume.visible?count:0);
  if(!plume.visible)return;
  plumeMat.uniforms.gain.value=(quality==='medium'?.12:.16)*Math.max(0,1-seconds/2.70);
  for(let i=0;i<count;i++){
   const age=Math.max(0,(seconds-.125*i)),j=i*3,offset=Math.sin(i*2.39);
   plumeAge[i]=Math.min(1,age/(1.45+(i%3)*.14));
   plumePoints[j]=bulkhead.aperture+.36+offset*(.095+Math.min(.33,age*.18));
   plumePoints[j+1]=1.06+(i%4)*.11+Math.min(.9,age*.42);
   plumePoints[j+2]=bulkhead.z+.14+Math.min(.73,age*.26);
  }
  plumeGeo.attributes.position.needsUpdate=plumeGeo.attributes.puffAge.needsUpdate=true;
 }
 // The cosmetic recess is visible from the medbay, not a passage to the lab.
 // Use the rendered static liner for interaction visibility without changing
 // the original movement and companion barrier.
 const linerMeshes=[carved,...rim.children,recess],hits=[],eyeProbe=new T.Raycaster(),probePoint=new T.Vector3();
 opening.updateMatrixWorld(true);
 const craterBounds=new T.Box3().setFromObject(opening);
 const labBack=new T.Box3(new T.Vector3(bulkhead.left,0,25.38),new T.Vector3(bulkhead.right,2.99,25.46));
 function inSegment(ray,box,distance){
  if(box.containsPoint(ray.origin))return true;
  return !!ray.intersectBox(box,probePoint)&&probePoint.distanceToSquared(ray.origin)<distance*distance;
 }
 function blocksView(ray,distance){
  if(!(distance>0))return false;
  if(inSegment(ray,labBack,distance))return true;
  if(!inSegment(ray,craterBounds,distance))return false;
  eyeProbe.ray.copy(ray);eyeProbe.far=distance;
  hits.length=0;eyeProbe.intersectObjects(linerMeshes,false,hits);
  const blocked=hits.length!==0;hits.length=0;return blocked;
 }
 // Fine grit collects on the floor beneath the falling fragments. The
 // low tier uses the same stationary mark without the animated air layer.
 const depositGeo=new T.PlaneGeometry(2.64,1.56);geos.add(depositGeo);
 const depositInk=doc.createElement('canvas');depositInk.width=160;depositInk.height=96;
 const ink=depositInk.getContext('2d');let seed=41237;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const spread=ink.createRadialGradient(77,42,1,77,42,57);
 spread.addColorStop(0,'rgba(107,107,102,.45)');spread.addColorStop(.59,'rgba(113,111,102,.23)');spread.addColorStop(1,'rgba(112,109,99,0)');
 ink.fillStyle=spread;ink.fillRect(19,0,116,96);
 for(let i=0;i<1510;i++){
  const x=6+rand()*148,y=5+rand()*86,falloff=1-(((x-76)/74)**2+((y-41)/49)**2);
  if(rand()>falloff)continue;
  const r=.33+rand()*1.36;ink.fillStyle=i%4?'#a1a39c64':'#1f272c78';ink.fillRect(x,y,r*1.35,r);
 }
 const dustMap=new T.CanvasTexture(depositInk);dustMap.encoding=T.sRGBEncoding;dustMap.anisotropy=2;
 const depositFinish=new T.MeshStandardMaterial({map:dustMap,transparent:true,opacity:0,depthWrite:false,roughness:.96,metalness:0});
 mats.add(depositFinish);
 const deposit=new T.Mesh(depositGeo,depositFinish);deposit.name='eden-breach-settled-grit';
 deposit.rotation.x=-Math.PI/2;deposit.position.set(-5.36,.017,27.28);deposit.visible=false;deposit.renderOrder=3;root.add(deposit);
 const inspectMarker=new T.Group();inspectMarker.name='eden-breach-inspection-marker';inspectMarker.visible=false;root.add(inspectMarker);
 inspectMarker.userData.tapAnchor=new T.Vector3(0,1.42,0);
 const review=mat(0xacc9f5,.32,.50,.53);
 for(const side of [-1,1]){
  piece(inspectMarker,side*.091,1.42,0,.020,.112,.022,review);
  piece(inspectMarker,side*.062,1.474,0,.069,.018,.021,review);
 }
 const dynamic=[];
 for(let i=0;i<hole.length;i++){
  const [a,b]=hole[i],[c,d]=hole[(i+1)%hole.length],midX=(a+c)*.5,midY=(b+d)*.5;
  piece(opening,midX,midY,-.12,Math.hypot(c-a,d-b)+.02,.048,.29,i%4?deeper:steel,Math.atan2(d-b,c-a));
  if(i%3!==1){
   const push=(i%2?.062:.086),ex=midX-center,ey=midY;
   shape(opening,[[a,b],[c,d],[midX+ex*.15,midY+ey*.15],[midX-ex*.038,midY-ey*.057]],.026,push,i%3?lip:deeper);
  }
  if(i%5===0)piece(opening,midX*.85,midY*.88,-.27,.23,.032,.033,copper,i*.43,.24);
 }
 for(let i=0;i<18;i++){
  const theta=i*2.39,x=-4.89+Math.cos(theta)*(.32+i*.058),z=26.80+(i%7)*.177;
  const fragment=piece(root,x,.038+(i%3)*.016,z,.085+(i%4)*.06,.049,.12+(i%4)*.046,i%4?steel:dark,i*.77,.23+i*.11);
  fragment.rotation.y=i*1.89;dynamic.push({o:fragment,x,y:fragment.position.y,z,rx:fragment.rotation.x,rz:fragment.rotation.z});
 }
 piece(root,-3.74,.134,28.28,.425,.179,.344,dark,.14,.24);
 piece(root,-3.74,.239,28.28,.409,.037,.340,steel,.14,.24);
 piece(root,-3.60,.319,28.31,.083,.061,.16,amber,.14,.31);
 const tray=piece(lootGroup,0,.105,0,.48,.20,.27,dark);tray.name='eden-knife-pickup-tray';
 piece(lootGroup,0,.216,0,.46,.021,.25,steel);
 piece(lootGroup,0,.230,.122,.240,.012,.021,teal);
 for(const side of [-1,1]){
  const bracket=piece(lootGroup,side*.262,.243,.023,.019,.052,.153,teal);
  bracket.name='eden-knife-cradle-indicator';
 }

 const prize=new T.Group();prize.position.set(-.031,.289,-.018);prize.rotation.set(.28,0,-1.30);lootGroup.add(prize);
 lootGroup.userData.tapAnchor.set(0,.35,0);
 function settle(seconds,still,quality='medium'){
  localSmoke(seconds,still,quality);
  const sparkLimit=quality==='low'?0:quality==='medium'?12:20;
  const time=Number.isFinite(seconds)?seconds:-1;
  const amount=time<0?0:still?1:Math.max(0,Math.min(1,(time-.32)/2.10));
  deposit.visible=amount>0;
  depositFinish.opacity=.62*amount*amount*(3-2*amount);

  const activity=time>=0&&time<1.12&&!still&&sparkLimit>0;
  sparks.visible=activity;
  chipsGeo.setDrawRange(0,activity?sparkLimit:0);
  const flare=Math.max(0, Math.min(1,time/.24))*Math.max(0,1-time/1.26);
  ember.visible=!still&&quality!=='low'&&time>=0&&time<1.92;
  emberM.emissiveIntensity=ember.visible?.10+.43*flare:0;
  glimmer.emissiveIntensity=.20+(ember.visible?.15*flare:0);
  dust.visible=!still&&seconds>=0&&seconds<2.90;
  hotMat.opacity=activity?.42*flare:0;gritMat.opacity=Math.max(0,.38*(1-seconds/2.91));
  for(const [array,geo,flying] of [[hot,chipsGeo,true],[grit,dustGeo,false]]){
   for(let i=0;i<array.length/3;i++){
    const seed=i*2.39,t=seconds-(i%8)*.026,u=Math.max(0,t),j=i*3;
    array[j]=bulkhead.aperture+.29+(Math.sin(seed)*.29)*(1+u*(flying?3.5:1.55));
    array[j+1]=t<0?-1:Math.max(flying?.04:.08,.75+(i%7)*.185+u*(flying?.88*Math.cos(seed):.63)-u*u*(flying?1.39:.24));
    array[j+2]=bulkhead.z+.14+u*(flying?1.08+(i%4)*.21:.66+(i%5)*.11);
   }
   if((flying?sparks:dust).visible)geo.attributes.position.needsUpdate=true;
  }

  for(const [i,p] of dynamic.entries()){
   const u=still?1:Math.min(1,Math.max(0,(seconds-i*.009)/(.35+(i%4)*.074))),arc=Math.sin(u*Math.PI);
   const impact=Math.max(0,seconds-i*.009-(.35+(i%4)*.074));
   const bounce=still||impact>.44?0:Math.abs(Math.sin(impact*21.42))*Math.exp(-impact*7.7)*.15*(1-impact/.44);
   p.o.position.set(-4.99+(p.x+4.99)*u,p.y+(1-u)*(.50+(i%5)*.24)+arc*.39+bounce,26.42+(p.z-26.42)*u);
   p.o.rotation.x=p.rx+(1-u)*3.2;p.o.rotation.z=p.rz+(1-u)*4;
  }
 }
 let grabHand=null;
 function renderBlade(g,withHand){
  const sleeve=piece(g,0,-.075,0,.084,.161,.076,dark,.045);sleeve.name='eden-sampling-handle';
  piece(g,0,-.011,.004,.121,.023,.082,copper,0);
  shape(g,[[-.037,0],[.036,0],[.058,.153],[.045,.238],[.012,.290],[-.049,.224],[-.059,.120]],-.013,.026,steel);
  const glow=shape(g,[[-.016,.032],[.018,.033],[.027,.146],[.013,.215],[-.020,.181]],.017,.008,teal);
  glow.name='eden-sampling-field-glass';
  const bevel=mat(0xc8d7dc,.78,.26),inlay=mat(0x263e48,.65,.38);
  shape(g,[[.036,.016],[.058,.153],[.045,.238],[.012,.29],[.037,.221],[.045,.141]],.013,.002,bevel);
  for(const s of [-1,1]){
   piece(g,s*.047,-.012,.033,.019,.017,.024,inlay);
   piece(g,s*.047,-.012,.047,.009,.009,.005,bevel,.78);
   piece(g,s*.026,-.074,.04,.008,.113,.008,dark);
  }
  for(let i=0;i<6;i++)piece(g,-.038,.064+i*.019,.015,.013,.003,.003,bevel,.19);
  for(let i=0;i<4;i++)piece(g,-.009,-.039-i*.024,.041,.054,.007,.013,steel,.13);
  if(withHand){
   grabHand=new T.Group();grabHand.name='eden-first-person-knife-grip';g.add(grabHand);
   const gloveBall=new T.SphereGeometry(1,10,7);geos.add(gloveBall);
   const oval=(name,x,y,z,a,b,c)=>{
    const o=new T.Mesh(gloveBall,glove);o.name=name;o.position.set(x,y,z);o.scale.set(a,b,c);grabHand.add(o);
   };
   oval('eden-sampling-glove-palm',.063,-.093,.030,.048,.049,.046);
   for(let i=0;i<4;i++)oval('eden-sampling-glove-finger',.039,-.056-i*.022,.054,.036,.010,.016);
   oval('eden-sampling-glove-thumb',.049,-.039,-.035,.019,.029,.013);
   piece(grabHand,.094,-.176,.147,.126,.094,.278,glove,.30,.49);
   piece(grabHand,.100,-.154,.229,.105,.025,.148,steel,.24);
  }
 }
 renderBlade(prize,false);renderBlade(knife,true);
 const vial=new T.Group();vial.name='eden-b01-physical-sample';vial.position.set(sample[0],0,sample[1]);vial.visible=false;root.add(vial);
 vial.userData.tapAnchor=new T.Vector3(0,.29,0);
 const tag=new T.Group();tag.name='eden-b01-scanner-return';vial.add(tag);tag.visible=false;
 const indexMat=mat(0xacc9f5,.28,.46,.54);
 for(const side of [-1,1]){
  piece(tag,side*.24,.34,.06,.021,.12,.028,indexMat);
  piece(tag,side*.21,.40,.06,.08,.019,.028,indexMat);
 }
 piece(tag,0,.46,.066,.13,.025,.025,indexMat);
 function scan(state,position){
  const nearby=position&&Math.hypot(position.x-sample[0],position.z-sample[1])<=5;
  tag.visible=!!(state===2&&root.visible&&vial.visible&&nearby);
  return tag.visible;
 }

 piece(vial,0,.082,0,.38,.158,.225,dark,.061);piece(vial,0,.164,0,.349,.017,.201,steel,.061);
 piece(vial,0,.177,.084,.257,.012,.014,teal);
 const specimen=new T.Group();specimen.position.set(.03,.233,0);specimen.rotation.set(.19,.14,1.26);vial.add(specimen);
 const transparent=new T.MeshPhysicalMaterial({color:0x9fe0e7,transparent:true,opacity:.26,roughness:.18,metalness:.09,depthWrite:false,clearcoat:1,side:T.DoubleSide});
 const inner=mat(0x926548,.17,.46,.19),core=mat(0x7d3445,.12,.43,.12);
 mats.add(transparent);
 const tube=new T.CylinderGeometry(.055,.058,.239,16,5,true);geos.add(tube);
 specimen.add(new T.Mesh(tube,transparent));
 const dna=new T.IcosahedronGeometry(.043,2);geos.add(dna);
 const shapes=dna.attributes.position;
 for(let i=0;i<shapes.count;i++){const x=shapes.getX(i),y=shapes.getY(i),z=shapes.getZ(i),k=1+.18*Math.sin(x*109+z*85)*Math.cos(y*91);shapes.setXYZ(i,x*k,y*k*1.63,z*k);}
 dna.computeVertexNormals();
 const tissue=new T.Mesh(dna,core);tissue.name='eden-b01-specimen';specimen.add(tissue);
 for(const side of [-1,1]){
  const plug=new T.CylinderGeometry(.059,.060,.038,16,1);geos.add(plug);const m=new T.Mesh(plug,side>0?inner:steel);m.position.y=side*.123;specimen.add(m);
 }
 function pickupPose(t,camera){
  const u=Math.max(0,Math.min(1,t)),ease=u*u*(3-2*u);
  const local=new T.Vector3(.26-.16*Math.sin(u*Math.PI),-.63+.37*ease,-.74+.23*ease);
  camera.localToWorld(local);lootGroup.worldToLocal(local);
  prize.position.lerpVectors(new T.Vector3(-.031,.289,-.018),local,ease);
  prize.rotation.set(.28-.98*u,.28*u,-1.30+.66*u);
  knife.visible=true;for(const mesh of knife.children)if(mesh!==grabHand)mesh.visible=false;knife.position.set(.29,-.58+.35*ease,-.68);
  knife.rotation.set(-.59+.40*ease,-.31,-.42+.20*ease);
 }
 function resetPickup(){for(const mesh of knife.children)mesh.visible=true;prize.position.set(-.031,.289,-.018);prize.rotation.set(.28,0,-1.30);}

 return {root,facing,opening,lootGroup,vial,knife,inspectMarker,scan,settle,blocksView,pickupPose,resetPickup,dispose(){scene.remove(root);facing.parent?.remove(facing);camera.remove(knife);dustMap.dispose();for(const r of [...geos,...mats])r.dispose();}};
}
// Original creature for the medbay: amber shell over dark, articulated limbs.
function createIntruder(T){
 const mesh=new T.Group(),body=new T.Group(),skeleton=new T.Group();mesh.add(skeleton);skeleton.add(body);body.name='eden-intruder-body';
 const mat=(color,roughness=.54,emissive=0)=>new T.MeshStandardMaterial({color,roughness,metalness:.08,emissive:color,emissiveIntensity:emissive});
 const shell=mat(0x774020,.40),ridge=mat(0xb17036,.38),russet=mat(0x5d2f29,.48),tendon=mat(0x332635,.50),shadow=mat(0x251d29,.54),mouth=mat(0x130b16,.72),tooth=mat(0xc3a17b,.62),eye=mat(0xffb769,.31,1.56);
 const skins=[];
 // Ivory on the leading surface, dark keratin on the back, glistening folds inside the cage.
 const ivory=mat(0xc0ad8e,.34),sinew=mat(0x702e31,.28),keratin=mat(0x443437,.35);
 shell.color.setHex(0x68423a);ridge.color.setHex(0x937259);tendon.color.setHex(0x422933);
 mouth.roughness=.26;tooth.roughness=.31;
 const doc=host.document;
 if(doc){
  for(const [id,mats] of [['chitin',[shell,ridge,russet,ivory,keratin]],['fiber',[tendon,shadow,sinew]]]){
   const amber=id==='chitin';
   const canvas=doc.createElement('canvas'),relief=doc.createElement('canvas');canvas.width=canvas.height=relief.width=relief.height=192;
   const c=canvas.getContext('2d'),h=relief.getContext('2d');
   const wash=c.createLinearGradient(0,0,192,192);
   wash.addColorStop(0,amber?'#e7c7ae':'#c3a9bc');wash.addColorStop(.57,amber?'#b18c7b':'#9a859c');wash.addColorStop(1,amber?'#d7b6a0':'#b4a1b5');
   c.fillStyle=wash;c.fillRect(0,0,192,192);h.fillStyle='#777';h.fillRect(0,0,192,192);
   let seed=amber?213:593;
   const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   for(let i=0;i<420;i++){
    const x=r()*192,y=r()*192,g=r(),w=amber?1+g*6:7+g*18;
    c.fillStyle=i%3?'#1f102622':'#fff4d541';c.fillRect(x,y,w,amber?g*1.15+.4:.7);
    h.fillStyle=i%4?'#25252535':'#c8c8c86d';h.fillRect(x,y,w,amber?g*1.1+.4:.65);
   }
   for(let i=0;i<(amber?18:31);i++){
    const x=r()*192,y=r()*192,rad=r()*18+2;
    const blot=c.createRadialGradient(x,y,0,x,y,rad);
    blot.addColorStop(0,amber?'#803c2e69':'#31183642');blot.addColorStop(1,'#40262300');c.fillStyle=blot;c.fillRect(x-rad,y-rad,rad*2,rad*2);
   }
   const tex=new T.CanvasTexture(canvas),bump=new T.CanvasTexture(relief);
   tex.encoding=T.sRGBEncoding;tex.wrapS=bump.wrapS=T.RepeatWrapping;
   skins.push(tex,bump);for(const m of mats){m.map=tex;m.bumpMap=bump;m.bumpScale=amber?.028:.020;m.userData.creatureSurface=id;}
  }
 }

 const smooth=new T.SphereGeometry(1,20,14),armored=smooth.clone();
 for(const geo of [armored]){
  const a=geo.attributes.position;
  for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=1+.031*Math.sin(y*18+x*5)*Math.max(0,1-z*z);
   a.setXYZ(i,x*t*(1+.13*y),y,z*t);}
  geo.computeVertexNormals();
 }
 const v=(a)=>new T.Vector3(...a);
 function bulb(g,m,p,size,rot=0,tilt=0,plate=false){
  const o=new T.Mesh(plate?armored:smooth,m);o.position.set(...p);o.scale.set(...size);o.rotation.set(tilt,0,rot);g.add(o);return o;
 }
 // Layered chitin plates have custom topology: the paired lobes taper at
 // their edges, with a central keel rather than a scaled spherical shell.
 function mantle(g,m,rings,twin=0){
  const pos=[],uv=[],index=[],n=24;
  for(const [j,[y,w,cy,depth]] of rings.entries())for(let i=0;i<=n;i++){
   const u=i/n,a=u*Math.PI*2,f=Math.cos(a),q=Math.sin(a);
   const keel=Math.pow(Math.max(0,q),8)*twin;
   const scallop=1+.090*Math.cos(a*4+j*.44)+.042*Math.cos(a*7+j*.55);
   pos.push(f*w*scallop,y+Math.cos(a*2)*.014*w,cy+depth*q+keel);
   uv.push(u,j/(rings.length-1));
   if(j&&i){const k=j*(n+1)+i;index.push(k-n-2,k-1,k,k-n-2,k,k-n-1);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();
  const o=new T.Mesh(geo,m);g.add(o);return o;
 }
 function cord(g,m,points,r0,r1,steps=9){
  const curve=new T.CatmullRomCurve3(points.map(v)),geo=new T.TubeGeometry(curve,steps,r0,6,false),a=geo.attributes.position;
  for(let j=0;j<=steps;j++){const c=curve.getPointAt(j/steps),u=j/steps,q=1+(r1/r0-1)*u;
   for(let k=0;k<7;k++){const i=j*7+k;a.setXYZ(i,c.x+(a.getX(i)-c.x)*q,c.y+(a.getY(i)-c.y)*q,c.z+(a.getZ(i)-c.z)*q);}
  }
  geo.computeVertexNormals();const o=new T.Mesh(geo,m);g.add(o);return o;
 }
 bulb(body,shadow,[0,.82,-.02],[.32,.27,.25],0,-.15);
 bulb(body,tendon,[0,1.12,-.01],[.32,.46,.25],0,-.32);
 mantle(body,russet,[[1.132,.008,.072,.012],[1.185,.201,.055,.184],[1.29,.341,.062,.243],[1.43,.414,.100,.220],[1.555,.385,.134,.192],[1.603,.267,.099,.149],[1.647,.071,.058,.068],[1.664,.006,.040,.007]],.072);
 bulb(body,shadow,[0,1.58,.16],[.195,.25,.19],0,-.32);
 const plates15=[],jaws15=[],spurs16=[];
 for(const side of [-1,1]){
  // 10. A swept fan rooted in the dorsal plates. Follow the animated body.
  for(let j=0;j<3;j++){
   const x=side*(.19+j*.037),y=1.55-j*.084;
   cord(body,j===1?russet:ridge,[[x,y,.015],[x+side*.086,y+.119,-.15],
     [x+side*(.13+j*.055),y+.26,-.285],[x+side*(.1+j*.077),y+.42-j*.046,-.39]],.081-j*.008,.002,12).userData.visualOnly=true;
  }
  const breast=mantle(body,shell,[[-.145,.009,.014,.006],[-.103,.091,.012,.055],[-.045,.194,.024,.079],[.012,.224,.005,.087],[.057,.195,-.019,.067],[.114,.105,-.027,.049],[.135,.002,-.038,.004]],.018);
  plates15.push(breast);
  breast.position.set(side*.190,1.41,.215);breast.rotation.set(-.19,side*.44,-side*.36);
  for(let n=0;n<3;n++)cord(body,russet,[[side*(.107+n*.029),1.46-n*.018,.315],[side*(.191+n*.035),1.429-n*.025,.319],[side*(.221+n*.044),1.395-n*.029,.300]],.019,.003,8);
  for(let i=0;i<5;i++)cord(body,i%2?tendon:russet,[[side*.075,1.075+i*.054,.196],[side*.175,1.080+i*.058,.21],[side*(.225+i*.013),1.109+i*.068,.137]],.018,.007);
  cord(body,russet,[[side*.304,1.49,-.07],[side*.405,1.663,-.135],[side*.388,1.82,-.187]],.105,.003,12);
 }
 const head=new T.Group();head.name='eden-intruder-amber-head';head.position.set(0,1.56,.306);body.add(head);
 bulb(head,tendon,[0,.015,0],[.212,.262,.213],0,-.13);
 const crown=mantle(head,shell,[[-.073,.007,.08,.008],[-.046,.134,.090,.098],[.029,.189,.076,.143],[.122,.204,.043,.170],[.220,.167,.031,.144],[.281,.104,.021,.111],[.321,.053,.001,.052],[.343,.007,-.008,.007]],.042);crown.name='eden-intruder-sculpted-crown';
 bulb(head,ridge,[0,.151,.203],[.072,.207,.062],0,-.15,true);
 bulb(head,mouth,[0,-.098,.159],[.104,.094,.051]);
 for(const side of [-1,1]){
  bulb(head,russet,[side*.132,.009,.166],[.087,.093,.069],side*.25,-.2,true);
  const jaw=new T.Group();jaw.name='eden-mandible';jaw.position.set(side*.156,-.02,.108);head.add(jaw);jaws15.push(jaw);
  const tusk=cord(jaw,ridge,[[0,0,0],[side*.047,-.093,.057],[-side*.009,-.211,.143],[-side*.087,-.166,.191]],.049,.002,14);
  tusk.userData.visualOnly=true;
  const fang=cord(jaw,tooth,[[side*.019,-.176,.106],[-side*.014,-.147,.151],[-side*.029,-.111,.165]],.018,.001,8);
  fang.userData.visualOnly=true;
  for(let n=0;n<3;n++){
   const pit=bulb(head,mouth,[side*(.107+.017*n),.092+n*.038,.211-n*.023],[.017,.026,.012],side*.26);
   pit.userData.visualOnly=true;
  }
  const pupil=bulb(head,eye,[side*.107,.009,.222],[.056,.026,.014],side*.31);pupil.name='eden-intruder-ember-eye';
  bulb(head,ridge,[side*.098,.055,.218],[.088,.028,.021],side*.35);
  cord(head,ridge,[[side*.179,.091,.171],[side*.167,-.057,.211],[side*.106,-.183,.166]],.051,.004);
  cord(head,russet,[[side*.075,.241,.168],[side*.124,.197,.167],[side*.166,.109,.148]],.016,.005);
 }
 for(let i=0;i<7;i++){
  const x=(i-3)*.022,up=-.048+Math.abs(i-3)*.004,down=-.164+Math.abs(i-3)*.010;
  cord(head,tooth,[[x,up,.192],[x*.91,up-.022,.203],[x*.85,up-.037,.197]],.009,.001,4);
  cord(head,tooth,[[x,down,.195],[x*.94,down+.021,.205],[x*.90,down+.030,.198]],.008,.001,4);
 }
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const arm=new T.Group();arm.name='eden-intruder-arm';arm.position.set(side*.358,1.40,.01);body.add(arm);arms.push(arm);
  // An outer sickle rotates with the elbow. Never extend the damage volume.
  const spur=new T.Group();spur.position.set(side*.275,-.358,-.042);arm.add(spur);
  spur.name='eden-hook-16';spurs16.push(spur);
  const length=side===1?1:.76;
  spur.scale.set(length,length,length);
  const hook=mantle(spur,shell,[[-.473,.002,.524,.004],[-.436,.019,.412,.051],[-.381,.039,.266,.102],[-.29,.061,.123,.149],[-.184,.082,.022,.133],[-.08,.079,-.029,.124],[.043,.061,-.096,.089],[.168,.034,-.181,.037],[.264,.002,-.261,.003]],.018);
  hook.rotation.z=side*.33;
  for(let k=0;k<4;k++){
   const u=k*.074;
   cord(spur,k===0?ridge:russet,[[side*.018,-u,.047+u*.44],[side*(.102+u*.28),-.052-u,-.049+u*.7],[side*(.128+u*.29),.01-u,-.206+u*.81]],.038-k*.005,.001,11);
  }
  cord(spur,tooth,[[side*.028,-.076,-.155],[side*.088,-.281,-.019],[side*.121,-.389,.151],[side*.153,-.471,.52]],.026,.001,17);
  spur.traverse(o=>{o.userData.visualOnly=true});
  const pauldron=mantle(arm,shell,[[-.15,.016,.018,.021],[-.11,.102,.018,.072],[-.064,.155,.012,.112],[.018,.179,-.001,.137],[.084,.150,-.021,.096],[.134,.099,-.044,.081],[.168,.021,-.085,.020]],.028);
  pauldron.position.set(side*.112,-.020,-.016);pauldron.rotation.set(-.25,side*.17,side*.65);
  cord(arm,russet,[[side*.086,.092,-.041],[side*.203,.048,.045],[side*.242,-.035,.068]],.045,.003,10);
  cord(arm,russet,[[side*.107,-.046,-.00],[side*.238,-.25,-.076],[side*.273,-.361,-.053]],.145,.080,12);
  bulb(arm,shadow,[side*.266,-.351,-.033],[.094,.109,.092]);
  cord(arm,tendon,[[side*.269,-.347,-.04],[side*.312,-.489,.083],[side*.345,-.625,.205]],.099,.044,12);
  cord(arm,russet,[[side*.310,-.361,.013],[side*.338,-.467,.106],[side*.346,-.568,.178]],.033,.008);
  bulb(arm,tendon,[side*.335,-.652,.235],[.085,.102,.049],side*-.27);
  for(let i=0;i<4;i++){const x=side*(.291+i*.029),f=1-Math.abs(i-1.6)*.12;
   cord(arm,shadow,[[x,-.666,.251],[x+side*.014,-.746,.282],[x+side*.021,-.666-.149*f,.325],[x,-.685-.163*f,.351]],.021,.001);
  }
  const leg=new T.Group();leg.name='eden-intruder-leg';leg.position.set(side*.184,.83,-.025);skeleton.add(leg);legs.push(leg);
  cord(leg,tendon,[[0,0,0],[side*.125,-.15,.095],[side*.201,-.287,.155]],.159,.117,12);
  const kneecap=mantle(leg,shell,[[-.13,.009,.009,.013],[-.09,.075,.016,.046],[-.039,.111,.012,.067],[.024,.118,0,.063],[.089,.075,-.014,.042],[.132,.009,-.027,.009]],.030);kneecap.position.set(side*.168,-.195,.181);kneecap.rotation.set(-.41,side*.17,side*.59);
  cord(leg,tendon,[[side*.195,-.282,.151],[side*.234,-.483,.052],[side*.253,-.603,-.098]],.116,.065,12);
  cord(leg,russet,[[side*.230,-.336,.190],[side*.267,-.444,.120],[side*.264,-.572,.036]],.058,.01);
  const heel=cord(leg,shadow,[[side*.252,-.593,-.111],[side*.279,-.739,-.069],[side*.301,-.769,.093]],.078,.090);
  heel.userData.foot=true;
  for(let i=0;i<3;i++){const x=side*(.239+i*.054);cord(leg,shadow,[[x,-.763,.071],[x+side*.009,-.777,.158],[x+side*.024,-.802,.211]],.035,.001).userData.foot=true;}
 }
 const limbs=[arms[0],arms[1],legs[1],legs[0]];
 // Measure the planted pose from the real geometry, not an arbitrary model origin.
 const bins=30,probe=new T.Vector3(),matrix=new T.Matrix4(),rotation=new T.Matrix4();
 skeleton.updateMatrixWorld(true);
 const footSupport=legs.map(leg=>{
  const table=new Float32Array(bins+1);
  for(let i=0;i<=bins;i++){
   const x=-.55+i*1.10/bins;
   rotation.makeRotationX(x);let floor=Infinity;
   for(const o of leg.children){o.updateMatrix();matrix.multiplyMatrices(rotation,o.matrix);const p=o.geometry.attributes.position;
    for(let n=0;n<p.count;n++){probe.fromBufferAttribute(p,n).applyMatrix4(matrix);floor=Math.min(floor,probe.y);}
   }
   table[i]=-floor;
  }
  return table;
 });
 const startBounds=new T.Box3().setFromObject(skeleton),fallHeight=Math.max(.31,Math.min(.57,-startBounds.min.z+.018));
 function footBase(i,x){
  const k=Math.max(0,Math.min(bins,(x+.55)*bins/1.10)),n=Math.floor(k);
  return T.MathUtils.lerp(footSupport[i][n],footSupport[i][Math.min(n+1,bins)],k-n);
 }

 // All original sole vertices pivot around the ankle. This comes after recording
 // neutral ground height, so the arrival pose can still use its old support data.
 const soles=legs.map((leg,i)=>{
  const joint=new T.Group();joint.name='eden-ankle-'+i;
  joint.position.set(Math.sign(leg.position.x)*.252,-.593,-.111);
  for(const part of leg.children.slice())if(part.userData.foot){
   part.position.sub(joint.position);joint.add(part);
  }
  leg.add(joint);return joint;
 });
 let weight=0;
 const length=Math.hypot(.593,.111),bias=Math.atan2(.111,.593);
 function groundStep(i,travel,power,run,fall){
  // Heel strikes are exactly .62 m apart. During stance ankle motion cancels
  // forward root motion. The swing cubic matches speed at both ends of stance.
  const step=(travel/.62+i)%2,t=Math.max(0,step-1),arc=Math.sin(Math.PI*t);
  const dz=step<=1?.31-.62*step:-.31+.62*t*(-1+t*(6-4*t));
  const x=(Math.asin((.111-dz)/length)-bias)*power;
  const leg=legs[i];
  leg.rotation.x=x+(i?-.44:.46)*fall;
  soles[i].rotation.x=-x+arc*power*.12;
  const rest=footBase(i,0);
  leg.position.y=rest+.593*(Math.cos(x)-1)-.111*Math.sin(x)
    +power*arc*arc*(run?.136:.088)+fall*(footBase(i,leg.rotation.x)-rest);
 }
 // Bind the new silhouette to the current rig after sampling its collision and foot supports.
 // Collapse the curved tendons and lamellae to one indexed mesh per material per joint.
 function weld189(g){
  const layers=new Map();
  for(const node of [...g.children]){
   const src=node.geometry;
   if(!src||!src.index)continue;
   if(!layers.has(node.material))layers.set(node.material,{p:[],uv:[],n:[],i:[]});
   const l=layers.get(node.material),offset=l.p.length/3,att=src.attributes;
   for(const a of att.position.array)l.p.push(a);
   for(const a of att.normal.array)l.n.push(a);
   for(const a of att.uv.array)l.uv.push(a);
   for(const a of src.index.array)l.i.push(a+offset);
   g.remove(node);src.dispose();
  }
  for(const [m,l] of layers){
   const b=new T.BufferGeometry();
   b.setAttribute('position',new T.Float32BufferAttribute(l.p,3));b.setAttribute('normal',new T.Float32BufferAttribute(l.n,3));
   b.setAttribute('uv',new T.Float32BufferAttribute(l.uv,2));b.setIndex(l.i);
   const child=new T.Mesh(b,m);child.name=g.name+'-shell';g.add(child);
  }
  g.traverse(o=>o.userData.visualOnly=true);
 }
 const cage=new T.Group(),face=new T.Group(),claws=[],haunch=new T.Group();
 cage.name='eden-thorax-189';body.add(cage);face.name='eden-sensory-crest-189';head.add(face);body.add(haunch);haunch.name='eden-spine-189';
 for(const [j,s] of [-1,1].entries()){
  for(let i=0;i<7;i++){
   const h=1.425-i*.088,wide=.408-.024*i,z=.363-.017*i;
   cord(cage,ivory,[[s*wide*.65,h+.105,-.121],[s*wide,h+.033,.063],[s*wide*.79,h-.02,z*.73],
     [s*wide*.39,h-.079,z],[s*(.026+i*.009),h-.059,z-.016]],.046-i*.0024,.008,17);
   cord(cage,sinew,[[s*wide*.86,h-.03,.176],[s*wide*.44,h-.099,z-.025],[s*.012,h-.131,z-.038]],.022,.008,9);
   cord(haunch,keratin,[[s*.063,h,-.127],[s*.118,h+.064,-.244],[s*.059,h+.137,-.28]],.062,.003);
  }
  // Sweep from the orbital arch around the jaw, leaving the central eye slit free.
  for(let n=0;n<4;n++){
   const a=n*.025;
   cord(face,n===3?ivory:keratin,[[s*(.052+a),.227-a,-.052],[s*(.079+a),.159-a*.86,.11],
     [s*(.146+a*.65),.058-a*.56,.216-a*.27],[s*(.202+a),-.019-a,.163]],.037,.003,12);
   cord(face,ivory,[[s*.136,-.043-n*.024,.182],[s*.129,-.081-n*.023,.235],[s*(.081-n*.009),-.153-n*.015,.227]],.012,.001);
  }
  for(let i=0;i<3;i++)cord(cage,sinew,[[s*(.12+i*.031),.72,.123],[s*(.078+i*.039),.865,.213],[s*(.034+i*.018),1.21,.294]],.029,.008);
  const c=new T.Group();c.name='eden-flexor-189';c.position.set(s*.328,-.642,.225);arms[j].add(c);claws.push(c);
  for(let i=0;i<4;i++){
   const x=s*(-.047+i*.033),y=-.24-Math.sin(i*.97)*.069;
   cord(c,keratin,[[x,0,0],[x+s*.017,-.094,.078],[x+s*.045,-.188,.141]],.028,.013);
   cord(c,ivory,[[x+s*.017,-.107,.086],[x+s*(.063+i*.009),y+.034,.168+i*.019],[x+s*.017,y,.26+i*.01],[x-s*.033,y+.04,.29]],.022,.0008,13);
  }
  weld189(c);
  for(let i=0;i<3;i++){
   const k=i*.036;
   cord(haunch,ivory,[[s*(.238+k),1.502,.076],[s*(.40+k),1.6,.096],[s*(.51+k),1.68,-.197],[s*(.53+k),1.78,-.28]],.044,.001,14);
  }
 }
 cord(cage,ivory,[[0,1.428,.335],[0,1.21,.33],[0,1.007,.275],[0,.861,.222]],.039,.009,14);
 weld189(cage);weld189(face);weld189(haunch);
 // Paired vibration sensors on the crown fold away during a strike.
 const fans=[];
 for(const side of [-1,1]){
  const pivot=new T.Group();pivot.position.set(.131*side,.128,.004);
  pivot.name='protocol-sensory-fan';head.add(pivot);fans.push(pivot);
  for(let i=0;i<3;i++){
   const h=.214-.031*i;
   const petal=mantle(pivot,i===1?keratin:ridge,[[0,.013,0,.019],[.071,.041,.002,.023],[h*.82,.022,-.042,.017],[h,.001,-.077,.002]],.008);
   petal.rotation.z=-side*(.42+.32*i);petal.position.y=-i*.028;
   const vein=cord(pivot,eye,[[0,.019,.02],[side*.025,.083,.012],[side*.011,h*.74,-.014]],.005,.002,6);
   vein.rotation.z=petal.rotation.z;vein.position.y=petal.position.y;
   petal.userData.visualOnly=vein.userData.visualOnly=true;
  }
 }
 let last=null;
 function reachVisual(t,claw,plant=t,scan=0){
  arms[0].rotation.set(-.86*claw,0,-.24*claw);
  arms[1].rotation.set(-.42*claw,0,.29*claw);
  head.rotation.set((1-t)*.38,scan,0);
  body.rotation.z=(1-plant)*.19;
  legs[0].rotation.x=-.38*(1-plant);
  legs[1].rotation.x=.29*(1-plant);
  for(const [i,leg] of legs.entries())leg.position.y=T.MathUtils.lerp(footBase(i,leg.rotation.x)-.08,footBase(i,0),plant);
 }
 function play(dt,time,travel,mode,age,reduced){
  const k=host.EdenIntruder.animation(mode,age,travel,time,reduced);
  if(!last)last={...k};
  const blend=1-Math.exp(-dt*17);
  for(const n of Object.keys(k))last[n]+=(k[n]-last[n])*blend;
  const a=last;
  const walking=mode==='walk'||mode==='run'||mode==='search';
  weight+=((walking?1:0)-weight)*(1-Math.exp(-dt*23));
  const bearing=Math.cos(travel*Math.PI/.62)*weight*(1-a.fall);
  skeleton.rotation.x=-1.52*a.fall;skeleton.position.y=fallHeight*a.fall;
  body.position.y=a.breath*(1-a.fall);body.rotation.set(-a.attack*.31-a.knock*.47,0,a.sway);
  head.rotation.x=.066+a.breath+a.knock*.39;head.rotation.y=a.scan;
  arms[0].rotation.x=a.arms+a.attack*.46-a.knock*.30;arms[1].rotation.x=-a.arms+a.attack*.72+a.knock*.28;
  arms[1].rotation.z=.15*a.attack+.25*a.fall;
  for(let i=0;i<2;i++)groundStep(i,travel,weight*(1-a.fall),mode==='run',a.fall);
  body.position.y-=bearing*bearing*(reduced?.015:.049);
  body.rotation.y=bearing*(reduced?.023:.095);
  head.rotation.y-=body.rotation.y*.74;
  body.position.x=-a.sway*.62;
  legs[0].rotation.z=-.58*a.fall;legs[1].rotation.z=.54*a.fall;
  // Secondary motion is driven by the existing encounter timeline, including
  // interrupted attacks. The jaw pivots at the cheek instead of scaling the head.
  const alive15=reduced?0:1-a.fall;
  const gape15=alive15*(.055+.039*Math.sin(time*3.1)+Math.max(0,-a.attack)*.74+Math.max(0,a.attack)*.375+a.leap*.86+a.knock*.27);
  for(let i=0;i<2;i++){
   const sign=i===0?-1:1;
   spurs16[i].rotation.set(-.19*gape15,sign*(.09+.27*gape15),sign*(.08+alive15*.057*Math.sin(time*3+i)));
   fans[i].rotation.set(-.6*alive15*(a.knock+Math.abs(a.attack)),a.scan*.31*alive15,sign*alive15*(.21*Math.sin(time*2.7+i)-gape15*.55));
   jaws15[i].rotation.set(-.16*gape15,sign*.71*gape15,sign*gape15);
   plates15[i].rotation.z=sign*(-.36+alive15*(a.breath*2.35-.092*a.attack));
   plates15[i].position.z=.215+alive15*(a.breath*.53+.008*a.knock);
  }
  const pulse=alive15*(a.breath*1.7+.019*Math.sin(time*3.35)+.054*Math.max(0,-a.attack));
  cage.scale.set(1+pulse,1,1+pulse*1.46);cage.rotation.x=alive15*.022*a.knock;
  face.rotation.z=alive15*(.032*Math.sin(time*2.35)-.076*a.scan);
  for(let i=0;i<claws.length;i++){
   const peel=alive15*(.096*Math.sin(3.35*time-i*.7)+.33*a.knock-.55*a.attack-.16*a.leap);
   claws[i].rotation.set(peel,(i?1:-1)*.52*peel,0);
  }
  sinew.emissiveIntensity=alive15*(.032+Math.min(1,Math.abs(a.knock))*.73);
  eye.emissiveIntensity=(1.56+alive15*.42*Math.abs(a.attack))*(1-a.fall);
  return a.leap;
 }

 // Appearance-only additions must not make a larger combat target.
 const contactParts=[],partBounds=new T.Box3();
 mesh.traverse(o=>{if(o.geometry&&!o.userData.visualOnly)contactParts.push(o);});
 function contactBounds(out){
  mesh.updateWorldMatrix(true,true);out.makeEmpty();
  for(const part of contactParts){
   const geo=part.geometry;
   if(geo.boundingBox===null)geo.computeBoundingBox();
   out.union(partBounds.copy(geo.boundingBox).applyMatrix4(part.matrixWorld));
  }
  return out;
 }
 return {mesh,limbs,play,reachVisual,contactBounds,dispose(){for(const t of skins)t.dispose();const resources=new Set();mesh.traverse(o=>{if(o.isMesh){resources.add(o.geometry);resources.add(o.material);}});for(const r of resources)r.dispose();},animate(t,stride,attack,rest){
  const stroke=rest?0:Math.sin(stride*4.4),breath=rest?0:Math.sin(t*4.3);
  body.position.y=.018*breath;body.rotation.z=stroke*.035;head.rotation.x=.066+breath*.039;
  arms[0].rotation.x=stroke*.27+attack*.48;arms[1].rotation.x=-stroke*.27+attack*.78;
  legs[0].rotation.x=-stroke*.29;legs[1].rotation.x=stroke*.29;
 }};
}
host.EdenBreach={spawn,loot,sample,impactAt,climbEnds,bulkhead,nextPoint,sampleGesture,build,createIntruder};
})(typeof window==='undefined'?globalThis:window);
