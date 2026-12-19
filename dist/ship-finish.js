/* Original cabin finish textures; generated once without downloaded assets. */
(function(host){
'use strict';
const metallic=Object.freeze({
 steel:Object.freeze({roughness:.43,metalness:.78,envMapIntensity:.35}),
 rail:Object.freeze({roughness:.52,metalness:.66,envMapIntensity:.26}),
 deckSteel:Object.freeze({roughness:.56,metalness:.49,envMapIntensity:.22})
});
function isMetal(kind){return Object.hasOwn(metallic,kind);}
const coatings=Object.freeze({
 mattePolymer:Object.freeze({roughness:.80,metalness:0,bump:.007}),
 shellPolymer:Object.freeze({roughness:.53,metalness:0,bump:.005})
});
function isCoating(kind){return Object.hasOwn(coatings,kind);}

const probeRoom=Object.freeze({
 generic:Object.freeze({cold:'#bed7e5',power:'#e8f7fd',low:'#243940',upper:'#b5d1dd',rear:'#738d9f',task:'#667f89'}),
 medbay:Object.freeze({cold:'#aad4ed',power:'#cde8ff',low:'#252e3d',upper:'#a7bccf',rear:'#777e99',task:'#636785'}),
 lab:Object.freeze({cold:'#accbe4',power:'#d8ebff',low:'#223742',upper:'#bee4f7',rear:'#658390',task:'#617e8c'})
});
function localReflection(T,doc,keep,room,state){
 // These compact indoor presets only approximate fixed cassettes and the
 // strongest local bounce. State variants have separate texture identities
 // so old Three's baked environment cache cannot reuse stale lighting.
 if(typeof T.CubeTexture!=='function')return null;
 const p=probeRoom[room]||probeRoom.generic,changed=state==='lit';
 const palette=[
  ['#182931',p.task,'#293941'],['#1b303a',p.rear,'#243741'],['#6f8b96',p.upper,'#7996a1'],
  ['#09151b',p.low,'#0c1a21'],['#1e2d38',p.rear,'#24323c'],['#1c303b',p.rear,'#263a45']
 ];
 const faces=palette.map(([top,mid,bottom],face)=>{
  const c=doc.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');
  if(!g)return null;
  const wash=g.createLinearGradient(0,0,0,32);wash.addColorStop(0,top);wash.addColorStop(.38,mid);wash.addColorStop(1,bottom);
  g.fillStyle=wash;g.fillRect(0,0,32,32);
  if(face!==3){
   g.fillStyle=face===2?p.power:p.cold;
   if(room==='lab'&&face===2){
    for(let i=0;i<6;i++)g.fillRect(4+i*4,7,2,2);
    g.fillRect(15,13,2,12);
   }else if(room==='medbay'){
    g.fillRect(3,8,7,2);g.fillRect(20,12,8,2);
    g.fillStyle=changed?p.cold:'#7089b0';g.fillRect(6,23,3,2);
   }else{g.fillRect(4,8,7,2);g.fillRect(20,8,8,2);}
   if(changed&&face===1&&room==='lab'){g.fillStyle='#bad6c7';g.fillRect(16,18,8,2);}
   if(changed&&face===4&&room==='medbay'){g.fillStyle='#bbdae3';g.fillRect(12,21,6,2);}
  }
  return c;
 });
 if(faces.some(x=>!x))return null;
 const cube=keep(new T.CubeTexture(faces));cube.name='eden-probe-'+room+'-'+state;cube.encoding=T.sRGBEncoding;cube.needsUpdate=true;
 return cube;
}
// Keep procedural shape positions in full precision. Only quantities already
// bounded by design (unit normals and normalized UVs) use packed attributes.
function compactSurface(T,geometry){
 if(typeof T.BufferAttribute!=='function')return 0;
 let saved=0;
 for(const [name,max,isUV] of [['normal',32767,false],['uv',65535,true]]){
  const a=geometry.getAttribute(name);
  if(!a||Object.prototype.toString.call(a.array)!=='[object Float32Array]'||!a.array.every(v=>Number.isFinite(v)&&v>=(isUV?0:-1.00001)&&v<=1.00001))continue;
  const Type=isUV?Uint16Array:Int16Array,packed=new Type(a.array.length);
  for(let i=0;i<packed.length;i++)packed[i]=Math.round(Math.max(isUV?0:-1,Math.min(1,a.array[i]))*max);
  const buffer=new T.BufferAttribute(packed,a.itemSize,true);
  geometry.setAttribute(name,buffer);saved+=a.array.byteLength-packed.byteLength;
 }
 return saved;
}
function linearData(T,keep,bytes,n,flipY=false){
 const t=keep(new T.DataTexture(bytes,n,n,T.RGBAFormat));t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.anisotropy=4;t.flipY=flipY;t.needsUpdate=true;return t;
}
function normalFromHeight(T,keep,n,height,strength=.62){
 const raw=new Uint8Array(n*n*4);
 // DataTexture has flipY=false; its increasing rows are increasing tangent V.
 // Negate both slopes so white relief never lights as a pit.
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4;
  const dx=(height(x-1,y)-height(x+1,y))*strength,dy=(height(x,y-1)-height(x,y+1))*strength;
  const z=1/Math.hypot(dx,dy,1);
  raw.set([Math.round(128+127*dx*z),Math.round(128+127*dy*z),Math.round(128+127*z),255],i);
 }
 return linearData(T,keep,raw,n);
}
const clampRatio=x=>Math.max(0,Math.min(1,x));
function metalWear(kind,u,v){
 if(kind!=='steel'&&kind!=='rail')return {roughness:0,metalness:0};
 const rail=kind==='rail',x=u,y=v;
 // Soft, local handling bands and sparse directional marks. Keep the two
 // packed channels independent so rubbed bare metal isn't treated as paint.
 const blend=t=>{t=clampRatio(t);return t*t*(3-2*t);};
 const a=Math.hypot((x-(rail?.25:.19))/.22,(y-(rail?.66:.29))/.135);
 const b=Math.hypot((x-(rail?.72:.80))/.25,(y-(rail?.31:.72))/.135);
 const touch=Math.max(blend(1-a),.7*blend(1-b));
 const edge=Math.min(x,y,1-x,1-y);
 const gasketShoulder=Math.max(0,1-Math.abs(edge-.106)/.09);
 const lap=blend(edge*19);
 const grain=.56+.44*Math.sin(x*217+y*83+Math.sin(y*31)*2.1);
 const nick=(.5+.5*Math.cos(y*176-x*23+Math.sin(x*14)))*(.5+.5*Math.sin(x*39+y*7));
 const score=blend((nick-.86)/.13)*(.32+.68*touch);
 const oxide=blend((Math.sin(x*32.1+y*17.9)+Math.cos(y*39.4-x*10.6)-1.22)/.78)*gasketShoulder*lap;
 const rough=lap*(-touch*(rail?37:30)-gasketShoulder*9+score*14+oxide*12+grain*3-1.6);
 const metal=lap*(touch*(rail?7:10)-oxide*19-score*3);
 return {roughness:Math.round(rough)|0,metalness:Math.round(metal)|0};
}
function maps(T,doc,keep,kind='steel'){
 const brushed=isMetal(kind),rubber=kind==='rubber',coated=isCoating(kind);
 const make=()=>{const c=doc.createElement('canvas');c.width=c.height=128;return [c,c.getContext('2d')];};
 const [rough,r]=make(),[height,h]=make(),[metal,m]=make();
 r.fillStyle=rubber?'#dedede':brushed?'#bcbcbc':kind==='mattePolymer'?'#ededed':'#dddddd';r.fillRect(0,0,128,128);
 h.fillStyle='#808080';h.fillRect(0,0,128,128);
 m.fillStyle=brushed?'#e4e4e4':'#171717';m.fillRect(0,0,128,128);
 let seed=kind.length+871;
 const n=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<(coated?420:720);i++){
  const x=n()*128,y=n()*128,d=brushed?3+n()*20:.6+n()*1.8;
  const v=i%3?.055:.10;
  r.fillStyle=i%3?'rgba(0,0,0,.13)':'rgba(255,255,255,.17)';r.fillRect(x,y,d,.65);
  h.fillStyle=i%3?'rgba(0,0,0,'+v+')':'rgba(255,255,255,.12)';h.fillRect(x,y,d,brushed?.44:.68);
  if(brushed&&i%11===0){m.fillStyle='rgba(20,27,25,.07)';m.fillRect(x,y,d,.47);}
 }
 if(coated){
  // Mold seam and subtle polish at contact points. They do not change the mesh.
  h.fillStyle='rgba(16,18,19,.25)';h.fillRect(3,3,121,.7);h.fillRect(3,123,121,.7);
  h.fillRect(3,3,.7,121);h.fillRect(123,3,.7,121);
  h.fillStyle='rgba(246,248,249,.18)';h.fillRect(5,5,118,.55);h.fillRect(5,5,.55,118);
  for(const [x,y] of [[12,15],[116,16],[15,111],[114,112]]){
   const wear=r.createRadialGradient(x,y,0,x,y,8);
   wear.addColorStop(0,'rgba(24,28,30,.19)');wear.addColorStop(1,'rgba(24,28,30,0)');
   r.fillStyle=wear;r.fillRect(x-9,y-9,18,18);
  }
 }
 const texture=c=>{const tex=keep(new T.CanvasTexture(c));tex.anisotropy=4;return tex;};
 // Three uses GREEN for roughness and BLUE for metalness. Both point to
 // one linear GPU texture, and the original albedo remains a separate sRGB input.
 const g=r.getImageData?.(0,0,rough.width,rough.height)?.data;
 const b=m.getImageData?.(0,0,metal.width,metal.height)?.data;
 const packed=new Uint8Array(rough.width*rough.height*4),base=brushed?188:rubber?222:222;
 const bound=(v,min,max)=>Math.max(min,Math.min(max,v));
 const worn=kind==='steel'||kind==='rail';
 for(let i=0;i<packed.length;i+=4){
  const px=i/4;
  const delta=worn?metalWear(kind,(px%128)/127,Math.floor(px/128)/127):null;
  const rough0=g?.[i+1]??base,metal0=b?.[i+2]??(brushed?228:23);
  packed.set([255,worn?bound(rough0+delta.roughness,118,225):rough0,worn?bound(metal0+delta.metalness,162,242):metal0,255],i);
 }
 const channels=linearData(T,keep,packed,rough.width,true);
 const pack={roughnessMap:channels,metalnessMap:channels,bumpScale:coated?coatings[kind].bump:rubber?.021:.008};
 if(brushed){
  const n=64;
  pack.normalMap=normalFromHeight(T,keep,n,(x,y)=>.073*Math.sin(2*Math.PI*y/8+.15*Math.sin(2*Math.PI*x/n))
   +.023*Math.cos(2*Math.PI*y/4)*Math.sin(2*Math.PI*x/32),.75);
 }else pack.bumpMap=texture(height);
 return pack;
}
function satinTile(T,keep){
 const n=64,channels=new Uint8Array(n*n*4);
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const edgeAt=(x,y)=>Math.min(x,y,n-1-x,n-1-y);
 function relief(x,y){
  const inset=clamp(edgeAt(x,y)/3,0,1);
  return inset*.24+Math.sin(y*.62+Math.sin(x*.31)*.30)*.015;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,inset=clamp(edgeAt(x,y)/5,0,1);
  const r=Math.round(230-inset*71+Math.sin(y*.49+x*.09)*3),m=Math.round(120+inset*105);
  channels.set([255,r,m,255],i);
 }

 const packed=linearData(T,keep,channels,n);
 return {roughnessMap:packed,normalMap:normalFromHeight(T,keep,n,relief,.72),metalnessMap:packed,bumpScale:0};
}
function beveledBox(T,w,h,d,r){
 if(![w,h,d,r].every(x=>Number.isFinite(x)&&x>0))return null;
 const inset=Math.min(r,Math.min(w,h,d)*.33),x=w*.5-inset,y=h*.5-inset;
 const shape=new T.Shape();shape.moveTo(-x,-y);shape.lineTo(x,-y);shape.lineTo(x,y);shape.lineTo(-x,y);shape.closePath();
 const depth=d-2*inset;
 const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:inset,bevelThickness:inset,bevelSegments:1,steps:1,curveSegments:1}).translate(0,0,-depth*.5);
 g.computeBoundingBox();panelUV(g,w,h,d);return g;
}
function panelUV(geo,width,height,edge=.105){
 const p=geo?.getAttribute('position'),n=geo?.getAttribute('normal'),uv=geo?.getAttribute('uv');
 if(!p||!n||!uv||![width,height,edge].every(x=>Number.isFinite(x)&&x>0))return false;
 const clamp=x=>Math.min(1,Math.max(0,x));
 for(let k=0;k<p.count;k++){
  const x=p.getX(k),y=p.getY(k),z=p.getZ(k),nx=n.getX(k),ny=n.getY(k),nz=n.getZ(k);
  if(Math.abs(nz)>=.62){
   // Front and back share texel density, with no mirrored labels.
   uv.setXY(k,clamp(.5+(nz<0?-x:x)/width),clamp(.5+y/height));
  }else if(Math.abs(nx)>Math.abs(ny)){
   uv.setXY(k,clamp(.5+y/height),clamp(.5+z/edge));
  }else{
   uv.setXY(k,clamp(.5+x/width),clamp(.5+z/edge));
  }
 }
 uv.needsUpdate=true;return true;
}
function install(T,doc,keep,finishEntries,requestedRoom='generic'){
 const room=Object.hasOwn(probeRoom,requestedRoom)?requestedRoom:'generic';
 const bundles=new Map(),bound=[];
 for(const [m,kind] of finishEntries){
  if(!bundles.has(kind))bundles.set(kind,kind==='deckSteel'?satinTile(T,keep):maps(T,doc,keep,kind));
  const p=bundles.get(kind);
  const profile=metallic[kind],coat=coatings[kind];
  if(profile){
   Object.assign(m,profile);
   m.normalMapType=T.TangentSpaceNormalMap;
   const scale=kind==='deckSteel'?.56:kind==='rail'?.63:.72;
   m.normalScale?.set(scale,scale);
  }
  if(coat){m.roughness=coat.roughness;m.metalness=coat.metalness;}
  bound.push({m,p,profile});m.userData.finish=kind;
 }
 let last=null;
 const probes=new Map(),hasMetal=bound.some(x=>x.profile);
 return function select(quality,majorLight=false){
  const relief=quality!=='low',reflected=['high','ultra','cinema'].includes(quality);
  const state=majorLight&&room!=='generic'?'lit':'standby';
  const marker=relief+':'+reflected+':'+(reflected?state:'');if(marker===last)return;last=marker;
  if(reflected&&hasMetal&&!probes.has(state))probes.set(state,localReflection(T,doc,keep,room,state));
  const roomProbe=probes.get(state)||null;
  for(const {m,p,profile} of bound){
   m.bumpMap=relief?p.bumpMap??null:null;m.normalMap=relief?p.normalMap??null:null;m.roughnessMap=relief?p.roughnessMap:null;m.metalnessMap=relief?p.metalnessMap:null;m.bumpScale=p.bumpScale;
   if(profile)m.envMap=reflected?roomProbe:null;
   m.needsUpdate=true;
  }
 };
}
// Polished traffic bands stay separate from the work/service margins.
const polishing=Object.freeze({
 medbay:Object.freeze({axis:0,inner:1.75,outer:2.72,start:26.87,end:35.62,soft:.49}),
 lab:Object.freeze({axis:0,inner:2.38,outer:3.36,start:17.65,end:25.46,soft:.51})
});
function polishedLane(room,x,z){
 const p=polishing[room];
 if(!p||!Number.isFinite(x)||!Number.isFinite(z))return 0;
 const smooth=(a,b,t)=>{const u=clampRatio((t-a)/(b-a));return u*u*(3-2*u);};
 return (1-smooth(p.inner,p.outer,Math.abs(x-p.axis)))*
  smooth(p.start,p.start+p.soft,z)*(1-smooth(p.end-p.soft,p.end,z));
}
function polishedLaneShader(room,point){
 const p=polishing[room];
 if(!p)return '0.';
 const f=v=>v.toFixed(3);
 return `((1.-smoothstep(${f(p.inner)},${f(p.outer)},abs(${point}.x-${f(p.axis)})))*smoothstep(${f(p.start)},${f(p.start+p.soft)},${point}.z)*(1.-smoothstep(${f(p.end-p.soft)},${f(p.end)},${point}.z)))`;
}
// Seven physical pieces, sharing the receiving room's existing cuboid/material batches.
// Positive depth offsets go into the hull; the collar can never reach into the walkway.
function wallJoin(bounds){
 const {side,x,z,y,width,height,depth}=bounds;
 if(![-1,1].includes(side)||![x,y,z,width,height,depth].every(Number.isFinite)||x<=0||width<.32||height<.28||depth<.03)return [];
 const rim=Math.min(.045,width*.09,height*.12),sideHeight=height-2*rim-.012;
 const piece=(role,off,y0,z0,d,h,w)=>({role,x:side*(x+off+d/2),y:y0,z:z0,d,h,w});
 return [
  piece('field',depth*.46,y,z,depth*.44,height,width),
  ...[-1,1].map(s=>piece('rail',0,y+s*(height-rim)/2,z,depth*.48,rim,width)),
  ...[-1,1].map(s=>piece('post',.004,y,z+s*(width-rim)/2,depth*.45,sideHeight,rim)),
  ...[-1,1].map(s=>piece('splice',.012,y,z+s*(width*.5-rim-.029),depth*.47,rim*.68,.043))
 ];
}
function installWallJoin(box,palette,bounds){
 for(const {role,x,y,z,d,h,w} of wallJoin(bounds))box(palette[role],x,y,z,d,h,w);
}
function floorContact(T,doc,keep,group,spots){
 const c=doc.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d');
 const g=ctx.createRadialGradient(48,48,1,48,48,47);
 g.addColorStop(0,'rgba(3,10,19,.58)');g.addColorStop(.33,'rgba(3,10,19,.39)');g.addColorStop(1,'rgba(3,10,19,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
 const map=keep(new T.CanvasTexture(c));
 const mat=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,
  uniforms:{contactMap:{value:map}},
  vertexShader:`attribute float contactWeight;varying vec2 tile;varying float amount;
   void main(){tile=uv;amount=contactWeight;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D contactMap;varying vec2 tile;varying float amount;
   void main(){vec4 mask=texture2D(contactMap,tile);gl_FragColor=vec4(mask.rgb,mask.a*amount);}`
 }));
 mat.contactTexture=map; // Resource counters include the texture used by the shader.
 const geo=keep(new T.PlaneGeometry(1,1));
 const weights=new Float32Array(spots.map(x=>Math.max(0,Math.min(.78,Number.isFinite(x[4])?x[4]:.55))));
 geo.setAttribute('contactWeight',new T.InstancedBufferAttribute(weights,1));
 const shadow=keep(new T.InstancedMesh(geo,mat,spots.length)),temp=new T.Object3D();
 shadow.name='eden-room-baked-contact';shadow.renderOrder=2;shadow.frustumCulled=false;group.add(shadow);
 for(const [i,[x,z,w,d,_weight,y=.012]] of spots.entries()){temp.position.set(x,y,z);temp.rotation.x=-Math.PI/2;temp.scale.set(w,d,1);temp.updateMatrix();shadow.setMatrixAt(i,temp.matrix);}
 shadow.userData.setWeight=(i,amount)=>{
  if(!Number.isInteger(i)||i<0||i>=spots.length||!Number.isFinite(amount))return;
  const next=Math.max(0,Math.min(.78,amount)),attribute=geo.getAttribute('contactWeight');
  if(Math.abs(attribute.getX(i)-next)<.012)return;
  attribute.setX(i,next);attribute.needsUpdate=true;
 };
 return shadow;
}
function reflectionFloorPoint(eye,fixture,floor){
 if(![eye?.x,eye?.y,eye?.z,fixture?.x,fixture?.y,fixture?.z,floor].every(Number.isFinite)||eye.y<=floor||fixture.y<=floor)return null;
 const t=(eye.y-floor)/(eye.y+fixture.y-2*floor);
 return [eye.x+(fixture.x-eye.x)*t,floor,eye.z+(fixture.z-eye.z)*t];
}
function fixtureMirror(T,keep,root,source,sheet){
 if(!sheet?.material?.uniforms?.reflectionOn||!source?.isInstancedMesh||typeof T.WebGLRenderTarget!=='function')return null;
 const reflected=new T.Scene(),flip=new T.Group();flip.scale.y=-1;flip.position.y=2*sheet.position.y;reflected.add(flip);
 // Reuse the exact fixture transforms/material. No actors, room meshes, or
 // compositing plane are in this scene, so this pass cannot recurse.
 const copy=new T.InstancedMesh(source.geometry,source.material,source.count);
 copy.instanceMatrix.copy(source.instanceMatrix);
 if(source.instanceColor)copy.instanceColor=source.instanceColor.clone();
 copy.frustumCulled=false;flip.add(copy);
 const vp=new T.Matrix4(),oldClear=new T.Color(),origin=new T.Vector3(),forward=new T.Vector3(),previousPos=new T.Vector3(),previousDir=new T.Vector3();
 const uniforms=sheet.material.uniforms;
 uniforms.captured.value=vp;
 let target=null,ready=false,last=-Infinity,aspect=0,focal=0;
 function render(renderer,camera,now,requested){
  const valid=!!(requested&&root.visible&&camera?.isPerspectiveCamera&&camera.position.y>.22
   &&camera.position.z>17.42&&camera.position.z<25.64&&Math.abs(camera.position.x)<6.6
   &&renderer?.getRenderTarget&&renderer.getClearColor&&renderer.getClearAlpha&&renderer.setClearColor);
  const width=requested===384?384:320,height=Math.round(width*9/16);
  const resized=!!target&&(target.width!==width||target.height!==height);
  const was=uniforms.reflectionOn.value>0;uniforms.reflectionOn.value=0;
  if(!valid){ready=false;return false;}
  camera.updateMatrixWorld(true);camera.getWorldPosition(origin);camera.getWorldDirection(forward);
  const shift=previousPos.distanceToSquared(origin),aim=previousDir.dot(forward);
  const mismatch=aspect!==camera.aspect||focal!==camera.projectionMatrix.elements[5]||Math.abs(flip.position.y-2*sheet.position.y)>.00001;
  const needs=(!ready||!was||resized||mismatch||shift>.012**2||aim<.99996);
  if(!needs||ready&&was&&!resized&&!mismatch&&shift<.42**2&&aim>.996&&now-last<32){uniforms.reflectionOn.value=ready?1:0;return ready;}
  if(!target){target=keep(new T.WebGLRenderTarget(width,height,{depthBuffer:false,stencilBuffer:false}));uniforms.reflectedFixtures.value=target.texture;}
  else if(resized)target.setSize(width,height);
  uniforms.reflectionStep?.value.set(1/width,1/height);
  flip.position.y=2*sheet.position.y;
  const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),auto=renderer.autoClear;
  renderer.getClearColor(oldClear);
  try{
   renderer.setRenderTarget(target);renderer.setClearColor(0x000000,0);renderer.autoClear=true;
   renderer.render(reflected,camera);
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   previousPos.copy(origin);previousDir.copy(forward);aspect=camera.aspect;focal=camera.projectionMatrix.elements[5];last=now;
   ready=true;uniforms.reflectionOn.value=1;
  }catch{ready=false;}
  finally{renderer.setRenderTarget(old);renderer.setClearColor(oldClear,alpha);renderer.autoClear=auto;}
  return ready;
 }
 return {render,sheet};
}
// Paint and assembly on the original pressure leaf, with no change to wall,
 // collision hull, door state, opening position, or either room's furniture.
function dressMedicalBulkhead(T,leaf){
 if(!leaf?.isMesh||!T.InstancedMesh)return null;
 const geometry=new T.BoxGeometry(1,1,1),pose=new T.Object3D(),sets={};
 const material={
  enamel:new T.MeshStandardMaterial({color:0xb8c9d3,roughness:.48,metalness:.17}),
  rail:new T.MeshStandardMaterial({color:0x516875,roughness:.36,metalness:.58}),
  seal:new T.MeshStandardMaterial({color:0x202c33,roughness:.88}),
  frost:new T.MeshStandardMaterial({color:0xb3d9ee,roughness:.47,emissive:0x99d1f6,emissiveIntensity:.42})
 };
 const add=(name,...p)=>(sets[name]??=[]).push(p);
 for(const side of [-1,1]){
  const face=side*.144;
  for(const x of [-2.31,0,2.31]){
   add('enamel',x,-.045,face,2.22,2.61,.019);
   for(const y of [-1.23,1.08])add('rail',x,y,side*.158,2.09,.043,.012);
   for(const x1 of [x-.96,x+.96])for(const y of [-1.15,.999])add('seal',x1,y,side*.165,.081,.037,.008);
  }
  for(const x of [-1.155,1.155]){
   add('seal',x,-.05,side*.151,.057,2.57,.013);
   add('rail',x,-.05,side*.16,.024,2.30,.009);
  }
  for(const d of [-1,1]){
   add('rail',d*2.39,.89,side*.165,1.59,.18,.013);
   add('frost',d*2.39,.89,side*.174,1.47,.051,.009);
  }
 }
 const group=new T.Group();group.name='eden-protected-medical-bulkhead-finish';
 // A segmented face seal for the medbay side. All parts stay within the
 // existing .19 m half-depth and inherit the leaf's visible state.
 material.gunmetal=new T.MeshStandardMaterial({color:0x364754,metalness:.61,roughness:.39});
 material.copper=new T.MeshStandardMaterial({color:0xb37c4d,metalness:.53,roughness:.48});
 material.signal=new T.MeshBasicMaterial({color:0xf6ad61,toneMapped:false});
 add('seal',0,0,.146,7.09,3.29,.01);
 add('gunmetal',0,-.06,.156,6.73,2.73,.006);
 for(const e of [-1,1]){
  add('rail',e*3.4,0,.162,.175,3.24,.014);
  add('rail',0,e*1.51,.16,6.63,.15,.016);
  for(let i=-5;i<=5;i++)add('gunmetal',i*.568,e*1.51,.171,.067,.178,.013);
 }
 add('seal',0,-.06,.162,3.10,2.68,.008);
 for(const e of [-1,1]){
  add('rail',e*.737,-.051,.167,1.422,2.58,.007);
  add('gunmetal',e*.724,-.051,.172,1.32,2.43,.006);
  add('copper',e*.052,-.05,.176,.028,2.52,.004);
  add('seal',e*2.42,-.23,.162,1.56,1.93,.006);
  for(const q of [-1,1]){
   add('rail',e*2.42,q*.60-.23,.169,1.52,.135,.009,-q*e*.326);
   add('copper',e*2.42,q*.60-.23,.175,1.27,.022,.005,-q*e*.326);
   add('seal',e*1.17,q*1.035-.05,.177,.69,.28,.006,-q*e*.785);
   add('rail',e*1.17,q*1.035-.05,.182,.66,.083,.004,-q*e*.785);
  }
  for(let j=0;j<8;j++)add('gunmetal',e*(1.93+j*.14),-.23,.168,.074,.49,.009,-e*.23);
  for(let j=0;j<3;j++){
   const y=.45-j*.66;
   add('rail',e*1.548,y,.175,.38,.271,.01);
   add('seal',e*1.548,y,.181,.25,.129,.006);
   add('signal',e*1.548,y,.186,.129,.036,.004);
  }
 }
 const ring14=new T.CylinderGeometry(1,1,1,32);
 for(const [j,[r,z,key]] of [[.78,.177,'seal'],[.694,.180,'rail'],[.56,.183,'gunmetal'],[.315,.186,'seal'],[.24,.188,'copper']].entries()){
  const wheel=new T.Mesh(ring14,material[key]);wheel.rotation.x=Math.PI/2;
  wheel.scale.set(r,.003,r);wheel.position.set(0,-.11,z);
  wheel.name='eden-lock-'+j;group.add(wheel);
 }
 for(let j=0;j<24;j++){
  const t=j*Math.PI/12,x=Math.cos(t),y=Math.sin(t);
  add(j%3?'rail':'copper',x*.681,y*.681-.11,.184,.167,.098,.004,t);
  add(j%6===0?'signal':'frost',x*.514,y*.514-.11,.186,.024,.098,.003,t);
 }
 for(const [key,parts] of Object.entries(sets)){
  const batch=new T.InstancedMesh(geometry,material[key],parts.length);batch.name='eden-bulkhead-'+key;
  for(const [i,[x,y,z,w,h,d,angle=0]] of parts.entries()){
   pose.position.set(x,y,z);pose.rotation.z=angle;pose.scale.set(w,h,d);pose.updateMatrix();batch.setMatrixAt(i,pose.matrix);
  }
  group.add(batch);
 }
 leaf.add(group);
 return {group,dispose(){leaf.remove(group);geometry.dispose();ring14.dispose();for(const m of Object.values(material))m.dispose();}};
}
host.EdenShipFinish={dressMedicalBulkhead,install,floorContact,metallic,coatings,satinTile,normalFromHeight,panelUV,beveledBox,wallJoin,installWallJoin,metalWear,polishedLane,polishedLaneShader,fixtureMirror,reflectionFloorPoint,compactSurface};
if(typeof module==='object'&&module.exports)module.exports=host.EdenShipFinish;
})(typeof window==='undefined'?globalThis:window);
