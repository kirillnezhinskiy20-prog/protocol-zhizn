/* Stop-motion style pixel rig at the avatar's native 192×208 scale.
   Base coat, head and shoes are sampled at 1:1. Limbs bend at fixed lengths. */
(function(host){
'use strict';
const W=192,H=208,GOLD_FROM=2.72,GOLD_TO=3.18;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
function ease(x,a,b){const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);}
function ink(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
function stroke(c,color,a,b,width){
 const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2));
 for(let i=0;i<=n;i++)ink(c,color,a[0]+(b[0]-a[0])*i/n-width/2,a[1]+(b[1]-a[1])*i/n-width/2,width,width);
}
function segment(c,a,b,width,kind){
 c.save();c.translate(Math.round(a[0]),Math.round(a[1]));c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
 const length=Math.max(3,Math.hypot(b[0]-a[0],b[1]-a[1]));
 const blue=kind==='trouser';
 ink(c,'#211e20',-2,-width/2,length+4,width);
 ink(c,blue?'#332e2d':'#302a29',0,-width/2+2,length,width-4);
 ink(c,blue?'#46403b':'#494139',1,-width/2+3,length-1,2);
 c.restore();
}
function limb(a,goal,len1,len2,pole){
 let vx=goal[0]-a[0],vy=goal[1]-a[1],actual=Math.max(.001,Math.hypot(vx,vy));
 const d=clamp(actual,Math.abs(len1-len2)+.02,len1+len2-.02);
 vx/=actual;vy/=actual;
 const proj=(len1*len1-len2*len2+d*d)/(2*d),rise=Math.sqrt(Math.max(0,len1*len1-proj*proj))*Math.sign(pole);
 return {start:a,bend:[a[0]+vx*proj-vy*rise,a[1]+vy*proj+vx*rise],end:[a[0]+vx*d,a[1]+vy*d]};
}
function drawHand(c,pos){
 const [x,y]=pos;
 ink(c,'#30241f',x-5,y-4,10,10);ink(c,'#dfa77c',x-3,y-2,6,7);
 ink(c,'#f5d4a9',x-2,y-2,4,3);
}
// Two hands stay pinned to the lapels; only the atlas head and its upper locks move.
function collarPose(t){
 const duration=(host.EdenPetChoreo?.LENGTH??19.70)-(host.EdenPetChoreo?.SPEECH_SECONDS??6.70);
 const grip=ease(t,0,.24)*(1-ease(t,duration-.48,duration-.06));
 const rhythm=Math.sin(t*2*Math.PI*2.7+.13*Math.sin(t*4.4));
 const pulse=.82+.18*Math.cos(t*2.55);
 const turn=rhythm*pulse*grip;
 // The tips are dragged opposite the current turn velocity and settle toward the roots.
 const flutter=-Math.cos(t*2*Math.PI*2.7+.13*Math.sin(t*4.4))*grip;
 const hands=[-1,1].map(side=>[lerp(96+side*32,96+side*13,grip),lerp(149,108,grip)]);
 return {grip,turn,flutter,hands};
}
function collar(c,img,t,mouth=0){
 c.drawImage(img,0,0,W,H,0,0,W,H);
 const p=collarPose(t);
 if(p.grip<.04)return;
 // Keep the torso and shoes on their original pixels.
 c.clearRect(55,106,16,51);c.clearRect(121,106,18,51);
 p.hands.forEach((h,i)=>{
  const side=i===0?-1:1,shoulder=[96+side*29,105];
  const arm=limb(shoulder,h,26,23,-side);
  stroke(c,'#211d20',arm.start,arm.bend,14);stroke(c,'#211d20',arm.bend,arm.end,13);
  stroke(c,'#332c2e',arm.start,arm.bend,9);stroke(c,'#49403d',arm.bend,arm.end,7);
  drawHand(c,arm.end);
  ink(c,'#825840',h[0]+side*2-1,h[1]+1,2,4);
 });
 c.clearRect(41,8,110,86);
 ink(c,'#342622',89,89,14,9);
 ink(c,'#e2b58c',92,89,8,8);
 const dx=Math.round(p.turn*4), right=p.turn>0;
 const row=Math.abs(p.turn)<.12?0:right?9:10;
 const col=!row?0:right?(p.turn>.55?3:2):(p.turn<-.55?5:6);
 // Recompose at native pixel size. Give the crown more drag than the lower strands.
 const sx=col*W+42,sy=row*H;
 for(const [y,height,drag] of [[8,18,6],[26,12,4],[38,11,2],[49,45,0]]){
  c.drawImage(img,sx,sy+y,108,height,42+dx+Math.round(p.flutter*drag),y,108,height);
 }
 if(mouth){
  const x=91+dx+(row?(right?13:-13):0);
  ink(c,'#442c26',x,87,9,mouth===2?6:3);
 }
}
// The foam face touches the outside edge of the cheek at the beat, then bounces.
function goldTap(t){
 return ease(t,2.77,2.917)*(1-ease(t,2.917,3.025));
}
function gold(c,img,t,mouth,still=false){
 c.drawImage(img,0,0,W,H,0,0,W,H);
 const up=Number(!still)*ease(t,2.07,2.68)*(1-ease(t,3.06,3.43));
 if(up>.11){
  // Only replace the sleeve; body, head and planted feet stay byte-for-byte at idle scale.
  c.clearRect(121,104,22,52);
  const h=[128+25*up,146-43*up],arm=limb([125,105],h,24,23,-.88);
  segment(c,arm.start,arm.bend,14,'sleeve');segment(c,arm.bend,arm.end,13,'sleeve');
  const tap=goldTap(t),angle=.22-.29*up,hand=arm.end;
  const tip=[lerp(hand[0]+Math.sin(angle)*31,145,tap),lerp(hand[1]-Math.cos(angle)*31,84,tap)];
  stroke(c,'#2d2422',[hand[0],hand[1]+7],tip,9);
  stroke(c,'#956b49',[hand[0]-1,hand[1]+6],tip,4);
  const left=[tip[0]-14*Math.cos(angle),tip[1]-14*Math.sin(angle)],
        right=[tip[0]+12*Math.cos(angle),tip[1]+12*Math.sin(angle)];
  stroke(c,'#262b30',left,right,12);stroke(c,'#727e87',left,right,8);
  ink(c,'#bac5cc',left[0]+1,left[1]-4,7,3);ink(c,'#414b54',right[0]+1,right[1]+2,4,5);
  // A small soft striking cap stops at the silhouette, never across the face.
  const padX=Math.max(122,Math.round(left[0]-9)),padY=Math.round(left[1]-3);
  ink(c,'#25272a',padX,padY,6,9);ink(c,'#53575a',padX,padY+2,3,5);
  drawHand(c,hand);
 }
 if(mouth&&t>=GOLD_FROM&&t<GOLD_TO)ink(c,'#442c26',91,87,10,mouth===2?7:4);
}
host.EdenJordanMotion={collar,collarPose,gold,goldTap,GOLD_FROM,GOLD_TO};
if(typeof module==='object'&&module.exports)module.exports=host.EdenJordanMotion;
})(typeof window==='undefined'?globalThis:window);
