/* Ground movement uses swept Eden collision, with route search only when direct following fails. */
(function(host){
'use strict';
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const capTurn=x=>clamp(x,-.80,.80);
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function followSpeed(previous,dt,distance,playerDistance,visibleDistance=Infinity){
 const remaining=Math.max(0,Math.min(distance-.17,playerDistance-1.11,visibleDistance-2.24));
 if(remaining<.002)return {speed:0,step:0};
 const cap=playerDistance>2.55?3.55:1.58;
 const goal=Math.min(cap,Math.sqrt(2*7.8*remaining),remaining*8);
 const velocity=previous+clamp(goal-previous,-9.6*dt,6.8*dt);
 const step=Math.min(remaining,velocity*dt);
 return {speed:step/Math.max(.001,dt),step};
}
// Intersection with the companion's standing volume, not with the floor near it.
function gazeDistance(origin,dir,x,z,height,radius){
 let near=0,far=4.1;
 for(const [at,v,min,max] of [[origin.x,dir.x,x-radius,x+radius],[origin.y,dir.y,.08,height],[origin.z,dir.z,z-radius,z+radius]]){
  if(Math.abs(v)<1e-8){if(at<min||at>max)return null;continue;}
  const a=(min-at)/v,b=(max-at)/v;
  near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));
  if(far<near)return null;
 }
 return near>=.03?near:null;
}
const DOZE_AT=40;
function restClock(previous,dt,{input=false,paused=false,threat=false,performing=false,moving=false,near=true}={}){
 if(input||threat||moving||!near)return 0;
 return paused||performing?previous:Math.min(DOZE_AT,previous+dt);
}
function sleepMark(T,root){
 const canvas=host.document?.createElement?.('canvas');if(!canvas)return null;
 canvas.width=128;canvas.height=72;
 const c=canvas.getContext?.('2d');if(!c)return null;
 c.font='700 31px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.lineWidth=7;c.strokeStyle='#122434';c.strokeText('Z z z',63,32);
 c.fillStyle='#aaeaff';c.fillText('Z z z',63,32); // Vector-style 💤; no emoji font dependency.
 const texture=new T.CanvasTexture(canvas);texture.encoding=T.sRGBEncoding;
 const mat=new T.SpriteMaterial({map:texture,depthWrite:false,transparent:true});
 const node=new T.Sprite(mat);node.name='companion-asleep-zz';node.scale.set(.25,.141,1);node.raycast=()=>{};root.add(node);
 return {node,dispose(){root.remove(node);mat.dispose();texture.dispose();}};
}
function segmentFree(ax,az,bx,bz,bodies,clearance){
 const dx=bx-ax,dz=bz-az,d2=dx*dx+dz*dz;
 return bodies.every(({x,z,r})=>{
  const min=r+clearance,u=d2?clamp(((x-ax)*dx+(z-az)*dz)/d2,0,1):0;
  return (ax+dx*u-x)**2+(az+dz*u-z)**2>=min*min-1e-8;
 });
}
function arrival(T,parent,color=0x9feeff){
 const geometry=new T.RingGeometry(.175,.204,32);
 const material=new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
 const mesh=new T.Mesh(geometry,material);mesh.name='companion-arrival-ring';
 mesh.position.y=.018;mesh.rotation.x=-Math.PI/2;mesh.raycast=()=>{};parent.add(mesh);
 return {mesh,tick(u){mesh.visible=u<1;mesh.scale.setScalar(.60+u*.90);material.opacity=.8*Math.sin(Math.PI*u);},
  dispose(){parent.remove(mesh);geometry.dispose();material.dispose();}};
}
function mount(T,{scene,camera,models,state,nav,pass,wallRay,key,announce,bodies=()=>[],armed=()=>false,ground=()=>0,flyPass=(x,y,z,r)=>pass(x,z,r),bounds=()=>[-8.55,8.55,12.2,36.13]}){
 let active=null,selected=null,route=[],navGrid=null,navKey=null,replan=0,pathGoal=null,age=0,cueSpan=0,sees=false,voice=0,gesture='',sceneClock=null,sceneTime=0,sceneCue='';
 const clearance=.155,dir=new T.Vector3(),aimSmooth=new T.Vector2(),idleAt=new T.Vector3(),idleFacing=new T.Vector3();
 function clearStatic(ax,az,bx,bz){
  const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/.1));
  for(let i=1;i<=n;i++){
   const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n,
         a=ax+(bx-ax)*(i-1)/n,b=az+(bz-az)*(i-1)/n;
   if(!supported(x,z)||Math.abs(ground(x,z)-ground(a,b))>.20)return false;
  }
  return true;
 }
 let obstacles=[];
 function supported(x,z){
   const h=ground(x,z);return Number.isFinite(h)&&pass(x,z,clearance);
 }
 const clear=(ax,az,bx,bz)=>clearStatic(ax,az,bx,bz)&&segmentFree(ax,az,bx,bz,obstacles,clearance);
 function detour(x,z,tx,tz){
  const d=Math.hypot(tx-x,tz-z);if(d<.03)return null;
  const dx=(tx-x)/d,dz=(tz-z)/d;
  for(const a of [.62,.98,1.35])for(const side of [-1,1]){
   const hx=x+dx*.17-side*dz*a,hz=z+dz*.17+side*dx*a;
   if(clear(x,z,hx,hz))return [hx,hz];
  }
  return null;
 }
 function set(id,{reset=false,entry=null,signal='standard'}={}){
  if(!reset&&id===selected)return true;
  if(id!==null&&id!==undefined&&!state.valid(id))return false;
  const model=state.valid(id)?models.build(T,id):null;
  if(state.valid(id)&&!model)return false;
  active?.arrival?.dispose();active?.sleepMark?.dispose();active?.emitter?.dispose();active?.model.dispose();active=null;selected=id;route=[];navGrid=null;replan=0;pathGoal=null;age=0;voice=0;gesture='';sees=false;sceneClock=null;sceneTime=0;sceneCue='';aimSmooth.set(0,0);
  if(!model)return true;
  model.root.visible=false;scene.add(model.root);
  const cues=state.actions(id,event=>{
   const cue=announce(event,id);
   if(cue===false)return false;
   sceneTime=0;sceneClock=cue?.time??null;sceneCue=event;
   voice=event==='rabbit-hop'?0:.85;
   gesture=event==='jordan-sequence'?'jordan-speech':event;
   const minimum=event==='jordan-sequence'?(host.EdenPetChoreo?.LENGTH??19.7):event==='profile'?5.54:event==='fashion-3d'?3.04:event==='gold'?3.45:event==='chico-yell'?2.1:event==='rabbit-hop'?.72:1.0;
   cueSpan=age=Math.max(minimum,cue?.duration??0);
   return true;
  });
  active={model,cues,spawned:false,speed:0,human:id==='jordan'||id==='chico',entry,signal,arrival:null,arrivalTime:0,idle:0,tracked:false,sleepMark:null,waiting:false,arc:null,echo:false,id,emitter:null,visualDt:0,visualTravel:0};
  return true;
 }
 function candidates(){
  camera.getWorldDirection(dir);
  const yaw=Math.atan2(dir.x,dir.z);
  const {x,z}=camera.position;
  return [[.89,.95],[-1.02,.95],[0,1.18],[1.11,-.49],[-1.12,-.56],[0,-1.28],[-.70,1.40],[.70,1.40]].map(([s,b])=>[x-Math.cos(yaw)*s-Math.sin(yaw)*b,z+Math.sin(yaw)*s-Math.cos(yaw)*b]);
 }
 function tick(dt,{enabled,eva,still=false,busy=false,quiet=true,input=false,playerJump=false}){
  if(!active)return;
  obstacles=bodies();
  const {model,cues}=active,root=model.root,pos=root.position,head=model.head;
  const real=clamp(dt||0,0,.24);
  dt=clamp(real,0,.10);replan-=dt;age=Math.max(0,age-real);
  if(gesture){
   sceneTime=sceneClock?Math.max(0,sceneClock()):sceneTime+real;
   if(sceneClock)age=Math.max(0,cueSpan-sceneTime);
  }
  const jordan=sceneCue==='jordan-sequence';
  const musicAt=host.EdenPetChoreo?.SPEECH_SECONDS??6.70;
  if(jordan){gesture=sceneTime>=musicAt?'jordan-collar':'jordan-speech';voice=gesture==='jordan-collar'?0:.85;}
  if(!age||!enabled||busy||eva||!quiet){gesture='';voice=0;age=0;cueSpan=0;sceneTime=0;sceneClock=null;sceneCue='';}
  if(!enabled){active.speed=0;root.visible=false;active.emitter?.tick(real,false,false);cues.tick({dt,enabled:false});return;}
  const player=camera.position,available=candidates().filter(([x,z])=>pass(x,z,clearance));
  if(!active.spawned){
   const points=active.entry&&Number.isFinite(active.entry.x)&&Number.isFinite(active.entry.z)
    ?[[-.62,-.54],[.62,-.58],[-.7,-.94],[.7,-.96]].map(([x,z])=>[active.entry.x+x,active.entry.z+z]).concat(available)
    :available;
   const spawn=points.find(([x,z])=>pass(x,z,clearance)&&clear(player.x,player.z,x,z));
   if(!spawn)return;
   pos.set(spawn[0],ground(...spawn),spawn[1]);root.rotation.y=Math.atan2(player.x-pos.x,player.z-pos.z);active.spawned=true;
   if(active.entry&&!still)active.arrival=arrival(T,root,state.signals?.[active.signal]);
  }
  root.visible=true;
  if(active.arrival){
   const u=clamp(active.arrivalTime/.39,0,1);
   active.arrival.tick(u);
   active.arrivalTime+=real;
   if(u===1){active.arrival.dispose();active.arrival=null;}
   else{model.tick(dt,{still:true});return;}
  }
  const worldHead=head.getWorldPosition(new T.Vector3()),delta=worldHead.clone().sub(player),distance=delta.length();
  camera.getWorldDirection(dir);
  if(!active.tracked||idleAt.distanceToSquared(player)>.017**2||idleFacing.dot(dir)<.99996){
   idleAt.copy(player);idleFacing.copy(dir);active.tracked=true;input=true;
  }
  const viewDot=distance>.05?delta.normalize().dot(dir):0;
  const lineOfSight=distance<4.6&&viewDot>.47&&!wallRay(delta,distance,player)&&clearStatic(player.x,player.z,pos.x,pos.z);
  const cast=gazeDistance(player,dir,pos.x,pos.z,worldHead.y+(active.human?.10:.093),active.human?.135:.18);
  sees=cast!==null&&!wallRay(dir,cast,player)&&clearStatic(player.x,player.z,pos.x,pos.z);
  let aimLook=null;
  if(lineOfSight&&!busy&&gesture!=='chico-yell'){
   const projected=worldHead.clone().project(camera),aspect=Number.isFinite(camera.aspect)?camera.aspect:1;
   if(Number.isFinite(projected.x)&&Number.isFinite(projected.y)&&Math.abs(projected.x)<1.07&&Math.abs(projected.y)<1.07){
    const blend=1-Math.exp(-dt*11);
    aimSmooth.x+=(-projected.x*aspect-aimSmooth.x)*blend;
    aimSmooth.y+=(-projected.y-aimSmooth.y)*blend;
    if(aimSmooth.lengthSq()>.022*.022)aimLook=Math.atan2(aimSmooth.x,aimSmooth.y);
   }
  }else aimSmooth.set(0,0);
  let amount=0,travel=0;
  if(playerJump&&distance<2.8&&!active.waiting)active.echo=true;
  const hop=host.EdenPetJump;
  const flight=(x,y,z)=>flyPass(x,y,z,clearance)&&segmentFree(x,z,x,z,obstacles,clearance);
  const canAct=!busy&&!age&&!active.waiting;
  if(hop&&active.arc){
   const arc=active.arc,old=arc.t;
   let next=clamp((old+(arc.back?-dt:dt))/arc.duration,0,1)*arc.duration;
   if(!hop.sweep(arc,old,next,flight)){arc.back=true;next=old;}
   const point=hop.point(arc,next);travel=Math.hypot(point[0]-pos.x,point[2]-pos.z);pos.set(...point);arc.t=next;
   if(next>=arc.duration||arc.back&&next<=0){active.arc=null;}
  }
  if(hop&&!active.arc&&active.echo&&canAct){
   active.echo=false;input=true;
   // Re-check the actual position after the animation, never fire a stale jump.
   if(distance<2.8&&clear(pos.x,pos.z,pos.x,pos.z))active.arc=hop.plan(pos,[pos.x,pos.z],{allowed:flight,ground,mirror:true});
  }
  if(!active.arc&&!travel&&!active.waiting&&!busy&&!(lineOfSight&&distance<2.25)&&!(age>0&&['yo-chico','sanasa','fashion-3d','jordan-speech','jordan-collar','gold','profile','chico-yell'].includes(gesture))){
   const target=available.find(([x,z])=>clear(pos.x,pos.z,x,z))||available[0];
   if(target){
    let aim=target;
    if(hop&&canAct&&quiet&&!clear(pos.x,pos.z,...target)){
     active.arc=hop.landing(pos,target,{allowed:flight,ground,walk:clear});
     if(active.arc)aim=null;
    }
    if(!active.arc&&!clear(pos.x,pos.z,...target)){
     const stamp=key();
     if(navKey!==stamp){navKey=stamp;navGrid=null;route=[];replan=0;}
     if(replan<=0||!pathGoal||Math.hypot(target[0]-pathGoal[0],target[1]-pathGoal[1])>1.1){
      if(!navGrid){
       const b=bounds(),cell=Math.max(.42,Math.sqrt((b[1]-b[0])*(b[3]-b[2])/8700));
       navGrid=nav.grid({bounds:b,cell,walk:clearStatic});
      }
      route=navGrid.to(target[0],target[1],{reach:.68,end:target})(pos.x,pos.z)||[];
      replan=.56;pathGoal=target;
     }
     aim=nav.bearing(route,pos.x,pos.z,clear);
     if(!aim&&obstacles.length)aim=detour(pos.x,pos.z,...target);
    }else route=[];
    if(aim){
     const dx=aim[0]-pos.x,dz=aim[1]-pos.z,d=Math.hypot(dx,dz),distancePlayer=Math.hypot(player.x-pos.x,player.z-pos.z);
     if(d>.17&&distancePlayer>1.11){
      const step=active.human?followSpeed(active.speed,dt,d,distancePlayer,lineOfSight?distance:Infinity).step:
          Math.min(d,dt*(distancePlayer>2.4?3.55:1.58));
      const x=pos.x+dx*step/d,z=pos.z+dz*step/d;
      if(step>0&&clear(pos.x,pos.z,x,z)){pos.set(x,ground(x,z),z);travel=step;amount=step/Math.max(dt,.001)/3.55;root.rotation.y+=turn(root.rotation.y,Math.atan2(dx,dz))*Math.min(1,dt*11);}
      else replan=0;
     }
    }
   }
  }
  active.speed=amount*3.55;
  active.idle=restClock(active.idle,real,{input,paused:busy,threat:!quiet||eva,performing:age>0,moving:amount>.035,near:distance<3});
  const asleep=active.idle>=DOZE_AT;root.userData.asleep=asleep;
  const hasEmitter=armed();
  if(hasEmitter&&!active.emitter)active.emitter=host.EdenPetEmitter?.mount(T,scene,root,active.id);
  active.emitter?.tick(real,hasEmitter,!busy&&!asleep&&root.visible);
  if(asleep&&!active.sleepMark)active.sleepMark=sleepMark(T,root);
  if(active.sleepMark){
   active.sleepMark.node.visible=asleep;
   active.sleepMark.node.position.set(.085,worldHead.y+.20+(still?0:Math.sin(active.arrivalTime*2.15)*.027),0);
   if(asleep)active.arrivalTime+=real;
  }
  const face=Math.atan2(player.x-pos.x,player.z-pos.z);
  const bodyError=turn(root.rotation.y,face);
  // Close aiming stays in the head; only a target outside the useful neck range
  // recruits the body. Never swivel the sprite during a staged reaction.
  const bodyFollow=aimLook===null||active.human&&Math.abs(bodyError)>1.05;
  if(sees&&amount<.03&&!gesture&&!active.arc&&bodyFollow)root.rotation.y+=bodyError*Math.min(1,dt*3.8);
  active.visualDt+=dt;active.visualTravel+=travel;
  const far=distance>4.5&&!gesture&&!active.arc&&!asleep&&!active.sleepMark?.node.visible;
  if(!far||active.visualDt>=.065){
   model.tick(active.visualDt,{movement:amount,travel:active.visualTravel,looking:aimLook===null?(sees?turn(root.rotation.y,face):0):clamp(aimSmooth.x*1.35,-.65,.65),facing:turn(root.rotation.y,face),headYaw:sees?capTurn(turn(root.rotation.y,face)):0,aimLook,lookPitch:aimLook===null?0:clamp(aimSmooth.y*1.1,-.38,.38),voice,mouth:host.EdenPetMouth?.mouth(sceneCue,sceneTime)??0,still,asleep,airborne:!!active.arc,gesture,gestureAge:age,sceneTime:gesture==='jordan-collar'?sceneTime-musicAt:sceneTime});
   active.visualDt=active.visualTravel=0;
  }
  cues.tick({dt:real,sees,appeared:root.visible&&distance<=4.6,eva:eva||!quiet||age>0||!!active.arc,enabled:!busy&&!asleep,quiet:quiet&&active.idle<27,greetingActive:sceneCue==='yo-chico'||sceneCue==='yo-jordan'});
 }
 return {set,tick,support(forward,targets,{friends=[],worldClear=null}={}){
  if(!armed()||!active?.spawned||!active.emitter||age>0||active.arc||active.model.root.userData.asleep)return false;
  const blocked=(ray,dist,origin)=>wallRay(ray,dist,origin);
  const player={x:camera.position.x,z:camera.position.z,r:.23,y:camera.position.y-1.6,h:1.75};
  return active.emitter.fire({view:camera.position,forward,targets,blocked,worldClear,friends:[player,...friends]});
 },toggleWait(){
  if(!active?.spawned||!sees)return null;
  active.waiting=!active.waiting;active.idle=0;return active.waiting;
 },reserved(x,z,r){
  const pos=active?.model.root.position;
  if(!pos||!active.model.root.visible)return false;
  const h=active.arc;
  return !segmentFree(h?.x??pos.x,h?.z??pos.z,h?.tx??pos.x,h?.tz??pos.z,[{x,z,r}],clearance);
 },get targetable(){return !!(active?.spawned&&sees);},get waiting(){return !!active?.waiting;},interrupt(){
  sceneClock=null;sceneTime=0;sceneCue='';age=0;cueSpan=0;gesture='';voice=0;sees=false;
  if(!active)return;
  active.cues.resetLook();active.idle=0;active.echo=false;active.speed=0;active.visualDt=active.visualTravel=0;
  active.model.root.userData.asleep=false;
  if(active.sleepMark)active.sleepMark.node.visible=false;
  active.arrival?.dispose();active.arrival=null;
  active.emitter?.tick(0,false,false);
  active.model.tick(0,{still:true,mouth:0,voice:0,gesture:''});
 },get root(){return active?.model.root??null;},dispose(){set(null,{reset:true});}};
}
host.EdenPetCompanion={mount,followSpeed,gazeDistance,restClock,DOZE_AT,segmentFree};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetCompanion;
})(typeof window==='undefined'?globalThis:window);
