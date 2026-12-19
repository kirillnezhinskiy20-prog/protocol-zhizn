/* E.D.E.N. — original creature sculpts, shared, batched and jointed. */
(function(host){
 'use strict';
 const sets=new WeakMap();
 function factory(T){
  const g={
   o:new T.SphereGeometry(1,12,8),p:new T.IcosahedronGeometry(1,1),
   k:new T.CylinderGeometry(.68,1,2,7,1),c:new T.ConeGeometry(1,2,8,1),
   d:new T.DodecahedronGeometry(1,0),q:new T.BoxGeometry(2,2,2)
  };
  Object.keys(g).forEach(k=>{if(g[k].index){const a=g[k];g[k]=a.toNonIndexed();a.dispose();}});
  const col=(base,metal,rough,em=0)=>{
   const m=new T.MeshStandardMaterial({color:base,metalness:metal,roughness:rough,vertexColors:true,emissive:base,emissiveIntensity:em});
   if(!em){
    // Local coordinates keep the surface pattern glued to each moving part.
    m.customProgramCacheKey=()=> 'eden-mottled-shell-v1';
    m.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 edenPatina;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n edenPatina = position;');
     shader.fragmentShader='varying vec3 edenPatina;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
       vec3 ep = edenPatina;
       float broad = sin(ep.x*19. + sin(ep.y*17.)*1.6) * sin(ep.z*37. - ep.y*12.);
       float grains = sin(ep.x*133. - ep.z*221.)*sin(ep.y*176. + ep.z*78.);
       float antialias = 1. - smoothstep(.008,.028, length(fwidth(ep)));
       float crack = smoothstep(.85,1.,sin(ep.z*57. + ep.y*24. + 2.4*sin(ep.x*27.)));
       float weather = (.13*grains - .15*crack)*antialias;
       diffuseColor.rgb *= vec3(.91,.88,.85)+vec3(.17,.13,.09)*broad + weather;
      `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + broad*.11 + weather*.21, .22, 1.);');
    };
   }
   return m;
  };
  const shapes={};
  function rig(kind){
   const boss=kind==='sentinel',crawl=kind==='scuttler',body=new T.Group();
   const mats={
    shell:col(boss?0x202c42:crawl?0x4b2824:0x46444c,boss?.53:.15,boss?.53:.68),
    bone:col(boss?0x70442f:crawl?0x79513d:0x7d6258,boss?.47:.09,.65),
    deep:col(0x1a1219,.06,.86),
    glow:col(boss?0xff932d:crawl?0xf9af5d:0xf65550,.13,.43,.91)
   };
   const model=(part,Tgt)=>{
    for(const [mat,items] of Object.entries(part)){
     const positions=[],normals=[],colors=[];
     for(const [id,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0] of items){
      const o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();
      const rot=new T.Matrix3().getNormalMatrix(o.matrix),A=g[id].attributes,p=new T.Vector3(),n=new T.Vector3();
      for(let i=0;i<A.position.count;i++){
       p.fromBufferAttribute(A.position,i).applyMatrix4(o.matrix);n.fromBufferAttribute(A.normal,i).applyMatrix3(rot).normalize();
       positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
       let tint=mat==='glow'?1:.64+.13*Math.sin(p.x*29+p.y*43+p.z*41)*Math.sin(p.z*34-p.y*24)+.23*Math.max(0,n.y)+.07*Math.max(0,n.z);
       colors.push(tint,tint,tint);
      }
     }
     if(!positions.length)continue;
     const geo=new T.BufferGeometry();
     for(const [a,values] of [['position',positions],['normal',normals],['color',colors]])geo.setAttribute(a,new T.Float32BufferAttribute(values,3));
     geo.computeBoundingSphere();
     const mesh=new T.Mesh(geo,mats[mat]);Tgt.add(mesh);
    }
   };
   const part=()=>({shell:[],deep:[],bone:[],glow:[]}),a=part();
   const y=crawl?.87:1.04, h=crawl?1.31:1.53, headZ=crawl?.24:.08;
   a.deep.push(['o',0,.66,0,.26,.25,.19],['o',0,y,0,.31,.36,.225],['o',0,h-.19,headZ,.145,.2,.13],['o',0,h-.08,headZ+.1,.162,.116,.153]);
   a.shell.push(['o',0,y+.02,-.05,boss?.46:.345,crawl?.29:.38,crawl?.34:.24,-.22],['p',0,h+.062,headZ,boss?.255:.183,boss?.237:.225,boss?.194:.173,-.18]);
   a.bone.push(['p',0,h-.135,headZ+.143,boss?.185:.153,.065,.09,-.24],['p',0,h+.02,headZ+.15,.069,.10,.079,-.26]);
   for(const side of [-1,1]){
    a.shell.push(['p',side*(boss?.44:.32),y+.173,-.045,boss?.249:.17,.19,.218,.14,side*.4,-side*.22]);
    for(let i=0;i<3;i++){
     a.bone.push(['d',side*(.157+i*.016),y+.16-i*.138,.167,.172,.037,.048,.22,side*.27,-side*.24]);
     a.glow.push(['o',side*(.193+i*.017),y+.136-i*.138,.195,.024,.016,.018]);
     a.bone.push(['c',side*(.165+i*.038),y+.357-i*.051,-.23-i*.036,.058,.17-i*.031,.054,-.52,0,-side*.51]);
    }
    a.deep.push(['p',side*.10,h+.002,headZ+.164,.085,.066,.059,.15,side*.2,-side*.24]);
    a.glow.push(['o',side*.101,h+.012,headZ+.207,.055,.025,.018,.03,side*.13,-side*.21]);
    a.bone.push(['c',side*(boss?.193:.144),h+.21,headZ-.039,boss?.086:.058,boss?.28:.19,.052,-.29,0,-side*(crawl?.94:.43)]);
    if(!boss)for(let i=0;i<4;i++)a.bone.push(['c',side*(.023+.026*i),h-.102,headZ+.211-i*.009,.019,.042,.017,Math.PI,0,side*.06*i]);
    if(crawl){a.shell.push(['p',side*.24,y-.07,-.19,.25,.2,.33,-.1,side*.27]);a.bone.push(['c',side*.343,y-.09,-.31,.081,.27,.078,-.61,0,-side*.48]);}
   }
   if(crawl){ // Segmented shell, low splitting silhouette.
    for(const side of [-1,1]){
     for(let i=0;i<4;i++){
      a.shell.push(['p',side*(.29-i*.047),y+.23-i*.027,-.27-i*.113,.22-i*.022,.093,.132,-.52,side*.11,-side*.33]);
      a.bone.push(['c',side*(.44-i*.06),y+.16-i*.027,-.29-i*.10,.043,.19-i*.025,.058,-.26,0,-side*1.12]);
     }
     a.deep.push(['p',side*.12,h-.10,headZ+.20,.083,.086,.093,0,side*.23,-side*.41]);
     a.bone.push(['c',side*.16,h-.12,headZ+.27,.042,.11,.047,1.9,side*.34,side*.44]);
    }
   }else if(!boss){ // Asymmetric face and bony right shoulder.
    a.deep.push(['p',-.094,h+.115,headZ+.102,.103,.119,.10,.15,-.17,.23]);
    a.shell.push(['p',.275,y+.247,.025,.22,.21,.23,.22,.5,-.4]);
    for(let i=0;i<3;i++)a.bone.push(['c',.34+i*.074,y+.345-i*.083,.015,.066,.148-i*.024,.05,-.51,0,-.39-i*.22]);
   }
   if(boss){
    for(const side of [-1,1]){
     a.shell.push(['p',side*.445,y+.31,-.02,.277,.15,.273,.28,side*.21,-side*.29]);
     a.bone.push(['p',side*.506,y+.36,.06,.22,.083,.215,.11,side*.24,-side*.26]);
     a.deep.push(['k',side*.244,y+.14,-.27,.101,.26,.097]);
     a.glow.push(['p',side*.245,y+.34,-.32,.08,.105,.047]);
     for(let i=0;i<3;i++)a.shell.push(['p',side*(.235-i*.012),y+.13-i*.10,.164,.158,.061,.084,.17,side*.44,side*.31]);
    }
    a.bone.push(['p',0,y+.13,.19,.168,.246,.112],['k',0,y-.097,.152,.27,.086,.13,-.12]);
    a.glow.push(['p',0,y+.118,.286,.063,.125,.033],['p',0,h+.152,headZ+.164,.038,.06,.032]);
   }
   model(a,body);
   for(const side of [-1,1]){
    const arm=new T.Group(), leg=new T.Group(), b=part(), c=part(), wide=crawl?.52:boss?.50:.37;
    arm.position.set(side*wide,y+.12,crawl?.05:0);leg.position.set(side*(crawl?.31:.204),.565,-.035);
    arm.userData.joint=true;leg.userData.joint=true;body.add(arm,leg);
    b.deep.push(['o',side*.095,-.17,.03,.096,.219,.091,-.26,0,side*.22],['o',side*.13,-.34,.12,.099,.108,.107]);
    b.shell.push(['p',side*.073,-.14,.033,boss?.164:.11,.207,boss?.16:.106,-.08,0,side*.235],['p',side*.151,-.42,.155,boss?.17:.124,crawl?.177:.206,.126,-.35],['d',side*.175,-.565,.23,.115,.098,.112,-.35]);
    b.bone.push(['c',side*.209,-.381,-.002,.066,.167,.061,.17,0,-side*.72]);
    for(let i=0;i<(crawl?2:3);i++)b.bone.push(['c',side*(.109+i*.068),-.64,.247+i*.026,crawl?.051:.038,crawl?.145:.084,.043,2.1,side*.06,-side*(.12+i*.11)]);
    if(crawl){
     b.shell.push(['k',side*.118,-.37,.158,.142,.163,.119,-.67,0,side*.21]);
     b.bone.push(['c',side*.235,-.477,.25,.066,.166,.051,1.6,side*.51,-side*.13]);
    }
    if(boss){
     b.shell.push(['p',side*.155,-.403,.106,.219,.184,.174,-.11,side*.18,side*.10]);
     c.shell.push(['p',side*.049,-.229,.115,.144,.158,.118,.15,side*.15,side*.16]);
    }
    if(boss)b.glow.push(['p',side*.173,-.411,.27,.078,.107,.026,-.32]);
    c.deep.push(['o',side*.024,-.152,-.013,.112,.228,.106,-.26,0,side*.11]);
    c.shell.push(['p',side*.046,-.216,.069,.126,.112,.126,-.34],['p',side*.051,-.324,.02,.128,.185,.094,.1]);
    c.bone.push(['p',side*.054,-.462,.103,.119,.095,.191]);
    for(let i=0;i<3;i++)c.bone.push(['c',side*.05+(i-1)*.059,-.493,.253,.036,.087,.033,Math.PI/2]);
    model(b,arm);model(c,leg);
   }
   if(boss){
    const glow=new T.MeshStandardMaterial({color:0xffa65e,emissive:0xff6d22,emissiveIntensity:1.24,transparent:true,opacity:.76,depthWrite:false});
    const ring=new T.Mesh(new T.TorusGeometry(.77,.039,6,40),glow);ring.rotation.x=Math.PI/2;ring.position.y=1.09;ring.visible=false;ring.userData.ring=true;body.add(ring);
   }
   body.name='EDEN '+kind;return body;
  }
  return function(kind){
   if(!['husk','scuttler','sentinel'].includes(kind))kind='husk';
   const mesh=(shapes[kind]||(shapes[kind]=rig(kind))).clone(true);
   const limbs=mesh.children.filter(o=>o.userData.joint);
   const ring=mesh.children.find(o=>o.userData.ring)||null;
   return {mesh,limbs,ring};
  };
 }
 host.EdenCreatures={create(kind,T){if(!sets.has(T))sets.set(T,factory(T));return sets.get(T)(kind)}};
})(window);

