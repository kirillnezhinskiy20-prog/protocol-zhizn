const assert=require('node:assert/strict');
const gait=require('../dist/pet-gait.js');
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const close=(a,b)=>assert(Math.abs(a-b)<.00001,`${a} vs ${b}`);
for(const face of [-Math.PI,-Math.PI/2,0,Math.PI/2,Math.PI]){
 for(let p=0;p<1;p+=.016){
  const q=gait.pose({phase:p,facing:face,speed:2.2});
  assert.equal(q.limbs.length,2);
  assert(q.limbs.some(l=>l.foot.plant),'support foot is down');
  for(const l of q.limbs){
   for(const [name,rod] of [['arm',l.arm],['leg',l.leg]]){
    close(dist(rod.start,rod.elbow),gait.fixed[name][0]);
    close(dist(rod.elbow,rod.end),gait.fixed[name][1]);
   }
   assert(l.leg.end[1]<=192.23,'shoe anchor never sinks beneath ground');
  }
 }
}
const base={},calls=[],c={drawImage(...p){calls.push(p)},fillRect(){}};
for(const id of ['jordan','chico']){
 calls.length=0;gait.draw(c,base,id,{phase:.16,facing:.4,speed:1.55});
 assert(calls.some(p=>p[0]===base&&p[3]===108&&p[4]===85&&p[7]===108&&p[8]===85),'head drawn from atlas at native size');
}
console.log('PASS 2D rig: fixed limbs, grounded support and unscaled identity layers');
const speed=1.5,span=gait.stride(speed),amplitude=span*gait.metric.projection/4;
for(let p=.05;p<.4;p+=.025){
 const a=gait.foot(p,amplitude,8),b=gait.foot(gait.advance(p,.01,speed),amplitude,8);
 close(b.x-a.x,-.01*gait.metric.projection);
}
close(gait.advance(.25,0,speed),.25);
console.log('PASS gait phase follows swept travel; planted screen-space sole offsets stride movement');
for(const [id,sample] of [['jordan',[58,54,56,255]],['chico',[124,118,116,255]]]){
 const palette=gait.sleevePalette({getImageData:()=>({data:sample})},id);
 assert.equal(palette[1],'#'+sample.slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join(''));
 const stamps=[],ctx={fillRect(){stamps.push(this.fillStyle);},drawImage(){}};
 gait.draw(ctx,{},id,{phase:.25,facing:1.55,speed:3.55,sleeve:palette});
 assert(stamps.filter(v=>v===palette[1]).length>14,'running uses the jacket color for both sleeves, including the far arm');
}
console.log('PASS both running sleeves use sampled native jacket colors');
