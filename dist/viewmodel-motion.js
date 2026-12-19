/* Frame-independent animation curves for the fictional EDEN first-person kit. */
(function(host){
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
function pose({phase=0,clock=0,aim=0,recoil=0,raising=0,run=false,charge=0,reduced=false}={}){
 const idle=reduced?0:Math.sin(clock*1.72)*.007*(1-aim*.86);
 const stride=reduced?0:phase*(1-aim*.78);
 // Wrist travel peaks after the flash and settles with a slight counter-motion.
 const t=1-clamp(recoil),kick=reduced?0:smooth(t/.20)*(1-smooth((t-.21)/.62));
 const settle=reduced?0:Math.sin(Math.PI*clamp((t-.62)/.38));
 const raise=smooth(raising),service=charge?smooth(charge/.24)*(1-smooth((charge-.66)/.34)):0;
 return {
  x:.24*stride-.065*service,
  y:idle-Math.abs(stride)*.24-(run?.051:0)*(1-aim)-.128*raise-(reduced?.02:.11)*service,
  z:.076*kick-.008*settle+.042*service,
  pitch:reduced?0:-.063*kick+.008*settle-.24*raise-.32*service,
  yaw:reduced?0:.14*service,
  roll:reduced?0:.52*stride-.014*kick-.19*raise+.19*service,
  // Left hand moves independent of the body of the emitter to operate the service core.
  reach:reduced?0:service,
  contact:charge?smooth((charge-.28)/.16)*(1-smooth((charge-.66)/.24)):0
 };
}
host.EdenViewMotion={pose,smooth};
if(typeof module==='object'&&module.exports)module.exports=host.EdenViewMotion;
})(typeof window==='undefined'?globalThis:window);
