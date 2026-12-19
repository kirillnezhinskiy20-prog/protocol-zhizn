/* Shared on-ship controls: independent pointer streams, desktop and gamepad. */
(function(host){
'use strict';
function mount(doc,nodes,Motion,pref,callback){
 const {view,stick,nub,sprint,focus,fire,charge,jump,weapon,pause}=nodes;
 const key=new Set(),gamepad=new Set();
 const touch={stick:null,look:null,fire:null,x:0,y:0,dx:0,dy:0,oldX:0,oldY:0};
 let run=false,aim=false;
 const coarse=host.matchMedia('(pointer:coarse)').matches;
 const likes=()=>callback.playing();
 function aimAt(v){aim=!!v;focus?.setAttribute('aria-pressed',String(aim));}
 function runAt(v){run=!!v;sprint?.setAttribute('aria-pressed',String(run));}
 function reset(){
  key.clear();touch.stick=touch.look=touch.fire=null;touch.x=touch.y=touch.dx=touch.dy=0;
  nub.style.transform='';aimAt(false);runAt(false);
 }
 function lock(){
  if(!coarse&&likes()&&doc.pointerLockElement!==view)try{view.requestPointerLock?.()?.catch?.(()=>{});}catch{}
 }
 const capture=(el,id)=>{try{el.setPointerCapture(id)}catch{}};
 const click=(el,fn)=>{if(el)el.onclick=()=>{if(likes())fn();};};
 click(sprint,()=>runAt(!run));click(focus,()=>{if(callback.weaponAim?.()!==false)aimAt(!aim);});click(jump,callback.jump);
 click(charge,callback.charge);click(weapon,()=>{aimAt(false);callback.weapon();});click(pause,callback.pause);
 function stickMove(e){
  if(e.pointerId!==touch.stick)return;
  const b=stick.getBoundingClientRect();
  const axis=Motion.touchStick?.(e.clientX-b.left-b.width*.5,e.clientY-b.top-b.height*.5,b.width)??{x:0,y:0,dx:0,dy:0};
  touch.x=axis.x;touch.y=-axis.y;nub.style.transform='translate('+axis.dx+'px,'+axis.dy+'px)';
 }
 stick.onpointerdown=e=>{if(likes()&&touch.stick===null){touch.stick=e.pointerId;capture(stick,e.pointerId);stickMove(e);}};
 stick.onpointermove=stickMove;
 for(const n of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(n,e=>{
  if(e.pointerId===touch.stick){touch.stick=null;touch.x=touch.y=0;nub.style.transform='';}
 });
 if(fire)fire.onpointerdown=e=>{if(likes()){touch.fire=e.pointerId;capture(fire,e.pointerId);}};
 for(const n of ['pointerup','pointercancel','lostpointercapture'])fire?.addEventListener(n,e=>{if(e.pointerId===touch.fire)touch.fire=null;});
 view.onpointerdown=e=>{
  if(!likes())return;
  if(e.pointerType==='mouse'){
   if(doc.pointerLockElement!==view){lock();return;}
   if(e.button===0)key.add('Mouse0');if(e.button===2&&callback.weaponAim?.()!==false)aimAt(true);
  }else if(touch.look===null){touch.look=e.pointerId;touch.oldX=e.clientX;touch.oldY=e.clientY;capture(view,e.pointerId);}
 };
 view.onpointermove=e=>{
  if(!likes())return;
  if(e.pointerId===touch.look){touch.dx+=e.clientX-touch.oldX;touch.dy+=e.clientY-touch.oldY;touch.oldX=e.clientX;touch.oldY=e.clientY;}
  else if(doc.pointerLockElement===view){touch.dx+=e.movementX||0;touch.dy+=e.movementY||0;}
 };
 for(const name of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(name,e=>{
  if(e.pointerId===touch.look)touch.look=null;
  if(e.pointerType==='mouse'){if(e.button===0)key.delete('Mouse0');if(e.button===2)aimAt(false);}
 });
 view.oncontextmenu=e=>e.preventDefault();
 Motion.guardLook(view,likes);
 for(const surface of [view,stick,fire])Motion.guardSceneGestures?.(surface,()=>coarse&&likes());
 doc.addEventListener('pointerlockchange',()=>{if(!coarse&&doc.pointerLockElement!==view)key.clear();});
 host.addEventListener('keydown',e=>{
  if(e.code==='Escape'){callback.escape();return;}
  if(!likes())return;
  if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','KeyR','Space','Enter'].includes(e.code))e.preventDefault();
  key.add(e.code);if(e.repeat)return;
  if(e.code==='KeyE')callback.use();if(e.code==='KeyQ'){aimAt(false);callback.weapon();}
  if(e.code==='KeyR')callback.charge();if(e.code==='Space')callback.jump();
 });
 host.addEventListener('keyup',e=>key.delete(e.code));host.addEventListener('blur',reset);
 function read(dt){
  const g=[...host.navigator.getGamepads?.()||[]].find(a=>a?.connected);
  let px=0,pz=0,pr=false,pf=false,h=0,v=0,pa=false;
  if(!g)gamepad.clear();
  else{
   [px,pz]=Motion.radialStick(g.axes[0],g.axes[1]);[h,v]=Motion.radialStick(g.axes[2],g.axes[3]);
   function act(i,doIt){
    const down=g.buttons[i]?.pressed;if(down&&!gamepad.has(i))doIt();if(down)gamepad.add(i);else gamepad.delete(i);
   }
   act(0,callback.jump);act(1,callback.charge);act(2,callback.use);act(3,callback.weapon);act(9,callback.pause);
   pr=!!g.buttons[10]?.pressed;pf=!!g.buttons[7]?.pressed;pa=!!g.buttons[6]?.pressed;
  }
  const movement=Motion.movementAxes?.(key,{touchX:touch.x,touchForward:touch.y,padX:px,padForward:-pz})??
   {x:(key.has('KeyD')?1:0)-(key.has('KeyA')?1:0)+px+touch.x,forward:(key.has('KeyW')?1:0)-(key.has('KeyS')?1:0)-pz+touch.y};
  const axes={
   x:movement.x,z:movement.forward,
   dx:touch.dx+h*780*dt,dy:touch.dy+v*780*dt,
   aim:(aim||pa)&&callback.weaponAim?.()!==false,
   fast:run||pr||key.has('ShiftLeft')||key.has('ShiftRight'),
   fire:pf||touch.fire!==null||key.has('Mouse0')||key.has('Enter')
  };
  touch.dx=touch.dy=0;return axes;
 }
 return {read,reset,lock,coarse};
}
host.EdenDeckControls={mount};
})(window);
