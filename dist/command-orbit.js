/* Orbit panorama: NASA Blue Marble map texture and original procedural rendering. */
(function(host){
'use strict';
const radius=15.6,centre=[3.6,7.2,-88.1],mapPath='art/earth-blue-marble-1024.png';
function make(T,scene,{texture=null,loader=null,low=false,reduced=false,seed=192008}={}){
 const root=new T.Group();root.name='Planet Earth · panorama';root.position.set(...centre);scene.add(root);
 const sun=new T.Vector3(-.69,.55,.49).normalize();
 texture=texture||loader?.load?.(mapPath)||null;
 if(texture){texture.encoding=T.sRGBEncoding;texture.wrapS=T.RepeatWrapping;texture.anisotropy=low?2:6;}
 const meshGeo=new T.SphereGeometry(radius,low?36:64,low?25:44);
 const planetMat=new T.ShaderMaterial({
  uniforms:{albedo:{value:texture},haveMap:{value:texture?1:0},spaceSun:{value:sun}},
  vertexShader:`
   varying vec2 planetUV;
   varying vec3 surfaceNormal;
   varying vec3 planetWorld;
   void main(){
    planetUV=uv;
    surfaceNormal=normalize(mat3(modelMatrix)*normal);
    vec4 world=modelMatrix*vec4(position,1.0); planetWorld=world.xyz;
    gl_Position=projectionMatrix*viewMatrix*world;
   }
  `,
  fragmentShader:`
   uniform sampler2D albedo;
   uniform int haveMap;
   uniform vec3 spaceSun;
   varying vec2 planetUV;
   varying vec3 surfaceNormal;
   varying vec3 planetWorld;
   void main(){
    vec3 n=normalize(surfaceNormal);
    vec3 toCam=normalize(cameraPosition-planetWorld);
    float day=dot(n,spaceSun);
    float light=smoothstep(-.075,.85,day);
    vec3 tanColor=vec3(.055,.185,.338);
    if(haveMap==1)tanColor=pow(max(texture2D(albedo,planetUV).rgb,vec3(.001)),vec3(2.2));
    vec3 scatter=vec3(.031,.088,.265)*pow(1.-clamp(dot(n,toCam),0.,1.),3.8)*(.24+.76*light);
    vec3 col=tanColor*(.083+1.24*light)+scatter;
    col+=.016*vec3(.16,.27,.54)*(1.-light);
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
   }
  `
 });
 const globe=new T.Mesh(meshGeo,planetMat);root.add(globe);globe.rotation.set(.087,-1.47,.182);
 const halo=new T.Mesh(new T.SphereGeometry(radius*1.032,low?30:52,low?22:34),new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide,
  uniforms:{spaceSun:{value:sun}},
  vertexShader:`
   varying vec3 haloNormal;
   varying vec3 haloPos;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);haloPos=p.xyz;haloNormal=normalize(mat3(modelMatrix)*normal);
    gl_Position=projectionMatrix*viewMatrix*p;
   }
  `,
  fragmentShader:`
   varying vec3 haloNormal;
   varying vec3 haloPos;
   uniform vec3 spaceSun;
   void main(){
    vec3 n=normalize(haloNormal),v=normalize(cameraPosition-haloPos);
    float rim=pow(1.-abs(dot(n,v)),4.3);
    float light=smoothstep(-0.31,.27,dot(n,spaceSun));
    gl_FragColor=vec4(vec3(.10,.43,1.)*rim, rim*(.20+light*.51));
    #include <encodings_fragment>
   }
  `
 }));
 halo.renderOrder=5;root.add(halo);
 let random=seed|0;const rand=()=>{random=(Math.imul(random,1664525)+1013904223)|0;return(random>>>0)/4294967296;};
 const coords=[],colors=[];
 for(let i=0;i<(low?200:410);i++){
  coords.push((rand()-.5)*140,rand()*63-17,-116-rand()*12);
  const a=.27+rand()**1.8*.59;colors.push(a*(i%9?.93:1),a*.96,a*(i%9?1:.81));
 }
 const starsGeo=new T.BufferGeometry();starsGeo.setAttribute('position',new T.Float32BufferAttribute(coords,3));starsGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const stars=new T.Points(starsGeo,new T.PointsMaterial({vertexColors:true,size:low?.067:.072,sizeAttenuation:true,fog:false,depthWrite:false}));scene.add(stars);
 function tick(dt,near=true){
  root.visible=stars.visible=near;
  if(near&&!reduced)globe.rotation.y=(globe.rotation.y+dt*.0079)%(Math.PI*2);
 }
 function dispose(){
  scene.remove(root,stars);meshGeo.dispose();planetMat.dispose();halo.geometry.dispose();halo.material.dispose();starsGeo.dispose();stars.material.dispose();texture?.dispose();
 }
 return {root,globe,halo,stars,tick,dispose};
}
const api={make,mapPath,radius,centre};
host.EdenCommandOrbit=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
