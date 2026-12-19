/* The Eden charts distinguish visited space, available passages and current objectives. */
(function(host){
'use strict';
const roomOf=z=>z<19.35?'portal':z<26.0?'lab':'medbay';
const floors=Object.freeze({orbital:'Эдем · палуба 1',receiver:'Земля · станция 07',legacy:'Архивный маршрут'});
function create(){
 const visited=new Set(['medbay']);
 return {
  reset(){visited.clear();visited.add('medbay');},
  observe({z,wake=0,portalReady=false,earthArrived=false,earthRead=false,legacy=false}={}){
   if(earthArrived||earthRead)visited.add('receiver');
   if(wake>=2&&!legacy)visited.add('lab');
   if(portalReady&&!legacy){visited.add('lab');visited.add('portal');}
   if(!legacy&&!earthArrived&&Number.isFinite(z)&&z>=17.4&&z<36.2){
    const room=roomOf(z);
    if(room==='medbay'||wake>=1)visited.add(room);
   }
   const floor=legacy?'legacy':earthArrived?'receiver':'orbital';
   return {floor,label:floors[floor],rooms:new Set(visited),bulkhead:wake>=1,portal:!!portalReady};
  }
 };
}
function limitTrail(path,known,pass){
 const kept=[];
 for(const point of path||[]){
  if(!Array.isArray(point)||point.length<2||!point.every(Number.isFinite)||!known(point)||!pass(point))break;
  kept.push(point);
 }
 return kept;
}
host.EdenMapState={roomOf,floors,create,limitTrail};
if(typeof module==='object'&&module.exports)module.exports=host.EdenMapState;
})(typeof window==='undefined'?globalThis:window);
