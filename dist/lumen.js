/* Shared surface cache, stage reflections and linear-light finish for Three r128. */
(function(host){
'use strict';
const tiles=new Map();
function surface(T,kind='alloy',low=false){
 let quality='medium',compact=low;
 try{quality=host.localStorage.getItem('eden-quality')||quality;compact||=!!JSON.parse(host.localStorage.getItem('eden-accessibility-v1')||'{}').smallMaps}catch{}
 const n=compact||quality==='low'?512:quality==='cinema'?4096:2048;
 const key=kind+n;if(tiles.has(key))return tiles.get(key);
 const texture=new T.DataTexture(new Uint8Array([233,191,218,122]),1,1,T.RGBAFormat);
 texture.name='Lumen/'+key;texture.wrapS=texture.wrapT=T.RepeatWrapping;
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
 texture.anisotropy=4;texture.generateMipmaps=true;texture.needsUpdate=true;
 function accept(d){texture.image={data:d,width:n,height:n};texture.needsUpdate=true}
 if(host.Worker)try{
  const w=new host.Worker('alloy-worker.js?v=201');
  w.onmessage=e=>{accept(e.data);w.terminate()};w.onerror=()=>w.terminate();w.postMessage({n,kind});
 }catch{}
 const pack={texture,accept,n,apply(m,amount=.013){
  if(!m?.isMeshStandardMaterial||m.userData.lumen)return m;
  m.userData.lumen=key;if(!m.normalMap&&!m.bumpMap){m.bumpMap=texture;m.bumpScale=.0001;}m.roughnessMap=texture;m.metalnessMap=texture;
  const before=m.onBeforeCompile,prior=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>prior+'/L'+amount;
  m.onBeforeCompile=function(s,r){
   before.call(this,s,r);
   s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    vec4 wear=texture2D(roughnessMap,vUv);
    diffuseColor.rgb*=wear.r*wear.r*(.79+.52*wear.a);
    roughnessFactor=clamp(roughnessFactor+.1*(1.-wear.r),.065,1.);
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);
    vec3 S=cross(dp2,normal),D=cross(normal,dp1);
    float detL=dot(dp1,S);
    vec3 gradL=(dFdx(wear.a)*S+dFdy(wear.a)*D)*sign(detL);
    normal=normalize(normal-clamp(gradL*${amount.toFixed(5)}/max(abs(detL),.00000001),vec3(-.44),vec3(.44)));
   `);
  };m.needsUpdate=true;return m;
 }};
 tiles.set(key,pack);return pack;
}
// A reflected camera samples only geometry above the wet deck.
function mirror(T,deck){
 const target=new T.WebGLRenderTarget(512,288),matrix=new T.Matrix4(),eye=new T.PerspectiveCamera(),look=new T.Vector3();
 const prior=deck.onBeforeCompile,cache=deck.customProgramCacheKey();
 deck.customProgramCacheKey=()=>cache+'/reflection';
 deck.onBeforeCompile=function(s,r){
  prior.call(this,s,r);s.uniforms.deckMatrix={value:matrix};s.uniforms.deckMap={value:target.texture};
  s.vertexShader='uniform mat4 deckMatrix; varying vec4 deckPos;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 deckV=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   deckV=instanceMatrix*deckV;
   #endif
   deckPos=deckMatrix*modelMatrix*deckV;`);
  s.fragmentShader='uniform sampler2D deckMap; varying vec4 deckPos;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',`
   vec2 rp=deckPos.xy/max(.001,deckPos.w)*.5+.5;
   vec2 skew=(texture2D(roughnessMap,vUv*2.).ag-.5)*vec2(.018,.049);
   float f=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   gl_FragColor.rgb+=texture2D(deckMap,clamp(rp+skew,0.,1.)).rgb*(.12+.48*f);
   #include <tonemapping_fragment>`);
 };
 return {draw(r,s,c){
  eye.copy(c);eye.position.y*=-1;c.getWorldDirection(look);look.y*=-1;
  eye.up.set(0,-1,0);eye.lookAt(look.add(eye.position));eye.updateMatrixWorld();
  matrix.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
  const old=r.getRenderTarget();deck.visible=false;
  try{r.setRenderTarget(target);r.render(s,eye)}finally{r.setRenderTarget(old);deck.visible=true}
 },dispose:()=>target.dispose()};
}
function pipeline(T,r,low=false){
 try{low||=host.localStorage.getItem('eden-quality')==='low'}catch{}
 if(low||!r.getDrawingBufferSize)return {draw:(s,c)=>r.render(s,c),dispose(){}};
 const gl2=r.capabilities.isWebGL2,depth=gl2||r.extensions.has('WEBGL_depth_texture');
 const hdr=gl2&&r.extensions.has('EXT_color_buffer_float');
 const target=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType});
 if(depth)target.depthTexture=new T.DepthTexture(1,1,T.UnsignedShortType);
 const scene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1),size=new T.Vector2();
 const u={viewToWorld:{value:new T.Matrix4()},lens:{value:new T.Vector2()},haze:{value:0},rgb:{value:target.texture},zmap:{value:target.depthTexture},texel:{value:new T.Vector2()},clipZ:{value:new T.Vector2()},gain:{value:1}};
 const finish=new T.ShaderMaterial({uniforms:u,defines:{DEPTH:depth?1:0,HIGH:hdr?1:0},depthTest:false,depthWrite:false,toneMapped:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D rgb,zmap;uniform vec2 texel,clipZ;uniform float gain,haze;uniform mat4 viewToWorld;uniform vec2 lens;
 float distAt(vec2 p){float z=texture2D(zmap,p).x;return clipZ.x*clipZ.y/(clipZ.y-z*(clipZ.y-clipZ.x));}
 void main(){
  vec3 c=texture2D(rgb,v).rgb,glow=vec3(0.);
  float ao=0.;
  #if DEPTH==1
  float d=distAt(v);
  #endif
  vec2 dir=vec2(1.,0.);
  for(int j=0;j<12;j++){
   dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
   vec2 uv=v+dir*texel*(1.5+float(j)*1.58);
   vec3 b=texture2D(rgb,uv).rgb;
   glow+=max(vec3(0.),b-.49)/(2.+float(j));
   #if DEPTH==1
    float delta=d-distAt(v+dir*texel*clamp(55./max(d,.1),2.,18.)*(.25+.064*float(j)));
    ao+=smoothstep(.013,.18,delta)*(1.-smoothstep(.2,1.05,delta));
   #endif
  }
  c=c*(1.-ao*.052)+glow*.19;
  #if DEPTH==1
  // Integrate light scattered inside the roof opening up to the nearest
  // opaque surface. Coordinates are in cabin space, not screen space.
  if(haze>.5){
   vec3 ray=mat3(viewToWorld)*vec3((v*2.-1.)*lens,-1.);
   float stepZ=min(29.,d)/12.;
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
   vec3 p=viewToWorld[3].xyz+ray*stepZ*jitter;
   float scatter=0.;
   for(int k=0;k<12;k++){
    vec2 h=p.xz+vec2(.084*(11.-p.y),5.);
    float beam=(1.-smoothstep(2.8,4.7,length(h)))*smoothstep(-2.,8.,p.y);
    scatter+=beam*stepZ*(.73+.27*cos(12.*h.x+5.*h.y));
    p+=ray*stepZ;
   }
   c+=(haze>1.5?vec3(.029,.012,.003):vec3(.002,.021,.027))*scatter;
  }
  #endif
  #if HIGH==1
   c*=gain*.82;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
  #endif
  vec2 q=v-.5;c*=1.02-.85*dot(q,q);
  c=mix(vec3(dot(c,vec3(.21,.72,.07))),c,.89);
  c=pow(max(c,vec3(0.)),vec3(.51,.49,.48));
  gl_FragColor=vec4(c,1.);
 }`});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),finish);scene.add(quad);
 let ratio=1,total=0,count=0;
 return {draw(s,c,dt=0){
  if(dt>0&&dt<.5){total+=dt;if(++count===42){
   ratio=Math.max(.68,Math.min(1,ratio+(total>1.55?-.08:total<.86?.04:0)));total=count=0;
  }}
  r.getDrawingBufferSize(size);const w=Math.max(2,Math.round(size.x*ratio)),h=Math.max(2,Math.round(size.y*ratio));
  target.setSize(w,h);u.texel.value.set(1/w,1/h);u.clipZ.value.set(c.near,c.far);u.gain.value=r.toneMappingExposure;
  const out=r.getRenderTarget(),old=r.toneMapping;
  try{if(hdr)r.toneMapping=T.NoToneMapping;r.setRenderTarget(target);r.render(s,c)}
  finally{r.setRenderTarget(out);r.toneMapping=old}
  u.haze.value=s.userData.haze||0;
  u.viewToWorld.value.copy(c.matrixWorld);
  u.lens.value.set(1/c.projectionMatrix.elements[0],1/c.projectionMatrix.elements[5]);
  r.render(scene,eye);
 },dispose(){quad.geometry.dispose();finish.dispose();target.dispose()}};
}
host.Lumen={surface,pipeline,mirror};
})(typeof window==='undefined'?globalThis:window);
