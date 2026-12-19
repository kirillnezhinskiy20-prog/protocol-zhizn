/* Седьмой. Shell sections follow a superellipse. The suit bellows are
   skinned between adjacent bones, armour and optics are rigid attachments. */
(function(host){
'use strict';
function suit(T,hero,options){
 const {group,mesh,slab,rod,loop,line,metal,lit,ball,batch}=host.StoryArt.workshop(T,hero);
 const P=Math.PI,low=options.low,sleep=options.sleep;
 const textile=metal(0x17343a,.94,.06),seal=metal(0x0d151c,.69,.19),rim=metal(0x536069,.36,.78);
 const enamel=metal(options.color||0xb6b5a6,.48,.42),copper=metal(0xae6d37,.36,.72);
 const led=lit(0xffa524),cold=lit(0x77edff);
 const finish=host.Lumen.surface(T,'alloy',low);
 for(const m of [textile,seal,rim,enamel,copper])finish.apply(m,m===textile?.007:.0032);
 const visor=metal(0x041219,.11,.73);
 visor.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`
  vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
  float slit=exp(-abs(ray.y-.36)*42.)*smoothstep(.15,.86,sin(ray.x*13.));
  gl_FragColor.rgb+=vec3(.2,.72,.83)*(slit*.48+.035*max(ray.y,0.))+vec3(1.,.51,.19)*exp(-abs(ray.x+.5)*38.)*max(.0,ray.y);
  #include <tonemapping_fragment>`);};
 function joint(p,name,x,y,z){const b=new T.Bone();b.position.set(x,y,z);b.name=name;p.add(b);return b}
 const pelvis=joint(hero,'pelvis',0,.93,0),chest=joint(pelvis,'spine',0,.145,0),head=joint(chest,'cranium',0,.535,.01);
 // [elevation, half width, depth, forward offset, cut at front]
 function shell(p,m,rows,exp=.72,arc=P,start=-arc){
  const n=low?20:40,v=[],uv=[],ix=[],pow=a=>Math.sign(a)*Math.abs(a)**exp;
  rows.forEach(([y,w,d,z=0,cut=0],j)=>{
   for(let i=0;i<=n;i++){
    const a=start+arc*2*i/n,k=v.length/3;
    v.push(w*pow(Math.sin(a)),y+cut*Math.max(0,Math.cos(a))**4,z+d*pow(Math.cos(a)));uv.push(i/n,j/(rows.length-1));
    if(i&&j)ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
   }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  return mesh(p,g,m,0,0,0);
 }
 function flex(parent,end,length,radius){
  const n=low?14:22,g=new T.CylinderGeometry(radius*.95,radius,length,n,20,true),a=g.attributes.position;
  g.translate(0,-length*.5,0);
  const si=[],sw=[];
  for(let i=0;i<a.count;i++){
   const y=a.getY(i),f=T.MathUtils.smoothstep(-y/length,.31,.89),ring=1+.06*Math.cos(y*112);
   a.setXYZ(i,a.getX(i)*ring,y,a.getZ(i)*ring);
   si.push(0,1,0,0);sw.push(1-f,f,0,0);
  }
  g.computeVertexNormals();g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
  const fabric=textile.clone();fabric.skinning=true;fabric.onBeforeCompile=textile.onBeforeCompile;fabric.customProgramCacheKey=textile.customProgramCacheKey;
  const skin=new T.SkinnedMesh(g,fabric);parent.add(skin);hero.updateMatrixWorld(true);
  skin.bind(new T.Skeleton([parent,end]));skin.castShadow=true;skin.frustumCulled=false;
 }
 shell(pelvis,textile,[[-.17,.142,.08],[-.094,.184,.128],[.055,.186,.126],[.22,.14,.123]]);
 shell(chest,textile,[[-.1,.139,.11],[.11,.163,.137],[.28,.222,.154],[.38,.257,.142],[.455,.216,.122],[.49,.103,.109]]);
 for(let j=0;j<4;j++)shell(chest,j===0?rim:seal,[[.418+j*.024,.131,.126],[.43+j*.024,.15,.142],[.443+j*.024,.139,.128]]);
 shell(head,seal,[[-.066,.077,.081],[-.041,.133,.124],[.059,.155,.16],[.162,.151,.147],[.236,.091,.092],[.244,.001,.001]]);
 shell(head,sleep?rim:enamel,[[.131,.154,.164,0,.027],[.159,.163,.174,0,.028],[.191,.153,.157,0,.021],[.231,.117,.11],[.253,.069,.061],[.256,.001,.001]],.85);
 shell(head,visor,[[-.025,.115,.152,.014,-.003],[.006,.149,.174,.008,-.012],[.074,.159,.18,.008],[.144,.157,.17,.008,.024],[.157,.143,.166,.008,.026]],.78,1.56);
 shell(head,rim,[[-.077,.086,.099,.009],[-.064,.132,.153,.012],[-.028,.151,.175,.012,-.012],[.009,.153,.169,.012,-.028]],.68);
 for(let i=-3;i<=3;i++)slab(head,seal,i*.014,-.052,.189-.0015*Math.abs(i),.009,.019,.006);
 const limbs=[];
 for(const s of [-1,1]){
  const arm=joint(chest,'shoulder'+s,s*.266,.395,0),elbow=joint(arm,'elbow'+s,0,-.309,0);
  const hip=joint(pelvis,'hip'+s,s*.118,-.07,0),knee=joint(hip,'knee'+s,0,-.409,0);
  limbs.push({arm,elbow,hip,knee,s});
  for(const [x,r,m] of [[.147,.091,seal],[.163,.075,rim],[.176,.059,enamel],[.181,.037,seal],[.186,.026,copper],[.189,.012,led]])rod(head,m,x*s,.074,-.028,r,.017,r,0,0,P/2);
  slab(head,rim,.146*s,.079,.123,.023,.163,.026,.28,.45*s);
  slab(head,led,.151*s,.079,.138,.008,.103,.009,.28,.45*s);
  flex(arm,elbow,.357,.076);flex(hip,knee,.47,.091);
  for(const [p,r,y] of [[elbow,.074,0],[knee,.092,0]]){
   mesh(p,ball,seal,0,y,0,r,r,r);
   rod(p,rim,0,0,0,r*.79,r*2.15,r*.79,0,0,P/2);
   rod(p,copper,s*r*1.08,0,0,r*.48,.009,r*.48,0,0,P/2);
  }
  for(const [p,len,r] of [[knee,.344,.088],[elbow,.271,.068]]){
   shell(p,textile,[[-len,r*.72,r*.74],[-len*.44,r,r],[-.022,r*.9,r*.9]]);
   for(let j=0;j<3;j++)rod(p,j===1?rim:seal,0,-len+j*.019,0,r*.92,.017,r*.92);
  }
  mesh(elbow,ball,seal,0,-.325,.012,.055,.079,.057);
  for(let j=0;j<4;j++){
   const z=.065-.03*j;
   mesh(elbow,ball,rim,-s*.01,-.378,z,.031,.047,.015,.1,0,-s*.42);
   mesh(elbow,ball,seal,-s*.033,-.397,z,.026,.023,.015);
  }
  mesh(elbow,ball,seal,-s*.036,-.338,.065,.028,.05,.028,-.51,0,s*.31);
  shell(knee,seal,[[-.451,.089,.147,.05],[-.427,.093,.162,.051],[-.372,.094,.159,.047],[-.324,.08,.096],[ -.301,.067,.067]],.57);
  for(let j=0;j<6;j++)slab(knee,rim,0,-.448,-.075+j*.049,.175,.017,.027);
  if(!sleep){
   shell(arm,enamel,[[-.131,.099,.114],[-.11,.118,.139],[-.03,.12,.143],[.046,.102,.107],[.073,.056,.071],[.08,.002,.003]],.65);
   for(const [p,y,h,w,d] of [[hip,-.343,.25,.102,.116],[knee,-.274,.29,.097,.118],[elbow,-.226,.19,.075,.085]]){
    shell(p,enamel,[[y,.78*w,d*.91,0,-.02],[y+.021,w,d],[y+h-.03,w*1.04,d],[y+h,w*.97,.9*d,0,.037]],.62,1.98);
    for(let i=0;i<3;i++)slab(p,seal,.029*s,y+.047+i*.016,d*.99,.042,.008,.009,0,0,s*.22);
    line(p,rim,.007,[[s*w,y,.019],[s*w*1.16,y+.045,.03],[s*w*1.15,y+h,.021]]);
   }
   for(let j=0;j<4;j++)slab(arm,seal,s*.119,-.087+j*.019,0,.009,.011,.102);
   slab(arm,led,0,-.058,.146,.094,.009,.007);
   line(chest,seal,.021,[[s*.116,.45,-.229],[s*.202,.514,-.213],[s*.181,.578,-.106],[s*.151,.565,-.061]]);
   for(let j=0;j<6;j++)rod(chest,rim,s*.189,.507+j*.009,-.205+j*.012,.025,.006,.025,.85);
   slab(chest,rim,s*.132,.22,-.212,.082,.376,.117);
   for(let j=0;j<11;j++)slab(chest,seal,s*.136,.118+j*.018,-.277,.073,.012,.019);
  }
  [arm,elbow,knee,hip].forEach(batch);
 }
 if(!sleep){
  for(let j=0;j<4;j++)shell(chest,j===0?rim:enamel,[[j*.057-.065,.166,.132,0,-.029],[j*.057-.048,.188,.164,0,-.019],[j*.057+.012,.176,.144]],.64);
  shell(chest,rim,[[.14,.176,.146],[.18,.216,.179],[.38,.244,.16],[.437,.202,.143]],.63);
  shell(chest,enamel,[[.205,.203,.182,0,-.052],[.246,.239,.195,0,-.026],[.374,.259,.175],[.444,.195,.149,0,-.048]],.63,1.54);
  for(const s of [-1,1]){
   slab(chest,seal,s*.144,.307,.183,.126,.024,.022,0,s*.21,s*.23);
   for(let j=0;j<4;j++)rod(chest,rim,s*(.092+.033*j),.345+.009*j,.18-j*.005,.008,.015,.008,P/2);
  }
  slab(chest,seal,0,.245,.201,.06,.154,.028);slab(chest,led,0,.247,.219,.016,.105,.007);
  slab(chest,seal,0,.23,-.183,.263,.497,.13);
  slab(chest,enamel,0,.236,-.253,.192,.423,.077);
  slab(chest,seal,0,.224,-.297,.055,.333,.015);
  for(let j=0;j<15;j++)slab(chest,j<3?cold:led,0,.091+.019*j,-.31,.026,.015,.009);
  for(let j=-2;j<=2;j++)slab(pelvis,rim,.075*j,.043,.134-.011*j*j,.069,.075,.036,0,j*.22);
 }
 batch(head);batch(chest);batch(pelvis);
 return (t,walk,point,lean,look,sit=0)=>{
  chest.rotation.x=lean+.009*Math.sin(t*2);chest.rotation.y=.052*walk*Math.sin(t*6);
  head.rotation.y=look;head.rotation.x=.075*Math.cos(t*1.03)-lean*.39;
  for(const {s,arm,elbow,hip,knee} of limbs){
   const f=s*walk*Math.sin(t*6),reach=s===-1?point:0;
   hip.rotation.x=.46*f-1.42*sit;knee.rotation.x=.63*Math.max(0,walk*s*Math.cos(t*6))+.22*sit;
   arm.rotation.x=-.32*f-.55*reach-.39*sit;elbow.rotation.x=-.12-.68*reach-.09*walk-.39*sit;
   arm.rotation.z=s*(.096+.067*reach+.27*sit);
  }
 };
}
host.Seventh={suit};
})(typeof window==='undefined'?globalThis:window);
