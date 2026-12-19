/* Preflight runs before any checkpoint mutation or scene clock. The inspection links bypass it. */
(function(host){
 'use strict';
 const el=id=>document.getElementById(id),screen=el('edenEntry'),menu=el('menu');
 if(!screen?.showModal)return;
 const phase=el('loadPhase'),progress=el('sceneProgress'),percent=el('loadCount'),go=el('readyToPlay'),abort=el('abortLoad');
 const lowMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||!!el('calmMotion')?.checked;
 const group=(kind)=>['color','normal','surface'].map(layer=>'eden16-'+kind+'-'+layer);
 const queue=[
  ['Приём сигнала с орбиты',['earth-blue-marble-1024']],
  ['Обшивка медотсека',group('steel')],
  ['Палуба',group('deck')],
  ['Оборудование лаборатории',['crew-sticker','lab-stock-mark']]
 ];
 let current=null;
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function sky(){
  const c=el('spaceDust'),ctx=c.getContext('2d');if(!ctx)return;
  const w=c.width=Math.min(1920,innerWidth*1.35),h=c.height=Math.round(w*innerHeight/innerWidth);
  let seed=317;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<w*h/1400;i++){
   const x=rand()*w,y=rand()*h,r=rand()**7;
   ctx.fillStyle='rgba(195,223,248,'+(.065+rand()*.45)+')';ctx.fillRect(x,y,.7+r*1.6,.7+r*1.6);
   if(r>.93){ctx.fillStyle='#9dd7ff1a';ctx.fillRect(x-2,y,6,2);ctx.fillRect(x,y-2,2,6)}
  }
 }
 // Project the station window texture onto a sphere. Dot products model daylight
 // and the thin blue scattering layer at the edge facing the sun.
 function globe(image){
  const out=el('blueMarble'),ctx=out.getContext('2d');if(!ctx)return;
  const terrain=document.createElement('canvas'),source=terrain.getContext('2d');if(!source)return;
  const w=terrain.width=image.naturalWidth,h=terrain.height=image.naturalHeight;
  source.drawImage(image,0,0);
  const texture=source.getImageData(0,0,w,h).data,size=out.width,r=size/2;
  const result=ctx.createImageData(size,size),dst=result.data;
  for(let j=0;j<size;j++){
   const y=(r-j-.5)/r,lat=.5-Math.asin(y)/Math.PI,row=Math.floor(lat*h)*w;
   for(let i=0;i<size;i++){
    const x=(i+.5-r)/r,z2=1-x*x-y*y;if(z2<0)continue;
    const z=Math.sqrt(z2),u=(.76+Math.atan2(x,z)/(2*Math.PI))%1;
    const k=(i+j*size)*4,p=4*(row+Math.floor(u*w));
    const a=.63*x+.74*y+.18*z;
    const sun=Math.sqrt(Math.max(0,a)),light=.062+sun*1.12,haze=(1-z)**3*(.25+sun*1.1);
    const scatter=(1-z)**9*(.3+sun);
    dst[k]=texture[p]*light*.81+45*haze+100*scatter;
    dst[k+1]=texture[p+1]*light+4+126*haze+128*scatter;
    dst[k+2]=texture[p+2]*light*1.12+9+200*haze+150*scatter;dst[k+3]=255;
   }
  }
  ctx.putImageData(result,0,0);
 }
 function prepare(file,job){
  return new Promise(resolve=>{
   const image=new Image();job.images.push(image);image.decoding='async';
   let settled=false;
   const finish=ok=>{
    if(settled)return;
    settled=true;clearTimeout(timer);image.onload=image.onerror=null;
    if(current===job){
     if(ok&&file===queue[0][1][0]){try{globe(image)}catch{}}
     if(!ok)job.missed++;
     progress.value=++job.done;percent.textContent=Math.floor(100*job.done/progress.max)+'%';
    }
    resolve();
   };
   const timer=setTimeout(()=>finish(false),4500);
   image.onload=()=>image.decode?image.decode().then(()=>finish(true),()=>finish(false)):finish(true);
   image.onerror=()=>finish(false);image.src='art/'+file+'.webp';
  });
 }
 // A single display exponent for the reference swatches and the renderer.
 const panel=el('lightStage'),range=el('lightInput'),ok=el('applyLight'),setting=el('setLight');
 const pictures=panel.querySelectorAll('figure div'),backdrop=screen.querySelector('.orbitalField'),loading=screen.querySelector('.loadingStage');
 const storageKey='eden-display-light-v1',curve=value=>2**((50-value)/82);
 const valid=value=>Number.isInteger(value)&&value>=0&&value<=100;
 let saved=50;
 try{const data=localStorage.getItem(storageKey);if(data&&valid(Number(data)))saved=Number(data)}catch{}
 const updateSetting=()=>{el('savedLight').textContent=saved+'%'};updateSetting();setting.hidden=false;
 function preview(n){
  const value=Math.min(100,Math.max(0,Math.round(n)));range.value=String(value);
  range.setAttribute('aria-valuetext',value+'%');range.style.setProperty('--pos',value+'%');
  el('lightValue').textContent=value+'%';
  const power=curve(value);
  const rgb=color=>'rgb('+color.map(ch=>Math.round(255*(ch/255)**power)).join(',')+')';
  const inks=[[4,5,6],[15,17,19],[109,125,133]];
  pictures.forEach((field,i)=>{
   field.style.backgroundColor=rgb([3,4,5]);field.style.color=rgb(inks[i]);
  });
 }
 function stage(show){
  panel.hidden=!show;backdrop.hidden=loading.hidden=show;
  screen.classList.toggle('calibrating',show);
  screen.setAttribute('aria-labelledby',show?'lightTitle':'entryTitle');
  screen.scrollTop=0;
 }
 function calibrate(job){
  if(current!==job)return;
  host.removeEventListener('resize',sky);stage(true);preview(saved);
  ok.textContent=job.begin?(job.resume?'Продолжить':'Войти в игру'):'Применить';
  range.focus({preventScroll:true});
 }
 function settings(){
  if(current)return;
  const job=current={images:[],origin:document.activeElement};
  screen.classList.toggle('still',lowMotion());
  stage(true);menu.inert=true;screen.showModal();calibrate(job);
 }
 setting.onclick=settings;
 range.oninput=()=>preview(+range.value);
 const shift=step=>preview(+range.value+step);
 el('lightDown').onclick=()=>shift(-1);el('lightUp').onclick=()=>shift(1);
 el('resetLight').onclick=()=>preview(50);
 el('cancelLight').onclick=()=>leave();
 ok.onclick=()=>{
  if(!current||panel.hidden)return;
  saved=+range.value;updateSetting();
  try{localStorage.setItem(storageKey,String(saved))}catch{}
  leave(true);
 };
 range.addEventListener('keydown',e=>{
  if(e.code==='Enter'&&!e.repeat){e.preventDefault();ok.click()}
 });
 function leave(launch=false){
  const job=current;if(!job)return;
  current=null;
  screen.close();menu.inert=false;
  host.removeEventListener('resize',sky);
  if(launch&&job.begin)job.begin();
  else job.origin?.focus?.({preventScroll:true});
  job.images.length=0;
 }
 function ready(job){
  phase.textContent=job.missed?'Часть текстур догрузится в игре':'Связь установлена';
  go.hidden=false;go.textContent=job.begin?(job.resume?'Продолжить':'Войти в медотсек'):'Вернуться в меню';
  abort.hidden=!job.begin;go.focus({preventScroll:true});
 }
 async function enter(begin,resume=false){
  if(current)return;
  const job=current={begin,resume,images:[],missed:0,done:0,origin:document.activeElement};
  screen.classList.toggle('still',lowMotion());
  stage(false);go.hidden=true;abort.hidden=false;
  progress.max=queue.reduce((n,[,files])=>n+files.length,0);progress.value=0;percent.textContent='0%';
  el('entryTitle').textContent=resume?'Возвращение':'Пробуждение';
  el('entryBrief').textContent=resume?'Восстановление контрольной точки':'Медотсек · Капсула 01';
  menu.inert=true;screen.showModal();sky();host.addEventListener('resize',sky);
  for(const [label,files] of queue){
   phase.textContent=label;
   await Promise.all([sleep(lowMotion()?100:520),...files.map(file=>prepare(file,job))]);
   if(current!==job)return;
  }
  if(begin)calibrate(job);else ready(job);
 }
 screen.addEventListener('cancel',e=>{e.preventDefault();leave()});
 abort.onclick=()=>leave();go.onclick=()=>leave(true);
 host.EdenEntry={enter,get curve(){return curve(saved)},active:()=>!!current,handlePad({accept,back,left,right,prev,next}){
  if(back)return leave();
  if(!panel.hidden){
   if(left||prev)shift(-2);else if(right||next)shift(2);
   if(accept)ok.click();
  }else if(accept&&!go.hidden)leave(true);
 }};
 const params=new URLSearchParams(location.search);
 if(!params.has('review')){
  if(params.get('calibrate')==='1')settings();
  else if(params.get('loading')==='1')enter(null);
 }
})(window);
