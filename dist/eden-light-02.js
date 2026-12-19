/* Eden 02: scope the supplied graphics pass to the existing medbay meshes. */
(function(host){
 'use strict';
 const volumes=new WeakMap(),aabb={radius:1.55,bottom:.16};
 function attach(T,scene,root,lights){
  const gain={value:0},seen=new Set(),patched=[];
  const selected=[root,scene.getObjectByName('EDEN-Medbay-03')].filter(Boolean);
  for(const scope of selected)scope.traverse(o=>{
   if(!o.isMesh||o.isSkinnedMesh)return;
   for(const m of [].concat(o.material||[])){
    if(!m.isMeshStandardMaterial||m.transparent||seen.has(m))continue;seen.add(m);
    const old=m.onBeforeCompile,key=m.customProgramCacheKey,signature=key.call(m);
    m.customProgramCacheKey=()=>signature+'-med14';
    m.onBeforeCompile=function(s,r){
     old.call(this,s,r);
     const v='#include <project_vertex>',f='#include <tonemapping_fragment>';
     if(!s.vertexShader.includes(v)||!s.fragmentShader.includes(f))return;
     s.uniforms.edenDeckGain=gain;
     s.vertexShader='varying vec3 edenDeckPos;\n'+s.vertexShader.replace(v,v+`
      vec4 deckLocal=vec4(transformed,1.);
      #ifdef USE_INSTANCING
       deckLocal=instanceMatrix*deckLocal;
      #endif
      edenDeckPos=(modelMatrix*deckLocal).xyz;`);
     s.fragmentShader=`varying vec3 edenDeckPos;uniform float edenDeckGain;\n
      float edenPool(vec3 p){
       float xa=abs(p.x)-2.10;
       vec3 dz=vec3(p.z-29.54,p.z-32.48,p.z-35.44);
       vec3 v=exp(-1.28*dz*dz);
       return clamp((v.x+v.y+v.z)*exp(-.43*xa*xa),0.,1.);
      }
      `+s.fragmentShader.replace(f,`
       if(edenDeckGain>.001 && edenDeckPos.z>26.38 && edenDeckPos.z<36.58){
        vec3 p=edenDeckPos;
        float fade=smoothstep(26.38,27.80,p.z)*(1.-smoothstep(35.80,36.58,p.z));
        float a=edenDeckGain*fade*(1.-smoothstep(6.6,8.7,abs(p.x)));
        float pool=edenPool(p);
        float gate=exp(-1.50*abs(p.z-26.79)-.17*p.x*p.x);
        float deck=1.-smoothstep(.055,.185,abs(p.y));
        // Reflected cold strip on the armour and structural ribs.
        vec3 Ndeck=normalize(normal);
        float edgeLight=pow(1.-clamp(abs(dot(Ndeck,normalize(vViewPosition))),0.,1.),3.);
        float aisle=exp(-.47*p.x*p.x);
        float spot=exp(-1.45*(p.z-31.18)*(p.z-31.18))*aisle;
        float kick=exp(-.95*abs(p.z-29.42)-.68*abs(p.x));
        float low=1.-smoothstep(.0,.56,p.y);
        float occlusion=1.-.49*low*(1.-deck);
        vec3 tint=(vec3(.145,.176,.208)+vec3(.68,.77,.81)*pool
          +.72*spot+.33*kick+.75*gate+.055*aisle)*occlusion;
        vec3 lit=gl_FragColor.rgb*tint+vec3(.57,.74,.91)*(.020*gate+.018*pool*deck);
        lit+=vec3(.46,.79,.96)*edgeLight*(.011+.082*pool+.038*gate)*(1.-deck);
        lit*=1.-.51*deck*exp(-2.7*length(p.xz-vec2(.35,29.42)));
        // Warm reflected light from the recessed track and cool window spill.
        vec2 track14=vec2(abs(p.x)-1.61,mod(p.z-27.09+.60,1.20)-.60);
        float amber14=exp(-4.*abs(track14.x)-2.85*abs(track14.y)-3.2*abs(p.y));
        float port14=exp(-.52*abs(p.x+3.92)-.93*abs(p.z-27.96));
        float star14=exp(-.52*abs(p.x-3.92)-.93*abs(p.z-27.96));
        float crown14=smoothstep(2.23,3.16,p.y);
        float edge14=.32+edgeLight*.68;
        lit+=vec3(.034,.116,.16)*amber14;
        lit+=edge14*(vec3(.05,.13,.18)*port14+vec3(.032,.118,.158)*star14);
        lit+=vec3(.033,.052,.062)*edgeLight*crown14*(.34+pool);
        // Keep the foreground legible. Attenuate distant contrast, no full-screen filter.
        float vapour14=smoothstep(2.1,11.4,length(vViewPosition))*(.20+.27*pool);
        lit=mix(lit,vec3(.057,.084,.102),vapour14);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,lit,a);
       }
       `+f);
    };
    patched.push([m,old,key]);m.needsUpdate=true;
   }
  });
  const group=new T.Group();group.name='eden-practical-beams-02';scene.add(group);
  const g=new T.CylinderGeometry(aabb.radius,aabb.radius,1,16,1,false);
  const beams=[];
  for(const lamp of lights){
   const h=lamp.y-aabb.bottom,center=new T.Vector3(lamp.x,aabb.bottom+h*.5,lamp.z);
   const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    uniforms:{power:gain,origin:{value:lamp},center:{value:center},halfHeight:{value:h*.5}},
    vertexShader:`varying vec3 at;void main(){vec4 world=modelMatrix*vec4(position,1.);at=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
    fragmentShader:`varying vec3 at;uniform float power,halfHeight;uniform vec3 origin,center;
     void main(){
      if(power<.001)discard;
      vec3 eye=cameraPosition-center,v=normalize(at-cameraPosition);
      vec3 size=vec3(1.55,halfHeight,1.55);
      bool inProxy=all(lessThan(abs(eye),size))&&length(eye.xz)<1.55;
      if(gl_FrontFacing==inProxy)discard;
      vec3 d=sign(v+vec3(.000001))*max(abs(v),vec3(.00001));
      vec3 u=(-size-eye)/d,w=(size-eye)/d,mn=min(u,w),mx=max(u,w);
      float near=max(0.,max(mn.x,max(mn.y,mn.z))),far=min(mx.x,min(mx.y,mx.z));
      if(far<=near)discard;
      float alpha=0.;
      float stride=(far-near)/7.;
      for(int i=0;i<7;i++){
       vec3 q=cameraPosition+v*(near+(float(i)+.5)*stride);
       float t=(origin.y-q.y)/(2.*halfHeight);
       float radius=mix(.29,1.38,clamp(t,0.,1.));
       float dome=1.-smoothstep(.23,1.,length((q.xz-origin.xz)/vec2(1.,.72))/radius);
       float end=smoothstep(0.,.12,t)*(1.-smoothstep(.67,1.,t));
       alpha+=dome*end*(.72-.28*t)*stride;
      }
      gl_FragColor=vec4(mix(vec3(.82,.93,.99),vec3(.48,.77,.93),step(0.,origin.x)),min(.24,power*alpha*.31));
     }`});
   const beam=new T.Mesh(g,m);beam.name='eden-practical-shaft-02';beam.position.copy(center);beam.scale.y=h;
   beam.raycast=()=>{};beam.renderOrder=3;group.add(beam);beams.push(m);
  }
  const aisles=lights.map((_,i)=>new T.Vector3(i?-1.04:1.04,2.919,i?23.71:21.25));
  const sources=lights.map(v=>v.clone());
  const state={group,gain,lights,place(lab){
   for(let i=0;i<beams.length;i++){
    const a=lab?aisles[i]:sources[i],b=group.children[i],h=a.y-aabb.bottom;
    b.position.set(a.x,aabb.bottom+h*.5,a.z);b.scale.y=h;
    beams[i].uniforms.origin.value.copy(a);beams[i].uniforms.center.value.copy(b.position);beams[i].uniforms.halfHeight.value=h*.5;
   }
  },dispose(){
   scene.remove(group);g.dispose();for(const m of beams)m.dispose();
   for(const [m,old,key] of patched){m.onBeforeCompile=old;m.customProgramCacheKey=key;m.needsUpdate=true;}
   volumes.delete(scene);
  }};
  volumes.set(scene,state);
  return state;
 }
 function update(T,scene,camera,root,practicals,active,quality){
  if(!root||!practicals||!camera)return;
  let state=volumes.get(scene);
  if(!state){
   if(!active)return;
   // The two visible beams use the coordinates of the existing rectangular practicals.
   const lights=[practicals[1],practicals[4]].filter(x=>x?.isVector3).map(v=>v.clone());
   state=attach(T,scene,root,lights);
  }
  state.gain.value=active?T.MathUtils.smoothstep(camera.position.z,25.95,27.1)*(1-T.MathUtils.smoothstep(camera.position.z,37.05,38.0)):0;
  const lab=camera.position.z<26;
  if(lab&&active)state.gain.value=.86*T.MathUtils.smoothstep(camera.position.z,17,18.3)*(1.-T.MathUtils.smoothstep(camera.position.z,25.22,26));
  state.place(lab);
  state.group.visible=state.gain.value>.001&&quality!=='low';
  return state;
 }
 host.EdenDeckLight02={update,dispose:scene=>volumes.get(scene)?.dispose()};
})(typeof window==='undefined'?globalThis:window);
