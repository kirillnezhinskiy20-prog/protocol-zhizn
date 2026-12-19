/* One preview renderer per open pet panel. Models are replaced, not retained. */
(function(host){
'use strict';
function fitDistance(width,height,aspect,fov){
 const v=Math.tan(fov*Math.PI/360),h=v*Math.max(.2,aspect);
 return Math.max(height/(2*v),width/(2*h))*1.28+.18;
}
function create(T,source){
 let renderer=null, scene=null, camera=null, model=null, canvas=null, age=0, angle=0, held=0;
 const baseResources=[];
 function setup(){
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor?.(0,0);renderer.setPixelRatio(1);
  renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.17;
  scene=new T.Scene();camera=new T.PerspectiveCamera(35,320/420,.02,5);
  camera.position.set(.19,.42,1.28);camera.lookAt(0,.29,0);
  for(const [rt,rb,h,y,color,glow] of [[.34,.38,.058,-.036,0x263645,0],[.32,.34,.018,.002,0x457786,0x1d4b52],[.30,.30,.012,.014,0x45535e,0]]){
   const geo=new T.CylinderGeometry(rt,rb,h,56);
   const mat=new T.MeshStandardMaterial({color,roughness:.5,metalness:.45,emissive:glow,emissiveIntensity:.7});
   baseResources.push(geo,mat);const plinth=new T.Mesh(geo,mat);plinth.position.y=y;scene.add(plinth);
  }
  scene.add(new T.HemisphereLight(0xdceafd,0x716171,1.23));
  for(const [color,intensity,x,y,z] of [[0xffede0,1.9,.8,1.4,1.0],[0x91d6ff,.95,-.65,.7,.4],[0xffbbab,1.7,.3,1.1,-.8]]){
   const light=new T.DirectionalLight(color,intensity);light.position.set(x,y,z);scene.add(light);
  }
 }
 function paint(){
  if(!canvas||!model||!renderer)return;
  renderer.render(scene,camera);
  const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(renderer.domElement,0,0);
  canvas.dataset.preview='rendered';
 }
 function select(target,id){
  model?.dispose();canvas=target;
  try{
   if(!renderer)setup();
   renderer.setSize(canvas.width,canvas.height,false);
   model=source.build(T,id);const chosen=model;
   if(!model)throw new Error('Companion model unavailable');
   scene.add(model.root);age=angle=held=0;
   const box=new T.Box3().setFromObject(model.root),size=model.pixel?{x:.54,y:.56}:box.getSize(new T.Vector3());
   const midY=model.pixel?.26:Math.max(.24,size.y*.46);
   camera.aspect=canvas.width/canvas.height;
   camera.position.set(.15,midY+.13,fitDistance(Math.max(.76,size.x),size.y+.15,camera.aspect,camera.fov));
   camera.lookAt(0,midY,0);camera.updateProjectionMatrix();paint();
   return ()=>{chosen.dispose();if(model===chosen)model=null;};
  }catch{
   canvas.dataset.preview='unavailable';canvas.setAttribute('aria-label','3D-просмотр недоступен на этом устройстве');
   return null;
  }
 }
 function tick(dt,still=false){
  if(!model||!canvas)return;
  age+=dt;held=Math.max(0,held-dt);
  if(!still&&!held)angle+=(dt*.54);
  const a=Math.atan2(Math.sin(angle),Math.cos(angle));
  model.root.rotation.y=model.pixel?0:a;model.tick(dt,{facing:a,still});paint();
 }
 function rotate(delta){if(Number.isFinite(delta)){angle+=delta;held=2;tick(0,true);}}
 function dispose(){model?.dispose();model=null;canvas=null;for(const x of baseResources.splice(0))x.dispose();renderer?.dispose();renderer?.forceContextLoss?.();renderer=null;}
 return {select,tick,rotate,dispose};
}
host.EdenPetPreview={create,fitDistance};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetPreview;
})(typeof window==='undefined'?globalThis:window);
