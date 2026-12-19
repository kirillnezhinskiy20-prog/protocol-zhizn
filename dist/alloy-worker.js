/* One seamless RGBA8 tile. R = occlusion, G = roughness, B = metallic,
   A = bump height. All channels are linear, including the mip chain. */
function forge(n,kind) {
 let state=0x63173;
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const data=new Uint8ClampedArray(n*n*4),mask=n-1,rock=kind==='stone';
 const grid=Float32Array.from({length:256*256},rnd);
 function noise(x,y){
  let i=x|0,j=y|0,u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
  const a=(j&255)<<8,b=((j+1)&255)<<8,q=(i+1)&255;i&=255;
  return (grid[a+i]*(1-u)+grid[a+q]*u)*(1-v)+(grid[b+i]*(1-u)+grid[b+q]*u)*v;
 }
 const scale=256/n;
 for(let y=0,k=0;y<n;y++){
  const b=y*scale,brushed=rnd()*12;
  for(let x=0;x<n;x++,k+=4){
   const a=x*scale,cloud=noise(a*.03125,b*.03125),dust=noise(a*.25,b*.25),chip=noise(a,b),micro=rnd();
   const w=.43*cloud+.32*dust+.25*chip;
   const pit=Math.min(1,Math.max(0,(w+.14*micro-.77)*9));
   const fault=rock?Math.pow(1-Math.abs(2*noise(a*.125+w,b*.25+w*3)-1),14):0;
   data[k]=241-106*pit-75*fault+18*micro-43*w;
   data[k+1]=97+141*w+85*pit+24*micro+(rock?0:brushed);
   data[k+2]=245-175*pit-52*w;
   data[k+3]=122+(w-.5)*(rock?184:60)+micro*(rock?23:9)-pit*51-fault*41+(rock?0:brushed*.58);
  }
 }
 if(!rock)for(let j=0;j<n*1.6;j++){
  const x=rnd()*n,y=rnd()*n,s=(rnd()-.5)*(j%6?.33:3),len=n*(.001+.105*rnd()**4);
  for(let l=0;l<len;l++){
   const k=4*(((x+l)&mask)+((y+l*s)&mask)*n),f=Math.sin(Math.PI*l/len);
   data[k]-=53*f;data[k+1]-=92*f;data[k+2]+=74*f;data[k+3]-=49*f;
  }
 }
 return new Uint8Array(data.buffer);
}
if(typeof module!=='undefined')module.exports=forge;
else self.onmessage=e=>{const {n,kind}=e.data,d=forge(n,kind);self.postMessage(d,[d.buffer]);};
