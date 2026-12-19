/* EDEN 189. Work in linear light. All uniforms belong to one run. */
(function(host){
 'use strict';
 // Resolve a reflected ray against the two real banks of six-lens fixtures.
 // Dimensions in metres agree with wake-art and plant-lab-art. The reflected
 // footprint grows with distance and the material's sampled micro-roughness.
 const lampModel=`
 uniform vec3 fixture199;
 float band199(vec2 d,vec2 span,float width){
  vec2 shoulder199=max(abs(d)-span,vec2(0.));
  return exp(-dot(shoulder199,shoulder199)/(width*width));
 }
 vec3 lamp199(vec3 p,vec3 V,vec3 N,float r,float metal,vec3 base){
  bool lab=p.z<26.26;
  vec3 ray=normalize((vec4(reflect(-V,N),0.)*viewMatrix).xyz);
  float polished=1.-smoothstep(.26,.79,r);
  float angle=1.-clamp(dot(N,V),0.,1.);
  vec3 f0=mix(vec3(.055),clamp(base,vec3(.11),vec3(.84)),metal);
  vec3 response=mix(f0,vec3(.88),angle*angle*angle*angle*angle);
  vec3 light=vec3(0.);
  if(ray.y>.055){
   float travel=((lab?3.182:3.036)-p.y)/ray.y;
   vec2 hit=p.xz+ray.xz*travel;
   vec3 grid=lab?vec3(3.13,18.70,2.85):vec3(2.10,29.54,2.94);
   float row=clamp(floor((hit.y-grid.y)/grid.z+.5),0.,2.);
   vec2 delta=vec2(abs(hit.x)-grid.x,hit.y-grid.y-row*grid.z);
   float blur=.053+min(1.13,travel*(.013+.49*r*r));
   float lensBank=band199(delta,vec2(.903,.23),blur);
   float slot=abs(fract(delta.x/.318)-.5);
   float grille=mix(1.,.51+.49*(1.-smoothstep(.29,.47,slot)),1.-smoothstep(.08,.38,blur));
   float power=lensBank*grille/(1.+blur*blur*5.7);
   vec3 cool=vec3(.59,.82,1.),warm=vec3(1.,.84,.68);
   light+=mix(cool,warm,lab?step(0.,hit.x):step(hit.x,0.))*power*1.52;
   if(lab&&fixture199.x>.7){
    float d=(2.913-p.y)/ray.y;
    vec2 h=p.xz+ray.xz*d;
    float bay=clamp(floor((h.y-18.79)/2.46+.5),0.,2.);
    vec2 off=vec2(abs(h.x)-1.04,h.y-18.79-2.46*bay);
    light+=cool*band199(off,vec2(.169,.574),blur*.93)*.78/(1.+6.*blur*blur);
   }
   light*=smoothstep(.055,.20,ray.y);
  }
  // Opposite cabinet indicators, work lamps and hatch spill at eye level.
  // The grazing lobe is tinted by the side of the room in view.
  if(abs(ray.x)>.15){
   float side=sign(ray.x),run=(side*(lab?6.85:7.61)-p.x)/ray.x;
   vec2 end=p.yz+ray.yz*run;
   float gap=lab?2.255:2.22,first=lab?19.25:27.97;
   float index=clamp(floor((end.y-first)/gap+.5),0.,lab?2.:3.);
   float spread=.026+min(.86,max(run,0.)*(.011+.17*r*r));
   float level=lab?(side<0.?2.743:2.533):1.787;
   float strip=band199(end-vec2(level,first+gap*index),vec2(.043,lab?.54:.38),spread);
   vec3 tint=lab?(side<0.?vec3(.34,.98,.79):vec3(1.,.71,.42)):vec3(.39,.84,1.);
   light+=tint*strip*smoothstep(.04,.31,run)*.58/(1.+spread*spread*14.);
  }
  return light*response*(.29+.71*polished)*(lab?fixture199.y:1.)*fixture199.x;
 }`;
 function reflectors(T,scene,roots){
  const gain={value:new T.Vector3(1,1,1)},visited=new Set(),release=[];
  for(const scope of roots)scope?.traverse?.(o=>{
   if(!o.isMesh)return;
   for(const m of [].concat(o.material||[])){
    const glass=o.name==='lab02-stock-glazing';
    if(visited.has(m)||!m.isMeshStandardMaterial||!m.customProgramCacheKey)continue;
    if(!glass&&(m.transparent||m.metalness<.29||m.roughness>.74||m.emissiveIntensity>.65&&m.emissive?.getHex()!==0))continue;
    if(m.userData?.finish==='deckSteel')continue;
    visited.add(m);
    const previous=m.onBeforeCompile,key=m.customProgramCacheKey,base=key.call(m);
    m.customProgramCacheKey=()=>base+'-fixture199-'+Number(glass);
    m.onBeforeCompile=function(s,r){
     previous.call(this,s,r);
     const at='#include <tonemapping_fragment>';
     if(!s.fragmentShader.includes(at)||!s.fragmentShader.includes('#include <metalnessmap_fragment>'))return;
     s.uniforms.fixture199=gain;
     s.fragmentShader=lampModel+"\n"+s.fragmentShader.replace(at,`
      vec3 local199=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      if(fixture199.z>.5 && local199.z>17.15 && local199.z<36.4 && local199.y>.12 && local199.y<2.86 && length(vViewPosition)<8.){
       float visibility199=1.-smoothstep(4.5,8.,length(vViewPosition));
       vec3 signal199=lamp199(local199,normalize(vViewPosition),normalize(normal),roughnessFactor,metalnessFactor,diffuseColor.rgb);
       ${glass?`
        float pane199=max(signal199.r,max(signal199.g,signal199.b));
        gl_FragColor.rgb+=signal199*1.85*visibility199;
        gl_FragColor.a=min(.40,gl_FragColor.a+pane199*visibility199*.55);`:`
        gl_FragColor.rgb+=signal199*visibility199;`}
      }
      `+at);
    };
    m.needsUpdate=true;
    release.push(()=>{m.customProgramCacheKey=key;m.onBeforeCompile=previous;m.needsUpdate=true});
   }
  });
  return {tick(active,low,labGain){gain.value.set(low?.52:1,labGain,active?1:0)},dispose(){for(const f of release)f()}};
 }
 function build(T,scene,lab,med,door,rig){
  if(!T.ShaderMaterial||!scene.traverse)return null;
  const time={value:0},alarm={value:0},on={value:1},restores=[],seen=new Set();
  function finish(root,kind){
   root?.traverse?.(o=>{
    for(const m of [].concat(o.material||[])){
     if(!m.isMeshStandardMaterial||seen.has(m)||!m.customProgramCacheKey||m.emissiveIntensity>.52&&m.emissive?.getHex()===m.color?.getHex()||m.transparent)continue;
     seen.add(m);
     const old=m.onBeforeCompile,key=m.customProgramCacheKey,base=key.call(m);
     m.customProgramCacheKey=()=>base+'-pressure-189-'+kind;
     m.onBeforeCompile=function(s,r){
      old.call(this,s,r);
      const v='#include <project_vertex>',f='#include <tonemapping_fragment>';
      if(!s.vertexShader.includes(v)||!s.fragmentShader.includes(f))return;
      Object.assign(s.uniforms,{deckTime:time,redAlert:alarm,deckEnabled:on});
      s.vertexShader='varying vec3 world189;\n'+s.vertexShader.replace(v,v+`
       vec4 part189=vec4(transformed,1.);
       #ifdef USE_INSTANCING
        part189=instanceMatrix*part189;
       #endif
       world189=(modelMatrix*part189).xyz;`);
      s.fragmentShader='varying vec3 world189;uniform float deckTime,redAlert,deckEnabled;\n'+s.fragmentShader.replace(f,`
       if(deckEnabled>.1 && world189.z>16.5 && world189.z<37.){
        vec3 p189=world189;
        float rim189=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);
        vec2 d189=vec2(abs(p189.x)-1.04,mod(p189.z-18.79+1.23,2.46)-1.23);
        float pool189=exp(-dot(d189*d189,vec2(.73,1.67)));
        vec2 bench189=(vec2(abs(p189.x),p189.z)-vec2(4.9,21.8));
        float work189=exp(-dot(bench189,bench189)*.66)*smoothstep(.65,1.21,p189.y);
        float floor189=1.-smoothstep(.03,.095,p189.y);
        float oc189=1.-.78*exp(-3.45*abs(p189.y))*(1.-floor189);
        float track189=exp(-7.*abs(abs(p189.x)-2.19));
        float strips189=exp(-1.6*abs(abs(p189.x)-6.64))*(.45+.4*cos(2.85*(p189.z-19.2)));
        float haze189=smoothstep(3.,12.,length(vViewPosition));
        vec3 raw189=gl_FragColor.rgb;
        float spec189=clamp(metalness*1.5,0.,1.);
        vec3 kick189=vec3(.39,.73,1.)*rim189*(.012+.081*spec189);
        #if EDENZONE==1
         float local189=clamp(.17+.86*pool189+.92*work189+.55*strips189+.18*track189,.13,1.16);
         vec3 lit189=raw189*mix(vec3(.64,.79,.92),vec3(1.),local189)*local189*oc189;
         lit189+=kick189*(.47+pool189+work189);
         float dark189=smoothstep(1.47,2.35,abs(p189.x))*smoothstep(3.41,4.23,abs(p189.x));
         lit189*=1.-floor189*(.66+.23*dark189);
         lit189+=vec3(.019,.053,.085)*floor189*track189;
         lit189=mix(lit189,vec3(.022,.048,.067),haze189*.36);
         gl_FragColor.rgb=lit189;
        #elif EDENZONE==2
         vec2 term189=p189.xz-vec2(.35,29.42);
         float desk189=exp(-dot(term189,term189)*.83);
         float berth189=exp(-.63*p189.x*p189.x-.87*(p189.z-34.6)*(p189.z-34.6));
         gl_FragColor.rgb*=1.-floor189*(.36+.44*desk189);
         gl_FragColor.rgb+=kick189*(.51+berth189+desk189)+vec3(.007,.03,.044)*berth189;
        #else
         gl_FragColor.rgb=raw189*vec3(.65,.71,.76)+kick189*1.6;
        #endif
        gl_FragColor.rgb+=redAlert*vec3(.39,.033,.009)*(.14+rim189)*exp(-.28*abs(p189.z-28.3));
       }
       `+f);
      s.defines={...s.defines,EDENZONE:kind};
     };
     restores.push(()=>{m.customProgramCacheKey=key;m.onBeforeCompile=old;m.needsUpdate=true});m.needsUpdate=true;
    }
   });
  }
  finish(lab,1);finish(med,2);finish(rig,3);
  const reflection=reflectors(T,scene,[med,lab,rig,scene.getObjectByName?.('eden-recovery-active'),
   ...scene.children.filter(g=>g.userData?.edenBenchShadow)]);
  const air=new T.Group();air.name='Eden-ventilation-189';scene.add(air);
  const geo=new T.BufferGeometry(),pts=[],light=[];
  let seed=81257;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  for(const z of [18.79,21.25,23.71,29.54,32.48,35.44])for(const side of [-1,1]){
   const x=(z>26?2.1:1.04)*side;
   for(let j=0;j<57;j++){pts.push(x+(rnd()-.5)*1.6,rnd()*2.75,z+(rnd()-.5)*1.46);light.push(rnd(),rnd(),j<9?1:0)}
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('seed',new T.Float32BufferAttribute(light,3));
  const mat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{clock189:time},
   vertexShader:'attribute vec3 seed;uniform float clock189;varying float a;void main(){vec3 p=position;float t=clock189*(.029+seed.x*.061);p.y=mod(p.y+t,2.75);p.x+=.126*sin(t*5.+seed.y*91.);p.z+=.13*cos(t*3.+seed.x*29.);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp((3.+seed.x*6.+seed.z*156.)/max(.18,-v.z),1.,96.);a=smoothstep(.15,.83,-v.z)*(1.-smoothstep(5.,11.,-v.z))*sin(p.y*1.142)*mix(.26,.021,seed.z);}',
   fragmentShader:'varying float a;void main(){float v=1.-smoothstep(.0,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(.59,.82,1.,v*v*a);}'});
  const dust=new T.Points(geo,mat);air.add(dust);
  let opening=-1,rest=door?.position?.y??1.65;
  return {get opening(){return opening>=0},unlock(now,reduced){
    door.userData.edenUnlock=now;
    if(reduced){door.visible=false;return}
    opening=now;
   },
   tick(now,active,low,quiet,enemy,z,labGain=1){
    reflection.tick(active,low,labGain);
    on.value=active?1:0;time.value=quiet?0:now*.001;
    air.visible=active&&!low&&z>15.6&&z<37;
    alarm.value=enemy?(quiet?.24:.42+.32*Math.sin(now*.004)):0;
    if(opening>=0){const t=Math.min(1,Math.max(0,(now-opening)/970)),u=Math.max(0,(t-.12)/.88);
     door.position.y=rest+3.46*u*u*(3-2*u);
     if(t>=1){door.visible=false;door.position.y=rest;opening=-1}
    }
   },dispose(){reflection.dispose();for(const f of restores)f();scene.remove(air);geo.dispose();mat.dispose()}};
 }
 host.EdenOptics={build};
})(window);
