/* A saved Eden world can be painted again without replaying presentation effects. */
(function(host){
'use strict';
const flag=(s,k)=>s[k]===true;
function project(state={},fx={}){
 const legacy=flag(state,'legacyEden'),earth=!legacy&&flag(state,'earthArrived');
 const breach=legacy?0:state.breachState===2?2:state.breachState===1?1:0;
 const age=Number.isFinite(fx.breachAge)?fx.breachAge:5;
 const impact=Number.isFinite(fx.impactAt)?fx.impactAt:0;
 const opened=breach>0&&age>=impact;
 return {
  room1Door:state.wake===0, externalDoor:state.wake<5,
  reactorGate:!flag(state,'reactor'), outerGate:state.stage<2,
  coreGate:state.stage<3, coilDoor:state.stage<4, beaconDoor:state.relay<3,
  earth, breach:{
   broken:opened, visible:opened&&!earth, panel:!opened,
   knife:opened&&!earth&&breach===2&&!flag(state,'knifeFound'),
   sample:opened&&!earth&&breach===2&&!flag(state,'firstTissue'),
   fall:opened?(flag(fx,'still')?1:Math.max(0,age-impact-.16)/.72):0
  },
  lab:{light:flag(state,'lightTrial'),dark:flag(state,'darkTrial'),water:flag(state,'waterTrial'),filter:flag(state,'filterTrial')},
  suit:flag(state,'suitWorn')
 };
}
const api=Object.freeze({project});host.EdenWorldState=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
