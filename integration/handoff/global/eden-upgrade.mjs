/** EDEN integration kit. Pass the game's own THREE namespace (r128 or newer).
 * No globals, network requests or automatic mutation of the current scene.
 */
const clamp = (n,a,b)=>Math.max(a,Math.min(b,n));
export const QUALITY = Object.freeze({low:{dpr:1,tex:256,shadows:false,shadowSize:512},balanced:{dpr:1.5,tex:512,shadows:true,shadowSize:1024},high:{dpr:2,tex:1024,shadows:true,shadowSize:2048}});
export function configureRenderer(THREE,renderer,quality='balanced') {
  const q=QUALITY[quality]||QUALITY.balanced;
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,q.dpr));
  renderer.shadowMap.enabled=q.shadows;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.02;
  if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace=THREE.SRGBColorSpace;
  else if ('outputEncoding' in renderer) renderer.outputEncoding=THREE.sRGBEncoding;
  return q;
}
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const patterns={
  steel:{base:[93,105,111],metal:.85,rough:.37,lines:true},
  darkSteel:{base:[43,48,53],metal:.75,rough:.48,lines:true},
  ceramic:{base:[204,211,214],metal:.08,rough:.31,lines:true},
  concrete:{base:[87,85,83],metal:0,rough:.92,lines:false},
  asphalt:{base:[38,39,40],metal:0,rough:.95,lines:false},
  armor:{base:[48,59,63],metal:.64,rough:.44,lines:true}
};
export function createMaterials(THREE,{quality='balanced',seed=2089}={}){
  const size=(QUALITY[quality]||QUALITY.balanced).tex, mats={};
  function canvas(){const c=document.createElement('canvas');c.width=c.height=size;return c;}
  function texture(c,color=false){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(color){if('colorSpace'in t&&THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;else t.encoding=THREE.sRGBEncoding;}return t;}
  for(const [i,[name,p]] of Object.entries(Object.entries(patterns))){
    const rand=random(seed+Number(i)*713), albedo=canvas(), bump=canvas(), rough=canvas();
    const a=albedo.getContext('2d'), b=bump.getContext('2d'), r=rough.getContext('2d');
    const ai=a.createImageData(size,size), bi=b.createImageData(size,size), ri=r.createImageData(size,size);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const k=(y*size+x)*4, grain=(rand()-.5)*(p.lines?13:37), wave=2.5*Math.sin(x/19)*Math.cos(y/23), val=clamp(128+grain*1.5+wave,0,255);
      for(let j=0;j<3;j++){ai.data[k+j]=clamp(p.base[j]+grain+wave,0,255);bi.data[k+j]=val;ri.data[k+j]=clamp(p.rough*255+grain*.9,0,255);}
      ai.data[k+3]=bi.data[k+3]=ri.data[k+3]=255;
    }
    a.putImageData(ai,0,0);b.putImageData(bi,0,0);r.putImageData(ri,0,0);
    if(p.lines){const s=size/512;
      // Tile seams at texture boundaries, inset bolts and machined panel grooves.
      for(const ctx of [a,b]){ctx.strokeStyle=ctx===a?'rgba(0,0,0,.55)':'#454545';ctx.lineWidth=3*s;ctx.strokeRect(0,0,size,size);ctx.strokeRect(9*s,9*s,size-18*s,size-18*s);}
      for(const x of [.045,.955])for(const y of [.045,.955]){
        a.fillStyle='#373c3e';b.fillStyle='#555';for(const c of [a,b]){c.beginPath();c.arc(x*size,y*size,5*s,0,Math.PI*2);c.fill();}a.strokeStyle='#a6b0b3';a.lineWidth=s;a.beginPath();a.moveTo(x*size-3*s,y*size);a.lineTo(x*size+3*s,y*size);a.stroke();
      }
      for(let k=0;k<60;k++){let x=rand()*size,y=rand()*size;a.strokeStyle='rgba(220,228,230,.10)';a.lineWidth=s;a.beginPath();a.moveTo(x,y);a.lineTo(x+rand()*45*s,y+rand()*2*s);a.stroke();}
    }
    mats[name]=new THREE.MeshStandardMaterial({map:texture(albedo,true),bumpMap:texture(bump),bumpScale:p.lines?.025:.055,roughnessMap:texture(rough),roughness:1,metalness:p.metal});
  }
  mats.glass=new THREE.MeshPhysicalMaterial({color:0x9ac9dc,roughness:.13,metalness:.1,transparent:true,opacity:.32,depthWrite:false});
  mats.warning=new THREE.MeshStandardMaterial({color:0x8e1a11,emissive:0xff331a,emissiveIntensity:1.5,roughness:.4});
  mats.labLight=new THREE.MeshStandardMaterial({color:0xe5faff,emissive:0xc8f2ff,emissiveIntensity:1.2,roughness:.3});
  return {materials:mats,dispose(){for(const m of Object.values(mats)){for(const k of ['map','bumpMap','roughnessMap'])m[k]?.dispose();m.dispose();}}};
}
export function addZoneLighting(THREE,scene,{zone='lab',quality='balanced',center=[0,0,0],extent=12}={}){
  const q=QUALITY[quality]||QUALITY.balanced, lab=zone==='lab';
  const group=new THREE.Group();group.name='EDEN-zone-lighting';group.position.set(...center);
  const sky=new THREE.HemisphereLight(lab?0xe4f7ff:0x7895c7,lab?0x87939b:0x302019,lab?1.15:.48);group.add(sky);
  const key=new THREE.DirectionalLight(lab?0xfff7e8:0xc2d5ff,lab?1.65:1.8);key.position.set(6,10,4);key.castShadow=q.shadows;
  key.shadow.mapSize.set(q.shadowSize,q.shadowSize);Object.assign(key.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.5,far:40});key.shadow.bias=-.0003;key.shadow.normalBias=.035;key.shadow.camera.updateProjectionMatrix();group.add(key,key.target);
  const fill=new THREE.PointLight(lab?0x8dcfff:0xff4b25,lab?.7:1.5,16,2);fill.position.set(-5,3,-6);group.add(fill);
  scene.add(group);return {group,dispose(){scene.remove(group);key.shadow.map?.dispose();}};
}
// X = right, forward = forward. Three.js camera local forward is -Z.
export function radialDeadzone(x,y,dead=.18){const d=Math.hypot(x,y);dead=clamp(dead,0,.95);if(d<=dead||!Number.isFinite(d))return [0,0];const strength=(Math.min(d,1)-dead)/(1-dead);return [x/d*strength,y/d*strength];}
export function movementXZ(right,forward,yaw,speed,dt){const d=Math.max(1,Math.hypot(right,forward));right/=d;forward/=d;const s=Math.sin(yaw),c=Math.cos(yaw);return [(right*c-forward*s)*speed*dt,(-right*s-forward*c)*speed*dt];}
export function readGamepad(pad,{deadzone=.18,swap=false}={}){if(!pad)return null;const ax=pad.axes||[],b=pad.buttons||[];const left=radialDeadzone(ax[0]||0,ax[1]||0,deadzone),right=radialDeadzone(ax[2]||0,ax[3]||0,deadzone),m=swap?right:left,l=swap?left:right;return {right:m[0],forward:-m[1],lookX:l[0],lookY:l[1],fire:(b[7]?.value||0)>.2,aim:(b[6]?.value||0)>.2,use:!!b[0]?.pressed,sprint:!!b[10]?.pressed,swapWeapon:!!b[3]?.pressed,map:!!b[8]?.pressed,pause:!!b[9]?.pressed};}
// Supply only explicit solid objects (walls, crates etc.), never floor or entire level.
export function boundsOf(THREE,objects){return objects.map(o=>{o.updateWorldMatrix(true,true);return {object:o,box:new THREE.Box3().setFromObject(o)};}).filter(v=>!v.box.isEmpty());}
function overlaps(a,b,t){return Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x)>t&&Math.min(a.max.y,b.max.y)-Math.max(a.min.y,b.min.y)>t&&Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z)>t;}
export function auditOverlaps(THREE,objects,{tolerance=.04,allow=(a,b)=>false}={}){const v=boundsOf(THREE,objects),hits=[];for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){const a=v[i],b=v[j];if(!allow(a.object,b.object)&&overlaps(a.box,b.box,tolerance))hits.push({a:a.object.name||a.object.uuid,b:b.object.name||b.object.uuid,objects:[a.object,b.object]});}return hits;}
// Swept small steps prevent tunnelling. Separating axes permits sliding along walls.
export function moveWithCollision(THREE,position,dx,dz,solids,{radius=.32,height=1.7}={}){
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/Math.max(.05,radius*.5))); const box=new THREE.Box3();
 const blocked=(x,z)=>{box.min.set(x-radius,position.y-height+.03,z-radius);box.max.set(x+radius,position.y+.15,z+radius);return solids.some(s=>overlaps(box,s.box||s,.001));};
 for(let i=0;i<steps;i++){const x=position.x+dx/steps,z=position.z+dz/steps;if(!blocked(x,position.z))position.x=x;if(!blocked(position.x,z))position.z=z;}return position;
}
// Real audio clips have priority. System TTS is an optional fallback, never a claim of recorded voice.
export function createDialogue({clips={},voices={},subtitle=()=>{},volume=.8,tts=true}={}){
 let audio=null,active=0;
 const stop=()=>{active++;if(audio){audio.pause();audio=null;}globalThis.speechSynthesis?.cancel();};
 async function say({id,actor='assistant',text}){stop();const token=active;subtitle(actor,text);const src=clips[id];if(src&&typeof Audio!=='undefined'){try{audio=new Audio(src);audio.volume=clamp(volume,0,1);await audio.play();return 'recorded';}catch{audio=null;if(token!==active)return 'cancelled';}}
   if(!tts||!globalThis.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined')return 'subtitles';
   const synth=globalThis.speechSynthesis,list=synth.getVoices();let voice=list.find(v=>v.name===voices[actor]);if(!voice)voice=list.find(v=>v.lang?.toLowerCase().startsWith('ru'));const u=new SpeechSynthesisUtterance(text);u.lang='ru-RU';if(voice)u.voice=voice;u.rate=actor==='commander'?.85:.98;u.pitch=actor==='commander'?.72:1.08;u.volume=clamp(volume,0,1);synth.speak(u);return 'tts';
 }
 return {say,stop,availableVoices:()=>globalThis.speechSynthesis?.getVoices()||[]};
}
