/* Native 192x208 articulated sprite. The existing face and jacket pixels stay
   intact; separate link poses move shoes, trouser legs, sleeves and hands. */
(function(host){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const fraction=v=>v-Math.floor(v);
const TAU=Math.PI*2;
const value=(x,a,b)=>a+(b-a)*x;
const metric={walkSpan:.46,runSpan:.68,projection:84,ground:190.5};
const fixed={leg:[24,24],arm:[23,22]};
function joint(a,b,[l1,l2],bend){
 let dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy);
 if(n<.001){dy=1;n=1;}
 dx/=n;dy/=n;
 const d=clamp(n,Math.abs(l1-l2)+.01,l1+l2-.001);
 const u=(l1*l1-l2*l2+d*d)/(2*d),v=bend*Math.sqrt(Math.max(0,l1*l1-u*u));
 return {start:a,elbow:[a[0]+u*dx-v*dy,a[1]+u*dy+v*dx],end:[a[0]+d*dx,a[1]+d*dy]};
}
function foot(phase,length,lift){
 const p=fraction(phase),plant=p<.5;
 const x=plant?(1-4*p):(-Math.cos((p-.5)*TAU));
 return {x:x*length,y:plant?0:-Math.sin((p-.5)*TAU)*lift,plant};
}
function stride(speed){return value(clamp((speed-1.6)/1.8,0,1),metric.walkSpan,metric.runSpan);}
function advance(phase,distance,speed){return fraction(phase+Math.max(0,distance)/stride(speed));}
function pose({phase=0,facing=0,strength=1,speed=0,plantStrength=strength}={}){
 const lateral=Math.sin(facing), fore=Math.cos(facing), power=clamp(strength,0,1);
 const run=clamp((speed-1.6)/1.8,0,1);
 const weight=Math.cos(phase*TAU),bob=power*(1-Math.cos(phase*TAU*2))*(1.15+.38*run);
 const hipY=148+bob,lean=lateral*power*(1.4+3.1*run),hipX=96+weight*power*1.1;
 const torsoY=95+bob,torsoX=96+lean;
 const head=[torsoX+power*weight,liftHead(bob,run,power)];
 const profile=Math.abs(lateral),spread=value(profile,10,5),ell=.25*stride(speed)*metric.projection*plantStrength;
 const limbs=[-1,1].map((s,i)=>{
  const f=foot(phase+i*.5,ell, (7+run*5)*power);
  const x=s*spread+f.x*lateral,y=metric.ground+f.y+fore*f.x*.15;
  const leg=joint([hipX+s*spread,hipY],[96+x,y],fixed.leg,lateral>.1?-1:lateral<-.1?1:-s);
  const shoulder=[torsoX+s*value(profile,27,19),torsoY+14+s*weight*power];
  const palm=[96+s*value(profile,31,16)-f.x*lateral*.80,148-bob+f.x*fore*.32];
  const arm=joint(shoulder,palm,fixed.arm,-s);
  return {leg,arm,foot:f,far:s*lateral<0};
 });
 return {hip:[hipX,hipY],torso:[torsoX,torsoY],head,limbs};
}
function liftHead(bob,run,power){return bob*.53-power*run*.75;}
function color(c,value,x,y,w,h){c.fillStyle=value;c.fillRect(Math.round(x),Math.round(y),w,h);}
function line(c,a,b,width,colors){
 const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2));
 // Paint each whole band rather than putting an outline on each stamp:
 // otherwise dark edges overdraw the fill along the angle of a running arm.
 for(let layer=0;layer<3;layer++){
  if(layer===2&&width<12)break;
  const inset=layer?2:0,w=layer===2?2:width-2*inset,h=layer===2?width-5:width-2*inset;
  for(let step=0;step<=n;step++){
   const x=a[0]+dx*step/n,y=a[1]+dy*step/n;
   color(c,colors[layer],x-width/2+inset,y-width/2+inset,w,h);
  }
 }
}
const clothes={
 jordan:{leg:['#1b181b','#302b2d','#4a4240'],arm:['#221d20','#383031','#51423a'],hand:'#ddad84'},
 chico:{leg:['#272629','#555050','#746969'],arm:['#332c2e','#726967','#928787'],hand:'#d7aa83'}
};
const darken=colors=>[colors[0],colors[0],colors[1]];
function sleevePalette(context,id){
 const fallback=clothes[id].arm;
 if(!context?.getImageData)return fallback;
 const points=[[65,113],[66,119],[67,124],[69,112],[125,113],[127,117]];
 const colors=[];
 try{
  for(const [x,y] of points){
   const d=context.getImageData(x,y,1,1)?.data;
   if(d?.[3]>160&&d[0]>28&&d[0]<175&&Math.max(d[0],d[1],d[2])-Math.min(d[0],d[1],d[2])<36)colors.push([d[0],d[1],d[2]]);
  }
 }catch{return fallback;}
 if(colors.length<3)return fallback;
 colors.sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2]));
 const sample=colors[Math.floor(colors.length/2)];
 const rgb=delta=>'#'+sample.map(v=>clamp(v+delta,0,255).toString(16).padStart(2,'0')).join('');
 return [rgb(-21),rgb(0),rgb(13)];
}
function clothesLayer(c,base,id,q,dx,dy,sleeve){
 const set=clothes[id],ordered=q.limbs.slice().sort((a,b)=>Number(b.far)-Number(a.far));
 for(const limb of ordered){
  const at=limb.leg,colors=limb.far?darken(set.leg):set.leg;
  line(c,at.start,at.elbow,16,colors);line(c,at.elbow,at.end,14,colors);
  const footX=limb===q.limbs[0]?66:97;
  c.drawImage(base,footX,185,29,17,Math.round(at.end[0]-14),Math.round(at.end[1]-8),29,17);
 }
 function arm(limb){
  const at=limb.arm,colors=sleeve||set.arm;
  line(c,at.start,at.elbow,14,colors);line(c,at.elbow,at.end,12,colors);
  const [x,y]=at.end;color(c,'#382b26',x-5,y-3,10,10);
  color(c,set.hand,x-3,y-2,6,6);color(c,'#eed0a6',x-2,y-2,4,2);
 }
 if(ordered[0].far)arm(ordered[0]);
 // Shoulders and collar of the native body are drawn above the sleeves.
 c.drawImage(base,71,91,50,62,Math.round(q.torso[0]-25),Math.round(q.torso[1]-4),50,62);
 for(const limb of ordered)if(!limb.far)arm(limb);
 c.drawImage(base,42,8,108,85,42+dx,8+dy,108,85);
}
function draw(c,base,id,options){
 const q=pose(options);
 clothesLayer(c,base,id,q,Math.round(q.head[0]-96),Math.round(q.head[1]),options.sleeve);
}
const api={joint,foot,pose,draw,sleevePalette,metric,fixed,stride,advance};
host.EdenPetGait=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
