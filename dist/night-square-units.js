/* Each coalition role has a separate silhouette and skinned fixture motion. */
(function(host){
'use strict';
function mount(T,scene,doc,{low=false,reduced=false}={}){
 const byId=new Map(),assets=[];
 const mesh=(g,m)=>{assets.includes(g)||assets.push(g);assets.includes(m)||assets.push(m);return new T.Mesh(g,m);};
 const bevel=new T.CylinderGeometry(.61,.71,1,6),knuckle=new T.SphereGeometry(.55,10,7),flat=new T.BoxGeometry(1,1,1);
 const ring=new T.TorusGeometry(.45,.065,7,18),sleeve=new T.CylinderGeometry(.50,.50,1,12);
 const std=(c,r=.49,m=.38)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const m={white:std(0xa0abb1),dark:std(0x263345),joints:std(0x161b23,.38,.52),green:std(0x43746d),grey:std(0x687a80),brass:std(0x9d8c63),
  visor:std(0x406d87,.24,.64),cyan:new T.MeshBasicMaterial({color:0x70e2ff}),mint:new T.MeshBasicMaterial({color:0x8aefcb}),amber:new T.MeshBasicMaterial({color:0xe9b881})};
 const put=(p,k,x,y,z,w,h,d,g=flat,rx=0,ry=0,rz=0)=>{
  const a=mesh(g,m[k]);p.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(rx,ry,rz);return a;
 };
 function joint(p,x,y,z){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
 function bot(kind){
  const root=new T.Group(),body=joint(root,0,kind==='service'?.79:1.04,0),repair=kind==='service',lead=kind==='leader';
  const base=repair?'green':lead?'grey':'white',signal=repair?'mint':lead?'amber':'cyan';
  const head=joint(body,0,repair?.29:.77,0);
  put(body,'joints',0,.22,0,repair?.94:.89,repair?.48:.73,repair?.81:.59,bevel,Math.PI*.5);
  put(body,base,0,.24,.215,repair?.81:.76,repair?.52:.60,repair?.48:.32,bevel,Math.PI*.5);
  put(body,base,0,.24,-.26,repair?.79:.67,repair?.50:.58,repair?.42:.20,bevel,Math.PI*.5);
  put(body,'dark',0,.018,.38,.52,.18,.062);
  put(body,signal,0,.036,.419,.44,.052,.022);
  for(const s of [-1,1]){
   put(body,'dark',s*.34,.43,.365,.13,.16,.075,flat,0,0,s*.27);
   for(let i=0;i<4;i++){put(body,'joints',s*.34,.197-i*.054,.37,.09,.024,.021);}
  }
  put(head,'dark',0,.072,0,repair?.71:.56,.33,.32,bevel,Math.PI/2);
  put(head,'visor',0,.07,.159,repair?.64:.43,.192,.087,bevel,Math.PI/2);
  put(head,signal,0,.072,.207,repair?.52:.36,.052,.023);
  const a1=joint(head,lead?.24:-.23,.20,-.115);
  put(a1,'grey',0,.166,0,.039,lead?.39:.28,.039,sleeve,0,0,.14);
  put(a1,signal,-.025,lead?.354:.29,0,.072,.052,.054,knuckle);
  const hands=[],legs=[];
  if(repair){
   for(const s of [-1,1])for(const f of [-1,1]){
    const hip=joint(body,s*.38,-.16,f*.28),knee=joint(hip,s*.275,-.22,.10*f);
    put(hip,'dark',0,0,0,.22,.21,.23,knuckle);
    put(hip,base,s*.146,-.119,f*.051,.368,.12,.166,bevel,Math.PI*.5,0,-s*.55);
    put(knee,'joints',0,-.106,0,.124,.28,.13,sleeve);
    put(knee,'grey',s*.04,-.281,.095,.24,.13,.30,bevel,Math.PI*.5);
    put(knee,'mint',s*.04,-.239,.196,.12,.026,.054);
    legs.push({hip,knee,s,f});
   }
   for(const s of [-1,1]){
    const shoulder=joint(body,s*.29,.037,.27),elbow=joint(shoulder,0,-.29,.21);
    put(shoulder,'grey',0,-.13,.14,.118,.34,.106,bevel,-.48);
    put(elbow,'dark',0,0,0,.16,.17,.155,knuckle);
    put(elbow,'grey',0,-.019,.206,.119,.135,.38);
    for(const a of [-1,1])put(elbow,'brass',a*.082,-.034,.414,.051,.07,.149,bevel,Math.PI/2,a*.23);
    put(elbow,'mint',0,.027,.388,.092,.028,.069);
    hands.push({shoulder,elbow,s});
   }
  }else{
   for(const s of [-1,1]){
    const hip=joint(body,s*.22,-.085,-.04),knee=joint(hip,0,-.44,.05);
    put(hip,'joints',0,.007,0,.25,.23,.22,knuckle);put(hip,base,0,-.247,.035,.23,.45,.26,bevel);
    put(knee,'dark',0,.014,.052,.25,.22,.26,sleeve,Math.PI/2);put(knee,'cyan',s*.069,.013,.19,.075,.05,.023);
    put(knee,'grey',0,-.246,-.009,.187,.42,.197,bevel);
    put(knee,'joints',0,-.425,.087,.24,.125,.37,bevel,Math.PI/2);
    legs.push({hip,knee,s,f:1});
    const shoulder=joint(body,s*.48,.49,.032),elbow=joint(shoulder,0,-.27,.05);
    put(shoulder,'dark',0,0,0,.29,.26,.29,knuckle);put(shoulder,base,s*.027,.049,.048,.29,.22,.24,bevel,0,0,s*.2);
    put(shoulder,'grey',0,-.195,0,.153,.31,.16,bevel);
    put(elbow,'dark',0,.032,.03,.17,.17,.18,knuckle);
    put(elbow,base,0,-.122,.087,.179,.28,.22,bevel);
    if(s===1){
     put(elbow,'dark',0,-.281,.10,.176,.13,.286);
     put(elbow,'grey',0,-.283,.27,.12,.093,.173,sleeve,Math.PI/2);
     put(elbow,signal,0,-.283,.359,.068,.064,.023);
    }else{
     put(elbow,'joints',0,-.294,.10,.169,.145,.131,knuckle);
    }
    hands.push({shoulder,elbow,s});
   }
  }
  const beacon=put(body,signal,0,.53,-.216,.066,.06,.025);
  const guard=!repair&&lead?put(body,'brass',0,.605,-.304,.65,.14,.24,bevel,Math.PI*.5):null;
  return {root,pose(s,t){
   root.position.set(s.x,s.y,s.z);root.rotation.y=s.yaw;const moving=s.speed>.1;
   let clock=t*(repair?10.2:7.5);if(reduced&&!moving)clock=0;
   body.position.y=(repair?.79:1.04)+Math.sin(clock*1.77)*(moving?.039:.009);
   body.rotation.z=(s.stagger||0)*.24;
   head.rotation.y=s.mode==='command'&&!reduced?Math.sin(t*.43)*.27:0;
   a1.rotation.z=!reduced?Math.sin(t*1.36)*.023:0;
   for(const l of legs){
    const cycle=clock+(l.s*l.f===1?0:Math.PI),swing=Math.sin(cycle);
    l.hip.rotation.x=moving?swing*(repair?.31:.62):0;
    l.knee.rotation.x=moving?Math.max(0,-swing)*(repair?.24:.65):.06;
    if(repair){l.hip.position.y=-.16+(moving?Math.max(0,swing)*.11:0);l.hip.rotation.y=l.s*l.f*(moving?Math.cos(cycle)*.16:0);}
   }
   for(const h of hands){
    h.shoulder.rotation.x=repair?s.mode==='repair'?-1.03+Math.sin(t*4.8+h.s)*.16:-.22:
      s.aim&&h.s===1?-1.44+(.19*(s.kick||0)):moving?Math.sin(clock+h.s)*.36:.19;
    h.elbow.rotation.x=repair?s.mode==='repair'?-.53:0:s.aim&&h.s===1?-.185:Math.max(0,Math.sin(clock+h.s))*.24;
   }
   beacon.visible=s.hp>13||reduced||Math.sin(t*9.5)>.15;
  }};
 }
 function make(o,isBot){
  if(isBot){if(o.kind==='atlas')return {type:'atlas',body:host.EdenAtlas.create(T)};return {type:'robot',body:bot(o.kind)};}
  if(o.id==='infected'&&host.EdenGenesisInfected)return {type:'infected',body:host.EdenGenesisInfected.mount(T,scene,{low,reduced})};
  if(o.kind==='mutant')return {type:'mutant',body:host.EdenCreatures.create('husk',T)};
  return {type:'fauna',body:host.EdenNightCityFauna.mount(T,doc,o.kind,{low})};
 }
 function render(o,t,isBot){
  let a=byId.get(o.id);
  if(!a){
   a=make(o,isBot);a.root=a.body.root||a.body.mesh;scene.add(a.root);byId.set(o.id,a);
  }
  if(a.type==='atlas'){
   a.root.position.set(o.x,o.y,o.z);a.root.rotation.y=o.yaw;
   a.body.pose(.017,{speed:o.speed,time:t,reduced,aim:o.aim,kick:o.kick,reaction:o.stagger,scan:reduced?0:Math.sin(t*.51)*.17});
  }else if(a.type==='robot'){a.body.pose(o,t);}
  else if(a.type==='infected'){a.body.pose(o,t);}
  else if(a.type==='fauna'){a.body.pose({...o,clock:t},{reduced});}
  else{
   a.root.position.set(o.x,o.y,o.z);a.root.rotation.y=o.yaw;const tell=o.mode==='tell',dead=o.mode==='dead';
   a.root.rotation.z=dead?Math.min(1.46,o.time*3):0;
   a.root.position.y-=dead?Math.min(.48,o.time):0;
   a.root.rotation.x=tell?-.21:0;
   for(const [i,l] of a.body.limbs.entries()){
    const s=i%2?1:-1;
    l.rotation.x=tell?-.83:(o.speed>.1?Math.sin(t*8.6+s*1.6)*.52:reduced?0:Math.sin(t*1.8)*.04);
   }
  }
 }
 function update(units,time){
  const alive=new Set();
  for(const x of units.allies){render(x,time,true);alive.add(x.id);}
  for(const x of units.enemies){if(x.hp<=0&&x.time>3.1)continue;render(x,time,false);alive.add(x.id);}
  for(const [id,x] of byId)if(!alive.has(id)){
   scene.remove(x.root);if(x.type==='fauna'||x.type==='infected')x.body.dispose();byId.delete(id);
  }
 }
 return {update,dispose(){byId.forEach(x=>{scene.remove(x.root);if(x.type==='fauna'||x.type==='infected')x.body.dispose();});assets.forEach(x=>x.dispose());byId.clear();}};
}
host.EdenNightSquareUnits={mount};
})(window);
