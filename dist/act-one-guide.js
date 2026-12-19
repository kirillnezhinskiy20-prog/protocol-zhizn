(function(){
'use strict';
const get=k=>{try{const a=JSON.parse(localStorage.getItem(k)||'null');return a?.format===1?a.data??{}:{}}catch{return {}};};
const routes=[
 ['eden-hospital-01','outgoing','Научная база «Маяк»','Лаборатории, снабжение и транспортный зал.','mayak-base.html'],
 ['eden-square-01','phase','Восточная больница','Сравнение клеточных моделей и запись больницы.','east-hospital.html','hospital'],
 ['eden-nightcity-encounter-01','phase','Центральная площадь','Патрульная зона и путь к больнице.','night-square.html','clear'],
 ['eden-descent-01','phase','Мёртвый город','Городские маршруты, торговый комплекс и дополнительные находки.','night-city.html','logged'],
 ['eden-mayak-defence-01','phase','Подземный «Генезис»','Исследовательские крылья и записи проекта.','genesis.html','ready'],
 ['eden-genesis-archive-01','record','Секретный архив','Запись события 03:17 и экспериментальный портал.','genesis-archive.html?return=1'],
 ['eden-genesis-archive-01','crossed','Мир по ту сторону','Наблюдения флоры и фауны, биолюминесценция и пищевые связи.','other-world.html'],
 ['eden-other-world-01','phase','Экспедиция ОРИОНА','Лагерь, биосенсоры, экипировка и учебный сектор.','orion-expedition.html','signal'],
 ['eden-orion-expedition-01','ready','Эхо чужого мира','Связанные арены и полевой образец С‑06.','echo-arenas.html'],
 ['eden-echo-arenas-01','human','Комплекс капсул','Записи диагностики и подготовка эвакуации.','capsule-complex.html'],
 ['eden-capsule-complex-01','locked','Эвакуационный док','Шахта Хранителя и переправа; образец С‑12.','evacuation-finale.html']
];
const done=get('eden-mayak-epilogue-01').done===true,returned=get('eden-evacuation-finale-01').returned===true;
document.getElementById('mayak').hidden=!get('eden-hospital-01').outgoing;
document.getElementById('wing').hidden=!returned;
document.getElementById('future').hidden=!done;
if(done)document.getElementById('status').textContent='Акт I завершён. Тридцать пациентов доставлены на «Маяк». Свободное продолжение не сбрасывает сохранение.';
const cards=document.getElementById('routes');
for(const [key,flag,title,text,href,value=true] of routes){
 if(get(key)[flag]!==value)continue;
 const a=document.createElement('article'),h=document.createElement('strong'),p=document.createElement('p'),l=document.createElement('a');
 h.textContent=title;p.textContent=text;l.href=href;l.textContent='Открыть маршрут';a.append(h,p,l);cards.append(a);
}
document.getElementById('empty').hidden=cards.children.length>0;
})();
