/* Original district fauna: tapered, ribbed anatomy and articulated ground contact.
   Retargetable rig; no borrowed game assets. */
(function(host){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
function mount(T,doc,kind,{low=false}={}){
 const titan=kind==='titan',base=new T.Group(),root=new T.Group();base.add(root);
 const seed={value:titan?763191:741039},rand=()=>{seed.value=(Math.imul(seed.value,1664525)+1013904223)|0;return(seed.value>>>0)/4294967296};
 const tint=titan?0x55584a:0x51474c,deep=titan?0x39362a:0x533437,hard=titan?0x7d7762:0x756257;
 const owned=[];
 function skinMap(base,cracked){
  const c=doc?.createElement('canvas');if(!c)return null;c.width=256;c.height=256;
  const g=c.getContext('2d');if(!g)return null;const col=new T.Color(base);
  const a=g.createImageData(256,256);
  for(let i=0;i<65536;i++){
   const x=i%256,y=i>>8,j=i*4;
   const folds=.5+.5*Math.sin(y*.19+2.9*Math.sin(x*.041)+.92*Math.cos(y*.071));
   const fibre=Math.pow(Math.abs(Math.cos(x*.113+y*.012+Math.sin(y*.031))),.42);
   const spots=Math.cos(y*.058+x*.043)*Math.sin(y*.077-x*.033);
   const scale=(cracked?(.84+folds*.19+fibre*.12):(.56+folds*.24+fibre*.17))+spots*.085+rand()*.16;
   for(const [k,v] of [col.r,col.g,col.b].entries())a.data[j+k]=clamp(v*255*scale,0,255);
   a.data[j+3]=255;
  }
  g.putImageData(a,0,0);const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;map.wrapS=T.RepeatWrapping;map.wrapT=T.RepeatWrapping;owned.push(map);return map;
 }
 const bodyMap=skinMap(tint,false),shellMap=skinMap(hard,true);
 function material(color,map=null,r=.63){const m=new T.MeshStandardMaterial({color,map,roughness:r,metalness:.06});owned.push(m);host.Lumen?.surface(T,'stone',low).apply(m,.012);return m;}
 const body=material(bodyMap?0xf9ece8:tint,bodyMap,.59),tendon=material(deep,bodyMap,.45),plate=material(shellMap?0xfaf8f0:hard,shellMap,.54),
       tooth=material(0xc3bb9c,null,.44),gullet=material(0x170910,null,.34),talon=material(0x292d2c,shellMap,.42);
 const eye=material(titan?0xca502c:0xe6a43d,null,.38);eye.emissive=new T.Color(titan?0xf36828:0xffae43);eye.emissiveIntensity=.9;
 const red=material(titan?0x9f4b29:0x55313b,bodyMap,.47);
 const res=low?10:17;
 // Profile rings are [centerY, centerZ, halfWidth, halfHeight, radially soft rib].
 function tube(rings,mat,parent=root,{side=res,seeded=.029,offsetX=0}={}){
  const pos=[],uv=[],indices=[],reverse=rings.at(-1)[1]<rings[0][1];
  for(let i=0;i<rings.length;i++){
   const [y,z,w,h,detail]=rings[i];
   for(let j=0;j<=side;j++){
    const u=j/side,b=u*2*Math.PI;
    const pulse=1+Math.sin(b*5+i*.68)*seeded+Math.cos(b*2-i*.57)*seeded*.53;
    pos.push(offsetX+Math.cos(b)*w*pulse,y+Math.sin(b)*h*pulse,z+Math.sin(b*3)*detail);
    uv.push(u,i/(rings.length-1));
    if(i>0&&j<side){const p=(i-1)*(side+1)+j,n=i*(side+1)+j;if(reverse)indices.push(p,n,p+1,p+1,n,n+1);else indices.push(p,p+1,n,p+1,n+1,n);}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();owned.push(geo);
  const mesh=new T.Mesh(geo,mat);parent.add(mesh);return mesh;
 }
 function profile(parent,mat,length,width,bend=0,style=0){
  return tube([[0,.035,width*.14,width*.13,0],[0,0,width*.71,width*.65,0],[bend*.14,-length*.17,width,width*.80,.017],
   [bend*.5,-length*.45,width*.82,width*.63,.023],[bend*.79,-length*.74,width*.57,width*.47,.019],
   [bend,-length*.92,width*.33,width*.29,.007],[bend*1.12,-length,width*.07,width*.09,0]],mat,parent,{side:style||res});
 }
 const bodyRig=new T.Bone();root.add(bodyRig);
 if(titan){
  tube([[1.08,-1.49,.08,.08,0],[1.29,-1.28,.49,.34,.075],[1.47,-.92,.76,.62,.06],[1.57,-.41,.84,.73,.11],[1.70,.23,.98,.78,.105],[1.73,.76,.93,.69,.1],[1.66,1.15,.66,.54,.07],[1.57,1.4,.51,.42,.045],[1.51,1.61,.12,.17,0]],body,bodyRig);
  for(let i=0;i<5;i++){
   for(const s of [-1,1]){
    const p=new T.Group();p.position.set(s*(.55+Math.sin(i*.65)*.15),1.9,-1.07+i*.48);p.rotation.set(-.38,s*.31,s*-.61);bodyRig.add(p);
    profile(p,i%2?plate:talon,.82,.39,-.13);
   }
  }
  for(let i=0;i<5;i++){
   const k=i*.45,y=2.06+Math.sin(i*.64)*.28,n=i<2?.53:.82;
   const ribs=tube([[y,-1.23+k,n*.57,.13,.06],[y+.1,-1.10+k,n,.25,.033],[y+.12,-.91+k,n*.94,.22,.036],[y+.06,-.81+k,n*.67,.12,.02]],i%2?plate:talon,bodyRig);
  }
 }else{
  tube([[.96,-1.27,.052,.045,0],[1.01,-1.10,.26,.16,.017],[1.07,-.79,.37,.26,.033],[1.16,-.43,.27,.25,.034],[1.28,-.04,.31,.29,.041],[1.31,.28,.48,.36,.037],[1.34,.64,.50,.39,.045],[1.34,.90,.48,.34,.044],[1.23,1.15,.28,.24,.036],[1.24,1.33,.16,.14,0]],body,bodyRig);
  for(let i=0;i<6;i++)for(const s of [-1,1]){
   const p=new T.Group();p.position.set(s*(.34+(.04*Math.sin(i))),1.10+i*.039,-.55+i*.226);
   p.rotation.set(-.46,s*.78,s*.34);bodyRig.add(p);profile(p,i<3?tendon:plate,.44,.10,.045,low?7:10);
  }
  for(let i=0;i<4;i++){const p=new T.Group();p.position.set(0,1.39+i*.14,-.38+i*.36);p.rotation.x=.59;bodyRig.add(p);profile(p,plate,.48+i*.037,.09,.16,9);}
 }
 const tail=new T.Group();tail.position.set(0,titan?1.31:1.04,titan?-1.31:-1.07);bodyRig.add(tail);
 if(!titan)tube([[.01,.12,.16,.13,0],[.01,-.16,.145,.12,.025],[.04,-.5,.117,.105,.023],[.14,-.83,.083,.073,.02],[.29,-1.12,.050,.044,.013],[.49,-1.35,.033,.026,.004],[.64,-1.48,.004,.004,0]],tendon,tail);
 const head=new T.Bone();head.position.set(0,titan?1.50:1.13,titan?1.34:1.12);bodyRig.add(head);
 const H=titan?1.54:1;
 const ring=(y,z,w,h,a=0)=>[y*H,z*H,w*H,h*H,a*H];
 tube([ring(.01,-.20,.12,.09),ring(.09,-.09,.24,.17,.011),ring(.12,.07,.29,.245,.023),ring(.12,.24,.315,.29,.027),ring(.056,.41,.267,.22,.022),ring(.018,.58,.208,.148,.018),ring(.005,.68,.124,.092,.008),ring(0,.728,.04,.027)],body,head);
 const jaw=new T.Bone();jaw.position.set(0,-.06*H,.05*H);head.add(jaw);
 tube([ring(-.035,-.005,.06,.053),ring(-.094,.12,.212,.12,.017),ring(-.098,.28,.237,.104,.012),ring(-.11,.48,.178,.068,.011),ring(-.095,.61,.112,.040,.007),ring(-.075,.65,.046,.026)],gullet,jaw);
 for(const side of [-1,1]){
  const horn=new T.Group();horn.position.set(side*.217*H,(titan?.205:.146)*H,.236*H);horn.rotation.set(titan?.94:.52,side*.37,side*(-.86));head.add(horn);
  profile(horn,plate,(titan?.59:.31)*H,(titan?.19:.083)*H,.22,low?9:13);
  const cheek=new T.Group();cheek.position.set(side*.22*H,.019*H,.31*H);cheek.rotation.set(.47,side*.51,side*-.20);head.add(cheek);
  profile(cheek,titan?plate:tendon,.40*H,.10*H,-.055,low?9:13);
  const eyeSocket=new T.Group();eyeSocket.position.set(side*.23*H,.097*H,.423*H);eyeSocket.rotation.set(-.35,side*.59,side*.35);head.add(eyeSocket);
  const e=tube([ring(.01,-.042,.006,.003),ring(.014,-.02,.059,.022,.002),ring(.017,.015,.061,.019,.002),ring(.014,.048,.006,.004)],eye,eyeSocket,{side:low?7:10});
  const brow=profile(eyeSocket,plate,.165*H,.055*H,.008,9);brow.position.set(0,.070*H,.075*H);
  for(let i=0;i<6;i++)for(const g of [jaw,head]){
   const toothPivot=new T.Group();toothPivot.position.set(side*(.19-i*.014)*H,(g===head?-.066:-.037)*H,(.18+i*.068)*H);
   toothPivot.rotation.x=g===head?-Math.PI*.53:Math.PI*.47;g.add(toothPivot);
   profile(toothPivot,tooth,(.051+i*.007)*H,.014*H,.007,7);
  }
 }
 const limbs=[];
 for(const side of [-1,1])for(const front of [true,false]){
  const upper=new T.Bone(),shin=new T.Bone(),paw=new T.Bone();root.add(upper,shin,paw);
  const a=titan?(front?1.02:.93):(front?.76:.74),b=titan?(front?.96:.92):(front?.78:.66);
  const h=titan?1.47:front?1.22:1.14;
  const x=side*(titan?(front?.79:.69):front?.49:.38),z=titan?(front?.85:-.88):front?.61:-.66;
  const width=titan?(front?.28:.34):front?.152:.21;
  profile(upper,body,a,width,.028);
  const shield=profile(upper,plate,a*.74,width*1.08,.085);shield.position.set(side*width*.16,.033,-.027);
  profile(shin,tendon,b,width*.70,.036);
  const ridge=profile(shin,titan?plate:body,b*.71,width*.54,.043);ridge.position.y=.065;
  tube([[0,-.21,.04,.03,0],[.06,-.12,width*.64,width*.42,.015],[.075,.027,width*.81,width*.51,.02],[.057,.175,width*.88,width*.41,.011],[.04,.24,width*.31,.023,0]],body,paw,{side:low?9:14});
  for(let i=0;i<3;i++){
   const nail=new T.Group();nail.position.set((i-1)*width*.59,.06,.15);nail.rotation.y=(i-1)*.21;paw.add(nail);
   const n=profile(nail,talon,titan?.21:.27,width*.18,-.045,7);n.rotation.y=Math.PI;
  }
  limbs.push({side,front,a,b,h,x,z,upper,shin,paw});
 }
 const unit=new T.Vector3(0,0,-1),aa=new T.Vector3(),bb=new T.Vector3(),hitMat=[body,tendon,plate,red];
 function joint(mesh,a,b,length){
  mesh.position.copy(a);aa.subVectors(b,a);const l=aa.length();mesh.quaternion.setFromUnitVectors(unit,aa.normalize());mesh.scale.z=Math.max(.6,l/length);
 }
 function pose(s,{reduced=false}={}){
  const clock=s.clock||0,time=s.time||0,mode=s.mode||'idle',dead=mode==='dead',
    moving=mode==='chase'||mode==='seek',leap=mode==='leap',wall=mode==='wall',alert=mode==='tell',hit=mode==='stagger';
  base.position.set(s.x??0,s.y??0,s.z??0);base.rotation.y=s.yaw||0;
  const clocked=!reduced||moving||leap||wall||alert;
  const cycle=clock*(titan?1.56:2.55),pace=moving||wall?(titan?.57:.61):0;
  const death=dead?smooth(0,1,clamp(time/.76,0,1)):0;
  root.rotation.set(leap?Math.sin(time*8)*-.12:0,0,death*(titan?1.14:1.49)+(wall?-.87*Math.sin(Math.PI*Math.min(1,time/.94)):0));
  root.position.y=-death*(titan?.34:.24);
  bodyRig.position.y=clocked?Math.sin(moving?cycle*6.28:time*2.7)*(moving?.045:.025):0;
  if(alert)bodyRig.position.y-=clamp(time*(titan?.11:.42),0,.19);
  bodyRig.rotation.x=alert?-Math.min(.22,time*.43):hit?.15:leap?-.06:0;
  head.rotation.x=alert?-.22:mode==='strike'?.24:hit?-.21:Math.sin(time*1.7)*.043;
  head.rotation.y=moving?Math.sin(cycle*6.28)*.043:Math.sin(time*2.15)*.102;
  jaw.rotation.x=(leap||mode==='strike')?.48:alert?.26:Math.max(0,.045+Math.sin(time*2.35)*.038);
  tail.rotation.y=clocked?Math.sin(cycle*3.1)*(moving?.28:.172):0;
  for(const l of limbs){
   const f=((cycle+(l.front===(l.side===1)?0:.5))%1+1)%1,swing=f>.61,u=(f-.61)/.39;
   const reach=pace*(swing?smooth(-.52,.52,u):.52-f/.61);
   const up=(moving||wall)&&swing?Math.sin(u*Math.PI)*(titan?.24:.31):0;
   const hip=new T.Vector3(l.x,l.h+bodyRig.position.y,l.z);
   const x=l.x+l.side*(titan?.21:.13);
   const foot=new T.Vector3(x,leap?.40+(l.front?.05:.11):.095+up,l.z+reach+(leap?(l.front?.46:-.37):0));
   bb.subVectors(foot,hip);const gap=clamp(bb.length(),.037,l.a+l.b-.015);
   const ax=(l.a*l.a-l.b*l.b+gap*gap)/(2*gap),curve=Math.sqrt(Math.max(.003,l.a*l.a-ax*ax));
   bb.normalize();const tangent=new T.Vector3(0,-bb.z,bb.y).normalize().multiplyScalar(l.front?curve:-curve);
   const knee=hip.clone().addScaledVector(bb,ax).add(tangent);
   joint(l.upper,hip,knee,l.a);joint(l.shin,knee,foot,l.b);l.paw.position.copy(foot);l.paw.rotation.x=leap?.24:swing&&moving?Math.sin(u*Math.PI)*.35:0;
  }
  for(const m of hitMat){m.emissive?.setHex(hit&&!reduced?0x43130e:0);}
 }
 return {root:base,pose,dispose(){owned.forEach(obj=>obj.dispose());}};
}
host.EdenNightCityFauna={mount};
if(typeof module==='object'&&module.exports)module.exports={mount};
if(typeof module==='object'&&module.exports)module.exports={mount};
})(typeof window==='undefined'?globalThis:window);
