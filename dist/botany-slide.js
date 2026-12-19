/* Hand-drawn educational model of a prepared leaf cross-section, not a photograph. */
(function(host){
'use strict';
const structures=Object.freeze({
 upper:Object.freeze({label:'Верхняя кожица',detail:'Верхний наружный слой защищает лист.',path:'M 65 51 Q 180 38 295 51 L 295 76 Q 180 62 65 76 Z',color:'#b8e4a4'}),
 palisade:Object.freeze({label:'Столбчатая ткань',detail:'В этих вытянутых клетках много хлоропластов.',path:Array.from({length:10},(_,i)=>'M '+(73+i*22)+' 83h15v49h-15z').join(' '),color:'#6eae79'}),
 vein:Object.freeze({label:'Проводящий пучок',detail:'Проводящие ткани переносят воду и растворённые вещества.',path:'M 138 167 Q 180 133 224 167 Q 185 202 138 167 Z',color:'#d8bd69'}),
 lower:Object.freeze({label:'Нижняя кожица',detail:'Наружный защитный слой на нижней стороне листа.',path:'M 65 209 Q 180 227 295 209 L 295 229 Q 180 247 65 229 Z',color:'#a9cd91'})
});
const levels=Object.freeze([0,1,2,3,4]);
function view(level,key){
 const focus=levels.includes(level)?level:0;
 const sharp=focus===3,blur=Number((1.6*Math.abs(focus-3)).toFixed(1));
 return {sharp,blur,structure:sharp&&Object.hasOwn(structures,key)?structures[key]:null};
}
function diagram(level,key){
 const v=view(level,key);
 const parts=Object.entries(structures).map(([id,s])=>'<path d="'+s.path+'" fill="'+s.color+'" stroke="'+(id===key&&v.sharp?'#ffffff':'#28493d')+'" stroke-width="'+(id===key&&v.sharp?3:1)+'"/>').join('');
 return '<svg class="botany-slide" viewBox="0 0 360 270" role="img" aria-label="Схема поперечного среза листа"><defs><filter id="leafLens"><feGaussianBlur stdDeviation="'+v.blur+'"/></filter></defs><rect x="1" y="1" width="358" height="268" rx="22" fill="#152e32"/><g filter="url(#leafLens)"><path d="M65 70Q180 42 295 70v145Q180 250 65 215z" fill="#557760"/>'+parts+'</g></svg>';
}
host.EdenBotanySlide=Object.freeze({levels,structures,view,diagram});
})(typeof window==='undefined'?globalThis:window);
