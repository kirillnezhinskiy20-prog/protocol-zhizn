/* EDEN recovery scene and modular EVA gear. All timings in seconds. */
(function(host){
'use strict';
const colors=Object.freeze({
 pearl:['Белый',0xd9d8d1,0xff963e], graphite:['Чёрный',0x303743,0xff963e], red:['Красный',0xa12a37,0xffa260], amber:['Оранжевый',0xca6021,0xffcb71], yellow:['Жёлтый',0xdcaa2c,0xffdf83],
 olive:['Зелёный',0x3c794d,0xc0e886], cobalt:['Синий',0x295cab,0x9adde8], violet:['Фиолетовый',0x674691,0xd7b5fb], rose:['Розовый',0xc77d9e,0xffc7e4], camo:['Камуфляж',0x8c8868,0xffcc88],
 grey:['Серый',0x7b838c,0xaadbe5], teal:['Бирюзовый',0x29817f,0x85e8d0], ivory:['Песочный',0xc1aa87,0xffdaae], frost:['Ледяной',0x83aabd,0xd5fcff], ceramic:['Керамический',0xb7d9e8,0x80caf5]
});
const paletteKey='eden-suit-color-1';
const legacyTones=Object.freeze({black:'graphite',white:'pearl',blue:'cobalt',green:'olive',gray:'grey',pink:'rose',purple:'violet',orange:'amber',sand:'ivory'});
function suitColorId(raw,ceramic=true){
 const key=typeof raw==='string'?raw.trim().toLowerCase():'';
 const id=Object.hasOwn(colors,key)?key:Object.hasOwn(legacyTones,key)?legacyTones[key]:'graphite';
 return !ceramic&&id==='ceramic'?'graphite':id;
}
function readSuitColor(store,ceramic=true){
 try{return suitColorId(store?.getItem(paletteKey),ceramic);}catch{return 'graphite';}
}
function saveSuitColor(store,id){
 if(!Object.hasOwn(colors,id))return false;
 try{if(!store)return false;store.setItem(paletteKey,id);return true;}catch{return false;}
}
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t)};
const slow=n=>{const t=clamp(n);return t*t*t*(10+t*(-15+6*t));};
const mix=(from,to,t)=>from+(to-from)*t;
const durations=Object.freeze({waking:5.25,opening:3.00,jam:1.75,alarm:12,hit:2.08,unlatch:Infinity,exit:6.42});
const contacts=Object.freeze([
 {at:.55,opening:.68,x:.244,z:.348,rx:.116,rz:.152},
 {at:1.49,opening:1.63,x:-.204,z:.196,rx:.135,rz:.173}
]);
const dressingSeconds=10.10;
const helmetTransfer=.851;
const rackStatuses=Object.freeze({
 idle:Object.freeze({level:.13,color:0x83a9bf,signal:0}),
 locked:Object.freeze({level:.52,color:0xffae63,signal:1}),
 ready:Object.freeze({level:.83,color:0x9feafa,signal:2}),
 spent:Object.freeze({level:.10,color:0x98b5ad,signal:0}),
 off:Object.freeze({level:0,color:0x83a9bf,signal:0})
});
function rackStatus({near=false,available=true,medical=true,active=true}={}){
 return rackStatuses[!active?'off':!available?'spent':!near?'idle':medical?'ready':'locked'];
}
function rackFalloff(from,to,dt,instant=false){
 return instant?to:mix(from,to,1-Math.exp(-7*Math.min(.12,Math.max(0,Number(dt)||0))));
}

function helmetOptical(t){
 if(t<=.798)return 0;
 return slow((t-.798)/.033)*(1-slow((t-.882)/.106));
}
// Guarantee a rendered opaque frame before the shell is handed over,
 // even when a display frame spans most of the transition.
function nextDressingFrame(elapsed,delta){
 const seconds=Math.max(0,Number(elapsed)||0),next=Math.min(dressingSeconds,seconds+clamp(Number(delta)||0,0,.25));
 const opaque=dressingSeconds*.831;
 return seconds<opaque&&next>=opaque?opaque:next;
}
function curve(time,frames){
 const index=frames.findIndex(f=>f[0]>time);
 if(index<0)return frames.at(-1).slice(1);
 if(index===0)return frames[0].slice(1);
 const prev=frames[index-1],next=frames[index],v=slow((time-prev[0])/(next[0]-prev[0]));
 return prev.slice(1).map((a,i)=>mix(a,next[i+1],v));
}
// Monotonic Hermite segments pass through the pose marks with continuous
// velocity. Stop only at endpoints and genuine changes in direction.
function posePath(time,frames){
 const index=frames.findIndex(f=>f[0]>time);
 if(index<0)return frames.at(-1).slice(1);
 if(index===0)return frames[0].slice(1);
 const a=frames[index-1],b=frames[index],prev=frames[index-2],next=frames[index+1],step=b[0]-a[0],u=(time-a[0])/step,u2=u*u,u3=u*u*u;
 const tangent=(m,n)=>m*n<=0?0:2*m*n/(m+n);
 return a.slice(1).map((v,j)=>{
  const k=j+1,delta=(b[k]-v)/step;
  const before=prev?tangent((v-prev[k])/(a[0]-prev[0]),delta):0;
  const after=next?tangent(delta,(next[k]-b[k])/(next[0]-b[0])):0;
  return (2*u3-3*u2+1)*v+(u3-2*u2+u)*step*before+(-2*u3+3*u2)*b[k]+(u3-u2)*step*after;
 });
}
function wakeCamera(stage,t,from=null){
 const [x,y,z,p,yaw,roll]=stage==='waking'?posePath(t,[
  [0,0,1.19,35.49,.33,0,0],[.75,0,1.19,35.49,.35,0,0],
  [1.95,-.027,1.204,35.47,.19,.36,.037],[2.35,-.027,1.203,35.47,.18,.36,.037],
  [3.78,.029,1.205,35.45,.16,-.37,-.039],[4.12,.029,1.205,35.45,.17,-.37,-.038],
  [5.20,0,1.19,35.49,.33,0,0]
 ]):stage==='opening'?posePath(t,[
  [0,0,1.19,35.49,.33,0,0],[1.24,0,1.225,35.44,.43,0,0],[1.85,0,1.223,35.44,.42,0,0],[3,0,1.19,35.49,.33,0,0]
 ]):stage==='alarm'?posePath(t,[
  [0,0,1.19,35.49,.33,0,0],[.28,0,1.19,35.49,.34,0,0],
  [.88,.015,1.196,35.48,.46,-.105,-.023],
  [1.32,.014,1.196,35.48,.46,-.105,-.023],[2.12,0,1.19,35.49,.33,0,0]
 ]):stage==='hit'?curve(t,[
  [0,0,1.19,35.49,.33,0,0],[.44,-.012,1.186,35.512,.35,.017,.010],
  [.57,.008,1.203,35.460,.31,-.011,-.013],[.94,0,1.19,35.49,.33,0,0],
  [1.32,.014,1.180,35.526,.36,-.029,-.016],[1.51,-.008,1.213,35.447,.29,.023,.022],
  [2.08,0,1.19,35.49,.33,0,0]
 ]):stage==='exit'?posePath(t,[
  [0,0,1.19,35.49,.33,0,0],
  [.62,0,1.188,35.49,.372,0,0],[.82,0,1.187,35.49,.38,0,0],
  [1.52,0,1.236,35.38,.29,0,0],
  [1.95,-.018,1.306,35.27,-.11,0,.008],
  [2.43,-.038,1.44,35.22,-.44,-.052,.013],
  [2.86,-.042,1.555,35.19,-.588,-.11,.012],
  [3.38,-.019,1.606,35.153,-.62,-.35,-.021],
  [3.83,.012,1.598,35.10,-.61,-.47,-.026],
  [4.08,.007,1.609,35.032,-.51,-.34,-.014],
  [4.48,-.042,1.665,34.71,-.182,-.046,.009],
  [5.05,.10,1.69,33.60,-.075,.022,-.011],
  [5.89,.016,1.705,32.42,-.01,0,-.006],
  [6.42,0,1.7,32,0,0,0]
 ]):[0,1.19+(.0027*Math.sin(t*2.0)*slow(t/.42)),35.49,.33,0,0];
 const base={x,y,z,p,yaw,roll};
 // Small, damped eye recovery, with zero displacement at the handoff.
 if(stage==='waking'){
  const blink=Math.sin(Math.PI*slow(t/5.20));
  base.p+=.016*blink*Math.sin(t*5.25);base.roll+=.006*blink*Math.sin(t*4.22);
 }else if(stage==='hit'){
  for(const beat of contacts){const u=t-beat.at;if(u>=0&&u<.22)base.p+=.015*Math.sin(u*48)*(1-u/.22);}
 }
 if(stage==='hit'&&from&&t<.22){
  const q=slow(t/.22);
  for(const key of Object.keys(base))if(Number.isFinite(from[key]))base[key]=mix(from[key],base[key],q);
 }
 return base;
}
// Reduced-motion mode uses two stable positions with a slow black dissolve.
 // Releasing control starts at exactly the same standing position as normal.
function stillWakePose(stage,age){
 const settle=3.12;
 const strength=stage==='exit'?slow((age-2.70)/.38)*(1-slow((age-3.23)/.51)):0;
 return {
  view:stage==='exit'&&age>=settle?wakeCamera('exit',durations.exit):{x:0,y:1.19,z:35.49,p:.29,yaw:0,roll:0},
  shade:strength
 };
}
// Keep the eyes on the same path through the transition to player control.
function observationShot(stage,age,calm,motion=true){
 if(!calm||!motion)return null;
 if(stage==='waking'){
  const view=wakeCamera(stage,age);
  // A sharper inhale, the eyes find the right hand, then the release above it.
  const [dy,dz,p,yaw,roll]=posePath(age,[
   [0,0,0,0,0,0],[1.68,.005,-.004,.003,0,0],[3.3,-.001,0,-.003,0,0],
   [4.76,.006,-.006,.002,0,0],[5.41,.008,-.008,-.022,-.026,-.004],
   [6.14,.017,-.022,-.153,-.254,-.037],[6.68,.013,-.024,-.140,-.279,-.031],
   [7.03,.011,-.016,-.163,-.244,-.022],[7.81,.004,-.004,.033,-.027,.007],
   [8.70,0,0,0,0,0]
  ]);
  view.y+=dy;view.z+=dz;view.p+=p;view.yaw+=yaw;view.roll+=roll;
  return {view,shade:0};
 }
 if(stage!=='exit'||age<4.29||age>=6.35)return null;
 const view=wakeCamera('exit',age);
 const glance=slow((age-4.29)/.9)*(1-slow((age-5.23)/1.12));
 // Transfer the weight from the first foot to the second before giving control back.
 const step=posePath(age,[[4.29,0,0,0],[4.66,-.018,-.015,.009],[4.99,-.007,.010,.003],
  [5.26,.014,-.021,-.012],[5.58,.015,.006,-.009],[5.86,-.009,-.014,.005],[6.35,0,0,0]]);
 view.x+=step[0];view.y+=step[1];view.roll+=step[2];
 view.yaw+=glance*.42;view.p+=glance*.099;view.roll+=glance*.019;
 return {view,shade:0};
}
const position=Object.freeze([-2.47,34.80]);
const description=Object.freeze({
 waking:'ЭДЕМ / КАПСУЛА 01', opening:'Открываю крышку…', jam:'Крышка заклинила. Связь с ЭВА потеряна.', alarm:'ТРЕВОГА. Повторный сон через 12 секунд.',
 hit:'Аварийный выход', unlatch:'Подними крышку', exit:'Капсула вскрыта', fitting:'ЭКИПИРОВКА / ЭДЕМ'
});
const firstWakeSounds=Object.freeze([[.09,'heart'],[.46,'breathing'],[.81,'heart']].map(Object.freeze));
function wakeDarkness(age,calm=false){
 // Truly opaque rather than just vignetted; open only after audible onset.
 return clamp(1-slow((age-(calm?.40:.32))/(calm?1.06:.86)));
}
const eyeBeats=Object.freeze({
 calm:Object.freeze([[1.69,.105,.27,.54],[3.92,.099,.23,.69],[5.47,.085,.24,.46],[7.43,.088,.29,.88]]),
 archived:Object.freeze([[1.31,.102,.23,.61],[2.79,.084,.20,.75]])
});
function eyeProfile(stage,age,calm=false){
 if(stage!=='waking')return {top:0,bottom:0,defocus:0};
 let lid=(1-slow((age-(calm?.43:.34))/(calm?1.18:.91)))*.74;
 let focus=clamp(1.48*slow((age-.34)/.43)*(1-slow((age-1.11)/.66)),0,1.48);
 for(const [at,close,open,power] of eyeBeats[calm?'calm':'archived']){
  lid=Math.max(lid,power*slow((age-at)/close)*(1-slow((age-at-close)/open)));
  focus=Math.max(focus,.63*slow((age-at-close)/.075)*(1-slow((age-at-close-.075)/.25)));
 }
 if(calm)focus+=.69*slow((age-5.73)/.18)*(1-slow((age-5.92)/.41));
 return {top:lid*.64,bottom:lid*.48,defocus:focus};
}
function sequence(){
 let t=0,st='waking',spent=0,impactStart=null;const next=s=>{st=s;spent=0;if(s==='hit')impactStart=t;return s;};
 return {
   get stage(){return st;},get age(){return spent;},get elapsed(){return t;},
   get damageAge(){return impactStart===null?-1:t-impactStart;},
   act(){return st==='alarm'?next('hit'):st==='unlatch'?next('exit'):null;},
   tick(dt){
    dt=clamp(+dt||0,0,.38);t+=dt;spent+=dt;
    if(spent>=durations[st]){
     return next({waking:'opening',opening:'jam',jam:'alarm',alarm:'hit',hit:'unlatch',exit:'done'}[st]);
    }
    return null;
   },
   events(from){return firstWakeSounds.filter(([at])=>at>from&&at<=t).map(([at,id])=>({at,id,voice:false}));},
   blink(){if(st!=='waking')return 0;const lid=(start,shut,open)=>slow((spent-start)/shut)*(1-slow((spent-start-shut)/open));return Math.max(1-slow(spent/.53),lid(.82,.13,.27),lid(2.46,.096,.17));}
 };
}
function build(T,scene,camera,{still=false}={}){
 const resources=[],keep=r=>(resources.push(r),r), root=new T.Group();root.name='eden-recovery-active';scene.add(root);
 const cg=new T.Group();camera.add(cg);
 const unit=keep(new T.BoxGeometry(1,1,1)), orb=keep(new T.SphereGeometry(1,16,10)),tube=keep(new T.CylinderGeometry(.8,1,1,10));
 function prism(points,depth,bevel=.02){
  const q=new T.Shape();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();
  const geometry=new T.ExtrudeGeometry(q,{depth,steps:1,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:2}).translate(0,0,-depth/2);
  const x=points.map(p=>p[0]),y=points.map(p=>p[1]),left=Math.min(...x)-bevel,low=Math.min(...y)-bevel,w=Math.max(...x)+bevel-left,h=Math.max(...y)+bevel-low;
  const uv=geometry.attributes.uv,v=geometry.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(v.getX(i)-left)/w,(v.getY(i)-low)/h);
  return keep(geometry);
 }
 // Smooth radial profiles for the undersuit and helmet shell; light still
 // follows the real curves rather than a gradient painted over a flat box.
 function profile(rows,steps=24){
  const pos=[],uv=[],idx=[];
  for(const [j,[y,w,d,z=0]] of rows.entries())for(let i=0;i<=steps;i++){
   const a=i/steps*Math.PI*2;
   pos.push(w*Math.sin(a),y,z+d*Math.cos(a));uv.push(i/steps,j/(rows.length-1));
  }
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<steps;i++){
   const a=j*(steps+1)+i,b=a+steps+1;idx.push(a,a+1,b,b,a+1,b+1);
  }
  const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  // Weld the duplicated UV seam's normals without losing either UV coordinate.
  const norm=geo.attributes.normal,n=new T.Vector3(),m=new T.Vector3();
  for(let j=0;j<rows.length;j++){
   const a=j*(steps+1),b=a+steps;n.fromBufferAttribute(norm,a).add(m.fromBufferAttribute(norm,b)).normalize();
   norm.setXYZ(a,n.x,n.y,n.z);norm.setXYZ(b,n.x,n.y,n.z);
  }
  return geo;
 }
 function curvedVisor(){
  const pos=[],uv=[],idx=[],rows=9,cols=26;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const v=j/rows,u=i/cols,a=(u-.5)*1.8,w=Math.sin(a)*.177;
   const lower=-.079+Math.pow(Math.abs(u-.5)*2,1.9)*.053;
   const upper=.065-Math.pow(Math.abs(u-.5)*2,2.1)*.025;
   const y=lower+(upper-lower)*v;
   pos.push(w,y,.156+(.045+.012*Math.sin(v*Math.PI))*Math.cos(a));uv.push(u,v);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const a=j*(cols+1)+i,b=a+cols+1;idx.push(a,a+1,b,b,a+1,b+1);
  }
  const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();return geo;
 }
 const m=(color,roughness=.7,metalness=.1,glow=0)=>keep(new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:glow}));
 const luminous=color=>keep(new T.MeshBasicMaterial({color,toneMapped:false}));
 const gunmetal=m(0x293740,.7,.21,.08),steel=m(0x78949a,.51,.49,.09),white=m(0xadd0d0,.58,.21,.12),black=m(0x101a22,.89,.06,.10),teal=luminous(0x82e0e5);
 const ceramicRail=m(0xdce9ef,.43,0,.048),iceDiffuser=luminous(0x89ccef),whiteDiffuser=luminous(0xe4f6fd);
 const tex=(size,draw,srgb=false)=>{const canvas=host.document.createElement('canvas');canvas.width=canvas.height=size;
  draw(canvas.getContext('2d'),size);const texture=keep(new T.CanvasTexture(canvas));
  texture.encoding=srgb?T.sRGBEncoding:T.LinearEncoding;texture.anisotropy=4;return texture;};
 const random=(()=>{let n=2089;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);})();
 const paintedShell=tex(256,(g,n)=>{
  const p=g.createLinearGradient(0,0,n*.82,n);p.addColorStop(0,'#e5e3dd');p.addColorStop(.28,'#fff');p.addColorStop(.75,'#dfdedb');p.addColorStop(1,'#a5a9aa');g.fillStyle=p;g.fillRect(0,0,n,n);
  g.strokeStyle='#222a3036';g.lineWidth=3;g.strokeRect(4,4,n-8,n-8);
  g.strokeStyle='#fff9';g.lineWidth=1;g.strokeRect(9,9,n-18,n-18);
 },true);paintedShell.name='eden-eva-paint';
 const scuffedShell=tex(256,(g,n)=>{
  g.drawImage(paintedShell.image,0,0);
  let seed=8127;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<190;i++){
   const k=i%4,edge=Math.pow(rand(),3)*27,along=rand()*n,d=rand()*5+.8;
   g.fillStyle=i%4?'#252d3150':'#f1f3eb94';
   g.fillRect(k===0?edge:k===1?n-edge:along,k===2?edge:k===3?n-edge:along,k<2?1.6:d,k<2?d:1.6);
  }
  g.strokeStyle='#343b414d';g.lineWidth=1.3;
  for(const [x,y,l] of [[11,38,19],[202,227,22],[22,166,9],[182,17,28]]){
   g.beginPath();g.moveTo(x,y);g.lineTo(x*.98+l,y+l*.33);g.stroke();
  }
  // Clusters of chipped primer start at seams. Scratches continue into the paint.
  for(let i=0;i<57;i++){
   const h=i%4,x=rand()*n,y=rand()**3*29+3;
   const a=h===0?y:h===1?n-y:x,b=h===2?y:h===3?n-y:x;
   for(let j=0;j<12;j++){
    const dx=(rand()-.5)*(h<2?5:21),dy=(rand()-.5)*(h<2?21:5);
    g.fillStyle=j%3?'#34424e8e':'#c9d2d7cd';g.fillRect(a+dx,b+dy,1.3+rand(),.8+rand());
   }
  }
  for(let i=0;i<28;i++){
   const x=rand()*n,y=rand()*n,w=rand()*22,h=(rand()-.6)*25;
   for(let j=0;j<2;j++){
    g.strokeStyle=j?'#f4fcff83':'#1b243690';g.lineWidth=.6;
    g.beginPath();g.moveTo(x,y+j);g.lineTo(x+w,y+h+j);g.stroke();
   }
  }
 },true);scuffedShell.name='eden-eva-edge-wear';
 const finishMap=tex(256,(g,n)=>{
  g.fillStyle='#949494';g.fillRect(0,0,n,n);
  for(let i=0;i<2200;i++){g.fillStyle=i%3?'#9b9b9b':'#898989';g.fillRect(random()*n,random()*n,1+random()*3,.7)}
  // Paint wear is concentrated at the exposed panel perimeter, not sprayed over each face.
  for(let i=0;i<46;i++){
   const along=random()*n,edge=random()*n*.19,len=1+random()*9;
   const side=i%4;
   g.fillStyle=i%2?'#696969':'#b8b8b8';
   g.fillRect(side===0?edge:side===1?n-edge:along,side===2?edge:side===3?n-edge:along*.81,side<2?1.1:len,side<2?len:1.1);
  }
 });
 const camoMap=tex(128,(g,n)=>{
  g.fillStyle='#a5a58c';g.fillRect(0,0,n,n);
  for(let i=0;i<40;i++){const x=random()*n,y=random()*n,d=5+random()*21;g.fillStyle=['#a0a481','#565b43','#34362e','#716745'][i%4];
   g.fillRect(x,y,d,d*.48);g.fillRect(x+d*.18,y-d*.31,d*.4,d*1.01);g.fillRect(x-d*.34,y+d*.24,d*.39,d*.39);}
 },true);
 const visorMap=tex(128,(g,n)=>{
   const a=g.createLinearGradient(0,0,n*.12,n);
  for(const [v,c] of [[0,'#102733'],[.19,'#233c4b'],[.37,'#182630'],[.71,'#0c1821'],[1,'#0a1119']])a.addColorStop(v,c);
  g.fillStyle=a;g.fillRect(0,0,n,n);
  // A soft warm edge and cold upper reflection read as coated optical glass.
  const r=g.createLinearGradient(0,0,n,n*.26);r.addColorStop(0,'#d08a5257');r.addColorStop(.21,'#795b4e14');r.addColorStop(.58,'#daeef020');r.addColorStop(1,'#7699b533');
  g.fillStyle=r;g.fillRect(0,0,n,n);
  const c=g.createLinearGradient(0,0,n,0);c.addColorStop(0,'#22354100');c.addColorStop(.21,'#a5c9e068');c.addColorStop(.62,'#d1e6f174');c.addColorStop(.85,'#87a8c148');c.addColorStop(1,'#0d141b00');
  g.fillStyle=c;g.beginPath();g.moveTo(5,31);g.lineTo(42,19);g.lineTo(86,18);g.lineTo(122,27);g.lineTo(118,30);g.lineTo(85,23);g.lineTo(41,25);g.closePath();g.fill();
 },true);
 const visorEnv=tex(128,(g,n)=>{
  const grad=g.createLinearGradient(0,0,0,n);grad.addColorStop(0,'#526976');grad.addColorStop(.38,'#263143');grad.addColorStop(.62,'#13181d');grad.addColorStop(1,'#0e1114');g.fillStyle=grad;g.fillRect(0,0,n,n);
  g.fillStyle='#badff1';g.fillRect(15,27,45,5);g.fillRect(19,36,22,3);g.fillRect(73,22,20,3);
  g.fillStyle='#e3a673';g.fillRect(95,49,22,5);g.fillRect(77,61,24,2);
 },true);visorEnv.mapping=T.EquirectangularReflectionMapping;
 const visor=keep(new T.MeshPhysicalMaterial({color:0x7d8b98,map:visorMap,metalness:.46,roughness:.218,
  envMap:visorEnv,envMapIntensity:1.04,clearcoat:.94,clearcoatRoughness:.16,emissive:0x0b121a,emissiveIntensity:.31}));
 const pane=m(0x5ba8b5,.25,.10,.05);Object.assign(pane,{transparent:true,opacity:.125,side:T.DoubleSide,depthWrite:false});
 const shardM=keep(pane.clone());shardM.opacity=.43;
 const suit=keep(new T.MeshPhysicalMaterial({
  color:colors.graphite[1],roughness:.58,metalness:.24,emissive:colors.graphite[1],emissiveIntensity:.078,
  envMap:visorEnv,envMapIntensity:.54,clearcoat:.32,clearcoatRoughness:.36
 }));
 const accent=luminous(colors.graphite[2]),skin=m(0xba866c,.86,.02,.15);
 function piece(parent,g,mat,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);parent.add(o);return o;
 }
 const b=(g,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>piece(g,unit,mat,x,y,z,w,h,d,rx,ry,rz);
 const cap=new T.Group();cap.name='eden-capsule-canopy';root.add(cap);cap.position.set(0,0,34.71);
 // The pane fractures, but the assembly stays on its rear hinge.
 const glazing=new T.Group();glazing.name='eden-capsule-glazing';cap.add(glazing);
 const lid=(x,z)=>1.59+.097*(1-Math.pow(Math.abs(x)/.744,2))-.018*Math.pow(Math.abs(z)/1.265,2);
 const paneShape=()=>{
  const pos=[],uv=[],tri=[],cols=16,rows=12;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows,x=(u-.5)*1.48,z=(v-.5)*2.52;
   pos.push(x,lid(x,z),z);uv.push(u,v);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const a=j*(cols+1)+i,b=a+cols+1;tri.push(a,b,a+1,b,b+1,a+1);
  }
  const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(tri);geo.computeVertexNormals();return geo;
 };
 const condensation=tex(384,(g,n)=>{
  g.fillStyle='#333333';g.fillRect(0,0,n,n);
  const frost=g.createLinearGradient(0,0,n,0);
  frost.addColorStop(0,'#9b9b9b');frost.addColorStop(.10,'#636363');frost.addColorStop(.30,'#444444');frost.addColorStop(.50,'#2d2d2d');frost.addColorStop(.70,'#444444');frost.addColorStop(.90,'#636363');frost.addColorStop(1,'#9b9b9b');
  g.fillStyle=frost;g.fillRect(0,0,n,n);
  let seed=8957;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<980;i++){
   const x=rand()*n,y=rand()*n,edge=Math.abs(x/n-.5)*2;
   if(rand()>.075+edge*edge*.94)continue;
   const r=.30+Math.pow(rand(),3)*2.1;
   g.fillStyle=i%3?'#ececec':'#313131';g.beginPath();g.ellipse(x,y,r,r*.79,0,0,Math.PI*2);g.fill();
   if(r>1.0){g.fillStyle='#fafafa';g.fillRect(x-.8,y-.5,.8,.6);}
  }
 });
 const clear=keep(new T.MeshPhysicalMaterial({
  color:0xa7cfe1,roughness:.18,metalness:0,transparent:true,opacity:.29,alphaMap:condensation,side:T.DoubleSide,
  depthWrite:false,clearcoat:.81,clearcoatRoughness:.23,emissive:0x132d3b,emissiveIntensity:.11
 }));
 const mistPulse={value:0};
 clear.onBeforeCompile=shader=>{
  shader.uniforms.edenExhale=mistPulse;
  shader.fragmentShader='uniform float edenExhale;\n'+shader.fragmentShader;
  const optics='#include <normal_fragment_maps>';
  shader.fragmentShader=shader.fragmentShader.replace(optics,`${optics}
   float edenGrazing=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.2);
   vec2 breathOffset=(vUv-vec2(.51,.597))*vec2(4.5,8.0);
   float cloud=exp(-dot(breathOffset,breathOffset)) * edenExhale;
   diffuseColor.a=min(.36,diffuseColor.a*(.79+.21*edenGrazing)+.101*edenGrazing+cloud*.122);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.86,.96),.19*cloud);
  `);
 };
 const boundaries=contacts.map(({x,z,rx,rz},pass)=>Array.from({length:13},(_,i)=>{
  const a=i/13*Math.PI*2+.09+pass*.19,r=.82+((i*17+pass*4)%9)*.043;
  return new T.Vector2(x+Math.cos(a)*rx*r,z+Math.sin(a)*rz*r);
 }));
 function damagedPane(count){
  const outer=[new T.Vector2(-.740,-1.260),new T.Vector2(-.740,1.260),new T.Vector2(.740,1.260),new T.Vector2(.740,-1.260)];
  const holes=boundaries.slice(0,count).map(list=>list.slice().reverse());
  const points=[...outer,...holes.flat()],faces=T.ShapeUtils.triangulateShape(outer,holes);
  const pos=[],uv=[];
  const point=(a,b,c,k,l,n)=> {
   const x=a.x+(b.x-a.x)*k/n+(c.x-a.x)*l/n,z=a.y+(b.y-a.y)*k/n+(c.y-a.y)*l/n;
   return [x,z];
  };
  const emit=(a,b,c)=>{
   if((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])>0)[b,c]=[c,b];
   for(const [x,z] of [a,b,c]){pos.push(x,lid(x,z),z);uv.push(x/1.48+.5,z/2.52+.5);}
  };
  for(const [ia,ib,ic] of faces){
   const a=points[ia],b=points[ib],c=points[ic],n=Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),a.distanceTo(c))/.18));
   for(let j=0;j<n;j++)for(let i=0;i<n-j;i++){
    const u=point(a,b,c,i,j,n),v=point(a,b,c,i+1,j,n),w=point(a,b,c,i,j+1,n);
    emit(u,v,w);
    if(i+j+1<n)emit(v,point(a,b,c,i+1,j+1,n),w);
   }
  }
  const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return geo;
 }
 const medReadTex=tex(256,(g)=>{g.clearRect(0,0,256,256);},true);
 const medRead=piece(cap,keep(new T.PlaneGeometry(.40,.29)),keep(new T.MeshBasicMaterial({map:medReadTex,transparent:true,opacity:.88,depthWrite:false,toneMapped:false,side:T.DoubleSide})),.21,1.655,-.48,1,1,1,Math.PI/2);
 medRead.name='eden-capsule-health-glass';medRead.visible=false;medRead.renderOrder=5;
 let dataPulse=-1;
 function readVitals(elapsed){
  const n=elapsed<3.26?0:elapsed<5.68?1:2,rate=elapsed<3.26?'86':elapsed<5.68?'74':'69';
  if(n===dataPulse)return;dataPulse=n;
  const g=medReadTex.image.getContext('2d');g.clearRect(0,0,256,256);g.fillStyle='#061d27dc';g.fillRect(5,25,246,199);g.strokeStyle='#7edcea';g.lineWidth=2;g.strokeRect(5,25,246,199);
  g.fillStyle='#8fe4e9';g.font='bold 20px monospace';g.fillText('КАПСУЛА · 07',18,54);
  g.fillStyle='#f1fcff';g.font='bold 43px monospace';g.fillText(rate,18,106);
  g.fillStyle='#c8e3e7';g.font='16px monospace';g.fillText('УД/МИН · ПУЛЬС',86,105);
  g.strokeStyle='#79ecc6';g.beginPath();g.moveTo(20,146);
  for(const [x,y] of [[47,146],[62,131],[74,158],[91,117],[103,153],[123,146],[177,146],[187,136],[203,148],[235,148]])g.lineTo(x,y);g.stroke();
  g.font='16px monospace';g.fillText(['СЧИТЫВАНИЕ ЭЭГ','СТАБИЛИЗАЦИЯ','ЦИКЛ ЗАВЕРШЁН'][n],18,199);medReadTex.needsUpdate=true;
 }
 // 16. One continuous quilt, authored in mattress space. Age is the sole clock
 // so skips, replays and low frame rates land in exactly the same pose.
 const cols16=48,rows16=44,pitch16=cols16+1;
 const medicalDrape=m(0x99aeb3,.87,.035,.075),patient=new T.Group();
 patient.name='eden-capsule-patient-blanket';root.add(patient);
 const drapeGeo=keep(new T.PlaneGeometry(1,1,cols16,rows16)),creases=drapeGeo.attributes.position;
 creases.setUsage(T.DynamicDrawUsage);
 const weave=tex(512,(g,n)=>{
  g.fillStyle='#84989e';g.fillRect(0,0,n,n);
  for(let i=0;i<n;i+=3){
   g.fillStyle=i%2?'#43576155':'#efffff40';g.fillRect(0,i,n,.8);g.fillRect(i,0,.8,n);
  }
  g.lineWidth=1.5;
  for(let i=-512;i<1024;i+=68)for(const d of [-1,1]){
   g.strokeStyle='#39576378';g.beginPath();g.moveTo(i,0);g.lineTo(i+d*512,512);g.stroke();
   g.strokeStyle='#d5eff072';g.beginPath();g.moveTo(i+2,0);g.lineTo(i+2+d*512,512);g.stroke();
  }
  g.strokeStyle='#29464e';g.lineWidth=15;g.strokeRect(4,4,504,504);
  g.strokeStyle='#b9dbd8';g.lineWidth=1;g.strokeRect(9,9,494,494);
  g.fillStyle='#335c6a';g.fillRect(0,472,512,16);
  g.fillStyle='#b1dcdc';g.fillRect(0,478,512,2);
  g.fillStyle='#e3ece8';g.font='bold 14px monospace';g.fillText('EDEN   /   MED   01',36,456);
 },true);
 medicalDrape.map=weave;medicalDrape.bumpMap=weave;medicalDrape.bumpScale=.002;
 medicalDrape.side=T.DoubleSide;
 const bodyCover=piece(patient,drapeGeo,medicalDrape,0,0,0);
 bodyCover.name='eden-capsule-covered-legs';bodyCover.frustumCulled=false;
 const lower16=new T.Group();lower16.name='eden-seated-legs';root.add(lower16);
 const scrub16=m(0x364950,.89,.035,.09),welt16=m(0x60757b,.82,.04,.07);
 const limbs16=[];
 for(const sign of [-1,1]){
  const x=sign*.148;
  const thigh=piece(lower16,orb,scrub16,x,1.04,34.65,.116,.099,.385);
  const shin=piece(lower16,orb,scrub16,x,1.021,34.06,.091,.08,.374);
  const knee=piece(lower16,orb,scrub16,x,1.064,34.32,.109,.106,.133);
  const patch=piece(lower16,orb,welt16,x,1.136,34.30,.084,.038,.102);
  const foot=piece(lower16,orb,scrub16,x,1.033,33.765,.075,.09,.13);
  limbs16.push({thigh,shin,knee,patch,foot});
 }
 const strip16=new Float32Array((rows16+1)*3);
 const grab16=new T.Vector3(),a16=new T.Vector3(),rot16=new T.Quaternion(),base16=new T.Quaternion(),angles16=new T.Euler();
 const grid16=(u,v)=>v*pitch16+u;
 const touch16=grid16(31,39);
 let lastCloth16=-1;
 function quilt16(t){
  if(t===lastCloth16)return;
  lastCloth16=t;
  const sit=slow((t-1.42)/.92),hold=slow((t-2.61)/.25),drag=slow((t-2.9)/.88);
  const release=slow((t-3.78)/.23),rise=slow((t-4.02)/.64);
  lower16.visible=t<4.64;
  lower16.position.z=-.75*rise;
  for(const {thigh,shin,knee,patch,foot} of limbs16){
   thigh.position.y=1.045+.058*sit+.136*rise;
   thigh.rotation.x=.175*sit-.24*rise;
   shin.position.y=1.029+.054*sit;shin.rotation.x=-.19*sit+.27*rise;
   knee.position.y=1.065+.102*sit;patch.position.y=1.137+.102*sit;
   foot.position.y=1.036+.012*sit;
  }
  const lift=hold*(1-release),swing=Math.sin(drag*Math.PI);
  for(let j=0;j<=rows16;j++){
   const v=j/rows16,lag=.16*(1-v);
   const p=slow((t-2.90-lag)/.88);
   const z=33.60+v*1.35-p*(.04+v*.067)+.019*Math.sin(v*9)*p;
   const left=mix(-.43,.343+.02*Math.sin(v*8),p);
   const width=mix(.86,.274+.024*Math.cos(v*10),p);
   strip16.set([left,width,z],j*3);
   // Vertical support of the clothed leg ellipsoids, including the tilt of
   // thigh and shin. Solve the local yz ellipse once per row.
   const limits=limbs16[0];
   const dist16=z-lower16.position.z;
   const supports16=[];
   if(left<.30)for(const link of [limits.thigh,limits.shin,limits.knee,limits.patch,limits.foot]){
    const {x:rx,y:ry,z:rz}=link.scale,theta=link.rotation.x,cs=Math.cos(theta),sn=Math.sin(theta);
    const dz=dist16-link.position.z,zz=rz*rz*cs*cs+ry*ry*sn*sn;
    supports16.push([rx,1-dz*dz/(zz+.012),link.position.y+sn*cs*(ry*ry-rz*rz)*dz/zz,ry*rz/Math.sqrt(zz)]);
   }
   for(let i=0;i<=cols16;i++){
    const u=i/cols16,x=left+width*u;
    const edge=Math.abs(x)-.148;
    const ridge=Math.exp(-Math.pow(edge/.149,4));
    const joint=Math.exp(-Math.pow((z-34.32)/.289,2));
    const thigh=slow((z-34.31)/.36),toe=1-slow((z-33.63)/.15);
    const across=1-slow((Math.abs(x)-.235)/.13);
    const source=.953+across*(.102+.047*ridge+.024*thigh+.035*toe+.046*joint+sit*(.052+.052*joint));
    const crease=Math.sin(31*u+3*v)+.45*Math.sin(53*u-7*v);
    const pile=.949+.027*(1+Math.sin(27*u+3*v))+.018*Math.pow(Math.sin(14*u+4*v),2)+.012*Math.sin(7*v)*Math.sin(9*u);
    const tension=Math.exp(-Math.pow((u-31/48)/.213,2)-Math.pow((v-39/44)/.244,2));
    const pinch=tension*lift*(.035+.055*swing);
    const fold=(.007+.005*joint)*crease+.003*Math.cos(19*v+8*u);
    const y=mix(source+fold,pile,p)+pinch+.12*swing*(.42+.58*v)+.004*(i===0||i===cols16||j===rows16||j===0);
    let above=.944;
    for(const [rx,h,mid,r] of supports16){
     const u=h-(edge/(rx+.025))**2;
     if(u>0)above=Math.max(above,mid+r*Math.sqrt(u)+.016);
    }
    const gap=y-above;
    creases.setXYZ(grid16(i,j),x,above+.5*(gap+Math.sqrt(gap*gap+.00024)),z);
   }
  }
  creases.needsUpdate=true;drapeGeo.computeVertexNormals();
  grab16.fromBufferAttribute(creases,touch16);
 }
 // Interpolate the actual two triangles below a finger in world coordinates.
 function surface16(x,z){
  if(z<strip16[2]||z>strip16[3*rows16+2])return -Infinity;
  let lo=0,hi=rows16;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(strip16[mid*3+2]>z)hi=mid;else lo=mid;}
  const j=lo*3,q=(z-strip16[j+2])/(strip16[j+5]-strip16[j+2]);
  const U=(x-mix(strip16[j],strip16[j+3],q))*cols16/mix(strip16[j+1],strip16[j+4],q);
  if(U<0||U>cols16)return -Infinity;
  const i=Math.min(cols16-1,Math.floor(U)),u=U-i,k=grid16(i,lo),y=creases;
  const A=y.getY(k),B=y.getY(k+1),C=y.getY(k+pitch16),D=y.getY(k+pitch16+1);
  return u+q<=1?A+(B-A)*u+(C-A)*q:D+(C-D)*(1-u)+(B-D)*(1-q);
 }
 quilt16(6.42);
 const vaporData=new Float32Array(20*3),vaporGeometry=keep(new T.BufferGeometry());
 for(let i=0;i<20;i++){vaporData[i*3]=(i%2?1:-1)*.745;vaporData[i*3+1]=1.34+(i%6)*.022;vaporData[i*3+2]=33.81+(i%7)*.095;}
 vaporGeometry.setAttribute('position',new T.BufferAttribute(vaporData,3));
 const vaporM=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0}},
 vertexShader:`uniform float time;varying float alp;void main(){float v=fract(position.z*7.9)*.35;float a=clamp((time-v)/1.3,0.,1.);vec3 p=position;p.x+=sign(p.x)*a*.75;p.y+=a*.40;p.z+=a*.34;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp((9.+a*61.)/max(.48,-q.z),4.,77.);alp=smoothstep(0.,.20,a)*(1.-a)*.074;}`,
 fragmentShader:`varying float alp;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.76,.88,.92,alp*exp(-r*r*5.)*(1.-smoothstep(.68,1.,r)));}`}));
 const vapor=new T.Points(vaporGeometry,vaporM);vapor.name='eden-capsule-pressure-vapor';vapor.visible=false;vapor.frustumCulled=false;root.add(vapor);
 const paneStages=[paneShape(),damagedPane(1),damagedPane(2)].map((g,n)=>{
  const glass=piece(glazing,g,clear,0,0,0);glass.visible=n===0;glass.name=n===0?'eden-capsule-curved-glass':'eden-capsule-glass-local-'+n;
  glass.userData.openings=n;return glass;
 });
 const impactEdge=keep(pane.clone());impactEdge.color.setHex(0x91c7c9);impactEdge.opacity=.57;
 const retained=new T.Group();retained.name='eden-capsule-glass-rim';cap.add(retained);
 for(const side of [-1,1]){
  b(cap,gunmetal,side*.836,1.568,0,.074,.10,2.64);
  b(cap,black,side*.733,1.587,0,.043,.045,2.50);
  for(const z of [-.80,.65]){b(cap,gunmetal,side*.821,1.519,z,.067,.029,.21);b(cap,steel,side*.790,1.501,z,.054,.022,.13);}
  b(cap,steel,side*.793,1.589,0,.108,.094,2.63);
  const c=b(cap,ceramicRail,side*.794,1.642,.044,.094,.023,2.33);
  c.name='eden-capsule-ceramic-rail';
  b(glazing,pane,side*.793,1.38,0,.017,.35,2.51);
  for(const z of [-.665,.405]){
   const basin=b(cap,iceDiffuser,side*.785,1.656,z,.038,.009,.82);
   basin.name='eden-capsule-blue-diffuser';
   const lens=b(cap,whiteDiffuser,side*.785,1.661,z,.014,.004,.73);
   lens.name='eden-capsule-white-diffuser';
  }
  for(const z of [-1.17,1.12]){
   b(cap,gunmetal,side*.79,1.385,z,.143,.43,.137);
   b(cap,steel,side*.79,1.607,z,.142,.08,.28);
  }
  for(const [i,z] of [-1.07,-.76,-.28,.21,.56,1.03].entries()){
   const tip=prism([[-.055,-.075],[.041,-.066],[.035,.053],[-.018,.10]],.007,0);
   piece(retained,tip,impactEdge,side*(.705-i%3*.008),lid(side*.70,z),z,1,1.3,1,-Math.PI/2,0,side*(.14+i%3*.23));
  }
 }
 for(const z of [-1.31,1.31]){
  b(cap,gunmetal,0,1.589,z,1.64,.09,.13);
  b(cap,steel,0,1.633,z,1.41,.016,.046);
  for(const x of [-.62,.62])b(cap,black,x,1.642,z,.058,.013,.040);
 }
 // Service hoses run beneath each lateral rail and end in seated couplers.
 // They move with the canopy and never cross the viewing or fist area.
 const serviceHose=keep(new T.TubeGeometry(new T.CatmullRomCurve3([
  [0,0,-1.17],[0,-.035,-1.03],[.022,-.042,-.78],
  [.022,-.042,.53],[0,-.023,.88],[0,0,1.09]
 ].map(v=>new T.Vector3(...v))),24,.013,6,false));
 const ribbedHose=m(0x415965,.72,.24,.05), ferrule=m(0x9cadb1,.34,.61,.09);
 for(const side of [-1,1]){
  const h=new T.Group();h.name='eden-capsule-service-line-'+side;
  h.position.set(side*.758,1.525,0);h.scale.x=side;cap.add(h);
  piece(h,serviceHose,ribbedHose,0,0,0).name='eden-capsule-service-hose';
  for(const [z,y,x] of [[-1.17,0,0],[-.71,-.041,.022],[.48,-.043,.022],[1.09,0,0]]){
   const rating=z<-1||z>1;
   b(h,gunmetal,x,y+.033,z,.043,.060,rating?.082:.035);
   piece(h,tube,ferrule,x,y,z,.044,rating?.061:.027,.044,Math.PI/2).name='eden-capsule-service-ferrule';
   if(rating)b(h,whiteDiffuser,x,y-.016,z,.018,.006,.007);
  }
 }
 const lamp=b(cap,iceDiffuser,0,1.57,-1.301,.32,.034,.027);
 lamp.name='eden-capsule-optical-status';
 // The alarm is a physical device on the lid, not another flashing screen.
 const alarmRail=new T.Group();alarmRail.name='eden-capsule-alarm-rail';cap.add(alarmRail);
 b(alarmRail,black,0,1.539,.615,.54,.041,.092);
 const alarmOn=luminous(0xff785c),alarmJam=luminous(0xf1ad68),alarmOff=m(0x293943,.84,0);
 const alarmLeds=Array.from({length:6},(_,i)=>{
  const o=b(alarmRail,alarmOff,(i-2.5)*.081,1.514,.615,.049,.016,.045);o.name='eden-capsule-alarm-segment';return o;
 });
 function alarmPanel(stage,age,calm){
  const alarm=stage==='alarm',jam=stage==='jam';
  alarmRail.visible=!calm&&(alarm||jam);
  if(!alarmRail.visible)return;
  const lit=alarm?Math.max(1,Math.min(6,Math.ceil((12-age)/2))):2;
  for(const [i,o] of alarmLeds.entries())o.material=i<lit?(alarm?alarmOn:alarmJam):alarmOff;
 }
 // Two interior pull grips: glove contacts these same 3D points.
 const pullBar=b(cap,gunmetal,0,1.627,-.020,1.46,.047,.107);
 pullBar.name='eden-capsule-pull-crossbar';
 const pullGrips=[-1,1].map(side=>{
  for(const off of [-.096,.096])b(cap,steel,side*.30+off,1.567,-.020,.039,.096,.073);
  const shape=prism([[-.10,-.020],[.10,-.020],[.116,-.008],[.105,.019],[-.105,.019],[-.116,-.007]],.049,.005);
  const grip=piece(cap,shape,black,side*.30,1.510,-.020);
  grip.name=side<0?'eden-capsule-pull-left':'eden-capsule-pull-right';
  b(cap,steel,side*.30,1.494,-.020,.168,.010,.042);
  return grip;
 });

 const crackMaterial=keep(new T.LineBasicMaterial({color:0xc0e6ea,transparent:true,opacity:.76,depthWrite:false}));
 const holeMaterial=keep(new T.LineBasicMaterial({color:0x9acca9,transparent:true,opacity:.83,depthWrite:false}));
 const fractureLines=contacts.map(({x,z,rx,rz},pass)=>{
  const broken=[],edge=[];
  const segment=(bag,a,b)=>{for(const [x,z] of [a,b])bag.push(x,lid(x,z)-.009,z)};
  const rim=boundaries[pass];
  for(let i=0;i<rim.length;i++){
   const j=(i+1)%rim.length,a=rim[i],b=rim[j],ax=a.x-x,az=a.y-z;
   const split=1.38+((i*11+pass*7)%7)*.11+i%3*.23;
   const outward=[x+ax*split,z+az*(split+.23)];
   const root=[a.x,a.y],finish=[outward[0]+az*.16,outward[1]-ax*.16];
   segment(broken,root,outward);if(i%3!==0)segment(broken,outward,finish);
   segment(edge,root,[b.x,b.y]);
  }
  const line=(coords,material,name)=>{
   const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
   const o=new T.LineSegments(geo,material);o.name=name;o.visible=false;o.renderOrder=2;cap.add(o);return o;
  };
  const onsetSegments=[],crazing=[];
  // Populate rings in propagation order; drawRange reveals anchored branches
  // without regenerating geometry or scaling the pane away from the fist.
  for(let ring=0;ring<3;ring++)for(let spoke=0;spoke<8;spoke++){
   const a=spoke*Math.PI*.25+pass*.14,cs=Math.cos(a),sn=Math.sin(a);
   const inner=ring*.30,outer=(ring+1)*(.285+(spoke%3)*.008);
   const ax=x+cs*rx*inner,az=z+sn*rz*inner;
   const bx=x+cs*rx*outer+ring*.003*Math.sin(spoke*3),bz=z+sn*rz*outer;
   segment(onsetSegments,[ax,az],[bx,bz]);
   if(ring===2){
    const scale=1.22+(spoke%3)*.10;
    segment(crazing,[x+cs*rx*scale,z+sn*rz*scale],[x+cs*rx*(scale+.28)+.018*sn,z+sn*rz*(scale+.25)-.018*cs]);
   }
  }
  const onset=line(onsetSegments,crackMaterial,'eden-capsule-first-crack-'+pass);
  onset.geometry.setDrawRange(0,0);
  const frost=line(crazing,holeMaterial,'eden-capsule-edge-crazing-'+pass);
  return {onset,frost,outer:line(broken,crackMaterial,pass===0?'eden-capsule-fracture':'eden-capsule-fracture-2'),rim:line(edge,holeMaterial,'eden-capsule-hole-edge-'+pass)};

 });
 const hinges=new T.Group();root.add(hinges);
 for(const side of [-1,1]){
  b(hinges,gunmetal,side*.79,1.113,35.86,.26,.38,.30);
  b(hinges,steel,side*.79,1.25,35.85,.215,.11,.257);
 }
 const shardTiles=[
  [[-.65,-.16],[.73,-.60],[-.12,.69]], [[-.56,-.52],[.56,-.41],[.45,.21],[-.08,.67]],
  [[-.34,-.67],[.52,-.04],[.06,.56],[-.40,.26]]
 ].map(points=>prism(points,.022,0));
 // The actual moving canopy drags a pair of articulated bedside cylinders.
 // The lower clevis is fixed to the capsule shell; the upper clevis is part of the lid.
 const canopyDrive=new T.Group();canopyDrive.name='eden-capsule-canopy-drive';root.add(canopyDrive);
 const cylinder=keep(new T.CylinderGeometry(1,1,1,12)),driveUp=new T.Vector3(0,1,0),driveAxis=new T.Vector3();
 const actuators=[-1,1].map(side=>{
  const base=new T.Vector3(side*.925,.90,35.67),lid=new T.Vector3(side*.874,1.547,.425),end=new T.Vector3();
  b(hinges,gunmetal,base.x,base.y,base.z,.14,.204,.264).name='eden-drive-fixed-clevis';
  b(cap,steel,lid.x,lid.y,lid.z,.147,.116,.15).name='eden-drive-lid-clevis';
  const housing=piece(canopyDrive,cylinder,gunmetal,0,0,0),rod=piece(canopyDrive,cylinder,steel,0,0,0),ring=piece(canopyDrive,cylinder,black,0,0,0);
  housing.name='eden-drive-housing';rod.name='eden-drive-rod';ring.name='eden-drive-seal';
  return {base,lid,end,housing,rod,ring};
 });
 function updateCanopyDrive(){
  canopyDrive.visible=cap.visible;
  if(!cap.visible)return;
  cap.updateWorldMatrix(true,false);
  for(const a of actuators){
   a.end.copy(a.lid);cap.localToWorld(a.end);root.worldToLocal(a.end);
   driveAxis.copy(a.end).sub(a.base);
   const length=driveAxis.length(),shell=Math.min(.46,length*.72);driveAxis.normalize();
   for(const [object,r,start,span] of [[a.housing,.057,0,shell],[a.rod,.028,shell-.028,length-shell+.028],[a.ring,.064,shell-.065,.062]]){
    object.position.copy(a.base).addScaledVector(driveAxis,start+span*.5);
    object.scale.set(r,span,r);object.quaternion.setFromUnitVectors(driveUp,driveAxis);
   }
  }
 }
 const risePads=[-1,1].map(side=>{
  const pad=b(root,gunmetal,side*.742,1.116,34.49,.192,.088,.36);
  pad.name=side<0?'eden-rise-support-left':'eden-rise-support-right';
  b(root,black,side*.748,1.163,34.49,.163,.012,.329);
  for(const z of [-.11,0,.11])b(root,steel,side*.753,1.17,34.49+z,.144,.006,.014);
  return pad;
 });
 const shards=new T.Group();shards.name='eden-capsule-fragments';root.add(shards);
 const shardsAtRest=new T.Group();shardsAtRest.name='eden-capsule-ground-glass';shardsAtRest.visible=false;root.add(shardsAtRest);
 const glassRest=m(0x668d93,.38,.28,.13),glassRestEdge=m(0x86b9c9,.26,.40,.30);
 Object.assign(glassRest,{transparent:true,opacity:.61,depthWrite:false,side:T.DoubleSide});
 Object.assign(glassRestEdge,{transparent:true,opacity:.73,depthWrite:false,side:T.DoubleSide});
 let damageStage=0,grounded=false;
 const fragments=Array.from({length:27},(_,i)=>{
  const geometry=shardTiles[i%shardTiles.length], angle=i*2.399963;
  const rim=i%4===0, o=piece(shards,geometry,rim?impactEdge:shardM,0,0,0);
  const radius=.022+(i%6)*.009+(i%7===0?.012:0),origin=contacts[i<13?0:1];
  let x=(i%2===0?-1:1)*(.18+(.11+(i*19%19.7)/10));
  let z=30.44+(i*29%29.9)*.104;
  if(i<11){z=30.65+(i*11%31)*.051;x=(i-5)*.198;}
  if(z>33.18&&Math.abs(x)<1.17)x=(x<0?-1:1)*1.21;
  const vx=Math.cos(angle)*radius,vz=Math.sin(angle)*radius;
  const duration=.48+(i%9)*.043;
  const floorY=.018+radius*.091,landing=[-1.48+vx*.48,.18*Math.sin(angle),angle];
  return {o,geometry,x,z,vx,vz,radius,duration,angle,rim,origin,floorY,landing};
 });
 const restedByTile=shardTiles.flatMap(geometry=>[false,true].map(rim=>{
  const group=fragments.filter(f=>f.geometry===geometry&&f.rim===rim);
  if(!group.length)return null;
  const instances=keep(new T.InstancedMesh(geometry,rim?glassRestEdge:glassRest,group.length));
  instances.frustumCulled=false;shardsAtRest.add(instances);
  return {group,instances};
 })).filter(Boolean);
 const shardPose=new T.Object3D();
 function landGlass(age){
  if(grounded)return;
  shardsAtRest.visible=damageStage>0;
  for(const {group,instances} of restedByTile){
   let count=0;
   for(const f of group){
    if(damageStage<(f.origin===contacts[0]?1:2)||age<f.duration+f.origin.opening)continue;
    shardPose.position.set(f.x,f.floorY,f.z);
    shardPose.rotation.set(...f.landing);
    shardPose.scale.set(f.radius*.91,f.radius*.95,f.radius*.58);
    shardPose.updateMatrix();instances.setMatrixAt(count++,shardPose.matrix);
   }
   instances.count=count;instances.instanceMatrix.needsUpdate=true;
  }
  grounded=age>2.65;
 }
 function restoreFragments(flag){
  quilt16(6.42);patient.visible=true;
  damageStage=flag===true?2:flag===1||flag===2?flag:0;
  grounded=false;shardsAtRest.visible=damageStage>0;
  landGlass(Infinity);
 }
 function glassGeometry(holes){
  paneStages.forEach((g,i)=>g.visible=i===holes);
  fractureLines.forEach((f,i)=>{
   f.onset.visible=false;
   f.outer.visible=f.rim.visible=f.frost.visible=holes>i;
  });
 }
 const handPair=new T.Group();cg.add(handPair);
 const gloveFabric=m(0x141920,.94,.06,.02), cuffMetal=m(0x59666e,.40,.48,.06), handSole=m(0x856353,.79,.05,.07);
 const medArmor=m(0x424d55,.64,.26,.08),medGlow=luminous(0x80e0fc);
 const skinJoint=m(0xa8725c,.89,.02,.08),nailBed=m(0xc4937d,.61,.02,.12);
 const bareWrist=profile([[-1,.044,.036],[-.72,.058,.045],[-.37,.061,.041],[0,.048,.036]],16);

 const wristShell=prism([[-.064,-.09],[.042,-.09],[.069,-.052],[.066,.054],[.042,.088],[-.045,.088],[-.067,.05]],.031,.009);
 const wristInset=prism([[-.042,-.059],[.032,-.059],[.048,-.030],[.045,.041],[-.034,.046],[-.049,.011]],.014,.003);
 function hand(side){
  const o=new T.Group();o.name=side<0?'eden-left-hand':'eden-right-hand';handPair.add(o);
  const organic=new T.Group(),armor=new T.Group();o.add(organic,armor);
  piece(organic,bareWrist,skin,0,.010,-.004,1,.103,1,0,0,-side*.045).name='eden-wake-bare-wrist';
  const palm=piece(o,orb,skin,0,.010,-.009,.057,.061,.036);
  piece(organic,orb,handSole,side*.008,-.017,-.032,.046,.039,.015);
  b(armor,gloveFabric,0,-.107,-.004,.117,.160,.093);
  const shell=piece(armor,wristShell,suit,0,-.113,.036,1,1,1);
  piece(armor,wristInset,cuffMetal,-side*.006,-.107,.063,.87,.96,1);
  const panel=keep(host.EdenShipFinish?.beveledBox(T,.083,.045,.009,.0023)??new T.BoxGeometry(.083,.045,.009));
  piece(armor,panel,gloveFabric,0,-.111,.069,1,1,1).name='eden-beveled-gauntlet-cover';
  for(const z of [-.033,.056])for(const x of [-.041,.041])b(armor,cuffMetal,x,-.044,z,.009,.023,.011);
  const trim=b(armor,accent,0,-.112,.074,.054,.009,.006);
  const buckle=new T.Group();buckle.name='eden-cuff-latch';buckle.position.set(0,-.094,.071);armor.add(buckle);
  b(buckle,cuffMetal,side*.016,.007,.010,.042,.024,.020);
  b(buckle,gloveFabric,side*.015,.007,.020,.023,.010,.009);
  const fingers=[];
  for(let i=0;i<5;i++){
   const thumb=i===4,x=thumb?-side*.053:side*((i-1.5)*.026), len=thumb?.066:[.079,.088,.083,.064][i];
   const pivot=new T.Group(),tips=new T.Group();pivot.position.set(x,thumb?.007:.049,thumb?-.020:-.012);o.add(pivot);pivot.add(tips);tips.position.y=len*.52;
   const spread=thumb?side*.67:side*(i-1.55)*.084,thick=thumb?.014:.0115;
   const m1=piece(pivot,orb,skin,0,len*.26,0,thick,len*.33,thick*.92);
   const m2=piece(tips,orb,skin,0,len*.22,0,thick*.83,len*.33,thick*.83);
   const joint=b(pivot,suit,0,len*.26,.011,thick*1.72,len*.30,.012);joint.visible=false;
   const crease=piece(pivot,orb,skinJoint,0,len*.38,.007,thick*.88,len*.09,thick*.42);
   crease.name='eden-wake-knuckle-crease';
   const nail=piece(tips,orb,nailBed,0,len*.37,.009,thick*.60,len*.137,.0037);
   nail.name='eden-wake-natural-nail';
   fingers.push({pivot,tips,spread,m1,m2,joint,thumb,crease,nail});
  }
  return {o,side,organic,palm,armor,shell,trim,buckle,fingers};
 }
 function articulate(h,grip,covered,clampLatch=1,med=false){
  h.organic.visible=!covered;h.armor.visible=covered;h.armor.position.y=med?-.032:0;
  h.armor.scale.set(med?.93:1,med?.68:1,med?.56:1);
  h.palm.material=covered?gloveFabric:skin;
  h.shell.material=med?medArmor:suit;h.trim.material=med?medGlow:accent;
  h.trim.visible=covered&&(med||optionState.lights);
  h.buckle.rotation.x=mix(-.83,0,clampLatch);
  for(const f of h.fingers){
   f.pivot.rotation.set(-grip*(f.thumb?.89:1.26),0,f.spread*(1-.28*grip));
   f.tips.rotation.x=-grip*(f.thumb?.44:.97);
   f.m1.material=f.m2.material=covered?gloveFabric:skin;
   f.joint.material=med?medArmor:suit;f.joint.visible=covered&&!med;f.nail.visible=f.crease.visible=!covered;
  }
 }
 const pair=[hand(-1),hand(1)];
 const sleeveGrain=tex(128,(g,n)=>{
  g.fillStyle='#9a9a9a';g.fillRect(0,0,n,n);
  for(let i=0;i<n;i+=3){
   g.fillStyle=i%2?'#b1b1b1':'#777';g.fillRect(0,i,n,1);
   g.fillRect(i,0,1,n);
  }
  g.fillStyle='#767676';for(const x of [44,84])g.fillRect(x,0,2,n);
 });
 const pressureCloth=m(0x9ca8ac,.86,.06,.10),elbowCloth=m(0x303d48,.92,.07,.07);
 pressureCloth.bumpMap=sleeveGrain;pressureCloth.bumpScale=.008;
 const sleeveGeo=profile([[-1,.097,.083],[-.83,.098,.084],[-.71,.095,.082],[-.66,.100,.083],[-.61,.092,.079],[-.42,.090,.073],[-.24,.080,.069],[-.20,.083,.068],[-.13,.073,.065],[0,.058,.050]],20);
 const cuffKnit=profile([[-.151,.075,.065],[-.132,.079,.068],[-.117,.076,.065],[-.093,.072,.062],[-.058,.069,.060],[-.026,.065,.055],[.002,.060,.052],[.011,.055,.047],[.006,.041,.033],[-.019,.04,.032]],28);
 const cuffEdge=profile([[-.028,.068,.059],[-.014,.068,.058],[-.009,.066,.057]],28);
 const cuffBraid=profile([[-.129,.080,.069],[-.109,.078,.068],[-.097,.074,.065]],28);
 const knit=m(0x344859,.79,.06,.032);
 knit.bumpMap=sleeveGrain;knit.bumpScale=.004;
 const cuffs=[-1,1].map(side=>{
  const link=new T.Group();link.name='eden-capsule-sleeve';handPair.add(link);
  piece(link,sleeveGeo,pressureCloth,0,0,0);
  piece(link,cuffKnit,knit,0,0,0).name='eden-recovery-cuff';
  piece(link,cuffEdge,elbowCloth,0,0,0);
  piece(link,cuffBraid,cuffMetal,0,0,0);
  const clasp=new T.Group();clasp.rotation.y=side*-.47;link.add(clasp);
  b(clasp,elbowCloth,0,-.067,.059,.071,.079,.014);
  b(clasp,cuffMetal,0,-.066,.068,.052,.064,.007);
  b(clasp,gloveFabric,0,-.066,.073,.045,.053,.005);
  for(let j=0;j<4;j++)b(clasp,side<0&&j===0?medGlow:white,-.013+j*.009,-.065,.077,.003,.032-j%2*.011,.002);

  b(link,gunmetal,side*.017,-.396,.072,.054,.112,.015,0,0,side*.08);
  b(link,white,side*.016,-.391,.080,.019,.067,.006);
  return link;
 });
 const contact=new T.Vector3(),wrist=new T.Vector3(),shoulderPose=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0);
 // Measure the actual flesh meshes, not a fictional point on the glove.
 // The support of each ellipsoid along the current lid normal is cheap to
 // compute and keeps both fists on the interior side throughout the sweep.
 const capWorldInv=new T.Matrix4(),fistMatrix=new T.Matrix4(),fistSample=new T.Vector3(),fistNormal=new T.Vector3(),fistDrop=new T.Vector3();
 function limitFist(h,impact){
  capWorldInv.copy(cap.matrixWorld).invert();h.o.updateWorldMatrix(true,true);
  let excess=-Infinity;
  for(const flesh of [h.palm,...h.fingers.flatMap(f=>[f.m1,f.m2])]){
   fistMatrix.multiplyMatrices(capWorldInv,flesh.matrixWorld);
   const m=fistMatrix.elements;
   fistNormal.set(m[1],m[5],m[9]).normalize();
   fistSample.copy(fistNormal).applyMatrix4(fistMatrix);
   if(Math.abs(fistSample.x)<.72&&Math.abs(fistSample.z)<1.17){
    excess=Math.max(excess,fistSample.y-lid(fistSample.x,fistSample.z));
   }
  }
  if(!Number.isFinite(excess))return;
  const clearance=.024*(1-slow(impact))+.0015;
  if(excess> -clearance){
   fistDrop.set(0,excess+clearance,0);cap.localToWorld(fistDrop);cg.worldToLocal(fistDrop);
   fistSample.set(0,0,0);cap.localToWorld(fistSample);cg.worldToLocal(fistSample);
   h.o.position.sub(fistDrop.sub(fistSample));
  }
 }
 function wristSleeve(h,i,dressing=false){
  const sleeve=cuffs[i];sleeve.visible=h.o.visible;
  if(!sleeve.visible)return;
  wrist.set(0,-.076,-.003).applyQuaternion(h.o.quaternion).add(h.o.position);
  // Keep the upper arms below the eye line even when the head rolls or turns.
  shoulderPose.set(h.side*(dressing?.40:.385),dressing?-.64:-.452,dressing?-.22:-.051);
  axis.copy(wrist).sub(shoulderPose);
  sleeve.position.copy(wrist);
  const length=axis.length();
  sleeve.quaternion.setFromUnitVectors(up,axis.divideScalar(Math.max(length,.001)));
  sleeve.scale.set(.94,length,.94);
 }

 // The closing collar and visor edge move into view only in the final beat.
 const dressingVisor=new T.Group();dressingVisor.name='eden-inner-visor-rim';cg.add(dressingVisor);
 b(dressingVisor,gunmetal,0,.148,-.315,.438,.049,.043);
 b(dressingVisor,accent,0,.123,-.309,.323,.012,.014);
 for(const side of [-1,1]){
  b(dressingVisor,suit,side*.210,.082,-.313,.043,.152,.040,0,0,side*.22);
  b(dressingVisor,gunmetal,side*.206,.014,-.316,.056,.042,.043);
  b(dressingVisor,black,side*.183,-.052,-.288,.081,.030,.030,0,side*.21,side*.3);
 }

 const rack=new T.Group();rack.name='eden-eva-suit-rack';root.add(rack);rack.position.set(position[0],0,position[1]);rack.rotation.y=2.42;
 const optionState={emblem:true,lights:true,wear:true};
 const helm=profile([[-.145,.003,.003,-.015],[-.139,.083,.086,-.016],[-.097,.126,.118,-.012],[-.038,.148,.143,-.016],[.045,.154,.147,-.027],[.101,.139,.127,-.025],[.145,.107,.101,-.019],[.167,.052,.059,-.014],[.174,.001,.001,-.012]]);
 const visorHull=curvedVisor();
 const helmetPickup=new T.Group();helmetPickup.name='eden-lifted-helmet';cg.add(helmetPickup);
 const browPlate=prism([[-.141,-.017],[-.089,.041],[-.031,.057],[.033,.057],[.091,.041],[.137,-.017],[.081,.002],[-.08,.002]],.035,.010);
 const cheekPlate=prism([[-.028,-.057],[.025,-.057],[.049,.021],[.055,.052],[.023,.050],[-.047,.001]],.046,.009);
 const shoulder=prism([[-.156,-.077],[.121,-.077],[.160,.019],[.104,.101],[-.068,.113],[-.153,.063]],.188,.019);
 const breast=prism([[-.154,-.095],[.109,-.077],[.158,.039],[.096,.113],[-.112,.105],[-.15,.06]],.072,.020);
 const fore=prism([[-.086,-.136],[.073,-.123],[.098,.091],[.057,.133],[-.057,.135],[-.088,.091]],.127,.019);
 b(rack,black,0,.078,0,1.16,.155,.67);b(rack,steel,0,.144,.04,1.14,.079,.60);b(rack,teal,0,.174,.349,.53,.022,.018);
 b(rack,gunmetal,0,1.076,-.26,.14,1.94,.137);b(rack,steel,0,2.048,-.19,1.00,.122,.16);
 // Two glass leaves retract into covered side pockets; their exposed
 // widths shrink as they slide, so no collision or clipping past the stand.
 const cabinet=new T.Group();cabinet.name='eden-eva-rack-glazing';rack.add(cabinet);
 const cabGlass=keep(new T.MeshPhysicalMaterial({color:0x9bd5e5,transparent:true,opacity:.145,roughness:.29,metalness:.03,clearcoat:.71,depthWrite:false,side:T.DoubleSide}));
 const service=C=>m(C,.42,.38,.07);
 const shellTrim=service(0x5f7889),sideTrim=service(0x304550),rackBolt=service(0x879ba6);
 const proofLamps=[m(0x8db6ce,.49,.07,.45),m(0xa6ecfe,.41,.13,.83)];
 const leaves=[-1,1].map(side=>{
  b(cabinet,shellTrim,side*.576,1.10,.307,.083,1.84,.151).name='eden-rack-door-pocket';
  b(cabinet,sideTrim,side*.523,1.101,.261,.033,1.79,.070);
  const led=b(cabinet,proofLamps[0],side*.535,1.109,.403,.016,1.55,.012);
  led.name='eden-rack-task-strip';
  for(const z of [-.172,.202])b(cabinet,rackBolt,side*.535,1.826,z,.127,.066,.094);
  const leaf=b(cabinet,cabGlass,side*.256,1.107,.419,.51,1.72,.016);
  leaf.name='eden-rack-glass-leaf';leaf.renderOrder=2;
  const seam=b(cabinet,shellTrim,side*.014,1.108,.434,.024,1.73,.019);
  seam.name='eden-rack-moving-seal';return {side,leaf,seam,led};
 });
 const statusFace=m(0x9feafa,.41,.13,.42);
 const statusMarks=[-.037,.037].map((x,i)=>{const a=b(cabinet,statusFace,x,1.98,.388,.058,.019,.013);a.name='eden-rack-status-mark-'+i;return a;});
 let cabinetOpen=0;
 function rackFrame({near=false,available=true,medical=true,active=true,dt=0,instant=false}={}){
  const cue=rackStatus({near,available,medical,active});
  const next=+!!(active&&near&&available&&medical);
  cabinetOpen=rackFalloff(cabinetOpen,next,dt,still||instant);
  statusFace.color.setHex(cue.color);
  if(statusFace.emissive)statusFace.emissive.setHex(cue.color);
  statusMarks.forEach((mark,i)=>{mark.visible=i<cue.signal;});
  for(const {side,leaf,seam,led} of leaves){
   const w=.510*(1-cabinetOpen),inner=.513-w;
   leaf.visible=seam.visible=w>.025;leaf.scale.x=Math.max(.001,w);
   leaf.position.x=side*(inner+w*.5);seam.position.x=side*(inner+.009);
   led.material=next?proofLamps[1]:proofLamps[0];
  }
  return cue;
 }
 rackFrame({instant:true});
 const mannequin=new T.Group();mannequin.name='eden-eva-gear';rack.add(mannequin);
 const mineral=m(0x39464d,.47,.44,.029), fabric=m(0x1b2530,.89,.036,.040), deep=m(0x12191e,.70,.18,.031);
 const corrosionShield=m(0x6a7475,.55,.49,.032);
 const weaveMap=tex(128,(g,n)=>{
  g.fillStyle='#777';g.fillRect(0,0,n,n);
  for(let y=0;y<n;y+=3)for(let x=0;x<n;x+=4){
   g.fillStyle=(x/4+y/3)%2?'#929292':'#666';g.fillRect(x+(y%2),y,2,1.4);
  }
  g.fillStyle='#b6b6b6';for(const x of [3,20,105,124])g.fillRect(x,0,1,n);
 });
 fabric.bumpMap=weaveMap;fabric.bumpScale=.0032;
 const flank=prism([[-.10,-.04],[.104,-.055],[.123,.06],[-.045,.102],[-.117,.027]],.065,.012);
 const greave=prism([[-.080,-.144],[.058,-.144],[.096,-.100],[.087,.130],[.042,.157],[-.046,.151],[-.097,.064]],.093,.015);
 const kneecap=prism([[-.050,-.041],[.048,-.041],[.073,.003],[.061,.042],[.021,.067],[-.025,.063],[-.070,.034],[-.071,-.011]],.052,.011);
 const bootSpat=prism([[-.086,-.043],[.082,-.043],[.102,-.019],[.083,.057],[.040,.08],[-.043,.08],[-.085,.055]],.114,.012);
 const neckSeal=prism([[-.095,-.024],[.10,-.024],[.104,.020],[.070,.051],[-.073,.051],[-.106,.02]],.12,.010);
 const stiffener=prism([[-.05,-.068],[.029,-.069],[.052,-.030],[.047,.063],[.010,.084],[-.046,.043]],.035,.007);
 const tasset=prism([[-.08,-.13],[.06,-.13],[.09,.025],[.057,.128],[-.083,.116]],.052,.014);
 const torso=profile([[1.02,.15,.112,-.018],[1.08,.211,.125,-.014],[1.16,.205,.152,-.013],[1.23,.222,.145,0],[1.32,.259,.162,.003],[1.43,.284,.162,.004],[1.52,.287,.145,-.003],[1.596,.208,.114,-.015],[1.640,.076,.073,0]]);
 const calf=profile([[-.224,.056,.067],[ -.181,.072,.076],[-.106,.084,.085],[ -.010,.097,.100],[.080,.100,.103],[.146,.092,.093],[.196,.083,.079]]);
 const thigh=profile([[-.186,.066,.080],[-.107,.090,.1],[0,.105,.118],[.094,.109,.115],[.158,.085,.097]]);
 const upperArm=profile([[-.159,.061,.064],[-.101,.074,.071],[.015,.082,.084],[.104,.094,.093],[.144,.071,.074]]);
 const shoulderTrim=prism([[-.134,-.029],[.098,-.040],[.143,.017],[.099,.052],[-.083,.058],[-.145,.026]],.076,.016);
 const belly=prism([[-.116,-.036],[.116,-.036],[.145,.014],[.101,.038],[-.104,.038],[-.141,.012]],.055,.013);
 const shield=prism([[-.228,-.077],[-.137,-.132],[.136,-.132],[.226,-.074],[.228,.052],[.166,.114],[-.167,.113],[-.228,.050]],.062,.019);
 const breastFlange=prism([[-.078,-.058],[.077,-.054],[.096,.021],[.055,.052],[-.062,.045],[-.097,.015]],.016,.005);
 const bucklePlate=prism([[-.080,-.030],[.08,-.030],[.087,.024],[.042,.044],[-.044,.044],[-.087,.024]],.044,.011);
 const jaw=prism([[-.083,-.036],[-.041,-.052],[.041,-.052],[.091,-.025],[.096,.036],[.057,.05],[-.053,.05],[-.095,.035]],.046,.012);
 const edgeAlloy=m(0x78838a,.36,.56,.05),insetAlloy=m(0x26343e,.58,.36,.04),darkElastomer=m(0x111921,.91,.08,.04);
 const servicePlaque=tex(256,(g,n)=>{
  g.fillStyle='#19242c';g.fillRect(0,0,n,n);g.strokeStyle='#6b858c';g.lineWidth=4;g.strokeRect(7,7,n-14,n-14);
  g.fillStyle='#d5e6e9';g.font='800 52px sans-serif';g.fillText('EVA',20,73,170);
  g.fillStyle='#dcaa71';g.font='700 24px monospace';g.fillText('EDEN / LIFE',21,117,209);
  g.fillStyle='#a5b7bf';g.font='700 48px monospace';g.fillText('07',21,209);
  for(let i=0;i<17;i++){g.fillStyle=i%4?'#7b9aa2':'#cdad7c';g.fillRect(111+i*6,151,1+i%3,63);}
 },true);
 const suitPlateMat=keep(new T.MeshBasicMaterial({map:servicePlaque,toneMapped:false}));
 const plateFace=keep(new T.PlaneGeometry(1,1));
 const flatBolt=keep(new T.CylinderGeometry(1,1,1,8));
 const helmetSealPath=new T.CatmullRomCurve3([
  [-.156,.027,.090],[-.137,.079,.160],[-.074,.095,.191],[0,.099,.201],[.074,.095,.191],[.137,.079,.160],[.156,.027,.090]
 ].map(v=>new T.Vector3(...v)));
 const helmetSeal=keep(new T.TubeGeometry(helmetSealPath,26,.0049,6,false));
 const templeCase=prism([[-.036,-.018],[-.015,-.029],[.024,-.027],[.038,-.012],[.035,.022],[.007,.029],[-.033,.021]],.023,.007);
 const intakeCover=prism([[-.076,-.023],[-.055,-.044],[.055,-.044],[.076,-.023],[.076,.023],[-.076,.023]],.022,.006);
 const headKit=new T.Group();headKit.name='eden-helmet-assembly';
 piece(headKit,helm,suit,0,0,0);
 piece(headKit,visorHull,visor,0,0,0,1.01,1,1).name='eden-curved-visor';
 piece(headKit,browPlate,suit,0,.086,.165,1.02,.92,.6);
 piece(headKit,helmetSeal,darkElastomer,0,0,0).name='eden-visor-gasket';
 piece(headKit,helmetSeal,edgeAlloy,0,.007,-.003,.98,.98,1);
 piece(headKit,intakeCover,insetAlloy,0,-.102,.154,.83,.62,.48).name='eden-helmet-intake-cover';
 piece(headKit,jaw,mineral,0,-.091,.139,1,1,1);
 for(let i=0;i<5;i++)b(headKit,deep,(i-2)*.027,-.091,.166,.013,.028,.008,0,0,(i-2)*-.033);
 for(const side of [-1,1]){
  piece(headKit,cheekPlate,suit,side*.123,-.071,.151,.93,1,.97,0,side*.34,side*.35);
  piece(headKit,cheekPlate,deep,side*.109,-.036,.180,.73,.60,.45,0,side*.35,side*.43);
  b(headKit,accent,side*.103,-.042,.195,.012,.040,.008,0,side*.36,side*.67);
  piece(headKit,tube,deep,side*.161,.023,-.01,.058,.031,.062,0,0,Math.PI/2);
  piece(headKit,tube,mineral,side*.177,.023,-.01,.043,.019,.047,0,0,Math.PI/2);
  piece(headKit,orb,deep,side*.188,.022,-.01,.007,.015,.015);
  const temple=piece(headKit,templeCase,edgeAlloy,side*.174,.046,.032,.8,.93,.6,0,side*Math.PI/2,0);
  temple.name='eden-eva-temple-'+side;
  for(let i=0;i<3;i++)b(headKit,darkElastomer,side*.193,.052-i*.010,.031,.004,.004,.029,side*.12);
  for(const dy of [-.013,.018])piece(headKit,flatBolt,insetAlloy,side*.191,.044+dy,.047,.004,.004,.004,0,0,Math.PI/2);
  // Recessed cheek gasket and a service screw, aligned to the visor edge.
  b(headKit,deep,side*.121,-.011,.185,.049,.008,.009,0,side*.27,-side*.28);
  piece(headKit,orb,corrosionShield,side*.137,-.074,.175,.006,.006,.004);
  for(let i=0;i<2;i++)b(headKit,deep,side*.121,-.097+i*.011,.172,.028,.005,.009,0,side*.31,side*.39);
 }
 const collarDent=prism([[-.046,-.016],[.038,-.014],[.046,.020],[.026,.041],[-.041,.033]],.019,.005);
 for(const side of [-1,1]){
  piece(headKit,collarDent,corrosionShield,side*.086,-.113,.142,.87,.81,.9,0,side*.49,side*.30);
  for(let i=0;i<3;i++)b(headKit,black,side*(.138+i*.012),.049,.101-i*.008,.006,.018,.004,0,side*.73,side*.48);
 }
 // Twin intake cartridges sit beneath the curved visor. The assembly
 // is cloned here so it stays identical in the rack and the fitting scene.
 const steelTurned=m(0x9caab2,.305,.77,.038);
 steelTurned.envMap=visorEnv;steelTurned.envMapIntensity=.88;
 const helmetFerrule=keep(new T.LatheGeometry([[0,-.013],[.024,-.013],[.029,-.007],[.029,.004],[.025,.009],[.021,.009],[.018,.005],[.018,0],[0,0]].map(v=>new T.Vector2(...v)),24));
 const inlet=keep(new T.CylinderGeometry(.018,.018,.006,24));
 const eyeGuard=prism([[-.095,.005],[-.074,-.005],[.073,-.005],[.095,.005],[.048,.019],[-.047,.019]],.015,.002);
 piece(headKit,eyeGuard,steelTurned,0,.097,.18,.98,.84,.86,-.12);
 for(const side of [-1,1]){
  const port=new T.Group();port.position.set(side*.071,-.091,.173);port.rotation.set(.095,.33*side,side*.18);headKit.add(port);
  piece(port,helmetFerrule,steelTurned,0,0,0,1,1,1,Math.PI/2).name='eden-respirator-inlet';
  piece(port,inlet,deep,0,0,.003,1,1,1,Math.PI/2);
  for(let i=-2;i<=2;i++)b(port,gunmetal,0,.0056*i,.007,.033-.004*Math.abs(i),.0025,.003,-.45);
 }
 // P-02: replaceable ceramic shrouds on the hard mounting points.
 const ceramicGuard=keep(new T.MeshPhysicalMaterial({
  color:0x465b42,metalness:.39,roughness:.65,clearcoat:.22,clearcoatRoughness:.44,
  map:scuffedShell,roughnessMap:finishMap,envMap:visorEnv,envMapIntensity:.54,
  emissive:0x1d2b1d,emissiveIntensity:.21
 }));
 const shroud=prism([[-.089,-.035],[-.056,-.073],[.026,-.068],[.081,-.014],[.086,.041],[.043,.076],[-.058,.061],[-.091,.028]],.047,.008);
 const cheekRail=prism([[-.023,-.067],[.002,-.071],[.036,-.007],[.041,.051],[.014,.069],[-.025,.046]],.029,.005);
 const lip=prism([[-.141,-.002],[-.112,.033],[-.067,.049],[.067,.049],[.112,.033],[.141,-.002],[.078,.011],[-.078,.011]],.032,.004);
 piece(headKit,lip,ceramicGuard,0,.082,.177,1,1,1,-.38).name='protocol-visor-baffle';
 for(const side of [-1,1]){
  piece(headKit,cheekRail,ceramicGuard,.148*side,.006,.136,.86,.98,.89,0,side*.71,-.34*side);
  piece(headKit,flatBolt,steelTurned,side*.152,.035,.16,.012,.013,.012,Math.PI/2,.27*side);
 }
 const opticPod=new T.Group();headKit.add(opticPod);opticPod.position.set(-.186,.042,.087);
 piece(opticPod,templeCase,darkElastomer,0,0,0,1.14,1.16,2);
 piece(opticPod,templeCase,ceramicGuard,0,.006,.004,1.09,.98,2.1);
 piece(opticPod,helmetFerrule,steelTurned,-.009,0,.028,.71,.64,.71,Math.PI/2);
 piece(opticPod,inlet,accent,-.009,0,.032,.48,.58,.48,Math.PI/2);
 const placedHead=headKit.clone(true);placedHead.position.set(0,1.861,.064);mannequin.add(placedHead);
 helmetPickup.add(headKit);

 piece(mannequin,torso,fabric,0,0,0).name='eden-contoured-undersuit';
 piece(mannequin,neckSeal,deep,0,1.644,.068,1.28,.97,1.04);
 piece(mannequin,neckSeal,mineral,0,1.667,.076,1.13,.53,1.03);
 const form16=rings=>host.EdenCasting.loft(T,keep,rings);
 host.EdenCasting.finishes(T,keep,'steel',[[edgeAlloy,.41],[gunmetal,.32],[suit,.24,false]]);
 const torso16=form16([[-.165,.069,0,-.036,.013],[-.142,.149,0,-.016,.031],[-.077,.206,0,0,.048],[.054,.253,0,.001,.052],[.124,.244,0,-.006,.047],[.184,.151,0,-.05,.026],[.19,.06,0,-.051,.012]]);
 const cup16=form16([[-.126,.013,0,-.019,.009],[-.1,.059,0,-.01,.021,.005],[-.048,.095,0,0,.04,.01],[.031,.126,0,0,.045,.014],[.09,.106,0,-.006,.036,.012],[.139,.061,0,-.037,.019,.005],[.15,.016,0,-.05,.009]]);
 const band16=form16([[-.045,.061,0,-.02,.007],[-.029,.13,0,0,.024,.004],[.009,.143,0,.007,.024,.009],[.03,.119,0,-.008,.015],[.039,.076,0,-.02,.009]]);
 for(const side of [-1,1]){
  piece(mannequin,cup16,suit,.137*side,1.416,.208,1,1,1,0,.33*side,-.23*side).name='eden-thorax-16';
  for(let i=0;i<3;i++){
   piece(mannequin,band16,i===1?edgeAlloy:suit,side*(.097+i*.007),1.17+.052*i,.184+i*.006,.72+i*.046,.95,.94,-.31,side*.39,side*.23);
  }
  const hose=new T.CatmullRomCurve3([[.058,1.50,.245],[.118,1.572,.208],[.232,1.61,.14],[.296,1.601,.06],[.287,1.53,-.01]].map(([x,y,z])=>new T.Vector3(x*side,y,z)));
  piece(mannequin,keep(new T.TubeGeometry(hose,28,.022,10)),darkElastomer,0,0,0);
  const seal=keep(new T.TorusGeometry(.022,.003,5,16));
  for(let i=1;i<12;i++){
   const t=i/13,p=hose.getPointAt(t);
   piece(mannequin,seal,i%4?gunmetal:mineral,p.x,p.y,p.z).quaternion.setFromUnitVectors(new T.Vector3(0,0,1),hose.getTangentAt(t));
  }
 }
 piece(mannequin,torso16,gunmetal,0,1.391,.164,1,1,1).name='eden-eva-main-chest';
 const chestYoke=prism([[-.130,-.012],[-.113,-.035],[.113,-.035],[.130,-.012],
  [.101,.018],[.060,.030],[-.060,.030],[-.101,.018]],.027,.007);
 const scalene=prism([[-.086,-.041],[-.069,-.064],[.052,-.059],[.084,-.026],[.073,.056],[.045,.066],[-.064,.057]],.026,.009);
 piece(mannequin,chestYoke,edgeAlloy,0,1.503,.200,1,1,1).name='eden-eva-chest-yoke';
 piece(mannequin,chestYoke,darkElastomer,0,1.493,.212,.75,.66,.40);
 for(const side of [-1,1]){
  const splint=piece(mannequin,scalene,darkElastomer,side*.319,1.538,.057,1,.80,1,0,side*.38,-side*.37);
  splint.name='eden-eva-shoulder-isolator-'+side;
  piece(mannequin,scalene,suit,side*.341,1.555,.084,.88,.72,.74,0,side*.37,-side*.38);
  piece(mannequin,scalene,edgeAlloy,side*.361,1.543,.104,.68,.39,.47,0,side*.37,-side*.38);
  for(const y of [1.476,1.501])piece(mannequin,flatBolt,insetAlloy,side*.204,y,.237,.008,.008,.008,Math.PI/2);
  b(mannequin,insetAlloy,side*.128,1.311,.190,.091,.029,.015,0,side*.11,-side*.16);
  for(let j=0;j<3;j++)b(mannequin,edgeAlloy,side*(.10+j*.020),1.308+j*.003,.200,.012,.007,.006,0,0,side*.16);
 }
 // 10. Floating shoulder articulation on a fixed clavicle mount.
 const spaulder10=prism([[-.109,-.022],[-.074,-.068],[.063,-.068],[.114,-.013],[.076,.046],[-.051,.059]],.09,.009);
 const guard10=prism([[-.095,.033],[-.059,-.035],[.058,-.044],[.09,.015],[.061,.039]],.025,.006);
 for(const side of [-1,1]){
  piece(mannequin,spaulder10,suit,side*.354,1.535,.123,1,1,1,0,side*.24,-side*.45).name='eden-10-pauldron';
  for(let j=0;j<3;j++){
   const x=side*(.376+.015*j),y=1.485-.049*j;
   piece(mannequin,guard10,j===1?mineral:suit,x,y,.149-.012*j,.94-.08*j,1,1,0,side*.32,-side*.28);
   piece(mannequin,flatBolt,edgeAlloy,x,y,.169-.012*j,.012,.009,.012,Math.PI/2);
  }
  b(mannequin,accent,side*.354,1.549,.179,.103,.012,.009,0,side*.24,-side*.45);
 }
 const smallPlate=piece(mannequin,plateFace,suitPlateMat,.147,1.420,.283,.061,.061,1,0,.33,-.045);
 smallPlate.name='eden-eva-service-id';
 const sealSeam=m(0x1d262b,.84,.05,.024);
 for(const side of [-1,1]){
  piece(mannequin,breastFlange,sealSeam,side*.112,1.367,.210,.87,.79,1,0,side*.16,-side*.22);
  piece(mannequin,breastFlange,corrosionShield,side*.113,1.371,.227,.80,.71,1,0,side*.16,-side*.22);
  for(let i=0;i<4;i++)b(mannequin,deep,side*(.071+i*.025),1.376-i*.006,.238,.017,.007,.006,0,side*.15,side*-.22);
 }
 for(let i=0;i<3;i++){
  piece(mannequin,belly,i===1?suit:mineral,0,1.262-i*.057,.153-i*.003,1.05-i*.14,.83,1);
  b(mannequin,deep,0,1.247-i*.057,.186-i*.004,.195-i*.021,.011,.015);
 }
 piece(mannequin,bucklePlate,mineral,0,1.036,.151);
 b(mannequin,black,0,1.055,.018,.435,.103,.25);
 b(mannequin,accent,0,1.038,.181,.076,.011,.007);
 b(mannequin,gunmetal,0,1.402,-.174,.361,.438,.194);
 b(mannequin,mineral,0,1.453,-.282,.282,.31,.052);
 for(let i=0;i<5;i++)b(mannequin,deep,0,1.541-i*.034,-.312,.226,.018,.013);
 const breathingPack=new T.Group();breathingPack.name='eden-eva-dual-flow-backpack';mannequin.add(breathingPack);
 const backShield=prism([[-.082,-.122],[.068,-.122],[.102,-.062],[.100,.071],[.067,.122],[-.067,.122],[-.103,.079],[-.103,-.063]],.031,.008);
 piece(breathingPack,backShield,suit,0,1.435,-.329,1,1.10,1);
 b(breathingPack,black,0,1.435,-.353,.103,.217,.024);
 for(const side of [-1,1]){
  b(breathingPack,edgeAlloy,side*.074,1.44,-.352,.027,.221,.038,0,0,side*.073);
  for(let i=0;i<5;i++){
   const y=1.35+i*.042;
   b(breathingPack,deep,side*.034,y,-.365,.037,.023,.013);
   b(breathingPack,accent,side*.035,y,-.373,.023,.010,.008);
  }
  for(const yy of [1.328,1.553])piece(breathingPack,orb,corrosionShield,side*.079,yy,-.377,.007,.007,.005);
 }
 // A pair of short braided hoses ties the life-support pack into the neck seal.
 const hoseM=m(0x27323a,.89,.12,.021);
 for(const side of [-1,1]){
  const way=new T.CatmullRomCurve3([[side*.107,1.574,-.271],[side*.151,1.641,-.196],[side*.137,1.666,-.091],[side*.110,1.656,.011]].map(p=>new T.Vector3(...p)));
  const h=piece(mannequin,keep(new T.TubeGeometry(way,12,.018,8,false)),hoseM,0,0,0);h.name='eden-neck-supply-'+side;
  piece(mannequin,tube,mineral,side*.113,1.657,.008,.024,.044,.024,-Math.PI/2);
 }
 const sealRing=keep(new T.TorusGeometry(.090,.008,5,14));
 for(const side of [-1,1]){
  b(mannequin,deep,side*.121,1.442,-.314,.038,.29,.020);
  b(mannequin,corrosionShield,side*.142,1.444,-.324,.015,.281,.012);
  for(const yy of [1.341,1.546])piece(mannequin,orb,corrosionShield,side*.127,yy,-.336,.009,.009,.005);
 }
 b(mannequin,deep,0,1.222,-.248,.186,.056,.055).name='eden-pack-service-cover';
 const badge=new T.Group();badge.name='eden-protocol-emblem';mannequin.add(badge);
 const emblemGeo=prism([[0,.032],[-.034,-.026],[.034,-.026]],.009,.002);
 piece(badge,emblemGeo,white,0,1.462,.268);
 piece(badge,emblemGeo,deep,0,1.462,.276,.55,.55,1);
 b(badge,white,0,1.423,.268,.057,.006,.008);
 piece(mannequin,tube,deep,0,1.704,.061,.123,.062,.109);

 for(const s of [-1,1]){
  piece(mannequin,shoulder,suit,s*.329,1.515,.008,.94,.85,1.06,0,s*.42,-s*.43);
  piece(mannequin,shoulderTrim,mineral,s*.346,1.464,.038,.97,.90,1.09,0,s*.42,-s*.58);
  piece(mannequin,upperArm,fabric,s*.350,1.356,.009,1,1,1,0,0,s*.18);
  piece(mannequin,flank,suit,s*.363,1.362,.077,.8,.71,1,0,s*.19,s*.47);
  piece(mannequin,orb,deep,s*.403,1.223,.022,.083,.085,.070);
  piece(mannequin,tube,mineral,s*.451,1.227,.019,.047,.034,.045,0,0,Math.PI/2);
  piece(mannequin,breast,suit,s*.142,1.465,.180,1,.87,1,0,s*.22,-s*.17);
  piece(mannequin,fore,suit,s*.431,1.077,.083,1,.88,1.10,0,s*.17,s*.105);
  piece(mannequin,fore,mineral,s*.435,1.070,.164,.73,.60,.30,0,s*.14,s*.105);
  piece(mannequin,flank,suit,s*.467,.907,.113,.62,.47,.68,0,s*.17,s*.22);
  for(let i=0;i<3;i++)b(mannequin,deep,s*(.432+i*.021),.879,.108,.015,.057,.042,0,0,s*.16);
  for(const [x,y,z] of [[.428,1.585,.139],[.336,1.500,.150],[.189,1.464,.272],[.061,1.434,.283],[.167,.498,.213],[.5,1.073,.143]]){
   piece(mannequin,orb,deep,s*x,y,z,.010,.010,.006);
   if(x<.25)piece(mannequin,orb,mineral,s*x,y,z+.004,.005,.005,.003);
  }
  piece(mannequin,flank,suit,s*.177,.529,.211,.68,.86,.55,0,s*.19,s*.19);
  for(const z of [.075,-.087])piece(mannequin,orb,deep,s*.47,1.526,z,.018,.018,.018);
  b(mannequin,accent,s*.448,1.083,.149,.032,.126,.015);
  piece(mannequin,orb,gunmetal,s*.46,.879,.073,.064,.089,.057);
  piece(mannequin,thigh,fabric,s*.158,.789,0,1,1,1,0,0,-s*.087);
  piece(mannequin,calf,fabric,s*.166,.434,-.007,1,1,1,0,0,s*.043);
  piece(mannequin,tasset,deep,s*.227,.806,-.030,.74,.72,.89,0,s*1.12,-s*.11);
  piece(mannequin,orb,deep,s*.161,.635,.019,.106,.094,.084);
  piece(mannequin,kneecap,suit,s*.169,.629,.131,1.13,.91,1,0,s*.14,s*.10);
  piece(mannequin,greave,suit,s*.173,.463,.104,1,1,1,0,s*.12,s*.026);
  // Rubber gaiter ribs are recessed between the hard shin and boot shell.
  for(let i=0;i<4;i++)b(mannequin,sealSeam,s*.17,.319+i*.017,.128,.156,.013,.142,0,s*.10);
  piece(mannequin,bootSpat,suit,s*.170,.289,.214,1,.70,1);
  b(mannequin,deep,s*.167,.277,.280,.106,.018,.014);
  for(let i=0;i<3;i++)b(mannequin,deep,s*(.168+.019*(i-1)),.242,.266,.008,.019,.012);
  b(mannequin,accent,s*.169,.477,.168,.042,.137,.018);
  b(mannequin,gunmetal,s*.169,.274,.086,.238,.165,.359);b(mannequin,black,s*.169,.183,.09,.251,.07,.371);
  piece(mannequin,flank,mineral,s*.357,1.531,.100,.85,.66,.82,0,s*.32,-s*.36);
  piece(mannequin,flank,mineral,s*.19,1.372,.192,1,.88,1,0,0,s*.41);
  piece(mannequin,flank,suit,s*.199,1.366,.224,.71,.67,.87,0,0,s*.43);
  b(mannequin,accent,s*.255,1.346,.273,.014,.078,.010,0,0,s*.4);
  piece(mannequin,tasset,suit,s*.178,.797,.163,.94,.91,.92,0,0,-s*.13);
  piece(mannequin,flank,mineral,s*.163,.610,.177,.64,.59,.79,0,0,s*.16);
  b(mannequin,deep,s*.166,.409,.172,.074,.189,.032,0,0,s*.06);
  b(mannequin,accent,s*.165,.411,.192,.022,.117,.012);
  b(mannequin,mineral,s*.169,.318,.24,.188,.048,.095);
  for(let i=0;i<3;i++)b(mannequin,fabric,s*.17,.204,.259-i*.080,.248,.041,.039);
  b(mannequin,deep,s*.235,1.052,.18,.12,.143,.126);
  b(mannequin,mineral,s*.232,1.056,.248,.074,.028,.018);
  // Distinct elbow and knee couplings bridge the undersuit and exterior plates.
  // Shields stop before the pivot; the pressure bellows remain exposed between them.
  for(const [joint,x,y,z,w] of [['elbow',.400,1.220,.065,.69],['knee',.164,.655,.064,1]]){
   const linkage=new T.Group();linkage.name='eden-eva-'+joint+'-coupling-'+s;
   linkage.position.set(s*x,y,z);mannequin.add(linkage);
   for(let j=0;j<4;j++){
    const breadth=(.125-.010*Math.abs(j-1.5))*w;
    b(linkage,j%2===0?darkElastomer:fabric,0,(j-1.5)*.021*w,.031*w,breadth,.013*w,.060*w).name='eden-eva-flex-bellows';
   }
   for(const direction of [-1,1]){
    const x=direction*.071*w;
    piece(linkage,flatBolt,insetAlloy,x,0,.027*w,.054*w,.025*w,.054*w,0,0,Math.PI/2).name='eden-eva-joint-pivot';
    piece(linkage,flatBolt,edgeAlloy,x+direction*.013*w,0,.027*w,.034*w,.008*w,.034*w,0,0,Math.PI/2);
    b(linkage,mineral,x-direction*.009*w,.038*w,.033*w,.027*w,.049*w,.033*w,0,0,-direction*.16);
   }
   const guard=piece(linkage,shoulderTrim,suit,0,.069*w,.094*w,.47*w,.62*w,.43*w,0,0,s*.10);
   guard.name='eden-eva-joint-rain-guard';
  }
  // Secondary shells and flexible seals bridge the hard plates at their joints.
  piece(mannequin,sealRing,fabric,s*.159,.650,.043,.93,.91,.80);
  piece(mannequin,sealRing,mineral,s*.398,1.223,.049,.84,.83,.68);
  piece(mannequin,stiffener,mineral,s*.226,.827,.188,.77,.94,.82,0,s*.22,s*.17);
  piece(mannequin,stiffener,deep,s*.224,.817,.202,.50,.70,.67,0,s*.29,s*.18);
  for(let i=0;i<3;i++){
   b(mannequin,deep,s*.179,.337-.020*i,.200,.086,.009,.012,0,s*.14,s*.10);
   b(mannequin,mineral,s*.373,1.283-i*.021,.081,.064,.008,.016,0,s*.24,s*.31);
  }
  for(const [x,y,z] of [[.352,1.561,.143],[.199,.862,.198],[.200,.565,.217],[.469,1.047,.204]]){
   piece(mannequin,orb,deep,s*x,y,z,.011,.011,.005);
   piece(mannequin,orb,corrosionShield,s*x,y,z+.004,.006,.006,.003);
  }

 }
 // Curved sewn harness, turned snap locks and separate armoured air lines.
 // Vary the width through the collar and recess the seams along the webbing.
 const webMat=m(0x373f42,.85,.08,.04);webMat.bumpMap=weaveMap;webMat.bumpScale=.0016;
 const tab=prism([[-.036,-.018],[-.027,-.029],[.03,-.029],[.038,-.015],[.035,.029],[-.036,.029]],.009,.003);
 const anchor=keep(new T.TorusGeometry(.026,.004,6,24));
 const gasket192=keep(new T.TorusGeometry(.014,.0024,5,20));
 const meshLine=(path,mat,r,n=18)=>piece(mannequin,keep(new T.TubeGeometry(path,n,r,6)),mat,0,0,0);
 for(const side of [-1,1]){
  const spline=new T.CatmullRomCurve3([[.198,1.079,.145],[.207,1.185,.177],[.227,1.328,.242],[.260,1.443,.232],[.276,1.562,.175],[.269,1.626,.059],[.249,1.602,-.065]].map(([x,y,z])=>new T.Vector3(x*side,y,z)));
  const verts=[],uv=[],faces=[],seams=[[],[]];
  for(let i=0;i<=24;i++){
   const t=i/24,o=spline.getPointAt(t),tangent=spline.getTangentAt(t);
   const v=new T.Vector3(1,0,0).addScaledVector(tangent,-tangent.x).normalize();
   const n=new T.Vector3().crossVectors(v,tangent);
   for(let j=0;j<=4;j++){
    const d=j*.5-1,pt=o.clone().addScaledVector(v,d*(.023+.005*t)).addScaledVector(n,.003*(1-d*d));
    verts.push(...pt.toArray());uv.push(j/4,t*3);
    if(j===0||j===4)seams[j/4].push(pt);
    if(i&&j){const k=i*5+j;faces.push(k-6,k-5,k,k-6,k,k-1);}
   }
  }
  const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces);geo.computeVertexNormals();
  piece(mannequin,geo,webMat,0,0,0).name='eden-shoulder-webbing';
  for(const seam of seams)meshLine(new T.CatmullRomCurve3(seam),mineral,.0019);
  for(const [x,y,z] of [[.22,1.274,.235],[.263,1.473,.232]]){
   piece(mannequin,tab,steelTurned,x*side,y,z,1,1,1,0,.19*side,-.17*side);
   piece(mannequin,tab,darkElastomer,x*side,y,z+.008,.79,.60,1,0,.19*side,-.17*side);
   b(mannequin,corrosionShield,x*side,y,z+.018,.062,.009,.009,0,.19*side,-.17*side);
  }
  // Protected coil from the belt to the torso's inlet.
  const path=new T.CatmullRomCurve3([[.078,1.057,.196],[.121,1.104,.227],[.167,1.185,.237],[.146,1.244,.238],[.070,1.307,.256],[.041,1.325,.256]].map(([x,y,z])=>new T.Vector3(x*side,y,z)));
  meshLine(path,darkElastomer,.013);
  for(let i=0;i<=20;i++){
   const t=i/20,p=path.getPointAt(t);
   piece(mannequin,gasket192,i%5?mineral:steelTurned,p.x,p.y,p.z).quaternion.setFromUnitVectors(new T.Vector3(0,0,1),path.getTangentAt(t));
  }
  for(const [x,y,z] of [[.078,1.055,.186],[.442,1.078,.201]]){
   piece(mannequin,helmetFerrule,steelTurned,side*x,y,z,1,1,1,Math.PI/2);
   piece(mannequin,anchor,gunmetal,side*x,y,z+.009);
   piece(mannequin,flatBolt,insetAlloy,side*x,y,z+.013,.012,.007,.012,Math.PI/2);
  }
 }
 const regulator=keep(new T.LatheGeometry([[0,-.022],[.044,-.022],[.059,-.012],[.064,.003],[.062,.021],[.055,.026],[.042,.026],[.039,.016],[0,.016]].map(v=>new T.Vector2(...v)),36));
 piece(mannequin,regulator,steelTurned,0,1.332,.235,1,1.35,1,Math.PI/2).name='eden-chest-regulator';
 piece(mannequin,inlet,deep,0,1.332,.258,2.19,1,2.19,Math.PI/2);
 for(let i=0;i<18;i++){
  const a=i*Math.PI/9;
  b(mannequin,i<4?accent:gunmetal,.05*Math.cos(a),1.332+.05*Math.sin(a),.271,.012,.005,.006,0,0,a);
 }
 for(let i=-3;i<=3;i++)b(mannequin,mineral,0,1.332+i*.009,.264,.063-.0033*i*i,.004,.006,-.4);
 // Offset sampling head leaves the opposite shoulder free for the pack hoses.
 const sampleHead=new T.Group();sampleHead.name='protocol-sampling-head';mannequin.add(sampleHead);
 sampleHead.position.set(-.368,1.57,.196);sampleHead.rotation.z=.28;
 piece(sampleHead,shroud,edgeAlloy,0,0,0,1.14,1.13,.97);
 piece(sampleHead,shroud,ceramicGuard,0,.003,.012);
 piece(sampleHead,helmetFerrule,steelTurned,-.021,.003,.043,1.53,1.22,1.53,Math.PI/2);
 piece(sampleHead,inlet,visor,-.021,.003,.051,1.64,.8,1.64,Math.PI/2);
 piece(sampleHead,inlet,accent,-.021,.003,.056,.72,1,.72,Math.PI/2);
 for(let j=0;j<4;j++)b(sampleHead,deep,.042,.034-j*.014,.039,.037,.006,.006);
 const shin=prism([[-.099,-.025],[-.047,-.053],[.068,-.052],[.099,-.024],[.102,.021],[.055,.046],[-.075,.046],[-.102,.011]],.032,.005);
 for(const side of [-1,1]){
  piece(mannequin,shroud,ceramicGuard,side*.149,1.414,.244,1.06,1.12,.52,0,side*.39,-side*.19);
  piece(mannequin,shroud,ceramicGuard,side*.174,.62,.207,.96,.89,.76,.08,.19*side,-.16*side);
  piece(mannequin,cheekRail,ceramicGuard,side*.414,1.097,.193,1.14,1.27,.68,.0,side*.21,side*.23);
  piece(mannequin,shin,ceramicGuard,side*.169,.263,.273,1.06,.92,1.01,-.19);
  for(let j=0;j<3;j++){
   piece(mannequin,shin,j===1?edgeAlloy:ceramicGuard,side*.169,.361+.057*j,.187-.007*j,.84,.59,.78,-.32,.16*side);
   b(mannequin,darkElastomer,side*.169+(j-1)*.067,.180,.281,.052,.054,.03);
  }
  for(const dx of [-.077,.077])piece(mannequin,flatBolt,steelTurned,side*.169+dx,.258,.294,.009,.007,.009,Math.PI/2);
  piece(mannequin,shroud,ceramicGuard,side*.094,1.395,-.34,.83,1.68,.74);
  for(let i=0;i<5;i++)b(mannequin,deep,side*.094,1.31+i*.026,-.363,.094,.009,.015,.15);
 }
 piece(mannequin,cheekRail,gunmetal,0,1.54,.242,.68,.83,.68);
 for(let j=0;j<4;j++)b(mannequin,accent,0,1.501+j*.022,.258,.026,.014,.006);
 // Merge repeated parts into static GPU batches; changing the palette still
 // changes shared materials, not textures or per-frame mesh allocations.
 const gearBatch=new Map(),instancePose=new T.Object3D();
 for(const child of [...mannequin.children]){
  if(!child.isMesh)continue;const key=child.geometry.id+':'+child.material.id;
  if(!gearBatch.has(key))gearBatch.set(key,[]);
  gearBatch.get(key).push(child);
 }
 for(const same of gearBatch.values()){
  if(same.length<2)continue;
  const mesh=keep(new T.InstancedMesh(same[0].geometry,same[0].material,same.length));
  mesh.frustumCulled=false;mannequin.add(mesh);
  if(same[0].name==='eden-thorax-16')mesh.name='eden-thorax-plates';
  if(same[0].name==='eden-10-pauldron')mesh.name='eden-10-pair';
  if(same[0].name.startsWith('eden-eva-shoulder-isolator-'))mesh.name='eden-eva-shoulder-isolators';
  same.forEach((prev,i)=>{instancePose.position.copy(prev.position);instancePose.scale.copy(prev.scale);instancePose.quaternion.copy(prev.quaternion);instancePose.updateMatrix();mesh.setMatrixAt(i,instancePose.matrix);mannequin.remove(prev);});
 }
 const recolor=(target,color)=>target.setHex(color).convertSRGBToLinear();
 // Pigments use manufacturing-like finishes, not gameplay modifiers.
 const finishByColor={
  pearl:[.48,.21,.38],graphite:[.60,.31,.25],red:[.46,.29,.43],amber:[.51,.27,.39],yellow:[.50,.24,.39],
  olive:[.63,.19,.23],cobalt:[.39,.38,.48],violet:[.47,.36,.46],rose:[.46,.24,.44],camo:[.69,.13,.19],
  grey:[.55,.44,.28],teal:[.42,.35,.47],ivory:[.61,.14,.26],frost:[.47,.26,.34],ceramic:[.62,.08,.28]
 };
 let chosen='graphite';
 const applyFinish=()=>{
  const worn=optionState.wear;
  // The added ceramic plates share the selected suit pigment and camouflage.
  // Retain a slightly darker ceramic finish without forcing olive on every color.
  ceramicGuard.color.copy(suit.color).multiplyScalar(.82);
  ceramicGuard.emissive.copy(suit.emissive).multiplyScalar(.32);
  ceramicGuard.map=chosen==='camo'?camoMap:worn?scuffedShell:paintedShell;
  ceramicGuard.roughness=worn?.68:.53;ceramicGuard.needsUpdate=true;
  suit.bumpMap=finishMap;suit.bumpScale=worn?.008:.002;
  const [rough,metal,coat]=finishByColor[chosen];
  suit.roughnessMap=worn?finishMap:null;suit.roughness=Math.min(.91,rough+(worn?.17:0));
  suit.metalness=metal;suit.clearcoat=coat*(worn?.68:1);suit.clearcoatRoughness=worn?.48:.29;
  suit.map=chosen==='camo'?camoMap:worn?scuffedShell:paintedShell;suit.needsUpdate=true;
 };
 function configure(next){
  for(const key of Object.keys(optionState))if(typeof next?.[key]==='boolean')optionState[key]=next[key];
  badge.visible=optionState.emblem;
  [mannequin,dressingVisor,helmetPickup].forEach(g=>g.traverse(p=>{if(p.material===accent)p.visible=optionState.lights;}));
  applyFinish();
 }
 function portrait(){
  const m=mannequin.clone(true);
  // r128 clone supports instance matrices; preserve the same painted materials.
  return m;
 }
 function tone(value){
  if(!Object.prototype.hasOwnProperty.call(colors,value))return false;
  chosen=value;recolor(suit.color,value==='camo'?0xe0dcc5:colors[value][1]);recolor(suit.emissive,colors[value][1]);accent.color.setHex(colors[value][2]);applyFinish();
  return true;
 }
 function reset(){
  mistPulse.value=0;alarmPanel('',0,true);dressingHands.visible=false;
  vapor.visible=medRead.visible=false;patient.visible=true;quilt16(6.42);dataPulse=-1;
  if(damageStage)landGlass(Infinity);
  paneStages.forEach((g,i)=>g.visible=i===0);
  fractureLines.forEach(f=>f.onset.visible=f.outer.visible=f.rim.visible=f.frost.visible=false);
  cap.visible=false;updateCanopyDrive();cap.position.set(0,0,34.71);cap.rotation.set(0,0,0);retained.visible=false;glazing.visible=true;handPair.visible=shards.visible=dressingVisor.visible=helmetPickup.visible=false;
 }
 hinges.visible=true;
 // Keep the hand in bed space through the grip, then release to the support.
 // Determine the vertical correction from the rendered skin, including fingertips.
 function drawQuilt16(h,t){
  const reach=slow((t-1.94)/.67),letGo=slow((t-3.78)/.23),back=slow((t-3.97)/.48);
  const squeeze=slow((t-2.6)/.27)*(1-letGo);
  const amount=reach*(1-back);
  if(!amount)return;
  articulate(h,.11+.51*squeeze,false,1,true);
  cg.getWorldQuaternion(base16);
  rot16.setFromEuler(angles16.set(-1.39-.095*squeeze,-.16-.24*slow((t-2.9)/.9),-.11));
  h.o.quaternion.slerp(base16.invert().multiply(rot16),amount);
  a16.copy(grab16);a16.z+=.076;a16.y+=.10+.12*(1-reach)+.135*letGo;
  cg.worldToLocal(a16);h.o.position.lerp(a16,amount);
 }
 function contact16(h,t){
  const reach=h.side>0?slow((t-2.37)/.24)*(1-slow((t-3.78)/.23)):0;
  h.o.updateWorldMatrix(true,true);
  let dy=-Infinity;
  h.o.traverseVisible(o=>{
   if(!o.isMesh)return;
   const pos=o.geometry.attributes.position;
   for(let i=0;i<pos.count;i++){
    a16.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
    dy=Math.max(dy,surface16(a16.x,a16.z)-a16.y);
   }
  });
  if(Number.isFinite(dy)){
   const shift=dy+.002;cg.getWorldQuaternion(base16).invert();
   a16.set(0,Math.max(0,shift)+Math.min(0,shift)*reach,0).applyQuaternion(base16);
   h.o.position.add(a16);
  }
 }
 function firstMovement(h,i,age,release){
  const right=h.side>0;
  // Positions relative to the bed remain steady during the initial head turns.
  const breath=.005*Math.sin((release?8.7+age:age)*1.78+i*.23);
  const reach=right?slow((age-5.43)/.93)*(1-slow((age-6.82)/1.07)):0;
  const twitch=slow((age-2.52-i*.31)/.36)*(1-slow((age-2.96-i*.31)/.45));
  const withdraw=release?slow(age/.70):0;
  a16.set(h.side*(.252-.087*reach),1.165+breath+.258*reach+.013*twitch,34.853+.094*reach);
  cg.worldToLocal(a16);h.o.position.lerp(a16,1-withdraw);
  cg.getWorldQuaternion(base16).invert();
  rot16.setFromEuler(angles16.set(-.83+.69*reach,h.side*(.11-.58*reach),h.side*(.21+.065*twitch-.33*reach)));
  h.o.quaternion.slerp(base16.multiply(rot16),1-withdraw);
  for(const [n,f] of h.fingers.entries()){
   const t=age-(f.thumb?.17:n*.059);
   const curl=slow((t-5.98)/.39)*(1-slow((t-6.50)/.52));
   const flex=(right?.54:.06)*curl+.19*twitch*(n+1)/5;
   f.pivot.rotation.x-=flex*(f.thumb?.62:1);
   f.tips.rotation.x-=flex*.91;
   f.pivot.rotation.z+=f.spread*.56*reach*(1-curl);
  }
  limitFist(h,0);
 }
 function wakeFrame(seq){
  const {stage,age}=seq,calm=seq.calm===true,waiting=stage==='alarm',hit=stage==='hit',gettingOut=stage==='exit';
  const damage=seq.damageAge??(hit?age:-1),holes=contacts.filter(beat=>damage>=beat.opening).length;
  mistPulse.value=calm&&stage==='waking'&&!still?
   .87*slow((age-.9)/.66)*(1-slow((age-1.6)/1.57))+
   slow((age-4.1)/.78)*(1-slow((age-4.9)/1.64)):0;
  alarmPanel(stage,age,calm);
  cap.visible=true;glazing.visible=true;retained.visible=false;lamp.visible=waiting||hit||stage==='unlatch';
  paneStages.forEach((g,i)=>g.visible=i===holes);
  for(const [i,lines] of fractureLines.entries()){
   lines.onset.visible=damage>=contacts[i].at&&damage<contacts[i].opening;
   if(lines.onset.visible){
    const beat=contacts[i];
    const spread=still?1:slow((damage-beat.at)/(beat.opening-beat.at));
    lines.onset.geometry.setDrawRange(0,Math.max(4,2*Math.ceil(24*spread)));
   }
   lines.frost.visible=holes>i;
   lines.outer.visible=lines.rim.visible=holes>i;
  }
  // Release only follows a separate action. The grips travel with the lid.
  const lidProgress=gettingOut?slow((age-.72)/1.66):0;
  const settle=gettingOut?slow((age-2.27)/.25)*(1-slow((age-2.53)/.28)):0;
  const maxLift=calm?.80:1.24;
  const raised=gettingOut?(still?maxLift:maxLift*lidProgress+.020*settle):0;
  cap.rotation.x=raised;
  // Hold the original rear hinge point fixed while the front edge rises.
  cap.position.y=1.589*(1-Math.cos(raised))+1.31*Math.sin(raised);
  cap.position.z=34.71+1.31*(1-Math.cos(raised))-1.589*Math.sin(raised);
  cap.rotation.z=!still&&stage==='opening'?slow((age-.58)/.72)*(1-slow((age-1.85)/.62))*.014 + Math.sin(age*18)*slow((age-1.6)/.13)*(1-slow((age-1.73)/.20))*.002:0;
  cap.updateWorldMatrix(true,true);cg.updateWorldMatrix(true,false);updateCanopyDrive();
  medRead.visible=calm&&stage==='waking'&&age>.69;
  if(medRead.visible)readVitals(seq.elapsed??age);
  vapor.visible=calm&&gettingOut&&!still&&age>.85&&age<2.78;
  if(vapor.visible)vaporM.uniforms.time.value=age-.85;
  patient.visible=true;
  quilt16(gettingOut?(still?(age>=3.12?6.42:0):age):0);
  handPair.visible=!still&&(stage==='opening'||hit||gettingOut||calm&&stage==='waking');
  if(holes){if(holes!==damageStage){damageStage=holes;grounded=false;}landGlass(still?Infinity:damage);}
  shards.visible=!still&&holes>0&&damage<2.58;
  if(shards.visible)for(const f of fragments){
   const {o,x,z,vx,vz,duration,radius,angle,origin,floorY,landing}=f,sh=damage-origin.opening,p=clamp(sh/duration);
   o.visible=sh>=0&&p<1;
   if(!o.visible)continue;
   const drift=p*(2-p),rim=Math.sin(Math.PI*p),settle=slow((p-.64)/.36),ground=p>.71;
   const fall=ground?.035*Math.sin(Math.PI*(p-.71)/.29)*(1-p):lid(origin.x,origin.z)*(1-(p/.71)**2);
   o.position.set(mix(origin.x+vx*.86,x,drift)+vx*rim*(1-settle),floorY+fall,mix(34.71+origin.z+vz*.62,z,drift));
   o.rotation.set(...[-1.1+angle*.18+sh*(4+Math.sin(angle)*5),sh*7,angle+sh*Math.cos(angle)*8].map((v,i)=>mix(v,landing[i],settle)));
   o.scale.set(radius*mix(1,.91,settle),radius*mix(.73+.16*Math.cos(angle),.95,settle),radius*mix(1,.58,settle));
  }
  for(const [i,h] of pair.entries()){
   const handedBeat=contacts[i===0?1:0];
   const grab=stage==='opening'?slow((age-(i===0?.12:.29))/.94)*(1-slow((age-1.93)/.88)):
    gettingOut?slow((age-(i===0?.10:.20))/.53)*(1-slow((age-(i===0?1.54:1.55))/.45)):0;
   articulate(h,hit?.94:gettingOut?.18+.67*grab:.14+.62*grab,false,1,true);
   const contactBeat=(start,reach,hold,back)=>slow((age-start)/reach)*(1-slow((age-start-reach-hold)/back));
   const impact=hit?contactBeat(handedBeat.at-.18,.18,.029,.31):0;
   const wind=hit?contactBeat(handedBeat.at-.47,.21,.03,.19):0;
   const push=stage==='opening'?slow((age-(h.side<0?.06:.22))/1.18)*(1-slow((age-1.80)/1.20)):0;
   const brace=gettingOut?slow((age-2.15)/.65)*(1-slow((age-3.68)/1.54)):0;
   h.o.position.set(h.side*(.225+brace*.138-wind*.018),-.46+push*.54+impact*.53-wind*.07-brace*.17,-.49-push*.37+wind*.15-impact*.32-brace*.17);
   h.o.rotation.set(-.31-.82*push-1.10*impact-.24*wind-.48*brace,h.side*(.14-.21*push),h.side*(.12+.32*brace));
   h.o.visible=stage==='opening'||gettingOut||impact>0||wind>0||calm&&stage==='waking';
   if(!still&&calm&&(stage==='waking'||gettingOut&&age<.70)){
    firstMovement(h,i,age,gettingOut);
   }
   if(hit&&impact>0){
    contact.set(handedBeat.x,lid(handedBeat.x,handedBeat.z),handedBeat.z);cap.localToWorld(contact);cg.worldToLocal(contact);
    contact.sub(wrist.set(0,.053,-.040).applyQuaternion(h.o.quaternion));
    h.o.position.lerp(contact,clamp(impact*1.35));
   }
   if(hit&&(impact>0||wind>0))limitFist(h,impact);
   if(grab>0){
    pullGrips[i].getWorldPosition(contact);
    cg.worldToLocal(contact);
    h.o.rotation.x=mix(h.o.rotation.x,-1.08,grab);
    contact.sub(wrist.set(0,.067,-.026).applyQuaternion(h.o.quaternion));
    h.o.position.lerp(contact,grab);
   }
   if(gettingOut&&age>=2.16&&age<4.52){
    const support=slow((age-(i===0?2.16:2.31))/.52)*(1-slow((age-(i===0?3.77:3.58))/.71));
    if(support>0){
     h.o.rotation.x=mix(h.o.rotation.x,-1.28,support);
     h.o.rotation.y=mix(h.o.rotation.y,h.side*-.26,support);
     risePads[i].getWorldPosition(contact);contact.y+=.061;cg.worldToLocal(contact);
     contact.sub(wrist.set(0,.018,-.029).applyQuaternion(h.o.quaternion));
     h.o.position.lerp(contact,support);
    }
   }
   if(gettingOut&&age>4.8){h.o.position.y-=.40*slow((age-4.8)/1.2);h.o.visible=age<6.12;}
   if(gettingOut&&i===1&&!still)drawQuilt16(h,age);
   if(gettingOut&&age>=4.63)h.o.visible=false;
   if(handPair.visible&&h.o.visible)contact16(h,gettingOut?age:0);
   wristSleeve(h,i);
   if(handPair.visible&&h.o.visible&&calm&&(stage==='waking'||gettingOut&&age<.70)){
    // Sample below the cloth as well as under the fingertips while lying down.
    let lift=0;
    for(const t of [.06,.16,.27,.38]){
     a16.copy(wrist).lerp(shoulderPose,t);cg.localToWorld(a16);
     for(const dx of [-.042,0,.042]){
      const pad=(dx===0?.071:.054)+.017*t;
      lift=Math.max(lift,(surface16(a16.x+dx,a16.z)+pad-a16.y)/(1-t));
     }
    }
    if(lift>0){
     cg.getWorldQuaternion(base16).invert();a16.set(0,Math.min(.103,lift),0).applyQuaternion(base16);
     h.o.position.add(a16);wristSleeve(h,i);
    }
   }
  }
 }
 // This rig is only for dressing. Local +Z is the dorsal side facing
 // the lens; with fingers up, thumbs point inboard on both hands.
 const dressingHands=new T.Group();dressingHands.name='eden-dress-anatomical';dressingHands.visible=false;cg.add(dressingHands);
 const dressRubber=m(0x29323d,.93,.025,.02),medicalRubber=m(0x69717a,.91,.025,.018);
 // Keep stitch and pad contours in the surface, not another shell that could
 // cut through the hand when knuckles bend.
 const dressKnit=tex(128,(g,n)=>{
  g.fillStyle='#777b7e';g.fillRect(0,0,n,n);
  for(let i=0;i<n;i+=4){g.fillStyle=i%8?'#898b8e':'#63676c';g.fillRect(0,i,n,1);g.fillRect(i,0,1,n);}
  for(let u=0;u<4;u++){
   const x=u*32+4;
   g.strokeStyle='#4b4d51';g.lineWidth=2;g.strokeRect(x,32,24,61);
   g.fillStyle='#a5a6a6';for(let j=35;j<92;j+=7){g.fillRect(x+2,j,2,2);g.fillRect(x+20,j,2,2);}
   g.fillStyle='#5e626a';g.fillRect(x+5,57,14,9);
  }
 },true);
 for(const material of [dressRubber,medicalRubber]){
  material.map=dressKnit;material.bumpMap=dressKnit;material.bumpScale=.0024;
 }
 const dressSleeveGeo=profile([[-1,.092,.081],[-.65,.093,.076],[-.40,.083,.061],[-.17,.071,.055],[0,.057,.046]],16);
 const dressArm=new T.Vector3(),dressPalm=new T.Vector3(),dressShoulder=new T.Vector3();
 const cuffPoint=new T.Vector3(),grabPoint=new T.Vector3(),otherRotation=new T.Quaternion(),otherEuler=new T.Euler();
 // In palm coordinates, the fitting edge rolls over the fingers, palm
 // and wrist without ever rendering overlapping inner and outer hands.
 function gloveSurface(base,state,trim=false){
  const material=keep(base.clone());
  const tint=new T.Color(trim?0x727d86:0x626e77);
  material.onBeforeCompile=shader=>{
   shader.uniforms.gloveLocal=state.local;
   shader.uniforms.gloveEdge=state.edge;
   shader.uniforms.gloveDye=state.dye;
   shader.uniforms.gloveBacking={value:tint};
   shader.vertexShader='uniform mat4 gloveLocal; varying vec3 gloveCoord;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
    'gloveCoord=(gloveLocal*modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
   shader.fragmentShader='uniform float gloveEdge; uniform vec3 gloveDye; uniform vec3 gloveBacking; varying vec3 gloveCoord;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float hem=gloveCoord.y-gloveEdge-gloveCoord.x*0.09;
    float fitted=smoothstep(-.007,.007,hem);
    float seam=(1.-smoothstep(.004,.012,abs(hem-.016)))*smoothstep(-.165,-.139,gloveEdge)*(1.-smoothstep(.143,.158,gloveEdge));
    diffuseColor.rgb=mix(gloveBacking*vec3(.82,.87,.94),diffuseColor.rgb*gloveDye*2.7,fitted);
    diffuseColor.rgb+=seam*vec3(.24,.26,.27);
   `);
  };
  material.customProgramCacheKey=()=> 'eden-slide-glove-121';
  return material;
 }
 // This edge is attached to the receiving left palm only. The existing
 // single hand surface supplies the underlying texture; no double skin shell.
 const rolledWelting=keep(new T.TorusGeometry(1,.071,7,24));
 const weltRubber=m(0x344452,.73,.11,.06);
 const gloveNeutral=new T.Color(0x586371);
 const knuckleCap=prism([[-.010,-.014],[.010,-.014],[.012,.003],[.008,.012],[-.006,.014],[-.011,.005]],.005,.0015);
 const dorsalGuard=prism([[-.039,-.022],[-.032,-.039],[.028,-.039],[.043,-.021],[.047,.021],[.015,.032],[-.042,.028]],.009,.003);
 const dressHands=[-1,1].map(side=>{
  const palm=new T.Group(),sleeve=new T.Group();
  palm.name=side<0?'eden-dress-left':'eden-dress-right';
  palm.userData.side=side;dressingHands.add(palm,sleeve);
  const fit={local:{value:new T.Matrix4()},edge:{value:.167},dye:{value:new T.Color()}};
  const flexible=gloveSurface(dressRubber,fit),trimmed=gloveSurface(medArmor,fit,true);
  const surface=piece(palm,orb,flexible,0,.005,0,.065,.067,.034);
  const cuff=piece(palm,orb,trimmed,0,-.077,0,.069,.081,.047);
  const stripe=b(palm,accent,0,-.101,.045,.040,.007,.004);
  const forearm=piece(sleeve,dressSleeveGeo,pressureCloth,0,0,0);
  forearm.name=side<0?'eden-left-pressure-sleeve':'eden-right-pressure-sleeve';
  const joint=new T.Group();joint.name='eden-cuff-sleeve-seat-'+side;palm.add(joint);
  const seal=piece(joint,tube,gloveFabric,0,-.139,0,.132,.070,.103);
  seal.name='eden-sleeve-cuff-seal';
  const catchplate=b(joint,suit,side*.038,-.135,.045,.045,.066,.023);
  catchplate.name='eden-sleeve-clasp';
  const slider=b(joint,accent,side*.041,-.137,.057,.024,.021,.005);
  slider.name='eden-sleeve-lock';
  const ring=side<0?piece(palm,rolledWelting,weltRubber,0,0,0,1,1,1,Math.PI/2):null;
  if(ring){ring.name='eden-left-glove-rolled-lip';ring.visible=false;}
  const fingers=[];
  const shell=piece(palm,dorsalGuard,suit,0,.004,.031,1,1,1,-.04,0,side*.08);
  shell.name='eden-dress-shell';
  for(let n=0;n<5;n++){
   const thumb=n===4,pivot=new T.Group(),tip=new T.Group();
   const len=thumb?.063:[.084,.092,.084,.067][n];
   const r=thumb?.016:[.0143,.0142,.0135,.012][n];
   pivot.name=thumb?'eden-dress-thumb':'eden-dress-finger';
   pivot.position.set(thumb?-side*.047:side*((n-1.5)*.029),thumb?-.020:.046,thumb?-.012:.001);
   palm.add(pivot);pivot.add(tip);tip.position.y=len*.51;
   const a=piece(pivot,orb,flexible,0,len*.28,0,r,len*.405,r*.91);
   const b=piece(tip,orb,flexible,0,len*.23,-.002,r*.82,len*.34,r*.76);
   const cap=piece(pivot,knuckleCap,suit,0,len*.26,r*.83,1,1,1,-.06,0,.045*side);
   cap.name='eden-jointed-finger-cap';
   fingers.push({pivot,tip,a,b,thumb,n,hinge:len*.51,cap});
  }
  return {side,palm,sleeve,surface,cuff,stripe,forearm,fingers,fit,ring,joint,catchplate,slider,shell};
 });
 const dressLeft=[[0,-.27,-.67,-.50,-.22,.14,-.12],[.09,-.18,-.34,-.53,-.42,.12,-.18],
  [.18,-.115,-.238,-.53,-.51,.10,-.31],[.29,-.162,-.253,-.53,-.42,.11,-.26],
  [.36,-.22,-.32,-.53,-.38,.05,-.10],[.44,-.064,-.332,-.49,-.50,.19,-.45],
  [.52,-.092,-.325,-.49,-.47,.15,-.37],[.62,-.23,-.40,-.54,-.54,.18,-.13],
  [.73,-.215,-.112,-.44,-.48,.16,-.19],[.80,-.202,.065,-.41,-.49,.20,-.11],
  [.88,-.218,-.285,-.49,-.25,.12,-.12],[.965,-.219,-.303,-.51,-.25,.10,-.15],[1,-.28,-.73,-.54,-.48,.12,-.15]];
 const dressRight=dressLeft.map(f=>[f[0],-f[1],f[2],f[3],f[4],-f[5],-f[6]]);
 dressRight.splice(1,7,[.09,.24,-.43,-.54,-.45,-.08,.12],[.18,.065,-.326,-.49,-.49,-.18,.47],
  [.25,.087,-.306,-.49,-.47,-.15,.42],[.36,.222,-.32,-.53,-.34,-.08,.20],
  [.44,.113,-.229,-.53,-.46,-.08,.30],[.53,.152,-.248,-.53,-.42,-.11,.22],[.62,.23,-.40,-.54,-.54,-.18,.13]);
 const stageBlend=(t,begin,finish)=>slow((t-begin)/(finish-begin));
 // The shell never intersects the player's eye: cut to black while it
 // is still in front of the near plane, then let the display power up.
 const liftHelmet=[
  [.609,0,-.655,-.91,-.26,.34,.12],
  [.665,0,-.425,-.76,-.28,.22,.07],
  [.719,0,-.238,-.61,-.19,.13,.025],
  [.771,0,-.126,-.494,-.055,.042,0],
  [.826,0,-.052,-.427,.059,0,0],
  [.851,0,-.008,-.400,.077,0,0]
 ];
 const liftGrip=new T.Vector3(),liftFinger=new T.Vector3();
 const padTravel=new T.Vector3(),inverseKnuckle=new T.Quaternion();
 function pickupPose(t){
  helmetPickup.visible=!still&&t>=liftHelmet[0][0]&&t<helmetTransfer;
  if(!helmetPickup.visible)return 0;
  const [x,y,z,rx,ry,rz]=posePath(t,liftHelmet);
  helmetPickup.position.set(x,y,z);helmetPickup.rotation.set(rx,ry,rz,'YXZ');
  return stageBlend(t,.606,.674);
 }
 function dressFraming(t){
  // Apply one camera-space framing transform to the two hands and sleeves,
  // not to the world, camera, or helmet. Taper out at the helmet grip,
  // where physical contact has priority.
  const tan=Math.tan((Number(camera.fov)||73)*Math.PI/360);
  const a=Math.max(.35,Number(camera.aspect)||1.7);
  const portrait=1-slow((a-.47)/.56),narrow=1-slow((tan-.51)/.22);
  const amount=Math.max(portrait,narrow*.80)*(1-stageBlend(t,.565,.609));
  dressingHands.scale.set(1-.38*amount,1,1);
  dressingHands.position.set(0,.154*amount,-.205*amount);
 }
 function dressFrame(t,comfort=false){
  handPair.visible=false;shards.visible=false;dressingVisor.visible=false;
  const helmetGrip=comfort?(helmetPickup.visible=false,0):pickupPose(t);
  dressingHands.visible=!comfort&&!still&&t<.977;
  if(!dressingHands.visible)return;
  dressFraming(t);
  for(const h of dressHands){
   const left=h.side<0;
   const [x,y,z,rx,ry,rz]=posePath(t,left?dressLeft:dressRight);
   h.palm.position.set(x,y,z);h.palm.rotation.set(rx,ry,rz,'YXZ');
   const pull=left?stageBlend(t,.35,.431)*(1-stageBlend(t,.517,.605)):
    stageBlend(t,.106,.177)*(1-stageBlend(t,.256,.348));
   if(pull>0){
    const [ox,oy,oz,op,oyaw,oroll]=posePath(t,left?dressRight:dressLeft);
    otherRotation.setFromEuler(otherEuler.set(op,oyaw,oroll,'YXZ'));
    const seat=left?stageBlend(t,.402,.531):stageBlend(t,.144,.271);
    // Pull against the outside edge of the receiving cuff. On the left
    // fitting this keeps the opposite knuckles outside the dorsal shell.
    // The later right fitting uses its own offset and remains independent.
    const leftReceiving=!left;
    cuffPoint.set(h.side*(leftReceiving?.061:.045),mix(leftReceiving?.104:.115,-.112,seat),
     leftReceiving?mix(.062,.077,seat):.040).applyQuaternion(otherRotation);
    cuffPoint.x+=ox;cuffPoint.y+=oy;cuffPoint.z+=oz;
    grabPoint.set(-h.side*.021,.091,leftReceiving?-.022:-.033).applyQuaternion(h.palm.quaternion);
    h.palm.position.lerp(cuffPoint.sub(grabPoint),pull*.97);
   }
   const flexT=t-(left?0:.012);
   const cover=left?stageBlend(t,.144,.271):stageBlend(t,.402,.531);
   const fitted=cover>=1;
   h.fit.edge.value=mix(.167,-.172,cover);
   // Fasten plates as the fabric crosses each joint without changing grasp points.
   const seatPlate=(mesh,arrival)=>{
    const press=slow((cover-arrival)/.115);
    mesh.visible=press>.001;
    mesh.scale.y=Math.max(.001,press);mesh.scale.z=.66+.34*press;
   };
   seatPlate(h.shell,.526);
   for(const finger of h.fingers)seatPlate(finger.cap,finger.thumb?.50:.311+finger.n*.009);
   if(h.ring){
    const roll=cover>.14&&cover<.995;
    h.ring.visible=roll;
    if(roll){
     const y=mix(.133,-.142,cover),knuckle=slow(1-Math.abs(y-.044)/.092);
     h.ring.position.set(.007*(1-cover),y,.006-.011*knuckle);
     h.ring.rotation.set(Math.PI/2,0,.09);
     // The aperture changes through the actual hand cross-section.
     // Stretch across knuckles, then settle around the narrower wrist.
     const wrist=slow((-y-.044)/.09);
     h.ring.scale.set(.076+.014*knuckle-.005*wrist,.059+.007*knuckle+.002*wrist,.055);
    }
   }
   h.fit.dye.value.copy(suit.color).lerp(gloveNeutral,.29);
   if(helmetGrip>0){
    // Put the palms where they'll meet the outer grips rather than
    // drawing hands over the visor or through the front face.
    liftGrip.set(h.side*.197,-.072,.026).applyQuaternion(helmetPickup.quaternion).add(helmetPickup.position);
    h.palm.rotation.x=mix(h.palm.rotation.x,-.55,helmetGrip);
    h.palm.rotation.y=mix(h.palm.rotation.y,-h.side*.58,helmetGrip);
    liftFinger.set(0,.052,.001).applyQuaternion(h.palm.quaternion);
    h.palm.position.lerp(liftGrip.sub(liftFinger),helmetGrip);
   }
   h.stripe.visible=fitted&&optionState.lights;
   h.forearm.material=pressureCloth;
   const latch=left?stageBlend(t,.264,.316):stageBlend(t,.517,.561);
   h.joint.visible=latch>0;
   h.catchplate.rotation.x=-(1-latch)*.85;
   h.slider.position.y=-.152+.015*latch;
   h.slider.visible=latch>.96&&optionState.lights;
   h.palm.userData.gloveCoverage=cover;
   h.palm.userData.glove=fitted?chosen:'medical';
   // The newly fitted right hand does a brief individual closure test
   // before grabbing the helmet; its thumb settles after the four fingers.
   const rightProof=left?0:stageBlend(t,.533,.588)*(1-stageBlend(t,.599,.630));
   h.palm.rotation.z+=rightProof*(left?0:.19);
   for(const f of h.fingers){
    const offset=f.thumb?.014:(3-f.n)*.004;
    const start=flexT-offset;
    const flex=stageBlend(start,.875,.914)*(1-stageBlend(start,.932,.967));
    const trial=rightProof*(f.thumb?stageBlend(t,.562,.596)*.66:[.79,.87,.91,.94][f.n]*stageBlend(t,.515+f.n*.008,.565+f.n*.009));
    const curl=Math.min(1,.075+.68*pull+.86*flex+.60*helmetGrip+trial);
    f.pivot.rotation.set(-curl*(f.thumb?.67:1.28),f.thumb?-h.side*trial*.37:0,
      f.thumb?h.side*(.70-.46*curl):h.side*(f.n-1.28)*(.117-.067*curl));
    f.tip.rotation.x=-curl*(f.thumb?.34:1.02);
    // Compression of the segmented glove over a closed palm: move the
    // distal pad away from the palm envelope, not the whole phalanx root.
    const recoil=f.thumb?.005+slow(curl)*.005:slow((curl-.31)/.36)*.009;
    padTravel.set(f.thumb?-h.side*.003:0,0,-recoil).applyQuaternion(inverseKnuckle.copy(f.pivot.quaternion).invert());
    f.tip.position.set(padTravel.x,f.hinge+padTravel.y,padTravel.z);
    f.a.material=f.b.material=h.surface.material;
   }
   h.palm.updateWorldMatrix(true,false);h.fit.local.value.copy(h.palm.matrixWorld).invert();
   dressPalm.set(0,-.145,0).applyQuaternion(h.palm.quaternion).add(h.palm.position);
   dressShoulder.set(h.side*.328,-.592,-.12);
   dressArm.copy(dressPalm).sub(dressShoulder);
   h.sleeve.position.copy(dressPalm);
   h.sleeve.scale.y=dressArm.length();
   h.sleeve.quaternion.setFromUnitVectors(up,dressArm.normalize());
  }
 }

 // These sleeves sit just inside the bottom corners in normal exploration.
 // They share the suit's painted alloy and the existing colour/lighting controls.
 const fieldArms=new T.Group();fieldArms.name='eden-first-person-gauntlets';fieldArms.visible=false;cg.add(fieldArms);
 const arc=[[-.062,-.148],[.063,-.143],[.083,-.059],[.070,.121],[.037,.159],[-.045,.147],[-.076,.103],[-.081,-.083]];
 const bevelArmor=(outline,depth,bevel)=>{
  const section=new T.Shape();
  const first=outline[0].map((v,i)=>(v+outline[outline.length-1][i])*.5);
  section.moveTo(...first);
  for(const [i,[x,y]] of outline.entries()){
   const [nx,ny]=outline[(i+1)%outline.length];section.quadraticCurveTo(x,y,(x+nx)*.5,(y+ny)*.5);
  }
  section.closePath();
  const geo=keep(new T.ExtrudeGeometry(section,{depth,steps:1,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:5}).translate(0,0,-depth*.5));
  const pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+pos.getX(i)/.19,.5+pos.getY(i)/.34);
  return geo;
 };
 const cheek=form16([[-.153,.036,0,-.011,.012],[-.14,.067,0,-.008,.023,.005],[-.07,.086,0,-.005,.034,.007],[.01,.081,0,-.003,.033,.003],[.094,.075,0,-.003,.031,.003],[.131,.064,0,-.008,.029,.005],[.155,.044,0,-.01,.021],[.159,.019,0,-.013,.01]]);
 const wristRidge=bevelArmor([[-.064,-.048],[.062,-.048],[.070,.023],[.042,.057],[-.050,.053],[-.073,.017]],.026,.007);
 const inset=bevelArmor([[-.034,-.077],[.034,-.077],[.038,.073],[.022,.104],[-.024,.103],[-.037,.072]],.011,.003);
 const fieldStatusMarks=[],wristData=luminous(0x48eaff);
 // 13. Layered gauntlet flanks. One shared geometry, existing suit palette.
 const flank13=prism([[-.017,-.033],[.012,-.028],[.023,.008],[.011,.032],[-.016,.028],[-.022,-.008]],.019,.003);
 const ink13=keep(new T.MeshStandardMaterial({color:0x182634,metalness:.48,roughness:.43}));
 const cable13=[-1,1].map(e=>keep(new T.TubeGeometry(new T.CatmullRomCurve3([
  new T.Vector3(0,-.122,.053),new T.Vector3(e*.012,-.073,.081),
  new T.Vector3(e*.015,.002,.081),new T.Vector3(e*.008,.066,.070),new T.Vector3(0,.117,.045)
 ]),15,.006,8,false)));
 const fists05=[],flex15=[],turn15=new T.Matrix4(),pose15=new T.Matrix4();
 const trim08=keep(new T.MeshStandardMaterial({color:0x899aa3,metalness:.52,roughness:.48,emissive:0x10181d,emissiveIntensity:.23}));
 host.EdenMachining?.finish(T,keep,trim08,2);
 const collar08=bevelArmor([[-.074,-.021],[.075,-.021],[.078,.011],[.045,.023],[-.054,.023]],.013,.003);
 const badge08=bevelArmor([[-.023,-.038],[.021,-.038],[.031,.021],[.014,.042],[-.023,.035]],.009,.003);
 const screw08=keep(new T.CylinderGeometry(.0048,.0048,.005,6));
 const fingerPlate05=bevelArmor([[-.011,-.013],[.011,-.013],[.013,.007],[.008,.015],[-.010,.012]],.008,.0018);
 const metacarpal05=bevelArmor([[-.046,-.034],[.044,-.035],[.053,.014],[.028,.039],[-.037,.033],[-.051,.012]],.013,.004);
 for(const side of [-1,1]){
  const arm=new T.Group();fieldArms.add(arm);arm.position.set((side<0?.337:.369)*side,side<0?-.38:-.405,side<0?-.635:-.669);
  arm.rotation.set(-1.02,.04*side,.22*side);
  arm.scale.setScalar(1.02);
  fists05.push({arm,side,y:arm.position.y});
  piece(arm,orb,pressureCloth,0,-.053,-.012,.079,.186,.060);
  for(const y of [-.126,-.102,-.078,.104,.128]){
   piece(arm,tube,black,0,y,-.012,.065,.016,.051);
  }
  piece(arm,cheek,gunmetal,0,-.008,.024,1.05,1.03,1);
  piece(arm,cheek,suit,0,.002,.048,.88,.90,.76);
  for(let i=0;i<3;i++)piece(arm,band16,i===1?edgeAlloy:suit,0,-.121+.026*i,.063,.52+i*.018,.47,.59,-.34,0,0);
  piece(arm,inset,black,0,.037,.074);
  // Articulated outer wrist guards, inset instrument rails, pressure seals.
  for(const sign of [-1,1]){
   piece(arm,wristRidge,gunmetal,sign*.052,.038,.061,.26,.88,.53,0,sign*.28,-sign*.07);
   piece(arm,wristRidge,suit,sign*.053,.042,.068,.20,.74,.36,0,sign*.28,-sign*.07);
   for(const y of [.014,.070])piece(arm,orb,steel,sign*.051,y,.077,.004,.004,.002);
  }
  for(const e of [-1,1]){
   piece(arm,cable13[e<0?0:1],ink13,e*.067,0,0).name='eden-13-braid';
   for(let j=0;j<4;j++){
    const y=-.086+j*.055,X=e*(.069+.006*Math.sin(j));
    piece(arm,flank13,ink13,X,y,.048,1.1,1,.98,-.21,e*.52,-e*.14);
    piece(arm,flank13,suit,X+e*.005,y+.003,.061,.975,.86,.81,-.21,e*.52,-e*.14);
    piece(arm,screw08,steel,X+e*.013,y+.004,.069,.89,1,.89,Math.PI/2,e*.5);
   }
  }
  const cheekCuff=prism([[-.018,-.054],[.013,-.064],[.022,-.031],[.019,.061],[-.011,.052],[-.023,.022]],.016,.0024);
  for(const e of [-1,1]){
   piece(arm,cheekCuff,ceramicGuard,e*.048,.033,.081,.87,1.19,.88,0,e*.39,-.06*e);
   for(let j=0;j<3;j++)b(arm,ink13,e*.045,.051+j*.011,.091,.022,.004,.004,0,.32*e,.22*e);
   piece(arm,screw08,steelTurned,e*.049,.013,.091,.82,.84,.82,Math.PI/2);
  }
  piece(arm,collar08,ceramicGuard,0,-.044,.081,.91,.77,.87,-.14);
  piece(arm,metacarpal05,ceramicGuard,0,.21,.054,.82,.71,.59,-.23,0,.08*side);
  // The left gauntlet carries telemetry, the right a sealed mechanical catch.
  if(side<0){
   for(let i=0;i<6;i++){
    const y=-.015+i*.022;
    b(arm,gunmetal,0,y,.084,.056,.016,.006);
    fieldStatusMarks.push(b(arm,wristData,0,y,.089,.028+i*.004,.011,.005));
   }
  }else{
   piece(arm,anchor,steelTurned,0,.047,.104,1,1,.77);
   piece(arm,badge08,trim08,0,.048,.087,1,1,1);
   piece(arm,badge08,black,0,.048,.093,.78,.79,.64);
   for(const s of [-1,1]){
    b(arm,steel,s*.014,.044,.099,.009,.048,.009);
    piece(arm,screw08,gunmetal,s*.014,.060,.105,1,1,1,Math.PI/2);
   }
   fieldStatusMarks.push(b(arm,wristData,0,.04,.102,.008,.021,.005));
   b(arm,trim08,0,.002,.086,.051,.011,.008);
  }
  for(const s of [-1,1]){
   piece(arm,tube,black,s*.069,-.013,.058,.013,.157,.013);
   piece(arm,tube,trim08,s*.069,.013,.067,.007,.092,.007);
   for(const t of [-.041,.062])b(arm,gunmetal,s*.066,t,.064,.026,.015,.029);
  }
  for(let i=0;i<3;i++){
   const Y=-.054-i*.039;
   piece(arm,collar08,black,0,Y,.059,1.05,1,.95,-.14);
   piece(arm,collar08,i===0?trim08:suit,0,Y,.069,1-i*.034,.82,.87,-.14);
   for(const sign of [-1,1])piece(arm,screw08,gunmetal,sign*.051,Y,.078,1,1,1,Math.PI/2);
  }
  for(let j=0;j<3;j++)piece(arm,wristRidge,j===1?gunmetal:suit,0,.123+j*.025,.053-j*.007,.94-j*.075,.32,.61,-.18);
  for(const edge of [-1,1])b(arm,steel,edge*.071,-.011,.055,.014,.126,.024,0,0,edge*.03);
  piece(arm,wristRidge,suit,0,.135,.026);
  for(let i=0;i<8;i++){
   const Y=-.117+i*.024;
   for(const e of [-1,1]){
    b(arm,black,e*.055,Y,.071,.021,.009,.007,0,0,e*-.35);
    b(arm,trim08,e*.055,Y+.004,.075,.017,.002,.003,0,0,e*-.35);
   }
  }
  // Closed anatomical grip, proximal caps, separate curled tips and thumb.
  piece(arm,orb,gloveFabric,0,.203,-.013,.061,.084,.051);
  piece(arm,metacarpal05,gunmetal,0,.202,.030,1.08,1.07,1,-.12,0,.08*side);
  piece(arm,metacarpal05,suit,0,.202,.039,.92,.89,.73,-.12,0,.08*side);
  for(let i=0;i<4;i++){
   const x=side*(i-1.5)*.027,y=[.258,.265,.259,.246][i],w=i===3?.012:.014;
   const start15=arm.children.length;
   piece(arm,orb,black,x,y,-.012,w,.031,.033,-.31,0,-.045*side*(i-1));
   piece(arm,fingerPlate05,gunmetal,x,y-.007,.018,w/.014,1,1,-.46,0,.035*side);
   piece(arm,fingerPlate05,suit,x,y-.005,.023,w/.017,.73,.68,-.46,0,.035*side);
   piece(arm,orb,gloveFabric,x,y+.013,-.045,w*.96,.018,.024,.35);
   piece(arm,orb,black,x,y-.007,-.065,w*.93,.023,.014,.56);
   b(arm,black,x,y-.009,.027,.016,.004,.004,-.46,0,.035*side);
   piece(arm,screw08,trim08,x,y-.014,.027,.59,.56,.59,Math.PI/2);
   for(let k=start15;k<arm.children.length;k++)arm.children[k].userData.joint15={side,i,y:y-.027};
   b(arm,steel,x*.81,.209,.049,.004,.03,.004,-.12,0,.06*side);
  }
  piece(arm,orb,gloveFabric,-side*.054,.201,-.021,.028,.052,.034,-.48,0,side*.22);
  piece(arm,orb,black,-side*.044,.237,-.049,.021,.036,.023,-.59,0,-side*.52);
  piece(arm,fingerPlate05,gunmetal,-side*.066,.211,.008,1.25,1.41,1,-.48,-side*.69,side*.24);
  // Batch rigid components by shared geometry and live suit material.
  const groups05=new Map();
  for(const part of [...arm.children]){
   if(!part.isMesh||fieldStatusMarks.includes(part))continue;
   const key=part.geometry.uuid+part.material.uuid;
   if(!groups05.has(key))groups05.set(key,[]);
   groups05.get(key).push(part);
  }
  for(const batch of groups05.values()){
   if(batch.length<2)continue;
   const layer=keep(new T.InstancedMesh(batch[0].geometry,batch[0].material,batch.length));
   layer.frustumCulled=false;
   batch.forEach((part,i)=>{part.updateMatrix();layer.setMatrixAt(i,part.matrix);
    if(part.userData.joint15){
     layer.instanceMatrix.setUsage(T.DynamicDrawUsage);
     flex15.push({layer,index:i,rest:part.matrix.clone(),joint:part.userData.joint15});
    }
    arm.remove(part)});
   arm.add(layer);
  }
 }
 // The cosmetic resting arms give the lab worktop clearance. This does
 // not change the camera, collision, active workbench hands or held items.
 const trayLook08=new T.Vector3();
 function trayClearance08(){
  const {x,z}=camera.position;
  if(Math.abs(x+5.40)>1.95||Math.abs(z-20)>1.55)return 0;
  trayLook08.set(0,0,-1).applyQuaternion(camera.quaternion);
  const aheadX=x+trayLook08.x*.78,aheadZ=z+trayLook08.z*.78;
  if(Math.abs(aheadX+5.4)>1.18||Math.abs(aheadZ-20)>.78)return 0;
  const edge=Math.hypot(Math.max(0,Math.abs(x+5.4)-1.15),Math.max(0,Math.abs(z-20)-.75));
  return Math.max(0,Math.min(1,(.83-edge)/.31));
 }
 function fieldFrame(visible,now=0,sway=0,reduced=still,step=0,settle=0,health=100,motion=null){
  fieldArms.visible=!!visible;
  if(!visible)return;
  const narrow=Math.max(0,Math.min(1,(1.27-camera.aspect)/.62));
  fieldArms.scale.set(1-.42*narrow,1,1);
  let clearance=trayClearance08();
  // Only free-view arms use this offset. The independent dressing and blanket
  // sequences keep their own poses. Use the same footprints as the medbay.
  if(camera.position.z>25&&host.EdenWakeArt){
   const {x,z}=camera.position;
   trayLook08.set(0,0,-1).applyQuaternion(camera.quaternion);
   const length=Math.hypot(trayLook08.x,trayLook08.z)||1;
   const near=(cx,cz,w,d)=>{
    const dx=cx-x,dz=cz-z;
    if(dx*trayLook08.x+dz*trayLook08.z<=0)return;
    const rx=Math.max(0,Math.abs(dx)-w*.5),rz=Math.max(0,Math.abs(dz)-d*.5);
    const facing=(rx*Math.sign(dx)*trayLook08.x+rz*Math.sign(dz)*trayLook08.z)/length;
    const gap=Math.hypot(rx,rz);
    const t=Math.max(0,Math.min(1,(.94-gap)/.56))*Math.max(0,Math.min(1,facing/Math.max(.001,gap)*1.6));
    clearance=Math.max(clearance,t*t*(3-2*t));
   };
   for(const k of host.EdenWakeArt.storage)near(k.x,k.z,k.w,k.d);
   for(const [x,z] of host.EdenWakeArt.berths)near(x,z,2,2.58);
  }
  const dx189=Math.abs(camera.position.x),dz189=Math.abs(camera.position.z-21.93);
  if(dx189>3.64&&dx189<6.12&&dz189<1.38){
   trayLook08.set(0,0,-1).applyQuaternion(camera.quaternion);
   const facing=(21.93-camera.position.z)*trayLook08.z;
   if(facing>0)clearance=Math.max(clearance,slow((1.38-dz189)/.65)*slow(facing/.55));
  }
  fieldArms.position.set(0,(reduced?0:Math.sin(now*.0018)*.003+Math.min(.012,Math.abs(sway)*.18))+.017*narrow-.074*clearance,.30*clearance);
  const tilt=reduced||!motion?0:.029*motion.bank-.049*motion.turn;
  const run=reduced||!motion?0:motion.run,back=reduced||!motion?0:motion.back;
  fieldArms.rotation.set(.022*back-.049*run,tilt*.51,tilt);
  fieldArms.position.x=-.19*tilt;
  for(const {arm,side,y} of fists05){
   const phase=reduced?0:Math.sin(now*.00165+.5*side);
   const travel15=reduced?0:Math.min(.034,Math.abs(sway))*side;
   arm.position.y=y+.005*phase+.69*travel15*Math.sin(step-.3);
   arm.position.z=(side<0?-.635:-.669)+1.08*travel15*Math.cos(step);
   arm.position.y-=settle*.61+run*.036;
   arm.rotation.x=-1.02+phase*.019-.115*clearance-settle+.097*run*Math.sin(step-.26)*side;
   arm.rotation.y=side*(.04+phase*.021+.073*clearance);
   arm.rotation.z=side*(.22+.012*phase)+travel15*Math.sin(step-.67)*.71;
  }
  // Rotate each digit around its knuckle, keeping its cap and tips together.
  // Rest matrices are immutable, so holding still never accumulates drift.
  for(const {layer,index,rest,joint} of flex15){
   const {y,i,side}=joint,phase=now*.00197+side*.88-i*.29;
   const theta=reduced?0:.066*Math.sin(phase)+(.086+i*.011)*clearance-.82*Math.abs(sway);
   turn15.makeRotationX(theta);
   turn15.setPosition(0,y*(1-turn15.elements[5]),-y*turn15.elements[6]);
   layer.setMatrixAt(index,pose15.multiplyMatrices(turn15,rest));
   layer.instanceMatrix.needsUpdate=true;
  }
  const bars=Math.ceil(Math.min(100,Math.max(0,health))*.06);
  wristData.color.setHex(health<=25?0xff492b:health<=50?0xffaf35:0x48eaff);
  fieldStatusMarks.forEach((m,i)=>{m.visible=optionState.lights&&(i===6||i<bars);});
 }
 function restCanopy(){
  alarmPanel('',0,true);
  const raised=damageStage?1.24:.80;cap.visible=true;glazing.visible=true;retained.visible=false;lamp.visible=false;medRead.visible=vapor.visible=false;patient.visible=true;quilt16(6.42);
  glassGeometry(damageStage);
  cap.rotation.set(raised,0,0);
  cap.position.set(0,1.589*(1-Math.cos(raised))+1.31*Math.sin(raised),34.71+1.31*(1-Math.cos(raised))-1.589*Math.sin(raised));updateCanopyDrive();
 }
 reset();
 tone('graphite');
 return {root,position,colors,get selected(){return chosen;},get appearance(){return suit;},get shattered(){return damageStage>0;},get damageStage(){return damageStage;},tone,configure,portrait,rackFrame,reset,wakeFrame,dressFrame,fieldFrame,restoreFragments,restCanopy,sceneFrame(camera){shardsAtRest.visible=damageStage>0&&camera.position.z>25;},dispose(){scene.remove(root);camera.remove(cg);for(const r of resources)r.dispose();}};
}
host.EdenRecovery={build,sequence,colors,suitColorId,readSuitColor,saveSuitColor,rackStatus,rackFalloff,description,position,ease,posePath,wakeCamera,stillWakePose,observationShot,wakeDarkness,eyeProfile,helmetOptical,helmetTransfer,nextDressingFrame,durations,dressingSeconds,contacts};
})(typeof window==='undefined'?globalThis:window);

