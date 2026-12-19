/* Three separate labs with physically placed stand instruments and a visible central clearance terminal. */
(function(host){
'use strict';

function mount({T,R,scene,box,mesh,sign,mat,resources,shapes,low,reduced}){
 const {geo,cy,faceted,sphere}=shapes;
 const gem=new T.IcosahedronGeometry(.29,1),tools=[];
 const violet=new T.MeshStandardMaterial({color:0xb98acf,roughness:.36,metalness:.18,emissive:0x643d74,emissiveIntensity:.35}),
  blue=new T.MeshStandardMaterial({color:0x77bae8,roughness:.32,metalness:.28,emissive:0x496b97,emissiveIntensity:.29}),
  green=new T.MeshStandardMaterial({color:0x718f82,roughness:.37,metalness:.17,emissive:0x38584d,emissiveIntensity:.27});
 resources.push(gem,violet,blue,green);
 function shape(m,g,x,y,z,w=1,h=1,d=1){
  const n=new T.Mesh(g,m);n.position.set(x,y,z);n.scale.set(w,h,d);scene.add(n);return n;
 }
 function signalHub(x,y,z){
  const dots=[];
  for(let i=0;i<5;i++){
   const k=i*Math.PI*2/5,u=x+.43*Math.cos(k),v=z+.36*Math.sin(k);
   dots.push(shape(i%2?violet:green,gem,u,y+.13,v,.42,.49,.42));
   const a=new T.Vector3(x,y+.13,z),b=new T.Vector3(u,y+.13,v),m=b.clone().sub(a);
   const p=shape(violet,cy,(a.x+b.x)*.5,a.y,(a.z+b.z)*.5,.09,m.length(),.09);p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),m.normalize());
  }
  dots.push(shape(violet,gem,x,y+.31,z,1.3,1.21,1.10));
  return dots;
 }
 for(const a of R.researchFixtures){
  const {x,z,w,d,h,kind}=a;
  box('dark',x,.13,z,w*.94,.25,d*.89);box('wall',x,h*.49,z,w*.95,h*.81,d*.90);box('ice',x,h-.074,z,w,.149,d);
  for(const s of [-1,1]){
   box('steel',x+s*w*.452,h*.51,z,.111,h*.88,d*.98);
   box(kind.startsWith('bio')?'violet':kind.startsWith('crystal')?'cyan':'amber',x+s*w*.374,h*.65,z+d*.478,.243,.039,.037);
  }
  for(let i=0;i<7;i++)box('dark',x+(i-3)*w*.116,h*.57,z+d*.485,w*.075,.069,.075);
  if(kind.endsWith('Console')){
   const id=kind.replace('Console',''),title={bio:'НЕРВНЫЙ УЗЕЛ',crystal:'КРИСТАЛЛОГРАФИЯ',membrane:'МЕМБРАННАЯ КАМЕРА'}[id],desc={bio:'Б-07 / ИМИТАЦИЯ СИГНАЛОВ',crystal:'С-11 / СРАВНЕНИЕ СТРУКТУР',membrane:'Б-03 / ПРОНИЦАЕМОСТЬ'}[id];
   sign(x,h+1.01,z+.16,w*.85,.91,0,title,desc,'#a9d8ee',true);
   for(const s of [-1,1]){
    box('dark',x+s*w*.376,h+.18,z+.20,.66,.29,.46,.23);
    box('cyan',x+s*w*.374,h+.28,z+.46,.515,.047,.03);
   }
   if(id==='bio'){
    mesh('glass',cy,x,h+.47,z,.95,.93,.91);mesh('steel',cy,x,h+.988,z,1.01,.12,.98);
    tools.push(...signalHub(x,h+.18,z).map((mesh,i)=>({mesh,kind:'node',seq:i})));
   }else if(id==='crystal'){
    mesh('dark',cy,x,h+.085,z,1.17,.18,1.15);
    tools.push({mesh:shape(blue,gem,x,h+.53,z,1.08,1.39,1.07),kind:'crystal'});
    for(let i=0;i<9;i++){
     const v=x-1.42+i*.153;shape(i%2?blue:violet,sphere,v,h+.17,z+.52,.066,.071,.074);
    }
   }else{
    for(const s of [-1,1]){
     const v=x+s*.41;
     box('glass',v,h+.38,z,.74,.72,.68);
     const fluid=shape(s<0?violet:blue,geo,v,h+.166,z,.67,.29,.602);tools.push({mesh:fluid,kind:'fluid',s});
     box('steel',v,h+.758,z,.81,.083,.75);
    }
    box('cyan',x,h+.39,z,.048,.74,.669);
   }
  }else if(kind==='specimen'){
   box('glass',x,1.34,z,w*.82,h*.65,d*.85);box('steel',x,h-.10,z,w*.96,.17,d*.95);
   const o=shape(a.id==='crystalChamber'?blue:a.id==='membraneChamber'?green:violet,gem,x,h*.62,z,w*.32,h*.41,d*.39);
   tools.push({mesh:o,kind:'crystal'});
  }else{
   box('glass',x,h*.55,z+d*.48,w*.91,h*.62,.082);
   for(let j=0;j<4;j++){
    box('steel',x,h*(.42+.135*j),z+d*.30,w*.86,.062,d*.403);
    for(let i=0;i<3;i++)mesh('glass',cy,x+(i-1)*w*.20,h*(.49+.135*j),z+d*.33,.131,.208,.131);
   }
  }
 }
 sign(-3.62,1.95,-49.27,2.1,.71,0,'ЦЕНТРАЛЬНЫЙ ДОСТУП','ВСТАВЬ ЗАПИСИ ЭКСПЕРИМЕНТОВ','#9cdfea',true);
 const markerRings=new T.TorusGeometry(.23,.021,7,30);resources.push(markerRings);
 const sample=new T.Group();sample.position.set(1.22,.075,-47.53);scene.add(sample);
 const a=new T.Mesh(gem,violet);a.scale.set(.63,.53,.74);a.position.y=.12;sample.add(a);
 const b=new T.Mesh(markerRings,mat.violet);b.rotation.x=-Math.PI*.5;sample.add(b);
 function tick(time,{finalDown=false,sampleTaken=false,works={}}={}){
  sample.visible=finalDown&&!sampleTaken;
  if(!reduced){a.rotation.y=time*.43;a.position.y=.13+Math.sin(time*1.63)*.024;}
  for(const p of tools){
   if(p.kind==='node'&&!reduced){p.mesh.scale.setScalar((p.seq===5?1.1:.46)*(1+Math.sin(time*2.9-p.seq*.77)*.035));}
   if(p.kind==='crystal'&&!reduced)p.mesh.rotation.y=time*.24;
   if(p.kind==='fluid')p.mesh.position.y=1.396+(!reduced?p.s*Math.sin(time*.66)*.032:0);
  }
 }
 return {tick};
}
const api={mount};
host.EdenGenesisResearchArt=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
