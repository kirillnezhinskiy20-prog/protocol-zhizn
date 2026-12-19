/* Title and pause view. No renderer or sound starts before the player's action. */
(function(host){
 'use strict';
 const el=id=>document.getElementById(id),menu=el('menu'),canvas=el('edenRain');
 const options=el('panelOptions');
 const panels=['settingsSheet','archiveSheet','controlsSheet'].map(el);
 ['settings','openArchive','showControls'].forEach((id,i)=>{
  const panel=panels[i];
  el(id).onclick=()=>{
   if(!i)options.style.display='block';
   panel.showModal();panel.querySelector('.sheetScroll').scrollTop=0;
  };
  panel.addEventListener('close',()=>{if(!i)options.style.display='none'});
  panel.onclick=e=>{if(e.target===panel)panel.close()};
 });
 host.EdenTitle={handlePanel(back){
  const panel=panels.find(p=>p.open);
  if(!panel)return false;
  if(back)panel.close();return true;
 }};
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),ctx=canvas.getContext('2d');
 let frame=0,last=0;
 let seed=317;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const rain=Array.from({length:235},()=>[rand(),rand(),rand()]);
 function draw(now){
  frame=requestAnimationFrame(draw);
  if(now-last<33)return;
  last=now;const w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  for(const [a,b,d] of rain){
   const t=b+now*(.00032+.00054*d),x=((a+2-(t*.056)%1)%1)*w,y=(t%1)*h;
   const len=2+15*d*d;
   ctx.strokeStyle='rgba(194,226,240,'+((.035+.15*d*d)*(.12+.88*a))+')';ctx.lineWidth=.48+.68*d;
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-.092*len,y+len);ctx.stroke();
   if(y<h*.06&&a>.39){
    const p=y/(h*.06);
    ctx.strokeStyle='rgba(159,227,234,'+(.29*(1-p))+')';
    ctx.beginPath();ctx.ellipse(a*w,(.8+.19*b)*h,.5+p*9,.25+p*1.6,0,0,Math.PI*2);ctx.stroke();
   }
  }
 }
 function update(){
  cancelAnimationFrame(frame);frame=0;
  const reduced=motion.matches||el('calmMotion')?.checked;
  menu.classList.toggle('quietTitle',!!reduced);
  if(menu.style.display==='none'||menu.inert||document.hidden||reduced||!ctx)return;
  canvas.width=Math.min(1680,window.innerWidth);canvas.height=Math.round(canvas.width*innerHeight/innerWidth);
  frame=requestAnimationFrame(draw);
 }
 new MutationObserver(update).observe(menu,{attributes:true,attributeFilter:['style','inert']});
 for(const type of ['resize','pageshow'])host.addEventListener(type,update);
 document.addEventListener('visibilitychange',update);
 el('calmMotion')?.addEventListener('change',update);motion.addEventListener?.('change',update);update();
})(window);
