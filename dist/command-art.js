/* Orbit-facing central bridge: original regional batches, motion and signs. */
(function(host){
'use strict';
function build(T,D,Orbit,doc,{low=false,reduced=false,texture=null}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x0b121e);scene.fog=new T.Fog(0x192b3a,22,87);
 scene.add(new T.HemisphereLight(0xcddfec,0x40516a,.72));
 const key=new T.DirectionalLight(0xd2dcf4,.39);key.position.set(1,8,-11);scene.add(key);
 const geo={b:new T.BoxGeometry(1,1,1),c:new T.CylinderGeometry(.5,.485,1,18),s:new T.SphereGeometry(.5,11,8),p:new T.PlaneGeometry(1,1),r:new T.TorusGeometry(.36,.026,7,28)};
 const assets=[],M={};
 const material=(id,c,r=.64,m=.22,e=0)=>M[id]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:c,emissiveIntensity:e});
 material('wall',0x708496,.63,.24);material('shell',0x344c60,.64,.48);material('floor',0x3f5060,.76,.35);
 material('graphite',0x1e2b3a,.82,.39);material('cut',0x142230,.94,.18);material('metal',0x9caab5,.48,.68);
 material('paint',0xb7b9b6,.65,.31);material('bez',0x4c6066,.78,.26);material('step',0x526a7c,.65,.49);
 material('sun',0xffd0a6,.51,.22,1.10);material('blue',0x91e2fd,.52,.14,1.49);
 material('warn',0xdf9a6a,.50,.27,.87);material('strip',0x316e8a,.55,.31,.89);
 material('glass',0x5ab1cd,.14,.12,.19);M.glass.transparent=true;M.glass.opacity=.075;M.glass.depthWrite=false;M.glass.side=T.DoubleSide;
 const packs=new Map(),placed=[],light=[],screens=[],gateParts=[];
 const sections=Object.entries(D.zones),temp=new T.Object3D();
 let seed=939182;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
 function canvas(w,h,paint){
  if(!doc?.createElement)return null;const el=doc.createElement('canvas');el.width=w;el.height=h;const c=el.getContext('2d');if(!c)return null;
  paint(c,w,h);const out=new T.CanvasTexture(el);out.encoding=T.sRGBEncoding;out.anisotropy=4;assets.push(out);return out;
 }
 const lacquer=canvas(256,256,(c,w,h)=>{
  c.fillStyle='#ced4d8';c.fillRect(0,0,w,h);
  for(let i=0;i<4200;i++){const x=random()*w,y=random()*h;c.fillStyle=i%3?'#273b440e':'#f3fcff38';c.fillRect(x,y,3+random()*11,.8+random()*.7);}
  for(let i=0;i<17;i++){c.fillStyle=i%2?'#25353a18':'#eaf6ff46';c.fillRect(random()*w,random()*h,8+random()*21,1);}
 });
 if(lacquer)for(const id of ['wall','shell','floor','graphite','metal','paint','step'])M[id].map=lacquer;
 const under=canvas(96,96,(c,w,h)=>{const a=c.createRadialGradient(w/2,h/2,w*.095,w/2,h/2,w/2);a.addColorStop(0,'rgba(9,14,20,.78)');a.addColorStop(.60,'rgba(9,14,20,.48)');a.addColorStop(1,'rgba(9,14,20,0)');c.fillStyle=a;c.fillRect(0,0,w,h);});
 if(under)M.under=new T.MeshBasicMaterial({map:under,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const roomAt=(x,z)=>sections.find(([,p])=>x>=p.x0-.015&&x<=p.x1+.015&&z>=p.z0-.015&&z<=p.z1+.015)?.[0]||'bridge';
 function batch(region,shape,mat,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  if(!M[mat])return;
  const k=[region,shape,mat].join(':');let a=packs.get(k);if(!a){a=[];packs.set(k,a);}a.push([x,y,z,w,h,d,rx,ry,rz]);
 }
 const B=(region,mat,...p)=>batch(region,'b',mat,...p),tube=(region,mat,...p)=>batch(region,'c',mat,...p);
 const drop=(region,x,y,z,w,d)=>batch(region,'p','under',x,y+.018,z,w,d,1,-Math.PI/2);
 function graphic(region,tex,x,y,z,w,h,rx=0,ry=0){
  if(!tex)return null;
  const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false,side:T.DoubleSide});
  const item=new T.Mesh(geo.p,mat);item.position.set(x,y,z);item.rotation.set(rx,ry,0);item.scale.set(w,h,1);scene.add(item);placed.push([region,item]);return item;
 }
 function sign(id,main,short,x,y,z,w=2.7){
  const t=canvas(640,166,(c,W,H)=>{
   c.fillStyle='#142b39';c.fillRect(0,0,W,H);c.fillStyle='#5eaecc';c.fillRect(1,1,W-2,5);
   c.font='700 36px system-ui';c.fillStyle='#d3ecf7';c.fillText(main,37,70,565);
   c.font='21px monospace';c.fillStyle='#88b1bc';c.fillText(short,38,119,560);
   c.fillStyle='#4ab4c4';c.fillRect(21,35,6,96);
  });
  return graphic(id,t,x,y,z,w,.65);
 }
 for(const [id,p] of sections){
  const x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2,w=p.x1-p.x0,d=p.z1-p.z0,tall=id==='bridge'||id==='viewport';
  const ceiling=tall?6.28:3.88;
  B(id,'cut',x,-.12,z,w,.23,d);B(id,'graphite',x,ceiling,z,w,.19,d);
  for(let X=p.x0+.042;X<p.x1-.12;X+=2.21)for(let Z=p.z0+.042;Z<p.z1-.11;Z+=2.46){
   const sw=Math.min(2.162,p.x1-X-.034),sd=Math.min(2.408,p.z1-Z-.033);
   if(sw>.069&&sd>.069){
    B(id,(Math.round((X-Z)*2)%9===0?'shell':'floor'),X+sw/2,.006,Z+sd/2,sw,.031,sd);
    if(sw>.35&&sd>.35){B(id,'metal',X+sw*.46,.018,Z+.145,sw*.74,.017,.024);B(id,'step',X+sw*.47,.019,Z+sd-.15,sw*.72,.018,.024);}
   }
  }
  for(let zz=p.z0+1.6;zz<p.z1-.5;zz+=(tall?5.25:3.65)){
   B(id,'shell',x,ceiling-.17,zz,w,.25,.35);B(id,'metal',x,ceiling-.31,zz,w*.94,.065,.185);
   for(const a of [-1,0,1]){
    const scale=Math.min(w*.135,3.8),pos=x+a*w*.287;
    B(id,'graphite',pos,ceiling-.51,zz+.31,scale+.48,.24,1.12);
    for(let i=-1;i<=1;i++)B(id,i===0?'blue':'paint',pos,ceiling-.653,zz+.31+i*.286,scale,.05,.187);
    if(tall)B(id,'strip',pos,ceiling-.77,zz+.31,.31,.25,.99);
    light.push({x:pos,y:tall?4.51:2.98,z:zz+.31,c:a===0?0xc1def6:0xa3d5ff,p:tall?1.06:.83});
   }
  }
  if(tall)for(const s of [-1,1]){
   const X=s*(w*.46);
   B(id,'metal',X,ceiling-.49,z,.13,.12,d*.94);
   B(id,'strip',X,ceiling-.55,z,.071,.036,d*.90);
  }
 }
 for(const q of D.walls){
  const id=roomAt(q.x,q.z),along=q.d>q.w,Dm=along?q.d:q.w,H=id==='bridge'||id==='viewport'?6.26:3.79;
  const S=(mat,a,y,depth,h,L,offset=0)=>along?B(id,mat,q.x+offset,y,q.z+a,depth,h,L):B(id,mat,q.x+a,y,q.z+offset,L,h,depth);
  const panoramic=!along&&q.z===-60;
  if(panoramic){
   S('graphite',0,.56,.303,1.12,Dm);
   S('shell',0,5.91,.309,.70,Dm);
   S('glass',0,3.28,.062,4.27,Dm,-.041);
   S('strip',0,1.19,.13,.071,Dm,.119);
   for(let p=-Dm/2+.18;p<Dm/2-.02;p+=2.24){
    S('shell',p,3.30,.45,4.58,.16);
    S('metal',p,3.24,.49,4.40,.061,.101);
   }
   continue;
  }
  S('graphite',0,H*.5,.30,H,Dm);
  for(const s of [-1,1]){
   S('shell',0,.24,.082,.48,Dm,s*.175);S('strip',0,1.03,.074,.032,Dm,s*.175);
   for(let p=-Dm/2+.045;p<Dm/2-.044;p+=1.67){
    const len=Math.min(1.62,Dm/2-p-.017);if(len<.11)continue;
    S('wall',p+len/2,2.18,.065,2.16,len,s*.179);
    S('paint',p+len/2,2.88,.045,.58,len-.025,s*.221);
    if(len>.4){
     S('cut',p+len/2,.711,.039,.266,len*.92,s*.221);
     for(let j=0;j<4;j++)S('metal',p+len/2,.626+j*.05,.037,.014,len*.73,s*.248);
    }
    if(H>5.0){S('shell',p+len/2,4.63,.080,1.67,len,s*.177);S('strip',p+len/2,5.10,.066,.059,len*.87,s*.224);}
   }
  }
 }
 for(const [id,end,axis,at,lo,hi] of D.edges){
  const mid=(lo+hi)/2,span=hi-lo,v=(n,y,b)=>axis==='z'?[n,y,b]:[b,y,n];
  const high=id==='bridge'&&end==='viewport'?5.70:3.42;
  for(const s of [-1,1]){
   const w=mid+s*(span*.5+.075);
   B(id,'shell',...v(w,high*.48,at),axis==='z'?.26:.49,high*.96,axis==='z'?.49:.26);
   B(id,end==='transport'?'warn':'blue',...v(w,high*.69,at+.27),.093,high*.28,.077);
  }
  B(id,'graphite',...v(mid,high,at),axis==='z'?span+.4:.8,.42,axis==='z'?.8:span+.4);
  B(id,'metal',...v(mid,high-.24,at),axis==='z'?span+.08:.64,.083,axis==='z'?.64:span+.08);
  if(axis==='z')for(let i=0;i<14;i++)B(id,i%2?'cut':'metal',lo+(i+.5)*span/14,.023,at+.52,span/14,.027,.24);
 }
 for(const t of D.terraces){
  const id='bridge',x=(t.x0+t.x1)/2,top=t.height,l=t.topNear-t.topFar,w=t.x1-t.x0,z=(t.topFar+t.topNear)/2;
  const toward=x<0?t.x1:t.x0;
  B(id,'shell',x,top*.48,z,w,top*.96,l);B(id,'step',x,top-.041,z,w,.112,l);
  for(let j=0;j<Math.ceil(l/.43);j++)B(id,'graphite',x,top+.018,t.topNear-(j+.5)*.43,w*.939,.016,.034);
  for(const [near,far] of [[t.zNear,t.topNear],[t.topFar,t.zFar]]){
   const st=15,d=(near-far)/st;
   for(let i=0;i<st;i++){
    const Z=near-(i+.5)*d,y=D.terrain(x,Z);
    B(id,'shell',x,y*.5,Z,w,y+.027,d+.013);B(id,'step',x,y+.018,Z,w,.039,d*.91);
    B(id,'strip',x,y+.044,Z-d*.34,w*.90,.014,.028);
   }
  }
  for(let zz=t.topFar+.12;zz<t.topNear;zz+=1.27){
   B(id,'metal',toward,top+.51,zz,.049,1.03,.071);
   B(id,'shell',toward,.71,zz,.22,1.38,.14);
  }
  for(const h of [.33,.735,.963])B(id,h>.9?'blue':'metal',toward,top+h,z,.069,.046,l);
 }
 sign('dock','ЦЕНТР УПРАВЛЕНИЯ','ЭДЕМ / КОНТУР СОЕДИНЕНИЯ',0,2.99,-3.72);
 sign('transit','ГЛАВНЫЙ МОСТИК','ПИТАНИЕ / КОДИРОВАНИЕ / АНТЕННА',0,2.97,-15.71,3.06);
 sign('bridge','ОБЗОРНАЯ ГАЛЕРЕЯ','ОРБИТАЛЬНЫЙ КАНАЛ / ЗЕМЛЯ',0,5.18,-50.68,4.06);
 sign('viewport','ТРАНСПОРТНЫЙ ШЛЮЗ','ДОПУСК ПОСЛЕ ПРИЁМА СИГНАЛА',0,2.96,-59.69,3.23);
 for(const a of D.fixtures){
  const {id,x,z,w,d,h}=a,p=roomAt(x,z),y=D.terrain(x,z);
  const C=(m,dx,Y,dz,W,H,L,rx=0,ry=0,rz=0)=>B(p,m,x+dx,y+Y,z+dz,W,H,L,rx,ry,rz);
  drop(p,x,y,z,w*1.16,d*1.16);
  if(id.startsWith('t')){
   C('cut',0,.095,0,w,.19,d);C('shell',0,.54,0,w*.85,.91,d*.79);C('paint',0,h-.107,0,w,.203,d);
   C('metal',0,h-.262,d*.38,w*.91,.085,.25);
   for(let j=0;j<8;j++)C('step',((j-3.5)/9)*w,h-.10,d*.496,w*.063,.078,.045);
   C('strip',0,.828,d*.432,w*.72,.087,.033);
   const idBy={tWest:'west',tEast:'east',tLower:'lower',tContact:'contact'};
   const name={tWest:'ЗАПАД / АНТЕННА',tEast:'ВОСТОК / ПИТАНИЕ',tLower:'НИЖНИЙ ДЕКОДЕР',tContact:'КОММУНИКАЦИИ / ПРИЁМ'}[id];
   const tx=makeDisplay(name),W=Math.min(1.96,w*.83);
   C('cut',0,h+.281,-d*.162,W+.133,.57,.099);
   const plane=graphic(p,tx?.tex,x,y+h+.285,z-d*.162+.056,W,.489);
   if(tx&&plane)screens.push({display:tx,key:idBy[id]});
  }else if(id==='holo'){
   tube(p,'cut',x,.201,z,w,.4,d);
   tube(p,'shell',x,.493,z,w*.88,.45,d*.9);
   batch(p,'r','blue',x,.719,z,w*.96,w*.96,.61,-Math.PI/2);
  }else{
   C('shell',0,h*.50,0,w*.96,h,d*.98);C('metal',0,h*.94,0,w,.14,d);
   C('paint',0,h*.75,d*.478,w*.80,.39,.042);
   C('cut',0,h*.42,d*.50,w*.79,.39,.077);
   for(let j=0;j<5;j++)C('step',0,h*.29+j*.076,d*.553,w*.72,.017,.023);
  }
 }
 for(const g of D.gates){
  if(g.id==='contactGate'){
   const pane=new T.Mesh(new T.PlaneGeometry(17.2,3.72),new T.MeshBasicMaterial({color:0x45afd6,transparent:true,opacity:.08,side:T.DoubleSide,depthWrite:false}));
   pane.position.set(0,1.89,-51.03);scene.add(pane);pane.renderOrder=10;gateParts.push({phase:'signal',pane});
   for(const s of [-1,1])B('bridge','strip',s*8.46,1.93,-50.90,.075,3.83,.078);
  }else{
   for(const s of [-1,1]){
    B('viewport','metal',s*1.10,1.56,g.z+.09,2.16,3.11,.29);
    B('viewport','shell',s*1.1,1.55,g.z+.254,1.85,2.76,.062);
    for(let j=0;j<5;j++)B('viewport','graphite',s*1.10,.61+j*.47,g.z+.30,1.47,.226,.078,0,0,-s*.13);
    B('viewport','warn',s*.088,1.78,g.z+.354,.046,1.33,.047);
   }
   B('viewport','glass',0,5.00,-60,4.42,2.29,.061);
  }
 }
 function makeDisplay(title){
  let context;const tex=canvas(600,150,c=>{context=c;});if(!tex)return null;
  function paint(status,beat){
   const c=context;c.fillStyle='#102330';c.fillRect(0,0,600,150);
   c.strokeStyle='#4e8298';c.strokeRect(9,9,582,132);c.fillStyle='#a1ccde';c.font='bold 28px monospace';c.fillText(title,26,47,554);
   c.fillStyle=status==='ЗАХВАТ СИГНАЛА'||status==='ОНЛАЙН'?'#9ae7ce':'#eec393';c.font='21px monospace';c.fillText(status,29,79);
   c.strokeStyle='#71aab8';c.beginPath();
   for(let i=0;i<39;i++){const y=108+Math.sin(i*.68+beat*.88)*(4+Math.sin(i*.24+beat*.6)*4);i?c.lineTo(31+i*14.14,y):c.moveTo(31,y);}
   c.stroke();tex.needsUpdate=true;
  }
  paint('ОЖИДАНИЕ',0);return {tex,paint};
 }
 const or=Orbit.make(T,scene,{texture,loader:doc?new T.TextureLoader():null,low,reduced});
 const projector=new T.Group();projector.position.set(0,1.35,-45.95);scene.add(projector);
 const pMat=new T.MeshBasicMaterial({color:0x53cafa,transparent:true,opacity:.36,blending:T.AdditiveBlending,depthWrite:false});
 const latent=new T.Mesh(new T.SphereGeometry(.73,24,16),new T.MeshBasicMaterial({color:0x6fdaff,wireframe:true,transparent:true,opacity:.27,blending:T.AdditiveBlending,depthWrite:false}));
 projector.add(latent);
 for(const s of [-1,0,1]){
  const r=new T.Mesh(geo.r,pMat);r.rotation.set(Math.PI/2-.317*s,.24*s,0);r.scale.setScalar(2.34+(.52*Math.abs(s)));projector.add(r);
 }
 const small=new T.Mesh(new T.IcosahedronGeometry(.073,0),new T.MeshBasicMaterial({color:0xffd88f,toneMapped:false}));small.position.set(.563,.357,.283);projector.add(small);small.visible=false;
 for(const [k,part] of packs){
  const [id,shape,mat]=k.split(':'),a=new T.InstancedMesh(geo[shape],M[mat],part.length);
  for(let i=0;i<part.length;i++){
   const [x,y,z,w,h,d,rx,ry,rz]=part[i];temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(w,h,d);temp.updateMatrix();a.setMatrixAt(i,temp.matrix);
  }
  a.instanceMatrix.needsUpdate=true;a.frustumCulled=false;scene.add(a);placed.push([id,a]);
 }
 const pool=Array.from({length:low?3:6},()=>{const l=new T.PointLight(0xffffff,0,11.8,1.60);scene.add(l);return l});
 let stamp='',lastPaint=0;
 function tick(state,dt,player,time=0){
  const {x,z}=player,sector=[Math.floor(x/3),Math.floor(z/3)].join(':');
  if(stamp!==sector){
   stamp=sector;
   const near=new Set(sections.filter(([,p])=>Math.hypot(x-Math.min(p.x1,Math.max(p.x0,x)),z-Math.min(p.z1,Math.max(p.z0,z)))<(low?30:43)).map(([id])=>id));
   for(const [id,m] of placed)m.visible=near.has(id);
   const nearest=light.slice().sort((a,b)=>(a.x-x)**2+(a.z-z)**2-(b.x-x)**2-(b.z-z)**2);
   for(let i=0;i<pool.length;i++){const l=pool[i],a=nearest[i];l.visible=!!a;if(a){l.position.set(a.x,a.y,a.z);l.color.setHex(a.c);l.intensity=a.p;}}
  }
  projector.visible=z< -24;small.visible=state.signal===true;
  if(projector.visible&&!reduced){latent.rotation.y+=dt*.32;projector.rotation.y+=dt*.095;}
  for(const g of gateParts)g.pane.visible=state.phase!=='signal'&&state.phase!=='received';
  or.tick(dt,z< -7);
  if(time>=lastPaint){
   lastPaint=time+(low?.39:.18);
   for(const s of screens)s.display.paint(s.key==='contact'?(state.signal?'ЗАХВАТ СИГНАЛА':state.phase==='signal'?'СИГНАЛ ПРИНЯТ':'ОЖИДАНИЕ'):(state.terminals?.includes(s.key)?'ОНЛАЙН':'ОЖИДАНИЕ'),time);
  }
 }
 return {scene,tick,orbit:or,projector,counts:{packs:packs.size,lamps:pool.length},dispose(){
  or.dispose();Object.values(geo).forEach(g=>g.dispose());Object.values(M).forEach(m=>m.dispose());assets.forEach(x=>x.dispose());
 }};
}
const api={build};
host.EdenCommandArt=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
