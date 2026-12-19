/* The occupied-looking, empty habitation wing. All signage and props are original. */
(function(host){
'use strict';
function build(T,deck,doc){
 const scene=new T.Scene();scene.background=new T.Color(0x171b22);scene.fog=new T.FogExp2(0x23252b,.046);
 scene.add(new T.HemisphereLight(0xffe6c6,0x535f68,.72));
 const key=new T.DirectionalLight(0xc5d5e7,.23);key.position.set(1,11,6);scene.add(key);
 const geometry={
  B:new T.BoxGeometry(1,1,1),C:new T.CylinderGeometry(.5,.46,1,18),K:new T.CylinderGeometry(.3,.5,1,14),
  S:new T.SphereGeometry(.5,11,8),R:new T.TorusGeometry(.366,.081,8,18),P:new T.PlaneGeometry(1,1),
  U:new T.CylinderGeometry(.5,.5,1,20,1,true)
 };
 const cut=new T.Shape();[[-.452,-.467],[.452,-.467],[.467,-.452],[.467,.452],[.452,.467],[-.452,.467],[-.467,.452],[-.467,-.452]].forEach(([x,y],i)=>i?cut.lineTo(x,y):cut.moveTo(x,y));cut.closePath();
 const cushion=new T.ExtrudeGeometry(cut,{depth:.914,bevelEnabled:true,bevelSize:.026,bevelThickness:.041,bevelSegments:2});cushion.translate(0,0,-.457);geometry.Q=cushion;
 const mats={},tex=[];
 const m=(name,color,roughness=.69,metalness=.1,glow=0)=>mats[name]=new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:glow});
 m('shell',0x535e65,.72,.28);m('wall',0x8b8b7b,.84,.13);m('frame',0x39464d,.73,.29);m('dull',0x353c3a,.91,.2);
 m('steel',0x86979e,.43,.65);m('floor',0x53524b,.92,.17);m('inlay',0x59666a,.77,.24);
 m('wood',0x755141,.83,.09);m('dark',0x241d1c,.89);m('canvas',0xa8a496,.88);
 m('linen',0xc8bc9e,.92);m('carpet',0x42545b,1,.05);m('green',0x3c6149,.85,.05);m('leaf',0x708e53,.76,.10);
 m('chair',0x966b4e,.89);m('rose',0x834459,.91);m('blue',0x486570,.88);m('must',0xbd8b52,.86);
 m('glass',0x625e60,.21,.53);m('white',0xbcaa86,.73);m('black',0x232537,.83);m('rim',0xc8b480,.50,.30);
 m('cream',0xffdcab,.51,.1,1.14);m('greenLit',0x6aaca0,.51,.1,.79);m('screen',0x204754,.55,.18,.51);
 m('lock',0xe89349,.53,.2,.91);mats.glass.transparent=true;mats.glass.opacity=.35;mats.glass.depthWrite=false;
 let seed=38127;
 function noise(){seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296;}
 function canvas(w,h,paint,trans=false){
  if(!doc?.createElement)return null;const el=doc.createElement('canvas');el.width=w;el.height=h;const c=el.getContext('2d');if(!c)return null;
  paint(c,w,h);const out=new T.CanvasTexture(el);out.encoding=T.sRGBEncoding;out.anisotropy=4;tex.push(out);return out;
 }
 const grain=canvas(256,256,(c,w,h)=>{
  c.fillStyle='#c9c4b8';c.fillRect(0,0,w,h);
  for(let i=0;i<3200;i++){const x=noise()*w,y=noise()*h;c.fillStyle=i%3?'#1e2c3024':'#ffefd532';c.fillRect(x,y,1+noise()*15,.55+noise()*1.8);}
  for(let i=0;i<27;i++){c.strokeStyle='#51413b27';c.beginPath();c.moveTo(noise()*w,noise()*h);c.lineTo(noise()*w,noise()*h);c.stroke();}
 });
 const slats=canvas(256,256,(c,w,h)=>{
  c.fillStyle='#c9b394';c.fillRect(0,0,w,h);
  for(let i=0;i<210;i++){c.fillStyle=i%2?'#553c2944':'#fee8c749';c.fillRect(noise()*64,noise()*h,65+noise()*190,1+noise()*2);}
  for(const z of [1,63,128,192,253]){c.fillStyle='#403a3480';c.fillRect(0,z,w,2);c.fillStyle='#e3c9a65a';c.fillRect(0,z+2,w,1);}
 });
 if(grain)for(const id of ['floor','wall','shell','canvas','linen','carpet','chair','blue','rose'])mats[id].map=grain;
 if(slats)mats.wood.map=slats;
 const shadow=canvas(96,96,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,w*.1,w/2,h/2,w*.5);g.addColorStop(0,'rgba(8,10,14,.80)');g.addColorStop(.58,'rgba(10,12,16,.47)');g.addColorStop(1,'rgba(10,12,16,0)');c.fillStyle=g;c.fillRect(0,0,w,h);},true);
 if(shadow)mats.under=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const batch={},roomObjects=[],lights=[],special={};
 const temp=new T.Object3D();
 const group=(id,shape,mat,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0)=>{
  if(!mats[mat])return;(batch[[id,shape,mat].join('/')]??=[]).push([x,y,z,w,h,d,rx,ry,rz]);
 };
 const zoneList=Object.entries(deck.zones);
 const which=(x,z)=>zoneList.find(([,p])=>x>=p.x0-.015&&x<=p.x1+.015&&z>=p.z0-.015&&z<=p.z1+.015)?.[0]||'spine';
 const box=(id,m,...p)=>group(id,'B',m,...p),soft=(id,m,...p)=>group(id,'Q',m,...p),cyl=(id,m,...p)=>group(id,'C',m,...p);
 const drop=(id,x,z,w,d)=>group(id,'P','under',x,.014,z,w,d,1,-Math.PI/2);
 function graphic(id,img,x,y,z,w,h,rx=0,ry=0){
  if(!img)return null;
  const mat=new T.MeshBasicMaterial({map:img,toneMapped:false,side:T.DoubleSide});
  const obj=new T.Mesh(geometry.P,mat);obj.position.set(x,y,z);obj.rotation.set(rx,ry,0);obj.scale.set(w,h,1);scene.add(obj);roomObjects.push([id,obj]);return obj;
 }
 function sign(id,main,detail,x,y,z,w=2.24,ry=0){
  const img=canvas(600,150,(c,w,h)=>{
   c.fillStyle='#252a31';c.fillRect(0,0,w,h);c.fillStyle='#94775b';c.fillRect(0,0,w,5);
   c.fillStyle='#f9dbab';c.font='700 36px system-ui';c.fillText(main,34,65,544);
   c.fillStyle='#bcad98';c.font='21px monospace';c.fillText(detail,36,108,540);
   c.fillStyle='#82b0a7';c.fillRect(20,35,5,77);
  });
  box(id,'frame',x,y,z-.025,ry? .055:w+.08,.635,ry?w+.08:.06);
  return graphic(id,img,x,y,z,w,.56,0,ry);
 }
 function screen(id,kind,x,y,z,w,h,flip=0,tilt=0){
  const img=canvas(512,320,(c,w,h)=>{
   c.fillStyle='#172926';c.fillRect(0,0,w,h);c.strokeStyle='#6b9b8e';c.lineWidth=2;c.strokeRect(12,12,w-24,h-24);
   c.font='bold 27px monospace';c.fillStyle='#9dc4a5';c.fillText(kind,31,56,452);
   c.fillStyle='#8caa91';c.font='20px monospace';c.fillText('ЭДЕМ / ЖИЛОЙ СЕКТОР',32,96);
   c.fillStyle='#6e8c78';for(let i=0;i<6;i++)c.fillRect(35,128+i*21,84+noise()*185,4);
   c.strokeStyle='#8db39c';c.strokeRect(333,122,134,148);c.beginPath();for(let i=0;i<8;i++){const f=345+i*15,v=261-noise()*74;i?c.lineTo(f,v):c.moveTo(f,v);}c.stroke();
  });
  return graphic(id,img,x,y,z,w,h,tilt,flip);
 }
 for(const [id,p] of zoneList){
  const x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2,w=p.x1-p.x0,d=p.z1-p.z0;
  box(id,'dull',x,-.11,z,w,.21,d);
  for(let a=p.x0+.025;a<p.x1-.12;a+=1.84)for(let b=p.z0+.025;b<p.z1-.11;b+=2.14){
   const sw=Math.min(1.812,p.x1-a-.02),sd=Math.min(2.112,p.z1-b-.02);if(sw<.08||sd<.08)continue;
   box(id,id.startsWith('cabin')||id==='lounge'?'wood':(Math.round((a+b)*3)%9===0?'inlay':'floor'),a+sw/2,.006,b+sd/2,sw,.024,sd);
  }
  box(id,'frame',x,3.8,z,w,.20,d);
  for(let zz=p.z0+1.3;zz<p.z1-.4;zz+=id.startsWith('cabin')?2.45:3.58){
   const wide=Math.min(w*.77,id==='galley'?7.2:5.9);
   box(id,'shell',x,3.54,zz,w,.2,.23);box(id,'frame',x,3.37,zz+.31,wide,.23,.49);
   for(const a of [-1,0,1]){
    box(id,'steel',x+a*wide*.25,3.245,zz+.31,wide*.173,.092,.40);
    box(id,id==='watch'?'greenLit':'cream',x+a*wide*.25,3.179,zz+.31,wide*.149,.069,.308);
   }
   lights.push({x,y:2.79,z:zz+.31,color:id==='watch'?0xadccc0:id==='spine'?0xffdab1:0xffe0b0,p:id==='spine'?.64:.91});
  }
  if(id.startsWith('cabin')||id==='lounge'){
   box(id,'carpet',x,.027,z,w*.54,.044,d*.60);
   for(const a of [-1,1]){
    box(id,'rim',x,.050,z+a*d*.277,w*.48,.018,.024);
    box(id,'blue',x+a*w*.244,.051,z,.025,.02,d*.54);
   }
  }
  if(id==='spine'){
   for(const a of [-1,1]){
    box(id,'dull',x+a*2.52,.038,z,.22,.025,d);
    for(let b=p.z0+.4;b<p.z1;b+=1.3)box(id,'rim',x+a*2.44,.05,b,.041,.013,.21);
   }
  }
 }
 for(const q of deck.walls){
  const id=which(q.x,q.z),along=q.d>q.w,D=along?q.d:q.w;
  const section=(mat,s,y,dep,h,L,off=0)=>along?box(id,mat,q.x+off,y,q.z+s,dep,h,L):box(id,mat,q.x+s,y,q.z+off,L,h,dep);
  section('shell',0,1.88,.30,3.78,D);
  for(const s of [-1,1]){
   section('frame',0,.19,.076,.38,D,.173*s);section('wood',0,.59,.056,.39,D,s*.178);
   section('steel',0,.81,.068,.053,D,s*.211);section('frame',0,2.77,.066,.049,D,s*.174);
   for(let p=-D*.5+.031;p<D*.5-.04;p+=1.29){
    const len=Math.min(1.238,D*.5-p-.015);if(len<.1)continue;
    section('wall',p+len/2,1.76,.054,1.806,len,s*.176);
    if(len>.39){section('shell',p+len/2,2.904,.065,.169,len-.09,s*.177);section('steel',p+.07,1.016,.031,.048,.057,s*.209);}
   }
  }
 }
 for(const e of deck.edges){
  const [id,to,axis,at,lo,hi]=e,x=(lo+hi)/2,span=hi-lo;
  const pos=(u,y,v)=>axis==='z'?[u,y,v]:[v,y,u];
  for(const s of [-1,1]){
   const p=x+s*(span*.5+.09);
   box(id,'frame',...pos(p,1.59,at),axis==='z'?.23:.53,3.26,axis==='z'?.53:.23);
   box(id,'steel',...pos(p,1.75,at-.27),.15,2.79,.11);
   box(id,to==='archive'?'lock':'greenLit',...pos(p,2.33,at+.28),.101,.29,.12);
  }
  box(id,'frame',...pos(x,3.20,at),axis==='z'?span+.4:.6,.31,axis==='z'?.6:span+.4);
  box(id,'rim',...pos(x,.034,at),axis==='z'?span:.27,.055,axis==='z'?.27:span);
 }
 const placards=[
  ['dock','ЖИЛОЙ СЕКТОР','ЭДЕМ / СМЕНА 02',0,2.99,-3.69],
  ['spine','СТОЛОВАЯ','РАЗДАЧА / 01',-2.67,2.93,-11.55,2.0,Math.PI/2],
  ['spine','КОМНАТА ОТДЫХА','ЭКИПАЖ / ДОМ',2.67,2.94,-13,2.1,-Math.PI/2],
  ['spine','КАЮТА 08','МЕХАНИЧЕСКАЯ СМЕНА',-2.67,2.89,-22.4,1.77,Math.PI/2],
  ['spine','КАЮТА 12','СВЯЗЬ / РАСПИСАНИЕ',2.67,2.89,-22.6,1.77,-Math.PI/2],
  ['spine','КАЮТА 17','МЛАДШИЙ НАВИГАТОР',-2.67,2.89,-30.1,1.77,Math.PI/2],
  ['spine','ПОСТ НАБЛЮДЕНИЯ','СМЕНА / НОЧНОЙ КОНТУР',0,2.94,-34.69,2.75],
  ['watch','СЛУЖЕБНЫЙ АРХИВ','АРХИВ / ИССЛЕДОВАНИЯ',0,2.95,-45.67,2.37],
  ['archive','АНАЛИЗ ВЕЩЕСТВ','КОНТРОЛЬНАЯ ЛАБОРАТОРИЯ С-01',0,2.98,-52.73,2.59]
 ];
 placards.forEach(a=>sign(...a));
 // Physical gate remains locked in this chapter, with two layered leaves.
 for(const s of [-1,1]){
  const x=s*.92;
  box('archiveGate','dull',x,1.47,-46,1.8,2.96,.28);box('archiveGate','steel',x,1.52,-45.83,1.57,2.63,.085);
  box('archiveGate','frame',x,1.53,-45.775,1.31,2.35,.052);
  for(let j=0;j<5;j++)box('archiveGate','inlay',x,.66+j*.42,-45.725,1.03,.22,.042,0,0,-s*.105);
  box('archiveGate','lock',s*.19,1.57,-45.69,.035,.68,.017);
 }
 function chair(id,x,z,turn,kind='chair'){
  const rot=(a,b)=>[x+a*Math.cos(turn)+b*Math.sin(turn),z-a*Math.sin(turn)+b*Math.cos(turn)];
  for(const s of [-1,1])for(const q of [-1,1]){const [a,b]=rot(s*.205,q*.197);box(id,'frame',a,.23,b,.056,.46,.058,0,turn,0);}
  soft(id,kind,x,.45,z,.515,.126,.52,0,turn,0);
  const [a,b]=rot(0,.239);soft(id,kind,a,.726,b,.48,.453,.085,-.05,turn,0);
  drop(id,x,z,.77,.74);
 }
 function mug(id,x,y,z,color='linen',turn=0){
  cyl(id,color,x,y+.012,z,.126,.025,.124);
  group(id,'U',color,x,y+.073,z,.116,.122,.116);
  cyl(id,'dark',x,y+.107,z,.104,.012,.104);
  group(id,'R',color,x+Math.cos(turn)*.064,y+.082,z-Math.sin(turn)*.064,.117,.102,.049,0,turn,0);
 }
 function plate(id,x,y,z,remains=false){
  cyl(id,'canvas',x,y+.019,z,.241,.041,.24);cyl(id,'frame',x,y+.041,z,.188,.012,.188);
  if(remains)group(id,'S','must',x+.028,y+.056,z-.015,.085,.033,.052);
  box(id,'steel',x+.165,y+.027,z,.019,.016,.155,0,.19,0);
 }
 function book(id,x,y,z,w,d,mat,turn=0){
  box(id,mat,x,y,z,w,.041,d,0,turn,0);box(id,'linen',x,y-.005,z+.014,w*.94,.031,d*.96,0,turn,0);
  box(id,mat,x,y+.021,z,w,.009,d,0,turn,0);
 }
 function greenery(id,x,y,z,s=1){
  group(id,'K','wood',x,y+.185*s,z,.34*s,.37*s,.34*s,Math.PI);
  cyl(id,'dark',x,y+.368*s,z,.32*s,.046*s,.32*s);
  for(let i=0;i<11;i++){
   const a=i*2.39,h=(i%4)*.085+.43,r=(.17+i%3*.065)*s;
   const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
   group(id,'S',i%3?'green':'leaf',X,y+h*s,Z,.125*s,.36*s,.066*s,.43, a,.63*Math.sin(a));
  }
 }
 for(const q of deck.fixtures){
  const {id,x,z,w,d,h}=q;const r=which(x,z);const B=(m,dx,y,dz,L,H,W)=>box(r,m,x+dx,y,z+dz,L,H,W);
  drop(r,x,z,w*1.14,d*1.18);
  if(id.startsWith('mess')){
   B('frame',0,.212,0,w*.9,.38,d*.84);soft(r,'wood',x,.768,z,w,.127,d);
   for(const a of [-1,1]){
    B('steel',a*w*.40,.35,0,.14,.67,.95);
    for(const side of [-1,1]){
     chair(r,x+side*.71,z+a*.96,a===-1?Math.PI:0,'chair');
     if((a+side)%3===0||z< -10)plate(r,x+side*.76,.84,z+a*.27,a===1&&side===1);
    }
   }
   mug(r,x+1.29,.841,z-.18,id==='mess-12.5'?'blue':'linen',.3);
   mug(r,x-.97,.841,z+.23,'white',1.22);
   book(r,x-.31,.86,z-.24,.38,.28,'blue',-.17);
   B('steel',0,.649,0,w*.94,.057,d*.95);
  }else if(id==='counter'){
   B('shell',0,.55,0,w*.96,1.05,d*.985);B('steel',0,1.16,0,w,.19,d);
   B('dull',w*.475,.57,0,.060,.703,d*.93);
   for(let i=0;i<8;i++){
    B('inlay',w*.52,.69,(i-3.5)*d*.112,.063,.52,d*.101);
    B('steel',w*.565,.84,(i-3.5)*d*.112,.054,.041,.35);
   }
   for(let dx=0;dx<4;dx++){
    const zz=z+(dx-1.6)*1.32;
    box(r,'frame',x,1.255,zz,1.1,.07,.63);
    for(let j=0;j<(dx%2===0?6:3);j++)cyl(r,'canvas',x-.15+j*.095,1.292+(j%3)*.035,zz,.205,.031,.191);
   }
   box(r,'steel',x,2.78,z,w+.14,.37,d);
   box(r,'cream',x+.43,2.548,z,.23,.047,d*.87);
  }else if(id.startsWith('bed')){
   B('frame',0,.164,0,w*.96,.31,d);
   B('steel',0,.27,0,w,.24,d*.99);
   soft(r,'canvas',x,.471,z,w*.94,.217,d*.92);
   soft(r,id==='bed12'?'blue':id==='bed17'?'rose':'linen',x,.566,z-.3,w*.91,.15,d*.65);
   soft(r,'linen',x,.63,z+d*.337,w*.72,.146,.56);
   for(let j=0;j<7;j++)B('canvas',0,.648,-.44+j*.091,w*.877,.015,.021);
   B('wood',0,.62,d*.454,w*1.01,.71,.105);
   B('steel',0,.185,-d*.507,w*.85,.066,.083);
  }else if(id.startsWith('desk')||id==='dispatch'){
   B('steel',0,h-.097,0,w,.155,d);B('wood',0,h-.021,0,w,.075,d);
   for(const s of [-1,1]){
    B('frame',s*w*.415,.437,0,w*.14,.83,d*.91);
    for(let j=0;j<4;j++)B('shell',s*w*.42,.23+j*.122,d*.474,w*.123,.065,.092);
   }
   chair(r,x-.15,z+d*.66,0,id==='dispatch'?'blue':'chair');
   const type=id==='dispatch'?'КАМЕРА 04':id==='desk17'?'ЧЕРНОВИК':'ЖУРНАЛ СМЕНЫ';
   B('frame',-.14,h+.27,-d*.30,.82,.59,.148);
   screen(r,type,x-.14,h+.28,z-d*.30+.081,.753,.505);
   B('frame',-.14,h+.012,d*.15,.54,.065,.237);
   for(let i=0;i<9;i++)B('steel',-.14+(i-4)*.049,h+.049,d*.145,.03,.017,.19);
   mug(r,x+w*.35,h+.018,z+.08,'canvas',.73);book(r,x-w*.318,h+.055,z+.094,.33,.28,'rose',.185);
  }else if(id==='sofa'){
   soft(r,'frame',x,.258,z,w,.294,d);
   soft(r,'blue',x,.63,z-.409,w,.47,.357);
   for(let i=0;i<3;i++)soft(r,'canvas',x+(i-1)*w*.297,.43,z+.061,w*.285,.152,.83);
   for(const s of [-1,1])soft(r,'blue',x+s*w*.452,.56,z,.262,.275,d);
   soft(r,'rose',x+.63,.67,z-.147,.523,.122,.534,-.49,.18,.39);
  }else if(id==='table'){
   B('frame',0,.272,0,w*.64,.486,d*.58);
   soft(r,'wood',x,.544,z,w,.108,d);
   mug(r,x+.223,.61,z-.22,'rose',.6);book(r,x-.19,.617,z,.40,.34,'blue',.13);
  }else if(id==='planter'){
   soft(r,'wood',x,.23,z,w,.48,d);
   for(const s of [-1,1])greenery(r,x+s*.234,.355,z,.77);
  }else if(id==='commandLift'){
   B('frame',0,1.31,0,w,.2+h,.298);B('steel',0,1.33,.16,w*.87,h*.87,.061);
   B('shell',0,1.34,.206,w*.75,h*.81,.050);B('dull',0,1.32,.245,.031,h*.78,.024);
   for(const a of [-1,1]){B('shell',a*w*.379,1.29,.243,.107,h*.87,.098);B('greenLit',a*w*.342,1.71,.297,.037,.541,.041);}
   screen(r,'МОСТИК',x,2.50,z+.21,.78,.28);
  }else if(id==='resCabinet'||id==='resBench'){
   B('dull',0,.12,0,w,.24,d);B('shell',0,h*.46,0,w*.96,h*.82,d*.97);
   B('steel',0,h-.032,0,w,.15,d);
   for(const a of [-1,1]){
    B('frame',a*w*.24,.65,d*.501,w*.42,.68,.066);
    for(let i=0;i<5;i++)B('steel',a*w*.24,.53+i*.085,d*.555,w*.37,.028,.039);
   }
   B('greenLit',0,h-.15,d*.529,w*.6,.034,.031);
   if(id==='resBench'){
    screen(r,'РАСТВОРИМОСТЬ',x+.81,h+.41,z-d*.46,.74,.38);
    B('frame',.81,h+.17,-d*.42,.60,.24,.31);
    for(const a of [-1,1]){
     const cx=x+.83+a*.26;
     cyl(r,'steel',cx,h+.116,z+.135,.31,.101,.31);
     group(r,'U','glass',cx,h+.335,z+.13,.229,.378,.229);
     group(r,'R','steel',cx,h+.520,z+.13,.29,.29,.42,Math.PI/2);
    }
    book(r,x-.9,h+.085,z+.126,.38,.26,'blue',.13);
   }
  }else if(id==='vending'){
   soft(r,'frame',x,.96,z,w,1.85,d);soft(r,'steel',x,1.29,z+d*.49,w*.86,1.11,.073);
   B('screen',0,1.30,d*.525,w*.78,1.01,.055);
   screen(r,'РАЗДАЧА',x,1.52,z+d*.56,w*.735,.581);
   for(let i=0;i<4;i++){B('rim',(i-1.5)*.167,.912,d*.572,.084,.085,.022);B('cream',(i-1.5)*.171,1.008,d*.57,.074,.071,.032);}
   B('dark',0,.51,d*.54,w*.63,.21,.093);
  }else{
   B('shell',0,h*.50,0,w,h,d);
   for(let i=0;i<5;i++){
    B(i%2?'steel':'wall',0,.25+i*.312,d*.495,w*.90,.27,.078);
    B('frame',0,.27+i*.313,d*.555,.456,.056,.087);
   }
  }
 }
 greenery('lounge',12.15,.011,-10.65,1.06);
 for(let i=0;i<2;i++)greenery('galley',-13.29,.022,-16.13+i*.66,.74);
 const picture=canvas(416,320,(c,w,h)=>{
  c.fillStyle='#d9c9a0';c.fillRect(0,0,w,h);
  for(let y=18;y<h;y+=21){c.strokeStyle='#ab9d791f';c.beginPath();c.moveTo(0,y);c.lineTo(w,y+4);c.stroke();}
  c.lineCap='round';c.lineJoin='round';c.strokeStyle='#35528e';c.lineWidth=9;
  c.beginPath();[[56,193],[146,133],[262,126],[333,180],[278,214],[113,218],[56,193]].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
  for(let i=0;i<4;i++){c.strokeStyle=i%2?'#a55656':'#557352';c.beginPath();c.arc(144+i*35,171,10,0,Math.PI*2);c.stroke();}
  c.fillStyle='#79563d';c.font='24px cursive';c.fillText('Маме. Твой Эдем',70,272);
  c.fillStyle='#ab7e4c';for(const [x,y] of [[85,77],[152,81],[209,57],[327,88],[278,45]]){c.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,d=j%2?3:12;j?c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d):c.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d);}c.closePath();c.fill();}
 });
 box('cabinA','wood',-5.67,1.91,-24.76,1.01,.83,.052);
 graphic('cabinA',picture,-5.67,1.91,-24.715,.926,.716);
 const photo=canvas(384,288,(c,w,h)=>{
  c.fillStyle='#334a52';c.fillRect(0,0,w,h);c.fillStyle='#cbb68d';c.beginPath();c.arc(298,80,40,0,Math.PI*2);c.fill();
  c.fillStyle='#687764';c.beginPath();c.moveTo(0,h);c.lineTo(0,130);c.lineTo(122,99);c.lineTo(384,187);c.lineTo(384,h);c.fill();
  for(const [x,y,n,col] of [[115,166,1,'#686569'],[197,146,1.19,'#9b795a'],[253,179,.80,'#8e624f']]){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y+47*n,27*n,34*n,.15,0,Math.PI*2);c.fill();
   c.fillStyle='#b69271';c.beginPath();c.ellipse(x,y,14*n,17*n,0,0,Math.PI*2);c.fill();
  }
 });
 box('cabinB','rim',9.76,1.88,-22.24,.054,.71,.91);
 graphic('cabinB',photo,9.724,1.88,-22.24,.84,.63,0,-Math.PI/2);
 const board=canvas(512,400,(c,w,h)=>{
  c.fillStyle='#cdbf9f';c.fillRect(0,0,w,h);c.strokeStyle='#857971';c.strokeRect(15,15,w-30,h-30);
  c.fillStyle='#52483e';c.font='bold 26px monospace';c.fillText('ДЕЖУРСТВА / 01 ОКТ',44,68);
  c.font='20px monospace';for(const [i,t] of ['02:50  ЛАБОРАТОРИЯ','03:15  ПЕРЕРЫВ','03:30  ДАТЧИКИ'].entries())c.fillText(t,44,124+i*58);
  c.strokeStyle='#956c60';c.lineWidth=5;c.strokeRect(34,150,364,55);
 });
 graphic('cabinB',board,4.84,1.71,-25.94,.76,.60);
 for(const [tag,e] of Object.entries(deck.stations)){
  if(tag==='archive')continue;
  const id=which(e.x,e.z),marker=new T.Mesh(geometry.R,mats.greenLit);
  marker.position.set(e.x,tag==='film'?1.31:1.04,e.z);marker.scale.setScalar(.125);
  marker.visible=false;scene.add(marker);special[tag]=marker;
 }
 for(const [k,part] of Object.entries(batch)){
  const [id,shape,m]=k.split('/');const inst=new T.InstancedMesh(geometry[shape],mats[m],part.length);
  for(let i=0;i<part.length;i++){
   const [x,y,z,w,h,d,rx,ry,rz]=part[i];temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(w,h,d);temp.updateMatrix();inst.setMatrixAt(i,temp.matrix);
  }
  inst.instanceMatrix.needsUpdate=true;inst.frustumCulled=false;scene.add(inst);roomObjects.push([id,inst]);
 }
 const pool=Array.from({length:5},()=>{const l=new T.PointLight(0xffffff,0,10,1.72);scene.add(l);return l});
 let cache='',near=[];
 function tick(x,z,low=false,isolated=null){
  const cell=[Math.floor(x/2),Math.floor(z/2),low,isolated,deck.archiveOpen].join(':');
  if(cell===cache)return;
  cache=cell;
  const visible=new Set(zoneList.filter(([id,p])=>isolated?id===isolated:Math.hypot(x-Math.min(p.x1,Math.max(p.x0,x)),z-Math.min(p.z1,Math.max(p.z0,z)))<(low?22:34)).map(([id])=>id));
  for(const [id,obj] of roomObjects)obj.visible=id==='archiveGate'?!deck.archiveOpen&&visible.has('watch'):visible.has(id);
  near=lights.slice().sort((a,b)=>(a.x-x)**2+(a.z-z)**2-(b.x-x)**2-(b.z-z)**2);
  for(let i=0;i<pool.length;i++){const l=pool[i],a=near[i];l.visible=!!a&&i<(low?3:5);if(l.visible){l.position.set(a.x,a.y,a.z);l.color.setHex(a.color);l.intensity=a.p;}}
 }
 return {scene,geometry,mats,tick,special,counts:{batches:Object.keys(batch).length,labels:roomObjects.length-Object.keys(batch).length},dispose(){
  Object.values(geometry).forEach(g=>g.dispose());Object.values(mats).forEach(m=>m.dispose());tex.forEach(t=>t.dispose());
 }};
}
const api={build};
host.EdenHabitationArt=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
