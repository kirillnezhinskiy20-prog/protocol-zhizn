/* Медотсек «Эдема»: ray-traced sky layers, local NASA Blue Marble map, no extra render pass. */
(function(host){
'use strict';
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>(v=clamp(v),v*v*(3-2*v));
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
 const h=(a,b)=>{let n=Math.imul(a,1597334677)^Math.imul(b,3812015801);n=Math.imul(n^(n>>>16),2246822519);return ((n^(n>>>13))>>>0)/4294967295;};
 const h0=h(i,j)*(1-u)+h(i+1,j)*u,h1=h(i,j+1)*(1-u)+h(i+1,j+1)*u;
 return h0*(1-v)+h1*v;
}
function paint(c,w,h){
 const sky=c.createLinearGradient(0,0,w,h);
 sky.addColorStop(0,'#030911');sky.addColorStop(.52,'#0b172a');sky.addColorStop(1,'#030710');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 let seed=21771;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<910;i++){
  const x=rand()*w,y=rand()*h;
  const band=Math.exp(-Math.pow((y-.63*h+.11*x)/(h*.145),2));
  if(i<650&&rand()>band*.79)continue;
  const bright=rand(),r=.20+bright*bright*.96;
  c.fillStyle=`rgba(${bright>.91?'213,229,248':'149,184,218'},${.12+bright*.68})`;
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  if(bright>.985){
   const g=c.createRadialGradient(x,y,0,x,y,8);
   g.addColorStop(0,'#afd6ff65');g.addColorStop(1,'#8dc1ff00');c.fillStyle=g;c.fillRect(x-8,y-8,16,16);
   c.fillStyle='#cee2fd60';c.fillRect(x-3,y-.3,6,.6);c.fillRect(x-.3,y-3,.6,6);
  }
 }
}
function terrain(c,w,h){
 const img=c.createImageData(w,h);
 if(!img?.data){c.fillStyle='#ada99e';c.fillRect(0,0,w,h);return;}
 const craters=[];
 let seed=76241;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<104;i++)craters.push([rand(),.045+rand()*.91,.009+Math.pow(rand(),3)*.035]);
 for(let iy=0;iy<h;iy++)for(let ix=0;ix<w;ix++){
  const u=ix/w,v=iy/h,p=v*Math.PI,q=u*Math.PI*2;
  const x=Math.cos(q)*Math.sin(p),y=Math.cos(p),z=Math.sin(q)*Math.sin(p);
  const a=noise(x*4.8-z*1.6+5.9,y*5.2+z*2.7+12.1),b=noise(x*12.7+z*4.3-3.1,y*14.3-z*3.1+6.6);
  const mare=smooth((a*.83+b*.17-.26)/.41),grain=noise(x*81+z*35+9,y*84-z*61+54);
  let impact=0;
  for(const [cu,cv,r] of craters){
   const dy=(v-cv)/r;if(Math.abs(dy)>1.65)continue;
   const d=Math.abs(u-cu),dx=Math.min(d,1-d)*2*Math.max(.2,Math.sin(cv*Math.PI))/r;
   if(dx>1.65)continue;
   const f=Math.hypot(dx,dy),shade=(dy*.51-dx*.29)*.073;
   impact+=Math.exp(-((f-.91)**2)*37)*(.106+shade)-Math.exp(-f*f*2.7)*(.15+shade)+Math.exp(-((f-1.10)**2)*32)*.040;
  }
  const i=(iy*w+ix)*4,albedo=.35+mare*.34+.062*b+.065*grain+impact;
  img.data[i]=255*clamp(albedo*1.077+.032);
  img.data[i+1]=255*clamp(albedo*1.045+.036);
  img.data[i+2]=255*clamp(albedo*1.022+.058);
  img.data[i+3]=255;
 }
 c.putImageData(img,0,0);
}
const spaceDepth=Object.freeze({
 relay:Object.freeze([-9.9,5.2,68.6]),
 dust:Object.freeze([0,5.4,186]),
 lunarDistance:384400000
});
function orbitPlane(origin,ray,planeZ){
 if(![origin?.x,origin?.y,origin?.z,ray?.x,ray?.y,ray?.z,planeZ].every(Number.isFinite)||ray.z<=.01||origin.z>=planeZ)return null;
 const t=(planeZ-origin.z)/ray.z;
 return [origin.x+t*ray.x,origin.y+t*ray.y,planeZ];
}
function earthArt(loader,onReady){
 const latest='art/earth-blue-marble-1024.webp',legacy='art/earth-blue-marble-1024.png';
 let live=true;
 const started=[];
 const accept=t=>{if(live)onReady(t);};
 const fallback=()=>{if(live)started.push(loader.load(legacy,accept,undefined,()=>{}));};
 started.push(loader.load(latest,accept,undefined,fallback));
 return {dispose(){live=false;for(const t of started)t?.dispose?.();}};
}
function build(T,scene,doc,{still=false}={}){
 const sky=doc.createElement('canvas');sky.width=1536;sky.height=320;paint(sky.getContext('2d'),sky.width,sky.height);
 const lunar=doc.createElement('canvas');lunar.width=512;lunar.height=256;terrain(lunar.getContext('2d'),lunar.width,lunar.height);
 const moonMap=new T.CanvasTexture(lunar);moonMap.wrapS=T.RepeatWrapping;moonMap.anisotropy=4;
 const map=new T.CanvasTexture(sky);map.anisotropy=4;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
 const earthCenter=new T.Vector3(-.366,.089,1).normalize().multiplyScalar(70900000);
 const relayCenter=new T.Vector3(...spaceDepth.relay);
 const highStars=doc.createElement('canvas');highStars.width=256;highStars.height=96;
 const high=highStars.getContext('2d');high.fillStyle='#000';high.fillRect(0,0,256,96);
 for(let i=0;i<101;i++){
  const x=(i*173+31)%256,y=(i*73+19)%96;
  high.fillStyle=i%5?'#263751':'#3e4c69';high.fillRect(x,y,1,1);
 }
 const deepStars=new T.CanvasTexture(highStars);
 deepStars.generateMipmaps=false;deepStars.minFilter=T.LinearFilter;

 let earthMap=null,closed=false;
 const oceanFallback=doc.createElement('canvas');oceanFallback.width=4;oceanFallback.height=2;
 const ocean=oceanFallback.getContext('2d');ocean.fillStyle='#426b9b';ocean.fillRect(0,0,4,2);
 const fallback=new T.CanvasTexture(oceanFallback);
 const material=new T.ShaderMaterial({
  uniforms:{art:{value:map},phase:{value:-1},moonMap:{value:moonMap},deepStars:{value:deepStars},debrisZ:{value:spaceDepth.dust[2]},moonCenter:{value:new T.Vector3(.40,.055,1).normalize().multiplyScalar(spaceDepth.lunarDistance)},moonRadius:{value:31400000},earthCenter:{value:earthCenter},earthRadius:{value:6371000},earthMap:{value:fallback},relayCenter:{value:relayCenter}},
  vertexShader:'varying vec3 aperture; varying vec2 glassUV; void main(){glassUV=uv;vec4 world=modelMatrix*vec4(position,1.); aperture=world.xyz; gl_Position=projectionMatrix*viewMatrix*world;}',
  fragmentShader:`varying vec3 aperture; varying vec2 glassUV;
   uniform sampler2D art,moonMap,earthMap,deepStars; uniform float phase,moonRadius,earthRadius,debrisZ; uniform vec3 moonCenter,earthCenter,relayCenter;
   void main(){
    vec3 directRay=normalize(aperture-cameraPosition);
    float edgeDistance=min(min(glassUV.x,1.-glassUV.x),min(glassUV.y,1.-glassUV.y));
    float border=1.-smoothstep(.012,.091,edgeDistance);
    float incidence=1.-abs(directRay.z);
    // Laminated-pane approximation: a small peripheral shift only. The
    // main view remains a direct ray so landmarks stay sharp and stationary.
    vec3 nudge=vec3((glassUV.x-.5)*.0034,(glassUV.y-.5)*.0042,0.)*border*incidence;
    vec3 ray=normalize(directRay+nudge);
    // Star field and meteor are registered to sky directions, not painted on the glass.
    vec2 skyUV=vec2(.5-atan(ray.x,ray.z)*.49,.5+asin(ray.y)*1.48);
    vec3 col=pow(texture2D(art,skyUV).rgb,vec3(1.38));
    vec2 deepUV=fract(vec2(.12+skyUV.x*1.41,.03+skyUV.y*.91));
    col+=pow(texture2D(deepStars,deepUV).rgb,vec3(1.38))*.25;
    if(ray.z>.02){
     vec2 orbital=(cameraPosition.xy+ray.xy*((debrisZ-cameraPosition.z)/ray.z))*.14;
     vec2 cell=floor(orbital),sub=fract(orbital)-.5;
     float salt=fract(sin(dot(cell,vec2(23.72,12.68)))*4827.8);
     sub.x+=(salt-.5)*.51;sub.y+=(fract(salt*7.7)-.5)*.54;
     float stray=exp(-dot(sub,sub)*5600.)*step(.91,salt);
     col+=stray*vec3(.11,.18,.26);
    }

    vec2 outer=max(abs(skyUV-.5)-.43,0.);
    col=mix(col,vec3(.004,.008,.015),smoothstep(.0,.072,max(outer.x,outer.y)));
    if(phase >= 0. && phase <= 1.){
     vec2 head=mix(vec2(.852,.82),vec2(.65,.39),phase);
     vec2 off=(skyUV-head)*vec2(4.79,1.);
     vec2 dir=normalize(vec2(-.202*4.79,-.43));
     float axial=dot(off,dir), lateral=abs(dot(off,vec2(-dir.y,dir.x)));
     float trail=exp(-lateral*lateral*103000.)*exp(min(0.,axial)*17.)*
       (1.-smoothstep(-.003,.009,axial))*smoothstep(-.38,-.16,axial);
     float spark=exp(-dot(off,off)*17000.);
     float fade=smoothstep(0.,.11,phase)*(1.-smoothstep(.72,1.,phase));
     col+=vec3(.69,.85,.98)*fade*(trail*.77+spark*.53);
     for(int i=1;i<=3;i++){
      float k=float(i);
      vec2 s=off+dir*k*.033+vec2(dir.y,-dir.x)*sin(k*4.)*(.006+.026*phase);
      float side=dot(s,vec2(-dir.y,dir.x)),u=dot(s,dir);
      col+=vec3(.64,.77,.94)*fade*exp(-side*side*224000.-abs(u)*63.)*.55;
     }
    }
    // Scale to celestial radii first. The distance is lunar; angular size is
    // deliberately enlarged for the scene. The small camera offset does not
    // turn the Moon into nearby scenery, even when crossing the whole room.
    vec3 center=(moonCenter-cameraPosition)/moonRadius;
    vec3 perp=cross(ray,cross(center,ray));
    float b=dot(center,ray);
    float hit=1.-dot(perp,perp);
    if(hit>0. && b>0.){
     vec3 n=normalize(-perp-ray*sqrt(hit));
     vec2 sphereUV=vec2(atan(n.z,n.x)*.15915494+.62,asin(n.y)*.31830989+.5);
     vec3 stone=texture2D(moonMap,sphereUV).rgb;
     float sun=dot(n,normalize(vec3(-.49,.43,-.69)));
     float shade=.068+.99*pow(max(0.,sun),.73);
     vec3 lit=stone*(shade*vec3(1.,.98,.90)+vec3(.012,.024,.044));
     col=mix(col,lit,smoothstep(0.,.020,hit));
    }
    vec3 terra=(earthCenter-cameraPosition)/earthRadius;
    vec3 nearEarth=cross(ray,cross(terra,ray));
    float earthDepth=1.-dot(nearEarth,nearEarth);
    if(earthDepth>0.&&dot(terra,ray)>0.){
     vec3 normal=normalize(-nearEarth-ray*sqrt(earthDepth));
     vec2 sphere=vec2(fract(atan(normal.z,normal.x)*.15915494+.57),asin(clamp(normal.y,-1.,1.))*.31830989+.5);
     vec3 seaLand=texture2D(earthMap,sphere).rgb;
     float sun=dot(normal,normalize(vec3(-.49,.43,-.69)));
     vec3 globe=seaLand*(.105+.88*pow(max(0.,sun),.75))+vec3(.012,.036,.080);
     float limb=pow(1.-sqrt(earthDepth),2.2);
     col=mix(col,globe+vec3(.16,.42,.71)*limb*.55,smoothstep(0.,.020,earthDepth));
    }
    // A small beacon in the far background relative to the window frame,
    // but far closer than the celestial rays, gives visible walking parallax.
    vec3 toRelay=relayCenter-cameraPosition;
    float along=dot(toRelay,ray);
    if(along>0.){
     vec3 nearest=cross(ray,cross(toRelay,ray));
     float d=length(nearest);
     float pin=(1.-smoothstep(.064,.12,d))+.28*exp(-d*d*170.);
     col+=vec3(.33,.56,.77)*pin*.61;
    }
    float grazing=incidence*incidence;
    float ceilingRead=exp(-abs(glassUV.y-(.81+directRay.x*.022))*55.);
    vec3 glassEdge=vec3(.118,.235,.335)*border*(.15+.45*grazing);
    col=col*(1.-border*.10)+glassEdge+vec3(.061,.108,.151)*ceilingRead*grazing*.28;
    gl_FragColor=vec4(col,1.);
   }`
 });
 const geometry=new T.PlaneGeometry(7.86,1.67), mesh=new T.Mesh(geometry,material);
 mesh.name='eden-lunar-window';mesh.position.set(0,2.13,36.132);mesh.rotation.y=Math.PI;scene.add(mesh);
 // The main pane keeps its original sky rays. Build a deep physical
 // gasket and chamfer in front of it so oblique angles reveal actual depth.
 const surround=new T.Group();surround.name='eden-panorama-stressed-frame';mesh.add(surround);
 const edgeGeo=new T.BoxGeometry(1,1,1),edgePose=new T.Object3D();
 const compression=new T.MeshStandardMaterial({color:0x22343e,roughness:.72,metalness:.27});
 const chamfer=new T.MeshStandardMaterial({color:0x8199a7,roughness:.48,metalness:.46});
 const channel=new T.MeshStandardMaterial({color:0xacd3df,roughness:.40,emissive:0x698a98,emissiveIntensity:.13});
 const frameBatches=[];
 function trim(name,parts,finish){
  const rig=new T.InstancedMesh(edgeGeo,finish,parts.length);rig.name=name;
  for(const [i,[x,y,z,w,h,d,rx=0,ry=0]] of parts.entries()){
   edgePose.position.set(x,y,z);edgePose.scale.set(w,h,d);edgePose.rotation.set(rx,ry,0);edgePose.updateMatrix();
   rig.setMatrixAt(i,edgePose.matrix);
  }
  surround.add(rig);frameBatches.push(rig);
 }
 const seals=[],bevels=[],trims=[];
 for(const side of [-1,1]){
  seals.push([0,side*.841,.066,7.99,.048,.132],[side*3.939,0,.066,.049,1.724,.132]);
  bevels.push([0,side*.889,.092,8.05,.095,.105,side*.23],[side*3.988,0,.092,.104,1.81,.105,0,-side*.24]);
  trims.push([0,side*.915,.167,7.97,.018,.023],[side*4.011,0,.165,.018,1.785,.021]);
 }
 trim('eden-panorama-gasket',seals,compression);trim('eden-panorama-chamfer',bevels,chamfer);trim('eden-panorama-trim',trims,channel);
 if(typeof Image!=='undefined'){
  earthMap=earthArt(new T.TextureLoader(),map=>{
   if(closed)return;
   map.encoding=T.sRGBEncoding;map.wrapS=T.RepeatWrapping;map.needsUpdate=true;
   material.uniforms.earthMap.value=map;
  });
 }
 let elapsed=0,previous=null;
 return {mesh,tick(time,camera){
  mesh.visible=!camera||camera.position.z>26.4;
  const near=mesh.visible&&(!camera||camera.position.z>28);
  if(!still&&near&&previous!==null)elapsed+=Math.min(.08,Math.max(0,(time-previous)*.001));
  previous=time;
  const t=(elapsed%25-5.8)/1.15;
  material.uniforms.phase.value=!still&&near&&t>=0&&t<=1?t:-1;
  if(!still&&near)relayCenter.set(-9.9+.20*Math.sin(elapsed*.164),5.2+.10*Math.sin(1.7+elapsed*.112),68.6);

 },dispose(){closed=true;scene.remove(mesh);for(const batch of frameBatches)batch.dispose?.();edgeGeo.dispose();compression.dispose();chamfer.dispose();channel.dispose();geometry.dispose();material.dispose();map.dispose();deepStars.dispose();moonMap.dispose();fallback.dispose();earthMap?.dispose();}};
}
host.EdenLunarWindow={build,earthArt,spaceDepth,orbitPlane};
})(window);
