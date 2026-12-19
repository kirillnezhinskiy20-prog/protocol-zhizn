(function(host){
'use strict';
const doc=host.document,T=host.THREE,W=host.EdenExpeditionWorld;
if(!doc||!T||!W)return;
const $=id=>doc.getElementById(id);
const sceneNode=$('scene'),art=$('art'),controls=$('controls'),reset=$('reset');
let world,renderer,tex,canvas,picture,geometry,material,yaw=0,pitch=0,press=null;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
function dispose(){
 canvas?.remove();sceneNode.classList.remove('ready');controls.hidden=true;
 $('caption').textContent='Отдельный просмотр. Прогресс кампании не меняется.';
 tex?.dispose();geometry?.dispose();material?.dispose();world?.dispose();renderer?.dispose();
}
function start(){
 if(!art.naturalWidth)return;
 try{
  world=W.build(T,'raid',doc,{reduced:true,quality:'low',viewer:true});
  const g=world.layout,[x,z]=g.targets.secret;
  const camera=new T.PerspectiveCamera(60,1,.08,70),lookY=1.4;
  const frontZ=z+2.35;
  if(!W.pass(g,x,frontZ,false,.31))throw Error('Viewing point unavailable');
  const plans={...g,targets:{...g.targets,exhibitView:[x,frontZ]}};
  const solved=W.navigation(plans,'exhibitView',false)(...g.spawn);
  const trail=solved.length?[g.spawn,...solved]:[[x,frontZ]];
  const marked=[];
  for(let n=0;n<trail.length;n++){
   if(n){const [fromX,fromZ]=trail[n-1],[toX,toZ]=trail[n],count=Math.ceil(Math.hypot(toX-fromX,toZ-fromZ)/7.5);
    for(let i=1;i<count;i++)marked.push([fromX+(toX-fromX)*i/count,fromZ+(toZ-fromZ)*i/count]);
   }
   marked.push(trail[n]);
  }
  const last=marked.length-1,slider=$('route'),panel=$('routePanel');
  let at=last;
  slider.max=String(last);
  world.scene.add(camera);
  tex=new T.Texture(art);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;tex.repeat.set(1,709/1536);tex.offset.set(0,433/1536);tex.needsUpdate=true;
  geometry=new T.PlaneGeometry(.91,.91);material=new T.MeshBasicMaterial({map:tex,toneMapped:false});
  picture=new T.Mesh(geometry,material);picture.name='exhibit-artwork';
  picture.position.set(x,lookY,z+.071);world.scene.add(picture);
  const galleryLight=new T.PointLight(0xffc690,.95,6,1.36);
  galleryLight.position.set(x+.8,lookY+.85,z+1.6);world.scene.add(galleryLight);
  renderer=new T.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(1.5,host.devicePixelRatio||1));renderer.outputEncoding=T.sRGBEncoding;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
  function paintMap(){
   if(panel.hidden)return;
   const map=$('routeMap'),c=map.getContext('2d'),[x1,x2,z1,z2]=g.bounds;
   const k=Math.min((map.width-15)/(x2-x1),(map.height-15)/(z2-z1));
   const u=a=>map.width*.5+(a-(x1+x2)/2)*k,v=b=>map.height*.5+(b-(z1+z2)/2)*k;
   c.clearRect(0,0,map.width,map.height);
   c.fillStyle='#182c36';c.fillRect(u(x1),v(z1),(x2-x1)*k,(z2-z1)*k);
   c.fillStyle='#688188';for(const b of g.walls)c.fillRect(u(b.x-b.w*.5),v(b.z-b.d*.5),Math.max(1,b.w*k),Math.max(1,b.d*k));
   c.beginPath();c.moveTo(u(trail[0][0]),v(trail[0][1]));for(const [a,b] of trail.slice(1))c.lineTo(u(a),v(b));
   c.strokeStyle='#7edccc';c.lineWidth=2;c.stroke();
   for(const [a,b,r,col] of [[...trail[0],3,'#e1f3eb'],[x,z,4,'#ffb55d'],[camera.position.x,camera.position.z,4.2,'#83ecf7']]){
    c.beginPath();c.arc(u(a),v(b),r,0,Math.PI*2);c.fillStyle=col;c.fill();
   }
   const a=u(camera.position.x),b=v(camera.position.z);
   c.beginPath();c.moveTo(a,b);c.lineTo(a+Math.sin(yaw)*10,b-Math.cos(yaw)*10);c.lineWidth=2;c.strokeStyle='#c7feff';c.stroke();
  }
  function render(){
   const w=Math.max(2,sceneNode.clientWidth),h=Math.max(2,sceneNode.clientHeight),aspect=w/h;
   if(aspect!==camera.aspect||sceneNode.dataset.viewSize!==w+'x'+h){
    renderer.setSize(w,h,false);camera.aspect=aspect;camera.fov=aspect>.95?53:65;camera.updateProjectionMatrix();sceneNode.dataset.viewSize=w+'x'+h;
   }
   camera.rotation.set(pitch,-yaw,0,'YXZ');
   world.tick(0,camera,false,{lab:true});
   renderer.render(world.scene,camera);paintMap();
  }
  function place(index){
   at=clamp(index,0,last);
   const from=marked[at],to=marked[at+1]||[x,z];
   camera.position.set(from[0],lookY+.02,from[1]);
   yaw=Math.atan2(to[0]-from[0],from[1]-to[1]);pitch=0;
   slider.value=String(at);$('backStep').disabled=at===0;$('nextStep').disabled=at===last;
   $('position').textContent=at===last?'Тайник с котом':at===0?'Начало: обратный маяк':'По пути к тайнику · точка '+(at+1)+' из '+(last+1);
   render();
  }
  const turn=ang=>{yaw=(yaw+ang)%(2*Math.PI);render();};
  canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();dispose();},{once:true});
  sceneNode.appendChild(canvas);
  place(last);sceneNode.classList.add('ready');controls.hidden=false;
  $('caption').textContent='Веди пальцем по сцене, чтобы осмотреться на 360°. Маршрут можно пройти в обе стороны. Сохранение не меняется.';
  canvas.style.touchAction='none';
  canvas.addEventListener('pointerdown',e=>{if(press)return;press={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,b:pitch};canvas.setPointerCapture?.(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(press?.id===e.pointerId){
   yaw=press.a-(e.clientX-press.x)*.011;
   pitch=clamp(press.b+(e.clientY-press.y)*.009,-1.2,1.2);render();
  }});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(press?.id===e.pointerId)press=null;});
  host.EdenMotion?.guardLook(canvas,()=>controls.hidden===false,()=>host.innerWidth);
  reset.addEventListener('click',()=>place(last));
  $('turnLeft').addEventListener('click',()=>turn(-Math.PI/2));$('turnRight').addEventListener('click',()=>turn(Math.PI/2));$('turnBack').addEventListener('click',()=>turn(Math.PI));
  $('backStep').addEventListener('click',()=>place(at-1));$('nextStep').addEventListener('click',()=>place(at+1));
  $('entrance').addEventListener('click',()=>place(0));slider.addEventListener('input',()=>place(Number(slider.value)));
  $('showRoute').addEventListener('click',()=>{panel.hidden=!panel.hidden;$('showRoute').setAttribute('aria-expanded',String(!panel.hidden));paintMap();});
  host.addEventListener('resize',()=>{if(canvas?.isConnected)render();});
 }catch{dispose();}
}
if(art.complete)start();else art.addEventListener('load',start,{once:true});
})(window);
