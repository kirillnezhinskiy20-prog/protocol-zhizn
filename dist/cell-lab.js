/* Object 07 / schematic human cell. Original mesh and educational copy. */
(function(host){
'use strict';
const data=Object.freeze({
 nucleus:{name:'Ядро',note:'В ядре хранится основная часть ДНК клетки. Доступ к генам помогает клетке управлять тем, какие белки она производит.'},
 cytoplasm:{name:'Цитоплазма',note:'Всё внутри клеточной мембраны за пределами ядра. Она включает водную среду и органеллы; в ней идут многие реакции обмена веществ.'},
 membrane:{name:'Клеточная мембрана',note:'Двойной слой липидов с белками отделяет клетку от среды и избирательно пропускает вещества.'},
 mitochondria:{name:'Митохондрии',note:'На складках внутренней мембраны образуется значительная часть АТФ при клеточном дыхании. АТФ снабжает процессы клетки энергией.'}
});
const order=['membrane','cytoplasm','nucleus','mitochondria'];
function tracker(){
 let index=0,seen=[];
 return {get target(){return order[index]??null;},get count(){return seen.length;},get done(){return seen.length===4;},select(key){
  if(!Object.hasOwn(data,key))return {matched:false,note:'Выбери участок на модели.'};
  const match=key===order[index];if(match){seen.push(key);index++;}
  return {matched:match,name:data[key].name,note:data[key].note,done:seen.length===4};
 }};
}
function model(T,doc){
 const group=new T.Group();group.name='eden-human-cell-schematic';
 const disposables=new Set(),keep=o=>(disposables.add(o),o);
 const membrane=new T.MeshPhysicalMaterial({color:0x7ccad3,transparent:true,opacity:.155,roughness:.27,metalness:.06,clearcoat:.7,depthWrite:false,side:T.DoubleSide});
 const hullGeo=keep(new T.SphereGeometry(1,48,32));
 const hullPoints=hullGeo.attributes.position;
 for(let i=0;i<hullPoints.count;i++){
  const x=hullPoints.getX(i),y=hullPoints.getY(i),z=hullPoints.getZ(i),w=1+.088*Math.sin(5*x+3*y)*Math.cos(5*z+2*y)+.030*Math.cos(9*y+4*z);
  hullPoints.setXYZ(i,x*1.38*w,y*1.13*w,z*1.02*w);
 }
 hullGeo.computeVertexNormals();
 const outer=new T.Mesh(hullGeo,keep(membrane));outer.name='eden-cell-membrane';outer.renderOrder=5;group.add(outer);
 const dot=keep(new T.SphereGeometry(1,15,12)),tubeRing=keep(new T.TorusGeometry(1,.025,7,32));
 const solid=(color,em=.2)=>keep(new T.MeshStandardMaterial({color,roughness:.43,metalness:.15,emissive:color,emissiveIntensity:em}));
 const teal=solid(0x398aa4,.19),purple=solid(0x8c65bf,.19),pale=solid(0xe4c7f7,.36),orange=solid(0xd67a4c,.28),gold=solid(0xffc595,.30);
 function mesh(parent,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
 const nucleus=new T.Group();nucleus.name='eden-cell-nucleus';nucleus.position.set(-.22,.13,.19);group.add(nucleus);
 const nucleusEnvelope=keep(new T.MeshPhysicalMaterial({color:0xb480d9,transparent:true,opacity:.59,roughness:.31,side:T.DoubleSide,depthWrite:false}));
 mesh(nucleus,dot,nucleusEnvelope,0,0,0,.535,.462,.405);
 mesh(nucleus,dot,purple,-.075,.029,.045,.346,.308,.249);
 mesh(nucleus,dot,pale,.063,.050,.227,.098,.091,.080).name='eden-cell-nucleolus';
 for(let i=0;i<11;i++){const a=i*.571;const loop=mesh(nucleus,tubeRing,pale,.49*Math.cos(a),.404*Math.sin(a),.115,.030,.030,.023);loop.rotation.y=.56*Math.cos(a);}
 const mitoNodes=[];
 for(const [x,y,z,phi] of [[.72,-.34,.40,-.48],[.54,.59,-.31,.55],[-.64,-.51,-.24,-.58]]){
  const g=new T.Group();g.name='eden-cell-mitochondrion';g.position.set(x,y,z);g.rotation.set(.13,-.40,phi);group.add(g);mitoNodes.push(g);
  mesh(g,dot,keep(new T.MeshPhysicalMaterial({color:0xbe5738,opacity:.34,transparent:true,roughness:.38,side:T.DoubleSide,depthWrite:false})),0,0,0,.242,.123,.095);
  mesh(g,dot,orange,0,-.013,-.012,.220,.095,.066);
  const pts=Array.from({length:25},(_,j)=>new T.Vector3((j-12)*.015,.042*Math.sin(j*Math.PI/2.5),.061+.009*Math.cos(j*.55)));
  mesh(g,keep(new T.TubeGeometry(new T.CatmullRomCurve3(pts),37,.010,6,false)),gold,0,0,0);
 }
 // Fine dots suggest an aqueous cytoplasm, not a second organelle.
 const cloud=[],seed=(i)=>Math.sin(i*12.9898)*43758.5453;
 for(let i=0;i<170;i++){
  const a=i*2.39,y=1-2*(i+.5)/170,t=Math.sqrt(1-y*y),r=.56+.30*(seed(i)-Math.floor(seed(i)));
  cloud.push(1.38*r*t*Math.cos(a),r*y,r*t*Math.sin(a));
 }
 const dots=keep(new T.BufferGeometry());dots.setAttribute('position',new T.Float32BufferAttribute(cloud,3));
 group.add(new T.Points(dots,keep(new T.PointsMaterial({color:0x77c8dc,size:.024,transparent:true,opacity:.72,depthWrite:false}))));
 for(let layer=0;layer<3;layer++){
  const nodes=Array.from({length:10},(_,i)=>new T.Vector3(-.25+i*.065,-.44-layer*.055,-.05 +.20*Math.sin(i*.48+layer*.20)));
  mesh(group,keep(new T.TubeGeometry(new T.CatmullRomCurve3(nodes),22,.012,6,false)),teal,0,0,0);
 }
 const highlights={};
 for(const [key,x,y,z] of [['membrane',1.22,.21,.49],['cytoplasm',-.74,.61,.45],['nucleus',-.23,.16,.675],['mitochondria',.72,-.34,.627]]){
  const marker=mesh(group,dot,keep(new T.MeshBasicMaterial({color:0xa8efff,toneMapped:false})),x,y,z,.041,.041,.041);
  const ring=mesh(group,tubeRing,keep(new T.MeshBasicMaterial({color:0x82eaf5,transparent:true,opacity:.65,toneMapped:false})),x,y,z,.085,.085,.085);
  marker.userData.key=ring.userData.key=key;marker.renderOrder=7;ring.renderOrder=7;
  if(doc){const canvas=doc.createElement('canvas');canvas.width=canvas.height=64;const brush=canvas.getContext('2d');
   if(brush){
    brush.fillStyle='#061d2a';brush.fillRect(6,6,52,52);brush.strokeStyle='#7edce9';brush.lineWidth=3;brush.strokeRect(7,7,50,50);
    brush.fillStyle='#e3f6ff';brush.textAlign='center';brush.font='bold 34px monospace';brush.fillText(String(['cytoplasm','nucleus','membrane','mitochondria'].indexOf(key)+1),32,44);
    const tx=keep(new T.CanvasTexture(canvas));tx.encoding=T.sRGBEncoding;
    const label=new T.Sprite(keep(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true,toneMapped:false})));
    label.position.set(x+.10,y+.09,z+.01);label.scale.set(.158,.158,1);label.renderOrder=8;group.add(label);
   }
  }
  highlights[key]={marker,ring};
 }
 return {group,highlights,dispose(){for(const r of disposables)r.dispose();}};
}
function mount(T,doc,container,{complete=()=>{},repeat=false}={}){
 const run=tracker(),asset=model(T,doc);
 const sc=new T.Scene();sc.background=new T.Color(0x081b27);sc.add(asset.group,new T.HemisphereLight(0xddf8ff,0x293449,1.24));
 for(const [x,y,z,i] of [[2.3,3.8,4.0,1.25],[-3.4,.4,2.1,.64]]){
  const l=new T.DirectionalLight(0xc9f0ff,i);l.position.set(x,y,z);sc.add(l);
 }
 const cam=new T.PerspectiveCamera(42,1.55,.1,17);cam.position.z=5.1;
 const area=doc.createElement('div');area.className='eden-cell-view';container.appendChild(area);
 const result=doc.createElement('div');result.className='eden-cell-result';result.setAttribute('role','status');container.appendChild(result);
 const status=doc.createElement('div');status.className='eden-cell-task';status.setAttribute('role','status');container.appendChild(status);
 const controls=doc.createElement('div');controls.className='eden-cell-tools';container.appendChild(controls);
 const button=(label,fn)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;controls.appendChild(b);return b;};
 let renderer,selected=null,closed=false,angleX=.11,angleY=-.20,scale=1.17,timer=null,drag=null;
 let dismissed=false;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 try{renderer=new T.WebGLRenderer({antialias:false,powerPreference:'low-power'});area.appendChild(renderer.domElement);
  renderer.setPixelRatio(1);renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;
 }catch{renderer=null;area.textContent='Предпросмотр 3D недоступен. Остальные части игры работают.';}
 function render(){
  if(!renderer||closed)return;
  const w=Math.min(620,Math.max(260,area.clientWidth||480)),h=Math.min(313,Math.round(w*.60));
  if(cam.aspect!==w/h){cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h);}
  cam.position.z=5.1/scale;asset.group.rotation.set(angleX,angleY,0);
  for(const [key,value] of Object.entries(asset.highlights)){
   value.ring.material.color.setHex(key===selected?0xffce81:0x82eaf5);
   value.ring.quaternion.copy(asset.group.quaternion).invert();
  }
  renderer.render(sc,cam);
 }
 function say(){status.textContent=run.done?'4 / 4 · Диагностика завершена.':(run.count+' / 4 · Найди на модели: '+data[run.target].name.toLowerCase()+'.');}
 function pick(key){
  if(closed)return false;
  const hit=run.select(key);
  if(!hit.name)return false;selected=key;
  result.textContent=(hit.matched?'Отмечено. ':'Выбрана другая структура. ')+hit.name+' · '+hit.note;
  if(hit.done&&!dismissed){
   dismissed=true;
   result.textContent='Клеточная структура стабильна. Признаки заражения отсутствуют. Обнаружено неизвестное отклонение.';
   if(!repeat)complete();
   clearTimeout(timer);
   timer=setTimeout(()=>{if(!closed)result.textContent='Клеточная структура стабильна. Признаки заражения отсутствуют.';},2800);
  }
  say();render();return hit.matched;
 }
 say();
 button('↶ Повернуть',()=>{angleY-=.38;render();});button('↷ Повернуть',()=>{angleY+=.38;render();});
 button('− Масштаб',()=>{scale=clamp(scale-.14,.75,1.48);render();});button('+ Масштаб',()=>{scale=clamp(scale+.14,.75,1.48);render();});
 const areas=['cytoplasm','nucleus','membrane','mitochondria'];
 button('Вернуть исходный ракурс',()=>{angleX=.11;angleY=-.20;scale=1.17;render();});
 for(const [i,key] of areas.entries())button('Область '+(i+1),()=>pick(key));
 const legend=doc.createElement('details'),caption=doc.createElement('summary'),list=doc.createElement('ol');
 caption.textContent='Подсказки к областям и управление';
 for(const [i,clue] of ['Внутренняя водная среда между органеллами','Крупная область внутри клетки','Тонкая граница клетки','Небольшая область с внутренними складками'].entries()){
  const row=doc.createElement('li');row.textContent='Область '+(i+1)+': '+clue+'.';list.appendChild(row);
 }
 const hint=doc.createElement('p');hint.textContent='На модели стрелки меняют ракурс, клавиши 1–4 выбирают область. Кнопки тоже работают.';
 legend.appendChild(caption);legend.appendChild(list);legend.appendChild(hint);container.appendChild(legend);
 const surface=renderer?.domElement;
 if(surface){
  surface.tabIndex=0;
  surface.setAttribute?.('aria-label','Интерактивная клетка. Свайп вращает, касание выбирает область.');
  surface.addEventListener?.('keydown',e=>{
   const k=e.key;
   if(/^[1-4]$/.test(k)){pick(areas[Number(k)-1]);e.preventDefault?.();e.stopPropagation?.();return;}
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(k))return;
   e.preventDefault?.();e.stopPropagation?.();
   if(k==='Home'){angleX=.11;angleY=-.20;scale=1.17;}
   else if(k==='ArrowLeft'||k==='ArrowRight')angleY+=k.endsWith('Right')?.24:-.24;
   else angleX=clamp(angleX+(k.endsWith('Up')?.17:-.17),-1.28,1.28);
   render();
  });
  surface.addEventListener?.('pointerdown',e=>{if(drag||e.button>0)return;drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,id:e.pointerId};surface.setPointerCapture?.(e.pointerId);});
  surface.addEventListener?.('pointermove',e=>{if(drag?.id!==e.pointerId)return;const x=e.clientX,y=e.clientY;
   if(Math.hypot(x-drag.x0,y-drag.y0)>5)drag.moved=true;if(drag.moved){angleY+=(x-drag.x)*.011;angleX=clamp(angleX+(y-drag.y)*.009,-1.28,1.28);render();}
   drag.x=x;drag.y=y;
  });
  surface.addEventListener?.('pointerup',e=>{if(drag?.id!==e.pointerId)return;const moved=drag.moved;drag=null;if(moved)return;
   const box=surface.getBoundingClientRect(),p=new T.Vector2((e.clientX-box.left)/box.width*2-1,-((e.clientY-box.top)/box.height)*2+1);
   const ray=new T.Raycaster();ray.setFromCamera(p,cam);
   const all=Object.values(asset.highlights).flatMap(v=>[v.marker,v.ring]);
   const hit=ray.intersectObjects(all)[0];if(hit)pick(hit.object.userData.key);
  });
  surface.addEventListener?.('pointercancel',e=>{if(drag?.id===e.pointerId)drag=null;});
  surface.addEventListener?.('wheel',e=>{e.preventDefault();scale=clamp(scale-Math.sign(e.deltaY)*.10,.75,1.48);render();},{passive:false});
 }
 const resize=typeof ResizeObserver==='function'?new ResizeObserver(render):null;resize?.observe(area);
 render();
 return {pick,run,dispose(){closed=true;resize?.disconnect();clearTimeout(timer);asset.dispose();renderer?.dispose?.();renderer?.forceContextLoss?.();}};
}
host.EdenCellLab={mount,model,tracker,data};
if(typeof module==='object'&&module.exports)module.exports=host.EdenCellLab;
})(typeof window==='undefined'?globalThis:window);
