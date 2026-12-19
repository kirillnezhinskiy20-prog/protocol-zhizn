/* Original «Эдем» outer airlock. Artwork follows the story state; it never operates the door. */
(function(host){
'use strict';
function build(T,scene,doc,{still=false,registerLight}={}){
 const root=new T.Group();root.name='eden-room03-airlock';scene.add(root);
 const tracked=[],hold=o=>(tracked.push(o),o),box=hold(new T.BoxGeometry(1,1,1)),plane=hold(new T.PlaneGeometry(1,1));
 const tube=hold(new T.CylinderGeometry(1,1,1,16)),nose=hold(new T.CylinderGeometry(.72,1,1,12)),ringGeo=hold(new T.TorusGeometry(.79,.055,8,40));
 function mat(color,roughness=.62,metalness=.16,glow=0){return hold(new T.MeshStandardMaterial({color,roughness,metalness,emissive:color,emissiveIntensity:glow}));}
 const metal=mat(0x68757e,.46,.53),paint=mat(0x4b403b,.57,.29),coal=mat(0x1f242e,.82,.25),black=mat(0x101922,.8),guard=mat(0x8c5a39,.53,.49),warm=mat(0xdf955c,.47,.24,.89),ice=mat(0x74aebd,.49,.16,.62);
 const worn=mat(0x9b8b76,.66,.3);
 const lampStatus=mat(0xbc6656,.45,.18,.84);
 const groups=new Map(),dummy=new T.Object3D();
 function inst(geo,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const key=geo.id+':'+m.id;if(!groups.has(key))groups.set(key,{geo,m,at:[]});groups.get(key).at.push([x,y,z,w,h,d,rx,ry,rz]);
 }
 const B=(m,...p)=>inst(box,m,...p);
 function mesh(name,g,m,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.name=name;root.add(o);return o;
 }
 const cv=(w,h=w)=>{const a=doc.createElement('canvas');a.width=w;a.height=h;return a;};
 const tex=(a,gamma=true)=>{const t=hold(new T.CanvasTexture(a));if(gamma)t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;};
 const scratches=cv(320),height=cv(320),c=scratches.getContext('2d'),b=height.getContext('2d');
 let seed=2405;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 c.fillStyle='#514c43';c.fillRect(0,0,320,320);b.fillStyle='#888';b.fillRect(0,0,320,320);
 for(let i=0;i<8000;i++){
  const x=rng()*320,y=rng()*320,l=1+rng()*9;
  c.fillStyle=i%3?'#b6b69929':'#211d2090';c.fillRect(x,y,l,i%6===0?1.4:.6);
  b.fillStyle=i%3?'#9c9c9c':'#696969';b.fillRect(x,y,l,.6);
 }
 for(let y=20;y<320;y+=26)for(let x=17;x<320;x+=35){
  c.fillStyle='#322d29';c.fillRect(x,y,21,3);c.fillStyle='#8a8070';c.fillRect(x,y+3,20,1);
  b.fillStyle='#555';b.fillRect(x,y,21,3);
 }
 c.strokeStyle='#242830';c.lineWidth=6;c.strokeRect(3,3,314,314);
 const floorTex=tex(scratches),heightTex=tex(height,false);
 worn.map=floorTex;
 for(const x of [-6.3,-2.1,2.1,6.3])for(const z of [12.95,14.63,16.30]){
  mesh('airlock-grip-panel',plane,worn,x,.006,z,4.19,1.66,1,-Math.PI/2);
 }
 for(const side of [-1,1]){
  const x=side*7.58;
  B(coal,x,1.62,14.6,.56,3.24,3.03);
  B(metal,x-side*.31,1.41,14.57,.13,1.95,2.69);
  B(black,x-side*.39,2.13,14.62,.07,.40,2.32);
  for(let i=0;i<11;i++)B(metal,x-side*.426,2.137,13.72+i*.172,.059,.229,.091,0,0,side*.31);
  for(const z of [13.43,14.55,15.67]){
   B(coal,x-side*.41,1.17,z,.17,1.24,.25);
   B(guard,x-side*.51,.76,z,.074,.41,.25);
   inst(tube,metal,x-side*.47,.82,z+.34,.107,1.34,.107);
   inst(nose,guard,x-side*.47,1.55,z+.34,.14,.17,.14);
   B(side<0?ice:warm,x-side*.50,1.65,z+.35,.067,.052,.13);
  }
  for(const z of [13.5,15.15,16.43]){
   B(black,side*3.22,3.53,z,4.5,.28,.55);
   B(metal,side*3.22,3.371,z,4.38,.053,.47);
   B(side<0?ice:warm,side*3.02,3.329,z,3.52,.036,.25);
  }
  for(const z of [13.38,14.9,16.48]){
   B(black,side*2.31,.023,z,.13,.037,1.32);
   B(side<0?ice:warm,side*2.31,.049,z,.06,.018,1.13);
  }
 }
 const ductMat=hold(worn.clone());ductMat.color.setHex(0x60564b);
 const gauges=[];
 for(const [side,z] of [[-1,13.98],[1,13.98]]){
  const x=side*4.3;
  B(black,x,1.70,z-.31,1.36,2.37,.56);
  mesh('airlock-manifold-plate',plane,ductMat,x,1.75,z+.02,1.23,2.13);
  mesh('airlock-gauge-ring',ringGeo,metal,x,2.13,z+.043,.52,.52,.52);
  const darkDial=hold(new T.CircleGeometry(.348,36));
  mesh('airlock-gauge-face',darkDial,coal,x,2.13,z+.049);
  for(let i=0;i<9;i++){
   const k=-2.28+i*.57;
   B(i<3?guard:ice,x+Math.cos(k)*.252,2.13+Math.sin(k)*.252,z+.063,.058,.025,.017,0,0,k);
  }
  const hand=new T.Group();hand.name='airlock-gauge-pointer';hand.position.set(x,2.13,z+.071);root.add(hand);
  const needle=new T.Mesh(box,warm);needle.scale.set(.025,.204,.016);needle.position.y=.093;hand.add(needle);
  gauges.push(hand);
  B(lampStatus,x,1.37,z+.08,.71,.10,.055);
 }
 const label=cv(640,160),lc=label.getContext('2d'),screenTex=tex(label),screenMat=hold(new T.MeshBasicMaterial({map:screenTex,toneMapped:false}));
 host.EdenScreenMotion?.apply(screenMat);
 mesh('airlock-telemetry',plane,screenMat,0,2.845,12.82,2.11,.527,1);
 const hazeMat=hold(new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{amount:{value:0},clock:{value:0}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;uniform float amount;uniform float clock;void main(){
   vec2 q=(u-.5)*vec2(1.,1.25);float s=pow(max(0.,1.-length(q)*2.),1.8);
   float detail=.65+.25*sin(u.x*19.+sin(u.y*19.)+clock*.64);
   gl_FragColor=vec4(.58,.39,.27,amount*s*detail);
  }`}));
 const vapor=mesh('airlock-floor-vapor',plane,hazeMat,0,.33,12.83,5.5,.80,1,0,.14);
 const spillMat=hold(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{enable:{value:0}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;uniform float enable;void main(){
   float x=1.-smoothstep(.15,.5,abs(u.x-.5));float y=sin(u.y*3.1416)*(.4+.6*u.y);
   gl_FragColor=vec4(.40,.57,.69,enable*x*y*.21);
  }`}));
 mesh('airlock-outside-light',plane,spillMat,0,.016,13.36,4.65,3.40,1,-Math.PI/2);
 for(const {geo,m,at} of groups.values()){
  const o=hold(new T.InstancedMesh(geo,m,at.length));o.frustumCulled=false;root.add(o);
  at.forEach(([x,y,z,w,h,d,a,b,r],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(a,b,r);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);});
 }
 registerLight?.(-4.2,2.65,14.75,0x78accd,.98,5.2);registerLight?.(4.12,2.82,14.41,0xdc8b58,1.21,5.4);
 const stages=['КОНТУР ЗАКРЫТ','ГОТОВ К ВЫХОДУ','ШЛЮЗ ОТКРЫТ'];
 let cached=-1,preset=null;
 function tick(now,q,camera,wake){
  root.visible=!camera||camera.position.z>8.5&&camera.position.z<22.5;
  if(preset!==q){preset=q;worn.bumpMap=q==='low'?null:heightTex;worn.bumpScale=q==='high'?.042:.027;worn.needsUpdate=true;vapor.visible=q!=='low'&&!still;}
  if(!root.visible)return;
  const stage=wake>=5?2:wake===4?1:0;
  if(stage!==cached){
   cached=stage;const hex=[0xc76e58,0xddaa63,0x80cfbd][stage];
   lampStatus.color.setHex(hex);lampStatus.emissive.copy(lampStatus.color);
   lc.fillStyle='#101518';lc.fillRect(0,0,640,160);lc.fillStyle='#d7c2a5';lc.font='600 23px monospace';lc.fillText('ЭДЕМ / ВЫХОД 03',32,47);
   lc.fillStyle=['#e78e73','#f3c687','#92e1d1'][stage];lc.fillRect(14,17,8,124);lc.font='bold 36px monospace';lc.fillText(stages[stage],30,113);screenTex.needsUpdate=true;
  }
  gauges.forEach((m,i)=>{m.rotation.z=[1.47,.36,-1.26][stage]+(still?0:Math.sin(now*.0018+i)*.025);});
  hazeMat.uniforms.amount.value=(stage===2?.31:.11)*(q==='high'?1:.62);
  hazeMat.uniforms.clock.value=still?0:now*.001;spillMat.uniforms.enable.value=stage===2?1:0;
 }
 tick(0,'medium',null,0);
 return {root,tick,dispose(){scene.remove(root);for(const x of tracked)x.dispose?.();}};
}
host.EdenAirlockArt={build};
})(window);
