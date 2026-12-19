(function(){
const d=document, box=d.getElementById('labBox');
function add(root,tag,str,cls){const o=d.createElement(tag);if(str)o.textContent=str;if(cls)o.className=cls;root.appendChild(o);return o}
function field(root,title,items,sel){const label=add(root,'label',title),s=add(label,'select','');for(const [v,t] of items){const option=add(s,'option',t);option.value=v}if(sel)s.value=sel;return s}
function prepare(title,desc){box.replaceChildren();add(box,'h2',title);add(box,'p',desc);const c=add(box,'div','','controls');const r=add(box,'div','');r.id='result';r.setAttribute('aria-live','polite');return {c,r}}
const G='http://www.w3.org/2000/svg';
function svg(root,tag,attributes){const e=d.createElementNS(G,tag);for(const [k,v] of Object.entries(attributes))e.setAttribute(k,v);root.appendChild(e);return e}
function chart(root,title,xName,yName,max,limit,lines,min=0){
 const s=svg(root,'svg',{viewBox:'0 0 620 274',role:'img','aria-label':title});
 const x=a=>57+530*a/max,y=b=>222-171*(b-min)/(limit-min);
 for(let i=0;i<5;i++){const j=min+(limit-min)*i/4,yy=y(j);svg(s,'line',{x1:57,y1:yy,x2:586,y2:yy,stroke:'#314853','stroke-dasharray':'4 5'});svg(s,'text',{x:47,y:yy+4,'text-anchor':'end',fill:'#b7d0d7','font-size':'12'}).textContent=String(+j.toFixed(2))}
 svg(s,'path',{d:'M57,45v177h530',fill:'none',stroke:'#9fb9c2','stroke-width':1});
 svg(s,'text',{x:58,y:26,fill:'#b2cdd5','font-size':'13'}).textContent=yName;
 svg(s,'text',{x:590,y:254,'text-anchor':'end',fill:'#b2cdd5','font-size':'13'}).textContent=xName;
 for(const [color,arr] of lines){svg(s,'polyline',{points:arr.map(([a,b])=>x(a)+','+y(b)).join(' '),fill:'none',stroke:color,'stroke-width':3});for(const [a,b] of arr.filter((_,idx)=>idx%5===0))svg(s,'circle',{cx:x(a),cy:y(b),r:3.5,fill:color})}
}
const arr=(n,fn)=>Array.from({length:n+1},(_,i)=>[i,fn(i)]);
function numbers(root,values){const l=add(root,'div','','numbers');values.forEach(x=>add(l,'span',x))}
function waitFor(r,c,message,fn){const b=add(c,'button',message);b.onclick=()=>fn();add(r,'small','Измерения появятся здесь.');return b}
function light(){
 const {c,r}=prepare('Свет и кислород','Одинаковые растения, одинаковая вода. Меняй только освещение первой камеры; вторая всегда тёмная.');
 const a=field(c,'Освещение',[['0','Темнота'],['1','Слабое'],['2','Яркое']],'2');
 waitFor(r,c,'Сравнить показания',()=>{r.replaceChildren();const aRate=[-.02,-.01,.09][a.value], t=10,v=8+t*aRate,b=7.8;
  numbers(r,['Первая камера: '+v.toFixed(2)+' мг/л O₂','Тёмный контроль: '+b.toFixed(2)+' мг/л O₂']);
  chart(r,'Модель: первая камера и контроль','Время · 10 мин','Кислород, мг/л',10,9,[['#81edcf',arr(10,i=>8+i*aRate)],['#ffbf7e',arr(10,i=>8-i*.02)]],7.5);
  add(r,'p',a.value==='0'?'Обе камеры одинаково тёмные. Графики совпали: кислород расходуется при дыхании.':a.value==='1'?'При слабом свете кислород всё равно убывал, но медленнее, чем в темноте. По одному показанию нельзя вычислить отдельно фотосинтез и дыхание.':'При ярком свете за это время кислород выделялся быстрее, чем расходовался.','output')
 })
}
function filter(){
 const {c,r}=prepare('Разделение смеси','Выбери смесь и сравни картину до и после обычной механической фильтрации.');
 const sample=field(c,'Что добавлено в воду',[['sand','Песок'],['salt','Растворённая соль'],['both','Песок и соль']],'both');
 waitFor(r,c,'Пропустить через фильтр',()=>{r.replaceChildren();const sand=sample.value!=='salt',salt=sample.value!=='sand';
 const s=svg(r,'svg',{viewBox:'0 0 620 210',role:'img','aria-label':'Частицы до фильтра и после фильтра'});
 for(const x of [25,327])svg(s,'rect',{x,y:42,width:268,height:145,rx:13,fill:'#25495b'});
 svg(s,'text',{x:28,y:28,fill:'#b7d0d7'}).textContent='До фильтра';svg(s,'text',{x:329,y:28,fill:'#b7d0d7'}).textContent='Фильтрат';
 for(let i=0;i<20;i++){const x=50+(i*53)%214,y=54+(i*37)%109;if(sand&&i%3===0)svg(s,'rect',{x,y,width:13,height:8,fill:'#ffbf7e'});
  if(salt){svg(s,'circle',{cx:x+4,cy:y+7,r:2.6,fill:'#81edcf'});svg(s,'circle',{cx:x+306,cy:y+7,r:2.6,fill:'#81edcf'});}
 }
 numbers(r,['Песок: '+(sand?'задержан':'в пробе нет'),'Растворённая соль: '+(salt?'прошла с водой':'в пробе нет')]);
 add(r,'p','Мутность может указывать на взвесь. Прозрачная вода не обязательно свободна от растворённых веществ.','output')})
}
function gene(){
 const {c,r}=prepare('Наследование одного признака','Это условная модель с двумя аллелями одного гена и полным доминированием, а не прогноз для реальных людей.');
 const types=[['AA','AA'],['Aa','Aa'],['aa','aa']],a=field(c,'Родитель 1',types,'Aa'),b=field(c,'Родитель 2',types,'Aa');
 waitFor(r,c,'Построить решётку',()=>{r.replaceChildren();const q=add(r,'div','','grid'),counts={AA:0,Aa:0,aa:0};
 for(const x of a.value)for(const y of b.value){const xy=(x+y).split('').sort().join('');counts[xy]++;add(q,'div',x+' + '+y+' = '+xy)}
 numbers(r,Object.entries(counts).map(([k,v])=>k+': '+v*25+'%'));add(r,'p','В каждом из четырёх равновероятных сочетаний по одному аллелю от каждого родителя. Процент — вероятность для одного потомка, а не гарантия доли в маленькой семье.','output')})
}
function rate(){
 const {c,r}=prepare('Катализ и равновесие','Два одинаковых реактора и одинаковая температура. Выбери, как усилить действие катализатора в первом. Второй остаётся контролем.');
 const a=field(c,'Катализатор первого реактора',[['1','Нет'],['1.65','Слабее'],['2.8','Сильнее']],'2.8');
 waitFor(r,c,'Сравнить траектории',()=>{r.replaceChildren();const k=+a.value,f=(t,m)=>72*(1-Math.exp(-.17*t*m));
 numbers(r,['Конечная доля продукта в модели: 72% в обоих','Через 5 мин: '+Math.round(f(5,k))+'% и '+Math.round(f(5,1))+'%']);
 chart(r,'Модель: подход к одинаковому равновесию','Время · 20 мин','Доля продукта, %',20,100,[['#81edcf',arr(20,i=>f(i,k))],['#ffbf7e',arr(20,i=>f(i,1))]]);
 add(r,'p',k===1?'Условия полностью одинаковы, поэтому кривые совпали.':'С катализатором равновесие достигается быстрее, но конечный состав при неизменных условиях не меняется.','output')})
}
const labs={light,filter,gene,rate};document.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-lab]').forEach(k=>k.setAttribute('aria-pressed',String(k===b)));labs[b.dataset.lab]()});light();
})();
