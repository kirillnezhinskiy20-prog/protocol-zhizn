/* Native click for keyboard/mouse plus a deliberate release for Safari touch/pen. */
(function(host){
'use strict';
function bind(button,activate){
 let down=null,suppress=null;
 const isTouch=e=>e.pointerType==='touch'||e.pointerType==='pen';
 const near=(e,p)=>Math.hypot(e.clientX-p.x,e.clientY-p.y)<=14;
 button.addEventListener('pointerdown',e=>{
  if(!isTouch(e)||e.isPrimary===false||button.disabled)return;
  down={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 button.addEventListener('pointermove',e=>{if(down?.id===e.pointerId&&!near(e,down))down=null;});
 button.addEventListener('pointercancel',e=>{if(down?.id===e.pointerId)down=null;});
 button.addEventListener('pointerup',e=>{
  const press=down;if(press?.id!==e.pointerId)return;down=null;
  const r=button.getBoundingClientRect();
  if(button.disabled||!near(e,press)||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
  suppress={x:e.clientX,y:e.clientY,t:Date.now()};
  if(e.cancelable)e.preventDefault();
  activate(e);
 });
 button.addEventListener('click',e=>{
  if(button.disabled)return;
  if(e.detail!==0&&suppress&&Date.now()-suppress.t<750&&near(e,suppress))return;
  activate(e);
 });
}
host.EdenPortalConsoleInput={bind};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPortalConsoleInput;
})(typeof window==='undefined'?globalThis:window);
