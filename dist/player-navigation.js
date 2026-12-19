/* Player route fields, using the same physical clearance and doors as walking. */
(function(host){
'use strict';
const empty=Object.freeze([]);
const length=(x,z,path)=>{let d=0;for(const [a,b] of path){d+=Math.hypot(a-x,b-z);x=a;z=b;}return d;};
function grid({bounds,walk,cell=.42}){
 const [lo,hi,n,s]=bounds,w=Math.ceil((hi-lo)/cell),h=Math.ceil((s-n)/cell),count=w*h;
 if(!Number.isFinite(count)||count<=0||count>12000)throw RangeError('navigation grid');
 const ox=i=>lo+((i%w)+.5)*cell,oz=i=>n+(Math.floor(i/w)+.5)*cell;
 const pass=new Uint8Array(count),links=new Uint8Array(count);
 let built=false;
 function clear(ax,az,bx,bz){
  const k=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/.13));let x=ax,z=az;
  for(let i=1;i<=k;i++){
   const a=ax+(bx-ax)*i/k,b=az+(bz-az)*i/k;
   if(!walk(x,z,a,b))return false;
   x=a;z=b;
  }
  return true;
 }
 function prepare(){
  if(built)return;built=true;
  for(let i=0;i<count;i++)pass[i]=+walk(ox(i),oz(i),ox(i),oz(i));
  for(let i=0;i<count;i++)if(pass[i]){
   if(i%w<w-1&&pass[i+1]&&clear(ox(i),oz(i),ox(i+1),oz(i+1))){links[i]|=1;links[i+1]|=2;}
   if(i+w<count&&pass[i+w]&&clear(ox(i),oz(i),ox(i+w),oz(i+w))){links[i]|=4;links[i+w]|=8;}
  }
 }
 function to(tx,tz,{reach=1.55,canUse=()=>true,end=null}={}){
  if(![tx,tz].every(Number.isFinite))return ()=>empty;
  let dist,parent;
  const endpoint=end??null,r2=reach*reach;
  function field(){
   prepare();dist=new Int16Array(count).fill(-1);parent=new Int32Array(count).fill(-1);
   const queue=new Int32Array(count);let tail=0;
   for(let i=0;i<count;i++)if(pass[i]){
    const x=ox(i),z=oz(i);
    if((x-tx)**2+(z-tz)**2>r2||!canUse(x,z)||endpoint&&!clear(x,z,...endpoint))continue;
    dist[i]=0;queue[tail++]=i;
   }
   for(let at=0;at<tail;at++){
    const i=queue[at],mask=links[i];
    for(const [bit,d] of [[1,1],[2,-1],[4,w],[8,-w]])if(mask&bit&&dist[i+d]<0){
     const j=i+d;dist[j]=dist[i]+1;parent[j]=i;queue[tail++]=j;
    }
   }
  }
  return (x,z)=>{
   if(!endpoint&&(x-tx)**2+(z-tz)**2<=r2&&canUse(x,z))return [[x,z]];
   if(endpoint&&clear(x,z,...endpoint))return [endpoint];
   if(!dist)field();
   const c=Math.floor((x-lo)/cell),r=Math.floor((z-n)/cell);
   let best=-1,score=Infinity;
   for(let row=r-3;row<=r+3;row++)for(let col=c-3;col<=c+3;col++){
    if(col<0||col>=w||row<0||row>=h)continue;
    const i=row*w+col;if(dist[i]<0)continue;
    const cost=Math.hypot(x-ox(i),z-oz(i))+dist[i]*cell;
    if(cost<score&&clear(x,z,ox(i),oz(i))){best=i;score=cost;}
   }
   if(best<0)return empty;
   const trail=[];
   for(let i=best;i>=0;i=parent[i])trail.push([ox(i),oz(i)]);
   if(endpoint)trail.push(endpoint);
   const result=[];let a=x,b=z;
   for(let i=0;i<trail.length;){
    let j=Math.min(trail.length-1,i+15);
    while(j>i&&!clear(a,b,...trail[j]))j--;
    result.push(trail[j]);[a,b]=trail[j];i=j+1;
   }
   return result;
  };
 }
 return {clear,to};
}
// Never advance past a corner until the next segment is independently clear
// from the player's current (not cached) position.
function bearing(path,x,z,clear){
 if(!path.length)return null;
 let next=null;
 for(const p of path){
  if(!clear(x,z,...p))break;
  next=p;if(Math.hypot(p[0]-x,p[1]-z)>.58)break;
 }
 return next;
}
function elevation(x,z,p,heightAt){
 if(!p||typeof heightAt!=='function')return '';
 const dx=p[0]-x,dz=p[1]-z,d=Math.hypot(dx,dz);if(d<.1)return '';
 const lead=Math.min(1,2.1/d),rise=heightAt(x+dx*lead,z+dz*lead)-heightAt(x,z);
 return Math.abs(rise)>=.27?(rise>0?'up':'down'):'';
}
host.EdenPlayerNavigation={grid,length,bearing,elevation};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPlayerNavigation;
})(typeof window==='undefined'?globalThis:window);
