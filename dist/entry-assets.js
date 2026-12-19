/* Entry asset contract, shared by boot diagnostics and source checks. */
(function(host){
'use strict';
const core=Object.freeze([
 ['three','vendor/three.min.js',()=>typeof host.THREE?.WebGLRenderer==='function'],
 ['checkpoints','checkpoints.js',()=>typeof host.EdenCheckpoints?.open==='function'],
 ['world-state','eden-world-state.js',()=>typeof host.EdenWorldState?.project==='function']
]);
const optional=Object.freeze([
 'scene-registry.js','campaign-route.js','diagnostics.js','voice.js','pet-models.js','pet-pixel.js','plant-lab-art.js'
]);
const assets=Object.freeze([...core.map(([,link])=>link),...optional]);
function missing(){return core.filter(([, ,ready])=>!ready()).map(([id,path])=>({id,path}));}
function show(doc,failures,reason='missing'){
 const box=doc.getElementById('startupFailure'),body=doc.getElementById('startupFailureText'),retry=doc.getElementById('startupRetry');
 if(!box||!body||!retry)return;
 body.textContent=reason==='renderer'?'Не удалось запустить 3D. Попробуй ещё раз или открой игру в Safari или Chrome.':'Часть файлов не загрузилась: '+failures.map(x=>x.path).join(', ')+'. Текущее сохранение не изменено.';
 box.hidden=false;
 retry.onclick=()=>host.location.reload();
}
function preflight(doc){
 const failures=missing();if(!failures.length)return true;
 const start=doc.getElementById('start');if(start)start.disabled=true;
 show(doc,failures);return false;
}
function release(renderer){
 if(!renderer)return;
 renderer.dispose?.();
 renderer.forceContextLoss?.();
}
const api=Object.freeze({assets,missing,preflight,show,release});
host.EdenEntryAssets=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
