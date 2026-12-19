/* Night City uses the same saved companion with local routing on the actual terrain. */
(function(host){
'use strict';
const halfSide=15,tile=9;
function adapter(route,access,camera){
 function pass(x,z,r){
  const a=access();
  return route.canEnter(x,z,r,a.open,a.security,a.depotOpen,false,a.assayOpen,a.transitOpen);
 }
 function chunk(){
  const p=camera.position,b=route.bounds;
  const x=(Math.floor(p.x/tile)+.5)*tile,z=(Math.floor(p.z/tile)+.5)*tile;
  return {x,z,bounds:[Math.max(x-halfSide,b.x0),Math.min(x+halfSide,b.x1),Math.max(z-halfSide,b.z0),Math.min(z+halfSide,b.z1)]};
 }
 function wallRay(direction,distance,origin){
  const n=Math.max(1,Math.ceil(Math.max(0,distance-.075)/.14));
  for(let i=1;i<=n;i++){
   const k=Math.max(0,distance-.075)*i/n,x=origin.x+direction.x*k,z=origin.z+direction.z*k;
   if(!pass(x,z,.018)||origin.y+direction.y*k<route.terrain(x,z)+.035)return true;
  }
  return false;
 }
 return {pass,ground:route.terrain,wallRay,bounds:()=>chunk().bounds,key(){
  const c=chunk(),a=access();return [c.x,c.z,a.open,a.security,a.depotOpen,a.assayOpen,a.transitOpen].join('/');
 }};
}
const api=Object.freeze({adapter});host.EdenNightCityCompanion=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
