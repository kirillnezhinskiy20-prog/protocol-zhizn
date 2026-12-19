/* Quarantine street: original modular props and one painted sky dome. */
(function(host){
 'use strict';
 function makeSky(T){
  const c=host.document.createElement('canvas');c.width=1024;c.height=512;const p=c.getContext('2d');
  const g=p.createLinearGradient(0,0,0,512);
  for(const [at,color] of [[0,'#090e1f'],[.25,'#14223e'],[.39,'#35465c'],[.49,'#6c5964'],[.58,'#443440'],[.71,'#111a22'],[1,'#0c1820']])g.addColorStop(at,color);
  p.fillStyle=g;p.fillRect(0,0,1024,512);
  const x=347,y=178,r=9.5;
  const halo=p.createRadialGradient(x,y,0,x,y,97);halo.addColorStop(0,'rgba(226,201,178,.69)');halo.addColorStop(.21,'rgba(215,190,175,.22)');halo.addColorStop(1,'rgba(215,190,175,0)');
  p.fillStyle=halo;p.fillRect(x-97,y-97,194,194);p.fillStyle='#efe0ce';p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill();
  let seed=381;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
  for(let i=0;i<195;i++){const X=random()*1024,Y=37+random()*139,a=random()*.48;
   p.fillStyle='rgba(185,205,222,'+a.toFixed(2)+')';p.fillRect(X,Y,i%18?1:1.75,i%18?1:1.75);
  }
  for(let i=0;i<390;i++){
   const X=random()*1120-48,Y=146+random()*144,w=18+random()*38,h=5+random()*8;
   p.save();p.translate(X,Y);p.scale(1,h/w);
   const v=p.createRadialGradient(0,0,0,0,0,w);
   v.addColorStop(0,i%5?'rgba(26,35,54,.072)':'rgba(181,140,126,.055)');v.addColorStop(1,'rgba(60,66,79,0)');
   p.fillStyle=v;p.fillRect(-w,-w,w*2,w*2);p.restore();
  }
  // The blue horizon is punctured by a faint warm haze behind a distant skyline.
  for(const [x0,y0,r,col] of [[214,249,128,'145,65,48'],[686,262,152,'70,102,151'],[942,240,103,'132,74,68']]){
   const d=p.createRadialGradient(x0,y0,0,x0,y0,r);
   d.addColorStop(0,'rgba('+col+',.32)');d.addColorStop(1,'rgba('+col+',0)');p.fillStyle=d;p.fillRect(x0-r,y0-r,r*2,r*2);
  }
  for(let i=0;i<55;i++){
   const x=i*18.9,y=253+(i*23)%33,h=12+(i*37)%42,w=10+(i*8)%12;
   p.fillStyle=i%4?'#121a29':'#1d2437';p.fillRect(x,y,w,h);p.fillRect(x+w*.33,y-4,w*.22,12);
   if(i%3===0){p.fillStyle='#617098';p.fillRect(x+3,y+8,1.2,1.4);}
  }
  const image=new T.CanvasTexture(c);image.encoding=T.sRGBEncoding;return image;
 }
 function build(T,scene,{still=false}={}){
  const root=new T.Group();root.name='Quarantine street set';scene.add(root);
  const geometries=[],materials=[],textures=[],parts={},pose=new T.Object3D();
  const surface=(color,metalness=0,roughness=.8,emissive=0)=>{
   const m=new T.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity:emissive});materials.push(m);return m;
  };
  const paint={
   stone:surface(0x677178,.06,.93), dark:surface(0x1b262f,.34,.68), glass:surface(0x283c53,.47,.28),
   iron:surface(0x556472,.51,.5), rust:surface(0x7d4230,.22,.78), ceramic:surface(0x89949a,.18,.7),
   amber:surface(0xf19c55,.14,.40,.65), cyan:surface(0x82c9cc,.17,.36,.83), grid:surface(0xffc270,.13,.34,.55),
  };
  function piece(key,x,y,z,w,h,d,yaw=0,tilt=0){(parts[key]??=[]).push([x,y,z,w,h,d,yaw,tilt]);}
  const brick=new T.BoxGeometry(1,1,1);geometries.push(brick);
  for(let i=0;i<5;i++){
   const z=-16-i*5.25,h=6+(i*7%8);
   for(const side of [-1,1]){
    const x=side*(10+(i%2)*4);
    // Recessed floor ribbons, exposed pillars and staggered roof machinery.
    const tx=x-side*3.53;
    piece('iron',tx,h*.48,z-1.6,.18,h*.96,.17);piece('iron',tx,h*.48,z+1.6,.18,h*.96,.17);
    piece('stone',x,h+.07,z,6.94,.18,4.14);piece('dark',x+side*.9,h+.42,z+.35,2.4,.74,1.43);
    piece('iron',x+side*.9,h+.85,z+.35,.09,1,.05);piece(i%3?'dark':'amber',x+side*.9,h+1.38,z+.35,.12,.1,.11);
    for(let n=0;n<Math.floor((h-1.35)/.97);n++){
     const y=1.48+n*.97;
     for(let k=0;k<4;k++){
      const dz=z-1.2+k*.77, state=(i*17+n*23+k*11+(side>0?7:0))%23;
      piece('iron',tx,y,dz,.085,.51,.68);
      piece(state===4||state===12?'amber':state===7?'cyan':'glass',tx-side*.056,y,dz,.039,.41,.54);
     }
    }
    piece('stone',side*6.2,.03,z,1.88,.16,4.75);
    piece('iron',side*5.24,.08,z,.13,.18,4.75);
    for(let n=0;n<3;n++)piece('dark',side*6.2,.114,z-1.5+n*1.52,1.74,.01,.031);
   }
  }
  // Wayfinding posts are placed outside the main jogging lane.
  for(const [x,z,facing] of [[-5.3,-17,1],[5.3,-25,-1],[-5.3,-35,1]]){
   piece('dark',x,1.52,z,.19,3.04,.18);
   piece('iron',x,3.05,z,.22,.26,.23);
   piece('iron',x+facing*.65,3.12,z,1.35,.17,.19);
   piece('dark',x+facing*1.32,3.09,z,.27,.25,.35);
   piece('grid',x+facing*1.32,2.952,z,.23,.022,.28);
  }
  // A stopped fictional service crawler. It doesn't intrude on the collision route.
  const car=5.96,zc=-22.25;
  piece('dark',car,.36,zc,1.83,.41,3.65,0,-.02);
  piece('rust',car,.75,zc,1.70,.57,3.33);
  piece('ceramic',car,1.06,zc-.46,1.63,.18,1.91);
  piece('glass',car,1.26,zc-.49,1.44,.34,1.45);
  piece('rust',car,1.48,zc-.48,1.55,.14,1.58);
  piece('iron',car,.61,zc+1.71,1.81,.18,.19);
  for(const dx of [-.63,.63]){
   piece('amber',car+dx,.83,zc+1.69,.29,.12,.06);
   piece('cyan',car+dx,1.50,zc-.49,.13,.078,.52);
   for(const dz of [-1.04,1.05])piece('dark',car+dx*1.37,.30,zc+dz,.26,.61,.66);
  }
  // Closed tram service bridge; central roadway remains unobstructed.
  const bridgeZ=-27.2;
  piece('dark',0,5.25,bridgeZ,17.92,.92,1.6);
  piece('iron',0,5.72,bridgeZ,17.65,.18,1.66);
  piece('iron',0,4.75,bridgeZ,17.86,.21,1.76);
  for(const x of [-7.2,-5.4,-3.6,-1.8,0,1.8,3.6,5.4,7.2]){
   piece('iron',x,5.23,bridgeZ+.83,.11,.89,.11);
   piece('glass',x+.65,5.22,bridgeZ+.861,1.24,.51,.055);
   if(x===0||Math.abs(x)===5.4)piece(x<0?'amber':'cyan',x+.65,5.25,bridgeZ+.894,.76,.079,.017);
  }
  for(const side of [-1,1]){
   piece('rust',side*7.15,4.33,bridgeZ,2.5,.28,.87,0,0,side*.47);
   piece('iron',side*8.32,2.63,bridgeZ,.66,5.2,.71);
   piece('cyan',side*2.7,4.614,bridgeZ+.2,1.03,.034,.44);
  }
  // Paired rails, access plates and the amber shelter are readable silhouettes in heavy rain.
  for(let i=0;i<11;i++){
   const z=-13.2-i*2.1;
   for(const side of [-1,1]){
    piece('dark',side*1.15,.025,z,.14,.039,2.08);
    piece('iron',side*1.15,.052,z,.049,.025,1.86);
    if(i%2===0){
     piece('rust',side*3.92,.032,z,.63,.044,.69);
     for(let k=0;k<5;k++)piece('dark',side*3.92,.056,z+.106*(k-2),.50,.014,.031);
    }
   }
   if(i%2===1)piece('grid',0,.019,z,.095,.025,.88);
  }
  const shelterZ=-31.05,curb=-6.23;
  piece('dark',curb,2.82,shelterZ,2.22,.21,3.73);
  piece('iron',curb,2.68,shelterZ,2.11,.116,3.57);
  piece('amber',curb,2.61,shelterZ+.35,1.76,.035,1.98);
  for(const d of [-1.53,1.53]){
   piece('rust',curb-.85,1.35,shelterZ+d,.15,2.67,.15);
   piece('rust',curb+.95,1.35,shelterZ+d,.15,2.67,.15);
   piece('glass',curb+.92,1.78,shelterZ+d,.066,.79,.43);
  }
  piece('dark',curb-.47,.55,shelterZ,.91,.14,2.79);
  piece('stone',curb-.69,.28,shelterZ,.18,.54,2.65);
  for(const z of [-18.01,-21.19,-25.24,-32.1,-34.7])for(const side of [-1,1]){
   const sx=side*(6.44+Math.abs(Math.sin(z))*1.13);
   piece('rust',sx,.45,z,.78,.81,.62);
   piece('iron',sx,.90,z,.88,.13,.68);
   for(let i=0;i<4;i++)piece('dark',sx,.35+i*.116,z+.346,.58,.032,.022);
  }
  // Demarcation frame at the far end. One open span, clear silhouette in the rain.
  for(const side of [-1,1]){
   piece('dark',side*4.4,2.05,-36.8,.24,4.1,.29);
   piece('iron',side*4.4,3.93,-36.8,.46,.39,.45);
   piece('cyan',side*4.4,2.5,-36.62,.08,.51,.023);
  }
  piece('iron',0,4.17,-36.8,9.3,.28,.31);
  piece('cyan',0,4.32,-36.65,2.1,.047,.045);
  function label(lines,x,y,z,w,h){
   const canvas=host.document.createElement('canvas');canvas.width=768;canvas.height=256;const c=canvas.getContext('2d');
   c.fillStyle='#17222a';c.fillRect(0,0,768,256);c.strokeStyle='#41616a';c.lineWidth=7;c.strokeRect(10,12,748,232);
   c.fillStyle='#c6814d';c.fillRect(24,28,21,200);c.fillStyle='#d5e8e4';c.textAlign='left';c.textBaseline='middle';
   c.font='700 63px sans-serif';c.fillText(lines[0],68,100,650);
   c.font='600 33px sans-serif';c.fillStyle='#9cc3c2';c.fillText(lines[1],69,180,630);
   const tx=new T.CanvasTexture(canvas);tx.encoding=T.sRGBEncoding;textures.push(tx);
   const mat=new T.MeshBasicMaterial({map:tx});materials.push(mat);
   const plane=new T.PlaneGeometry(w,h);geometries.push(plane);
   const obj=new T.Mesh(plane,mat);obj.position.set(x,y,z);root.add(obj);
  }
  label(['ВОСТОЧНЫЙ КВАРТАЛ','КАРАНТИН · СЕКТОР 04'],-2.62,2.78,-17.4,2.86,.94);
  label(['МАЯК','КОМПЛЕКС «ЭДЕМ»'],0,4.2,-36.60,2.32,.77);
  label(['ТРАНЗИТ / 04','СЛУЖЕБНЫЙ ПЕРЕХОД'],0,5.27,-26.272,3.0,.72);
  label(['ОСТАНОВКА 03','РЕЙСЫ ПРИОСТАНОВЛЕНЫ'],-5.16,2.53,-30.99,1.78,.58);
  const pathMat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock:{value:0},quality:{value:.72}},
   vertexShader:'varying vec2 p;varying vec3 point;void main(){p=uv;point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}',
   fragmentShader:`varying vec2 p;varying vec3 point;uniform float clock;uniform float quality;
   void main(){
    vec3 ray=normalize(cameraPosition-point);float view=pow(1.-clamp(abs(ray.y),0.,1.),2.);
    vec2 l=(p-vec2(.21,.64))*vec2(1.03,1.4),r=(p-vec2(.74,.36))*vec2(1.1,1.3);
    float a=1.-smoothstep(.065,.59,length(l)+sin(p.y*36.)*.034);
    float b=1.-smoothstep(.048,.60,length(r)+sin(p.x*18.)*.032);
    float s=smoothstep(.015,.27,p.x)*(1.-smoothstep(.73,.99,p.x))*smoothstep(.02,.25,p.y)*(1.-smoothstep(.78,1.,p.y));
    float rain=pow(.5+.5*sin(p.x*67.+p.y*89.+sin(p.x*25.+clock*1.8)*2.-clock*4.),11.)*.22*quality;
    float bars=pow(max(0.,sin((p.y+sin(p.x*41.+clock)*.014)*32.)),9.)*.16*quality;
    vec3 col=a*vec3(.76,.34,.15)+b*vec3(.19,.48,.68);
    float fade=1.-smoothstep(13.,35.,length(cameraPosition-point));
    gl_FragColor=vec4(col,s*(.070+view*.19+rain+bars)*fade);
   }`
  });
  materials.push(pathMat);
  const wetGeo=new T.PlaneGeometry(1,1);geometries.push(wetGeo);
  const wetPatches=[];
  for(const [x,z,w,d] of [[-2.74,-17.9,2.2,5.7],[3.36,-22.8,2.4,5.5],[-1.97,-27,3.3,5.2],[-3.5,-31.7,2.3,5.1],[2.53,-34.2,2.59,5.3]]){
   const wet=new T.Mesh(wetGeo,pathMat);wet.name='street-reflected-signal';wet.position.set(x,.022,z);wet.rotation.x=-Math.PI*.5;wet.scale.set(w,d,1);root.add(wet);wetPatches.push(wet);
  }

  const batches={};
  for(const [key,items] of Object.entries(parts)){
   const m=new T.InstancedMesh(brick,paint[key],items.length);m.name='street/'+key;
   for(let i=0;i<items.length;i++){
    const [x,y,z,w,h,d,r,rz]=items[i];pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(0,r,rz);pose.updateMatrix();m.setMatrixAt(i,pose.matrix);
   }
   m.instanceMatrix.needsUpdate=true;m.receiveShadow=true;root.add(m);batches[key]=m;
  }
  const skies=makeSky(T);textures.push(skies);
  const skyMat=new T.MeshBasicMaterial({map:skies,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}),sphere=new T.SphereGeometry(64,28,18);
  materials.push(skyMat);geometries.push(sphere);
  const sky=new T.Mesh(sphere,skyMat);sky.name='Quarantine night sky';sky.renderOrder=-99;sky.frustumCulled=false;sky.rotation.y=-.83;root.add(sky);
  root.visible=false;
  return {
   tick(camera,powered,quality='medium',now=0){
    const z=camera.position.z;root.visible=z< -9.75&&z> -44.5;
    sky.visible=z< -10.6&&z> -39.1;
    if(sky.visible)sky.position.copy(camera.position);
    paint.grid.emissiveIntensity=powered?1.55:.23;
    pathMat.uniforms.clock.value=still||quality==='low'?0:now*.001;
    pathMat.uniforms.quality.value=quality==='high'?1:quality==='medium'?.62:0;
    for(let i=0;i<wetPatches.length;i++)wetPatches[i].visible=quality!=='low'||i%2===0;
   },
   root,
   dispose(){scene.remove(root);for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();}
  };
 }
 host.EdenStreet={build};
})(window);
