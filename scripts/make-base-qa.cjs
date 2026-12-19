/* Generate two preview-only files. Never publish qa-base*. This harness does not use a player's save. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../dist');
const read=f=>fs.readFileSync(path.join(dir,f),'utf8');
if(process.argv.includes('--clean')){
 for(const f of ['qa-base.html','qa-base-expedition.js'])fs.rmSync(path.join(dir,f),{force:true});
 process.exit(0);
}
function inject(s,needle,value){
 if(s.split(needle).length!==2)throw new Error('Missing/ambiguous injection point '+needle);
 return s.replace(needle,value);
}
const runner=String.raw`
const bench=(()=>{
 const report=doc.createElement('pre');
 report.id='qa-report';report.setAttribute('role','status');
 report.style.cssText='position:fixed;z-index:200;right:4px;bottom:4px;width:min(94vw,560px);max-height:58vh;overflow:auto;background:#08151cee;color:#d9f6f7;padding:8px;white-space:pre-wrap;pointer-events:none';
 doc.body.append(report);
 const summary=(v)=>{
  const sorted=v.slice().sort((a,b)=>a-b);
  const at=q=>+(sorted[Math.max(0,Math.ceil(q*sorted.length)-1)]||0).toFixed(1);
  return {frames:sorted.length,median:at(.5),p95:at(.95),stalls50:sorted.filter(d=>d>50).length,max:at(1)};
 };
 let began, phaseAt, phase=0, drive, last, firstLaunch, visibleError, initialSpawn;
 const results=[], rows=[], renders=[], phases=['portal hold','to shelf','shelf hold','to chemistry','bench open','after close','return to portal','portal finish'];
 const durations=[2000,7200,1800,4100,1800,1800,7300,2300];
 const trace=()=>W.approach(world.layout,'portal');
 const show=(extra='')=>{report.textContent=JSON.stringify({
  viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,preset:quality.value,
  research:'requestAnimationFrame intervals in ms; no uploads',
  startupToFirstRenderedFrame:firstLaunch, error:visibleError,
  runs:results, progress:extra
 });};
 const aimAt=(x,z)=>{yaw=Math.atan2(cam.position.x-x,cam.position.z-z);pitch=0;cam.rotation.order='YXZ';cam.rotation.set(0,yaw,0);};
 const move=(id)=>{
  let x=cam.position.x,z=cam.position.z,length=0;
  let pieces=W.navigation(world.layout,id,false)(x,z).map(([a,b])=>{
   const d=Math.hypot(a-x,b-z),part=[x,z,a,b,length,d];x=a;z=b;length+=d;return part;
  });
  if(!pieces.length)throw Error('Blocked route to '+id);
  return f=>{
   const marker=Math.min(length,Math.max(0,f*length));
   const [x,z,a,b,at,d]=pieces.find(p=>p[4]+p[5]>=marker-.0001)||pieces.at(-1);
   const p=d?(marker-at)/d:0;cam.position.x=x+(a-x)*p;cam.position.z=z+(b-z)*p;aimAt(a,b);
  };
 };
 const begin=(now)=>{
  const [x,z]=trace();cam.position.set(x,1.68,z);aimAt(0,-14);
  phase=0;phaseAt=now;last=undefined;rows.length=0;renders.length=0;rows.push([]);renders.push(0);
  show(results.length?'warm':'cold');
 };
 const advance=(now)=>{
  phase++;phaseAt=now;rows.push([]);renders.push(0);
  if(phase===1)drive=move('books');
  if(phase===2){drive?.(1);drive=null;aimAt(-10,5);}
  if(phase===3)drive=move('mix');
  if(phase===4){
   drive?.(1);drive=null;aimAt(-1,8);
   interact();
   if(!modal||!$('modalName').textContent.toLowerCase().includes('хим'))throw Error('Chemistry interaction did not open');
  }
  if(phase===5){close();if(modal)throw Error('Bench did not close');}
  if(phase===6)drive=move('portal');
  if(phase===7){drive?.(1);drive=null;aimAt(0,-14);}
  if(phase===8){
   results.push({pass:results.length?'warm':'cold', all:summary(rows.flat()), route:phases.map((name,i)=>({name,webglRenders:renders[i],...summary(rows[i])}))});
   if(results.length===2){show('done');return;}
   begin(now);
  }
 };
 return {
  launch(t){began=t;initialSpawn=true;},
  tick(now){
   if(visibleError||results.length===2||mode!=='base'||typeof began!=='number')return;
   try{
    if(initialSpawn){initialSpawn=false;begin(now);return;}
    if(last!==undefined)rows[phase].push(now-last);
    last=now;
    const t=now-phaseAt;
    if(drive)drive(Math.min(.999, t/durations[phase]));
    if(t>=durations[phase])advance(now);
   }catch(e){visibleError=e.message;show('failed');}
  },
  rendered(now){
   if(rows.length&&phase<renders.length)renders[phase]++;
   if(firstLaunch===undefined&&began!==undefined)firstLaunch=+(performance.now()-began).toFixed(1);
  },
  hidden(){if(began!==undefined&&results.length<2){visibleError='Tab hidden, run invalid. Reload to restart.';show('failed');}}
 };
})();
`;
let js=read('expedition.js').replace(/(['"])eden-([a-z0-9-]+)\1/g,'$1qa-base-eden-$2$1');
js=inject(js,'function frame(now){',runner+'\nfunction frame(now){');
js=inject(js,'const dt=Math.min(.085,Math.max(0,frameAt?(now-frameAt)/1000:0));frameAt=now;',
 'const dt=Math.min(.085,Math.max(0,frameAt?(now-frameAt)/1000:0));frameAt=now;bench.tick(now);');
js=inject(js,'renderer.render(world.scene,cam);','renderer.render(world.scene,cam);bench.rendered(now);');
js=inject(js,'  renderer=new T.WebGLRenderer','  bench.launch(performance.now());\n  renderer=new T.WebGLRenderer');
js=inject(js,"host.addEventListener('blur',reset);","doc.addEventListener('visibilitychange',()=>{if(doc.hidden)bench.hidden();});\nhost.addEventListener('blur',reset);");
fs.writeFileSync(path.join(dir,'qa-base-expedition.js'),js);
fs.writeFileSync(path.join(dir,'qa-base.html'),read('expedition.html').replace(/src="expedition\.js[^"]*"/,'src="qa-base-expedition.js"').replace('<title>','<title>QA · '));
