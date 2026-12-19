/* One fixed camera, one physical set. A frame gap is not a teleport effect. */
(function(host){
'use strict';
const dialogue=[
 {from:26,to:71,key:'cctvCoffee',who:'Сотрудница',text:'После смены покажешь снимок из иллюминатора?'},
 {from:80,to:124,key:'cctvWindow',who:'Сотрудник',text:'Да. Только кофе допью.'}
];
function build(T,world){
 const scene=world.scene,cam=new T.PerspectiveCamera(54,16/9,.06,25);
 const cluster=new T.Group();cluster.visible=false;cluster.name='cctv-04-Crew-only-on-recording';scene.add(cluster);
 const geom={
  ball:new T.SphereGeometry(.5,16,12),
  cloth:new T.CylinderGeometry(.445,.51,1,14,1),
  tube:new T.CylinderGeometry(.43,.50,1,12,1),base:new T.BoxGeometry(1,1,1)
 };
 const materials=[];
 const mat=(color,roughness=.9)=>{const u=new T.MeshStandardMaterial({color,roughness,metalness:.036});materials.push(u);return u;};
 const cameraPoint=[-3.57,3.126,-14.96];cam.position.set(...cameraPoint);cam.lookAt(-9.57,.96,-9.8);
 const crew=[];
 function person(x,z,az,style,seated){
  const root=new T.Group();root.position.set(x,0,z);root.rotation.y=az;cluster.add(root);
  const shirt=mat(style[0]),pants=mat(style[1]),face=mat(style[2],.80),hair=mat(style[3]),shirtAccent=mat(style[4]),shadow=mat(0x28272d),iris=mat(0x2d2832),sole=mat(0x222033),collar=mat(0xb9afa1,.82),tags=mat(0xd0bea4,.55);
  const plus=(p,n,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
   const o=new T.Mesh(geom[n],m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);p.add(o);return o;
  };
  const G=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;};
  const hips=G(root,0,seated?.53:.91,0),chest=G(hips,0,.225,.025);
  plus(hips,'ball',pants,0,.01,0,.32,.29,.26);
  plus(chest,'cloth',shirt,0,.099,0,.392,.401,.273);
  plus(chest,'ball',shirt,0,.267,0,.443,.169,.287);
  plus(chest,'base',shirtAccent,0,-.076,.125,.326,.044,.08);
  plus(chest,'base',shadow,0,.113,.146,.016,.341,.014);
  plus(chest,'base',shirtAccent,-.103,.151,.142,.133,.141,.032);
  plus(chest,'base',tags,.123,.216,.147,.079,.047,.021);
  plus(chest,'ball',face,0,.36,0,.135,.211,.144);
  for(const s of [-1,1])plus(chest,'base',collar,s*.064,.313,.117,.102,.049,.034,0,0,-s*.44);
  const head=G(chest,0,.426,.018);
  plus(head,'ball',face,0,.054,.005,.226,.295,.209);
  plus(head,'ball',face,0,-.025,.044,.159,.124,.168);
  plus(head,'ball',hair,0,.141,-.031,.233,.158,.217,-.159);
  plus(head,'ball',hair,0,.08,-.081,.206,.224,.098);
  plus(head,'ball',hair,style[5]?.054:-.019,.150,.04,.205,.111,.169,0,0,style[5]?-.25:.16);
  if(style[5])plus(head,'ball',hair,.046,-.016,-.095,.203,.278,.102,.15);
  for(const s of [-1,1]){
   plus(head,'ball',face,s*.109,.021,0,.033,.078,.050);
   plus(head,'ball',iris,s*.049,.055,.103,.030,.013,.012);
   plus(head,'base',hair,s*.049,.082,.107,.049,.013,.012,0,0,s*.138);
  }
  plus(head,'ball',face,0,.027,.115,.054,.064,.047,-.128);
  const mouth=plus(head,'ball',shadow,0,-.035,.112,.069,.010,.012);
  const limbs=[];
  for(const s of [-1,1]){
   const upper=G(chest,s*.199,.232,.003),lower=G(upper,0,-.272,.007);
   plus(upper,'ball',shirt,0,-.012,0,.133,.14,.151);
   plus(upper,'tube',shirt,0,-.137,0,.116,.265,.123);
   plus(lower,'ball',shirtAccent,0,-.007,0,.111,.095,.113);
   plus(lower,'tube',shirt,0,-.121,.003,.111,.224,.119);
   plus(lower,'tube',collar,0,-.22,.002,.112,.031,.119);
   plus(lower,'ball',face,0,-.268,.004,.087,.113,.059);
   const leg=G(hips,s*.089,-.035,.003),shin=G(leg,0,-.385,0),foot=G(shin,0,-.419,0);
   plus(leg,'tube',pants,0,-.182,0,.163,.367,.169);
   plus(shin,'ball',pants,0,-.011,0,.155,.186,.155);
   plus(shin,'tube',pants,0,-.196,0,.126,.374,.131);
   plus(foot,'ball',shadow,0,-.023,.068,.145,.096,.256);
   plus(foot,'base',sole,0,-.063,.068,.133,.027,.213);
   limbs.push({s,upper,lower,leg,shin,foot});
  }
  crew.push({x,z,az,style,seated,root,hips,chest,head,mouth,limbs});
 }
 person(-9.15,-7.55,Math.PI,[0x777e70,0x444755,0xb28e76,0x493733,0x536464,true],true);
 person(-9.15,-9.45,0,[0x586579,0x39454c,0x8c6958,0x2e252c,0x778784,false],true);
 person(-10.56,-13.7,.29,[0x8e795c,0x404547,0xc0a086,0x786052,0x69716a,false],false);
 const shadowDraw=new T.MeshBasicMaterial({color:0x151918,transparent:true,opacity:.23,depthWrite:false});materials.push(shadowDraw);
 const ell=new T.CircleGeometry(.5,24);
 const shadows=crew.map((p)=>{const o=new T.Mesh(ell,shadowDraw);o.rotation.x=-Math.PI/2;o.position.y=.024;o.scale.set(.74,.65,1);cluster.add(o);return o;});
 function fit(w,h){
  cam.aspect=w/Math.max(1,h);cam.updateProjectionMatrix();
 }
 function tick(frame){
  cluster.visible=frame.image==='before';
  if(!cluster.visible)return;
  const n=frame.number,t=n/18;
  for(let i=0;i<crew.length;i++){
   const r=crew[i],line=dialogue[i],talk=!!line&&n>=line.from&&n<=line.to;
   const move=i===2?Math.max(0,Math.min(1,(t-.68)/4.3)):0;
   r.root.position.set(r.x+move*.69,0,r.z+move*2.41);
   r.root.rotation.y=r.az+(r.seated?.08*Math.sin(t*.85+i):.33*(1-move));
   r.hips.position.y=r.seated?.555:.94+(move>0&&move<1?.036*Math.sin(t*7):0);
   r.head.rotation.set(.096*Math.sin(t*1.43+i),.14*Math.sin(t*.92+i*.7),.067*Math.cos(t*.8));
   r.chest.rotation.x=r.seated?.097+.04*Math.sin(t*1.24+i):-.045;
   r.mouth.scale.y=talk?.012+.022*Math.abs(Math.sin(t*17)):.009;
   for(const a of r.limbs){
    const gesture=talk&&a.s===1?Math.max(0,Math.sin(t*3.23)):.06*Math.sin(t*2+a.s);
    if(r.seated){
     a.leg.rotation.x=-1.52;a.shin.rotation.x=1.48;
     a.upper.rotation.set(-.56-gesture*.60,0,-a.s*(.11+gesture*.23));a.lower.rotation.x=-1.06+gesture*.30;
    }else{
     const step=move>0&&move<1?Math.sin(t*5.45+a.s*Math.PI*.5):0;
     a.leg.rotation.x=step*.44;a.shin.rotation.x=Math.max(0,-step)*.47;a.foot.rotation.x=-a.leg.rotation.x*.51;
     a.upper.rotation.set(-step*.30,0,-a.s*.082);a.lower.rotation.x=-.19;
    }
   }
   shadows[i].position.x=r.root.position.x;shadows[i].position.z=r.root.position.z;
  }
 }
 return {cam,cluster,tick,fit,dialogue,position:cameraPoint,deactivate(){cluster.visible=false;},dispose(){scene.remove(cluster);for(const g of Object.values(geom))g.dispose();for(const m of materials)m.dispose();ell.dispose();}};
}
const api={build,dialogue};
host.EdenHabitationFilm=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
