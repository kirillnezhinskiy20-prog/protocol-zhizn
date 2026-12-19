/* Original technical deck art. Structure and prop bounds share engineering-deck.js. */
(function(host){
'use strict';
function build(T,D,document){
 const scene=new T.Scene();scene.background=new T.Color(0x0b141a);scene.fog=new T.FogExp2(0x12202a,.043);
 scene.add(new T.HemisphereLight(0xb7d7e5,0x322c25,.54));
 const fill=new T.DirectionalLight(0x8eacc3,.28);fill.position.set(-5,9,3);scene.add(fill);
 const ms={};
 const material=(id,color,roughness,metalness=0,glow=0)=>ms[id]=new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:glow});
 material('graphite',0x1d282e,.85,.18);material('hull',0x354854,.63,.36);
 material('paint',0x506875,.75,.30);material('structural',0x273b45,.62,.48);
 material('trim',0x758993,.44,.7);material('seal',0x141d20,.94);
 material('warm',0x8e613b,.7,.54);material('ochre',0xb49140,.77,.21);
 material('metal',0x94a9ae,.39,.66);material('ice',0x92e4ff,.38,.1,1.7);
 material('gold',0xffbe6e,.43,.12,1.23);material('monitor',0x18546a,.43,.28,.59);
 if(document?.createElement){
  let seed=1234567;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
  function brushed(floor=false){
   const b=document.createElement('canvas');b.width=b.height=256;const c=b.getContext('2d');if(!c)return null;
   c.fillStyle=floor?'#b6b9b8':'#d7dcde';c.fillRect(0,0,256,256);
   for(let i=0;i<3200;i++){const x=rnd()*256,y=rnd()*256;c.fillStyle=i%3?'#131a1c17':'#fdffff32';c.fillRect(x,y,floor?1+rnd()*14:2+rnd()*24,1);}
   for(let i=0;i<64;i++){const x=rnd()*256,y=rnd()*256;c.fillStyle=i%3?'#141c232e':'#f0fcff45';c.fillRect(x,y,1+rnd()*8,.6+rnd()*2);}
   for(let i=0;i<(floor?13:7);i++){c.strokeStyle='#20262b25';c.beginPath();c.moveTo(rnd()*256,rnd()*256);c.lineTo(rnd()*256,rnd()*256);c.stroke();}
   const tex=new T.CanvasTexture(b);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;return tex;
  }
  const floor=brushed(true),paint=brushed();
  if(floor)for(const k of ['graphite','seal','structural'])ms[k].map=floor;
  if(paint)for(const k of ['hull','paint','metal','warm','trim'])ms[k].map=paint;
 }
 const geo={b:new T.BoxGeometry(1,1,1),c:new T.CylinderGeometry(.5,.5,1,16),s:new T.SphereGeometry(.5,12,8),cap:new T.TorusGeometry(.35,.071,7,18)};
 const groups={},near=[],spinning=[],doors=[],labels=[],textures=[...new Set(Object.values(ms).map(m=>m.map).filter(Boolean))],lights=[];
 const vec=new T.Vector3(),temp=new T.Object3D();
 const batch=(zone,shape,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
  const k=[zone,shape,m].join('/');(groups[k]??=[]).push([x,y,z,w,h,d,rx,ry,rz]);
 };
 const box=(zone,m,...p)=>batch(zone,'b',m,...p);
 const tube=(zone,m,a,b,d)=>{
  vec.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const length=vec.length();
  temp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vec.normalize());
  batch(zone,'c',m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,d,length,d,temp.rotation.x,temp.rotation.y,temp.rotation.z);
 };
 function local(parent,shape,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const o=new T.Mesh(geo[shape],ms[m]);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);parent.add(o);return o;
 }
 function sign(title,detail,x,y,z,ry=0,w=2.2){
  if(!document?.createElement)return;
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=192;
  const c=canvas.getContext('2d');if(!c)return;
  c.fillStyle='#13262f';c.fillRect(0,0,640,192);c.fillStyle='#5e8393';c.fillRect(0,0,640,7);
  c.fillStyle='#8deaee';c.fillRect(18,31,9,112);c.fillStyle='#d5eff6';c.font='700 36px sans-serif';c.fillText(title,46,74,567);
  c.fillStyle='#92afba';c.font='24px monospace';c.fillText(detail,47,131,565);
  for(let i=0;i<6;i++){c.fillStyle=i<2?'#dea56c':'#3e5a67';c.fillRect(490+i*17,153,9,8);}
  const tx=new T.CanvasTexture(canvas);tx.anisotropy=4;tx.encoding=T.sRGBEncoding;textures.push(tx);
  const a=new T.Mesh(new T.PlaneGeometry(w,w*.3),new T.MeshBasicMaterial({map:tx}));a.position.set(x,y,z);a.rotation.y=ry;scene.add(a);labels.push(a);
 }
 const bounds=Object.entries(D.zones);
 const zoneAt=(x,z)=>bounds.find(([,q])=>x>=q.x0-.01&&x<=q.x1+.01&&z>=q.z0-.01&&z<=q.z1+.01)?.[0]||'engine';
 for(const [id,q] of bounds){
  const w=q.x1-q.x0,d=q.z1-q.z0,x=(q.x0+q.x1)/2,z=(q.z0+q.z1)/2;
  box(id,'seal',x,-.21,z,w,.36,d);
  for(let a=q.x0+.05;a<q.x1-.12;a+=2.05)for(let b=q.z0+.055;b<q.z1-.11;b+=2.48){
   const sw=Math.min(1.995,q.x1-a-.045),sd=Math.min(2.42,q.z1-b-.045);
   box(id,(Math.round((a+b)*3)%7===0?'hull':'graphite'),a+sw/2,-.028,b+sd/2,sw,.06,sd);
   if(sw>.45&&sd>.5){box(id,'structural',a+sw*.5,.006,b+.16,sw*.84,.016,.027);box(id,'structural',a+sw*.5,.006,b+sd-.155,sw*.84,.018,.032);}
   for(const at of [.16,sw-.16])if(sw>.6&&sd>.72)box(id,'trim',a+at,.01,b+sd-.21,.048,.023,.048);
  }
  const ceiling=id==='engine'?5.04:3.8;const uplift=ceiling-3.8;
  box(id,'graphite',x,ceiling,z,w,.2,d);
  for(let b=q.z0+1.4;b<q.z1-.72;b+=3.8){
   box(id,'structural',x,3.56+uplift,b,w,.30,.335);box(id,'trim',x,3.428+uplift,b,w*.965,.064,.125);
   box(id,'hull',x,3.41+uplift,b+.36,Math.min(w*.61,6.2),.2,.51);
   for(let j=0;j<3;j++)box(id,j===1?'ice':'monitor',x+(j-1)*Math.min(w*.155,1.32),3.29+uplift,b+.36,Math.min(w*.13,1.12),.048,.252);
   lights.push({x,y:2.83+uplift*.37,z:b+.38,c:id==='engine'?0xffdfb8:0xa5d6ef,p:id==='engine'?1.18:.82});
   if(id==='engine')for(const s of [-1,1]){
    box(id,'seal',x+s*w*.31,4.55,b+.37,.25,.71,.22);
    box(id,'structural',x+s*w*.31,4.20,b+.37,.42,.18,1.05);
    box(id,'gold',x+s*w*.31,4.09,b+.37,.24,.046,.64);
   }
  }
  for(const s of [-1,1]){
   const side=s<0?q.x0:q.x1;
   for(let k=0;k<3;k++){
    const xx=side-s*(.58+k*.27),yy=3.08-k*.165;
    tube(id,k===2?'warm':'trim',[xx,yy,q.z0+.32],[xx,yy,q.z1-.32],.15+k*.06);
    for(let b=q.z0+1;b<q.z1-.52;b+=3.8)tube(id,'structural',[xx,yy,b-.088],[xx,yy,b+.088],.24+k*.06);
   }
  }
 }
 for(const v of D.walls){
  const alongZ=v.d>v.w, span=alongZ?v.d:v.w;
  const id=zoneAt(v.x,v.z), mk=(m,t,y,depth,h,length,offset=0)=>{
   if(alongZ)box(id,m,v.x+offset,y,v.z+t,depth,h,length);
   else box(id,m,v.x+t,y,v.z+offset,length,h,depth);
  };
  const tall=v.z< -44&&v.z>-65;
  mk('structural',0,tall?2.45:1.88,.30,tall?5.07:3.78,span);
  if(tall){mk('paint',0,4.21,.087,.60,span,.17);mk('paint',0,4.21,.087,.60,span,-.17);}
  for(const s of [-1,1]){
   mk('seal',0,.21,.08,.42,span,s*.164);mk('trim',0,2.77,.066,.075,span,s*.158);
   for(let a=-span/2+.065;a<span/2-.11;a+=1.54){
    const len=Math.min(1.471,span/2-a-.028);if(len<.2)break;
    mk('hull',a+len/2,1.55,.069,2.39,len,s*.172);
    mk('paint',a+len/2,1.83,.04,.65,len-.08,s*.216);
    mk('graphite',a+len/2,.67,.048,.34,len-.087,s*.216);
    if(len>.59){
     for(let j=0;j<4;j++)mk('trim',a+len*.5,.59+j*.05,.03,.015,len*.58,s*.247);
     mk('metal',a+.19,2.605,.06,.085,.081,s*.22);
    }
   }
  }
 }
 for(const [a,b,axis,at,lo,hi] of D.edges){
  const id=a,m=(lo+hi)/2,span=hi-lo;
  const pos=(u,y,v)=>axis==='z'?[u,y,v]:[v,y,u];
  for(const s of [-1,1]){
   const p=m+s*(span*.5+.075);
   box(id,'structural',...pos(p,1.76,at),axis==='z'?.23:.53,3.55,axis==='z'?.53:.23);
   box(id,'gold',...pos(p,2.77,at-.28),.162,.29,.12);
  }
  box(id,'structural',...pos(m,3.49,at),axis==='z'?span+.4:.6,.35,axis==='z'?.6:span+.4);
  box(id,'ice',...pos(m,3.256,at),axis==='z'?span*.74:.28,.046,axis==='z'?.28:span*.74);
  if(axis==='z')for(let j=0;j<12;j++)box(id,j%2?'seal':'ochre',lo+(j+.5)*span/12,.01,at+.24,span/12,.013,.26);
 }
 for(const v of D.equipment){
  const {x,z,w,d,h,id}=v,zn=zoneAt(x,z);
  const B=(m,dx,y,dz,L,H,W)=>box(zn,m,x+dx,y,z+dz,L,H,W);
  if(id.startsWith('motor')||id.startsWith('tank')||id==='splitter'){
   const mid=id==='splitter'?1.43:h*.48;
   for(const s of [-1,1]){B('structural',s*w*.29,.17,0,w*.25,.34,d*.98);B('trim',s*w*.29,.38,0,w*.18,.12,d*.94);}
   tube(zn,'hull',[x,mid,z-d*.44],[x,mid,z+d*.44],Math.min(w*.79,h*.76));
   for(const k of [-.395,-.29,0,.29,.395])tube(zn,'trim',[x,mid,z+d*k-.065],[x,mid,z+d*k+.065],Math.min(w*.92,h*.87));
   for(let l=0;l<10;l++)B(l===5?'warm':'graphite',0,mid+.32,(l-4.5)*d*.068,w*.86,.115,d*.037);
   for(const s of [-1,1]){
    B('paint',s*w*.43,h*.79,0,w*.11,.58,d*.92);B('seal',s*w*.44,h*.84,0,w*.125,.17,d*.84);
    B('gold',s*w*.49,h*.86,d*.24,.042,.065,d*.31);
   }
   if(id.startsWith('motor')){
    const root=new T.Group();root.position.set(x,mid,z+d*.461);scene.add(root);
    local(root,'c','graphite',0,0,-.027,h*.59,.14,h*.59,Math.PI/2);
    const rotor=new T.Group();root.add(rotor);
    for(let k=0;k<7;k++){const a=k*2*Math.PI/7;local(rotor,'b','metal',Math.sin(a)*h*.128,Math.cos(a)*h*.128,.07,.095,h*.23,.076,0,0,-a+.27);}
    local(root,'c','warm',0,0,.128,.39,.15,.39,Math.PI/2);
    local(root,'cap','trim',0,0,.106,h*.83,h*.83,1);
    // Outer guard ribs leave the moving turbine visible.
    for(let q=-4;q<=4;q++)local(root,'b','structural',q*h*.063,0,.185,.031,h*.45*Math.sqrt(1-q*q/22),.042);
    spinning.push({rotor,root});
   }
  }else{
   B('seal',0,.115,0,w*.96,.23,d*.96);B('structural',0,h*.47,0,w*.9,h*.82,d*.94);B('paint',0,h*.91,0,w,h*.16,d);
   B('monitor',0,h*.69,d*.475,w*.47,h*.20,.042);B('metal',0,h*.81,d*.485,w*.56,.037,.036);
   for(let i=0;i<7;i++)B('trim',0,h*.23+i*.067,d*.483,w*.65,.015,.049);
   for(const s of [-1,1])B('gold',s*w*.325,h*.64,d*.484,.045,.112,.045);
  }
 }
 const c=D.catwalk,length=c.topSouth-c.topNorth,cx=(c.x0+c.x1)*.5,cz=(c.topSouth+c.topNorth)*.5;
 const CW=(m,a,y,z,w,h,d)=>box('engine',m,a,y,z,w,h,d);
 CW('structural',cx,c.top-.11,cz,c.x1-c.x0,.21,length);
 CW('trim',cx,c.top-.014,cz,c.x1-c.x0,.05,length);
 for(let i=0;i<Math.floor(length/.22);i++)CW('seal',cx,c.top+.015,c.topSouth-(i+.5)*.22,(c.x1-c.x0)*.91,.013,.055);
 for(const [a,b] of [[c.south,c.topSouth],[c.topNorth,c.north]]){
  const count=11,d=(a-b)/count;
  for(let i=0;i<count;i++){
   const z=a-(i+.5)*d,y=D.heightAt(cx,z);
   CW('structural',cx,y*.5-.007,z,c.x1-c.x0,y+.014,d+.013);
   CW('trim',cx,y,z,c.x1-c.x0,.029,d*.88);
   CW('ochre',cx,y+.017,z-d*.38,c.x1-c.x0,.008,.029);
  }
 }
 for(let z=c.topNorth+.20;z<c.topSouth;z+=1.36){
  CW('structural',c.x0+.18,.47,z,.11,.93,.14);CW('trim',c.x1-.050,c.top+.36,z,.052,.74,.064);
 }
 for(const level of [.19,.61,.77])CW(level===.77?'ochre':'structural',c.x1-.059,c.top+level,cz,.067,.053,length);
 for(const g of D.gates){
  const group=new T.Group();group.position.set(g.box.x,0,g.box.z);scene.add(group);
  const halves=[];
  for(const s of [-1,1]){
   const half=new T.Group();half.position.x=s;group.add(half);halves.push([s,half]);
   local(half,'b','paint',0,1.72,0,1.97,3.4,.28);
   local(half,'b','trim',s*.865,1.7,.164,.125,3.03,.08);
   local(half,'b','structural',0,1.67,.164,1.37,2.81,.1);
   for(let i=0;i<6;i++)local(half,'b','graphite',0,.56+i*.428,.226,1.18,.208,.052,0,0,s*.14);
   local(half,'b','gold',-s*.83,1.86,.239,.062,.47,.043);
  }
  doors.push({group,halves,phase:g.phase,open:0});
 }
 sign('ИНЖЕНЕРНАЯ ПАЛУБА','ЭДЕМ / ДОСТУП ТЕХПЕРСОНАЛА',0,2.99,-3.69);
 sign('СИЛОВОЙ КОЛЛЕКТОР','ОБХОД / ЛЕВАЯ И ПРАВАЯ ГАЛЕРЕИ',0,2.99,-16.68,0,2.7);
 sign('РЕМОНТНАЯ НИША','ПЕРЕНОСНОЙ БЛОК ПИТАНИЯ',-8.72,2.98,-25.5,Math.PI/2,2);
 sign('МАШИННЫЙ ЗАЛ','ПРИВОДЫ И СЛУЖЕБНЫЕ АВТОМАТЫ',0,2.98,-43.69,0,2.7);
 sign('ЖИЛОЙ СЕКТОР','АВАРИЙНЫЙ ПЕРЕХОД',0,2.98,-64.7);
 for(const [key,items] of Object.entries(groups)){
  const [zone,shape,m]=key.split('/');const inst=new T.InstancedMesh(geo[shape],ms[m],items.length);
  for(let j=0;j<items.length;j++){
   const [x,y,z,w,h,d,rx,ry,rz]=items[j];temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix();inst.setMatrixAt(j,temp.matrix);
  }
  inst.instanceMatrix.needsUpdate=true;
  // Three builds predating instanced bounds incorrectly cull off-origin batches.
  inst.frustumCulled=false;scene.add(inst);near.push([zone,inst]);
 }
 const pool=Array.from({length:5},()=>{const l=new T.PointLight(0xffffff,0,9.3,1.55);scene.add(l);return l});
 let lastCell='',nearest=[],phaseLights=new Map();
 function sync(state,delta,{x=0,z=0,reduced=false,low=false,instant=false}={}){
  const cell=Math.floor(x/3)+':'+Math.floor(z/3);
  if(cell!==lastCell||!phaseLights.size){
   lastCell=cell;nearest=lights.slice().sort((a,b)=>(a.x-x)**2+(a.z-z)**2-(b.x-x)**2-(b.z-z)**2).slice(0,5);
   phaseLights.clear();
   for(const [id,r] of bounds)phaseLights.set(id,Math.hypot(x-Math.min(r.x1,Math.max(r.x0,x)),z-Math.min(r.z1,Math.max(r.z0,z))));
  }
  near.forEach(([zone,obj])=>{obj.visible=phaseLights.get(zone)<(low?24:38)});
  for(const [i,l] of pool.entries()){
   const p=nearest[i];l.visible=!!p&&i<(low?2:5);
   if(l.visible){l.position.set(p.x,p.y,p.z);l.color.setHex(p.c);l.intensity=p.p;l.distance=low?8.3:10.1;}
  }
  for(const spin of spinning){spin.root.visible=Math.abs(spin.root.position.z-z)<35;if(!reduced&&spin.root.visible)spin.rotor.rotation.z+=delta*(D.steps.indexOf(state.phase)>0?2.45:.61);}
  for(const d of doors){
   const to=D.steps.indexOf(state.phase)>=D.steps.indexOf(d.phase)?1:0;
   d.open=instant?to:d.open+(to-d.open)*Math.min(delta*5,1);
   for(const [s,h] of d.halves){h.position.x=s*(1+d.open*1.89);h.visible=d.open<.97;}
  }
 }
 function dispose(){
  for(const a of labels){a.material.dispose();a.geometry.dispose();}
  for(const t of textures)t.dispose();
  for(const g of Object.values(geo))g.dispose();
  for(const m of Object.values(ms))m.dispose();
 }
 return {scene,doors,sync,dispose,counts:{batches:near.length,lights:pool.length,rotors:spinning.length}};
}
const api={build};
host.EdenEngineeringArt=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
