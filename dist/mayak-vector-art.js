/* Dr Vector: original layered ceramic/silver shell over articulated industrial mechanics. */
(function(host){
'use strict';
function mount(T,scene,doc,{low=false,reduced=false,hologram=true}={}){
 const safe=[],kept=x=>(safe.push(x),x),root=new T.Group();scene.add(root);
 const joint=(o,x,y,z)=>{const a=new T.Group();a.position.set(x,y,z);o.add(a);return a;};
 const fun=(c,r=.41,m=.38)=>kept(new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}));
 const glow=(c,alpha=1)=>kept(new T.MeshBasicMaterial({color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}));
 const mat={pearl:fun(0xd0dce2,.32,.50),silver:fun(0x7f9aa9,.36,.66),white:fun(0xebf3f5,.36,.38),
  rib:fun(0x334452,.47,.59),black:fun(0x142129,.54,.33),lock:fun(0x5d7480,.40,.65),
  lens:kept(new T.MeshPhysicalMaterial({color:0x36687b,metalness:.63,roughness:.19,clearcoat:.80,clearcoatRoughness:.16})),
  blue:glow(0x93e7fd),ice:glow(0xc3f0ff),steel:fun(0x8ca1ab,.31,.63),soft:fun(0x253039,.82,.16),accent:glow(0x6bb2da,.79)};
 const cub=kept(new T.BoxGeometry(1,1,1)),bolt=kept(new T.CylinderGeometry(.50,.50,1,low?7:10)),pivot=kept(new T.SphereGeometry(1,low?10:17,low?7:12)),
  tube=kept(new T.CylinderGeometry(.46,.51,1,low?10:17)),rim=kept(new T.TorusGeometry(.23,.026,7,28));
 function polygon(points,depth,bevel=.034){
  const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel*.76,bevelSegments:low?1:3,steps:1,curveSegments:2});g.translate(0,0,-depth*.5);
  return kept(g);
 }
 const chest=polygon([[-.31,-.23],[-.37,-.057],[-.31,.136],[-.22,.209],[.22,.209],[.32,.132],[.37,-.052],[.30,-.231],[.12,-.273],[-.12,-.273]],.26,.051);
 const torsoPlate=polygon([[-.13,-.079],[-.17,.0],[-.12,.116],[.12,.116],[.17,0],[.13,-.079]],.105,.029);
 const thighPlate=polygon([[-.081,-.218],[-.135,-.105],[-.133,.128],[-.091,.192],[.086,.199],[.125,.136],[.108,-.113],[.059,-.219]],.10,.027);
 const shinPlate=polygon([[-.07,-.147],[-.108,-.071],[-.124,.130],[-.076,.206],[.10,.137],[.102,-.098],[.05,-.161]],.099,.028);
 const fore=polygon([[-.071,-.175],[-.098,-.091],[-.090,.116],[-.050,.150],[.070,.146],[.095,.071],[.067,-.125],[.041,-.18]],.11,.019);
 const mask=polygon([[-.125,-.164],[-.190,-.085],[-.197,.022],[-.158,.148],[-.100,.187],[.097,.187],[.167,.13],[.20,.029],[.188,-.082],[.103,-.164]],.14,.051);
 const visor=polygon([[-.182,-.049],[-.187,.023],[-.112,.055],[.102,.058],[.184,.030],[.185,-.049],[.09,-.081],[-.088,-.078]],.059,.024);
 const jaw=polygon([[-.134,-.094],[-.161,.045],[-.122,.087],[.122,.087],[.160,.045],[.125,-.091],[.06,-.13],[-.061,-.13]],.09,.020);
 const hand=polygon([[-.047,-.053],[-.07,.008],[-.063,.075],[.061,.069],[.081,.022],[.047,-.064]],.060,.016);
 const part=(o,k,g,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0)=>{
  const m=new T.Mesh(g,mat[k]);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);o.add(m);return m;
 };
 const pelvis=joint(root,0,1.05,0),rib=joint(pelvis,0,.222,0),torso=joint(rib,0,.324,0),neck=joint(torso,0,.307,-.004),head=joint(neck,0,.164,0);
 part(pelvis,'black',pivot,0,0,.024,.219,.137,.166);
 part(pelvis,'pearl',torsoPlate,0,-.061,.126,1.30,1.24,.92);
 part(pelvis,'silver',torsoPlate,0,-.017,-.12,1.44,.95,1.08,0,Math.PI);
 part(rib,'black',pivot,0,.072,0,.174,.26,.150);
 for(let j=0;j<5;j++){
  const y=-.064+j*.058;part(rib,j%2?'soft':'rib',tube,0,y,0,.296+.036*j,.039,.249+.015*j);
 }
 for(const s of [-1,1]){
  part(rib,'lock',tube,s*.146,.071,-.092,.106,.251,.106,0,0,s*.14);
  part(rib,'accent',cub,s*.165,.092,.117,.037,.155,.029,0,0,s*-.17);
  for(let i=0;i<4;i++)part(rib,'soft',cub,s*.143,.007+i*.04,.133,.066,.016,.03,0,0,s*-.14);
 }
 part(torso,'black',chest,0,-.036,0,1.01,1.06,1.01);
 part(torso,'silver',chest,0,-.034,-.152,.97,.99,.47,0,Math.PI);
 part(torso,'pearl',chest,0,-.031,.15,1.01,1.02,.58);
 part(torso,'black',torsoPlate,0,-.017,.257,.95,.89,.45,.04,0);
 part(torso,'silver',torsoPlate,0,-.068,.277,.56,.52,.45,.04,0);
 part(torso,'blue',cub,0,.044,.290,.247,.028,.021,.06);
 part(torso,'ice',cub,0,.054,.303,.155,.008,.011);
 for(let i=0;i<5;i++){
  part(torso,'silver',cub,0,-.091-i*.023,.253-i*.008,.18-i*.019,.009,.040,0,0,0);
  for(const s of [-1,1])part(torso,'black',bolt,s*(.184+i*.017),-.183+i*.073,.242,.029,.015,.029,Math.PI*.5);
 }
 for(const s of [-1,1]){
  part(torso,'white',torsoPlate,s*.235,.097,.192,.99,.81,.61,0,s*.29,s*-.086);
  part(torso,'silver',tube,s*.253,.183,-.14,.129,.232,.129,-.09,0,s*.16);
  part(torso,'black',tube,s*.266,.069,-.186,.099,.321,.103,0,0,s*.25);
  part(torso,'accent',cub,s*.14,.143,-.221,.067,.089,.056);
 }
 part(neck,'lock',tube,0,.016,0,.164,.226,.166);
 for(let j=0;j<5;j++)part(neck,'soft',tube,0,-.046+j*.032,0,.198-j*.005,.016,.192-j*.006);
 part(head,'black',mask,0,.071,-.029,1.07,1.07,1.11);
 part(head,'silver',mask,0,.090,-.119,1.02,1.02,.97,0,Math.PI);
 part(head,'pearl',mask,0,.094,.056,1.01,.99,.89,.08);
 part(head,'lens',visor,0,.116,.154,1,.91,.94,.06);
 const eye=part(head,'blue',cub,0,.108,.202,.328,.017,.024,.025,0);
 part(head,'ice',cub,0,.117,.215,.263,.004,.012,.025);
 part(head,'black',jaw,0,-.033,.125,.86,.97,.64,-.10);
 part(head,'silver',jaw,0,-.061,.145,.70,.70,.53,-.11);
 for(let i=0;i<5;i++)part(head,'soft',cub,0,-.038-i*.012,.187-i*.004,.113-i*.012,.006,.014,.14);
 for(const s of [-1,1]){
  part(head,'pearl',thighPlate,s*.131,-.027,.12,.43,.48,.41,.13,s*.38,s*.24);
  part(head,'lock',bolt,s*.208,.127,.006,.148,.098,.148,0,0,Math.PI*.5);
  part(head,'black',bolt,s*.254,.127,.006,.094,.027,.094,0,0,Math.PI*.5);
  part(head,'blue',rim,s*.268,.127,.006,.161,.161,.153,0,Math.PI*.5);
  for(let i=0;i<3;i++)part(head,'silver',bolt,s*.21,.19-i*.046,.109,.024,.025,.024,0,0,Math.PI*.5);
 }
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const shoulder=joint(torso,side*.397,.112,-.018),elbow=joint(shoulder,side*.024,-.365,.037),wrist=joint(elbow,0,-.342,.028);
  part(shoulder,'rib',pivot,0,.001,0,.144,.151,.142);
  part(shoulder,'silver',torsoPlate,side*.047,.016,-.024,1.01,1.09,.79,0,Math.PI,0);
  part(shoulder,'pearl',torsoPlate,side*.044,.052,.098,1.08,1.02,.78,.08,side*.08,-side*.27);
  part(shoulder,'black',tube,0,-.176,-.008,.148,.297,.147);
  part(shoulder,'white',thighPlate,side*.042,-.197,.051,.77,.71,.71,0,side*.24);
  part(shoulder,'lock',tube,side*.083,-.181,-.059,.084,.307,.083,0,0,-side*.08);
  part(elbow,'black',pivot,0,.012,.014,.106,.103,.101);
  part(elbow,'steel',bolt,side*.094,.005,.014,.115,.076,.114,0,0,Math.PI*.5);
  part(elbow,'accent',rim,side*.133,.005,.014,.201,.201,.156,0,Math.PI*.5);
  part(elbow,'black',tube,0,-.16,.001,.153,.279,.145);
  part(elbow,'pearl',fore,side*.015,-.156,.069,.94,.92,.79,0,side*.17);
  part(elbow,'silver',fore,side*.006,-.145,-.057,.94,.86,.62,0,Math.PI);
  part(elbow,'blue',cub,side*.052,-.15,.122,.018,.116,.013);
  for(let i=0;i<4;i++)part(elbow,'black',cub,side*.061,-.048-i*.042,-.104,.031,.023,.040);
  part(wrist,'black',pivot,0,.006,.014,.076,.076,.067);
  part(wrist,'silver',hand,0,-.052,.032,.87,.96,.83);
  const fingers=[];
  for(let i=0;i<4;i++){
   const f=joint(wrist,(i-1.6)*.031,-.105,.051);
   part(f,'rib',tube,0,-.029,0,.023,.058,.024);part(f,'pearl',tube,0,-.057,.004,.019,.037,.019,.26);
   fingers.push(f);
  }
  const thumb=joint(wrist,side*.056,-.028,.051);thumb.rotation.z=side*-.52;
  part(thumb,'rib',tube,0,-.037,0,.036,.088,.034);
  for(let i=0;i<2;i++)part(thumb,'silver',cub,0,-.04-i*.019,.018,.027,.018,.015);
  arms.push({side,shoulder,elbow,wrist,fingers,thumb});
  const hip=joint(pelvis,side*.151,-.082,-.039),knee=joint(hip,side*.005,-.421,.032),foot=joint(knee,0,-.421,-.025);
  part(hip,'black',pivot,0,.013,0,.121,.121,.108);part(hip,'rib',tube,0,-.192,.001,.21,.359,.20);
  part(hip,'pearl',thighPlate,side*.034,-.176,.093,1.07,1,.82,.022,0,side*.07);
  part(hip,'silver',thighPlate,side*.014,-.184,-.093,1.04,.89,.67,0,Math.PI);
  part(hip,'blue',cub,side*.081,-.117,.140,.026,.13,.021);
  part(knee,'black',pivot,0,.015,.014,.112,.119,.110);
  part(knee,'lock',bolt,side*.092,.024,.036,.142,.08,.142,0,0,Math.PI*.5);
  part(knee,'accent',rim,side*.142,.023,.036,.219,.219,.171,0,Math.PI*.5);
  part(knee,'rib',tube,0,-.181,-.007,.182,.346,.170);
  part(knee,'pearl',shinPlate,side*.020,-.181,.097,.96,.88,.90);
  part(knee,'silver',shinPlate,side*.014,-.198,-.094,.95,.86,.68,0,Math.PI);
  part(foot,'black',tube,0,-.077,.091,.226,.358,.086,Math.PI/2);
  part(foot,'white',jaw,0,-.045,.108,.76,.64,1.18,Math.PI*.42,0);
  part(foot,'silver',jaw,0,-.043,.193,.61,.41,.92,Math.PI*.44,0);
  part(foot,'accent',cub,0,-.065,.284,.107,.026,.022);
  legs.push({side,hip,knee,foot});
 }
 const holo=joint(scene,1.09,2.50,-51.74);holo.visible=hologram;
 const geosphere=kept(new T.SphereGeometry(1.37,low?36:64,low?22:38));
 const globe=kept(new T.MeshBasicMaterial({color:0x7dd5ff,transparent:true,opacity:.59,depthWrite:false,blending:T.AdditiveBlending}));
 const planet=new T.Mesh(geosphere,globe);planet.rotation.z=.12;holo.add(planet);
 let disposed=false;
 const load=new T.TextureLoader();
 if(hologram&&doc?.baseURI)load.load(new URL('art/earth-blue-marble-1024.png',doc.baseURI).href,tx=>{if(disposed){tx.dispose();return;}tx.encoding=T.sRGBEncoding;kept(tx);globe.map=tx;globe.needsUpdate=true;});
 const threads=[];
 for(let i=0;i<4;i++){
  const geo=kept(new T.TorusGeometry(1.52+i*.18,.011+i*.002,8,low?56:90)),line=new T.Mesh(geo,i===1?mat.accent:mat.blue);
  line.rotation.set(Math.PI*.5+i*.14,.40*i,-.135*i);holo.add(line);threads.push(line);
 }
 const mk=[];
 const routeArc=[[.21,.767],[.55,1.67],[.13,-1.15],[-.56,1.91],[.18,.19]];
 function locus(lat,lon,h=1.38){return new T.Vector3(h*Math.cos(lat)*Math.sin(lon),h*Math.sin(lat),h*Math.cos(lat)*Math.cos(lon));}
 const lines=[];
 for(const [a,b] of routeArc){
  const p=locus(a,b),q=new T.Mesh(pivot,mat.ice);q.position.copy(p);q.scale.setScalar(.039);planet.add(q);mk.push(q);
  const arc=[];
  for(let i=0;i<20;i++){const k=i/19,la=a*(1-k)+.27*k,lo=b*(1-k)+.81*k;arc.push(locus(la,lo,1.39+Math.sin(k*Math.PI)*.17));}
  const seg=new T.Line(kept(new T.BufferGeometry().setFromPoints(arc)),kept(new T.LineBasicMaterial({color:0x8bdef8,opacity:.72,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
  planet.add(seg);lines.push(seg);
 }
 function pose(q,{voice=false}={}){
  root.position.set(q.x,0,q.z);root.rotation.y=q.yaw;
  const walk=q.speed>.15,clock=q.clock||0,g=q.gesture||0,t=clock*6.9;
  pelvis.position.y=1.049+(walk?Math.sin(t*2)*.024:reduced?0:Math.sin(clock*1.14)*.005);
  torso.rotation.set(walk?.057:-g*.067,walk?Math.sin(t)*.028:g*.108,walk?Math.cos(t)*.029:0);
  head.rotation.x=(q.phase==='waiting'?-.07:0)+g*.034+(!reduced&&voice?Math.sin(clock*6.4)*.021:0);
  head.rotation.y=g*.062;
  eye.scale.y=(voice&&!reduced)?(.016+Math.pow(Math.sin(clock*6.2),2)*.012):.017;
  for(const a of arms){
   const f=Math.sin(t-a.side*1.57),gesture=a.side===1?g:g*.20;
   a.shoulder.rotation.x=(walk?f*.41:.04)-gesture*.68;
   a.shoulder.rotation.z=a.side*(.102+gesture*.23);
   a.elbow.rotation.x=-(.178+gesture*.91)+(walk?Math.max(0,f)*.11:0);
   a.wrist.rotation.z=gesture*a.side*.29;a.wrist.rotation.y=gesture*a.side*.20;
   for(const [i,f] of a.fingers.entries())f.rotation.x=.34-gesture*.28+Math.sin(clock*1.1+i*.7)*(!reduced?.07:0);
  }
  for(const l of legs){
   const f=Math.sin(t+l.side*1.57);
   l.hip.rotation.x=walk?f*.43:-.027;l.knee.rotation.x=walk?Math.max(0,-f)*.51:.072;
   l.foot.rotation.x=walk?-.16*f:0;
  }
  if(!reduced){
   planet.rotation.y=clock*.16;
   for(let i=0;i<threads.length;i++)threads[i].rotation.y=clock*(i%2?.11:-.09)+i*.45;
   for(let i=0;i<mk.length;i++)mk[i].scale.setScalar(.026+Math.pow(Math.sin(clock*2.7+i*.44),2)*.021);
  }
 }
 return {root,pose,setVisible(v){root.visible=!!v;holo.visible=!!v&&hologram;},dispose(){disposed=true;scene.remove(root,holo);safe.forEach(x=>x.dispose());}};
}
host.EdenMayakVectorArt={mount};
if(typeof module==='object'&&module.exports)module.exports={mount};
})(typeof window==='undefined'?globalThis:window);
