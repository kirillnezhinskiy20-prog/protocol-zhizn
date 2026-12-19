/* Optional physical objects in the two existing EDEN rooms. No plot gates. */
(function(host){
'use strict';
const stations=Object.freeze({
 pod:{name:'КАПСУЛА · ОБЪЕКТ №06',x:5.10,z:31.80,angle:0},
 cabinet:{name:'ШКАФ ДЕЖУРНОЙ СМЕНЫ',x:5.10,z:34.64,angle:Math.PI},
 staff:{name:'ТЕРМИНАЛ ЭКИПАЖА',x:-5.40,z:20,angle:0},
 scan:{name:'МЕДИЦИНСКИЙ АНАЛИЗАТОР',x:2.72,z:34.15,angle:Math.PI},
 micro:{name:'МИКРОСКОП · Б-01',x:-6.015,z:20.049,angle:0}
});
function build(T,scene,doc,{still=false}={}){
 const root=new T.Group();root.name='eden-two-room-medical-kit';scene.add(root);
 const resources=[],keep=o=>(resources.push(o),o);
 const unit=keep(new T.BoxGeometry(1,1,1)),pane=keep(new T.PlaneGeometry(1,1)),bolt=keep(new T.CylinderGeometry(1,1,1,10));
 const shader=(c,rough=.52,metal=.28,e=0)=>keep(new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,emissive:c,emissiveIntensity:e}));
 const white=shader(0xb7c9d1,.43,.34,.052),steel=shader(0x6a8292,.36,.63,.074),graphite=shader(0x223340,.72,.26,.055);
 const blue=shader(0x80e0f0,.27,.12,1.02),dull=shader(0x243b51,.46,.32,.11),paper=shader(0xc9dede,.81,.04,.14),ceramic=shader(0xc4d8e0,.28,.18);
 const section={};for(const [id,p] of Object.entries(stations)){
  const g=new T.Group();g.name='eden-medical-'+id;g.position.set(p.x,0,p.z);g.rotation.y=p.angle;root.add(g);section[id]=g;
 }
 const part=(g,geo,mat,p,scale=[1,1,1],rot=[0,0,0])=>{const o=new T.Mesh(geo,mat);o.position.set(...p);o.scale.set(...scale);o.rotation.set(...rot);g.add(o);return o;};
 const block=(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>part(g,unit,m,[x,y,z],[w,h,d],[rx,ry,rz]);
 const cyl=(g,m,x,y,z,r,h,rot=0)=>part(g,bolt,m,[x,y,z],[r,h,r],[rot,0,0]);
 function picture(draw,w=512,h=256){
  const c=doc.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const texture=keep(new T.CanvasTexture(c));texture.encoding=T.sRGBEncoding;return keep(new T.MeshBasicMaterial({map:texture,toneMapped:false}));
 }
 function tag(g,title,sub,at,w,h){
  const m=picture((c,w,h)=>{
   c.fillStyle='#061a24';c.fillRect(0,0,w,h);c.fillStyle='#162d3d';c.fillRect(8,9,w-16,h-18);c.strokeStyle='#5e93a3';c.lineWidth=3;c.strokeRect(10,11,w-20,h-22);
   c.fillStyle='#81dbe9';c.fillRect(25,28,8,181);c.fillStyle='#edfaff';c.font='bold 44px monospace';c.fillText(title,52,98,w-80);
   c.fillStyle='#9fbabf';c.font='24px monospace';c.fillText(sub,52,157,w-90);
  });return part(g,pane,m,at,[w,h,1]);
 }
 const glazing=keep(new T.MeshPhysicalMaterial({color:0x9fcee0,transparent:true,opacity:.22,roughness:.19,metalness:.10,clearcoat:.92,side:T.DoubleSide,depthWrite:false}));
 const pod=section.pod;pod.userData.tapAnchor=new T.Vector3(0,1.24,1.19);
 const canopyGeometry=new T.BufferGeometry(),pts=[],uv=[],tri=[];
 function shell(arclength,z){return [.778*Math.cos(arclength),1.028+.756*Math.sin(arclength),z];}
 for(let z=0;z<=12;z++)for(let n=0;n<=24;n++){
  pts.push(...shell(n*Math.PI/24,-1.02+(z/12)*1.97));uv.push(n/24,z/12);
  if(z&&n){const i=z*25+n;tri.push(i-26,i-25,i,i-26,i,i-1);}
 }
 canopyGeometry.setAttribute('position',new T.Float32BufferAttribute(pts,3));canopyGeometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));canopyGeometry.setIndex(tri);canopyGeometry.computeVertexNormals();
 const glassSurface=keep(new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:`varying vec3 worldPoint;varying vec3 n;varying vec2 p;void main(){p=uv;vec4 w=modelMatrix*vec4(position,1.);worldPoint=w.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 worldPoint;varying vec3 n;varying vec2 p;void main(){vec3 normal=normalize(n);vec3 look=normalize(cameraPosition-worldPoint);float fres=pow(1.-abs(dot(normal,look)),2.3);vec3 refl=reflect(-look,normal);float d=(abs(refl.x)-.24)*17.;float ridge=exp(-d*d)*.14*smoothstep(.15,.55,refl.y);float edges=1.-smoothstep(.0,.075,min(p.y,1.-p.y));float opacity=.055+.20*fres+.105*edges+ridge;gl_FragColor=vec4(mix(vec3(.39,.66,.74),vec3(.77,.94,1.),clamp(fres+ridge*2.,0.,1.)),opacity);}`
 }));
 const shellMesh=part(pod,keep(canopyGeometry),glassSurface,[0,0,0]);shellMesh.name='eden-object06-empty-glazing';
 for(const z of [-1.028,.942]){
  const ends=new T.Shape();for(let i=0;i<=24;i++){const [x,y]=shell(i*Math.PI/24,z);if(i)ends.lineTo(x,y);else ends.moveTo(x,y);}ends.closePath();
  part(pod,keep(new T.ShapeGeometry(ends)),glazing,[0,0,z]);
  const rail=keep(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:13},(_,i)=>new T.Vector3(...shell(i*Math.PI/12,z)))),20,.025,7,false));
  part(pod,rail,steel,[0,0,0]);
 }
 for(const s of [-1,1]){
  block(pod,graphite,s*.790,1.043,0,.098,.113,2.13);
  block(pod,white,s*.782,1.105,0,.075,.039,2.01);
  block(pod,blue,s*.785,1.134,.334,.012,.014,.366);
  for(const z of [-.815,.780])cyl(pod,steel,s*.787,1.131,z,.019,.017);
 }
 block(pod,graphite,0,1.269,1.136,.63,.235,.066);
 const podRead=tag(pod,'ОБЪЕКТ №06','ТЕХНИЧЕСКИЙ РЕЖИМ', [0,1.272,1.175],.56,.192);
 host.EdenScreenMotion?.apply(podRead.material);
 const unlockedDetent=block(pod,steel,-.779,1.091,.742,.106,.066,.148);unlockedDetent.name='eden-object06-released-detent';
 block(pod,dull,-.779,1.090,.866,.119,.074,.042);


 const cabinet=section.cabinet;cabinet.userData.tapAnchor=new T.Vector3(0,1.19,.25);
 block(cabinet,graphite,0,.908,0,1.26,.084,.55);
 block(cabinet,white,0,1.463,0,1.24,.076,.52);
 block(cabinet,steel,0,1.17,-.244,1.19,.52,.057);
 for(const side of [-1,1])block(cabinet,white,side*.610,1.184,0,.063,.52,.53);
 block(cabinet,graphite,0,1.142,0,1.15,.050,.50);
 const door=new T.Group();door.name='eden-shift-cabinet-door';door.position.set(-.581,1.188,.264);cabinet.add(door);
 block(door,graphite,.577,0,0,1.18,.493,.037);
 block(door,white,.577,0,.024,1.11,.436,.027);
 block(door,dull,.985,0,.050,.139,.092,.028);
 block(door,steel,.986,.022,.077,.102,.018,.024);
 tag(door,'СМЕНА А','ЛИЧНЫЕ ВЕЩИ',[.432,.027,.039],.409,.141);
 cyl(cabinet,ceramic,-.369,1.235,.078,.073,.136);
 cyl(cabinet,graphite,-.369,1.307,.078,.063,.010);
 part(cabinet,keep(new T.TorusGeometry(.041,.009,6,14)),ceramic,[-.295,1.25,.079],[1,.95,1],[0,Math.PI/2,0]);
 block(cabinet,graphite,.105,.967,.091,.318,.053,.196,0,.12);
 block(cabinet,paper,.105,.997,.091,.299,.025,.177,0,.12);
 block(cabinet,dull,.17,1.021,.096,.022,.019,.150,0,-.60);
 // The service tag and rolled headset stay on the original shelf.
 // Neither creates a new hit target or player obstruction.
 const headset=keep(new T.TorusGeometry(.056,.013,8,18,Math.PI*1.72));
 part(cabinet,headset,dull,[.409,.995,.071],[1,1,1],[-Math.PI/2,0,.4]).name='eden-shift-headset-coil';
 for(const [x,z] of [[.454,.088],[.429,.019]])block(cabinet,graphite,x,.999,z,.039,.037,.028,0,-.22);
 const timeCard=block(cabinet,steel,-.162,1.228,-.169,.223,.182,.027);
 for(const x of [-.242,-.081])block(cabinet,dull,x,1.231,-.202,.024,.036,.048);
 timeCard.name='eden-shift-return-card';
 const memo=picture((c,w,h)=>{
  c.fillStyle='#efe4c8';c.fillRect(0,0,w,h);c.fillStyle='#253849';
  c.font='700 36px monospace';c.fillText('СМЕНА А',28,67);
  c.font='700 28px monospace';c.fillText('ВЕРНУСЬ / 03:17',28,123);
  c.font='24px monospace';c.fillText('НЕ ЗАКРЫВАЙТЕ ШКАФ',28,175);
 },384,206);
 part(cabinet,pane,memo,[-.162,1.229,-.151],[.207,.168,1]).name='eden-shift-return-card-print';
 const frameMat=picture((c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#2b505b');grad.addColorStop(1,'#789b9e');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.fillStyle='#8ba3ab';c.beginPath();c.arc(423,55,49,0,Math.PI*2);c.fill();
  for(let i=0;i<5;i++){
   const x=58+i*99,y=93+(i%3)*15;
   c.fillStyle=i%2?'#ddd7bd':'#b2c7d0';c.beginPath();c.ellipse(x,y,28,30,0,0,Math.PI*2);c.fill();
   c.fillStyle=i%2?'#506675':'#304955';c.beginPath();c.ellipse(x,y+78,50,53,0,0,Math.PI*2);c.fill();
  }
  c.fillStyle='#e6eceb';c.fillRect(0,h-38,w,38);c.fillStyle='#2d5360';c.font='20px monospace';c.fillText('ЭДЕМ / СМЕНА А',18,h-12);
 });
 block(cabinet,graphite,.294,1.288,.081,.235,.145,.035,-.19);
 part(cabinet,pane,frameMat,[.294,1.288,.102],[.213,.131,1],[-.19,0,0]);

 // Original white-cat print on the fixed shelf lip, visible with the
 // door open or closed. The separate historical gray-cat exhibit is untouched.
 const catPrint=picture((c,w,h)=>{
  const wash=c.createLinearGradient(0,0,w,h);wash.addColorStop(0,'#2d4d58');wash.addColorStop(.71,'#628190');wash.addColorStop(1,'#b4a07c');
  c.fillStyle=wash;c.fillRect(0,0,w,h);
  const el=(x,y,a,b,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill();};
  const poly=(q,color)=>{c.fillStyle=color;c.beginPath();q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
  for(let i=0;i<32;i++)el((i*73+17)%w,(i*31+20)%h,5+i%11,3+i%9,i%2?'#e1e2bd12':'#17394524');
  el(219,201,138,28,'#273b3e50');el(233,184,81,55,'#c1cbcc');
  el(194,181,63,59,'#eff0e8');el(258,170,41,38,'#f8f6e8');
  poly([[154,111],[158,55],[193,92]],'#f7f5eb');poly([[207,93],[240,60],[239,117]],'#e8ece8');
  poly([[160,99],[164,69],[185,95]],'#e3beb8');poly([[218,97],[235,75],[231,110]],'#dec2bd');
  el(197,121,54,45,'#fbf8ef');el(172,144,23,17,'#eae8df');el(214,143,23,17,'#f5f0e2');
  el(176,120,11,7,'#98a780');el(213,120,11,7,'#98a780');el(177,120,3,7,'#2d403c');el(212,120,3,7,'#2d403c');
  el(175,117,2,2,'#fbffff');el(210,117,2,2,'#fbffff');
  poly([[189,134],[201,134],[195,140]],'#bb9290');
  c.strokeStyle='#8c9391';c.lineWidth=1.6;
  for(const z of [-1,0,1])for(const side of [-1,1]){c.beginPath();c.moveTo(194+side*22,140+5*z);c.lineTo(194+side*59,138+9*z);c.stroke();}
  c.fillStyle='#efe5cf';c.fillRect(0,h-31,w,31);c.fillStyle='#42535a';c.font='19px monospace';c.fillText('СНЕЖКА / СМЕНА А',18,h-10);
 },384,256);
 const frame=block(cabinet,graphite,-.335,1.615,.055,.314,.222,.081);
 frame.name='eden-visible-white-cat-frame';frame.rotation.x=-.048;
 const photo=part(cabinet,pane,catPrint,[-.335,1.617,.101],[.284,.194,1],[-.048,0,0]);
 photo.name='eden-visible-white-cat-print';photo.userData.optionalDecor=true;
 const staff=section.staff;staff.userData.tapAnchor=new T.Vector3(.08,1.54,.12);
 const staffScreen=new T.Group();staffScreen.name='eden-crew-message-terminal';staffScreen.position.set(.13,1.553,-.081);staffScreen.rotation.x=-.19;staff.add(staffScreen);
 block(staff,graphite,.13,1.293,-.118,.67,.085,.43);block(staff,steel,.13,1.431,-.176,.076,.239,.11);
 block(staffScreen,graphite,0,0,0,.73,.445,.087);block(staffScreen,white,0,0,.044,.691,.405,.029);
 const staffTag=tag(staffScreen,'ЛИЧНЫЙ ТЕРМИНАЛ','01.10.2089 / 1 СООБЩЕНИЕ',[0,0,.063],.618,.342);
 host.EdenScreenMotion?.apply(staffTag.material);
 block(staff,dull,.13,1.344,.134,.515,.019,.134);for(let n=0;n<6;n++)block(staff,steel,.13+(n-2.5)*.069,1.357,.149,.042,.008,.040);
 // A real roll in the edge slot, plus its slipped audit strip under the keyboard.
 const receipt=cyl(staff,paper,-.237,1.377,.094,.035,.121,Math.PI/2);
 receipt.rotation.z=Math.PI/2;receipt.name='eden-transfer-receipt-roll';
 block(staff,steel,-.239,1.349,.098,.150,.027,.096);
 const strip=block(staff,paper,-.238,1.366,.176,.104,.004,.119,0,-.17);
 strip.name='eden-transfer-receipt-strip';
 for(let i=0;i<5;i++)block(staff,dull,-.239+(i%2?.009:0),1.369,.135+i*.016,.073-(i%3)*.008,.002,.003,0,-.17);
 const micro=new T.Group();micro.name='eden-medical-optical-microscope';section.micro.add(micro);micro.position.set(0,1.270,0);section.micro.userData.tapAnchor=new T.Vector3(0,1.468,.08);
 block(micro,graphite,0,.025,0,.36,.05,.38);block(micro,white,0,.057,0,.326,.047,.335);
 const opticalCurve=keep(new T.TubeGeometry(new T.CatmullRomCurve3([[0,.067,-.12],[0,.24,-.145],[0,.36,-.093],[0,.403,.025]].map(v=>new T.Vector3(...v))),16,.046,8,false));
 part(micro,opticalCurve,white,[0,0,0]);
 cyl(micro,graphite,0,.397,.039,.045,.176,-.28);
 cyl(micro,steel,0,.290,.015,.045,.037);
 for(const x of [-.033,.036]){cyl(micro,dull,x,.237,.016,.018,.073);cyl(micro,blue,x,.207,.016,.014,.012);}
 block(micro,steel,0,.164,.012,.221,.024,.185);
 block(micro,glazing,-.008,.182,.014,.132,.011,.077);
 for(const s of [-1,1])cyl(micro,graphite,s*.082,.229,-.089,.042,.025,Math.PI/2).rotation.z=Math.PI/2;
 block(micro,dull,.051,.172,.074,.022,.017,.024);
 // Older scene entry points without the machined bench retain the original rack.
 if(!host.EdenMachining){
  const samples=new T.Group();staff.add(samples);samples.position.set(.72,1.274,.13);
  block(samples,graphite,0,.019,0,.357,.038,.142);
  for(let i=0;i<5;i++){const x=(i-2)*.063;cyl(samples,glazing,x,.158,0,.018,.247);cyl(samples,dull,x,.094,0,.014,.111);cyl(samples,steel,x,.277,0,.020,.023);}
 }
 const scan=section.scan;scan.userData.tapAnchor=new T.Vector3(0,1.35,.248);
 block(scan,graphite,0,.105,0,.56,.14,.49);
 block(scan,white,0,.159,0,.499,.047,.436);
 block(scan,graphite,0,.630,-.040,.299,.958,.31);
 block(scan,steel,0,.725,.121,.241,.668,.047);
 block(scan,dull,0,.742,.150,.202,.578,.021);
 for(let i=0;i<5;i++)block(scan,steel,0,.460+i*.046,.164,.143,.019,.016);
 const tray=block(scan,white,0,1.241,.077,.501,.043,.348);
 tray.name='eden-human-cell-scan-tray';
 cyl(scan,graphite,-.129,1.290,.132,.066,.059);cyl(scan,blue,-.129,1.323,.132,.053,.012);
 block(scan,dull,0,1.515,-.057,.487,.314,.11,-.16);
 const scanRead=tag(scan,'ЦИТОЛОГИЯ','КОНТУР АКТИВЕН',[0,1.516,.014],.435,.247);
 scanRead.rotation.x=-.16;host.EdenScreenMotion?.apply(scanRead.material);
 let ease=0;
 function tick(dt,camera,open,hidden){
  root.visible=!hidden&&(!camera||camera.position.z>17.15&&camera.position.z<36.25);
  ease=still?(open?1:0):ease+(Number(!!open)-ease)*(1-Math.exp(-Math.max(0,dt)*9));
  door.rotation.y=-ease*1.54;
  door.userData.open=!!open;
 }
 return {root,section,door,tick,dispose(){scene.remove(root);for(const r of resources)r.dispose();}};
}
host.EdenMedicalSet={build,stations};
})(typeof window==='undefined'?globalThis:window);
