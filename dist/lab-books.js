/* Original field handbooks. References are for fact checking, not copied text. */
(function(host){
'use strict';
const books=Object.freeze({
 basicBio:Object.freeze({name:'Общая биология · базовая',tag:'БИО 01',color:0x569b83,topic:'Два растения, один вопрос',text:'Поставь оба образца в одинаковые условия, затем измени только свет или полив. Кислород в модели показывает итог: фотосинтез добавляет его, а дыхание расходует. Сравни каждое число с начальным и с контролем.',route:'botanyPractice',task:'Открыть опыт с растением'}),
 advancedBio:Object.freeze({name:'Общая биология · профильная',tag:'БИО 02',color:0x307d64,topic:'Как читать поперечный срез листа',text:'Кожица отделяет лист от внешней среды. В столбчатой ткани много хлоропластов. Проводящий пучок включает ткани, по которым движутся вода и растворённые вещества. Схема показывает расположение, а не размеры реальных клеток.',route:'leafSlide',task:'Открыть готовый срез листа'}),
 basicChem:Object.freeze({name:'Общая химия · базовая',tag:'ХИМ 01',color:0x5a92c9,topic:'Что остаётся в прозрачной пробе',text:'Взвесь состоит из частиц, которые можно задержать фильтром. Растворённое вещество при обычной фильтрации может остаться в жидкости. Прозрачность не показывает состав; проверь, что задержалось и что прошло.',route:'filter',task:'Открыть стол смесей'}),
 advancedChem:Object.freeze({name:'Общая химия · профильная',tag:'ХИМ 02',color:0x42658e,topic:'Давление смеси и её состав',text:'В модели идеального газа вклад каждого компонента в общее давление пропорционален его доле. При фиксированном объёме нагрев меняет общее давление и вклады отдельных газов, но сам по себе не меняет их доли.',route:'gasPractice',task:'Открыть газовый анализ'})
});
const pose=Object.freeze({x:5.86,y:1.55,z:24.06});
function build(T,document,parent){
 const root=new T.Group();root.name='eden-study-books';root.position.set(pose.x,pose.y,pose.z);root.rotation.y=-Math.PI/2;parent.add(root);
 const make=(key,w,h,d,color,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.72}));m.name=key;m.position.set(x,y,z);root.add(m);return m;};
 make('wall-shelf',.93,.035,.25,0x405569,0,-.19,0);
 let i=0;
 for(const [key,book] of Object.entries(books)){
  const x=(i++-1.5)*.177;
  make(key,.145,.29,.135,book.color,x,-.025,.014);
  const c=document.createElement('canvas');c.width=128;c.height=192;
  const g=c.getContext('2d');const bookFace=book.color.toString(16).padStart(6,'0');
  if(!g)continue;
  g.fillStyle='#'+bookFace;g.fillRect(0,0,128,192);g.fillStyle='#f4fdff';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText(book.tag,64,96);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const label=new T.Mesh(new T.PlaneGeometry(.136,.205),new T.MeshBasicMaterial({map}));
  label.position.set(x,-.025,.083);root.add(label);
 }
 return root;
}
host.EdenLabBooks=Object.freeze({books,pose,build});
})(typeof window==='undefined'?globalThis:window);
