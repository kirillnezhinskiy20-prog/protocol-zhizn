/* Flat, nearest-neighbour sprites in the 3D scene. Jordan reuses the Dot avatar.
   Chico is hand-pixeled to match the left figure in the supplied reference. */
(function(host){
'use strict';
const W=192,H=208;
const sign=x=>x<0?-1:1,cap=(u,a,b)=>Math.max(a,Math.min(b,u));
let sheet=null;
const rearSheets=new Map();
const atlas={
 idle:[0,6,5],right:[1,8,11],left:[2,8,11],greet:[3,4,9],step:[7,6,9],
};
function lid(t,offset=0){
 const phase=(t+offset)%4.87;
 if(phase<4.38||phase>=4.57)return 0;
 return phase<4.43||phase>4.51?1:2;
}
function blinkEyes(c,level){
 // The closed lids replace just the pupils from the native neutral pose, never the mouth.
 c.fillStyle='#fdedd1';
 c.fillRect(81,68,8,level===1?6:11);c.fillRect(105,68,8,level===1?6:11);
 c.fillStyle='#3d2c2a';
 const y=level===1?73:75;
 c.fillRect(79,y,11,2);c.fillRect(104,y,11,2);
}
function frame(t,{facing=0,movement=0,gesture='',mouth=0,gestureAge=0,sceneTime=0,still=false,headYaw=0,aimLook=null,asleep=false}={}){
 if(asleep)return {kind:'idle',f:0,side:0,mouth:0};
 const angle=Math.atan2(Math.sin(facing),Math.cos(facing)),side=sign(angle),back=Math.abs(angle)>2.32;
 const headAngle=cap(headYaw,-.80,.80),relative=angle-headAngle;
 if(gesture==='jordan-collar'){
  const f=still?0:Math.floor(Math.max(0,sceneTime)*24);
  return {kind:'collar',f,side:0,back:false,mouth};
 }
 if(gesture==='jordan-speech')return {kind:'idle',f:Math.floor(t*4)%6,side:0,mouth};
 if(gesture==='chico-yell')return {kind:'scream-still',f:0,side:0,mouth,back:false};
 if(gesture==='fashion-3d'||gesture==='profile'){
  const f=cap(Math.floor(sceneTime*24),0,gesture==='profile'?134:74);
  return {kind:gesture,f,side:gesture==='profile'?-1:1,back:false,mouth,still};
 }
 if(gesture==='gold'){
  const f=cap(Math.floor(sceneTime*24),0,84);return {kind:'gold',f,side:1,back:false,mouth,still};
 }
 if(gesture==='yo-chico'){
  const f=still?0:sceneTime<.14?0:sceneTime<.40?1:sceneTime<.81?2:3;
  return {kind:'greet',f,side:0,mouth};
 }
 if(gesture==='sanasa')return {kind:'sanasa',f:0,side:0,back:false,mouth};
 if(gesture==='yo-jordan'){
  const f=still?0:Math.round(Math.sin(Math.PI*cap(sceneTime/.84,0,1))*2);
  return {kind:'greet-chico',f,side:0,mouth};
 }
 if(back)return {kind:'back',f:still?0:movement>.04?Math.floor(t*8)%4:0,side,back:true};
 if(movement>.045){
  const key=Math.abs(angle)>.23?(side>0?'right':'left'):'step',a=atlas[key];
  return {kind:key,f:still?0:Math.floor(t*a[2])%a[1],side,mouth:false};
 }
 if(Number.isFinite(aimLook)){
  const i=((Math.round(aimLook/(Math.PI/8))%16)+16)%16;
  return {kind:'look',f:i%8,row:i<8?9:10,side:Math.sign(Math.sin(aimLook)),mouth};
 }
 if(Math.abs(relative)>.23){
  const mirror=sign(relative), far=Math.abs(relative)>.72;
  return {kind:'look',f:mirror>0?(far?4:2):(far?4:6),row:mirror>0?9:10,side:mirror,mouth};
 }
 const scan=t%13.8;
 if(!still&&!gesture&&!mouth&&scan>7.05&&scan<8.05){
  const right=Math.floor(t/13.8)%2===0;
  return {kind:'look',f:right?2:6,row:right?9:10,side:right?1:-1,mouth:0};
 }
 return {kind:'idle',f:still?0:Math.floor(t*5)%6,side:0,mouth};
}
function asset(doc){
 if(sheet)return sheet;
 sheet=doc.createElement('img');sheet.src='pet-sprites/jordan.webp?v=1';return sheet;
}
function rearAsset(doc,id){
 if(!rearSheets.has(id)){const img=doc.createElement('img');img.src='pet-sprites/'+id+'-back.png?v=1';rearSheets.set(id,img);}
 return rearSheets.get(id);
}
function avatar(c,img,row,col,dx=0,dy=0){
 c.drawImage(img,col*W,row*H,W,H,dx,dy,W,H);
}
function jordanVoiceFrame(c,img,q){
 // The gesture atlas shifts the jaw between frames. Keep one registered head
 // during these two short lines so the mouth pixels always sit on the face.
 avatar(c,img,q.kind==='greet'?3:0,q.f);
 c.clearRect(41,8,110,85);
 c.drawImage(img,41,8,110,85,41,8,110,85);
 if(!q.mouth)return;
 c.fillStyle='#feefd2';c.fillRect(88,81,17,7);
 c.fillStyle='#392723';c.fillRect(90,82,13,q.mouth===2?7:4);
 if(q.mouth===2){c.fillStyle='#bd796b';c.fillRect(93,87,7,2);}
}
function chicoPalette(c){
 const pixels=c.getImageData?.(0,0,W,H);if(!pixels?.data)return;
 const data=pixels.data;
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]<32)continue;const r=data[i],g=data[i+1],b=data[i+2];
  const y=Math.floor(i/(W*4)),x=(i/4)%W,light=(r+g+b)/3;
  if(y<85&&r>g+8&&g>b+6&&light>62&&light<187){
   const curl=((Math.floor(x/6)+Math.floor(y/5)*3)%8)<3?11:-3;
   data[i]=r*.50+19+curl;data[i+1]=g*.44+17+curl;data[i+2]=b*.48+19+curl;
  }else if(y>=94&&y<193&&light>25&&light<117&&r-b<32){
   const seam=Math.abs(x-97)<5;
   data[i]=light*.85+(seam?24:75);data[i+1]=light*.86+(seam?23:69);data[i+2]=light*.94+(seam?24:65);
  }else if(y>=95&&y<153&&r>g+9&&g>b+17&&r>132&&g<213){
   data[i]=light*.53+44;data[i+1]=light*.55+41;data[i+2]=light*.58+38;
  }else if(y>=193&&r>g+8&&g>b+11){
   data[i]=light*.26+9;data[i+1]=light*.25+8;data[i+2]=light*.28+7;
  }
 }
 c.putImageData(pixels,0,0);
}

const JAW_START=.55,JAW_END=1.69;
function jawPath(t){
 const travel=cap((t-JAW_START)/(JAW_END-JAW_START),0,1),p=travel*travel*(3-2*travel);
 return [124-17*p,67+21*p];
}
function jawContact(t){return t>=.46&&t<=1.77;}
function chicoProfile(t){
 // Owner's 7-29 clip: speech stays largely front-on, then a profile, brief
 // look back, second turn and return to the same neutral scale.
 const keys=[[0,0],[2.43,.05],[2.88,1],[3.57,.96],[4.02,.52],[4.49,.94],[5.01,.42],[5.52,0]];
 for(let i=1;i<keys.length;i++){
  const [tb,b]=keys[i],[ta,a]=keys[i-1];
  if(t<=tb){const u=cap((t-ta)/(tb-ta),0,1);return a+(b-a)*u*u*(3-2*u);}
 }
 return 0;
}
function drawChicoGesture(c,img,pose){
 const {kind,f,mouth,still}=pose,t=f/24,clamp01=x=>cap(x,0,1);
 const smooth=(x,a,b)=>{const u=clamp01((x-a)/(b-a));return u*u*(3-2*u);};
 const fashion=kind==='fashion-3d';
 const gesture=still?0:fashion?smooth(t,.12,.48)*(1-smooth(t,1.76,2.14)):
     chicoProfile(t);
 const laugh=fashion&&!still?smooth(t,2.16,2.53)*(1-smooth(t,2.92,3.18)):0;
 const motion=Math.max(gesture,laugh*.90);
 // Every gesture uses the same base torso and planted feet as neutral.
 avatar(c,img,0,0);
 if(motion>.13){
  const turn=fashion?3:(motion>.61?4:2),row=9;
  c.clearRect(44,8,105,82);
  c.drawImage(img,turn*W+44,row*H+8,105,82,44,8,105,82);
 }
 chicoPalette(c);
 const dot=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
 const line=(color,x,y,tx,ty,w)=>{
  const n=Math.max(Math.abs(tx-x),Math.abs(ty-y),1);
  for(let i=0;i<=n;i+=2)dot(color,x+(tx-x)*i/n-w/2,y+(ty-y)*i/n-w/2,w,w);
 };
 if(fashion&&gesture>.06){
  const [jawX,jawY]=jawPath(t),facing=gesture>.53,contact=jawContact(t);
  const reach=smooth(t,.14,.46),release=smooth(t,1.77,2.14);
  // Raise the folded hand outside the face, unfold the index at the cheek,
  // trace down to the chin once, then pull the folded hand away to the side.
  const wristX=149+(jawX+9-149)*reach+19*release;
  const wristY=140+(jawY+9-140)*reach+33*release;
  if(facing){
   line('#ca956e',122,74,108,88,2);
   line('#442e29',124,75,109,91,2);
  }
  c.clearRect(118,106,32,55);
  const ex=130+10*gesture,ey=133-11*gesture;
  line('#302829',123,109,ex,ey,13);line('#77706c',123,109,ex,ey,8);
  line('#302829',ex,ey,wristX,wristY,12);line('#b0a49a',ex,ey,wristX,wristY,7);
  dot('#6d4a39',wristX-4,wristY-4,9,10);dot('#edcaa2',wristX-3,wristY-4,7,7);
  if(contact){
   line('#533725',wristX-1,wristY-1,jawX+1,jawY+1,5);
   line('#f5d2a7',wristX-2,wristY-1,jawX+1,jawY+1,3);
   dot('#ffe3bf',jawX,jawY,3,2);
  }
 }
 if(!fashion&&!mouth&&motion>.28){
  dot('#725347',92+Math.round(10*motion),86,9,2);
  if(motion<.74)dot('#513b35',100+Math.round(10*motion),84,3,2);
 }
 if(mouth){
  const x=fashion?91+16*motion:91+11*motion;
  dot('#3d2c2a',x-(laugh>.4?1:0),87,laugh>.4?12:10,mouth===2?6:3);
 }
}
function drawing(c,id,pose){
 const j=id==='jordan',shadow='#352a29',hair=j?'#826248':'#523a32',hi=j?'#aa8360':'#775949',lo=j?'#614839':'#3f302e',skin=j?'#f9deb5':'#eed5a8',pink=j?'#d6a77e':'#c29269',
 coat=j?'#272328':'#9b9390',shine=j?'#3c3633':'#bcb1a4',panel=j?'#1f1c1b':'#7a7472',edge=j?'#cfaf65':'#d0c5af',shirt=j?'#302726':'#ded1b6',pants=j?'#312e2a':'#75706d';
 const {kind,f,side,back}=pose, sx=kind==='right'?1:kind==='left'?-1:side;
 const running=['right','left','step','back'].includes(kind)&&f>0,bob=running&&f%2===1?1:0;
 const paint=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 c.save();c.setTransform(j?5:4.7,0,0,j?5:5.03,j?1:7,3);c.translate(0,bob);
 const seg=(ax,ay,bx,by,l,fill,lining)=>{
  const n=Math.max(Math.abs(bx-ax),Math.abs(by-ay),1);
  for(let i=0;i<=n;i++)paint(shadow,Math.round(ax+i*(bx-ax)/n)-l,Math.round(ay+i*(by-ay)/n)-l,l*2+1,l*2+1);
  for(let i=0;i<=n;i++)paint(fill,Math.round(ax+i*(bx-ax)/n)-l+1,Math.round(ay+i*(by-ay)/n)-l+1,l*2-1,l*2-1);
  paint(lining,bx-1,by-1,3,3);
 };
 const leg=(x,y,dx)=>{seg(x,30,x+dx,y,2,pants,pants);paint(shadow,x+dx-2,y+1,5,3);paint(j?'#b39456':'#4a4445',x+dx-1,y+2,3,1);};
 const stride=running?(f%4<2?2:-2):0;
 leg(15,36-Math.max(0,stride),stride);leg(22,36-Math.max(0,-stride),-stride);
 const jacketX=back?0:kind==='look'?sx:0;
 paint(shadow,10,19,18,14);paint(coat,11,20,16,12);paint(shine,12,20,14,2);paint(panel,11,23,3,8);paint(panel,25,22,2,9);
 if(!back){
  paint(shirt,16+jacketX,20,6,10);paint(shadow,18+jacketX,21,2,8);
  if(!j){
   paint(coat,12,23,3,7);paint(shine,13,22,3,7);paint(panel,22,22,3,2);
   paint(shadow,16,24,1,3);paint(shadow,21,24,1,3);paint(edge,15,28,2,1);paint(edge,21,28,2,1);
   paint(shadow,18,29,2,2);
  }
  for(const a of [-1,1])for(let i=0;i<4;i++)paint(j?edge:panel,19+a*(j?5:4)+jacketX+(i%2?0:a),21+i*2,2,1);
 }else{
  paint(panel,18,21,1,10);paint(shine,13,21,4,2);paint(shine,21,21,4,2);
 }
 const sweep=Math.max(0,Math.min(1,(f-4)/10));
 for(const a of [-1,1]){
  const x=a>0?27:10;
  let [ex,ey]=[x+(running?(a===sx?2:-2):0),29-(running?f%3:0)];
  if(kind==='greet'&&a===1&&f>0&&f<3)[ex,ey]=[31,f===1?22:17];
  if(kind==='fashion-3d'&&a===1&&f>1&&f<16)[ex,ey]=[Math.round(27-7*sweep),Math.round(14+4*sweep)];
  if(kind==='gold'&&a===1&&f>=3&&f<=14)[ex,ey]=[30-Math.floor(f/7),14+(f%2)];
  const mx=Math.round((x+ex)/2)+(a>0?1:-1),my=Math.round((21+ey)/2)+2;
  seg(x,21,mx,my,2,coat,shine);seg(mx,my,ex,ey,2,coat,skin);
  if(!j&&ey>26){paint('#79564b',ex-1,ey-5,3,3);paint('#dba990',ex-1,ey-2,3,1);}
  if(kind==='fashion-3d'&&a===1&&f>1&&f<16)paint(skin,ex-2,ey-1,2,1);
  if(kind==='gold'&&a===1&&f>=3&&f<=14){
   paint('#ab7940',ex+1,ey-5,1,5);paint('#e8bf5c',ex-1,ey-6,6,2);paint('#fdde86',ex,ey-6,3,1);
  }
 }
 const hx=(kind==='look'||kind==='profile'||kind==='fashion-3d'||kind==='shout')?sx:running?sx:0;
 const headY=kind==='shout'?-Math.round(Math.sin(Math.min(1,f/16)*Math.PI)*2):0;
 c.translate(hx,headY);
 const face=[[14,4,10,1],[11,5,16,2],[9,7,20,3],[9,10,20,5],[10,15,18,2],[12,17,14,2],[15,19,8,1]];
 for(const row of face)paint(shadow,...row);
 if(!back){
  paint(skin,11,10,16,5);paint(skin,12,15,14,2);paint(skin,14,17,10,2);
  paint(pink,10,12,2,3);paint(pink,26,12,2,3);
  const sideView=kind==='look'&&Math.abs(sx)>0, blink=kind==='idle'&&f===4;
  if(!sideView||sx<0){
   const ex=13+(sideView?-1:0);paint(shadow,ex,12,j?2:3,blink?1:4);
   if(!blink&&!j)paint('#6b4c37',ex+2,13,1,3);
  }
  if(!sideView||sx>0){
   const ex=21+(sideView?2:0);paint(shadow,ex,12,j?2:3,blink?1:4);
   if(!blink&&!j)paint('#6b4c37',ex+2,13,1,3);
  }
  paint(pink,18+(sideView?sx*3:0),15,2,1);
  paint(shadow,17+(sideView?sx*2:0),kind==='shout'?16:17,kind==='shout'?5:4,1+pose.mouth);
 }
 paint(hair,11,6,16,4);paint(hair,13,5,12,2);paint(lo,9,8,4,5);paint(lo,25,8,4,5);
 if(back){paint(hair,10,9,18,7);paint(lo,12,16,14,2);paint(lo,14,18,10,1);}
 for(let i=0;i<6;i++){
  const x=11+i*3,y=6+(i%3===1?0:1)+(i>3?1:0);
  paint(hi,x,y,3,2);paint(lo,x-1,y+2,2,2);
  if(i%2===0||back)paint(hair,x,y+3,3,2);
 }
 if(!j&&!back){
  paint(lo,9,7,3,4);paint(hair,10,6,3,4);paint(hi,13,5,3,3);
  paint(lo,12,8,2,2);paint(hi,16,6,4,2);paint('#97705a',19,6,3,1);
  paint(lo,21,8,5,2);paint(hair,24,7,3,3);paint(lo,26,10,3,4);
 }
 c.restore();
}
function floorContact(T){
 const size=16,rgba=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const radius=Math.min(1,Math.hypot((x+.5)/8-1,(y+.5)/8-1));
  rgba[(y*size+x)*4+3]=Math.round(116*(1-radius)**1.6);
 }
 const map=new T.DataTexture(rgba,size,size,T.RGBAFormat);
 map.minFilter=map.magFilter=T.LinearFilter;map.generateMipmaps=false;map.needsUpdate=true;
 const footprint=new T.PlaneGeometry(.35,.23);
 const material=new T.MeshBasicMaterial({map,transparent:true,opacity:.77,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const mesh=new T.Mesh(footprint,material);mesh.name='companion-floor-contact';
 mesh.rotation.x=-Math.PI/2;mesh.position.y=.008;mesh.renderOrder=1;mesh.raycast=()=>{};
 return {mesh,dispose(){map.dispose();footprint.dispose();material.dispose();}};
}
function build(T,doc,id){
 if(id!=='jordan'&&id!=='chico')return null;
 const root=new T.Group();root.name='companion-'+id;
 const head=new T.Object3D();head.position.y=.410;root.add(head);
 const contact=floorContact(T);root.add(contact.mesh);
 const canvas=doc.createElement('canvas');canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
 const t=new T.CanvasTexture(canvas);t.generateMipmaps=false;t.minFilter=t.magFilter=T.NearestFilter;t.anisotropy=1;t.encoding=T.sRGBEncoding;
 const mat=new T.SpriteMaterial({map:t,transparent:true,alphaTest:.28,depthWrite:true,toneMapped:false});
 const sprite=new T.Sprite(mat);sprite.name='companion-flat-pixel-sprite';sprite.position.y=.27;sprite.scale.set(.50,.54,1);root.add(sprite);
 const img=asset(doc),rear=rearAsset(doc,id),gaitCache=new Map();let time=0,last='',phase=0;
 function gaitBase(view){
  if(gaitCache.has(view))return gaitCache.get(view);
  const c0=doc.createElement('canvas');c0.width=W;c0.height=H;
  const g=c0.getContext('2d');g.imageSmoothingEnabled=false;
  if(view==='back')g.drawImage(rear,0,0,W,H,0,0,W,H);
  else{
   avatar(g,img,0,0);
   if(view!=='front'){
    g.clearRect(41,8,110,85);
    g.drawImage(img,(view==='right'?3:5)*W+42,(view==='right'?9:10)*H+8,108,85,42,8,108,85);
   }
   if(id==='chico')chicoPalette(g);
  }
  const out={canvas:c0,sleeve:host.EdenPetGait.sleevePalette(g,id)};gaitCache.set(view,out);return out;
 }
 function tick(dt,opts={}){
  time+=Math.min(.10,Math.max(0,dt||0));
  const q=frame(time,opts),ready=!!img?.naturalWidth,backReady=!!rear?.naturalWidth;
  const blink=ready&&opts.asleep?2:ready&&q.kind==='idle'&&!opts.still&&!opts.gesture&&!q.mouth&&!opts.travel
     ?lid(time,id==='chico'?1.61:0):0;
  if(blink)q.f=0;
  const gait=host.EdenPetGait,speed=(opts.movement||0)*3.55,moving=opts.travel>0&&!opts.still;
  const useGait=gait&&moving&&(q.kind==='step'||q.kind==='left'||q.kind==='right'||q.kind==='back')
    &&ready&&(q.kind!=='back'||backReady);
  if(useGait)phase=gait.advance(phase,opts.travel,speed);
  else if(!moving)phase=0;
  const fPhase=useGait?Math.round(phase*36)/36:0;
  const fAngle=useGait?Math.round(opts.facing*32)/32:0;
  const fSpeed=useGait?Math.round(speed*16)/16:0;
  const k=JSON.stringify([q,ready,backReady,!!useGait,fPhase,fAngle,fSpeed,blink]);
  if(k===last)return;last=k;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.imageSmoothingEnabled=false;
  if(useGait){
   const view=q.kind==='back'?'back':Math.abs(fAngle)<.40?'front':fAngle>0?'right':'left';
   const source=gaitBase(view);
   gait.draw(c,source.canvas,id,{phase:fPhase,facing:fAngle,speed:fSpeed,sleeve:source.sleeve,
      strength:cap(speed/.65,0,1),plantStrength:cap(speed/.65,0,1)});
  }else if(q.kind==='back'&&backReady)c.drawImage(rear,0,0,W,H,0,q.f%2, W,H);
  else if(id==='jordan'&&q.kind==='collar'&&ready&&host.EdenJordanMotion)host.EdenJordanMotion.collar(c,img,q.f/24,q.mouth);
  else if(id==='jordan'&&q.kind==='gold'&&ready&&host.EdenJordanMotion)host.EdenJordanMotion.gold(c,img,q.f/24,q.mouth,q.still);
  else if(id==='jordan'&&(q.kind==='greet'||q.kind==='sanasa')&&ready)jordanVoiceFrame(c,img,q);
  else if(id==='chico'&&q.kind==='greet-chico'&&ready){
   avatar(c,img,0,0);
   if(q.f){c.clearRect(41,8,110,85);c.drawImage(img,42,8,108,85,42,8+q.f,108,85);}
   chicoPalette(c);
   if(q.mouth){c.fillStyle='#322829';c.fillRect(90,86+q.f,11,q.mouth===2?6:3);}
  }else if(id==='chico'&&q.kind==='scream-still'&&ready){
   avatar(c,img,0,0);chicoPalette(c);
   if(q.mouth){c.fillStyle='#322829';c.fillRect(90,86,13,q.mouth===2?9:5);}
  }else if(id==='chico'&&['fashion-3d','profile'].includes(q.kind)&&ready){
   drawChicoGesture(c,img,q);
  }else if(ready&&(q.kind==='look'||atlas[q.kind])){
   const row=q.kind==='look'?q.row:atlas[q.kind][0];
   avatar(c,img,row,q.f);
   if(id==='chico')chicoPalette(c);
   if(q.mouth){c.fillStyle='#412e2c';c.fillRect(91+(q.kind==='look'?q.side*10:0),87,10,q.mouth===2?6:3);}
  }else drawing(c,id,q);
  if(blink)blinkEyes(c,blink);
  t.needsUpdate=true;
 }
 tick(0,{});
 return {root,head,pixel:true,tick,dispose(){root.parent?.remove(root);t.dispose();mat.dispose();contact.dispose();}};
}
host.EdenPetPixel={build,frame,lid,jawPath,jawContact,chicoProfile,jordanVoiceFrame,drawChicoGesture};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetPixel;
})(typeof window==='undefined'?globalThis:window);
