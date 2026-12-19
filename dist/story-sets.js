(function(host){
'use strict';
const {workshop,director,ease}=host.StoryArt,P=Math.PI;
function ring(T,scene,x,y,z,r){
 const {group,mesh,slab,rod,loop,steel,black,brass,fire,batch,rand}=workshop(T,scene);
 const core=group(scene,x,y,z);core.scale.setScalar(r);
 const stone=new T.MeshStandardMaterial({color:0x9b8165,roughness:.65,metalness:.37});
 host.ProtocolArt.maps(T,t=>t,true,128).apply(stone,.82);
 const orbit=group(core),mote=new T.DodecahedronGeometry(1,1);
 const relief=host.Lumen.surface(T,'stone');relief.apply(stone,.03);
 stone.color.setHex(0x887d6f);fire.color.setRGB(3,.58,.04);
 function arc(a,span,r,w,d,z,m){
  const n=20,pts=[],uv=[],ix=[];
  for(let i=0;i<=n;i++){
   const k=i/n,u=a+span*k,c=Math.cos(u),s=Math.sin(u);
   let j=0;
   for(const [x,y] of [[-1,-.82],[-.83,-1],[.83,-1],[1,-.82],[1,.82],[.83,1],[-.83,1],[-1,.82],[-1,-.82]]){
    const l=pts.length/3,rr=r+x*w;
    pts.push(rr*c,rr*s,z+y*d);uv.push(k*3,j*.25);
    if(i&&j)ix.push(l-10,l-1,l,l-10,l,l-9);j++;
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  m.side=T.DoubleSide;mesh(core,geo,m,0,0,0);
 }
 for(let i=0;i<9;i++){
  const a=i*P*2/9+.027,span=P*2/9-.058-(i===2?.21:i===4?.12:0);
  arc(a,span,.993,.074,.065,0,stone);arc(a+.022,span*.88,.913,.017,.05,.01,black);
  arc(a+.028,span*.67,1.08,.015,.05,-.015,brass);
  arc(a+.042,span*.78,.933,.008,.008,.061,fire);
  for(let j=0;j<24;j++){
   const u=a+span*j/24,c=Math.cos(u),s=Math.sin(u),q=.985+rand()*.045;
   if(j%8===0)slab(core,steel,c*q,s*q,.065,.037,.24,.082,.09,.16,u-P/2+.24);
   slab(core,j%6?stone:fire,c*q,s*q,.067,.024,.028+rand()*.063,.016+rand()*.032,0,0,u-P/2);
   if(j<6)mesh(orbit,mote,j%3?steel:fire,1.09*c,1.09*s,.08*rand(),.013,.018,.014,u,j);
  }
 }
 for(let i=-16;i<=16;i++){
  const m=1-Math.abs(i)/17,h=(.087+.41*m**3)*(.83+.53*rand()),x=i*.026;
  const spire=new T.CylinderGeometry(.002,.021,h,9);
  mesh(core,spire,black,x,-.89+h*.5,.076);
  slab(core,fire,x,-.88+h*.64,.09,.002,.081,.003);
 }
 for(let j=0;j<4;j++)slab(core,j%2?steel:stone,0,-.87-j*.018,.05,3.8,.015,.06);
 for(let i=-8;i<=8;i++)slab(core,black,i*.195,-1.36,0,.026,.87,.054,0,0,i%2?.15:-.15);
 batch(core);return t=>{orbit.rotation.z=t*.009;fire.color.setRGB(3,.56+.095*Math.sin(t*1.6),.015)};
}
function stage(T,scene,cam,id,opts){
 const {low=false,calm=false,owner,comfort={}}=opts;
 if(id==='signal')return host.StoryArt.polar(T,scene,cam,calm);
 const wake=id==='wake',log=id==='log',outside=id==='beyond',last=id==='protocol',map=id==='archive';
 const {rand,add,group,mesh,slab,rod,loop,line,metal,lit,steel,black,brass,white,ice,fire,ball,batch,drift}=workshop(T,scene);
 const hero=group(scene);
 if(!outside&&!comfort.thinFog)scene.userData.haze=last?2:1;
 const pose=host.Seventh.suit(T,hero,{low,sleep:wake,color:owner?.appearance?.color?.getHex()});
 const roots=group(scene);
 const metalMap=host.ProtocolArt.maps(T,v=>v,false,low?128:512);
 for(const m of [steel,black,white,brass]){metalMap.apply(m,.26);host.Lumen.surface(T,'alloy',low).apply(m,.018)}
 const move=[],shots=[];let reflection;
 const shot=(...v)=>shots.push(v);
 if(outside){
  const R=host.EdenOtherWorldRoute,A=host.EdenOtherWorldArt.mount(T,R,{low,reduced:calm,comfort});
  scene.background=A.scene.background;scene.fog=A.scene.fog;scene.add(A.scene);
  const [x,z]=R.spawn,y=R.height(x,z);
  roots.position.set(x,y+.13,z);hero.position.copy(roots.position);hero.rotation.y=P;

  move.push(t=>{A.tick(cam,t,{fauna:[]})});
  for(let i=-9;i<=9;i++){
   slab(roots,steel,i*.47,-.104,1,.459,.171,5);
   for(let j=0;j<6;j++)slab(roots,black,i*.47,-.014,-1+j*.071,.34,.012,.042);
  }
  for(const s of [-1,1]){
   for(let i=0;i<5;i++)slab(roots,steel,s*4.3,.47,-1.34+i*1.18,.1,1,.13);
   slab(roots,brass,s*4.3,1,1,.11,.13,4.87);
   slab(roots,fire,s*4.3,.93,1,.05,.024,4.83);
  }
  const rel=([a,b,c,...q])=>[a+x,b+y,c+z,...q];
  shot(0,rel([-.71,1.68,1.05,3,14,-62,48]),rel([-1.07,1.85,1.73,3,12,-61,56]));
  shot(9,rel([.61,1.73,1.52,3,9,-59,52]),rel([1.36,2.43,1.75,2,8,-61,65]));
  shot(21,rel([1.14,2.32,1.59,3,12,-60,56]),rel([0,1.82,.12,3,17,-68,70]));
  shots.end=28;
 }else{
  const deep=last?0x100807:0x031117;scene.background=new T.Color(deep);scene.fog=new T.FogExp2(deep,.031);
  add(scene,new T.HemisphereLight(0xbde2ff,0x897062,.155));
  const key=add(scene,new T.DirectionalLight(0xffdfae,.72),4,9,5);
  key.castShadow=!low;Object.assign(key.shadow.camera,{left:-10,right:10,bottom:-10,top:10,near:.2,far:36});key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.0006;key.shadow.normalBias=.018;key.shadow.mapSize.set(1024,1024);
  const fill=add(scene,new T.PointLight(0x43f8ff,2.4,14),0,4,-3);
  const rim=add(scene,new T.PointLight(0xff671f,2.7,9),-2,2,2);
  const deck=metal(0x455158,.245,.64);metalMap.apply(deck,.27);host.Lumen.surface(T,'alloy',low).apply(deck,.016);
  if(!low&&!comfort.simpleMirror)reflection=host.Lumen.mirror(T,deck);
  const canopy=rod(roots,black,0,13,-5,15,.47,15);
  for(let i=0;i<32;i++){
   const a=i*P/16;slab(roots,steel,6*Math.sin(a),11.47,-5+6*Math.cos(a),.22,.63,11.3,0,a);
   for(let j=0;j<3;j++){
    const r=10.6,y=3.35+j*3.35;
    for(let k=0;k<6;k++)slab(roots,black,r*Math.sin(a),y-.04,-5+r*Math.cos(a),1.81,.69,.096,0,a,k*.065);
    slab(roots,fire,r*Math.sin(a),y-.158,-5+r*Math.cos(a)-.11,.48,.082,.14,0,a);
   }
  }
  for(const s of [-1,1])for(let i=0;i<4;i++){
   const x=s*(2.1+i*.1);
   line(roots,black,.046,[[x,10,-10],[x*2,7,-6],[x*2.35,6.52,-1],[x*2.7,10,5]]);
  }
  const shaft=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;void main(){float g=.7+.16*sin(125.66*v.x)+.14*sin(301.59*v.x);gl_FragColor=vec4(.11,.68,.78,.073*g*v.y*v.y);}'});
  for(let i=0;i<4;i++)mesh(roots,new T.CylinderGeometry(2.4+i*.29,4.6+i*.42,12,60,1,true),shaft,0,5,-5);

  const pit=map||last;
  for(let j=-9;j<=6;j++)for(let i=-6;i<=6;i++){
   if(pit&&j<0&&Math.hypot(i,j+3)<4)continue;
   slab(roots,deck,i*2,-.134,j*2.15,1.989,.26,2.13);
   if(Math.abs(i)<4)for(const d of [-1,1])slab(roots,black,i*2+d*.925,-.002,j*2.15,.027,.005,2.07);
  }
  for(let i=0;i<32;i++){
   const a=i*P/16,x=Math.sin(a)*13,z=Math.cos(a)*13-5;
   slab(roots,black,x,4,z,2.63,19,.6,0,a);
   slab(roots,steel,x*.963,5,(z+5)*.963-5,.38,16,.68,0,a);
   for(let k=0;k<4;k++){
    const r=12.19;
    slab(roots,i%3?steel:brass,r*Math.sin(a),1.5+k*2.94,r*Math.cos(a)-5,2.32,1.9,.26,0,a);
    slab(roots,i%4?ice:fire,(r-.2)*Math.sin(a),2.16+k*2.94,(r-.2)*Math.cos(a)-5,1.62,.052,.054,0,a);
   }
   for(let k=0;k<3;k++){
    slab(roots,steel,x*.89,3.3+k*3.35,(z+5)*.89-5,2.4,.28,2.11,0,a);
    slab(roots,brass,x*.814,3.88+k*3.35,(z+5)*.814-5,.05,1.03,.05,0,a);
   }
  }
  for(let j=0;j<3;j++)loop(roots,steel,10.57,.06,0,4.39+j*3.35,-5,P/2);
  for(let j=0;j<6;j++)loop(roots,j%2?steel:ice,3+j*.31,.12,0,10.6+j*.27,-5,P/2);
  for(let s of [-1,1]){
   for(let j=0;j<5;j++){
    const x=s*(4+j*.48);
    line(roots,j%2?steel:brass,.112,[[x,.1,-11],[x,6,-11],[x,8,-8],[x,8.48,-4],[x,8,2],[x,6.6,4]]);
   }
   for(let j=-4;j<=2;j++){
    const x=s*(pit?8:5.7),z=j*2.24;
    slab(roots,black,x,.56,z,1.72,1.23,1.87);slab(roots,steel,x,1.18,z,1.81,.16,2.01);
    slab(roots,black,x,1.53,z,1.35,.86,.14,-.27,s*.49);
    for(let k=0;k<7;k++)slab(roots,k%3?ice:fire,x-.48+k*.153,1.53,z+.45,.062,.1+.45*rand(),.039);
    for(let k=-2;k<=2;k++)slab(roots,steel,x,.64+.135*k,z+.96,1.35,.069,.085);
   }
  }
  const dust=drift(scene,low||comfort.lessDust?180:870,22,10,-4,0x95eaff,.023);move.push(t=>{dust.rotation.y=t*.024;dust.position.y=.36*Math.sin(t*.38)});
  const glass=new T.MeshPhysicalMaterial({color:0x64cfcf,roughness:.19,metalness:.37,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide});
  const drone=group(scene);
  mesh(drone,ball,white,0,0,0,.256,.234,.26);
  for(let i=0;i<3;i++)loop(drone,i===2?fire:black,.153-i*.034,.023,0,0,.198+i*.024);
  mesh(drone,ball,black,0,0,.207,.142,.135,.061);
  for(let s of [-1,1]){rod(drone,black,s*.237,0,0,.134,.072,.134,0,0,P/2);rod(drone,ice,s*.278,0,0,.086,.013,.086,0,0,P/2)}
  drone.visible=wake;
  for(let j=0;j<18;j++){
   const a=j*P/9;
   slab(drone,j%6?black:fire,.18*Math.cos(a),.18*Math.sin(a),.167,.036,.041,.034,0,0,a);
   slab(drone,steel,.232*Math.cos(a),.205*Math.sin(a),.058,.064,.043,.119,0,0,a);
  }
  for(const z of [-.11,-.086,0])loop(drone,black,.249,.009,0,0,z);
  mesh(drone,ball,fire,0,0,.258,.047,.047,.016);
  batch(drone);

  if(wake){
   const pod=group(scene);pod.position.z=-.635;
   for(const s of [-1,1]){
    for(let i=0;i<3;i++){
     const z=-1.05+i*1.07;
     slab(pod,steel,s*.935,.704,z,.059,.31,.956,.09);
     slab(pod,black,s*.967,.704,z,.02,.104,.77,.09);
     for(let j=0;j<12;j++)slab(pod,j%4?brass:fire,s*.985,.69,z-.32+j*.058,.012,.073,.018,.28);
     for(const a of [-1,1])rod(pod,brass,s*.966,.793,z+a*.427,.026,.072,.026,0,0,P/2);
    }
    for(let i=0;i<4;i++)rod(pod,rimPod(i),s*(.664+i*.038),1.16,0,.016,2.96,.016,P/2);
   }
   function rimPod(i){return i===1?fire:steel}

   for(let i=0;i<16;i++){
    slab(pod,black,0,.762,-1.414+i*.186,1.45,.077,.156);
    for(const s of [-1,1]){
     slab(pod,black,.91*s,.526,-1.414+i*.186,.104,.375,.138,.26);
     rod(pod,brass,.819*s,1.18,-1.414+i*.186,.027,.039,.027);
    }
   }

   for(let i=0;i<3;i++)line(pod,i===2?brass:black,.034,[[.9,.25,.6],[1.14,.16,.91],[1.9,.047,1.5+i*.22],[3,.044,2.26+i*.18],[6,.04,2.41+i*.17]]);

   const lid=group(pod,-.79,.74,0);
   for(let i=0;i<4;i++)slab(pod,[black,steel,white,black][i],0,.11+.188*i,0,1.53+i*.06,.182,3.24);
   for(let s of [-1,1]){
    slab(pod,steel,s*.812,.91,0,.168,.52,3.11);
    for(let j=0;j<14;j++)slab(pod,j%4?fire:black,s*.91,.92,-1.33+j*.21,.04,.055,.16);
    slab(lid,steel,.78+s*.79,.61,0,.092,.17,3.08);
    slab(lid,fire,.78+s*.74,.56,0,.025,.048,2.87);
    for(let j=-1;j<2;j++)rod(pod,black,s*.84,.76,j*1.12,.132,.52,.132,P/2);
   }
   const clear=glass.clone();clear.opacity=.056;slab(lid,clear,.78,.62,0,1.59,.04,3);
   for(const z of [-1.47,1.47])for(let i=0;i<=8;i++){
    const a=P*i/8;slab(lid,white,.78+.78*Math.cos(a),.62*Math.sin(a),z,.328,.127,.164,0,0,a+P/2);
   }
   batch(lid);batch(pod);
   for(let i=0;i<5;i++){
    const x=-4+i*2.1;rod(roots,glass,x,1.7,-9, .88,3.4,.88);
    for(const y of [.22,3.27]){rod(roots,steel,x,y,-9,.96,.4,.96);rod(roots,ice,x,y+.24,-9,.97,.044,.97)}
    for(let j=0;j<9;j++)mesh(roots,ball,metal(0x317660,.68,0),x+.36*Math.cos(j),.55+j*.25,-9+.36*Math.sin(j),.122,.45,.12,0,0,Math.sin(j)*.9);
   }
   for(const s of [-1,1]){
    slab(roots,steel,s*1.41,2.6,5.9,2.79,5.31,.7);
    for(let i=0;i<7;i++)slab(roots,black,s*1.41,.7+i*.62,5.51,2.43,.075,.08,0,0,s*.27);
    slab(roots,fire,s*2.96,2.41,5.54,.085,4.8,.11);
   }
   move.push(t=>{
    const u=ease(t,6,13),sit=ease(t,12,18);
    lid.rotation.z=1.86*u;
    hero.rotation.x=-P/2*(1-sit);hero.rotation.y=0;
    hero.position.set(0,.99-.93*Math.sin(sit*P/2),.13-.93*(1-Math.cos(sit*P/2)));
    drone.position.set(1.87-.98*ease(t,12,19)+.13*Math.sin(t*.48),3.51-1.64*ease(t,2,8)+.07*Math.sin(t*2),-.78+1.31*ease(t,10,19));
    drone.lookAt(0,1.23+.46*sit,-1.59+.84*sit);
    rim.intensity=.28+2.55*ease(t,.6,3);fill.intensity=.33+2.12*ease(t,6,12);
   });
   shot(0,[.21,1.83,-1.26,0,1.04,-1.59,46],[.36,2.02,-1.11,0,1.05,-1.48,51]);
   shot(6,[3.2,1.85,1.8,.4,1.42,-.57,48],[2.65,2.17,.92,.4,1.41,-.49,57]);
   shot(13,[2.1,1.88,2.23,0,1.31,-.58,48],[1.19,1.65,1.58,0,1.48,-.33,46]);
   shot(19,[.13,1.94,-.49,.89,1.76,.52,48],[.15,1.81,-.43,.91,1.82,.54,41]);
   shot(28,[.08,1.81,-.55,.76,1.81,.49,57],[.02,1.78,-.44,.05,1.61,5.3,69]);shots.end=36;
  }
  if(!wake){
   hero.rotation.y=P-.24;hero.position.set(-1.26,.015,2.28);
   const screen=group(scene,0,0,log?-.4:-5.5);
   const radius=log?1.32:4.85;
   for(let j=0;j<6;j++)rod(screen,[black,steel,black,brass,black,steel][j],0,(j-2)*.24,0,radius-j*.055,.23,radius-j*.055);
   for(let j=0;j<7;j++)loop(screen,j%3===0?ice:black,radius*.14*(j+1),.027,0,.86,0,P/2);
   const motor=group(screen),orb=group(screen,0,4.78,0);
   for(let i=0;i<36;i++){
    const a=i*P/18,s=Math.sin(a),c=Math.cos(a);
    slab(motor,i%3?steel:fire,s*radius,.65,c*radius,.105*radius,.28,.18,0,a);
    if(pit){
     rod(roots,steel,s*5.25,-3,-5.5+c*5.25,.126,6,.126);
     slab(roots,fire,s*5.25,-1.7,-5.5+c*5.25,.058,3.8,.068);
    }
   }
   batch(motor);
   const holo=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{age:{value:0},power:{value:1},tint:{value:new T.Color(last?0xff963a:0x43f5ff)}},
    vertexShader:`varying vec3 n; varying vec3 v;varying float y;void main(){n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;y=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec3 n;varying vec3 v;varying float y;uniform float age,power;uniform vec3 tint;
    void main(){vec3 N=normalize(n);float rim=pow(1.-abs(dot(N,normalize(v))),2.);float scan=.45+.55*step(.43,fract(y*54.-age*2.));
    float l=.096+.13*dot(N,normalize(vec3(.4,.8,.2)))+.54*rim;gl_FragColor=vec4(tint,power*l*scan*.76);}`});
   const lecturer=group(screen,log?0:3.88,.89,log?0:1.75);lecturer.scale.setScalar(log?1.53:1.88);
   const bust=group(lecturer),neck=group(bust,0,1.58,0);
   const profile=[[0,.22],[.42,.235],[.84,.228],[1,.206],[1.23,.174],[1.39,.24],[1.47,.245],[1.55,.091],[1.64,.071]];
   mesh(bust,new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),32),holo,0,0,0,1,1,.71);
   const outline=[[-.014,.038,.045,.045],[.017,.071,.079,.036],[.082,.103,.108,.023],[.133,.118,.123,.012],[.183,.119,.121,.011],[.237,.107,.116,.002],[.285,.074,.071,0],[.301,.001,.001,0]];
   const facial=new T.LatheGeometry(outline.map(([y,w])=>new T.Vector2(w,y)),48);
   const facePos=facial.attributes.position;
   for(let i=0;i<facePos.count;i++){
    const [y,w,d,z]=outline[i%outline.length];facePos.setZ(i,facePos.getZ(i)*d/w+z);
   }
   facial.computeVertexNormals();mesh(neck,facial,holo,0,0,0);
   for(let i=0;i<11;i++)mesh(neck,ball,holo,(i-5)*.021,.17,-.084+.004*(i-5)**2,.039,.136,.065,.37,0,(5-i)*.063);
   for(const s of [-1,1]){
    mesh(neck,ball,holo,s*.114,.12,.004,.015,.033,.021);
    mesh(neck,ball,holo,s*.046,.177,.127,.038,.007,.013,0,0,-s*.13);
    mesh(neck,ball,holo,s*.027,.059,.127,.028,.006,.014,0,0,s*.14);
    slab(bust,holo,s*.084,1.36,.137,.037,.32,.022,0,0,-s*.32);
    slab(bust,holo,s*.166,1.488,.018,.137,.029,.181,0,0,-s*.17);
   }

   mesh(neck,ball,holo,0,.199,-.026,.127,.13,.126);
   mesh(neck,ball,holo,0,.117,.136,.016,.029,.024);
   const hands=[];
   for(let s of [-1,1]){
    mesh(neck,ball,holo,s*.05,.158,.138,.027,.009,.012);
    const arm=group(bust,.234*s,1.436,0),hand=group(arm,0,-.339,0);
    mesh(arm,ball,holo,0,-.15,0,.081,.217,.081);
    mesh(hand,ball,holo,0,-.136,0,.064,.174,.059);
    mesh(hand,ball,holo,0,-.33,0,.05,.084,.028);
    for(let i=-2;i<3;i++)rod(hand,holo,i*.017,-.424,0,.008,.09,.008);
    arm.rotation.z=s*.31;hands.push({arm,hand,s});
   }
   for(let i=0;i<5;i++)loop(lecturer,holo,.508+i*.063,.009,0,.042*i,0,P/2);
   if(log){
    for(let j=-3;j<=3;j++)slab(roots,black,j*.56,1.83,-3.45,.49,4,.65);
    for(let j=-32;j<=32;j++)slab(roots,j%7?ice:fire,j*.047,1.24,-3.1,.015,.08+rand()*.78,.042);
    shot(0,[-2.2,1.8,3.5,0,2.08,-.25,56],[-1.95,1.71,2.75,0,2.19,-.25,61]);
    shot(7,[1.26,3.08,1.67,0,3,-.4,39],[.64,2.94,1.41,0,3.19,-.4,38]);
    shot(18,[2.05,1.98,-2.14,-.94,1.73,2,47],[1.55,1.83,-1.9,-1.1,1.8,2,45]);shots.end=27;
   }else{
    const hull=new T.IcosahedronGeometry(2.48,low?13:32),a=hull.attributes.position;
    for(let k=0;k<a.count;k++){
     const x=a.getX(k),y=a.getY(k),z=a.getZ(k),w=1+.031*Math.sin(x*9+y*6)*Math.sin(z*12)+.026*Math.cos(y*5-z*5);
     a.setXYZ(k,x*w,y*w,z*w);
    }
    hull.computeVertexNormals();mesh(orb,hull,holo,0,0,0);
    const relief=metal(last?0x813713:0x046467,.89,.17);
    host.Lumen.surface(T,'stone',low).apply(relief,.18);
    mesh(orb,hull,relief,0,0,0,.988);
    const rock=new T.DodecahedronGeometry(1,2),shards=[];
    const pos=rock.attributes.position;
    for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),w=.87+.23*Math.sin(x*5+.72*y)*Math.cos(6*z);
     pos.setXYZ(i,x*w,y*w,z*w);
    }
    rock.computeVertexNormals();
    for(let j=0;j<57;j++){
     const a=j*2.4,r=2.86+rand()*1.08,s=.054+rand()**3*.49;
     const o=mesh(orb,rock,holo,r*Math.sin(a),rand()*3.5-1.6,r*Math.cos(a),s,s*1.38,s*.79,a,0,a);mesh(o,rock,relief,0,0,0,.96);shards.push(o);
    }
    for(let i=0;i<4;i++){const o=loop(orb,holo,3.69+i*.24,.011,0,0,0,P/2+i*.194);o.rotation.y=.27*i}
    for(let j=0;j<4;j++)loop(screen,holo,3-.4*j,.027,0,1+j*.21,0,P/2);
    if(last){
     for(let i=0;i<30;i++){
      const a=i*P/15;const bay=group(screen,4*Math.cos(a),1.32,4*Math.sin(a));
      rod(bay,glass,0,0,0,.293,1.28,.293);
      for(const s of [-1,1])rod(bay,white,0,s*.65,0,.33,.13,.33);
      rod(bay,ice,0,.39,0,.32,.052,.32);
      move.push(t=>{bay.position.y=1.48+4*ease(t,18+i*.53,27+i*.53)});
     }
    }
    move.push(t=>{
     const k=ease(t,1,7)*(last?1-.84*ease(t,32,45):1);
     orb.scale.setScalar(.018+k);orb.rotation.y=t*.13;orb.rotation.z=.23*Math.sin(t*.28);
     shards.forEach((v,i)=>{v.rotation.y=i+t*.33});
    });
    shot(0,[-2.07,1.67,3.55,-.5,2.76,-5.5,60],[-3.4,2.32,5,0,3.4,-5.5,66]);
    shot(11,[5.88,5.6,1.68,0,4.26,-5.5,64],[4.92,4.97,2.7,1,4.22,-5.5,59]);
    shot(22,[1.88,3.52,-.72,3.88,3.15,-3.75,45],[2.78,3.95,-.99,3.88,3.67,-3.75,43]);
    shot(32,[.71,1.45,.05,-1.26,1.56,2.26,46],[.13,1.75,.34,-1.26,1.69,2.26,42]);
    shot(40,[-3.5,2.47,6.12,0,3.73,-5.5,59],[-1.99,1.91,3.74,0,3.17,-5.5,62]);shots.end=last?52:46;
   }
   move.push(t=>{
    const power=ease(t,.8,3)*(log?1-ease(t,21,23.5):1);
    const glitch=log&&t>19&&t<23&&!calm;
    holo.uniforms.age.value=t;holo.uniforms.power.value=power*(glitch?.76+.17*Math.sin(13*t):1);
    lecturer.position.x=(log?0:3.88)+(glitch?.063*Math.sin(23*t):0);
    lecturer.rotation.y=log?-.42:-.65;neck.rotation.y=.19*Math.sin(t*.9);neck.rotation.x=.1*Math.sin(t*1.31);
    for(const {arm,hand,s} of hands){arm.rotation.x=-.31-.23*Math.sin(.64*t+s);hand.rotation.x=-.88+.52*Math.cos(t*.81+s)}
    motor.rotation.y=.22*t;fill.color.setHex(last?0xff853c:0x48faff);fill.intensity=.43+power*2.09;
   });
  }
  batch(roots);
 }
 const frame=time=>{
  const t=calm?1:time;
  for(const f of move)f(calm?(wake?Math.min(time,18):outside?4:15):t);
  if(!wake)hero.visible=!outside||time<26.9;
  else hero.visible=time<19;
  pose(calm?1:t,0,log?ease(t,.1,2)*(1-ease(t,4,6)):0,wake?.08:0,.23*Math.sin(t*.55),wake?ease(time,12,18):0);
  director(cam,shots,time,calm);
 };
 frame.reflection=reflection;frame.dispose=()=>reflection?.dispose();return frame;
}
host.StoryArt.stage=stage;host.StoryArt.ring=ring;
})(typeof window==='undefined'?globalThis:window);
