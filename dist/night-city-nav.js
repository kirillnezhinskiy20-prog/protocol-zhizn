/* Coarse static nav for the fictional district; actual physics remains on the original collision mesh. */
(function(host){
'use strict';
function mount(route,{step=.64,radius=.43}={}){
 const b=route.bounds,ox=b.x0+step*.5,oz=b.z0+step*.5,w=Math.floor((b.x1-b.x0)/step),d=Math.floor((b.z1-b.z0)/step);
 const blocked=new Uint8Array(w*d),x=i=>ox+i%w*step,z=i=>oz+Math.floor(i/w)*step;
 for(let i=0;i<blocked.length;i++)blocked[i]=route.pass(x(i),z(i),radius)?0:1;
 const index=(u,v)=>u>=0&&u<w&&v>=0&&v<d?u+v*w:-1;
 function nearest(xx,zz){
  const u=Math.round((xx-ox)/step),v=Math.round((zz-oz)/step);let best=1.6*step,p=-1;
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
   const k=index(u+dx,v+dz);if(k<0||blocked[k])continue;
   const fall=Math.abs(route.terrain(xx,zz)-route.terrain(x(k),z(k)));if(fall>.27)continue;
   const q=Math.hypot(x(k)-xx,z(k)-zz);if(q<best){best=q;p=k;}
  }
  return p;
 }
 function segment(a,b,rr=radius){
  let [px,pz]=a;
  if(!route.pass(px,pz,rr))return false;
  const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.16));
  for(let j=1;j<=n;j++){
   const nx=a[0]+(b[0]-a[0])*j/n,nz=a[1]+(b[1]-a[1])*j/n;
   if(!route.walk(px,pz,nx,pz,rr)||!route.walk(nx,pz,nx,nz,rr))return false;
   px=nx;pz=nz;
  }
  return true;
 }
 function path(a,b,limit=3900){
  if(!Array.isArray(a)||!Array.isArray(b)||[...a,...b].some(q=>!Number.isFinite(q)))return null;
  if(segment(a,b))return [a,b];
  const s=nearest(...a),goal=nearest(...b);if(s<0||goal<0)return null;
  if(!segment(a,[x(s),z(s)])||!segment([x(goal),z(goal)],b))return null;
  const queue=[],best=new Map([[s,0]]),parent=new Map(),heur=i=>Math.hypot(x(i)-x(goal),z(i)-z(goal))/step;
  function push(it){let i=queue.length;queue.push(it);while(i){const p=(i-1)>>1;if(queue[p][2]<=it[2])break;queue[i]=queue[p];i=p;}queue[i]=it;}
  function pop(){
   const out=queue[0],v=queue.pop();if(!queue.length)return out;
   let i=0;while(i*2+1<queue.length){let k=i*2+1;if(k+1<queue.length&&queue[k+1][2]<queue[k][2])k++;if(queue[k][2]>=v[2])break;queue[i]=queue[k];i=k;}queue[i]=v;return out;
  }
  push([s,0,heur(s)]);
  for(let count=0;queue.length&&count<limit;count++){
   const [q,g]=pop();if(g!==best.get(q))continue;
   if(q===goal){
    const chain=[b];for(let p=q;p!==undefined;p=parent.get(p))chain.push([x(p),z(p)]);
    chain.push(a);chain.reverse();
    const out=[a];let k=0;
    while(k+1<chain.length){
     let next=k+1;
     for(let j=k+1;j<chain.length&&j-k<44;j++){if(segment(chain[k],chain[j]))next=j;else break;}
     out.push(chain[next]);k=next;
    }
    return out;
   }
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    const c=q%w,r=Math.floor(q/w),n=index(c+u,r+v);
    if(n<0||blocked[n]||u&&v&&(blocked[index(c+u,r)]||blocked[index(c,r+v)]))continue;
    if(!segment([x(q),z(q)],[x(n),z(n)]))continue;
    const gg=g+(u&&v?Math.SQRT2:1);
    if(gg>= (best.get(n)??Infinity))continue;best.set(n,gg);parent.set(n,q);push([n,gg,gg+heur(n)]);
   }
  }
  return null;
 }
 return {path,segment};
}
host.EdenNightCityNav={mount};
if(typeof module==='object'&&module.exports)module.exports={mount};
})(typeof window==='undefined'?globalThis:window);
