/* Scene review for the EDEN MCP tools. No uploads, progress or credentials. */
(function(host){
 'use strict';
 const scenes={
  lockers:['Шкафы медотсека',[-6.22,1.42,31.29,-7.64,1.18,30.18]],
  stock:['Шкафы лаборатории',[5.28,1.38,20.06,6.94,1.36,21.52]],
  med:['Медотсек',[1.15,1.7,33.85,-.55,1.28,26.45]],
  lab:['Лаборатория',[0,1.7,25.55,.18,1.25,18.5]],
  suit:['Костюм',[-1.10,1.64,33.18,-2.47,1.13,34.8]],
  bench:['Стол смесей',[3.67,1.23,23.31,4.9,1.03,21.93]],
  chem:['Переливание',[4.87,1.62,23.14,4.90,1.29,21.92]],
  leaves:['Ботанический модуль',[-5.73,1.81,21.64,-7.21,1.62,21.52]],
  bio:['Гидропоника',[-4.9,1.66,23.4,-4.88,1.29,21.92]],
  water:['Полив картриджа',[-4.9,1.66,23.4,-4.88,1.29,21.92]],
  dose:['Мерная пипетка',[4.87,1.62,23.14,4.9,1.29,21.92]],
  gas:['Газовый датчик',[4.87,1.62,23.14,4.9,1.29,21.92]],
  fitting:['Примерка брони',[-1.10,1.64,33.18,-2.47,1.13,34.8]],
  breach:['Пролом в медотсеке',[-2.37,1.67,31.42,-2.70,1.16,28.5]],
  monster:['Первый контакт',[-2.37,1.67,31.42,-2.70,1.16,28.5]],
  portal:['Портал',[0,1.62,21.36,0,.92,18.39]],
  bed:['Койка',[-3.54,1.68,32.23,-5.35,1.09,30.4]],
  pod:['Капсула',null]
 };
 const modes=['low','medium','high','ultra','cinema'];
 function parse(s){
  const search=new URLSearchParams(s),id=search.get('review'),q=search.get('quality');
  return Object.prototype.hasOwnProperty.call(scenes,id)?{id,q:modes.includes(q)?q:null}:null;
 }
 function viewControl(){
  const view={x:0,y:0,zoom:1,held:false};
  const clamp=(n,cap)=>Math.max(-cap,Math.min(cap,n));
  view.turn=(x,y)=>{
   view.held=true;view.x=clamp(view.x+x/view.zoom,1.10);view.y=clamp(view.y+y/view.zoom,.67);
  };
  view.magnify=n=>{view.zoom=Math.round(Math.max(1,Math.min(3,n))*100)/100};
  view.center=()=>{view.x=view.y=0;view.zoom=1;view.held=false};
  view.apply=camera=>{
   if(view.y||view.x){camera.rotateY(view.x);camera.rotateX(view.y)}
   if(camera.zoom!==view.zoom){camera.zoom=view.zoom;camera.updateProjectionMatrix()}
  };
  return view;
 }
 function controls(page,view){
  const area=page.querySelector('.review-surface'),pause=page.querySelector('.lockCamera'),minus=page.querySelector('.zoomOut'),plus=page.querySelector('.zoomIn'),center=page.querySelector('.resetView'),measure=page.querySelector('.readZoom');
  const pointers=new Map();
  const paint=()=>{
   minus.disabled=view.zoom<=1;plus.disabled=view.zoom>=3;
   measure.textContent=view.zoom.toFixed(2).replace(/0$/,'').replace('.',',')+'×';
   pause.textContent=view.held?'▶':'Ⅱ';
   pause.setAttribute('aria-label',view.held?'Возобновить показ':'Остановить показ');
   pause.setAttribute('aria-pressed',String(view.held));
   area.classList.toggle('free',view.held);
  };
  pause.onclick=()=>{view.held=!view.held;paint()};
  center.onclick=()=>{view.center();paint()};
  const zoom=n=>{view.held=true;view.magnify(n);paint()};
  plus.onclick=()=>zoom(view.zoom+.25);minus.onclick=()=>zoom(view.zoom-.25);
  area.onwheel=e=>{e.preventDefault();zoom(view.zoom+(e.deltaY<0?.25:-.25))};
  area.onpointerdown=e=>{
   if(e.button!==0||pointers.size>=2)return;
   area.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
  };
  area.onpointermove=e=>{
   const p=pointers.get(e.pointerId);if(!p)return;
   const [x,y]=p;
   if(pointers.size===2){
    const other=[...pointers.values()].find(a=>a!==p);
    const prev=Math.hypot(x-other[0],y-other[1]),next=Math.hypot(e.clientX-other[0],e.clientY-other[1]);
    if(prev>4&&next>4)zoom(view.zoom*next/prev);
   }else{
    const ratio=1.48/Math.max(260,area.clientHeight);
    view.turn((e.clientX-x)*ratio,(e.clientY-y)*ratio);paint();
   }
   p[0]=e.clientX;p[1]=e.clientY;
  };
  area.onpointerup=area.onlostpointercapture=area.onpointercancel=e=>pointers.delete(e.pointerId);
  area.ondblclick=center.onclick;
  area.onkeydown=e=>{
   const d={ArrowLeft:[.075,0],ArrowRight:[-.075,0],ArrowUp:[0,.075],ArrowDown:[0,-.075]}[e.key];
   if(d)view.turn(...d);
   else if(e.key==='+'||e.key==='=')zoom(view.zoom+.25);
   else if(e.key==='-')zoom(view.zoom-.25);
   else if(e.key===' ')pause.onclick();
   else if(e.key==='0')center.onclick();
   else return;
   e.preventDefault();paint();
  };
  paint();
 }
 function mount(prepare,render){
  if(!host.location?.search)return;
  const options=parse(host.location.search);if(!options)return;
  const {id,q}=options,[title,pose]=scenes[id],page=document.createElement('section');
  page.setAttribute('aria-label','Осмотр сцены');page.id='edenReview';
  const menu=document.getElementById('menu');if(menu)menu.inert=true;
  const view=viewControl();
  const sceneOptions=Object.entries(scenes).map(([v,[label]])=>'<option value="'+v+'"'+(id===v?' selected':'')+'>'+label+'</option>').join('');
  page.innerHTML='<div class="review-head"><span>ЭДЕМ  /  200</span><select aria-label="Выбрать сцену">'+sceneOptions+'</select><a href="./'+(q?'?quality='+q:'')+'">В игру</a></div>'+
   '<div class="review-gate"><b>'+title+'</b><span>Осмотр без записи прогресса. '+'Проведи по экрану, чтобы остановить камеру и оглядеться. Разведи два пальца для приближения.'+'</span><button>Открыть сцену</button></div>'+
   '<div class="review-surface" hidden tabindex="0" role="region" aria-label="Поворот камеры пальцем, мышью или стрелками"></div>'+
   '<div class="review-report" hidden><button class="lockCamera" aria-label="Остановить показ">Ⅱ</button><button class="zoomOut" aria-label="Отдалить">−</button><span class="readZoom">1×</span><button class="zoomIn" aria-label="Приблизить">+</button><button class="resetView" aria-label="Сбросить ракурс">↺</button>'+
   '<details><summary>FPS</summary><div><output>Прогрев сцены…</output><button class="copyPerf" disabled>Копировать замер</button></div></details></div>';
  document.body.appendChild(page);
  const gate=page.querySelector('.review-gate'),go=gate.querySelector('button'),report=page.querySelector('.review-report'),output=report.querySelector('output'),copy=report.querySelector('.copyPerf');
  const pick=page.querySelector('select'),area=page.querySelector('.review-surface');
  pick.onchange=()=>{
   if(!Object.prototype.hasOwnProperty.call(scenes,pick.value))return;
   host.location.assign('./?review='+pick.value+(q?'&quality='+q:''));
  };
  controls(page,view);
  let sample=null;
  copy.onclick=async()=>{if(!sample)return;const data=JSON.stringify(sample);
   try{await navigator.clipboard.writeText(data);copy.textContent='Скопировано';setTimeout(()=>copy.textContent='Копировать замер',1800);}
   catch{host.prompt('Скопируй замер для анализа',data);}
  };
  function fail(e){
   console.error(e);page.classList.remove('viewing');gate.hidden=false;report.hidden=true;area.hidden=true;
   gate.querySelector('span').textContent='Не удалось отрисовать сцену. Проверь поддержку WebGL и попробуй снова.';
   go.textContent='Обновить';go.disabled=false;go.onclick=()=>host.location.reload();
  }
  go.onclick=()=>{
   go.disabled=true;go.textContent='Загрузка…';
   requestAnimationFrame(()=>{
    try{
     const quality=prepare(id,q);
     gate.hidden=true;report.hidden=false;area.hidden=false;page.classList.add('viewing');
     area.focus({preventScroll:true});
     let time=0,last=0,frames=[],pause=false;
     document.addEventListener('visibilitychange',()=>{last=0;frames=[];pause=document.hidden});
     function frame(now){
      if(!page.isConnected)return;
      if(pause){requestAnimationFrame(frame);return}
      const ms=last?now-last:0;last=now;
      const dt=view.held?0:Math.min(.1,ms*.001);time+=dt;
      try{
       const info=render(id,pose,quality,time,dt,view);
       if(time>1.5&&ms>0&&!view.held)frames.push(ms);
       if(frames.length===60){
        const fps=Math.round(60000/frames.reduce((a,b)=>a+b,0)*10)/10;
        const p95ms=Math.round(frames.slice().sort((a,b)=>a-b)[56]*10)/10;
        sample={scene:id,quality,fps,p95ms,build:200,...info};
        output.textContent=quality+' · '+fps+' FPS · 95% ≤ '+p95ms+' мс';
        copy.disabled=false;frames=[];
       }
      }catch(e){fail(e);return}
      requestAnimationFrame(frame);
     }
     requestAnimationFrame(frame);
    }catch(e){fail(e)}
   });
  };
  go.focus();
 }
 host.EdenReview={scenes,parse,mount,viewControl,quality:s=>{const q=new URLSearchParams(s).get("quality");return modes.includes(q)?q:null}};
})(window);
