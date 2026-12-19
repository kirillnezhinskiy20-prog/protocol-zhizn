const assert=require('node:assert/strict');
const T=require('../dist/vendor/three.min.js');
const pixel=require('../dist/pet-pixel.js');
require('../dist/pet-gait.js');
const state=require('../dist/pet-state.js');
const calls=[];
const p=new Proxy({}, {get:(o,k)=>o[k]??((...a)=>calls.push([k,...a]))});
const doc={createElement(t){return t==='img'?{naturalWidth:1536}: {getContext:()=>p};}};
for(const id of ['jordan','chico']){
 const r=pixel.build(T,doc,id);
 assert.equal(r.root.children.filter(c=>c.isSprite).length,1);
 const sprite=r.root.children.find(c=>c.isSprite);
 assert.equal(sprite.material.map.magFilter,T.NearestFilter);
 assert.equal(sprite.material.map.minFilter,T.NearestFilter);
 assert.equal(sprite.material.map.generateMipmaps,false);
 assert.equal(sprite.material.depthWrite,true);
 const contact=r.root.getObjectByName('companion-floor-contact');
 assert(contact.position.y>0&&contact.position.y<.02,'floor contact stays immediately below the sprite feet');
 assert.equal(contact.material.depthWrite,false,'contact shadow does not hide characters or floor');
 const target=[];contact.raycast(null,target);assert.equal(target.length,0,'shadow does not intercept game interaction');
 assert.equal(sprite.material.map.minFilter,T.NearestFilter);
 for(const gesture of ['idle','fashion-3d','gold','profile','jordan-collar','yo-jordan']){
  r.tick(.07,{gesture,facing:.77,voice:1,gestureAge:1});
 }
 r.tick(.07,{facing:Math.PI});
 r.tick(.07,{facing:Math.PI/2,movement:.45,travel:.10});
 r.dispose();
}
assert(calls.some(a=>a[0]==='drawImage'&&a[4]===192&&a[5]===208),'Jordan uses existing pixel atlas cells');
assert(calls.some(a=>a[0]==='drawImage'&&a[4]===108&&a[5]===85),'the live moving sprite draws a native-sized articulated head layer');
assert(pixel.frame(.1,{facing:-.6}).kind==='look');
assert(pixel.frame(.1,{facing:3}).kind==='back');
assert(calls.some(a=>a[0]==='drawImage'&&a[1]?.src==='pet-sprites/jordan-back.png?v=1'),'Jordan renders his unique rear frame');
assert(calls.some(a=>a[0]==='drawImage'&&a[1]?.src==='pet-sprites/chico-back.png?v=1'),'Chico renders his distinct rear frame');
assert.notDeepEqual(pixel.frame(0,{gesture:'jordan-collar',sceneTime:0}),pixel.frame(0,{gesture:'jordan-collar',sceneTime:.5}));
const spoken=[],q=state.actions('jordan',x=>spoken.push(x));
q.tick({dt:.1,sees:true});
for(let i=0;i<39;i++)q.tick({dt:.25,sees:true});
assert.deepEqual(spoken,['yo-chico']);
q.tick({dt:.25,sees:true});
assert.deepEqual(spoken,['yo-chico','jordan-sequence']);
console.log('PASS flat pixel sprites, nearest filtering, avatar atlas, head views, distinct collar frames and 10-second gate');
const open=pixel.frame(1,{gesture:'chico-yell',mouth:2,sceneTime:.2,facing:.7,aimLook:2});
const shut=pixel.frame(2,{gesture:'chico-yell',mouth:0,sceneTime:1.9,facing:-.3,aimLook:-2});
assert.equal(open.kind,'scream-still');
assert.deepEqual({...open,mouth:0},shut,'scream changes the mouth but none of the motion or orientation frame');
const right=pixel.frame(1,{aimLook:Math.PI/2}),up=pixel.frame(1,{aimLook:0}),down=pixel.frame(1,{aimLook:Math.PI});
assert.equal(right.row,9);assert.equal(right.f,4);assert.equal(up.f,0);assert.equal(down.row,10);
console.log('PASS stationary scream and sixteen-way head tracking inputs');
assert.equal(pixel.frame(7.5).kind,'look','relaxed pet occasionally scans the room');
assert.equal(pixel.frame(7.5,{still:true}).kind,'idle','reduced motion disables ambient scan');
assert.equal(pixel.frame(7.5,{gesture:'jordan-collar',sceneTime:1}).kind,'collar','ambient glance cannot interrupt reactions');
assert.deepEqual(pixel.frame(2,{facing:1.04,headYaw:6}),pixel.frame(2,{facing:1.04,headYaw:.80}),'neck angle has a human-sized cap');
assert.equal(pixel.lid(4.0),0);
assert.equal(pixel.lid(4.40),1);
assert.equal(pixel.lid(4.47),2);
assert.equal(pixel.lid(4.54),1);
assert.equal(pixel.lid(4.63),0);
assert.equal(pixel.lid(4.47,1.61),0,'Jordan and Chico blink at different times');
console.log('PASS native eyelids close and reopen in two short stages');
assert.equal(pixel.frame(0,{gesture:'yo-chico',sceneTime:0,mouth:1}).f,0);
assert.equal(pixel.frame(0,{gesture:'yo-chico',sceneTime:.50,mouth:2}).f,2);
assert.equal(pixel.frame(0,{gesture:'yo-chico',sceneTime:.90,mouth:0,movement:.8}).mouth,0);
console.log('PASS Jordan greeting pose uses exact source playback time and keeps waveform mouth');
const greetChico=pixel.frame(0,{gesture:'yo-jordan',sceneTime:.32,mouth:2});
assert.equal(greetChico.kind,'greet-chico','Chico has a different small greeting pose');
assert(greetChico.f>0&&greetChico.mouth===2);
assert.equal(pixel.frame(0,{gesture:'yo-jordan',sceneTime:1.55,mouth:1}).mouth,1,'mouth stays aligned at the tail of the uncut clip');
const goldAnswer=pixel.frame(0,{gesture:'gold',sceneTime:2.9,gestureAge:.55,mouth:2});
assert(Math.abs(goldAnswer.f/24-2.9)<1/24,'Gold uses actual elapsed audio time; it reaches its hammer and mouth window');
assert.deepEqual(pixel.jawPath(.45),[119,78]);assert.deepEqual(pixel.jawPath(1.63),[111,90]);
for(let t=.45;t<=1.63;t+=.02){const [x,y]=pixel.jawPath(t);assert(x-7>=111-(y-78)*.67,'index pad stays on the outer edge, not over the facial plane');}
const fashionEnd=pixel.frame(0,{gesture:'fashion-3d',sceneTime:2.86,mouth:1,still:true});
assert(fashionEnd.still&&fashionEnd.mouth===1&&Math.abs(fashionEnd.f/24-2.86)<1/24,'full laugh timing kept even with reduced motion');
assert(pixel.chicoProfile(.6)<.05,'he speaks facing forward in the early recording');
assert(pixel.chicoProfile(2.93)>.95&&pixel.chicoProfile(4.02)<.6&&pixel.chicoProfile(4.51)>.9);
assert.equal(pixel.chicoProfile(5.55),0,'the original pose settles back after the turn');
const turning=pixel.frame(0,{gesture:'profile',sceneTime:4.49});
assert(turning.f/24>4.4,'the second visual turn is not clipped by the recorded voice duration');
{
 const pixelApi=require('../dist/pet-pixel.js'), mouthApi=require('../dist/pet-mouth.js');
 for(const [line,at] of [['yo-chico',.48],['sanasa',.77]]){
  const marks=[];
  const cv={drawImage(){},clearRect(){},fillRect(...coords){marks.push([this.fillStyle,...coords]);}};
  const pose=pixelApi.frame(3,{facing:2.9,movement:.8,sceneTime:at,gesture:line,mouth:mouthApi.mouth(line,at)});
  assert.equal(pose.back,line==='sanasa'?false:undefined);
  pixelApi.jordanVoiceFrame(cv,{},pose);
  assert(marks.some(([ink,x,y,w,h])=>ink==='#392723'&&x===90&&y===82&&h>=4));
  marks.length=0;
  pixelApi.jordanVoiceFrame(cv,{},{...pose,mouth:0});
  assert.equal(marks.length,0);
 }
 console.log('PASS both Jordan lines draw registered mouth pixels even when moving/turned');
}
