/* Close-up equipment and district set dressing, kept out of collision geometry. */
(function(host){
'use strict';
function emitter(T,weapon,low){
 const {group,mesh,slab,rod,loop,line,metal,lit,ball,batch}=host.StoryArt.workshop(T,weapon);
 const barrel=group(weapon,0,.056,-.471),P=Math.PI;
 const casing=metal(0x788589,.36,.71),grip=metal(0x111921,.69,.36),bone=metal(0xc3b99e,.35,.37),brass=metal(0xc87732,.29,.69);
 const light=lit(0x60ffee),blue=lit(0x89b6ff);
 for(const m of [casing,grip,bone,brass])host.Lumen.surface(T,'alloy',low).apply(m,.0016);
 function cover(p,m,w,h,d,x,y,z,lean=0){
  const poly=new T.Shape(),u=w/2,v=h/2,b=Math.min(w,h)*.195;
  poly.moveTo(-u+b,-v);for(const q of [[u-b,-v],[u,-v+b],[u,v-b],[u-b,v],[-u+b,v],[-u,v-b],[-u,-v+b]])poly.lineTo(...q);
  poly.closePath();const g=new T.ExtrudeGeometry(poly,{depth:d,bevelSegments:low?1:3,bevelSize:b*.14,bevelThickness:b*.18,steps:1});g.translate(0,0,-d*.5);
  return mesh(p,g,m,x,y,z,1,1,1,0,0,lean);
 }
 cover(weapon,casing,.201,.166,.231,0,.026,-.197);
 cover(weapon,grip,.148,.115,.016,0,.031,-.072);
 cover(weapon,brass,.112,.079,.011,0,.032,-.061);
 cover(weapon,grip,.105,.072,.014,0,.032,-.054);
 for(let i=0;i<8;i++)slab(weapon,i===7?brass:light,(i-3.5)*.011,.033,-.046,.007,.035,.005);
 const core=rod(barrel,grip,0,.009,-.071,.094,.595,.094,P/2);
 for(let j=0;j<12;j++){
  const z=.126-.044*j;
  rod(barrel,[casing,grip,brass,grip][j%4],0,.009,z,.099,.034,.099,P/2);
  if(j%4===0)loop(barrel,light,.098,.0028,0,.009,z-.019);
 }
 cover(barrel,grip,.078,.036,.34,0,.103,-.042);
 for(let i=0;i<16;i++)slab(barrel,casing,0,.125,.11-i*.02,.085,.011,.011);
 for(const s of [-1,1]){
  cover(barrel,bone,.061,.142,.352,s*.104,.027,-.021,-s*.33);
  for(let i=0;i<9;i++){
   slab(barrel,grip,.096*s,.103,.119-i*.035,.041,.013,.024,0,0,s*.31);
   rod(barrel,brass,s*.14,.06,.114-i*.035,.006,.014,.006,0,0,P/2);
  }
  line(barrel,grip,.014,[[s*.113,.032,.256],[s*.159,.018,.116],[s*.156,-.023,-.082],[s*.093,-.035,-.26]]);
  cover(barrel,casing,.024,.064,.029,s*.061,.113,-.26,-s*.23);
 }
 const lens=loop(barrel,grip,.047,.009,0,.161,.13);loop(barrel,brass,.041,.002,0,.161,.136);
 for(let j=0;j<3;j++)slab(barrel,blue,0,.122+j*.009,.142,.016-j*.003,.003,.003);
 const glove=group(weapon,-.127,-.12,-.49);glove.rotation.y=-.44;
 mesh(glove,ball,grip,0,-.013,.127,.097,.083,.167);
 for(let i=0;i<4;i++){
  const z=-.106+i*.049;
  mesh(glove,ball,grip,-.031,.055,z,.044,.094,.026,.07,-.12,.28);
  cover(glove,bone,.052,.059,.038,-.049,.101,z,.32);
  rod(glove,casing,-.076,.088,z,.009,.009,.009,0,0,P/2);
 }
 for(let i=0;i<6;i++)rod(glove,i%2?grip:casing,0,-.029-i*.012,.16+.026*i,.099-i*.002,.024,.1,P/2+.38);
 // The support sleeve angles back towards the shoulder, and the
 // right wrist stays below the receiver during the recoil stroke.
 const sleeve=group(glove,0,-.077,.24);sleeve.rotation.x=.52;
 for(let j=0;j<4;j++)rod(sleeve,j===1?brass:j?casing:grip,0,0,j*.079,.091+j*.006,.096,.092+j*.006,P/2);
 for(let j=0;j<6;j++)slab(sleeve,j%2?grip:bone,0,.099,.098+j*.033,.116,.017,.024);
 const hand=group(weapon,.056,-.119,-.161);hand.rotation.y=.68;
 mesh(hand,ball,grip,.021,0,.014,.101,.092,.131);
 for(let j=0;j<4;j++){
  const z=-.068+.038*j;
  mesh(hand,ball,casing,-.019,.037,z,.093,.051,.024,0,0,-.31);
 }
 cover(hand,grip,.13,.117,.13,.011,-.042,.118);
 for(let j=0;j<6;j++)rod(hand,j===3?brass:j%2?grip:casing,.013,-.064-j*.018,.16+j*.043,.097,.075,.103,P/2+.39);
 batch(sleeve);batch(hand);
 batch(glove);batch(barrel);batch(weapon);
 return (time,recoil,aim,calm)=>{
  barrel.position.z=-.471+(calm?0:recoil*.067);core.rotation.y=calm?0:time*.51;
  lens.material=aim?brass:grip;
  glove.rotation.z=calm?0:-.08*recoil+.022*Math.sin(time*2.7);
 };
}
// Conservative rejection: a whole sector box must lie behind one opaque
// building. Project its eight corners onto a single interior wall plane.
function obscured(camera,box,buildings){
 const a=box.min,b=box.max,p=camera.position;
 for(const o of buildings){
  const dz=o.z-p.z,dx=o.x-p.x;
  const axis=Math.abs(dz)>Math.abs(dx)?'z':'x',cross=axis==='z'?'x':'z',d=o[axis]-p[axis];
  if(Math.abs(d)<4)continue;
  const half=(axis==='z'?o.w:o.d)*.43;
  let all=true;
  for(const end of [a,b]){
   const s=d/(end[axis]-p[axis]);
   if(!(s>0&&s<.98)||p.y+(b.y-p.y)*s>o.h-.7||p.y+(a.y-p.y)*s<.3){all=false;break}
   for(const side of [a,b])if(Math.abs(p[cross]+(side[cross]-p[cross])*s-o[cross])>half)all=false;
  }
  if(all)return true;
 }
 return false;
}
function ruins(T,scene,R,box,low){
 const {group,mesh,line,metal,lit,batch,slab,rand}=host.StoryArt.workshop(T,scene);
 const beam=metal(0x35373f,.57,.72),rust=metal(0x71372a,.76,.44),hot=lit(0xff8038);
 host.Lumen.surface(T,'alloy',low).apply(beam,.035);
 const clouds=[];
 for(const [i,o] of R.buildings.entries()){
  if(i%3===0)continue;
  const rig=group(scene,o.x,o.h+.01,o.z);
  const x=o.w*.38;
  for(let j=0;j<10;j++){
   const h=.55+rand()*5.4,z=o.d*(rand()-.5)*.73;
   slab(rig,j%4?beam:rust,x-rand()*3,h*.35,z,.12,h,.16,.3*rand(),0,.51*rand());
   slab(rig,beam,x-2,h*.2,z,4.2,.085,.209,0,rand(),rand()-.5);
  }
  for(let j=0;j<3;j++)line(rig,beam,.053,[[x-3,2,j],[x,1.04,j],[x+2.6,-1,j],[x+2.99,-4-rand()*5,j+1]]);
  for(let j=0;j<13;j++){
   const xx=o.x+rand()*o.w*.74-o.w*.37;
   box('coal',xx,.064,o.z+o.d*.5+.32,.1+rand()*.45,.09+rand()*.21,.19,rand(),rand(),rand());
  }
  batch(rig);
  if(i%2===1){
   const f=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},side:T.DoubleSide,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform float t;
    void main(){vec2 p=v-.5;float y=v.y-t*.093;p.x+=.062*sin(17.*y)+.03*sin(y*31.+16.*p.x);
     float n=.5+.3*sin(y*33.+sin(p.x*34.+y*4.))+.2*cos(p.x*21.-y*22.);
     float d=1.-smoothstep(.0,.48,length(p*vec2(1.5,1.)));
     gl_FragColor=vec4(mix(vec3(.09,.11,.14),vec3(.92,.23,.033),pow(1.-v.y,3.)),d*(.29+n*.69));}`});
   const smoke=mesh(rig,new T.PlaneGeometry(13,19),f,0,6,0);
   clouds.push(smoke);
   for(let j=0;j<9;j++)slab(rig,hot,rand()*3-1,.87*rand(),rand()*2,.036,.47,.071,0,0,rand());
  }
 }
 return (cam,time)=>{for(const puff of clouds){puff.quaternion.copy(cam.quaternion);puff.material.uniforms.t.value=time}};
}
host.Frontier={emitter,obscured,ruins};
})(typeof window==='undefined'?globalThis:window);
