const assert=require('node:assert/strict');
require('../dist/player-motion.js');
const {walkingView,jumping}=globalThis.EdenMotion;
function walk(hz,speed,running){
 const view=walkingView(),path=[];
 for(let i=0;i<hz;i++)path.push(view.tick(1/hz,speed/hz,running));
 return {view,path};
}
for(const [speed,running] of [[1.1,false],[4.5,false],[7.4,true]]){
 const a=walk(30,speed,running),b=walk(120,speed,running);
 assert(Math.abs(a.view.offset-b.view.offset)<.00001,'camera response matches at 30 and 120 fps');
 assert(a.path.every(x=>Number.isFinite(x)&&Math.abs(x)<=.024));
 const previous=a.view.offset;
 const next=a.view.tick(1/30,0,false);
 assert(Math.abs(next)<Math.abs(previous),'stop eases to rest on release or obstacle');
 for(let i=0;i<30;i++)a.view.tick(1/30,0,false);
 assert(Math.abs(a.view.offset)<.0001);
 a.view.reset();assert.equal(a.view.offset,0);
}
const j=jumping(),v=walkingView();assert(j.launch());
let landed=false, max=0, dips=0;
for(let i=0;i<60;i++){
 const touch=j.tick(1/60);
 landed||=touch;
 const y=j.offset+v.tick(1/60,0,false,j.offset,touch);
 max=Math.max(y,max);
 if(y<0)dips++;
}
assert(landed&&max>.75&&max<.77&&dips>3);
assert(Math.abs(v.offset)<.0001);
console.log('PASS distance-driven camera response, frame invariance, and smooth landing.');
