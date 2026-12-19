/* Three visibly different scientific views, from simplified 3-D models. Fiction is explicitly labeled. */
(function(host){
'use strict';
function mount(T,doc,container,run,{commit=()=>{},reduced=false}={}){
 const D=host.EdenGenesisResearch,q=D.info[run.id],assets=new Set(),keep=o=>(assets.add(o),o);
 const append=(o,t,x,k)=>{const a=doc.createElement(t);if(x)a.textContent=x;if(k)a.className=k;o.appendChild(a);return a;};
 const root=append(container,'div','','gen-research');
 const tabs=append(root,'div','','gen-tools'),stage=append(root,'div','','gen-stage');
 const indicator=append(stage,'div','ОЖИДАНИЕ ЗАМЕРА','gen-indicator');
 const status=append(root,'p',q.introduce,'gen-status');status.setAttribute('role','status');
 const ctl=append(root,'div','','gen-tools'),readout=append(root,'div','','gen-readout');
 const moves=append(root,'div','','gen-tools'),log=append(root,'div','','gen-log');
 const btn=(p,label,fn)=>{const b=append(p,'button',label);b.type='button';b.onclick=fn;return b;};
 const list=[];
 for(const [id,title] of q.trials)list.push([id,btn(tabs,title,()=>{if(run.use(id)){status.textContent='Выбран режим: '+title+'.';paint();}})]);
 const start=btn(ctl,'ЗАПУСТИТЬ СИМУЛЯЦИЮ',()=>{
  if(run.start()){status.textContent='Измеритель работает.';stamp=performance.now();paint();frameId=requestAnimationFrame(loop);}
 });
 const record=btn(ctl,'ЗАПИСАТЬ РЕЗУЛЬТАТ',()=>{
  const n=run.record();if(!n)return;
  status.textContent=n.result.name+'. Наблюдение записано.';paint();
 });
 const result=btn(ctl,'СОХРАНИТЬ ИССЛЕДОВАНИЕ',()=>{
  const done=run.conclude();if(!done)return;
  status.textContent=done;paint();commit(done);
 });
 for(const [label,x,y,z] of [['↶',0,-.34,0],['↷',0,.34,0],['Масштаб −',0,0,-.12],['Масштаб +',0,0,.12]])btn(moves,label,()=>{run.rotate(x,y,z);draw();});
 const scene=new T.Scene();scene.background=new T.Color(0x102032);scene.add(new T.HemisphereLight(0xd0edf7,0x443153,1.31));
 const light=new T.DirectionalLight(0xc8e8ff,1.25);light.position.set(1.7,3.8,4.2);scene.add(light);
 const cam=new T.PerspectiveCamera(42,1.68,.1,18);cam.position.set(0,.31,5.95);cam.lookAt(0,0,0);
 const model=new T.Group();scene.add(model);
 const spheres=keep(new T.SphereGeometry(1,21,15)),poly=keep(new T.IcosahedronGeometry(1,1)),cube=keep(new T.BoxGeometry(1,1,1)),
  cyl=keep(new T.CylinderGeometry(.50,.50,1,13));
 const physical=(c,options={})=>keep(new T.MeshPhysicalMaterial({color:c,roughness:.43,metalness:.20,...options}));
 const lit=(color,opacity=1)=>keep(new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1}));
 const plane=physical(0x5389a1),glass=physical(0x9bd5e7,{transparent:true,opacity:.27,depthWrite:false,clearcoat:.73}),
  glyph=physical(0x88b4d2,{emissive:0x58a7cb,emissiveIntensity:.24}),purple=physical(0x9783c5,{emissive:0x76569a,emissiveIntensity:.28}),
  warm=physical(0xcd9f78,{emissive:0x995671,emissiveIntensity:.20}),haze=physical(0x6bb2da,{transparent:true,opacity:.39,depthWrite:false,emissive:0x315e86,emissiveIntensity:.29});
 const activeM=lit(0xc7faff),water=lit(0xa6d7f0,.71),dyeL=lit(0x9da1ee,.82),dyeR=lit(0xefbd96,.74);
 const elements=[],relay=[],viewParts=[];
 function m(p,g,mat,x,y,z,w=1,h=1,d=1){
  const n=new T.Mesh(g,mat);p.add(n);n.position.set(x,y,z);n.scale.set(w,h,d);return n;
 }
 function join(p,from,to,mat,rad=.06){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),v=new T.Vector3().subVectors(b,a),n=v.length();
  const o=m(p,cyl,mat,(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5,rad,n,rad);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;
 }
 let orbit=[];
 if(run.id==='bio'){
  const pos=[[-1.42,.10,.08],[-.75,-.24,.15],[-.06,.27,-.11],[.71,-.20,.12],[1.45,.12,-.07]];
  for(let i=0;i<pos.length;i++){
   const [x,y,z]=pos[i],u=m(model,spheres,i%2?purple:glyph,x,y,z,.27,.25,.23);
   m(model,spheres,glass,x,y,z,.379,.335,.342);
   const dot=m(model,spheres,activeM,x,y,z+.245,.072,.064,.039);dot.visible=false;elements.push({u,dot});
   if(i){const v=pos[i-1];relay.push(join(model,v,pos[i],plane,.055));}
   if(i>0&&i<pos.length-1)for(let k=0;k<2;k++){
    const a=pos[i],b=[x+.21*Math.sin(k*2),y+.45*(k?1:-1),z+(k?.08:-.14)];
    join(model,a,b,plane,.046);
    m(model,spheres,haze,...b,.091,.087,.089);
   }
  }
  m(model,cube,plane,0,-.68,0,3.43,.101,1.13);
 }else if(run.id==='crystal'){
  const table=m(model,cube,plane,0,-.93,0,2.52,.111,1.91);
  for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
   const i=orbit.length,a=[x*.59,y*.57,z*.51],h=[a[0]+Math.sin(i*3.48)*.24,a[1]+Math.sin(i*2.39)*.20,a[2]+Math.cos(i*1.77)*.28],w=[a[0]*1.17+a[1]*.34,a[1]*.89+a[2]*.23,a[2]*1.09];
   const p=m(model,spheres,(x+y+z)%2?glyph:purple,...a,.135,.135,.135);
   orbit.push({p,a,h,w});
  }
  for(const a of orbit)for(const b of orbit){
   if(a===b||orbit.indexOf(b)<orbit.indexOf(a))continue;
   const d=Math.hypot(a.a[0]-b.a[0],a.a[1]-b.a[1],a.a[2]-b.a[2]);
   if(d<.60)relay.push(join(model,a.a,b.a,plane,.026));
  }
  for(const [x,y,z] of [[-1.11,0,0],[1.11,0,0],[0,0,-1.03]])m(model,spheres,glass,x,y,z,.10,.10,.10);
 }else{
  const fr=physical(0x3e657b,{roughness:.34});
  for(const side of [-1,1]){
   const x=side*.82;
   m(model,cube,fr,x,-.78,0,1.54,.11,1.30);
   for(const s of [-1,1]){
    m(model,cube,glass,x+s*.73,-.081,0,.057,1.29,1.23);
    m(model,cube,glass,x,-.081,s*.61,1.47,1.29,.043);
   }
   const fluid=m(model,cube,haze,x,-.48,0,1.37,.47,1.12);
   const surface=m(model,cube,water,x,-.237,0,1.39,.013,1.14);
   const dots=[];
   for(let i=0;i<20;i++){
    const u=((i*.599)%1),v=((i*.337)%1),a=((i*.431)%1);
    const geo=i%3?cube:spheres,dot=m(model,geo,side<0?dyeL:dyeR,x+(u-.5)*1.21,-.57+v*.32,(a-.5)*.98,.034,.034,.034);
    dots.push({dot,u,v,a});
   }
   viewParts.push({fluid,surface,dots,x});
  }
  m(model,cube,glass,0,-.078,.0,.072,1.32,1.223);
  for(let j=0;j<7;j++)for(let i=0;i<5;i++)m(model,spheres,plane,0,-.49+j*.147,-.44+i*.22,.043,.033,.039);
  for(let i=0;i<7;i++){
   const a=m(model,spheres,activeM,0,-.34+(.1*i),-.42+i*.133,.047,.047,.047);
   orbit.push({p:a,a:i});
  }
 }
 let renderer,frameId=0,stamp=0,halt=false,drag=null;
 try{
  renderer=new T.WebGLRenderer({antialias:false,powerPreference:'low-power'});renderer.setPixelRatio(1);
  renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.domElement.setAttribute('aria-label','Интерактивная научная модель, поверни свайпом');stage.insertBefore(renderer.domElement,indicator);
 }catch{renderer=null;append(stage,'div','3D недоступно; вид экспериментальных результатов приведён ниже.','gen-fallback');}
 const surf=renderer?.domElement;
 surf?.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};surf.setPointerCapture?.(e.pointerId);});
 surf?.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;run.rotate((e.clientY-drag.y)*.008,(e.clientX-drag.x)*.011);drag.x=e.clientX;drag.y=e.clientY;draw();});
 for(const id of ['pointerup','pointercancel','lostpointercapture'])surf?.addEventListener(id,()=>{drag=null;});
 function draw(){
  if(!renderer||halt)return;
  const w=Math.min(610,Math.max(235,stage.clientWidth||480)),h=Math.max(138,Math.min(251,Math.round(w*.44)));
  if(cam.aspect!==w/h){cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h);}
  const f=run.frame(),p=reduced&&run.running?0:f.p;
  const v=f.value;model.rotation.set(f.angles.x,f.angles.y,0);model.scale.setScalar(f.zoom);
  if(run.id==='bio'){
   for(const [i,a] of elements.entries()){
    const n=v.nodes[i];a.dot.visible=p>0&&n!==null&&p>=n;
    const gain=a.dot.visible?1+.07*(1-p):1;a.u.scale.set(.27*gain,.25*gain,.23*gain);
   }
   if(relay[2])relay[2].visible=f.active!=='gap';
  }else if(run.id==='crystal'){
   for(const [i,a] of orbit.entries()){
    const vec=v.arrange==='glass'?a.h:v.arrange==='shift'?a.w:a.a;
    a.p.position.set(...a.a.map((k,j)=>k+(vec[j]-k)*(v.arrange==='glass'?1:p)));
    a.p.scale.setScalar(.132*(.95+.065*Math.sin(i)));
   }
   glyph.color.set(v.color);purple.color.set(f.active==='warm'?0xb78bbc:0x9183c1);
   relay.forEach(a=>a.visible=v.arrange==='grid'||(v.arrange==='shift'&&p<.24));
  }else{
   for(const [i,a] of viewParts.entries()){
    const h=.425+(v.size[i]-.5)*1.40*p;
    a.fluid.scale.y=h;a.fluid.position.y=-.73+h*.5;a.surface.position.y=-.73+h;
    for(const [j,g] of a.dots.entries()){
     const initial=i===0?.19:.78,dye=initial+(v.dye[i]-initial)*p;g.dot.visible=j/(a.dots.length-1)<dye;
     g.dot.position.set(a.x+(g.u-.5)*1.24,-.71+g.v*h,(g.a-.5)*.96);
    }
   }
   for(const x of orbit){
    x.p.visible=p>0&&f.active!=='iso';
    if(x.p.visible)x.p.position.x=((p*2.54+x.a*.16)%1-.5)*1.24*(f.active==='water'?1:(x.a%2?1:-1));
   }
  }
  renderer.render(scene,cam);
 }
 function loop(t){
  if(halt)return;
  const dt=Math.max(.001,Math.min(.15,(t-(stamp||t))/1000));stamp=t;run.advance(dt);paint();
  if(run.running)frameId=requestAnimationFrame(loop);
 }
 function paint(){
  const q2=run.frame(),finished=run.done,seen=Object.keys(run.recorded).length;
  indicator.textContent=run.running?'ИЗМЕРЕНИЕ '+Math.floor(q2.p*100)+'%':q2.p===1?'ГОТОВО К ЗАПИСИ':'ОЖИДАНИЕ ЗАМЕРА';
  for(const [id,b] of list){b.setAttribute('aria-pressed',String(id===run.active));b.disabled=run.running||finished;}
  record.disabled=q2.p!==1||finished||Object.hasOwn(run.recorded,run.active);start.disabled=run.running||finished;
  result.disabled=seen!==q.trials.length||finished;result.textContent=finished?'ИССЛЕДОВАНИЕ СОХРАНЕНО':'СОХРАНИТЬ ИССЛЕДОВАНИЕ';
  readout.textContent=q2.p===1?q2.value.name:'Осмотри модель. Нажми «Запустить симуляцию», чтобы получить измерение.';
  log.textContent='Наблюдения: '+seen+' / '+q.trials.length+' · '+q.id;
  draw();
 }
 const ob=typeof ResizeObserver==='function'?new ResizeObserver(draw):null;ob?.observe(stage);paint();
 return {dispose(){halt=true;cancelAnimationFrame(frameId);ob?.disconnect();assets.forEach(x=>x.dispose());renderer?.dispose();renderer?.forceContextLoss?.();root.remove();}};
}
host.EdenGenesisResearchPanel={mount};
})(window);
