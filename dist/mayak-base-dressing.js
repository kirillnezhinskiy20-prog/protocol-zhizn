/* Fixtures for each Mayak zone. All key positions originate in the collision map. */
(function(host){
'use strict';
function mount({T,R,scene,box,mesh,sign,mat,assets,geo,low,reduced}){
 const {cube,cy,ov}=geo,live=[],animations=[],cases=[];
 const std=(c,r=.55,m=.21)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const suitTone=std(0x9cb6c2,.51,.28);assets.push(suitTone);
 const green=std(0x5c9882,.72,.07),leaf2=std(0x8ebe78,.65,.06),soil=std(0x384b36,.89,.02);
 const crystal=std(0x80b9e8,.25,.25);crystal.emissive=new T.Color(0x40648b);crystal.emissiveIntensity=.20;
 const halo=new T.MeshBasicMaterial({color:0x84e7ee,opacity:.75,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
 const gold=new T.MeshBasicMaterial({color:0xefd6a4,transparent:true,opacity:.55,depthWrite:false});
 const gem=new T.IcosahedronGeometry(.25,0),tubeG=new T.CylinderGeometry(.50,.73,1,7),circle=new T.TorusGeometry(1,.018,7,48);
 assets.push(green,leaf2,soil,crystal,halo,gold,gem,tubeG,circle);
 function add(geom,m,x,y,z,w=1,h=1,d=1){
  const n=new T.Mesh(geom,m);n.position.set(x,y,z);n.scale.set(w,h,d);scene.add(n);return n;
 }
 function plank(x,z,w,d){
  box('darkSteel',x,.105,z,w*.94,.20,d*.82);
  box('dark',x,.47,z,w*.83,.52,d*.79);
  box('wall',x,.77,z,w*.95,.48,d*.93);
  box('ice',x,1.04,z,w,.16,d);
 }
 function shell(a,v=1){
  const {x,z,w,d,h}=a;
  box('darkSteel',x,.16,z,w*.97,.31,d*.91);
  box(v===1?'wall':'steel',x,h*.49,z,w*.94,h*.84,d*.93);
  box('ice',x,h-.092,z,w,.168,d);
  for(const s of [-1,1]){
   box('dark',x+s*w*.437,h*.53,z,.108,h*.86,d);
   box('cyan',x+s*w*.438,h*.63,z+d*.501,.154,.038,.023);
  }
  for(let i=0;i<5;i++){
   const k=x+(i-2)*w*.16;
   box('dark',k,h*.58,z+d*.476,w*.082,.075,.039);
  }
 }
 function labelled(a,label,copy,tint='#94e5ee'){
  sign(a.x,a.h+.46,a.z+a.d*.511,Math.min(4.5,a.w*.92+.55),.81,0,label,copy,tint,true);
 }
 function plant(x,z,y,i){
  const spike=add(geo.cy,soil,x,y+.10,z,.32,.222,.32);spike.rotation.x=.013;
  for(let j=0;j<5;j++){
   const theta=i*2.13+j*2.399,sz=.16+j*.016,tilt=.43+j*.021;
   const pix=[],ix=[];
   for(let c=0;c<=7;c++){
    const u=c/7,w=sz*Math.pow(Math.sin(Math.PI*u),1.2);
    for(const s of [-1,0,1])pix.push(s*w,u*.11+u*u*.14+(s===0?Math.sin(u*Math.PI)*.057:0),u*.40);
    if(c>0){const k=c*3;for(let d=0;d<2;d++)ix.push(k-3+d,k+d,k-2+d,k+d,k+1+d,k-2+d);}
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pix,3));geo.setIndex(ix);geo.computeVertexNormals();assets.push(geo);
   const p=add(geo,(j%2?green:leaf2),x,y+.22,z);p.material.side=T.DoubleSide;p.rotation.set(-tilt,theta,0);
   if(!low)animations.push({p,angle:-tilt,phase:theta,type:'plant'});
  }
 }
 for(const s of ['hangar','chem','bio','workshop','storage','command']){
  const a=R.rooms.find(q=>q.id===s),x=(a.x0+a.x1)*.5,z=(a.z0+a.z1)*.5;
  for(const [side,k] of [[-1,'amber'],[1,'cyan']]){
   const u=x+side*(a.x1-a.x0)*.44;
   box('steel',u,a.h-.76,z,.15,.13,a.z1-a.z0-.43);
   box(k,u,a.h-.837,z,.069,.023,a.z1-a.z0-.55);
  }
 }
 for(const a of R.items){
  const {kind,x,z,w,d,h}=a;
  if(kind==='shuttle'){
   box('dark',x,.22,z,w*.85,.43,d*.90);
   // Original personnel shuttle: faceted plates, glazed cockpit, cowl vents and landing supports.
   let hull=add(tubeG,mat.wall,x,1.69,z,w*.68,d*.86,h*.61);hull.rotation.x=Math.PI*.5;
   hull=add(tubeG,mat.ice,x,2.25,z+.58,w*.54,d*.59,h*.51);hull.rotation.x=Math.PI*.5;
   const cockpit=mesh('glass',ov,x,2.57,z+d*.242,w*.292,h*.20,d*.285,.18,0);cockpit.material.opacity=.66;
   for(const s of [-1,1]){
    box('dark',x+s*w*.34,1.12,z+d*.09,w*.16,.67,d*.82,.06,s*-.11);
    box('ice',x+s*w*.34,1.60,z+d*.09,w*.164,.31,d*.78,.05,s*-.105);
    box('cyan',x+s*w*.408,1.38,z+d*.15,.058,.067,d*.68);
    for(let i=0;i<7;i++)box('steel',x+s*w*.383,1.49,z-d*.256+i*.29,.093,.19,.062,0,0,s*.14);
    box('darkSteel',x+s*w*.29,.50,z-d*.29,.38,1.03,.37,0,0,s*.25);
    box('amber',x+s*w*.31,.104,z-d*.29,w*.18,.041,.86);
   }
   box('ice',x,1.43,z+d*.43,1.72,.59,.22,-.23);box('cyan',x,1.08,z+d*.448,1.41,.054,.021);
   labelled(a,'ТРАНСПОРТ','ПОВТОРНЫЙ ДОСТУП К МАРШРУТАМ');
  }else if(kind==='bunk'){
   box('darkSteel',x,.18,z,w*.72,.36,d*.86);box('ice',x,.55,z,w*.97,.23,d*.99);
   mesh('pad',ov,x,h-.299,z,w*.47,.155,d*.44);
   mesh('pad',ov,x,h-.106,z-d*.28,w*.365,.102,d*.145);
   for(const s of [-1,1]){
    box('steel',x+s*w*.473,.726,z,.123,.43,d*.58);
    box('cyan',x+s*w*.488,.588,z,.021,.036,d*.51);
   }
   box('wall',x,.82,z-d*.46,w,.74,.195);
   if(a.id==='wardBed')labelled(a,'ПАЦИЕНТ 04','МЕСТО СВОБОДНО');
  }else if(kind==='wardrobe'){
   shell(a);for(const s of [-1,1]){
    box('glass',x+s*w*.238,1.37,z+d*.513,w*.429,1.27,.048);
    box('dark',x+s*w*.086,1.36,z+d*.544,.083,.32,.063);
   }
   add(ov,suitTone,x,1.61,z+d*.33,.30,.40,.16);add(ov,suitTone,x,2.04,z+d*.35,.136,.153,.144);
   labelled(a,'КОСТЮМ 07','РАСЦВЕТКА И СЕРВИС');
  }else if(kind==='seat'){
   for(let i=0;i<4;i++){const u=z+(i-1.5)*d*.23;box('steel',x,.22,u,.085,.44,.114);mesh('pad',ov,x,.45,u,w*.425,.093,d*.112);mesh('ice',ov,x+w*.35,.72,u,.123,.32,d*.112);}
  }else if(kind==='chemist'||kind==='biology'){
   plank(x,z,w,d);
   box('dark',x,.86,z+d*.493,w*.82,.091,.053);
   for(let i=0;i<5;i++)box('mint',x+(i-2)*w*.13,.86,z+d*.523,.19,.032,.019);
   labelled(a,kind==='chemist'?'ХИМИЧЕСКИЙ СТЕНД':'БИОЛОГИЧЕСКИЙ СТЕНД',kind==='chemist'?'ВЕСЫ · ВИРТУАЛЬНЫЙ ЭТАЛОН':'ПОДСВЕТКА · КОНТРОЛЬНАЯ КАМЕРА');
   if(kind==='chemist'){
    box('steel',x+.81,1.18,z,.83,.145,.69);mesh('ice',cy,x+.81,1.28,z,.572,.043,.572);
    for(let i=0;i<6;i++){
     const v=x-w*.39+i*.37,hv=.24+(i%3)*.10;
     mesh('glass',cy,v,1.14+hv*.5,z-.27,.17+i*.008,hv,.17+i*.008);
     mesh(i%3?'ice':'cyan',cy,v,1.16+hv,z-.27,.16+i*.009,.046,.16+i*.009);
    }
    const weigh=mesh('amber',cy,x+.81,1.365,z,.22,.11,.22);live.push({id:'chem',mesh:weigh});
   }else{
    box('dark',x-.75,1.25,z,1.38,.22,.693);
    box('glass',x-.75,1.59,z,1.37,.64,.695);
    plant(x-.752,z,1.36,3);
    const bulb=mesh('mint',cube,x-.75,1.921,z,1.39,.097,.31);live.push({id:'bio',mesh:bulb});
    box('steel',x+1.23,1.23,z+.13,.53,.26,.38);box('cyan',x+1.23,1.392,z+.13,.39,.066,.153);
   }
  }else if(kind==='plants'){
   shell(a);box('glass',x,1.69,z+d*.49,w,1.05,.08);
   box('mint',x,2.2,z,w*.9,.061,d*.74);
   for(let i=0;i<(low?9:15);i++){const u=x+(i/(low?8:14)-.5)*w*.87;plant(u,z+(i%2?.38:-.31),1.19,i);}
  }else if(kind==='repair'){
   shell(a,2);
   box('dark',x,1.52,z,w*.82,.12,d*.82);
   for(let i=0;i<7;i++)mesh('steel',cy,x+(i-3)*w*.107,1.65,z+d*.02,.09+i*.017,.17,.09+i*.017,Math.PI*.5,0,i*.16);
   labelled(a,a.id==='upgrade'?'ТЕРМИНАЛ УЛУЧШЕНИЙ':'ДИАГНОСТИКА ПРИВОДОВ','РЕМОНТ / РАСПРЕДЕЛЕНИЕ ЭНЕРГИИ','#a7ebdb');
  }else if(kind==='container'){
   shell(a,2);
   for(const s of [-1,1])for(const v of [-1,1]){
    box('darkSteel',x+s*w*.431,h*.49,z+v*d*.411,.14,h*.95,.14);
    box('amber',x+s*w*.437,h*.85,z+v*d*.505,.166,.024,.021);
   }
   for(let i=0;i<4;i++)box('dark',x+(i-1.5)*w*.178,h*.866,z+d*.44,w*.127,.046,.17);
  }else if(kind==='catalog'){
   shell(a);box('glass',x,h*.56,z+d*.504,w*.86,h*.54,.044);
   for(let i=0;i<3;i++){
    const x1=x+(i-1)*w*.235,n=add(gem,crystal,x1,h*.67,z+d*.389,.73,.60,.68);n.rotation.set(i*.3,.47*i,0);animations.push({p:n,phase:i,type:'specimen'});cases.push({n,i});
   }
   labelled(a,a.id==='records'?'АРХИВ':'ХРАНИЛИЩЕ','ДОСТУПНЫ ТОЛЬКО НАЙДЕННЫЕ ОБРАЗЦЫ');
  }else if(kind==='rack'||kind==='cabinet'){
   shell(a);
   box('glass',x,h*.56,z+d*.501,w*.87,h*.62,.057);
   for(let i=0;i<3;i++){
    box('steel',x,h*(.45+i*.151),z+d*.447,w*.88,.062,d*.38);
    for(let j=0;j<5;j++)box(i%2?'steel':'ice',x+(j-2)*w*.154,h*(.5+i*.151),z+d*.449,.15+j*.026,.109+i*.017,.103);
   }
   if(kind==='rack')labelled(a,a.id==='equipment'?'ОСНАЩЕНИЕ':'СТОЙКА 07','ИЗЛУЧАТЕЛЬ / РЕЗОНАТОР');
  }else if(kind==='hologram'){
   shell(a,2);
   if(host.EdenMayakVectorArt)continue;
   const planet=add(ov,new T.MeshStandardMaterial({color:0x559acb,transparent:true,opacity:.54,roughness:.6,emissive:0x2c8a9e,emissiveIntensity:.42}),x,h+.35,z,1.11,1.08,1.11);assets.push(planet.material);
   for(let i=0;i<3;i++){
    const t=add(circle,i===1?gold:halo,x,h+.34,z,1.35+i*.21,1.35+i*.21,1.35+i*.21);t.rotation.set(Math.PI*.5+i*.43,0,i*.63);animations.push({p:t,phase:i,type:'orbit'});
   }
   animations.push({p:planet,phase:.7,type:'orbit'});
  }else{
   shell(a,kind==='counter'?1:2);
   const caps={seller:['СНАБЖЕНИЕ','ОБМЕН ВНУТРИБАЗОВЫХ ЖЕТОНОВ'],dispatch:['МАРШРУТЫ','БОЛЬНИЦА / ПЛОЩАДЬ'],personalDesk:['ОБЪЕКТ 07','ЛИЧНАЯ КАЮТА'],health:['РЕАБИЛИТАЦИЯ','КОСТЮМ И САМОЧУВСТВИЕ'],
    commandDesk:['РЕТРАНСЛЯТОР','ОЖИДАНИЕ КОМАНДНОЙ СМЕНЫ'],operations:['«МАЯК»','НАУЧНЫЕ УЗЛЫ НА СВЯЗИ'],spineParse:['КАРТА','ПЕРЕХОДЫ И ЛАБОРАТОРИИ'],galley:['СЕРВИС','ВЕНТИЛЯЦИЯ РАБОТАЕТ']};
   if(caps[a.id])labelled(a,...caps[a.id]);
  }
 }
 for(const a of R.rooms.filter(x=>['chem','bio','medical','quarters','shop','workshop','archive'].includes(x.id))){
  const x=a.x0+.6,z=a.z1-1.1;
  box('ice',x,1.98,z,.082,.55,.44);box('cyan',x+.044,2.01,z,.026,.29,.26);
 }
 function tick(time,{labChem=0,labBio=0,artifactCount=0,colour=0x9cb6c2}={}){
  suitTone.color.setHex(colour);for(const q of cases)q.n.visible=q.i<artifactCount;
  for(const q of live)q.mesh.visible=q.id==='bio'?labBio>=1:labChem>=3;
  if(reduced)return;
  for(const x of animations){
   if(x.type==='plant')x.p.rotation.x=x.angle+Math.sin(time*.72+x.phase)*.025;
   if(x.type==='orbit')x.p.rotation.y=time*.21+x.phase*.47;
   if(x.type==='specimen')x.p.rotation.y=time*.18+x.phase*.74;
  }
 }
 return {tick};
}
host.EdenMayakDressing={mount};
})(window);
