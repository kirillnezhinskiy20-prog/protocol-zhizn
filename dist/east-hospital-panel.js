/* Three inspectable cellular models and a focus/overlay instrument for the East Hospital. */
(function(host){
'use strict';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function mount(T,doc,container,run,{commit=()=>{},reduced=false}={}){
 const D=host.EdenEastHospitalStudy;
 const a=(tag,text,klass,parent=container)=>{const q=doc.createElement(tag);if(text)q.textContent=text;if(klass)q.className=klass;parent.appendChild(q);return q;};
 const root=a('div','','study-root'),selectors=a('div','','study-select',root),world=a('div','','study-world',root),mark=a('div','','study-mark',world);
 const tools=a('div','','study-tools',root),status=a('div','','study-readout',root),result=a('div','','study-readout',root);result.setAttribute('role','status');
 const findings=a('div','','study-readout',root);
 const report=a('section','','study-report',root);report.hidden=true;a('h3','Сводка трёх образцов','',report);
 const actions=a('div','','study-tools',report);
 function button(p,text,fn){const x=a('button',text,'',p);x.type='button';x.onclick=fn;return x;}
 const switches=new Map();
 for(const id of D.ids)switches.set(id,button(selectors,D.names[id].name,()=>{run.select(id);run.overlay('scan');update();}));
 const focusWrap=a('label','Фокус ','study-focus',tools);
 const focus=a('input','','',focusWrap);focus.type='range';focus.min=0;focus.max=100;focus.step=1;focus.setAttribute('aria-label','Фокус микроскопа');
 focus.oninput=()=>{run.move(Number(focus.value));update();};
 const number=a('output','','',focusWrap);
 const drawZone=a('div','','study-tools',root);
 const parts={
  membrane:'Мембрана',nucleus:'Ядро',marker:'Архивный маркер'
 };
 for(const [id,label] of Object.entries(parts))button(drawZone,label,()=>{
  run.overlay(id);const r=run.observe(id);
  result.textContent=r?r.note+(id==='marker'?' · '+r.marker:''):'Поле размыто. Наведи фокус, чтобы отметить наблюдение.';update();
 });
 for(const [id,txt] of [
  ['same','Человек и мышь — один вид'],['clinical','По цвету определяется происхождение клетки'],['limits','Строение похоже, но одной клетки недостаточно для определения вида']
 ])button(actions,txt,()=>{
  const q=run.conclude(id);
  if(!q)return;result.textContent=q.explanation;
  if(q.accepted){commit();actions.querySelectorAll('button').forEach(b=>b.disabled=true);}
 });
 const rotate=a('div','','study-tools',root);
 const controls=[['↶ Повернуть',()=>angle.y-=.40],['↷ Повернуть',()=>angle.y+=.40],['− Масштаб',()=>zoom=clamp(zoom-.13,.71,1.58)],['+ Масштаб',()=>zoom=clamp(zoom+.13,.71,1.58)]];
 for(const [label,f] of controls)button(rotate,label,()=>{f();draw();});
 const sc=new T.Scene();sc.background=new T.Color(0x0b2433);
 sc.add(new T.HemisphereLight(0xdbf8ff,0x293449,1.5));
 const l=new T.DirectionalLight(0xb9edff,1.26);l.position.set(1,3,4);sc.add(l);
 const v=new T.DirectionalLight(0xe4c6ff,.54);v.position.set(-2,.23,1.4);sc.add(v);
 const cam=new T.PerspectiveCamera(42,1.5,.1,18);cam.position.set(0,0,4.95);
 const cells=new Map(),assets=[];
 const variants={human:{scale:[1.05,1,.96],colors:[0x83cad9,0x986eb8],angle:0},mouse:{scale:[.85,.94,1.1],colors:[0xb6afe1,0x917abd],angle:.42},unknown:{scale:[1.06,1.04,.96],colors:[0xd78f7c,0x834873],angle:-.27}};
 for(const [id,w] of Object.entries(variants)){
  const r=host.EdenCellLab.model(T,null),g=r.group;
  Object.values(r.highlights).forEach(({marker,ring})=>{marker.visible=false;ring.visible=false;});
  const outer=g.getObjectByName('eden-cell-membrane');outer.material.color.setHex(w.colors[0]);outer.material.opacity=id==='unknown'?.26:.21;
  const nucleus=g.getObjectByName('eden-cell-nucleus');nucleus.children[1]?.material.color.setHex(w.colors[1]);
  if(id==='unknown'){
   // An obviously fictional marker rather than a real assay or engineered sequence.
   const radial=new T.TorusKnotGeometry(.39,.052,62,7,3,4),mat=new T.MeshPhysicalMaterial({color:0xb8739c,transparent:true,opacity:.67,roughness:.48,emissive:0x9b3d82,emissiveIntensity:.21});
   const e=new T.Mesh(radial,mat);e.position.set(.56,.19,-.21);e.rotation.x=.18;g.add(e);assets.push(radial,mat);
  }
  g.scale.set(...w.scale);sc.add(g);
  const ho=new T.TorusGeometry(1.02,.024,8,47),ma=new T.MeshBasicMaterial({color:w.colors[0],transparent:true,opacity:.76,depthWrite:false,blending:T.AdditiveBlending});
  const overlay=new T.Mesh(ho,ma);overlay.position.set(0,0,.06);overlay.scale.set(1.43,1.16,1.03);g.add(overlay);assets.push(ho,ma);
  const view=new T.Mesh(new T.SphereGeometry(.19,20,13),new T.MeshBasicMaterial({color:0x8befec,transparent:true,opacity:.75,wireframe:true}));
  view.position.set(.57,.11,.46);g.add(view);assets.push(view.geometry,view.material);
  cells.set(id,{r,g,overlay,view,w});
 }
 const angle={x:.11,y:-.18};let zoom=1.04,renderer=null,drag=null,stopped=false,fallback=null;
 try{
  renderer=new T.WebGLRenderer({antialias:false,powerPreference:'low-power'});renderer.setPixelRatio(1);
  renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.domElement.setAttribute('aria-label','Трёхмерная клетка. Свайп вращает модель.');
  world.insertBefore(renderer.domElement,mark);
 }catch{
  fallback=doc.createElement('canvas');fallback.width=470;fallback.height=252;fallback.setAttribute('aria-label','Схематическое изображение клетки');
  world.insertBefore(fallback,mark);
 }
 const surface=renderer?.domElement||fallback;
 surface?.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};surface.setPointerCapture?.(e.pointerId);});
 surface?.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  angle.y+=(e.clientX-drag.x)*.012;angle.x=clamp(angle.x+(e.clientY-drag.y)*.009,-1.3,1.3);drag.x=e.clientX;drag.y=e.clientY;draw();
 });
 for(const e of ['pointerup','pointercancel','lostpointercapture'])surface?.addEventListener(e,()=>{drag=null;});
 function draw(){
  if(stopped)return;
  const id=run.active,q=cells.get(id),f=Math.abs(run.focus()[id]-D.names[id].focus),k=run.overlayMode;
  if(renderer){
   const w=Math.min(570,Math.max(230,world.clientWidth||390)),h=Math.max(142,Math.min(250,Math.round(w*.46)));
   if(cam.aspect!==w/h){cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h);}
   cam.position.z=4.95/zoom;
   for(const [id,{g}] of cells)g.visible=id===run.active;
   q.g.rotation.set(angle.x,angle.y+q.w.angle,0);
   q.overlay.visible=k==='membrane';
   q.r.highlights.nucleus.ring.visible=k==='nucleus';
   q.r.highlights.nucleus.ring.scale.setScalar(.54);
   q.view.visible=k==='marker';
   renderer.domElement.style.filter='blur('+Math.min(7.5,Math.max(0,f-5)*.24).toFixed(2)+'px)';
   renderer.render(sc,cam);
  }else if(fallback){
   const p=fallback.getContext('2d');if(!p)return;
   p.clearRect(0,0,470,252);p.fillStyle='#102939';p.fillRect(0,0,470,252);p.save();p.filter='blur('+Math.min(6,f*.16)+'px)';
   p.translate(235,126);p.rotate(angle.y*.24);
   p.strokeStyle=D.names[id].color;p.fillStyle='#47839288';p.lineWidth=k==='membrane'?5:2;
   p.beginPath();p.ellipse(0,0,95*zoom,67*zoom,0,0,7);p.fill();p.stroke();
   p.fillStyle=k==='nucleus'?'#d9b8ff':'#8c68c0';p.beginPath();p.ellipse(-18,1,39*zoom,30*zoom,0,0,7);p.fill();
   p.fillStyle=id==='unknown'?'#eea082':'#89e9e9';if(k==='marker')p.fillRect(37,-34,18,18);p.restore();
  }
 }
 function update(){
  const id=run.active,rec=run.records()[id];focus.value=String(run.focus()[id]);number.textContent=focus.value;
  for(const [j,b] of switches)b.setAttribute('aria-pressed',String(j===id));
  for(const [i,b] of Array.from(drawZone.querySelectorAll('button')).entries())b.dataset.seen=rec.includes(D.required[i])?'1':'0';
  mark.textContent=run.sharp()?'РЕЗКОСТЬ СТАБИЛЬНА':'СВЕДИ ФОКУС';
  status.textContent=D.names[id].species+' · '+D.names[id].shape;
  findings.textContent='Подтверждённые слои: '+D.ids.map(k=>run.records()[k].length+'/3').join(' · ');
  report.hidden=!run.examined();
  draw();
 }
 const ob=typeof ResizeObserver==='function'?new ResizeObserver(draw):null;ob?.observe(world);update();
 return {dispose(){stopped=true;ob?.disconnect();for(const q of cells.values())q.r.dispose();assets.forEach(x=>x.dispose());renderer?.dispose();renderer?.forceContextLoss?.();root.remove();}};
}
host.EdenEastHospitalPanel={mount};
})(window);
