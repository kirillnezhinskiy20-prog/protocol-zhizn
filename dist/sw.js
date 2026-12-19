const CACHE='eden-app-v200';
const scope=new URL(self.registration.scope);
const allowed=/^(?:icons\/eden-(?:192|512)\.png|art\/(?:eden-keyart|ship-metal|lab-stock-mark|eden16-(?:deck|steel)-(?:color|normal|surface))\.webp|art\.js|checkpoints\.js|ship-finish\.js|eden-casting\.js|eden-machining\.js|eden-light-02\.js|portal-console-input\.js|art\/eden-r2\/pressure-materials\.js|viewmodel-motion\.js|intruder-behavior\.js|prologue-intro\.js|medical-set\.js|cell-lab\.js|chapter-one\.js|tissue-lab\.js|atlas-09\.js|art\/earth-blue-marble-1024\.(?:png|webp)|deck-controls\.js|descent(?:-route|-art|-capsule)?\.(?:js|css)|iris-04\.js|genesis-infected\.js|genesis-guardian\.js|other-world(?:-route|-state|-art)?\.(?:js|css)|orion-expedition(?:-route|-state|-art)?\.(?:js|css)|echo-arenas(?:-route|-state|-art)?\.(?:js|css)|echo-medusa\.js|capsule-complex(?:-route|-state|-art)?\.(?:js|css)|evacuation-finale(?:-route|-state|-art)?\.(?:js|css)|evacuation-guardian\.js|mayak-epilogue(?:-route|-state|-art)?\.(?:js|css)|act-one-guide\.js|genesis-archive(?:-route|-state|-art|-film)?\.(?:js|css)|genesis-research-(?:art|panel|state|arena)\.js|genesis(?:-route|-state|-organics|-complex-art|-transit-art)?\.(?:js|css)|mayak-vector-(?:art|story)\.js|mayak-defence-(?:state|arena|visual)\.js|mayak-indicator-panel\.js|mayak-base(?:-route|-state|-dressing|-architecture|-robots)?\.(?:js|css)|east-hospital(?:-route|-art|-study|-panel)?\.(?:js|css)|night-square(?:-route|-art|-arena|-units)?\.(?:js|css)|night-city(?:-route|-art|-weather|-gallery|-nav|-encounter|-hostile|-fauna|-combat)?\.(?:js|css)|command(?:-deck|-arena|-art|-orbit)?\.(?:js|css)|resonance(?:-lab|-crystal|-panel)\.js|habitation(?:-deck|-art|-film)?\.(?:js|css)|engineering(?:-deck|-art|-encounter)?\.(?:js|css)|breach-cue\.js|ambience\/eden-breach(?:-foundry|-signal)?-(?:low|drive)\.mp3|cinematic\.js|realism\.js|creatures\.js|screen-motion\.js|performance\.js|wake-art\.js|lunar-window\.js|journal-tap\.js|recovery\.js|suit-menu\.(?:js|css)|player-motion\.js|plant-lab-art\.js|mixture-training\.js|eden-transit\.js|eden-breach\.js|airlock-art\.js|courtyard-art\.js|annex-art\.js|street\.js|equipment\.js|expedition(?:-world)?\.js|expedition\.css|live-voice\.js|expedition-voices\/(?:eva|hero|lera)-\d{2}\.mp3|monster-audio\/(?:scuttler|husk|sentinel)-(?:idle|tell)\.mp3|steps\/(?:metal|stone)-[1-3]\.mp3|props\.js|voice\.js|vendor\/three\.min\.js|voices\/[A-Za-z]+\.mp3|program\.js|labs\.js)$/;
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(async c=>{
  const url=new URL('offline.html',scope);const r=await fetch(url,{cache:'reload'}).catch(()=>null);
  if(r?.ok&&!r.redirected&&(r.headers.get('content-type')||'').includes('html'))await c.put(url,r);
 }).finally(()=>self.skipWaiting()));
});
self.addEventListener('activate',ev=>{ev.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('eden-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',ev=>{
 const req=ev.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const path=u.pathname.slice(scope.pathname.length);
 if(req.mode==='navigate'){
  // Keep the private site's authorization gate: never cache or serve a previous game document offline.
  if(path===''||path==='index.html'||path.endsWith('.html'))ev.respondWith(fetch(req).catch(async()=>await caches.match(new URL('offline.html',scope))||new Response('Нет сети. Подключись к интернету и попробуй снова.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})));
  return;
 }
 if(!allowed.test(path)||req.headers.has('range'))return;
 ev.respondWith(fetch(req).then(async r=>{
  const type=r.headers.get('content-type')||'';
  if(r.status===200&&!r.redirected&&!type.includes('text/html')){const c=await caches.open(CACHE);await c.put(req,r.clone()).catch(()=>{})}
  return r;
 }).catch(async()=>await caches.match(req)||Response.error()));
});
