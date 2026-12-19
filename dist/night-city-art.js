/* Original modular set dressing. Navigation dimensions come from night-city-route. */
(function(host){
'use strict';
function mount(T,R,doc,{low=false,reduced=false}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x09111e);scene.fog=new T.FogExp2(0x1b2a46,low?.027:.021);
 scene.add(new T.HemisphereLight(0xa4bce2,0x303144,.68));
 const moon=new T.DirectionalLight(0xadc2ed,.63);moon.position.set(-23,32,-38);scene.add(moon);
 const fixtureLight=new T.PointLight(0x7fccff,1.4,18,1.3);scene.add(fixtureLight);
 const geo=new T.BoxGeometry(1,1,1),planes=new T.PlaneGeometry(1,1),meshData=new Map(),assets=[],screens=[],traffic=[];
 const solid=(color,roughness=.69,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const lit=color=>new T.MeshBasicMaterial({color});
 const palette={
  asphalt:solid(0x101822,.37,.31),paving:solid(0x293748,.66),seam:solid(0x172433),curb:solid(0xa6b7c5,.59),
  slab:solid(0x405166),steel:solid(0x62798d,.39,.51),frame:solid(0x273b4d,.4,.49),
  dark:solid(0x101d2a,.32,.38),glass:solid(0x1e3446,.19,.53),
  pale:solid(0xa2bac3),wine:solid(0x63384b,.38,.35),cargo:solid(0x586b77),black:solid(0x0b1119),
  white:lit(0xcfdcef),ice:lit(0x91deff),teal:lit(0x36d2d2),warm:lit(0xffc88e),rose:lit(0xe773ae),
  coal:solid(0x324359),blue:solid(0x475f7d),lightSlate:solid(0x677e91),sand:solid(0x6a6774),
  glowBlue:lit(0x446a86),glowWarm:lit(0x927c62),glowGreen:lit(0x528784)
 };
 let seed=34114;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
 const grainCanvas=doc.createElement('canvas');grainCanvas.width=grainCanvas.height=128;
 const grainCtx=grainCanvas.getContext('2d');
 if(grainCtx){
  const pixels=grainCtx.createImageData(128,128);
  for(let i=0;i<128*128;i++){
   const k=i*4,u=i%128,v=Math.floor(i/128);
   const v1=.5+.5*Math.sin(u*Math.PI/16)*Math.cos(v*Math.PI/32),v2=.5+.5*Math.cos((u+2*v)*Math.PI/64);
   const n=Math.floor(72+68*rand()+v1*54+v2*30);pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=n;pixels.data[k+3]=255;
  }
  grainCtx.putImageData(pixels,0,0);
  const texture=new T.CanvasTexture(grainCanvas);texture.wrapS=texture.wrapT=T.RepeatWrapping;
  assets.push(texture);
  for(const name of ['asphalt','paving','curb','slab','coal','lightSlate','blue','sand']){
   const mat=palette[name];
   mat.onBeforeCompile=shader=>{
    shader.uniforms.cityGrain={value:texture};
    shader.vertexShader='varying vec3 cityPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     vec4 cityV = vec4(transformed,1.);
     #ifdef USE_INSTANCING
     cityV = instanceMatrix * cityV;
     #endif
     cityPos = (modelMatrix * cityV).xyz;
     #include <project_vertex>
    `);
    shader.fragmentShader='varying vec3 cityPos; uniform sampler2D cityGrain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 axis = abs(normalize(cross(dFdx(cityPos), dFdy(cityPos))));
     vec2 uv = axis.y > .7 ? cityPos.xz : (axis.x > .7 ? cityPos.zy : cityPos.xy);
     float n1 = texture2D(cityGrain,uv * 0.96).r;
     float n2 = texture2D(cityGrain,uv * 0.173).r;
     diffuseColor.rgb *= mix(.59,1.17,n1) * mix(.72,1.22,n2);
    `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor = clamp(roughnessFactor + (n2-.58)*.28, .16, 1.);
    `);
   };
  }
 }
 const skyGeo=new T.SphereGeometry(112,low?20:36,12);
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color(0x050915)},bottom:{value:new T.Color(0x314467)}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top;uniform vec3 bottom;varying vec3 d;void main(){float v=normalize(d).y;gl_FragColor=vec4(mix(bottom,top,smoothstep(-.075,.59,v)),1.); #include <tonemapping_fragment>\n#include <encodings_fragment>\n}'.replace('; #',';\n#')});
 const sky=new T.Mesh(skyGeo,skyMat);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);assets.push(skyGeo,skyMat);
 function box(k,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(Math.min(w,h,d)<.003)return;
  // Tight spatial batches allow normal Three.js frustum culling.
  const key=k+'|'+Math.round(x/24)+'|'+Math.round(z/24);
  if(!meshData.has(key))meshData.set(key,{k,m:[]});meshData.get(key).m.push([x,y,z,w,h,d,rx,ry,rz]);
 }
 function label(x,y,z,w,h,ang,title,meta,tint='#7fdcff',variant=false){
  const c=doc.createElement('canvas');c.width=640;c.height=192;const p=c.getContext('2d');if(!p)return;
  const g=p.createLinearGradient(0,0,640,192);g.addColorStop(0,'#16354a');g.addColorStop(1,'#0a1422');
  p.fillStyle=g;p.fillRect(0,0,640,192);p.strokeStyle=tint;p.lineWidth=4;p.strokeRect(4,4,632,184);
  p.fillStyle=tint;p.fillRect(26,35,7,111);p.font='bold 49px system-ui';p.fillText(title,52,84,555);
  p.fillStyle='#bad6e7';p.font='24px system-ui';p.fillText(meta,52,132,544);
  p.fillStyle=tint;for(let i=0;i<8;i++)p.fillRect(475+i*15,155,8,2+i%3);
  const texture=new T.CanvasTexture(c);texture.encoding=T.sRGBEncoding;
  const mat=new T.MeshBasicMaterial({map:texture});const a=new T.Mesh(planes,mat);
  a.position.set(x,y,z);a.scale.set(w,h,1);a.rotation.y=ang;scene.add(a);assets.push(texture,mat);
  box('frame',x-Math.sin(ang)*.073,y,z-Math.cos(ang)*.073,w+.12,h+.12,.13,0,ang);
  if(variant)screens.push({c,p,texture,tint,title,last:-1});
 }
 const B=R.bounds;
 for(let i=0;i<28;i++){
  const side=i%3, x=side===0?-69-rand()*14:side===1?67+rand()*12:(rand()-.5)*140;
  const z=side===2?-116-rand()*17:-102+rand()*113, w=6+rand()*8,d=6+rand()*8, h=15+rand()*33;
  box('coal',x,h*.5,z,w,h,d);box('dark',x+w*.15,h+.8,z-d*.12,w*.48,1.62,d*.56);
  if(i%3===0)box('rose',x,h+1.68,z,.19,.15,.19);
 }
 box('paving',0,-.17,(B.z0+B.z1)/2,B.x1-B.x0,.31,B.z1-B.z0);
 for(let x=-60;x<=60;x+=4) box('seam',x,-.011,-46,.025,.013,122);
 for(let z=-106;z<=14;z+=3) box('seam',0,-.009,z,123,.014,.028);
 for(const road of R.roads){
  const a=road.axis==='z',len=road.until-road.from,mid=(road.from+road.until)/2;
  box('asphalt',a?road.at:mid,.002,a?mid:road.at,a?road.width:len,.011,a?len:road.width);
  for(const s of [-1,1]){
   const edge=road.at+s*(road.width*.5+.09);
   for(let p=road.from+.64;p<road.until-.7;p+=1.38){
    const x=a?edge:p,z=a?p:edge;
    if(R.roads.some(o=>o!==road&&o.axis!==road.axis&&(a?x:z)>o.from&&(a?x:z)<o.until&&Math.abs((a?z:x)-o.at)<o.width*.5+.34))continue;
    box('curb',x,.029,z,a?.19:1.28,.046,a?1.28:.19);
   }
  }
  for(let p=road.from+2;p<road.until-2;p+=4.24){
   const x=a?road.at:p,z=a?p:road.at;
   if(R.roads.some(o=>o!==road&&o.axis!==road.axis&&(a?x:z)>o.from&&(a?x:z)<o.until&&Math.abs((a?z:x)-o.at)<o.width*.58))continue;
   box('pale',x,.014,z,a?.09:1.8,.01,a?1.8:.09);
  }
 }
 for(const zz of [-21.12,-54.23,-76.81]){
  for(let x=-5.4;x<7.2;x+=.82)box('pale',x,.021,zz,.42,.013,2.1);
  box('steel',-6.46,.027,zz,1.32,.04,2.08);
 }
 // Facades with recessed dark glazing and projecting columns, mullions and slab noses.
 for(const b of R.buildings){
  const mat=['coal','blue','lightSlate','sand'][Math.floor(rand()*4)];
  box(mat,b.x,b.h*.5,b.z,b.w-.05,b.h,b.d-.05);
  box('frame',b.x,.38,b.z,b.w+.08,.76,b.d+.08);
  box('slab',b.x,b.h+.15,b.z,b.w+.2,.31,b.d+.2);
  box('frame',b.x-b.w*.12,b.h+.87,b.z+b.d*.10,b.w*.54,1.45,b.d*.54);
  box('dark',b.x+b.w*.24,b.h+.74,b.z-b.d*.18,b.w*.16,1.05,b.d*.21);
  for(const [side,axis] of [[-1,'x'],[1,'x'],[-1,'z'],[1,'z']]){
   const face=axis==='x'?b.x+side*b.w*.5:b.z+side*b.d*.5;
   const len=axis==='x'?b.d:b.w,mid=axis==='x'?b.z:b.x;
   const f=(k,u,v,off,w,h,d)=>axis==='x'?box(k,face+side*off,v,u,d,h,w):box(k,u,v,face+side*off,w,h,d);
   const count=Math.floor(len/2.26),width=len/count;
   for(let i=0;i<=count;i++)f('slab',mid-len*.5+i*width,b.h*.5,.07,.155,b.h,.19);
   for(let y=2.2;y<b.h-1.1;y+=2.72){
    f('frame',mid,y-1.1,.10,len,.13,.24);
    for(let i=0;i<count;i++){
     if(low&&y>20&&i%2===0)continue;
     const u=mid-len*.5+(i+.5)*width,c=rand();
     const service=b.type==='service',office=b.type==='office';
     if(service&&y>5.1&&i%3===1){f('slab',u,y,.065,width*.77,1.67,.18);continue;}
     const heat=c<.13?'glowWarm':c<.25?'glowBlue':c<.31?'glowGreen':'glass';
     f('frame',u,y,.036,width*.81,1.59,.099);f(heat,u,y,.09,width*.73,1.39,.024);
     if(!low||y<8)f('steel',u-width*.14,y,.111,.038,1.39,.036);
     if(!office&&y>4&&i%3===1){f('slab',u,y-.82,.58,width*.89,.14,1.01);f('frame',u,y-.53,1.04,width*.84,.055,.05);}
     if(office&&i%3===0)f('steel',u+width*.42,y,.23,.06,2.4,.41);
     if(c<.15)f('pale',u,y-.34,.11,width*.64,.075,.015);
    }
   }
  }
  if(b.h>18)box('rose',b.x-b.w*.33,b.h+.33,b.z+b.d*.34,.19,.17,.19);
 }
 const [sqx,sqz]=R.squareExit;
 label(sqx,3.83,sqz,3.77,1.10,0,'ПЛОЩАДЬ','ПЕШИЙ ПЕРЕХОД','#7fdcff',true);
 for(const side of [-1,1]){
  box('steel',sqx+side*1.89,1.67,sqz,.15,3.34,.19);
  box('teal',sqx+side*1.89,1.21,sqz+.13,.066,1.93,.031);
 }
 box('slab',sqx,3.23,sqz,4.2,.13,.29);
 const bSign=[[-14.8,3.8,.91,4.2,1.1,Math.PI,'СТАНЦИЯ 07','ПОСАДОЧНЫЙ ТЕРМИНАЛ'],[13.3,5.25,-13.46,5.9,1.4,0,'СЕВЕРНЫЙ КВАРТАЛ','ТРАНЗИТНЫЙ ОКРУГ · 2089'],[-32.99,5.17,-14.2,5.7,1.54,Math.PI/2,'КВАНТ','ДОМАШНИЕ СИСТЕМЫ'],[36.06,6.2,-52.7,5.4,1.37,-Math.PI/2,'ВОСТОК','АВТОМАТИЧЕСКАЯ СЕТЬ'],[8.7,7.8,-61.75,6.1,1.59,0,'СИНАПС','ГОРОДСКИЕ ИНТЕРФЕЙСЫ'],[19.3,12.4,-101.73,6.7,1.61,0,'ПОЛЮС','ТОРГОВЫЙ КОМПЛЕКС']];
 for(const [x,y,z,w,h,a,title,meta] of bSign)label(x,y,z,w,h,a,title,meta,title==='КВАНТ'?'#ff8fc8':'#7fdcff',title==='СИНАПС');
 // Distinct traversable roofs, door headers and light wells; collision is held by the route module.
 for(const [name,q] of Object.entries(R.interiors)){
  const w=q.x1-q.x0,d=q.z1-q.z0,x=(q.x0+q.x1)/2,z=(q.z0+q.z1)/2;
  box('slab',x,q.h+.13,z,w+.49,.28,d+.49);
  box(name==='market'?'steel':'slab',x,.014,z,w-.25,.028,d-.25);
  for(let i=q.z0+1.6;i<q.z1-1;i+=2.1)box('dark',x,.032,i,w-.3,.007,.024);
  for(let i=q.x0+1.8;i<q.x1-1;i+=2.65){
   box('frame',i,q.h-.16,z,.33,.23,d-.2);
   for(const s of [-1,1])box(name==='utility'?'warm':'white',i,q.h-.293,z+s*d*.24,.12,.021,d*.31);
  }
  for(const s of [-1,1]){
   box('frame',x,.19,z+s*(d*.5-.17),w-.36,.33,.08);
  }
  for(const e of R.entries.filter(a=>a.id===name)){
   const u=(e.lo+e.hi)*.5,span=e.hi-e.lo,a=e.axis==='x';
   const f=(k,v,y,n,w,h,deep)=>a?box(k,e.at+n,y,v,deep,h,w):box(k,v,y,e.at+n,w,h,deep);
   const cfg=R.thresholdStyles[name],into=e.axis==='x'?(e.at===q.x0?1:-1):(e.at===q.z0?1:-1);
   f(cfg.frame,u,cfg.head,0,span+.18,.26,cfg.depth);
   f(cfg.light,u,cfg.head-.142,-into*cfg.depth*.19,span*.74,.035,.15);
   f(cfg.floor,u,.033,0,span-.28,.009,cfg.depth);
   for(const side of [-1,1]){
    const edge=u+side*(span*.5-.065);
    f('steel',edge,cfg.head*.5,0,.108,cfg.head,cfg.depth);
    f(cfg.light,edge-side*.15,.135,into*cfg.depth*.19,.035,.065,cfg.depth*.53);
   }
   for(const k of [-.32,-.12,.12,.32])f('frame',u,.039,k*cfg.depth,span-.37,.008,.035);

  }
 }
 for(const p of R.partitions){
  const side=p.w<p.d,len=side?p.d:p.w,at=side?p.z:p.x;
  box('slab',p.x,p.h*.5,p.z,p.w,p.h,p.d);
  for(const s of [-1,1]){
   const f=(k,u,y,off,w,h,d)=>side?box(k,p.x+s*off,y,u,d,h,w):box(k,u,y,p.z+s*off,w,h,d);
   f('frame',at,.22,.186,len,.37,.09);f('dark',at,p.h-.66,.185,len,.48,.065);
   for(let u=at-len*.5+.73;u<at+len*.5-.63;u+=1.58){
    f(p.zone==='market'?'glass':'frame',u,2.03,.182,1.34,2.03,.063);
    f('steel',u-.56,2.01,.22,.065,2.03,.031);f('slab',u,1,.215,1.36,.1,.036);
   }
  }
 }
 label(-8.98,3.9,-33.95,4.4,1.08,Math.PI/2,'СЕВЕР','ПРОДУКТЫ · КАССА 01','#ffc485');
 label(11.84,4.26,-53.7,4.7,1.15,-Math.PI/2,'ТРАНСПОРТ','СТАНЦИЯ 07 · РЕЙСЫ','#7fdcff',true);
 label(-16.29,3.85,-73.5,4.0,1.02,Math.PI/2,'ДЕПО','СЛУЖЕБНЫЙ ВХОД');
 label(-17.7,2.65,-26.73,3.9,.95,Math.PI,'КАССА 01','ТЕРМИНАЛ ГОТОВ','#ffc485');
 label(24.47,2.52,-55.14,3.3,.88,0,'ДИСПЕТЧЕР','ОЖИДАНИЕ ОПЕРАТОРА','#7fdcff');
 for(const p of R.fixtures){
  const {x,z,w,d,h,kind}=p;
  if(kind==='car'||kind==='bus'){
   const bus=kind==='bus';
   box('dark',x,.38,z,w*.975,.40,d*.94);box(bus?'blue':'wine',x,bus?1.34:.67,z,w,bus?1.53:.63,d*.99);
   box('glass',x,h-.41,z,w*.91,bus?.79:.65,d*(bus?.88:.54));
   box(bus?'pale':'steel',x,h-.075,z,w*.86,.145,d*(bus?.91:.48));
   for(const a of [-1,1])for(const b of [-1,1]){
    box('black',x+a*w*.43,.33,z+b*d*.29,.33,.59,bus?.88:.69);
    box('steel',x+a*w*.489,.34,z+b*d*.29,.055,.27,.25);
    box(b>0?'rose':'white',x+a*w*.34,bus?.88:.59,z+b*d*.494,w*.22,.12,.038);
   }
   for(let j=1;bus&&j<7;j++)for(const a of [-1,1])box('frame',x+a*w*.47,h-.46,z-d*.41+j*d*.113,.056,.80,.068);
   if(bus)label(x,h-.46,z+d*.499,w*.63,.36,0,'07 · АВТОРЕЙС','ПРИЁМНАЯ СТАНЦИЯ','#ffbe82');
  }else if(kind==='shelter'){
   box('frame',x,h-.08,z,w,.16,d);
   for(const a of [-1,1])for(const b of [-1,1])box('steel',x+a*w*.42,1.31,z+b*d*.43,.12,2.62,.12);
   box('glass',x+w*.43,1.25,z,.065,2.46,d*.84);box('ice',x,h-.18,z,.13,.04,d*.85);
   label(x-w*.46,1.81,z+.9,1.7,.64,-Math.PI/2,'РЕЙС 07','ПО РАСПИСАНИЮ','#7fdcff',true);
  }else if(kind==='shelf'){
   for(const a of [-1,1])for(const b of [-1,1])box('steel',x+a*w*.45,h*.5,z+b*d*.45,.072,h,.072);
   for(let j=0;j<4;j++){
    const y=.18+.39*j;box('slab',x,y,z,w,.062,d);
    for(let k=0;k<12;k++){
     if(rand()<.18)continue;
     const ax=d>w?x+(rand()-.5)*.4:x-w*.43+(k%11)*w*.084;
     const az=d>w?z-d*.43+(k%11)*d*.084:z+(rand()-.5)*.38;
     const hh=.13+rand()*.16;
     box(['pale','wine','cargo','blue','sand'][k%5],ax,y+.044+hh*.5,az,.16+rand()*.13,hh,.19);
    }
   }
  }else if(kind==='fence'){
   box('steel',x,h-.06,z,w,.065,d);
   for(let k=-w*.5+.28;k<w*.5;k+=.23)box('frame',x+k,h*.5,z,.067,h,.075);
  }else if(kind==='planter'){
   box('slab',x,.38,z,w,.76,d);box('dark',x,.77,z,w*.88,.06,d*.88);
   for(let k=0;k<17;k++)box('cargo',x+(rand()-.5)*w*.75,.86+rand()*.13,z+(rand()-.5)*d*.73,.07,.31,.06,rand()-.5,rand(),rand()-.5);
  }else if(!['armourWall','display'].includes(kind)){
   box('dark',x,.13,z,w*.94,.26,d*.86);box(kind==='cargo'?'cargo':'blue',x,h*.49,z,w*.97,h*.83,d*.97);
   box('steel',x,h-.068,z,w,.136,d);box('frame',x,h*.65,z+d*.491,w*.89,.21,.03);
   for(let k=0;k<7;k++)box('pale',x+w*(k-3)*.10,h*.65,z+d*.505,.049,.063,.017);
   if(kind==='counter'||kind==='terminal')box('teal',x+w*.33,h-.22,z+d*.512,.21,.061,.03);
  }
 }
 const t=R.terrace,mid=(t.x0+t.x1)*.5,tw=t.x1-t.x0,aRamp=R.terraceAccess;
 for(const [a,b,ha,hb] of [[t.start,t.topStart,0,t.high],[t.topStart,t.topEnd,t.high,t.high],[t.topEnd,t.end,t.high,0]]){
  const slope=Math.atan2(hb-ha,a-b),len=Math.hypot(a-b,ha-hb);
  box('steel',mid,(ha+hb)*.5-.078,(a+b)*.5,tw,.158,len,slope);
  for(let j=1;j<Math.ceil((a-b)*1.7);j++){
   const k=j/Math.ceil((a-b)*1.7),z=a+(b-a)*k,y=R.terrain(mid,z);
   box('frame',mid,y+.011,z,tw-.12,.022,.036,slope);
  }
  for(const edge of [t.x0+.025,t.x1-.025]){
   const clear=edge>mid&&a===t.topStart;
   const spans=clear?[[a,aRamp.z1],[aRamp.z0,b]]:[[a,b]];
   for(const [from,to] of spans){
    const y0=R.terrain(mid,from),y1=R.terrain(mid,to);
    box('frame',edge,(y0+y1)*.5+.96,(from+to)*.5,.098,.105,Math.hypot(from-to,y0-y1),slope);
    for(let z=from-.4;z>to+.12;z-=1.44)box('steel',edge,R.terrain(mid,z)+.47,z,.096,.93,.1);
   }
  }
 }
 for(let z=-65;z>=-77;z-=4)for(const x of [t.x0+.24,t.x1-.24])if(x<mid||z<aRamp.z0||z>aRamp.z1)box('frame',x,1.04,z,.2,2.08,.24);
 const az=(aRamp.z0+aRamp.z1)*.5,aw=aRamp.z1-aRamp.z0,ar=aRamp.x1-aRamp.x0;
 const angle=-Math.atan2(aRamp.high,ar),run=Math.hypot(ar,aRamp.high),ax=(aRamp.x0+aRamp.x1)*.5;
 const depth=.16;
 box('steel',ax+Math.sin(angle)*depth*.5,aRamp.high*.5-Math.cos(angle)*depth*.5,az,run,depth,aw,0,0,angle);
 for(const side of [aRamp.z0+.055,aRamp.z1-.055]){
  box('frame',ax,aRamp.high*.5+.92,side,run,.09,.095,0,0,angle);
  for(let i=0;i<5;i++){
   const x=aRamp.x0+.12+i*(ar-.24)/4;
   box('steel',x,R.terrain(x,side)+.44,side,.09,.88,.09);
  }
  for(const x of [aRamp.x0+.18,aRamp.x1-.22])box('teal',x,R.terrain(x,side)+.89,side,.12,.06,.12);
 }
 for(const x of [aRamp.x0+.19,aRamp.x1-.21])box('teal',x,R.terrain(x,az)+.011,az,.055,.022,aw-.32,0,0,angle);
 label(t.x0+.82,t.high+1.21,-74.7,1.4,.51,0,'ОБЗОР','РАМПА К ПРОСПЕКТУ');
 label(aRamp.x1+.28,1.43,aRamp.z0+.18,1.2,.43,Math.PI/2,'ПОДЪЁМ','СМОТРОВАЯ');

 // Tracked observations have quiet guide lamps rather than floating placeholder geometry.
 for(const [id,p] of Object.entries(R.landmarks)){
  const y=R.terrain(p.x,p.z);
  box('teal',p.x,y+.048,p.z,.75,.016,.026);box('teal',p.x,y+.048,p.z+.46,.75,.016,.026);
  if(id==='utility')label(p.x-1.01,1.27,p.z-.4,1.3,.52,Math.PI/2,'АКТ 07','ДОСТУП ОТКРЫТ');
 }
 for(const x of [-7.01,8.52])for(let z=-10.3;z>-95;z-=9.5){
  if(!R.pass(x,z,.25)||R.terrain(x,z)>.07)continue;
  box('frame',x,.04,z,.53,.044,.67);
  for(let i=0;i<6;i++)box('steel',x-.21+i*.085,.067,z,.031,.011,.58);
 }
 for(const [x,z] of [[-8.6,-7.2],[11.3,-17.5],[-8.9,-40.2],[-12.7,-45.4],[32.6,-44.1]]){
  box('dark',x,.34,z,.26,.68,.26);box('steel',x,.69,z,.28,.13,.28);box('teal',x,.59,z+.143,.095,.044,.023);
 }
 function junction(x,z,o){
  for(const [side,axis] of [[1,'z'],[-1,'x']]){
   const xx=x+side*.36,zz=z+side*.36;
   box('steel',xx,1.65,zz,.103,3.3,.104);box('dark',xx,2.91,zz,.32,.79,.34);
   const lights=[];
   for(let j=0;j<3;j++){
    const mat=new T.MeshBasicMaterial({color:0x263244});assets.push(mat);
    const lamp=new T.Mesh(geo,mat);lamp.scale.set(axis==='z'?.16:.055,.13,axis==='z'?.055:.16);
    lamp.position.set(xx+(axis==='x'?-.19:0),3.12-j*.21,zz+(axis==='z'?.19:0));scene.add(lamp);lights.push(mat);
   }
   traffic.push({lights,axis,o});
  }
 }
 junction(8.27,-20.3,0);junction(-7.3,-53.85,9);junction(8.36,-77.91,15);
 const lamps=[];
 for(const a of [[-7.25,-3.5],[8.93,-10.65],[-9.04,-24.99],[9.33,-30.37],[-8.23,-44.71],[9.39,-58.72],[-9.4,-61.01],[9.08,-79.2],[11.3,-95.42],[-24.8,-48.3],[-32.53,-60.2],[33.05,-38.1],[33.1,-74.2],[28.7,-88.9]]){
  const [x,z]=a;if(!R.pass(x,z,.13)||R.terrain(x,z)>.1)continue;
  const s=x<0?1:-1;box('frame',x,.27,z,.31,.54,.32);
  box('steel',x,2.29,z,.134,4.58,.13);box('steel',x+s*.61,4.52,z,1.22,.13,.14);
  box('dark',x+s*1.13,4.48,z,.61,.20,.36);box('ice',x+s*1.13,4.37,z,.53,.025,.27);
  lamps.push([x+s*1.13,4.37,z]);
 }
 for(const s of [-1,1]){
  const x=s*60.97;
  for(let z=-104;z<13;z+=5)box('frame',x,1.09,z,.15,2.18,.15);
  box('steel',x,1.56,-46,.075,.076,120);box('steel',x,.72,-46,.075,.076,120);
 }
 // Soft pools on the street supplement the closest active light without per-lamp shader cost.
 const bc=doc.createElement('canvas');bc.width=128;bc.height=128;
 const bg=bc.getContext('2d');
 if(bg){
  const grad=bg.createRadialGradient(64,64,1,64,64,63);grad.addColorStop(0,'rgba(161,208,255,.55)');grad.addColorStop(.38,'rgba(148,191,246,.23)');grad.addColorStop(1,'rgba(104,144,210,0)');
  bg.fillStyle=grad;bg.fillRect(0,0,128,128);
  const map=new T.CanvasTexture(bc),m=new T.MeshBasicMaterial({map,transparent:true,opacity:.36,depthWrite:false,blending:T.AdditiveBlending});
  assets.push(map,m);
  const pools=new T.InstancedMesh(planes,m,lamps.length),d=new T.Object3D();
  for(let i=0;i<lamps.length;i++){
   const [x,,z]=lamps[i];d.position.set(x,.04,z);d.rotation.x=-Math.PI*.5;d.scale.set(8.4,9.3,1);d.updateMatrix();pools.setMatrixAt(i,d.matrix);
  }
  pools.frustumCulled=false;scene.add(pools);
 }
 const relay=R.branchFinds.relayReceipt,manifest=R.branchFinds.sealedManifest;
 for(const [p,finish] of [[relay,'blue'],[manifest,'frame']]){
  box(finish,p.x,.52,p.z,1.05,1.04,.56);box('steel',p.x,1.035,p.z,p.w,.064,p.d);
  box('pale',p.x-.11,1.084,p.z,.41,.026,.29,0,.13);box('dark',p.x+.27,1.105,p.z,.21,.076,.10);
 }
 label(relay.x,1.57,relay.z-.32,1.47,.45,0,'РЕЙС 07','ЛИСТ ДИСПЕТЧЕРА');
 label(manifest.x,1.43,manifest.z-.31,.96,.35,0,'КОПИИ','У ЗАМКА СХЕМА');
 const exercise=R.practiceBeam;
 box('frame',exercise.x,exercise.h*.5,exercise.z,exercise.w,exercise.h,exercise.d);
 box('steel',exercise.x,exercise.h-.022,exercise.z,exercise.w,.044,exercise.d+.02);
 for(const side of [-1,1]){
  const z=exercise.z+side*exercise.approach;
  box('teal',exercise.x,.036,z,exercise.w,.022,.059);
  for(const x of [exercise.x-.76,exercise.x+.76])box('warm',x,exercise.h-.07,exercise.z+side*(exercise.d*.5+.013),.25,.085,.025);
 }
 label(exercise.x-1.42,.96,exercise.z+.18,1.3,.42,0,'ПРЫЖОК','БЕЗОПАСНЫЙ БАРЬЕР');
 const marker=R.polarBeacon,beacon=new T.Group();
 beacon.name='city:polar-beacon';beacon.position.set(marker.x,marker.base,marker.z);scene.add(beacon);
 const addBeacon=(key,x,y,z,w,h,d,angle=0)=>{
  const part=new T.Mesh(geo,palette[key]);part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.z=angle;beacon.add(part);
 };
 addBeacon('steel',0,.12,0,2.52,.34,1.58);
 addBeacon('frame',0,2.2,0,.49,4.35,.46);
 addBeacon('teal',0,2.35,.25,.16,2.8,.048);
 const rise=marker.high-4.1,arm=Math.hypot(marker.halfSpan,rise);
 for(const side of [-1,1]){
  const angle=-side*Math.atan2(marker.halfSpan,rise);
  addBeacon('frame',side*marker.halfSpan*.5,4.1+rise*.5,0,.41,arm,.37,angle);
  addBeacon('teal',side*marker.halfSpan*.5,4.1+rise*.5,.204,.185,arm-.2,.051,angle);
  addBeacon('ice',side*marker.halfSpan,marker.high,.025,.44,.34,.43);
 }
 label(marker.x,marker.base+1.14,marker.z+.83,2.18,.53,0,'ПОЛЮС','СЕВЕРНАЯ ГАЛЕРЕЯ');
 const lock=R.depotShortcut;
 const gate=new T.Group();gate.name='city:depot-shortcut';gate.position.set(lock.x,0,lock.z);scene.add(gate);
 for(const side of [-1,1]){
  const panel=new T.Mesh(geo,palette.frame);panel.position.set(0,1.28,side*lock.d*.25);
  panel.scale.set(.18,2.50,lock.d*.5-.035);gate.add(panel);
  const marker=new T.Mesh(geo,palette.warm);marker.position.set(.103,1.59,side*.36);
  marker.scale.set(.026,.072,.51);gate.add(marker);
 }
 for(const side of [-1,1])box('steel',lock.x,1.32,lock.z+side*lock.d*.5,.34,2.64,.15);
 box('steel',lock.x,2.62,lock.z,.34,.18,lock.d+.16);
 box('teal',lock.releaseX,1.17,lock.releaseZ,.16,.12,.17);
 label(lock.x+.205,2.84,lock.z,1.72,.44,Math.PI/2,'ДЕПО','ВЫХОД ИЗНУТРИ','#ffbc80');
 label(lock.releaseX,1.43,lock.releaseZ,.85,.39,0,'ЗАМОК','ОТКРЫТЬ ВЫХОД');
 for(const locked of R.accessPoints.filter(p=>p.kind!=='depot')){
  const type=R.accessKinds[locked.kind],axis=locked.w<locked.d;
  const offset=locked.kind==='square'?0:Math.min(.33,(axis?locked.w:locked.d)*.5+.08);
  const y=locked.kind==='gallery'?3.19:locked.kind==='archive'?3.03:2.58;
  for(const side of [-1,1]){
   const x=locked.x+(axis?side*offset:0),z=locked.z+(!axis?side*offset:0);
   const ang=(axis?side*Math.PI/2:side===1?0:Math.PI);
   label(x,y,z,locked.kind==='archive'?1.56:2.17,.41,ang,type.title,
    ({key:'КОНТЕЙНЕР 07',file:'ЖУРНАЛ',flag:'ВОСТОЧНЫЙ ВЫХОД',sample:'СТЕНД У ВИТРИН',power:'СХЕМА В ЗАЛЕ'})[type.glyph],type.color);
  }
 }
 const assay=R.assayGate,bench=R.assayBench,locker=R.assayCase,room=R.assayRoom;
 const pod=new T.Mesh(geo,palette.frame);pod.position.set(assay.x,1.31,assay.z);
 pod.scale.set(assay.w,2.62,assay.d);pod.name='city:assay-door';scene.add(pod);
 const assayTrace=new T.Mesh(geo,palette.warm);assayTrace.position.set(bench.x-.12,bench.h+.032,bench.z+.198);
 assayTrace.scale.set(.48,.013,.046);assayTrace.name='city:assay-trace';scene.add(assayTrace);
 box('steel',assay.x,2.70,assay.z,assay.w+.18,.16,.35);
 for(const side of [-1,1])box('steel',assay.x+side*assay.w*.5,1.37,assay.z,.13,2.74,.34);
 box('blue',bench.x,bench.h*.5,bench.z,bench.w,bench.h,bench.d);
 box('pale',bench.x-.11,bench.h+.016,bench.z+.15,.55,.033,.24);
 box('glass',bench.x+.26,1.29,bench.z-.11,.28,.28,.25);
 box('frame',locker.x,.59,locker.z,locker.w,1.18,locker.d);
 box('pale',locker.x,1.206,locker.z,.51,.033,.29);
 box('slab',(room.x0+room.x1)*.5,room.height+.077,(room.z0+room.z1)*.5,room.x1-room.x0,.155,room.z1-room.z0);
 label(bench.x,1.78,bench.z-.18,1.29,.43,0,'СТЕНД С-04','ЦВЕТ / ЦВЕТ ЧЕРТЫ','#a9e3aa');
 const service=R.transitCircuit,barrier=new T.Mesh(geo,palette.dark),lamp=new T.Mesh(geo,palette.teal);
 barrier.name='city:transit-service-door';barrier.scale.set(service.gate.w,2.77,.17);
 barrier.position.set(service.gate.x,1.385,service.gate.z);scene.add(barrier);
 lamp.name='city:transit-service-ready';lamp.scale.set(service.gate.w*.69,.075,.09);
 lamp.position.set(service.gate.x,3.04,service.gate.z+.12);scene.add(lamp);
 const panel=service.panel,diagram=service.diagram;
 box('frame',panel.x,1.08,panel.z,.31,.76,.31);
 box('pale',panel.x,1.52,panel.z,.45,.16,.28);
 label(panel.x,1.78,panel.z-.13,1.27,.41,0,'РЕЗЕРВ','СТРЕЛКА / ЗАЛ');
 label(diagram.x,1.5,diagram.z-.15,1.69,.55,0,'СХЕМА','КОНТУР А / КОНТУР Б','#d3d9b2');
 label(service.gate.x,2.96,service.gate.z+.24,1.88,.42,0,'СТРЕЛКА','СЕВЕРНЫЙ ВЫХОД');
 const rest=R.recoveryBay,bed=rest.bed,bx=(rest.x0+rest.x1)*.5,bz=(rest.z0+rest.z1)*.5;
 box('slab',bx,rest.h+.08,bz,rest.x1-rest.x0,.16,rest.z1-rest.z0);
 box('pale',bx,.035,bz,rest.x1-rest.x0-.34,.06,rest.z1-rest.z0-.41);
 box('steel',bed.x,.27,bed.z,bed.w,.54,bed.d);
 box('pale',bed.x,.61,bed.z,bed.w-.07,.14,bed.d-.06);
 box('white',bed.x,.73,bed.z-.58,bed.w-.18,.10,.46);
 box('teal',bx,rest.h-.09,bz,rest.x1-rest.x0-.75,.045,.095);
 box('frame',(rest.door0+rest.door1)*.5,2.52,rest.z1,rest.door1-rest.door0+.16,.23,.33);
 label((rest.door0+rest.door1)*.5,2.52,rest.z1+.182,2.03,.39,0,'ВОССТАНОВЛЕНИЕ','ТИХАЯ КОМНАТА','#a7ecd0');
 label(rest.point[0],1.53,rest.z0+.15,1.51,.44,0,'ЭВА','СВЯЗЬ / РЕЗЕРВ');
 const yard=R.titanArena;
 for(const [o,key] of [[yard.island,'blue'],[yard.cover,'frame']]){
  box(key,o.x,o.h*.5,o.z,o.w,o.h,o.d);
  box('steel',o.x,o.h-.11,o.z,o.w+.06,.22,o.d+.07);
  for(const s of [-1,1]){
   box('dark',o.x+s*(o.w*.5-.24),o.h*.51,o.z+o.d*.503,.19,o.h*.69,.06);
   box('warm',o.x+s*(o.w*.5-.23),.46,o.z-o.d*.50,.16,.087,.026);
  }
 }
 const dx=yard.deck,zc=(dx.z0+dx.z1)*.5,depthPad=dx.z1-dx.z0,lenPad=Math.hypot(dx.ramp,dx.high);
 box('slab',(dx.x0+dx.x1)*.5,dx.high*.5,zc,dx.x1-dx.x0-2*dx.ramp,dx.high,depthPad);
 for(const side of [-1,1]){
  const angle=side*Math.atan2(dx.high,dx.ramp),left=side===1,mid=left?dx.x0+dx.ramp*.5:dx.x1-dx.ramp*.5;
  box('steel',mid+Math.sin(angle)*.06,dx.high*.5-Math.cos(angle)*.06,zc,lenPad,.12,depthPad,0,0,angle);
 }
 for(const edge of [dx.z0+.055,dx.z1-.055]){
  box('teal',(dx.x0+dx.x1)*.5,dx.high+.024,edge,dx.x1-dx.x0-2*dx.ramp,.044,.061);
 }
 label(yard.island.x,2.50,yard.island.z+yard.island.d*.5+.08,1.62,.49,0,'ГРУЗОВОЙ ДВОР','ОБХОД С ДВУХ СТОРОН');
 label(yard.escape[0],2.96,yard.escape[1],1.66,.48,0,'ПЛОЩАДЬ','ВОСТОЧНЫЙ ВЫХОД','#ffc296');
 for(const [x,z] of [yard.ingress,yard.escape])for(const side of [-1,1])box('warm',x+side*.46,.058,z,.079,.018,1.23,0,side*.38);
 const c=R.hiddenCache;
 for(const x of [c.x-1.6,c.x,c.x+1.6]){
  box('frame',x,1.12,c.z-.074,c.width+.13,.59,.22);
  box('dark',x,1.12,c.z+.053,c.width-.06,.44,.036);
  if(x===c.x)continue;
  for(let j=0;j<7;j++)box('steel',x, .934+j*.064,c.z+.098,c.width-.19,.031,.053);
 }
 const hatch=new T.Group();hatch.name='city:secret-hatch';hatch.position.set(c.x-c.width*.5,1.12,c.z+.12);scene.add(hatch);
 function secretPart(owner,mat,x,y,z,w,h,d){
  const g=new T.Mesh(geo,palette[mat]);g.position.set(x,y,z);g.scale.set(w,h,d);owner.add(g);return g;
 }
 for(let j=0;j<7;j++)secretPart(hatch,'steel',c.width*.5,-.186+j*.064,0,c.width-.17,.04,.05).material=palette.steel;
 for(const x of [.21,.34])secretPart(hatch,'pale',x,.18,.035,.038,.061,.014);
 const recovered=new T.Group();recovered.name='city:secret-cassette';recovered.position.set(c.x,1.06,c.z+.034);scene.add(recovered);
 secretPart(recovered,'blue',0,0,.026,.29,.15,.11);
 secretPart(recovered,'warm',0,.007,.084,.173,.035,.009);
 const gallery=host.EdenNightCityGallery?.mount(T,R,scene,box,label,doc,{low,reduced});
 const d=new T.Object3D(),local=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5)),piece=new T.Box3();
 function useMatrix([x,y,z,w,h,dep,rx,ry,rz]){
  d.position.set(x,y,z);d.scale.set(w,h,dep);d.rotation.set(rx,ry,rz);d.updateMatrix();return d.matrix;
 }
 const ruins=host.Frontier?.ruins(T,scene,R,box,low);
 const alloy=host.Lumen?.surface(T,'alloy',low);
 for(const m of [palette.steel,palette.cargo,palette.frame,palette.dark,palette.slab,palette.asphalt,palette.paving])alloy?.apply(m,.036);
 const batches=[];
 for(const [key,{k,m}] of meshData){
  const bb=new T.Box3();
  for(const a of m)bb.union(piece.copy(local).applyMatrix4(useMatrix(a)));
  bb.expandByScalar(.035);
  batches.push({key,k,m,bb,obj:null,hiddenSince:null});
 }
 meshData.clear();
 function attach(b){
  if(b.obj)return;
  const obj=new T.InstancedMesh(geo,palette[b.k],b.m.length);
  for(let i=0;i<b.m.length;i++)obj.setMatrixAt(i,useMatrix(b.m[i]));
  obj.name='city:streamed-mesh-sector';obj.userData.sector=b.key;obj.userData.cityBounds=b.bb;
  obj.frustumCulled=false;obj.visible=false;scene.add(obj);b.obj=obj;
 }
 function detach(b){
  if(!b.obj)return;
  scene.remove(b.obj);b.obj.dispose?.();b.obj=null;b.hiddenSince=null;
 }
 const frustum=new T.Frustum(),pv=new T.Matrix4(),future=new T.Vector3(),forward=new T.Vector3();
 let stats={total:batches.length,attached:0,visible:0,warmed:0,lastCold:0};
 function sink(camera,time){
  sky.position.copy(camera.position);camera.updateMatrixWorld();pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(pv);
  camera.getWorldDirection(forward);future.copy(camera.position).addScaledVector(forward,13);
  let visible=0,cold=0;const queue=[];
  for(const b of batches){
   const show=frustum.intersectsBox(b.bb)&&!host.Frontier?.obscured(camera,b.bb,R.buildings);
   if(show){
    if(!b.obj){attach(b);cold++;}
    b.hiddenSince=null;b.obj.visible=true;visible++;continue;
   }
   if(b.obj){
    b.obj.visible=false;b.hiddenSince??=time;
    if(time-b.hiddenSince>18&&b.bb.distanceToPoint(camera.position)>82)detach(b);
    continue;
   }
   const dist=b.bb.distanceToPoint(future);
   if(dist<33)queue.push({b,dist});
  }
  queue.sort((a,b)=>a.dist-b.dist);
  const number=Math.min(low?3:6,queue.length);
  for(let i=0;i<number;i++)attach(queue[i].b);
  stats={total:batches.length,attached:batches.filter(b=>b.obj).length,visible,warmed:number,lastCold:cold};
 }
 function tick(camera,time,dt=0,access={}){
  gate.visible=access.depotOpen!==true;pod.visible=access.assayOpen!==true;assayTrace.visible=!!access.assay;barrier.visible=access.transitOpen!==true;lamp.visible=access.transitOpen===true;
  hatch.rotation.y=access.cacheOpen?-1.27:0;recovered.visible=access.cacheOpen===true&&access.cacheTaken!==true;
  gallery?.tick(dt,time,access.open,access.security,access.mineral);
  sink(camera,time);ruins?.(camera,reduced?0:time);
  let nearest=Number.POSITIVE_INFINITY;
  for(const p of lamps){const n=Math.hypot(p[0]-camera.position.x,p[2]-camera.position.z);if(n<nearest){nearest=n;fixtureLight.position.set(...p);}}
  fixtureLight.intensity=nearest<12?.98:0;
  for(const {lights,axis,o} of traffic){
   const sig=R.signal(time,o),on=sig=== (axis==='z'?'avenue':'cross')?2:sig===(axis==='z'?'holdA':'holdB')?1:0;
   lights.forEach((v,i)=>v.color.setHex(i===on?[0xfb4268,0xffcb71,0x52eea4][on]:0x212b39));
  }
  if(!reduced)for(const screen of screens){
   const n=Math.floor(time*.7);if(n===screen.last)continue;screen.last=n;
   const {p,texture,tint,title}=screen;p.fillStyle='#0a1a29';p.fillRect(49,151,403,15);p.fillStyle=tint;
   const page=Math.floor(time/8);
   if(page!==screen.page){
    screen.page=page;p.fillStyle='#0d202f';p.fillRect(47,104,550,35);p.fillStyle='#bad6e7';p.font='24px system-ui';
    const copy=title==='СИНАПС'?['ГОРОДСКИЕ ИНТЕРФЕЙСЫ','УМНЫЙ ДОМ · СЕТЬ АКТИВНА']:['РАСПИСАНИЕ · СЕТЬ ОНЛАЙН','ПРИБЫТИЕ 07 · ПЛАТФОРМА A'];
    p.fillText(copy[page%2],52,131,540);p.fillStyle=tint;
   }
   for(let i=0;i<22;i++)p.globalAlpha=.16+(i+n)%8*.075,p.fillRect(52+i*17,153,13,7);
   p.globalAlpha=1;texture.needsUpdate=true;
  }
 }
 return {scene,tick,statistics:()=>({...stats}),dispose(){for(const b of batches)detach(b);gallery?.dispose();geo.dispose();planes.dispose();Object.values(palette).forEach(m=>m.dispose());assets.forEach(v=>v.dispose());}};
}
host.EdenNightCityArt={mount};
if(typeof module==='object'&&module.exports)module.exports={mount};
})(typeof window==='undefined'?globalThis:window);
