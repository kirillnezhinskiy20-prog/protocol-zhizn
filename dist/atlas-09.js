/* ATLAS-09: original articulated vehicle-rescue automaton for the Eden engineering deck. */
(function(host){
'use strict';
function create(T){
 const root=new T.Group();
 const G={
  box:new T.BoxGeometry(1,1,1),pin:new T.CylinderGeometry(.5,.5,1,12),joint:new T.SphereGeometry(.5,12,8),ring:new T.TorusGeometry(.36,.086,8,18)
 };
 function plate(name,path,depth=.17,bevel=.034){
  const shape=new T.Shape();path.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,steps:1});g.translate(0,0,-depth/2);G[name]=g;
 }
 plate('chest',[[-.44,.14],[-.30,.26],[.30,.26],[.44,.14],[.35,-.19],[.16,-.28],[-.16,-.28],[-.35,-.19]],.27);
 plate('pectoral',[[-.18,.065],[-.125,.16],[.162,.125],[.215,.046],[.143,-.115],[-.133,-.124]],.19);
 plate('shoulder',[[-.2,.032],[-.139,.185],[.127,.185],[.232,.057],[.192,-.095],[-.172,-.113]],.27);
 plate('cuff',[[-.143,.21],[.103,.21],[.16,.104],[.105,-.206],[-.110,-.21],[-.147,-.104]],.175);
 plate('shin',[[-.111,.222],[.153,.179],[.165,-.04],[.099,-.22],[-.116,-.202],[-.156,-.06]],.16);
 plate('heel',[[-.132,.047],[-.100,.110],[.106,.108],[.142,.022],[.112,-.073],[-.124,-.072]],.29,.018);
 plate('helmet',[[-.153,.060],[-.104,.146],[.106,.146],[.153,.059],[.112,-.095],[.060,-.153],[-.060,-.153],[-.129,-.093]],.23,.019);
 const paints={};
 function mat(id,color,metalness,roughness,glow=0){
  paints[id]=new T.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity:glow});
 }
 mat('base',0x19262f,.5,.75);mat('rubber',0x121820,.2,.94);mat('outer',0x586c77,.57,.53);
 mat('edge',0xadb3af,.62,.48);mat('deep',0x354c56,.7,.53);mat('joint',0x8c9398,.79,.43);
 mat('orange',0xb28c4e,.46,.74);mat('blue',0x2d98e2,.18,.42,1.4);mat('heart',0x45aee9,.3,.44,1.5);
 for(const id of ['outer','edge','deep','joint']){
  const m=paints[id];
  m.customProgramCacheKey=()=> 'atlas-blasted-metal-v1';
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 atlasSurface;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n atlasSurface=position;');
   shader.fragmentShader='varying vec3 atlasSurface;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 armor=atlasSurface;
    float macro=sin(armor.x*26.+armor.z*16.)*sin(armor.y*18.-armor.x*13.);
    float grain=sin(armor.y*531.+sin(armor.x*37.)*3.)*sin(armor.x*133.-armor.z*105.);
    float detail=1.-smoothstep(.007,.019,length(fwidth(armor)));
    float scar=smoothstep(.967,1.,sin(armor.y*139.+armor.x*57.+sin(armor.x*29.+armor.z*37.)))*smoothstep(.22,.62,macro)*detail;
    diffuseColor.rgb *= (0.90+macro*0.12+0.12*grain*detail);diffuseColor.rgb += diffuseColor.rgb*scar*.23;
   `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+macro*.093-grain*detail*.039,.17,1.);');
  };
 }
 const scrap=new T.MeshStandardMaterial({color:0x604e36,metalness:.45,roughness:.84});paints.scrap=scrap;
 function mesh(p,g,m,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const o=new T.Mesh(G[g],paints[m]);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);p.add(o);return o;
 }
 function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
 const BODY=group(root,0,1.12,0),torso=group(BODY,0,.60,0);
 mesh(BODY,'box','base',0,.12,0,.465,.26,.34);mesh(BODY,'cuff','deep',0,.32,.034,1.33,.75,1.2);
 for(let j=0;j<4;j++)mesh(BODY,'box','rubber',0,.25+j*.084,.144,.45-j*.025,.061,.17);
 mesh(torso,'chest','base',0,.025,0,1,1,1.48);
 for(const s of [-1,1]){
  mesh(torso,'pectoral','outer',s*.224,.091,.171,1,.95,.93,0,0,s*.10);
  mesh(torso,'box','deep',s*.232,-.114,.213,.282,.086,.055,0,0,s*.13);
  for(let j=0;j<6;j++)mesh(torso,'box','edge',s*.228+(j-2.5)*.043,-.114+(j-2.5)*s*.005,.252,.017,.087,.015,0,0,-.15);
  mesh(torso,'box','orange',s*.246,.169,.272,.144,.023,.013,0,0,s*.106);
  mesh(torso,'box','deep',s*.28,.042,-.13,.205,.48,.263);
  for(let j=0;j<5;j++)mesh(torso,'box','joint',s*.27,.048+(j-2)*.064,-.275,.171,.026,.076);
  for(const [x,y] of [[.103,.13],[.359,.123],[.32,.014]])mesh(torso,'pin','joint',s*x,y,.277,.038,.023,.038,Math.PI/2);
 }
 mesh(torso,'pin','rubber',0,-.036,.218,.204,.113,.204,Math.PI/2);
 mesh(torso,'ring','joint',0,-.036,.263,.236,.236,.14);
 mesh(torso,'pin','heart',0,-.036,.28,.114,.055,.114,Math.PI/2);
 mesh(torso,'pin','joint',0,.277,0,.231,.196,.231);
 const head=group(torso,0,.405,.008);
 mesh(head,'helmet','outer',0,0,0,1.35,1.11,1.31);
 mesh(head,'box','rubber',0,.019,.167,.365,.129,.137,0,0,-.023);
 mesh(head,'box','blue',0,.043,.244,.319,.025,.016,0,0,-.024);
 mesh(head,'box','edge',0,.094,.201,.326,.032,.066);
 mesh(head,'box','deep',0,-.058,.159,.235,.066,.094);
 for(const s of [-1,1]){
  mesh(head,'pin','joint',s*.214,.012,-.015,.145,.065,.145,0,0,Math.PI/2);
  mesh(head,'pin','blue',s*.25,.012,-.015,.045,.009,.045,0,0,Math.PI/2);
 }
 mesh(head,'box','scrap',-.082,.144,.102,.127,.019,.067,0,0,-.24);
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const shoulder=group(torso,s*.53,.147,-.012),fore=group(shoulder,0,-.42,0),grip=group(fore,0,-.404,.014);
  mesh(shoulder,'pin','joint',-s*.018,-.042,0,.282,.302,.282,0,0,Math.PI/2);
  mesh(shoulder,'shoulder',s<0?'edge':'outer',s*.063,.088,.015,1.12,1.17,1.22,0,0,-s*.13);
  mesh(shoulder,'box','orange',s*.071,.175,.208,.193,.043,.021,0,0,-s*.128);
  mesh(shoulder,'box','deep',s*.088,.038,.203,.216,.072,.032,0,0,-s*.135);
  for(let j=0;j<5;j++)mesh(shoulder,'box',j===0?'blue':'edge',s*.089+(j-2)*.039,.038-(j-2)*s*.005,.228,.021,.029,.012,0,0,-s*.135);
  for(const k of [-1,1])mesh(shoulder,'pin','joint',s*.077+k*.111,.132,.209,.029,.017,.029,Math.PI/2);
  mesh(shoulder,'box','deep',0,-.236,.015,.232,.321,.224);
  mesh(shoulder,'pin','joint',s*.11,-.29,-.10,.062,.27,.062,0,0,s*.055);
  mesh(fore,'pin','rubber',0,0,0,.234,.26,.236,0,0,Math.PI/2);
  mesh(fore,'pin','joint',s*.143,0,0,.167,.045,.167,0,0,Math.PI/2);
  mesh(fore,'cuff','outer',s*.02,-.194,.047,1.13,1.03,1.39);
  mesh(fore,'box','deep',s*.046,-.205,-.119,.22,.331,.17);
  for(let j=0;j<4;j++)mesh(fore,'box','rubber',s*.038,-.18-(j-1.5)*.048,.191,.181,.019,.021);
  mesh(fore,'box','blue',s*.108,-.18,.193,.025,.223,.022);
  mesh(grip,'box','deep',0,-.047,.015,.193,.14,.163);
  for(let j=0;j<4;j++){
   const k=group(grip,(j-1.5)*.050,-.097,.045);
   mesh(k,'pin','joint',0,-.022,0,.036,.07,.037);mesh(k,'box','rubber',0,-.077,.018,.039,.058,.043,-.52);
  }
  mesh(grip,'pin','joint',-s*.115,-.049,.04,.05,.101,.049,.4,0,-s*.32);
  if(s<0)for(let j=0;j<4;j++)mesh(shoulder,'box','scrap',s*.109+j*.054,.18-j*.031,.222,.093,.017,.013,0,0,-.398);
  arms.push({s,shoulder,fore});
  const thigh=group(root,s*.229,1.17,0),shin=group(thigh,0,-.56,0),foot=group(shin,0,-.535,0);
  mesh(thigh,'joint','joint',0,-.052,0,.284,.293,.276);
  mesh(thigh,'cuff','outer',0,-.252,.029,1.15,1.24,1.28);
  mesh(thigh,'box','deep',0,-.26,-.09,.205,.369,.177);
  for(const a of [-1,1])mesh(thigh,'pin','joint',a*.096,-.317,-.097,.061,.339,.062);
  mesh(shin,'pin','joint',0,0,0,.265,.296,.265,0,0,Math.PI/2);
  mesh(shin,'pin','deep',s*.151,0,0,.177,.04,.177,0,0,Math.PI/2);
  mesh(shin,'shin','outer',0,-.263,.059,1.22,1.02,1.2);
  mesh(shin,'box','deep',0,-.274,-.091,.195,.386,.168);
  mesh(shin,'box','blue',s*.097,-.203,.186,.026,.127,.013);
  mesh(foot,'heel','base',0,0,.091,1.45,.95,1.48);
  mesh(foot,'box','rubber',0,-.064,.084,.331,.041,.472);
  mesh(foot,'heel','edge',0,.021,.185,1.17,.54,.73);
  for(let j=0;j<3;j++)mesh(foot,'box','base',(j-1)*.067,.057,.287,.014,.028,.12);
  legs.push({s,thigh,shin,foot});
 }
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 let gait=0;
 function pose(delta,{speed=0,turn=0,aim=0,pitch=0,reaction=0,kick=0,scan=0,offline=false,reduced=false,reverse=false,time=0}={}){
  const drive=clamp(speed/2.6,0,1);
  gait=(gait+delta*drive*(reverse?-1:1)*9.4)%(Math.PI*2);
  BODY.position.y=1.106+(reduced?0:Math.cos(gait*2)*.016*drive)-.075*(offline?1:0);
  torso.rotation.set(.075*drive-.12*reaction+(offline?.20:0),clamp(turn,-.38,.38),reduced?0:.022*Math.sin(gait)*drive);
  head.rotation.set(clamp(pitch,-.21,.19)+(offline?.18:0),clamp(aim*.48+scan,-.50,.50),offline?-.139:0);
  paints.heart.emissiveIntensity=offline?.37:1.55+(reduced?0:.22*Math.sin(time*5.2));
  for(const l of legs){
   const t=gait+(l.s<0?Math.PI:0),stride=(reduced?.17:.30)*drive;
   const z=Math.cos(t)*stride,y=(reduced?.063:.115)*Math.max(0,Math.sin(t))*drive;
   // Two-link sagittal solve: stance foot holds its height as the knee bends.
   const hip=BODY.position.y+.02,dy=hip-.084-y,L=.56,K=.535;
   const distance=clamp(Math.hypot(dy,z),.31,L+K-.004);
   const upper=Math.acos(clamp((L*L+distance*distance-K*K)/(2*L*distance),-1,1));
   const knee=Math.PI-Math.acos(clamp((L*L+K*K-distance*distance)/(2*L*K),-1,1));
   const alpha=-Math.atan2(z,dy)-upper;
   l.thigh.position.y=hip;l.thigh.rotation.x=alpha;l.shin.rotation.x=knee;l.foot.rotation.x=-alpha-knee;
  }
  for(const a of arms){
   const swing=Math.cos(gait+(a.s<0?0:Math.PI))*.35*drive;
   a.shoulder.rotation.set(swing-(a.s>0?aim*.69+kick*.39:0)+reaction*.24,0,-a.s*(.095+Math.abs(aim)*.12));
   a.fore.rotation.x=-.19-(a.s>0?Math.abs(aim)*.7:0);
  }
 }
 // Fuse co-moving plates by material, preserving the original normals.
 let parts=0,draws=0;const rigid=[];
 root.traverse(o=>{if(o.isGroup)rigid.push(o);if(o.isMesh)parts++;});
 const p=new T.Vector3(),n=new T.Vector3(),normalMatrix=new T.Matrix3();
 for(const group of rigid){
  const batches=new Map();
  for(const part of group.children){if(!part.isMesh)continue;const list=batches.get(part.material)||[];list.push(part);batches.set(part.material,list);}
  for(const [m,meshes] of batches){
   draws++;
   if(meshes.length<2)continue;
   const positions=[],normals=[];
   for(const o of meshes){
    o.updateMatrix();normalMatrix.getNormalMatrix(o.matrix);
    const geo=o.geometry,a=geo.attributes,idx=geo.index,count=idx?idx.count:a.position.count;
    for(let i=0;i<count;i++){
     const v=idx?idx.getX(i):i;
     p.fromBufferAttribute(a.position,v).applyMatrix4(o.matrix);
     n.fromBufferAttribute(a.normal,v).applyMatrix3(normalMatrix).normalize();
     positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
    }
    group.remove(o);
   }
   const fused=new T.BufferGeometry();fused.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   fused.setAttribute('normal',new T.Float32BufferAttribute(normals,3));fused.computeBoundingSphere();
   G['fused'+group.id+'-'+m.id]=fused;group.add(new T.Mesh(fused,m));
  }
 }
 pose(0);
 function dispose(){Object.values(G).forEach(o=>o.dispose());Object.values(paints).forEach(o=>o.dispose());}
 return {root,pose,dispose,counts:{parts,draws}};
}
const api={create};
host.EdenAtlas=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
