// Deterministic baked surface layers. No shader replacement or network load.
(function(host){
 function panel(T,keep,kind){
  const n=kind===2?256:512, total=n*n;
  const h=new Float32Array(total),albedo=new Uint8Array(total*4),normal=new Uint8Array(total*4),rough=new Uint8Array(total*4);
  let seed=12779+kind;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const clamp=x=>Math.min(255,Math.max(0,Math.round(x)));
  const scuff=new Float32Array(total);
  for(let i=0;i<195;i++){
   const x=rng()*n,y=rng()*n,l=4+rng()*n*.22,d=(rng()-.5)*1.6;
   for(let j=0;j<l;j++)scuff[((Math.round(y+d*j)+n)%n)*n+(Math.round(x+j)%n)]=Math.sin(j/l*Math.PI)*rng();
  }
  for(let y=0;y<n;y++){
   const streak=(rng()-.5)*4;
   for(let x=0;x<n;x++){
    const i=y*n+x,u=Math.abs((x+.5)/n-.5),v=Math.abs((y+.5)/n-.5);
    const scratch=scuff[i],noise=(rng()-.5)*.8+streak*.06;
    let c=237+noise*12+scratch*25,r=199+noise*29-85*scratch,b=noise*.055-.27*scratch;
    if(kind!==2){
     const boundary=Math.max(u-.452,v-.433,(u+v-.802)*.707);
     const dist=Math.abs(boundary);
     if(dist<.009){c*=.46+dist*49;b-=1.5*(1-dist/.009);r+=40;}
     if(boundary>0){c*=.78;b-=.65;}
     if(dist<.0025&&scratch>.28)c=251;
     const hole=Math.hypot((u-.425)*1.27,v-.379);
     if(hole<.027){c*=hole<.008?.23:hole<.018?1.03:.35;b+=hole<.008?-1:hole<.018?.42:-1.6;r=152;}
     if(kind===1&&v<.35&&u>.336&&u<.387){
      const f=Math.abs((v*27)%1-.5);
      if(f<.31){c*=.38+f;b-=1.18;r+=24;}
     }
     if(u<.154&&v>.354&&v<.389){
      c*=.53;b-=.83;
      if(u<.115&&v>.363&&v<.378){c=205;b+=1.3;}
     }
     if(kind===0&&v<.29&&u<.32){r-=21;c+=3;}
    }else{
     const seam=Math.abs(Math.max(u-.327,(v-.378)*1.4,(u+v-.615)*.7));
     if(seam<.017){c*=.46+seam*28;b-=.75;r+=22;}
     r+=20*Math.sin(y*.19+x*.037);
    }
    h[i]=b;
    albedo.set([clamp(c-3),clamp(c),clamp(c+1),255],4*i);
    rough.set([255,clamp(r),255,255],4*i);
   }
  }
  for(let j=0;j<total;j++){
   const x=j%n,a=h[j+(x? -1:n-1)]-h[j+(x===n-1?1-n:1)],b=h[(j+total-n)%total]-h[(j+n)%total],m=127/Math.hypot(a,b,1);
   normal.set([clamp(128+a*m),clamp(128+b*m),clamp(128+m),255],j*4);
  }
  function map(data, layer){
   const t=keep(new T.DataTexture(data,n,n,T.RGBAFormat));t.name='eden-machined-'+kind+'-'+layer;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t;
  }
  return {map:map(albedo,'albedo'),normalMap:map(normal,'normal'),roughnessMap:map(rough,'roughness')};
 }
 function finish(T,keep,m,kind){
  const layers=panel(T,keep,kind);
  Object.assign(m,layers);m.normalScale.set(.82,.82);m.emissiveMap=layers.map;m.needsUpdate=true;
 }
 host.EdenMachining={panel,finish};
})(globalThis);
