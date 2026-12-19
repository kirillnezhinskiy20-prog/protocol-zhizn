/* Data-only scene IDs and entry points. Rendering and checkpoint schemas are separate. */
(function(host){
'use strict';
const source={
 eden:['index.html','Эдем','orbital'],
 hangar:['expedition.html?route=hangar0317','Ангар 03:17','orbital'],
 mayak:['mayak-base.html','Маяк','earth'],
 earth:['night-city.html','Мёртвый город','earth'],
 hospital:['east-hospital.html','Восточная больница','earth'],
 genesis:['genesis.html','Комплекс «Генезис»','earth'],
 base07:[null,'Земная база №07','reserved'],
 engineering:['engineering.html','Техническая палуба','orbital'],
 habitation:['habitation.html','Жилой сектор','orbital'],
 command:['command.html','Центр управления','orbital'],
 descent:['descent.html','Спуск на Землю','transit'],
 square:['night-square.html','Центральная площадь','earth'],
 archive:['genesis-archive.html','Секретный архив','earth'],
 otherWorld:['other-world.html','Неизвестный мир','beyond'],
 orion:['orion-expedition.html','Экспедиция ОРИОНА','beyond'],
 echo:['echo-arenas.html','Эхо чужого мира','beyond'],
 capsules:['capsule-complex.html','Комплекс капсул','beyond'],
 evacuation:['evacuation-finale.html','Последняя эвакуация','beyond'],
 epilogue:['mayak-epilogue.html','Возвращение на «Маяк»','earth'],
 expeditions:['expedition.html','Прежние экспедиции','archive']
};
const path=/^[a-z][a-z\d-]*\.html(?:\?[a-zA-Z0-9_-]+=[a-zA-Z0-9_-]+)?$/;
function catalog(extra={}){
 const byId=Object.create(null);
 for(const [id,value] of [...Object.entries(source),...Object.entries(extra)]){
  if(Object.hasOwn(byId,id)||!/^[a-z][a-zA-Z\d]*$/.test(id)||!Array.isArray(value))throw new Error('Invalid scene ID: '+id);
  const [href,title,region]=value;
  if((href!==null&&(typeof href!=='string'||!path.test(href)))||typeof title!=='string'||!title.trim()||typeof region!=='string'||!region.trim())throw new Error('Invalid local scene: '+id);
  byId[id]=Object.freeze({href,title,region});
 }
 return Object.freeze(byId);
}
const anchors=Object.freeze({
 actors:Object.freeze({eva:'ЭВА',atlas:'АТЛАС-09',iris:'ИРИС-04',vector:'Доктор Вектор',orion:'ОРИОН-12'}),
 artifacts:Object.freeze({breachTissue:'B-01',medicalScan:'B-02',resonance:'C-01'}),
 events:Object.freeze({edenExit:'eden-portal',hangarExit:'hangar-beacon',mayakToCity:'mayak-earth'})
});
const api=Object.freeze({catalog,nodes:catalog(),anchors});
host.EdenSceneRegistry=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
