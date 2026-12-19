(function(){
 'use strict';
 const cache=new WeakMap();
 function canvas(size=256){const o=document.createElement('canvas');o.width=o.height=size;return o}
 function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
 const recipes={
 concrete:['#69716f','#303c3f','#313b3d','#757d78',293],
 steel:['#5c6873','#323e49','#28333b','#758390',912],
 white:['#c0c6c7','#777e85','#6c7279','#edf2e8',789],
 deck:['#4b565f','#19252c','#202c34','#76818a',323],
 street:['#383039','#171820','#13141c','#695351',621],
 lab:['#a8b7b9','#667475','#637175','#c9dada',501],
 caution:['#5a3f34','#211d22','#221b1d','#a87043',449]
 };
 function tex(T,src,repeat,srgb){const t=new T.CanvasTexture(src);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);t.encoding=srgb?T.sRGBEncoding:T.LinearEncoding;t.anisotropy=4;return t}
 function textures(T,key,repeat){
  let map=cache.get(T);if(!map)cache.set(T,map=new Map());const ck=key+':'+repeat.join('/');if(map.has(ck))return map.get(ck);
  const a=canvas(),h=canvas(),rr=canvas(),c=a.getContext('2d'),b=h.getContext('2d'),g=rr.getContext('2d');
  const [base,dark,joint,rim,seed]=recipes[key]||recipes.steel,rand=seeded(seed),size=a.width;
  let gloss=key==='street'?104:key==='white'?143:130;
  c.fillStyle=base;c.fillRect(0,0,size,size);
  b.fillStyle='#888';b.fillRect(0,0,size,size);g.fillStyle='rgb('+gloss+','+gloss+','+gloss+')';g.fillRect(0,0,size,size);
  for(let i=0;i<5800;i++){const x=rand()*size,y=rand()*size,w=key==='street'?(1+rand()*2):(1+rand()*5);c.fillStyle=i%2?'#ffffff10':'#00000023';c.fillRect(x,y,w,1);if(i%3===0){b.fillStyle=i%2?'#aaa':'#666';b.fillRect(x,y,w,1)}}
  const seams=key==='street'?[0]:key==='white'?[0,128]:[0,86,170]; 
  c.lineWidth=4;c.strokeStyle=joint;b.lineWidth=3;b.strokeStyle='#333';
  for(let y of seams){c.beginPath();c.moveTo(0,y);c.lineTo(size,y);c.stroke();b.beginPath();b.moveTo(0,y);b.lineTo(size,y);b.stroke();c.fillStyle=rim;c.fillRect(0,y+3,size,1)}
  if(key==='concrete'){
   for(let i=0;i<75;i++){
    const x=rand()*size,y=rand()*size,w=4+rand()*22,h=10+rand()*57;
    const stain=c.createLinearGradient(x,y,x+w,y+h);stain.addColorStop(0,'rgba(24,36,37,.02)');stain.addColorStop(.38,'rgba(27,39,39,.33)');stain.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=stain;c.fillRect(x,y,w,h);
   }
   for(let i=0;i<19;i++){const x=rand()*size,y=rand()*size;c.lineWidth=.6;c.strokeStyle='#242d2ca0';c.beginPath();c.moveTo(x,y);c.lineTo(x+2,y+7);c.lineTo(x+1,y+17);c.lineTo(x+6,y+25);c.stroke();}
  }
  if(key!=='street')for(const x of [0,255]){c.fillStyle=dark;c.fillRect(x,0,2,size);b.fillStyle='#474747';b.fillRect(x,0,2,size)}
  for(let i=0;i<20;i++){const x=rand()*size,y=rand()*size;c.fillStyle='#ffffff0f';c.fillRect(x,y,5+rand()*20,1);g.fillStyle=i%2?'#5c5c5c':'#bcbcbc';g.fillRect(x,y,2+rand()*8,1+rand()*2)}
  if(key!=='street')for(let y of seams)for(let x of [11,245]){let yy=(y+10)%size;c.fillStyle=dark;c.beginPath();c.arc(x,yy,2.4,0,7);c.fill();c.fillStyle=rim;c.fillRect(x-1,yy-1,2,1);b.fillStyle='#484848';b.fillRect(x-2,yy-2,4,4)}
  const out={map:tex(T,a,repeat,true),bumpMap:tex(T,h,repeat,false),roughnessMap:tex(T,rr,repeat,false)};
  if((key==='steel'||key==='deck')&&typeof Image!=='undefined'){
   const source=new Image();source.onload=()=>{
    c.save();c.globalAlpha=key==='steel'?.28:.30;c.globalCompositeOperation='soft-light';c.drawImage(source,0,0,size,size);c.restore();
    b.save();b.globalAlpha=.16;b.drawImage(source,0,0,size,size);b.restore();
    out.map.needsUpdate=out.bumpMap.needsUpdate=true;
   };source.src='art/ship-metal.webp';
  }
  map.set(ck,out);return out;
 }
 function mat(T,key,repeat=[1,1],mods={}){
  return new T.MeshStandardMaterial({color:0xffffff,...textures(T,key,repeat),roughness:1,metalness:key==='steel'||key==='deck'?.18:.08,bumpScale:key==='street'?.025:.014,...mods});
 }
 function build(T,scene){
  const put=(g,m,x,y,z)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;scene.add(o);return o};
  const paint=(color,roughness=.6,metalness=.1,glow=0)=>new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:glow});
  const black=paint(0x151d27,.47,.42),iron=paint(0x566976,.35,.4),white=paint(0xbcc9c9,.43,.12),burnt=paint(0x70342e,.48,.21),line=paint(0x79c6be,.24,.14,.95),danger=paint(0xff6441,.27,.15,1.08);
  const batches=new Map(), dummy=new T.Object3D();
  function add(name,m,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0){const k=name+'-'+m.id;let b=batches.get(k);if(!b)batches.set(k,b={m,name,rows:[]});dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();b.rows.push(dummy.matrix.clone())}
  const b=(m,...a)=>add('box',m,...a);
  const rail=(m,x,y,z,sz)=>add('pipe',m,x,y,z,.075,sz,.075,0,Math.PI/2);
  // Ship corridor cross braces, trims and cable ladders. Repeated pieces are instanced by material.
  for(let z=14.85;z<=35.35;z+=3.4){
   for(const side of [-1,1]){
    b(black,side*8.46,1.7,z,.34,3.43,.22);
    b(white,side*8.19,1.32,z,.18,2.58,.12);
    b(iron,side*8.0,3.42,z,.17,1.46,.21,0,0,side*Math.PI/3);
    b(line,side*8.12,2.59,z,.13,.63,.1);
    b(black,side*6.8,3.58,z,2.7,.12,.19);
    b(black,side*7.9,.04,z,1.6,.04,1.05);
    for(let i=0;i<4;i++)b(iron,side*7.9,.07,z-.39+i*.26,1.4,.025,.048);
   }
   b(iron,0,3.68,z,10.6,.11,.21);b(line,0,3.55,z,2.3,.10,.08);
  }
  for(const z of [12.26,17.1,26.12]){
   for(const side of [-1,1]){
    const x=side*(z<13?3.13:3.72);
    b(black,x,1.72,z,.52,3.44,.45);
    b(iron,x,1.66,z+.25,.38,3.26,.1);
    b(z<13?danger:line,x,1.8,z+.32,.1,1.48,.06);
   }
   b(black,0,3.48,z,z<13?6.67:7.78,.41,.42);
  }
  for(const s of [-1,1]){
    rail(iron,s*4.85,3.50,24.3,22);
    rail(black,s*5.2,3.46,24.3,21.5);
    for(let z=14;z<35.5;z+=2.9)b(black,s*4.85,3.51,z,.44,.17,.12);
  }
  // Dirty industrial street, conduits, inset floodlights and low vegetation in stairwells.
  for(let i=0;i<12;i++){
   const z=-14-i*2.03,side=i%2?1:-1;
   b(burnt,side*5.4,1.58,z,.14,3.16,.19);b(black,side*5.4,3.13,z,.59,.19,.68);
   b(danger,side*5.4,3.01,z,.44,.05,.42);
   b(iron,side*3.86,.047,z,.48,.08,1.58);
   for(let j=0;j<4;j++)b(black,side*3.86,.09,z-.55+j*.33,.48,.025,.08);
   if(i%3===0){b(burnt,side*7,.38,z,.74,.7,1.1);b(black,side*7,.80,z,.82,.16,1.13);b(danger,side*7,.43,z+.56,.35,.085,.044)}
  }
  for(let i=0;i<10;i++)for(const side of [-1,1]){
   const z=-16-i*2.26,x=side*(17+(i%3)*1.6);
   b(black,x,2.4,z,1.2,4.8,1.3);
   b(danger,x-side*.55,3.7,z,.09,.13,.57);
  }
  // Research annex metal ribs and colored recessed panels.
  for(let i=0;i<9;i++){
   const z=-74-i*3.18;
   for(const side of [-1,1]){
    b(black,side*13.40,2.0,z,.31,3.96,.28);
    b(iron,side*12.98,3.40,z,.21,1.31,.18,0,0,side*Math.PI/3);
    b(i%3?danger:line,side*13.14,2.81,z,.11,.53,.13);
   }
  }
  const geo={box:new T.BoxGeometry(1,1,1),pipe:new T.CylinderGeometry(1,1,1,8)};
  for(const o of batches.values()){
   const m=new T.InstancedMesh(geo[o.name],o.m,o.rows.length);
   o.rows.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);
  }
  const fog=canvas(128),fc=fog.getContext('2d'),grad=fc.createRadialGradient(64,64,2,64,64,62);
  grad.addColorStop(0,'rgba(219,201,198,0.65)');grad.addColorStop(.33,'rgba(168,155,167,0.32)');grad.addColorStop(1,'rgba(115,120,146,0)');fc.fillStyle=grad;fc.fillRect(0,0,128,128);
  const fogT=tex(T,fog,[1,1],true);const steam=[];
  for(let i=0;i<10;i++){
   let sm=new T.SpriteMaterial({map:fogT,color:i%2?0xa9d7e2:0xb6acbd,transparent:true,opacity:.32,depthWrite:false,rotation:0,depthTest:true});
   const o=new T.Sprite(sm);const x=(i%2?-1:1)*(3.1+(i%3)*2.1),z=-16-i*2.2;
   o.position.set(x,.7,z);o.scale.set(6,1.3,1);scene.add(o);steam.push({m:o,x,z,phase:i*1.1});
  }
  // The exterior has its own dark, layered sky. White rooms still use ordinary lighting.
  const sky=canvas(512),sc=sky.getContext('2d'),d0=sc.createLinearGradient(0,0,0,512);
  d0.addColorStop(0,'#030612');d0.addColorStop(.38,'#101627');d0.addColorStop(.56,'#352932');d0.addColorStop(.74,'#121926');d0.addColorStop(1,'#080e16');
  sc.fillStyle=d0;sc.fillRect(0,0,512,512);const star=seeded(2089);
  for(let i=0;i<130;i++){const xx=star()*512,yy=star()*250;sc.fillStyle=i%6===0?'#d1e4fd99':'#96b1dd33';sc.fillRect(xx,yy,i%6===0?1.2:.68,.8);}
  for(let i=0;i<16;i++){const x=star()*512,y=149+star()*155;const g=sc.createRadialGradient(x,y,0,x,y,45+star()*95);
   g.addColorStop(0,i%3?'#131a2d50':'#7a53633a');g.addColorStop(1,'#15141c00');sc.fillStyle=g;sc.fillRect(0,0,512,512);
  }
  const skybox=put(new T.SphereGeometry(67,32,24),new T.MeshBasicMaterial({map:tex(T,sky,[1,1],true),side:T.BackSide,fog:false,depthWrite:false}),0,0,0);skybox.renderOrder=-10;skybox.visible=false;
  const wet=canvas(128),wc=wet.getContext('2d'),wg=wc.createRadialGradient(64,64,3,64,64,61);
  wg.addColorStop(0,'rgba(215,218,226,.95)');wg.addColorStop(.32,'rgba(207,210,217,.59)');wg.addColorStop(.68,'rgba(131,126,150,.21)');wg.addColorStop(1,'rgba(87,86,120,0)');
  wc.fillStyle=wg;wc.fillRect(0,0,128,128);const wetT=tex(T,wet,[1,1],true),pairs=[];
  for(let i=0;i<12;i++){
   const sm=new T.MeshBasicMaterial({map:wetT,color:i%2?0xe36948:0x61adc1,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false});
   const o=put(new T.PlaneGeometry(1.7+(i%3)*.74,2.4+(i%4)*.83),sm,(i%2?-1:1)*(2.1+(i%3)*1.1),-.012,-14-i*1.95);
   o.rotation.x=-Math.PI/2;o.renderOrder=1;pairs.push(o);
  }
  return {tick(t,quality,cam){const ext=cam?.position.z< -11.2&&cam?.position.z> -40.5;skybox.visible=ext;if(ext)skybox.position.copy(cam.position);
  for(const [i,w] of pairs.entries()){w.visible=ext&&quality!=='low';w.material.opacity=.19+.053*Math.sin(t*.001+i);}
  for(const p of steam){p.m.visible=quality!=='low'&&cam?.position.z< -9&&cam?.position.z> -55;p.m.position.x=p.x+Math.sin(t*.00047+p.phase)*1.21;p.m.position.y=.45+((t*.00011+p.phase)%1)*1.5;p.m.material.opacity=.13+.16*(1+Math.sin(t*.00067+p.phase))*.5}}};
 }
 function post(T,renderer){
  if(!renderer.render||!renderer.setRenderTarget||!T.WebGLRenderTarget)return null;
  const RT=renderer.capabilities?.isWebGL2&&T.WebGLMultisampleRenderTarget||T.WebGLRenderTarget;
  const target=new RT(1,1,{depthBuffer:true,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  if('samples' in target)target.samples=0;
  // Depth from the same view as the colour pass. Keep the original target on phones.
  const ssrCapable=!!(renderer.capabilities?.isWebGL2&&T.DepthTexture&&T.Matrix4);
  let depthRT=null;
  const march={depthFrame:{value:null},invVP:{value:new T.Matrix4()},vp:{value:new T.Matrix4()},eyePosition:{value:new T.Vector3()},wetDeck:{value:0}};
  // Buffer contains Three's tone-mapped linear color. The final shader explicitly converts it to the output color space.
  const quad=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{...march,displayPower:{value:1},directLight:{value:0},deck03:{value:0},frame:{value:target.texture},texel:{value:new T.Vector2(1,1)},strength:{value:.22},grade:{value:new T.Vector3(1,1,1)}},vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:`
  uniform float displayPower,directLight;uniform float deck03;uniform sampler2D frame;uniform vec2 texel;uniform float strength;uniform vec3 grade;varying vec2 vUV;
  uniform sampler2D depthFrame;
  uniform mat4 invVP,vp;
  uniform vec3 eyePosition;
  uniform float wetDeck;
  vec3 backProject(vec2 coord,float depth){
   vec4 p=invVP*vec4(coord*2.-1.,depth*2.-1.,1.);
   return p.xyz/p.w;
  }
  float grain189(vec2 p){
   vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
   vec4 r=fract(52.982*fract(dot(i,vec2(.06711056,.00583715))+vec4(0.,.06711056,.00583715,.07294771)));
   return mix(mix(r.x,r.y,f.x),mix(r.z,r.w,f.x),f.y);
  }
  vec3 reflection189(vec3 original){
   float z=texture2D(depthFrame,vUV).r;
   vec3 p=backProject(vUV,z);
   if(p.y<-.015||p.y>.042||p.z<17.15||p.z>36.15||abs(p.x)>7.8||z>=1.)return original;
   float wet=smoothstep(.33,.79,.63*grain189(p.xz*1.6)+.27*grain189(p.xz*6.2)+.1*grain189(p.xz*43.));
   vec3 eye=normalize(p-eyePosition);
   vec3 r=reflect(eye,vec3(0.,1.,0.));
   float fres=pow(max(0.,1.+eye.y),2.);
   float streak=grain189(p.xz*vec2(57.,139.))-.5;
   r.xz+=vec2(.013,.029)*streak;
   float last=.035;
   vec3 base=original*(.88-.29*wet+streak*.073);
   for(int i=1;i<=13;i++){
    float s=float(i),dist=.066*s+.037*s*s;
    vec3 marchP=p+r*dist;
    vec4 projected=vp*vec4(marchP,1.);
    if(projected.w<=0.)break;
    vec2 a=projected.xy/projected.w*.5+.5;
    float edge=min(min(a.x,1.-a.x),min(a.y,1.-a.y));
    if(edge<.003)break;
    float hit=texture2D(depthFrame,a).r;
    vec3 at=backProject(a,hit);
    float gap=length(marchP-eyePosition)-length(at-eyePosition);
    if(gap>0. && gap<.24+(dist-last)*1.5 && at.y>.06 && length(at-eyePosition)>.98){
     vec2 jitter=texel*vec2(.91,2.1)*(1.26-.58*wet);
     vec3 reflected=.50*texture2D(frame,a).rgb+.25*(texture2D(frame,a+jitter).rgb+texture2D(frame,a-jitter).rgb);
     float mask=smoothstep(.006,.078,edge)*(1.-smoothstep(4.6,7.1,dist));
     base+=reflected*mask*(.13+.42*fres)*(.26+.75*wet)*vec3(.76,.88,1.);
     break;
    }
    last=dist;
   }
   return base;
  }
  vec3 srgb(vec3 x){return mix(12.92*x,1.055*pow(max(x,vec3(0.0)),vec3(1.0/2.4))-.055,step(vec3(.0031308),x));}
  vec3 bloom(vec2 uv){
   vec3 c=texture2D(frame,uv).rgb;float hi=max(max(c.r,c.g),c.b),lo=min(min(c.r,c.g),c.b);
   float emission=smoothstep(.61,.93,hi)*mix(.09,1.,smoothstep(.06,.27,hi-lo));
   return c*emission;
  }
  vec3 displayRGB(vec3 rgb){
   vec3 col=srgb(rgb);
   if(displayPower==1.)return col;
   return pow(clamp(col,0.,1.),vec3(displayPower));
  }
  void main(){vec3 c=texture2D(frame,vUV).rgb;
  if(directLight>.5){gl_FragColor=vec4(displayRGB(c),1.);return;}
  if(wetDeck>.5){
   // Smooth high-contrast one-pixel edges when the depth pass replaces MSAA.
   vec3 west=texture2D(frame,vUV-vec2(texel.x,0.)).rgb;
   vec3 east=texture2D(frame,vUV+vec2(texel.x,0.)).rgb;
   vec3 north=texture2D(frame,vUV+vec2(0.,texel.y)).rgb;
   vec3 south=texture2D(frame,vUV-vec2(0.,texel.y)).rgb;
   vec3 cross189=(west+east+north+south)*.25;
   float strength189=.36*smoothstep(.04,.25,length(max(abs(north-south),abs(east-west))));
   c=reflection189(mix(c,cross189,strength189));
  }
  vec3 br=vec3(0.);
  if(strength>.0001){
   vec2 p=texel*vec2(2.6,2.6);
   br=(bloom(vUV+p)+bloom(vUV-p)+bloom(vUV+vec2(p.x,-p.y))+bloom(vUV+vec2(-p.x,p.y))+bloom(vUV+vec2(p.x*1.6,0.))+bloom(vUV-vec2(p.x*1.6,0.)))/6.0;
  }
  vec3 space=.26+.74*max(vec3(0.),1.-c);
  float peak=max(max(c.r,c.g),c.b);
  c=mix(c*grade,c,smoothstep(.72,.98,peak)*.52)+br*strength*space;
  vec2 q=(vUV-.5)*vec2(1.0,.76);float v=1.0-.17*smoothstep(.22,.62,length(q));
  if(deck03>.001){
    float Y=dot(c,vec3(.2126,.7152,.0722));
    float light=smoothstep(.035,.55,Y);
    float dim=mix(.56,1.08,light);
    vec3 filmic=c*dim*mix(vec3(.86,.95,1.),vec3(1.02,1.,.96),light);
    filmic=mix(filmic,vec3(dot(filmic,vec3(.2126,.7152,.0722))),.095);
    filmic+=br*strength*.57;
    vec2 strip=vec2(texel.x*7.5,0.);
    filmic+=(bloom(vUV-strip)+bloom(vUV+strip))*strength*.13;
    float falloff=1.-.38*smoothstep(.11,.61,length(q));
    c=mix(c,filmic*falloff,deck03);
  }
  gl_FragColor=vec4(displayRGB(c*v),1.0);}`});
  const screen=new T.Scene(), camera=new T.Camera(), M=new T.Mesh(new T.PlaneGeometry(2,2),quad);M.frustumCulled=false;screen.add(M);
  let w=1,h=1;
  return {size(x,y){x=Math.max(1,Math.floor(x));y=Math.max(1,Math.floor(y));if(w===x&&h===y)return;w=x;h=y;target.setSize(x,y);depthRT?.setSize(x,y);quad.uniforms.texel.value.set(1/x,1/y)},render(scene,cam,q,samples=0,bloomLevel,grade=null,power=1){
   // Share the preflight sRGB curve, including in adaptive quality. A neutral
   // mobile view retains the direct path without allocating another buffer.
   const curve=Number.isFinite(power)?Math.min(1.7,Math.max(.60,power)):1;
   if(q==='low'&&curve===1)return renderer.render(scene,cam);
   quad.uniforms.displayPower.value=curve;quad.uniforms.directLight.value=q==='low'?1:0;
   if(q==='low')samples=0;
   if('samples' in target&&target.samples!==samples){target.dispose();target.samples=samples;}quad.uniforms.deck03.value=scene.userData.edenContrast03||0;quad.uniforms.grade.value.fromArray(grade||[1,1,1]);quad.uniforms.strength.value=Number.isFinite(bloomLevel)?Math.max(0,Math.min(.18,bloomLevel)):q==='high'?.147:.087;const wet=ssrCapable&&q==='high'&&scene.userData.edenContrast03>.05&&!scene.userData.liteDeck;
   if(wet&&!depthRT){
    depthRT=new T.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
    depthRT.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
   }
   const rt=wet?depthRT:target;
   if(wet){cam.updateMatrixWorld();march.vp.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    march.invVP.value.copy(march.vp.value).invert();march.eyePosition.value.setFromMatrixPosition(cam.matrixWorld);}
   march.wetDeck.value=wet?1:0;march.depthFrame.value=wet?rt.depthTexture:null;quad.uniforms.frame.value=rt.texture;
   renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(screen,camera)},dispose(){target.dispose();depthRT?.dispose();quad.dispose();M.geometry.dispose()}};
 }
 window.EdenArt={mat,build,post};
})();
