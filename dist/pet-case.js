/* EDEN PR-01 companion transfer case. Pure art/animation; context is owned by Eden. */
(function(host){
'use strict';
const TITLE='КОНТЕЙНЕР ПИТОМЦЕВ';
const POSE=Object.freeze({x:-3.23,z:35.66,w:.72,d:.46});
function build(T,doc){
 const root=new T.Group();root.name='eden-pr01-pet-case';root.rotation.y=Math.PI;root.scale.set(.78,1,.80);root.userData.tapAnchor=new T.Vector3(0,.52,.22);
 const m=(color,roughness,metalness,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
 const ceramic=m(0x9cadba,.39,.61), graphite=m(0x202c38,.63,.24), titanium=m(0x587184,.32,.71), seal=m(0x101d25,.82,.04);
 const pulse=m(0x86ecff,.29,.45,{emissive:0x50cde8,emissiveIntensity:.62});
 const fastener=m(0x243b4c,.27,.68), inlay=m(0x385264,.73,.11);
 const brushed=m(0x71899a,.41,.76);
 const lens=new T.MeshPhysicalMaterial({color:0xb4e5f3,roughness:.17,metalness:.18,
  clearcoat:.88,clearcoatRoughness:.16,transparent:true,opacity:.46,depthWrite:false});
 const rib=m(0x34434f,.77,.24);
 const cube=new T.BoxGeometry(1,1,1);
 function part(g,material,x,y,z,w,h,d){
  const n=new T.Mesh(cube,material);n.position.set(x,y,z);n.scale.set(w,h,d);n.receiveShadow=true;g.add(n);return n;
 }
 function shell(g,material,y,w,h,d){
  const s=new T.Shape(), a=w/2,b=h/2,c=.045;
  s.moveTo(-a+c,-b);s.lineTo(a-c,-b);s.lineTo(a,-b+c);s.lineTo(a,b-c);
  s.lineTo(a-c,b);s.lineTo(-a+c,b);s.lineTo(-a,b-c);s.lineTo(-a,-b+c);s.closePath();
  const geo=new T.ExtrudeGeometry(s,{depth:d-.018,bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:1,steps:1});
  geo.translate(0,0,-(d-.018)*.5);
  const n=new T.Mesh(geo,material);n.position.y=y;n.castShadow=true;n.receiveShadow=true;g.add(n);
 }
 const axisY=.488,axisZ=-.247;
 shell(root,graphite,.236,.89,.324,.54);shell(root,titanium,.125,.92,.106,.55);
 // A recessed lower cradle instead of a solid plate underneath the lid.
 const bay=new T.Group();bay.name='eden-pr01-pet-case-recess';root.add(bay);
 part(bay,seal,0,.402,0,.814,.023,.463);
 for(const side of [-1,1]){
  part(bay,titanium,side*.405,.44,0,.047,.067,.494);
  part(bay,seal,side*.376,.435,0,.022,.053,.445);
  part(bay,inlay,0,.439,side*.232,.791,.067,.037);
  part(bay,fastener,side*.27,.415,0,.052,.013,.35);
  for(const z of [-.184,.184])part(root,seal,side*.33,.039,z,.17,.075,.147);
  part(root,ceramic,side*.41,.283,.193,.103,.288,.143);
  part(root,fastener,side*.30,.395,.276,.108,.13,.025);
  part(root,pulse,side*.30,.391,.29,.052,.025,.005);
  for(let i=0;i<3;i++)part(root,seal,side*(.21+i*.047),.2,.277,.024,.024,.006);
 }
 for(let i=0;i<5;i++)part(bay,titanium,0,.415,-.143+i*.068,.42,.009,.014);
 const lid=new T.Group();lid.name='eden-pr01-pet-case-lid';lid.position.set(0,axisY,axisZ);root.add(lid);
 const cap=new T.Group();cap.position.z=-axisZ;lid.add(cap);
 shell(cap,ceramic,.05,.91,.095,.544);
 part(cap,seal,0,.006,0,.808,.013,.429);
 part(cap,brushed,0,.104,0,.63,.015,.29);
 const opticalFrame=part(cap,fastener,0,.113,.012,.50,.017,.205);
 opticalFrame.name='eden-pr01-optics-frame';
 part(cap,seal,0,.124,.012,.462,.009,.176);
 for(let i=0;i<5;i++){
  const bar=part(cap,i===3?ceramic:pulse,(i-2)*.074,.133,.012,.046,.006,.116);
  bar.name='eden-pr01-optical-indicator';
 }
 const cover=part(cap,lens,0,.143,.012,.469,.015,.179);
 cover.name='eden-pr01-glazed-cover';cover.renderOrder=2;
 for(const side of [-1,1]){
  part(cap,brushed,side*.267,.115,-.103,.026,.008,.077);
  for(let n=0;n<3;n++)part(cap,rib,side*.272,.120,-.124+n*.019,.015,.005,.006);
 }
 part(cap,graphite,0,.09,.253,.25,.046,.069);
 part(cap,pulse,0,.077,.29,.152,.014,.006);
 const barrels=new T.CylinderGeometry(.025,.025,1,16),pin=new T.CylinderGeometry(.012,.012,1,12);
 function barrel(g,geometry,material,x,y,z,width){
  const n=new T.Mesh(geometry,material);n.rotation.z=Math.PI/2;n.position.set(x,y,z);n.scale.y=width;g.add(n);return n;
 }
 for(const side of [-1,1]){
  const hx=side*.294;
  const fixed=new T.Group();fixed.name='eden-pr01-fixed-hinge';fixed.position.set(hx,axisY,axisZ);root.add(fixed);
  part(fixed,fastener,0,-.025,.004,.143,.055,.052);
  barrel(fixed,pin,ceramic,0,0,0,.169);
  for(const edge of [-1,1])barrel(fixed,barrels,titanium,edge*.058,0,0,.036);
  const leaf=new T.Group();leaf.name='eden-pr01-moving-hinge';leaf.position.x=hx;lid.add(leaf);
  barrel(leaf,barrels,graphite,0,0,0,.070);
  part(leaf,titanium,0,.011,.021,.089,.030,.059);
  part(cap,graphite,side*.308,.108,.169,.10,.014,.05);
 }
 const latch=new T.Group();latch.name='eden-pr01-pet-case-latch';latch.position.set(0,.468,.268);root.add(latch);
 part(latch,fastener,0,-.025,.005,.154,.073,.043);
 const latchHook=part(latch,titanium,0,.014,-.008,.105,.038,.045);
 const reach=new T.Group();reach.name='eden-pr01-latch-touch';reach.position.set(0,-.021,.034);latch.add(reach);
 let tapLight=0;
 root.userData.journalFX={touch:reach,alpha:value=>{tapLight=value;}};
 part(latch,pulse,0,-.032,.030,.072,.010,.003);
 const canvas=doc.createElement('canvas');canvas.width=448;canvas.height=132;
 const c=canvas.getContext('2d');c.fillStyle='#061c29';c.fillRect(0,0,448,132);
 c.fillStyle='#68dbea';c.fillRect(13,16,7,100);c.fillStyle='#e3f7ff';c.font='bold 34px monospace';c.fillText('ПИТОМЦЫ',36,54);
 c.fillStyle='#91b6c8';c.font='19px monospace';c.fillText('PET MODULE / PR-01',36,96);
 // A paw silhouette identifies the low cyan case even when Cyrillic letters are small.
 c.fillStyle='#7ce4ef';
 for(const [x,y,r] of [[372,76,15],[347,53,8],[361,41,9],[381,41,9],[395,54,8]]){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 const map=new T.CanvasTexture(canvas);map.encoding=T.sRGBEncoding;
 const tag=new T.Mesh(new T.PlaneGeometry(.379,.112),new T.MeshBasicMaterial({map,toneMapped:false}));
 tag.name='eden-pr01-paw-mark';tag.position.set(0,.291,.281);root.add(tag);
 let age=0;
 function tick(dt,opened,still){
  const goal=opened?1:0;age=still?goal:age+(goal-age)*(1-Math.exp(-Math.min(.1,Math.max(0,dt))*12));
  const release=Math.min(1,age/.17),lift=Math.max(0,(age-.10)/.90);
  latchHook.position.y=.014-.043*release;
  lid.rotation.x=-1.24*lift;pulse.emissiveIntensity=.62+.53*age+tapLight;
 }
 return {root,lid,latchHook,tick};
}
host.EdenPetCase={TITLE,POSE,build};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetCase;
})(typeof window==='undefined'?globalThis:window);
