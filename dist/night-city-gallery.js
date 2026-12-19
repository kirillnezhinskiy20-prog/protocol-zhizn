/* Trade concourse "Полюс": street doors, kinetic tread system, exhibition window and security room. */
(function(host){
'use strict';
function mount(T,R,scene,box,label,doc,{low=false,reduced=false}={}){
 const q=R.interiors.gallery,ramps=R.mallRamps;
 const colors={box:0x586776,door:0x293f56,track:0x708796,trim:0x9fe0ff,gold:0xc2a16f};
 const owned=[],items=[],gates=[],screens=[];
 const standard=(color,metalness=.27)=>new T.MeshStandardMaterial({color,metalness,roughness:.48});
 const frame=standard(colors.door),trim=standard(colors.track,.53),steel=standard(colors.box,.48);
 const glow=new T.MeshBasicMaterial({color:colors.trim}),amber=new T.MeshBasicMaterial({color:0xe8a86d});
 const geo=new T.BoxGeometry(1,1,1);owned.push(frame,trim,steel,glow,amber,geo);
 const make=(base,mat,x,y,z,w,h,d)=>{const a=new T.Mesh(geo,mat);a.position.set(x,y,z);a.scale.set(w,h,d);base.add(a);return a;};
 for(let x=6.9;x<29;x+=2.98){
  box('frame',x,.08,-94.5,.039,.028,13.63);
  box('slab',x,8.29,-94.52,.32,.52,13.75);
  box('ice',x,8.015,-94.5,.10,.018,10.94);
 }
 for(const z of [-88.17,-101.48])for(let x=6.6;x<29;x+=4.2){
  if(z===-88.17&&x>14.1&&x<21.59)continue;
  box('steel',x,4.0,z,.42,8.0,.38);box('glowBlue',x+.21,3.98,z+.19,.075,7.27,.042);
 }
 box('steel',17.72,7.76,-87.29,22.94,.37,.69);box('white',17.72,7.54,-87.66,22.4,.039,.088);
 label(17.79,5.48,-86.91,8.23,1.67,0,'ПОЛЮС','ТОРГОВЫЙ КОМПЛЕКС · СЕВЕРНЫЙ ВХОД','#7fdcff',true);
 label(29.98,5.43,-95.31,5.2,1.29,Math.PI/2,'ПОЛЮС','ВОСТОЧНЫЙ ВХОД','#7fdcff');
 label(17.92,4.44,-87.77,6.54,1.27,Math.PI,'ПОЛЮС','ГАЛЕРЕЯ / ОХРАНА','#7fdcff');
 label(6.23,3.12,-99.51,2.1,.64,Math.PI/2,'ОХРАНА','ЗАПИСИ 01.10.89','#ffc478',true);
 label(17.02,2.38,-99.05,3.39,.82,0,'КВАНТ','ПРОТОТИПЫ','#ffa4da',true);
 label(8.10,3.45,-90.16,4.05,.99,0,'ОПТИКА','СМАРТ-ВИТРИНА','#9dd2ef');
 label(20.24,2.22,-91.74,2.28,.57,-Math.PI/2,'УРОВЕНЬ 02','ОТКРЫТЫЙ ПОДЪЁМ','#8beadf');
 const led=[...R.gates,R.archiveDoor];
 for(const [i,p] of led.entries()){
  const xAxis=p.w<p.d,span=xAxis?p.d:p.w,root=new T.Group();
  root.position.set(p.x,0,p.z);root.rotation.y=xAxis?Math.PI/2:0;scene.add(root);
  const left=new T.Group(),right=new T.Group();root.add(left,right);
  for(const [s,g] of [[-1,left],[1,right]]){
   const mid=s*span*.25;
   make(g,frame,mid,1.56,0,span*.50-.02,3.06,.15);
   make(g,steel,mid,1.81,.086,span*.44,1.31,.042);
   make(g,trim,mid,.39,.092,span*.44,.24,.055);
   for(const a of [-1,1])make(g,i===2?amber:glow,mid,1.09,a*.101,span*.39,.051,.023);
  }
  gates.push({i,root,left,right,span,k:0});
 }
 // Finished shop display cases over colliding islands, so cases never become fake walkable walls.
 for(const p of R.fixtures.filter(o=>o.kind==='display')){
  box('dark',p.x,p.h*.48,p.z,p.w*.9,p.h*.9,p.d*.92);box('steel',p.x,p.h-.065,p.z,p.w,.13,p.d);
  for(const a of [-1,1]){
   box('teal',p.x,p.h-.21,p.z+a*p.d*.491,p.w*.87,.034,.045);
   for(const b of [-1,1]){
    box('steel',p.x+b*p.w*.46,p.h+.34,p.z+a*p.d*.45,.09,.63,.084);
   }
  }
  box('glass',p.x,p.h+.64,p.z,p.w,.035,p.d);
  for(let j=0;j<5;j++){
   const k=(j-2)*.18;
   box(['pale','blue','wine','cargo','sand'][j],p.x+k*(p.w>=p.d?p.w:1),p.h+.17,p.z+k*(p.w<p.d?p.d:1),.23,.29,.26,0,j*.57,j*.080);
  }
 }
 for(const p of R.fixtures.filter(o=>o.kind==='armourWall')){
  box('frame',p.x,p.h*.5,p.z,p.w,p.h,p.d);box('steel',p.x,p.h-.075,p.z,p.w+.09,.15,p.d+.09);
  if(p.w<p.d)for(let z=p.z-p.d*.35;z<p.z+p.d*.4;z+=.52)box('glass',p.x+.18,1.8,z,.055,1.15,.42);
 }
 // Covered podium, north lounge and the second descending way.
 const a=ramps[0],az=(a.start+a.topStart)*.5,wide=a.x1-a.x0,slope=Math.atan2(a.high,a.start-a.topStart);
 box('steel',(a.x0+a.x1)*.5,a.high*.5-.09,az,wide,.19,Math.hypot(a.start-a.topStart,a.high),slope);
 box('slab',(a.x0+a.x1)*.5,a.high-.16,(a.topStart+a.topEnd)*.5,wide,.32,a.topStart-a.topEnd);
 box('frame',(a.x0+a.x1)*.5,1.18,(a.topStart+a.topEnd)*.5,wide-.05,2.36,a.topStart-a.topEnd);
 const b=ramps[1],bz=(b.topStart+b.topEnd)*.5;
 box('slab',(b.x0+b.x1)*.5,a.high-.17,bz,b.x1-b.x0,.34,b.topStart-b.topEnd);
 box('steel',(b.x0+b.x1)*.5,1.18,bz,b.x1-b.x0,2.32,b.topStart-b.topEnd);
 const be=Math.atan2(-b.high,b.topEnd-b.end);
 box('slab',(b.x0+b.x1)*.5,b.high*.5-.085,(b.topEnd+b.end)*.5,b.x1-b.x0,.17,Math.hypot(b.topEnd-b.end,b.high),be);
 for(let j=0;j<10;j++){
  const z=b.topEnd-(j+.5)/10*(b.topEnd-b.end);
  box('frame',(b.x0+b.x1)*.5,R.terrain((b.x0+b.x1)*.5,z)+.019,z,b.x1-b.x0,.03,.095,be);
 }
 const atrium=new T.Group();atrium.name='city:gallery-atrium';scene.add(atrium);
 const wing=R.galleryBalcony,wx=(wing.x0+wing.x1)*.5,wz=(wing.z0+wing.z1)*.5,ww=wing.x1-wing.x0,wd=wing.z1-wing.z0;
 make(atrium,frame,wx,wing.high*.5,wz,ww,wing.high,wd);
 make(atrium,steel,wx,wing.high-.071,wz,ww,.142,wd);
 for(const z of [wing.z0+.058,wing.z1-.058]){
  make(atrium,steel,wx,wing.high+1.02,z,ww,.093,.092);
  make(atrium,glow,wx,wing.high+1.07,z,ww-.21,.018,.042);
  for(const x of [wing.x0+.09,wx,wing.x1-.09])make(atrium,frame,x,wing.high+.49,z,.085,.98,.088);
 }
 make(atrium,steel,wing.x0+.053,wing.high+1.02,wz,.092,.093,wd);
 make(atrium,glow,wing.x0+.053,wing.high+1.07,wz,.042,.018,wd-.21);
 make(atrium,frame,wing.x0+.058,wing.high+.49,wz,.09,.98,.09);
 for(const [lo,hi] of [[a.topEnd,wing.z0],[wing.z1,a.topStart]]){
  make(atrium,steel,a.x0+.069,a.high+1.02,(lo+hi)*.5,.094,.092,hi-lo);
 }
 // Suspended ceiling ribs identify the same open public volume from the floor and upper deck.
 for(const x of [14.5,16.9,19.3]){
  make(atrium,frame,x,8.0,-93.39,.075,1.05,.076);
  make(atrium,steel,x,7.38,-93.39,.41,.19,2.14);
  make(atrium,glow,x,7.273,-93.39,.19,.026,1.91);
 }
 label(wx,wing.high+.48,wing.z1+.023,1.72,.38,0,'БАЛКОН','ВТОРОЙ УРОВЕНЬ','#83e3e7');
 const escalatorX=(a.x1+a.x0)*.5-.53;
 const d=new T.Object3D(),n=low?15:23,treads=new T.InstancedMesh(geo,steel,n),markers=new T.InstancedMesh(geo,glow,n);
 treads.frustumCulled=markers.frustumCulled=false;scene.add(treads,markers);
 for(const x of [a.x0+.09,a.x1-.09]){
  box('frame',x,a.high*.5+.71,az,.12,.17,Math.hypot(a.start-a.topStart,a.high),slope);
  box('teal',x,a.high*.5+.803,az,.041,.016,Math.hypot(a.start-a.topStart,a.high),slope);
  for(let j=0;j<9;j++){
   const z=a.start-(j+.15)*(a.start-a.topStart)/9;
   box('steel',x,R.terrain(x,z)+.33,z,.081,.67,.118);
  }
 }
 for(let z=a.topStart-.22;z>a.topEnd+.14;z-=.78){
  if(z>wing.z0&&z<wing.z1)continue;
  box('frame',a.x0+.11,a.high+.48,z,.096,.93,.12);
  box('teal',a.x0+.11,a.high+.94,z,.075,.037,.77);
 }
 // Damaged retail booth: collapsed fascia and bent shutter sit away from traversal.
 label(14.55,3.54,-100.91,3.39,.87,0,'ТЕХНОСФЕРА','СЕКЦИЯ ВРЕМЕННО ЗАКРЫТА','#d3ab8a');
 box('dark',14.44,1.43,-101.21,4.85,2.77,.49);
 for(let i=0;i<15;i++)box('steel',14.31+Math.sin(i*.39)*.17,2.61-i*.144,-100.95,4.22,.098,.071,0,.044*Math.cos(i),.079*Math.sin(i*.47));
 box('frame',13.79,1.98,-100.94,1.38,.29,.135,0,0,-.55);
 box('pale',13.42,.34,-100.48,1.61,.12,.43,.06,-.38,-.31);
 for(let i=0;i<11;i++)box(i%2?'dark':'steel',13.9+Math.sin(i*1.83)*1.48,.055+i*.008,-100.21+Math.cos(i*1.12)*.377,.19+i*.012,.029,.15,.23,i*.29,.16);
 box('glass',23.24,a.high+.36,-98.92,1.81,.72,.72);
 box('steel',23.24,a.high+.77,-98.92,1.9,.13,.82);
 label(23.23,a.high+1.66,-99.35,2.16,.63,0,'УРОВЕНЬ 02','ПЕРЕХОД НА ВОСТОК');
 const lamp=new T.PointLight(0xffcbb0,.47,15,1.15);lamp.position.set(13.45,5.23,-97.33);scene.add(lamp);
 const recordMat=new T.MeshBasicMaterial({color:0xc1f2eb});owned.push(recordMat);
 const record=new T.Group();record.position.set(13.73,0,-99.14);scene.add(record);
 make(record,frame,0,.68,0,.34,1.35,.27);make(record,steel,0,1.46,0,.69,.27,.39);make(record,recordMat,0,1.51,.207,.50,.08,.019);
 const stoneMat=new T.MeshStandardMaterial({color:0x7dbcb0,roughness:.26,metalness:.18,flatShading:true});
 const geode=new T.DodecahedronGeometry(.19,0),mineral=new T.Group();
 mineral.position.set(9.38,1.01,-98.62);scene.add(mineral);owned.push(stoneMat,geode);
 for(let i=0;i<5;i++){const m=new T.Mesh(geode,stoneMat);m.position.set(.13*Math.sin(i*2),i*.036,.145*Math.cos(i*2));m.scale.set(.7,1.6+i*.09,.8);m.rotation.set(i*.51,.47*i,i*.36);mineral.add(m);}
 box('frame',9.38,.49,-98.62,.75,.98,.69);
 function tick(dt,time,open,security,found){
  for(const d of gates){
   const enabled=d.i===2?security:open;
   d.k=dt>0?d.k+(+enabled-d.k)*Math.min(1,dt*4.4):+enabled;
   d.left.position.x=-d.span*.51*d.k;d.right.position.x=d.span*.51*d.k;
  }
  const span=a.start-a.topStart,unit=span/n,run=reduced?0:(time*.57)%unit;
  for(let j=0;j<n;j++){
   const f=((j*unit+run)%span),z=a.start-f,y=R.terrain(escalatorX,z);
   d.position.set(escalatorX,y+.026,z);d.scale.set(2.42,.101,unit*.97);d.updateMatrix();treads.setMatrixAt(j,d.matrix);
   d.position.set(escalatorX,y+.076,z+unit*.34);d.scale.set(2.42,.016,.027);d.updateMatrix();markers.setMatrixAt(j,d.matrix);
  }
  treads.instanceMatrix.needsUpdate=markers.instanceMatrix.needsUpdate=true;
  recordMat.color.setHex(security?0x75b9ad:0xc1f2eb);
  mineral.visible=!found;if(!reduced){mineral.position.y=1.07+Math.sin(time*1.83)*.043;mineral.rotation.y=time*.48;}
 }
 return {tick,dispose(){owned.forEach(q=>q.dispose());}};
}
host.EdenNightCityGallery={mount};
})(window);
