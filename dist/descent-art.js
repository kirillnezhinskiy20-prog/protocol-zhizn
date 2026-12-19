/* Boarding hangar, cinematic approach, and the walkable Earth-side station. */
(function(host){
'use strict';
function tools(T,doc){
 const geo={b:new T.BoxGeometry(1,1,1),c:new T.CylinderGeometry(.50,.45,1,16),p:new T.PlaneGeometry(1,1),s:new T.SphereGeometry(.5,11,8)};
 const tex=[],mat={};let seed=708213;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
 function standard(name,c,r=.64,m=.34,e=0){return mat[name]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:c,emissiveIntensity:e});}
 function canvas(w,h,paint){
  if(!doc?.createElement)return null;const el=doc.createElement('canvas');el.width=w;el.height=h;const c=el.getContext('2d');if(!c)return null;
  paint(c,w,h);const out=new T.CanvasTexture(el);out.encoding=T.sRGBEncoding;tex.push(out);return out;
 }
 function queue(){const sets={};const tmp=new T.Object3D();
  return {
   add(g,m,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    if(!mat[m])return;(sets[[g,m].join('|')]??=[]).push([x,y,z,w,h,d,rx,ry,rz]);
   },
   finish(scene){
    for(const [key,a] of Object.entries(sets)){
     const [g,m]=key.split('|'),o=new T.InstancedMesh(geo[g],mat[m],a.length);o.frustumCulled=false;
     for(let i=0;i<a.length;i++){
      const [x,y,z,w,h,d,rx,ry,rz]=a[i];tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();o.setMatrixAt(i,tmp.matrix);
     }
     o.instanceMatrix.needsUpdate=true;scene.add(o);
    }
    return Object.keys(sets).length;
   }
  };
 }
 return {geo,tex,mat,standard,canvas,queue,rand};
}
function ground(T,layout,Capsule,doc,{earth=false,reduced=false,low=false}={}){
 const x=tools(T,doc),{standard,canvas,mat,geo,rand}=x,scene=new T.Scene();
 scene.background=new T.Color(earth?0x0d1523:0x101e2b);scene.fog=new T.FogExp2(earth?0x0e1c31:0x273b4e,earth?.033:.037);
 scene.add(new T.HemisphereLight(earth?0x90b0d7:0xd9e4ed,earth?0x30374b:0x4c5c6e,earth?.52:.73));
 const key=new T.DirectionalLight(earth?0x92abd7:0xc2dcf4,earth?.31:.37);key.position.set(1,9,6);scene.add(key);
 standard('wall',0x6a8292,.71,.32);standard('dark',0x1f3141,.77,.42);standard('rubber',0x122431,.90,.12);
 standard('plate',0x42566b,.67,.61);standard('rim',0xa0b0bb,.53,.71);standard('light',0x8be4f6,.49,.25,1.58);
 standard('warm',0xffc48a,.61,.22,1.10);standard('ochre',0xab875c,.71,.32);standard('wet',0x2d4376,.32,.66);
 standard('paint',0xa4b4ba,.68,.41);standard('trim',0x536d78,.68,.34);
 const q=x.queue(),B=(m,...p)=>q.add('b',m,...p),tube=(m,...p)=>q.add('c',m,...p);
 const grain=canvas(256,256,(c,w,h)=>{
  c.fillStyle='#b7c4c7';c.fillRect(0,0,w,h);
  for(let i=0;i<3800;i++){const X=rand()*w,Y=rand()*h;c.fillStyle=i%3?'#1f333c20':'#f2fcff40';c.fillRect(X,Y,1+rand()*18,.52+rand()*.78);}
  for(let i=0;i<24;i++){c.fillStyle='#21334c23';c.fillRect(rand()*w,rand()*h,8+rand()*20,1);}
 });
 if(grain)for(const m of ['wall','dark','plate','rim','wet','paint','trim'])mat[m].map=grain;
 const sheen=canvas(96,128,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#42668800');grad.addColorStop(.29,'#5ca8f322');grad.addColorStop(.58,'#8bd4ff72');grad.addColorStop(.89,'#3452a511');grad.addColorStop(1,'#15314600');c.fillStyle=grad;c.fillRect(15,0,66,h);
  for(let i=0;i<26;i++){c.fillStyle=i%2?'#bce3f941':'#6aaac927';c.fillRect(16+rand()*45,14+rand()*99,1+rand()*26,1);}
 });
 if(sheen)mat.sheen=new T.MeshBasicMaterial({map:sheen,transparent:true,opacity:.73,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const placards=[];
 function sign(a,text,subtitle,X,Y,Z,w){
  const t=canvas(640,170,(c,W,H)=>{
   c.fillStyle='#152c3a';c.fillRect(0,0,W,H);c.fillStyle=a?'#cb9d68':'#6199af';c.fillRect(0,0,W,7);
   c.fillStyle='#d5eff6';c.font='bold 34px monospace';c.fillText(text,36,71,564);
   c.fillStyle='#9fb7c6';c.font='23px sans-serif';c.fillText(subtitle,38,122,559);
  });
  if(!t)return;
  const m=new T.MeshBasicMaterial({map:t,toneMapped:false,side:T.DoubleSide});
  const p=new T.Mesh(geo.p,m);p.position.set(X,Y,Z);p.scale.set(w,.67,1);scene.add(p);placards.push(p);
 }
 const lights=[];
 const H=(n)=>n==='bay'||n==='heavy'?6.15:n==='apron'?0:3.88;
 for(const [id,p] of Object.entries(layout.rooms)){
  const w=p.x1-p.x0,d=p.z1-p.z0,cx=(p.x0+p.x1)/2,cz=(p.z0+p.z1)/2;
  B('rubber',cx,-.105,cz,w,.196,d);
  for(let X=p.x0+.046;X<p.x1-.12;X+=2.21)for(let Z=p.z0+.035;Z<p.z1-.11;Z+=2.46){
   const sw=Math.min(2.162,p.x1-X-.034),sd=Math.min(2.408,p.z1-Z-.033);if(sw<.09||sd<.09)continue;
   B(id==='apron'?'wet':Math.round((X-Z)*2)%7===0?'trim':'plate',X+sw/2,.006,Z+sd/2,sw,.030,sd);
   if(sw>.45&&sd>.50)B('rim',X+sw*.46,.020,Z+.14,sw*.82,.019,.027);
   if(id==='apron'&&Math.round(X*5+Z)%3!==0)q.add('p','sheen',X+sw/2,.023,Z+sd/2,sw*.82,sd*.94,1,-Math.PI/2);
  }
  if(id==='apron'){
   for(const s of [-1,1]){
    for(let n=0;n<6;n++){const z=p.z0+n*2.35;B('dark',s*(w*.434),.13,z,.44,.28,.66);B('light',s*w*.433,.31,z,.243,.11,.44);lights.push([s*w*.42,1.55,z,0x749dff,1.07]);}
    B('ochre',s*3.47,.026,1.3,.09,.019,10.82);
   }
   continue;
  }
  const hi=H(id);
  B('dark',cx,hi,cz,w,.31,d);
  for(let z=p.z0+1.6;z<p.z1-.5;z+=id==='bay'?5.24:3.73){
   B('wall',cx,hi-.28,z,w,.43,.38);B('rim',cx,hi-.52,z,w*.94,.107,.232);
   for(const s of [-1,1]){
    B('dark',cx+s*w*.267,hi-.56,z+.28,Math.min(w*.23,5.6),.25,.84);
    B('light',cx+s*w*.267,hi-.719,z+.28,Math.min(w*.20,5.1),.064,.56);
    lights.push([cx+s*w*.275,hi-1.42,z+.28,earth?0xb1d1ec:0xa5d7f0,id==='bay'?1.91:1.04]);
   }
  }
  if(id==='bay'){
   for(const s of [-1,1]){
    B('rim',s*7.42,5.67,cz,.178,.13,d*.97);
    B('trim',s*7.00,5.34,cz,.883,.42,d*.93);
    for(let z=p.z0+2.6;z<p.z1-1.2;z+=4.3){B('wall',s*7.01,5.07,z,.55,.47,.283);B('warm',s*7.01,4.78,z,.208,.075,.153);}
   }
  }
 }
 for(const v of layout.walls){
  const along=v.d>v.w,L=along?v.d:v.w;
  const open=earth&&v.z>-5.01,high=open?.95:!earth&&v.z<-13.01?5.84:3.73;
  const S=(m,g,y,dep,h,l,off=0)=>along?B(m,v.x+off,y,v.z+g,dep,h,l):B(m,v.x+g,y,v.z+off,l,h,dep);
  S('dark',0,high*.5,.31,high,L);
  for(const s of [-1,1]){
   S('rim',0,high-.18,.11,.117,L,s*.185);
   for(let p=-L/2+.033;p<L/2-.043;p+=1.46){
    const l=Math.min(1.408,L/2-p-.017);if(l<.095)continue;
    S('wall',p+l/2,high*.43,.052,high*.52,l,s*.18);
    S(open?'light':'trim',p+l/2,high*.66,.049,open?.051:.248,l*.88,s*.224);
    if(!open&&l>.36){S('rubber',p+l/2,.699,.048,.29,l*.90,s*.214);for(let i=0;i<5;i++)S('rim',p+l/2,.618+i*.043,.037,.014,l*.64,s*.244);}
   }
  }
  if(open)for(let p=-L/2+.24;p<L/2;p+=3.8){S('plate',p,1.49,.33,1.15,.22);S('warm',p,2.117,.23,.17,.086);}
 }
 for(const [id,other,axis,at,lo,hi] of layout.edges){
  const span=hi-lo,mid=(lo+hi)/2,p=(u,y,v)=>axis==='z'?[u,y,v]:[v,y,u];
  for(const s of [-1,1]){
   const w=mid+s*(span*.5+.095);
   B('dark',...p(w,1.65,at),axis==='z'?.29:.56,3.35,axis==='z'?.56:.29);
   B('light',...p(w,2.30,at+.286),.108,.63,.091);
  }
  B('wall',...p(mid,3.39,at),axis==='z'?span+.44:.64,.334,axis==='z'?.64:span+.44);
  B('light',...p(mid,3.18,at),axis==='z'?span*.81:.37,.044,axis==='z'?.37:span*.81);
  if(axis==='z')for(let i=0;i<14;i++)B(i%2?'rubber':'ochre',lo+(i+.5)*span/14,.023,at+.46,span/14,.018,.235);
 }
 let pod=null,heavy=null;
 for(const r of layout.stuff){
  const {id,x,z,w,d,h}=r,C=(m,dx,y,dz,L,H,W)=>B(m,x+dx,y,z+dz,L,H,W);
  if(id==='capsule'||id==='heavy'||id==='landedPod'){
   const obj=Capsule.craft(T,doc,{heavy:id==='heavy'});obj.root.position.set(x,0,z);
   scene.add(obj.root);
   if(id==='heavy')heavy=obj;else pod=obj;
   if(!earth){
    C('rubber',0,.044,0,w*1.04,.085,d*1.08);C('rim',0,.093,0,w*.99,.074,d*.99);
    for(const s of [-1,1]){
     C('dark',s*w*.483,.094,0,.341,.13,d*1.17);
     C('ochre',s*w*.481,.166,0,.143,.025,d*1.06);
     for(const a of [-1,1]){C('wall',s*w*.510,.326,a*d*.46,.537,.647,.60);C('warm',s*w*.511,.711,a*d*.46,.387,.092,.408);}
    }
   }
  }else if(id==='terminal'){
   C('dark',0,.165,0,w,.322,d*.92);C('plate',0,.65,0,w*.91,.72,d*.81);
   C('rim',0,h-.065,0,w,.167,d);C('trim',0,h+.264,-d*.20,w*.775,.458,.105);
   C('light',0,h-.164,d*.47,w*.63,.073,.046);
   sign(false,'ПРИЁМНАЯ 07','ПОСАДКА ЗАВЕРШЕНА',x,h+.265,z-d*.20+.061,w*.73);
  }else{
   C('dark',0,.112,0,w*.92,.224,d);C('trim',0,h*.50,0,w*.86,h*.76,d*.86);
   C('rim',0,h*.92,0,w,h*.16,d);
   for(let i=0;i<5;i++)C('plate',0,h*.27+i*h*.11,d*.463,w*.81,h*.069,.079);
   C('warm',w*.27,h*.85,d*.503,.144,.058,.022);
  }
 }
 if(earth){
  sign(false,'ПОСАДОЧНАЯ СТАНЦИЯ 07','ЗЕМЛЯ / ЗАКРЕПИТЬ КОНТЕЙНЕР',0,2.89,-4.71,3.32);
  sign(false,'ПРИЁМНАЯ СЛУЖБА','ДОСТУП / ЕСТЬ СИГНАЛ',0,2.94,-10.71,2.71);
  sign(true,'ГОРОДСКОЙ ПЕРЕХОД','КОНТУР ЕЩЁ НЕ ОТКРЫТ',0,2.97,-22.73,2.75);
  B('dark',0,1.45,-22.72,4.30,2.91,.37);B('trim',0,1.43,-22.51,3.97,2.75,.15);
  for(const s of [-1,1]){B('plate',s*1.02,1.45,-22.395,1.85,2.58,.11);B('warm',s*.088,1.61,-22.318,.032,.87,.039);}
  for(let i=0;i<39;i++){
   const X=(rand()-.5)*140,Z=-15-rand()*71,h=5+rand()*22;
   if(Math.abs(X)<9.15&&Z> -32)continue;
   B(i%2?'dark':'plate',X,h*.43,Z,3.1+rand()*4.1,h,3.5+rand()*5.4);
   for(let floor=1;floor<h*.72;floor+=2.4)B(i%5?'light':'warm',X,floor,Z+2.47,1.22,.11,.08);
  }
 }else{
  sign(false,'ТРАНСПОРТНЫЙ АНГАР','ЭДЕМ / ПОСАДОЧНАЯ ГРУППА',0,3.00,-3.69,3.18);
  sign(false,'ПАЛУБА ВЫЛЕТА','КАПСУЛА 07 / ТЯЖЁЛЫЙ МОДУЛЬ',0,2.97,-12.68,3.59);
  sign(true,'ОЧЕРЕДЬ СТАРТА','07 / МАЯК',.5,4.36,-35.74,4.35);
  for(const s of [-1,1]){
   B('trim',s*9.95,2.78,-34.96,2.32,5.53,.61);
   B('light',s*9.98,3.75,-34.58,.244,2.59,.094);
  }
 }
 const renders=q.finish(scene);
 let rain=null,particles=null,velocities=null;
 if(earth&&!reduced){
  const count=low?74:112;particles=new Float32Array(count*6);velocities=[];
  for(let i=0;i<count;i++){
   const k=i*6;particles[k]=rand()*17.4-8.7;particles[k+1]=rand()*6.85+.22;particles[k+2]=rand()*13.7-4.9;
   velocities.push(.78+rand()*.84);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(particles,3));
  rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0x9ec8ef,transparent:true,opacity:.23,depthWrite:false,blending:T.AdditiveBlending}));
  rain.frustumCulled=false;scene.add(rain);
 }
 
 const pool=Array.from({length:low?3:6},()=>{const l=new T.PointLight(0xffffff,0,11.4,1.55);scene.add(l);return l});
 let cell='';
 function tick(dt,player,actions={}){
  const p=player,m=Math.floor(p.x/2)+':'+Math.floor(p.z/2);if(m!==cell){cell=m;
   const near=lights.slice().sort((a,b)=>(a[0]-p.x)**2+(a[2]-p.z)**2-(b[0]-p.x)**2-(b[2]-p.z)**2);
   for(let i=0;i<pool.length;i++){const l=pool[i],a=near[i];l.visible=!!a;if(a){l.position.set(a[0],a[1],a[2]);l.color.setHex(a[3]);l.intensity=a[4];}}
  }
  pod?.tick(dt,!!actions.hatch,reduced);heavy?.tick(dt,!!actions.heavy,reduced);
  if(rain){rain.visible=player.z> -7.9;
   if(rain.visible)for(let i=0;i<velocities.length;i++){
    const k=i*6,s=velocities[i];particles[k]+=.57*s*dt;particles[k+1]-=(4.93+1.79*s)*dt;
    if(particles[k+1]<.04){particles[k+1]=6.9+rand()*1.7;particles[k]=rand()*17.4-8.7;}
    particles[k+3]=particles[k]+.071*s;particles[k+4]=particles[k+1]-.183*s;particles[k+5]=particles[k+2];
   }
   rain.geometry.attributes.position.needsUpdate=true;
  }
 }
 return {scene,pod,heavy,tick,counts:{renders,lights:pool.length},dispose(){
  pod?.dispose();heavy?.dispose();rain?.geometry.dispose();rain?.material.dispose();Object.values(mat).forEach(o=>o.dispose());Object.values(geo).forEach(o=>o.dispose());x.tex.forEach(o=>o.dispose());placards.forEach(o=>o.material.dispose());
 }};
}
function flight(T,Orbit,Capsule,doc,{low=false,reduced=false,texture=null}={}){
 const scene=new T.Scene(),sky=new T.Color(0x040b17);scene.background=sky;
 scene.add(new T.HemisphereLight(0xd0edf7,0x425c78,.91));
 const glow=new T.PointLight(0x91ceff,.83,8.5,1.42);glow.position.set(0,3,-.25);scene.add(glow);
 const camera=new T.PerspectiveCamera(67,1,.051,300);camera.rotation.order='YXZ';
 const cockpit=Capsule.interior(T,scene,doc),orbit=Orbit.make(T,scene,{texture,loader:doc?new T.TextureLoader():null,low,reduced});
 const b=tools(T,doc),q=b.queue(),{standard,mat,canvas,rand}=b;
 const skyline=new T.Group(),gantry=new T.Group();scene.add(skyline,gantry);
 const Gantry=new T.BoxGeometry(1,1,1);
 const arm=new T.MeshStandardMaterial({color:0x3f5065,roughness:.65,metalness:.45});
 const gantryLight=new T.MeshStandardMaterial({color:0x95d1ef,emissive:0x609bbc,emissiveIntensity:1.04});
 function framePiece(mat,x,y,z,w,h,d){
  const n=new T.Mesh(Gantry,mat);n.position.set(x,y,z);n.scale.set(w,h,d);gantry.add(n);
 }
 framePiece(arm,0,-.27,-13,15.2,.51,26.1);
 framePiece(arm,0,6.40,-13,15.2,.41,26.1);
 for(let zz=-5;zz>-28;zz-=4.2){
  framePiece(arm,0,5.8,zz,14.7,.56,.45);
  for(const a of [-1,1]){framePiece(arm,a*6.79,2.0,zz,.42,7.5,.87);framePiece(gantryLight,a*3.79,5.47,zz,2.21,.074,.63);}
 }
 framePiece(arm,0,2.8,-28,14.1,7.4,.51);
 
 const modes=['coolCity','warmCity','darkCity'];
 modes.forEach((key,j)=>{
  standard(key,[0x385771,0x56527e,0x273e62][j],.86,.13,.025);
  const texture=canvas(96,192,(c,w,h)=>{
   c.fillStyle=['#354257','#4d3e4e','#25334b'][j];c.fillRect(0,0,w,h);
   for(let y=4;y<h-4;y+=9)for(let xx=1;xx<w;xx+=10){
    const lit=rand()>.42;c.fillStyle=lit?['#a0dfff','#eec3a4','#83bfd9'][j]:'#202d40';
    c.fillRect(xx+2,y,4+rand()*3,2+rand()*2.2);
   }
  });
  if(texture){mat[key].map=texture;mat[key].emissiveMap=texture;mat[key].emissive.setHex(0x70a6e2);mat[key].emissiveIntensity=j===1?.78:.97;}
 });
 standard('avenue',0x1b2e44,.49,.38);standard('litRoad',0x659bc7,.55,.20,.71);
 const grid=low?9:13,bound=low?12:16;
 for(let i=-Math.floor(grid/2);i<=Math.floor(grid/2);i++)for(let j=0;j<bound;j++){
  const h=3+rand()**1.25*23, w=2.3+rand()*4.2,d=2.9+rand()*4.9;
  const a=i*9.92+(rand()-.5)*3.2,z=-10-j*9.11+(rand()-.5)*2.1;
  q.add('b',modes[(j+3*i+60)%3],a,h/2,z,w,h,d);
  if(h>12.2)q.add('b','avenue',a,h+.71,z,w*.56,1.42,d*.59);
 }
 for(let j=1;j<bound;j++)q.add('b','litRoad',0,.045,-6-j*9.11,grid*8.6,.035,.23);
 for(let i=-Math.floor(grid/2);i<Math.floor(grid/2);i++)q.add('b','litRoad',i*9.92+4.14,.051,-bound*4.8,.22,.059,bound*9.1);
 q.add('b','avenue',0,-.061,-bound*4.8,grid*9.99,.16,bound*9.33);
 const cityDraw=q.finish(skyline);
 const hazeTex=canvas(160,160,(c,w,h)=>{
  const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'#dbedffce');g.addColorStop(.48,'#d7e5ff83');g.addColorStop(1,'#d8eaff00');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<23;i++){
   const X=33+rand()*95,Y=38+rand()*85,r=5+rand()*11,a=c.createRadialGradient(X,Y,0,X,Y,r);
   a.addColorStop(0,'#cfecff27');a.addColorStop(1,'#ccdafa00');c.fillStyle=a;c.fillRect(X-r,Y-r,r*2,r*2);
  }
 });
 const cloudBase=new T.SpriteMaterial({map:hazeTex,color:0xbbd8f8,transparent:true,depthWrite:false,opacity:0,depthTest:true});
 const fog=new T.Group();scene.add(fog);const clouds=[];
 for(let i=0;i<(low?14:35);i++){
  const s=new T.Sprite(cloudBase),p=[(rand()-.5)*122,(rand()-.5)*28,-14-rand()*110];
  s.scale.set(23+rand()*30,3.25+rand()*5.9,1);s.position.set(...p);fog.add(s);clouds.push({s,p});
 }
 const frontFog=new T.Group();scene.add(frontFog);
 const frontFogMat=new T.SpriteMaterial({map:hazeTex,color:0xceecfb,transparent:true,opacity:.0,depthWrite:false,depthTest:true});
 const drifts=[];
 for(let i=0;i<7;i++){
  const p=new T.Sprite(frontFogMat);p.scale.set(12+i*2.4,6.12+i*.48,1);
  frontFog.add(p);drifts.push(p);
 }
 const streakCount=low?22:47,streakGeo=new T.BufferGeometry(),pts=new Float32Array(streakCount*6);
 streakGeo.setAttribute('position',new T.BufferAttribute(pts,3));
 const streakMat=new T.LineBasicMaterial({color:0xfab673,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
 const streak=new T.LineSegments(streakGeo,streakMat);streak.frustumCulled=false;scene.add(streak);
 const slots=Array.from({length:streakCount},()=>[rand()*2-1,rand()*2-1,rand()]);
 function fit(w,h){camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();}
 function sync(frame,dt=0){
  const t=frame.elapsed,a=frame.atmosphere,n=frame.night,g=frame.ground;
  sky.setRGB(.012+.048*a-.021*n,.023+.073*a-.036*n,.056+.110*a-.064*n);
  camera.position.set(0,1.61,1.99);camera.rotation.set(-.018-frame.lean,0,frame.roll,'YXZ');
  cockpit.sync(frame);glow.intensity=.82+frame.heat*.43;
  gantry.visible=t<3.45;gantry.position.z=frame.phase===0?Math.max(0,(t-.24)*3.2):0;
  orbit.tick(dt,t>=3.28&&t<16.1);orbit.root.position.set(3.0-13*a,-4.5-1.8*a,-39.4+3.1*a);orbit.root.scale.setScalar(1.08+a*.82);
  orbit.stars.position.z=-57;
  skyline.visible=n>.12;
  skyline.position.set(-2+g*1.65,-45*(1-g)-15.42*g,-83+67*g);
  skyline.rotation.y=-.14+(g*.14);
  fog.visible=a>.13&&g<.99;cloudBase.opacity=Math.max(0,Math.sin(Math.PI*Math.min(1,a*.82+g*.19)))*(.69+.26*(1-n));
  for(const {s,p} of clouds)s.position.set(p[0]+a*10.4,p[1]-26+g*9.17+a*18,p[2]+a*19+g*8);
  const front=Math.max(0,1-Math.abs(t-14.9)/4.3);
  frontFog.visible=front>.02;frontFogMat.opacity=front*front*.61;
  if(frontFog.visible)for(let i=0;i<drifts.length;i++)drifts[i].position.set((i-3)*4.60+(reduced?0:Math.sin(t*.92+i*.38)*2.1),-.6+(i%3)*1.88+front*.77,-11.8-i*.81);
  streak.visible=frame.heat>.02&&!reduced;streakMat.opacity=frame.heat*.58;
  if(streak.visible)for(let i=0;i<streakCount;i++){
   const [x,y,drift]=slots[i],w=(t*.46+drift)%1,z=-4.5-w*18;
   const k=i*6;pts[k]=x*14*(.7+w);pts[k+1]=y*7*(.69+w);pts[k+2]=z;
   pts[k+3]=pts[k]*.80;pts[k+4]=pts[k+1]*.83;pts[k+5]=z-1.61;
  }
  if(streak.visible)streakGeo.attributes.position.needsUpdate=true;
 }
 return {scene,camera,fit,sync,skyline,orbit,counts:{cityDraw,clouds:clouds.length}};
}
const api={ground,flight};
host.EdenDescentArt=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
