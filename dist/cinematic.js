/* Eden: authored airlock assemblies with original, hand-built surface maps. */
(function(host){
 'use strict';
 function build(T,scene,renderer,refs={}){
  const root=new T.Group();root.name='Eden cinematic ship geometry';scene.add(root);
  const geos=new Set(),mats=new Set(),texs=new Set(),cache=new Map(),moving=[],blinking=[];
  const keep=(set,o)=>(set.add(o),o);
  const ccv=(w,h=w)=>{const a=host.document.createElement('canvas');a.width=w;a.height=h;return a};
  const rng=(i=81)=>()=>{i=(Math.imul(i,1664525)+1013904223)|0;return (i>>>0)/4294967296};
  function texture(a,srgb=true){const t=keep(texs,new T.CanvasTexture(a));t.encoding=srgb?T.sRGBEncoding:T.LinearEncoding;t.anisotropy=Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()||4);return t}
  function maps(type){
   const rnd=rng(type==='white'?243:1245),n=512,C=ccv(n),H=ccv(n),R=ccv(n),c=C.getContext('2d'),h=H.getContext('2d'),r=R.getContext('2d');
   const smooth=c.createLinearGradient(0,0,n,n);
   if(type==='white'){smooth.addColorStop(0,'#a8b1b8');smooth.addColorStop(.52,'#d7e0e0');smooth.addColorStop(1,'#858d98');}
   else{smooth.addColorStop(0,'#2c353f');smooth.addColorStop(.45,'#485563');smooth.addColorStop(1,'#222932');}
   c.fillStyle=smooth;c.fillRect(0,0,n,n);h.fillStyle='#777';h.fillRect(0,0,n,n);r.fillStyle=type==='white'?'#9c9c9c':'#aaaaaa';r.fillRect(0,0,n,n);
   // Uneven machining, dark specks and minor nicks; not screen-space film noise.
   for(let i=0;i<13600;i++){const x=rnd()*n,y=rnd()*n,w=1+rnd()*3;
    c.fillStyle=i%2?'rgba(246,248,255,.12)':'rgba(0,0,0,.13)';c.fillRect(x,y,w,1);
    if(i%3===0){h.fillStyle=i%2?'#818181':'#666';h.fillRect(x,y,w,1);}
    if(i%11===0){r.fillStyle=i%2?'#d4d4d4':'#777';r.fillRect(x,y,w*1.25,2);}
   }
   for(let i=0;i<49;i++){const x=rnd()*n,y=rnd()*n,w=2+rnd()*21,dir=rnd()<.7?1:-1;for(const [ctx,stroke] of [[c,i%2?'rgba(11,14,18,.23)':'rgba(218,228,228,.26)'],[h,'#555'],[r,'#7c7c7c']]){ctx.strokeStyle=stroke;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y+w*.13*dir);ctx.lineWidth=1+ rnd();ctx.stroke()}}
   for(let i=0;i<13;i++){const x=rnd()*n,y=rnd()*n,d=6+rnd()*21;const stain=c.createRadialGradient(x,y,0,x,y,d);stain.addColorStop(0,'rgba(24,22,25,.16)');stain.addColorStop(1,'rgba(24,22,25,0)');c.fillStyle=stain;c.fillRect(x-d,y-d,d*2,d*2)}
   return {map:texture(C),bumpMap:texture(H,false),roughnessMap:texture(R,false)};
  }
  const M=(color,metalness=.15,roughness=.54,extras={})=>keep(mats,new T.MeshStandardMaterial({color,metalness,roughness,...extras}));
  const basic=(opts)=>keep(mats,new T.MeshBasicMaterial(opts));
  const alloy=M(0xf5ffff,.42,.71,{...maps('white'),bumpScale:.031}),iron=M(0xdee8f2,.65,.76,{...maps('iron'),bumpScale:.024});
  const wakeDoor=M(0x788c9a,.48,.61,{map:iron.map,bumpMap:iron.bumpMap,roughnessMap:iron.roughnessMap,bumpScale:.012});
  const medRim=M(0x596a76,.44,.47),medCeramic=M(0x293740,.18,.72);
  const gasket=M(0x16212a,.09,.75),matte=M(0x101b23,.03,.69),pin=M(0x97aaa8,.64,.31),rust=M(0xb06c4a,.39,.62),warn=M(0xd89658,.25,.48);
  const warm=basic({color:0xff9a5f}),red=basic({color:0xff492b}),cool=basic({color:0x9be5df}),faint=basic({color:0x497e7f});
  let reflection=null,currentEnvironmentQuality='low';
  function reflections(){
   if(reflection||!renderer?.isWebGLRenderer||typeof T.PMREMGenerator!=='function')return;
   let src=null,gen=null;
   try {
    const n=256,a=ccv(n*2,n),c=a.getContext('2d'),g=c.createLinearGradient(0,0,0,n);
    g.addColorStop(0,'#718792');g.addColorStop(.29,'#4e707e');g.addColorStop(.5,'#1d313d');g.addColorStop(1,'#222127');
    c.fillStyle=g;c.fillRect(0,0,n*2,n);
    c.fillStyle='#9a7770';c.fillRect(170,62,7,142);c.fillRect(425,71,12,120);
    c.fillStyle='#a1c9ce';c.fillRect(12,65,123,12);c.fillRect(242,42,122,15);c.fillRect(388,86,106,7);
    c.fillStyle='#d5eff0';c.fillRect(26,68,95,5);c.fillRect(252,46,99,7);c.fillRect(402,87,76,3);
    src=new T.CanvasTexture(a);src.mapping=T.EquirectangularReflectionMapping;src.encoding=T.sRGBEncoding;
    gen=new T.PMREMGenerator(renderer);reflection=gen.fromEquirectangular(src);
   }catch(_){}finally{src?.dispose();gen?.dispose();}
  }
  function reflectiveQuality(quality){
   if(quality===currentEnvironmentQuality)return;
   currentEnvironmentQuality=quality;if(quality!=='low')reflections();
   for(const [m,i] of [[iron,.68],[alloy,.48],[pin,.9],[rust,.45],[wakeDoor,.53],[medRim,.57]]){
    const map=quality==='low'?null:reflection?.texture||null;
    if(m.envMap!==map){m.envMap=map;m.needsUpdate=true;}m.envMapIntensity=i;
   }
  }
  const geo=(key,f)=>{if(!cache.has(key))cache.set(key,keep(geos,f()));return cache.get(key)};
  const boxGeo=()=>geo('box',()=>new T.BoxGeometry(1,1,1));
  function put(g,geometry,mat,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
   const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);
   o.receiveShadow=!mat.transparent;g.add(o);return o;
  }
  const B=(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put(g,boxGeo(),m,x,y,z,w,h,d,rx,ry,rz);
  const headGeo=()=>geo('hex',()=>new T.CylinderGeometry(1,1,1,6));
  const bolt=(g,m,x,y,z,s=.03)=>put(g,headGeo(),m,x,y,z,s,s*.66,s,Math.PI/2);
  function polygon(g,material,points,z,depth=.085,bevel=.034){
   const k=['poly',depth,bevel,...points.flat()].join(',');
   const go=geo(k,()=>{
    const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
    const o=new T.ExtrudeGeometry(s,{steps:1,depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:2});
    // ExtrudeGeometry UVs are raw coordinates. Normalize to the actual shape bounds.
    const u=o.attributes.uv,v=o.attributes.position;const xs=points.map(a=>a[0]),ys=points.map(a=>a[1]);
    const L=Math.min(...xs),D=Math.min(...ys),W=Math.max(...xs)-L,H=Math.max(...ys)-D;
    for(let i=0;i<u.count;i++)u.setXY(i,(v.getX(i)-L)/W,(v.getY(i)-D)/H);
    u.needsUpdate=true;return o;
   });
   return put(g,go,material,0,0,z);
  }
  const plane=()=>geo('plane',()=>new T.PlaneGeometry(1,1));
  function stencil(label,tag,accent,vertical=false){
   const a=ccv(1024,256),c=a.getContext('2d');
   c.clearRect(0,0,1024,256);c.fillStyle='#0c1521';c.globalAlpha=.91;c.fillRect(6,5,1012,245);c.globalAlpha=1;
   c.fillStyle=accent;c.fillRect(20,18,8,214);c.fillStyle='#243c47';c.fillRect(46,195,952,42);
   c.font='700 36px Arial, sans-serif';c.fillStyle='#9cb6ba';c.fillText('EDEN   //   ПАЛУБА 01',49,61);
   c.fillStyle='#e7e8e4';c.font='900 79px Arial, sans-serif';c.fillText(label,48,154,929);
   c.font='700 25px Arial, sans-serif';c.fillStyle=accent;c.fillText(tag,50,225,923);
   const rnd=rng(754);c.globalCompositeOperation='destination-out';c.globalAlpha=.23;
   for(let i=0;i<380;i++)c.fillRect(rnd()*1024,rnd()*256,1+rnd()*8,1+rnd()*2);
   return basic({map:texture(a),transparent:true,opacity:.99,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
  }
  const obstruction=stencil('ГЕРМЕТИЧНЫЙ ШЛЮЗ','АВАРИЙНЫЙ КОНТУР • ОТКРЫВАТЬ С ПУЛЬТА','#f7a777');
  const logPlate=stencil('МЕДОТСЕК 01','К ПУЛЬТУ ⇢  БОРТОВОЙ ЖУРНАЛ  ·  2089','#9ce9d9');
  const medId=(()=>{const a=ccv(512,128),c=a.getContext('2d');
   c.fillStyle='#19242c';c.fillRect(0,0,512,128);c.fillStyle='#c4d2d6';
   c.font='700 54px Arial';c.fillText('МЕД–01',31,59);
   c.font='700 22px Arial';c.fillText('КОНТУР ИЗОЛЯЦИИ',31,103);
   c.fillStyle='#bb915e';c.fillRect(461,22,10,83);
   return basic({map:texture(a),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  })();
  const lower=stencil('СКВОЗНОЙ ПРОХОД','ПРОВЕРИТЬ СОСТОЯНИЕ АВАРИЙНОЙ СИСТЕМЫ','#9ce9d9');
  function markings(){
   const a=ccv(512,256),c=a.getContext('2d');const r=rng(81);c.fillStyle='#29232a';c.fillRect(0,0,512,256);
   c.fillStyle='#ba8960';for(let j=-512;j<1024;j+=122){c.beginPath();c.moveTo(j,0);c.lineTo(j+59,0);c.lineTo(j+289,256);c.lineTo(j+228,256);c.closePath();c.fill()}
   for(let i=0;i<2510;i++){const b=2+r()*10;c.fillStyle=i%2?'rgba(32,21,24,.23)':'rgba(251,241,226,.13)';c.fillRect(r()*512,r()*256,b,1)}
   return basic({map:texture(a),polygonOffset:true,polygonOffsetFactor:-4});
  }
  const stripes=markings();
  function contact(){
   const a=ccv(256),c=a.getContext('2d'),grad=c.createRadialGradient(128,128,3,128,128,125);
   grad.addColorStop(0,'rgba(5,10,16,.47)');grad.addColorStop(.38,'rgba(13,17,21,.29)');grad.addColorStop(1,'rgba(18,23,26,0)');c.fillStyle=grad;c.fillRect(0,0,256,256);
   return basic({map:texture(a),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  }
  const cc=contact();
  function lock(ref,kind){
   if(!ref)return;
   const width=ref.geometry?.parameters?.width||(kind==='exit'?5.8:7.1),height=ref.geometry?.parameters?.height||3.3;
   const z=ref.position.z,unit=width*.5,half=height*.5,x=ref.position.x;
   const frame=new T.Group();frame.position.set(x,0,z);root.add(frame);
   const w=width*.50,ceiling=height+.12;
   B(frame,gasket,0,ceiling,0,width+.44,.34,.7);
   B(frame,iron,0,ceiling,.376,width+.35,.19,.16);
   B(frame,alloy,0,ceiling-.12,.49,width*.73,.079,.14);
   for(const s of [-1,1]){
    const x=s*(w+.15);
    B(frame,gasket,x,height*.53,.04,.47,height+.12,1.05);
    B(frame,iron,x,height*.49,.589,.33,height*.94,.12);
    B(frame,pin,x+s*.134,height*.49,.638,.068,height*.89,.022);
    B(frame,matte,x,height*.48,.668,.149,height*.60,.034);
    const led=B(frame,kind==='exit'?warm:cool,x,height*.65,.693,.052,height*.37,.022);if(kind==='exit'){led.userData.edenDynamic=true;blinking.push({o:led,phase:s*.4,sy:led.scale.y});}
    if(kind==='exit')B(frame,iron,x+.18*s,.17,.57,.53,.31,.52);
    for(const dy of [.32,.58,2.4,2.72])bolt(frame,pin,x-.107*s,dy,.693,.031);
    for(const dy of [.4,.68,2.44,2.70])B(frame,matte,x-.05*s,dy,.674,.19,.05,.024,0,0,s*.14);
   }
   if(kind==='exit'){
    put(frame,plane(),stripes,0,.015,.74,width+.23,.62,1,-Math.PI/2);
    put(frame,plane(),cc,0,.016,.95,width+.45,1.52,1,-Math.PI/2);
   }
   put(frame,plane(),kind==='exit'?obstruction:lower,0,ceiling+.017,.49,Math.min(width*.60,2.70),.285,1);
   const facade=new T.Group();if(kind==='med')facade.name='medbay-sliding-door';facade.position.set(x,ref.position.y,z);root.add(facade);
   // Keep gameplay's visible flag/position as the single source of truth; disable only the plain box finish.
   const backing=ref.material;
   ref.material=keep(mats,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,visible:false}));
   const leaves=[];
   for(const s of [-1,1]){
    const slide=new T.Group();slide.position.x=s*unit*.495;facade.add(slide);leaves.push({o:slide,s,x:s*unit*.495});
    const leaf=new T.Group();slide.add(leaf);
    const v=w*.5,px=.12,py=.16;
    polygon(leaf,iron,[[-v+.04,-half+.06],[v-.04,-half+.06],[v-.04,half-.1],[-v+.04,half-.1]],-.18,.35,.046);
    for(const side of [-1,1]){
     const layer=new T.Group();layer.rotation.y=side<0?Math.PI:0;leaf.add(layer);
     const innerWake=kind==='med'&&side>0;
     if(innerWake){
      // Medbay face only. Mirror the interlocking flanges toward the seam.
      const face=new T.Group();face.name='medbay-door-face';face.scale.x=s;layer.add(face);
      const plate=[[-v+.12,-half+.25],[v-.16,-half+.25],[v-.10,-half+.47],[v-.10,half-.39],[v-.27,half-.20],[-v+.32,half-.20],[-v+.12,half-.42]];
      const shield=[[-v+.29,-half+.43],[v-.32,-half+.43],[v-.22,-half+.55],[v-.22,half-.47],[v-.36,half-.34],[-v+.39,half-.34],[-v+.29,half-.53]];
      polygon(face,medRim,plate,.216,.047,.034);
      polygon(face,wakeDoor,shield,.274,.035,.022);
      polygon(face,medCeramic,[[-v+.32,-.37],[v-.47,-.37],[v-.31,-.18],[v-.31,.21],[v-.65,.32],[-v+.32,.32]],.329,.034,.022);
      B(face,medRim,0,.235,.392,2*v-.88,.033,.031);
      B(face,gasket,-v+.49,.02,.394,.30,.15,.058);
      B(face,warm,-v+.52,.02,.427,.13,.021,.012);
      // Recessed air vents and matched small ID/status hardware.
      for(let j=0;j<6;j++){
       const x=.11+j*.151;
       B(face,gasket,x,-.89,.336,.116,.32,.022,0,0,-.35);
       B(face,medRim,x+.025,-.88,.351,.030,.24,.017,0,0,-.35);
      }
      for(const y of [-half+.32,half-.27]){
       B(face,gasket,0,y,.292,2*v-.49,.049,.042);
       for(const q of [-1,1])bolt(face,pin,q*(v-.37),y,.320,.028);
      }
      for(const y of [-.57,.57]){
       B(face,gasket,-v+.18,y,.325,.174,.26,.085);
       B(face,medRim,-v+.18,y,.376,.102,.164,.035);
       B(face,faint,-v+.18,y,.399,.021,.105,.012);
      }
      if(s>0)put(layer,plane(),medId,s*.82,.90,.353,.93,.230);
      continue;
     }
     polygon(layer,alloy,[[-v+.18,-half+.48],[v-.30,-half+.48],[v-.16,-half+.68],[v-.16,.43],[v-.38,.69],[v-.38,half-.24],[-v+.24,half-.24],[-v+.34,.84],[-v+.13,.53],[-v+.13,-half+.68]],.20,.06,.055);
     polygon(layer,matte,[[-v+.34,-.15],[v-.45,-.15],[v-.36,.01],[v-.36,.26],[v-.54,.39],[-v+.57,.39],[-v+.34,.18]],.271,.029,.032);
     B(layer,iron,0,.102,.342,w*.62,.145,.024);
     for(const q of [-1,1]) {
      B(layer,gasket,q*(v-.37),-.91,.24,.31,.44,.10,0,0,q*.18);
      for(const hy of [-1.12,-.66,.52,1.12])bolt(layer,pin,q*(v-.33),hy,.313,.050);
      B(layer,rust,q*(v-.44),1.04,.267,.33,.041,.018,0,0,q*.37);
     }
     for(let q=0;q<7;q++){const sx=(q-3)*w*.067;B(layer,gasket,sx,-.80,.326,.047,.31,.029,0,0,.27);}
     for(let q=0;q<4;q++)B(layer,q<2?cool:kind==='exit'?red:faint,-.24+q*.16,.096,.367,.09,.032,.018);
     for(const y of [-half+.26,half-.15]){B(layer,gasket,0,y,.27,w*.86,.10,.123);B(layer,pin,0,y-.048,.354,w*.86,.019,.02);}
     B(layer,matte,-s*(v-.12),.55,.37,.138,1.06,.12);
     for(const y of [.12,.51,.89]){bolt(layer,pin,-s*(v-.14),y,.449,.062);bolt(layer,warn,-s*(v-.14),y,.481,.025);}
    }
   }
   moving.push({ref,backing,facade,leaves,progress:ref.visible?0:1,peek:unit*.95,last:undefined});
  }
  lock(refs.shipDoor,'med');lock(refs.shipExit,'exit');
  // Ship dressing seen from the spawn: real thickness, asymmetry and grounded shadow.
  const room=new T.Group();room.name='Triage bay: overhead service equipment';root.add(room);
  const dustGroup=new T.Group();room.add(dustGroup);
  host.EdenScreenMotion?.apply(logPlate);
  put(room,plane(),logPlate,0,3.10,26.67,2.85,.57,1,0,0,0);
  for(const z of [27.95,31.0,33.8]){
   B(room,matte,0,3.68,z,8.7,.16,.29);
   B(room,iron,0,3.591,z,8.4,.045,.276);
   B(room,gasket,0,3.50,z-.01,3.75,.22,.93);
   B(room,alloy,0,3.394,z-.01,3.62,.043,.89);
   B(room,cool,-.865,3.361,z-.01,1.62,.021,.63);B(room,cool,.865,3.361,z-.01,1.62,.021,.63);
   for(const s of [-1,1]){
    B(room,iron,s*4.25,3.53,z,.13,.18,.31);

   }
  }
  for(const s of [-1,1]){
   B(room,gasket,s*3.92,1.2,26.32,.53,2.31,.27);
   B(room,iron,s*3.92,1.17,26.53,.46,2.14,.20);
   for(let j=0;j<4;j++)B(room,pin,s*3.92,1.77-j*.15,26.651,.27,.043,.03);
   B(room,s<0?cool:warm,s*3.95,.58,26.68,.22,.097,.022);

  }

  const n=96,pts=new Float32Array(n*3),random=rng(508);
  for(let i=0;i<n;i++){pts[i*3]=(random()-.5)*8.8;pts[i*3+1]=.20+random()*3.0;pts[i*3+2]=20+random()*15.4;}
  const ps=keep(geos,new T.BufferGeometry());ps.setAttribute('position',new T.BufferAttribute(pts,3));
  const dots=new T.Points(ps,keep(mats,new T.PointsMaterial({color:0xbbcfd7,transparent:true,opacity:.28,size:.017,depthWrite:false,blending:T.AdditiveBlending})));dustGroup.add(dots);
  // Opaque surfaces can be merged across geometry types without crossing a moving leaf.
  // Local matrices keep leaf animation independent. Decals, warning light and dust stay unmerged.
  function batch(g){
   g.updateMatrixWorld(true);
   const gi=new T.Matrix4().copy(g.matrixWorld).invert(),by=new Map(),vanish=[];
   g.traverse(o=>{
    if(!o.isMesh||o.material.transparent||o.userData.edenDynamic)return;
    if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(o);
   });
   for(const [m,meshes] of by){
    if(meshes.length<2)continue;
    const P=[],N=[],U=[],Ix=[];
    for(const o of meshes){
     const matrix=new T.Matrix4().multiplyMatrices(gi,o.matrixWorld);
     const clone=o.geometry.clone().applyMatrix4(matrix),a=clone.attributes,at=P.length/3,ix=clone.index;
     for(let i=0;i<a.position.count;i++){
      P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));
      N.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));
      U.push(a.uv?.getX(i)||0,a.uv?.getY(i)||0);
     }
     if(ix)for(let i=0;i<ix.count;i++)Ix.push(at+ix.getX(i));
     else for(let i=0;i<a.position.count;i++)Ix.push(at+i);
     clone.dispose();vanish.push(o);
    }
    const a=keep(geos,new T.BufferGeometry());
    a.setAttribute('position',new T.Float32BufferAttribute(P,3));
    a.setAttribute('normal',new T.Float32BufferAttribute(N,3));
    a.setAttribute('uv',new T.Float32BufferAttribute(U,2));
    a.setIndex(Ix);a.computeBoundingSphere();
    const o=new T.Mesh(a,m);o.receiveShadow=true;g.add(o);
   }
   vanish.forEach(o=>o.parent?.remove(o));
  }
  batch(room);
  for(const instance of moving){
   for(const leaf of instance.leaves)batch(leaf.o);
   const frame=root.children[root.children.indexOf(instance.facade)-1];if(frame)batch(frame);
  }
  let previous=null;
  function tick(now,quality,camera){
   const t=typeof now==='number'?now/1000:0,dt=previous===null?0:Math.min(.055,Math.max(0,t-previous));previous=t;
   reflectiveQuality(quality==='high'?'high':quality==='medium'?'medium':'low');
   dustGroup.visible=quality!=='low'&&(!camera||camera.position.z>11);
   dots.position.y=.065*Math.sin(t*.55);dots.position.x=.12*Math.sin(t*.17);
   for(const item of moving){
    if(item.last===undefined){item.progress=item.ref.visible?0:1;item.last=item.ref.visible}
    const dir=item.ref.visible?-1:1;
    // During the initial unlock the solid gate and its visible leaves share one clock.
    const unlock=item.ref.userData.edenUnlock;
    item.progress=Number.isFinite(unlock)
     ?item.ref.visible?Math.max(0,Math.min(1,((now-unlock)/970-.12)/.88)):1
     :Math.max(0,Math.min(1,item.progress+dir*dt*.94));
    const s=item.progress*item.progress*(3-2*item.progress);
    item.facade.visible=item.progress<.99;
    for(const p of item.leaves){p.o.position.x=p.x+p.s*item.peek*s;}
   }
   for(const b of blinking)b.o.scale.y=b.sy*(.94+.055*Math.sin(t*5+b.phase));
  }
  function dispose(){
   for(const item of moving)item.ref.material=item.backing;
   if(root.parent)root.parent.remove(root);for(const g of geos)g.dispose();for(const m of mats)m.dispose();for(const t of texs)t.dispose();
   reflection?.dispose?.();
  }
  return {tick,dispose};
 }
 host.EdenCinematic={build};
})(typeof window==='undefined'?globalThis:window);
