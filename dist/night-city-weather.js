/* Rain and reflected light decals for the fictional district. Avoid a second render pass on phones. */
(function(host){
'use strict';
function mount(T,scene,R,doc,{low=false,reduced=false,seed=992321}={}){
 let state=seed|0;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)|0;return(state>>>0)/4294967296};
 const count=low?86:188,amount=new Float32Array(count*6),speeds=[];
 for(let i=0;i<count;i++){
  const k=i*6;amount[k]=(rand()-.5)*27.2;amount[k+1]=rand()*12.2+.22;amount[k+2]=(rand()-.5)*28.3;
  speeds.push({speed:5.5+rand()*5.0,len:.14+rand()*.28,drift:.38+rand()*.71});
 }
 const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(amount,3));
 const rainMat=new T.LineBasicMaterial({color:0x84b7e0,transparent:true,opacity:.27,blending:T.AdditiveBlending,depthWrite:false});
 const rain=new T.LineSegments(rainGeo,rainMat);rain.frustumCulled=false;scene.add(rain);
 const residents=new T.Group();residents.name='city wet asphalt decals';scene.add(residents);
 const tex=[];
 function gradient(kind){
  if(!doc?.createElement)return null;const el=doc.createElement('canvas');el.width=72;el.height=144;
  const c=el.getContext('2d');if(!c)return null;
  let col=kind===0?'94c3e9':kind===1?'6bd5d0':'e0a486';
  const g=c.createRadialGradient(36,72,8,36,72,74);
  g.addColorStop(0,'#'+col+'ba');g.addColorStop(.31,'#'+col+'7e');g.addColorStop(.71,'#'+col+'20');g.addColorStop(1,'#'+col+'00');
  c.fillStyle=g;c.fillRect(0,0,72,144);
  for(let n=0;n<56;n++){
   c.fillStyle=n%4===0?'#14263a47':'#b8daed2b';c.fillRect(13+rand()*41,rand()*144,1+rand()*29,1+rand()*1.7);
  }
  const o=new T.CanvasTexture(el);o.encoding=T.sRGBEncoding;tex.push(o);return o;
 }
 const pane=new T.PlaneGeometry(1,1),tints=[0x8db8ec,0x68dccc,0xd7b08d];
 const reflection=tints.map((n,i)=>new T.MeshBasicMaterial({color:n,map:gradient(i),transparent:true,opacity:.28,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 const matrix=new T.Object3D();
 const active=[];
 for(let j=0;j<3;j++){
  const transforms=[];
  for(const road of R.roads){
   let i=0;for(let p=road.from+1.6;p<road.until-.75;p+=3.1+rand()*3.0){
    i++;
    if((i+j)%3!==0||low&&i%5===1)continue;
    const s=i%2?1:-1,delta=s*(road.width*.21+rand()*road.width*.14);
    const x=road.axis==='z'?road.at+delta:p,z=road.axis==='z'?p:road.at+delta;
    if(!R.pass(x,z,.21)||R.terrain(x,z)>.09)continue;
    transforms.push([x,z,.88+rand()*2.9,1.58+rand()*4.6,road.axis==='z'?0:Math.PI*.5]);
   }
  }
  const u=new T.InstancedMesh(pane,reflection[j],transforms.length);u.frustumCulled=false;
  for(let i=0;i<transforms.length;i++){
   const [x,z,w,d,a]=transforms[i];matrix.position.set(x,.031,z);matrix.rotation.set(-Math.PI/2,0,a);
   matrix.scale.set(w,d,1);matrix.updateMatrix();u.setMatrixAt(i,matrix.matrix);
  }
  residents.add(u);active.push(u);
 }
 function tick(dt,player,time=0,inside=false){
  rain.visible=!inside&&!reduced;
  if(rain.visible){
   rain.position.set(Math.floor(player.x/5)*5,player.y-1.42,Math.floor(player.z/5)*5);
   for(let i=0;i<count;i++){
    const k=i*6,{speed:s,len,drift}=speeds[i];amount[k]+=.34*dt*drift;amount[k+1]-=s*dt;amount[k+2]+=.51*dt*drift;
    if(amount[k+1]<.04){amount[k]=(rand()-.5)*27;amount[k+1]=9.6+rand()*3;amount[k+2]=(rand()-.5)*28.1;}
    amount[k+3]=amount[k]+.071*drift;amount[k+4]=amount[k+1]-len;amount[k+5]=amount[k+2]+.086*drift;
   }
   rainGeo.attributes.position.needsUpdate=true;
  }
  for(const [i,m] of reflection.entries())m.opacity=reduced?.26:.27+.033*Math.sin(time*(.31+i*.09)+i);
 }
 function dispose(){scene.remove(rain,residents);rainMat.dispose();rainGeo.dispose();pane.dispose();reflection.forEach(m=>m.dispose());tex.forEach(o=>o.dispose());}
 return {rain,residents,tick,dispose,count,decals:active.reduce((a,b)=>a+b.count,0)};
}
const api={mount};
host.EdenNightCityWeather=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
