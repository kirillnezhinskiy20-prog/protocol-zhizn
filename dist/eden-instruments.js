/* A cutaway in each teaching instrument. Only values produced by the local simulation are drawn. */
(function(host){
 'use strict';
 function show(body,mode,reading,action=false){
  const block=document.createElement('div');block.className='eden-cutaway';
  const clamp=x=>Math.min(1,Math.max(0,+x||0));
  const text=(x,y,s,size=11)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="#d3f5ff" stroke="none">'+s+'</text>';
  const move=action?' class="act189"':'';
  const box=(x,y,w,h,fill='#1d3845',stroke='#75a5b6')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+fill+'" stroke="'+stroke+'"/>';
  let drawing='',caption='';
  if(mode==='gas'){
   const pressure=+reading.pressure,ox=+reading.oxygen;
   const pitch=clamp((pressure-60)/90)*146-73;
   drawing=box(14,32,55,43)+box(24,18,35,15)+box(34,12,16,6,'#65c9f1')+
    '<path d="M42 12 Q48 4 87 9 T136 25V53H174" fill="none" stroke="#718a99" stroke-width="5"/>'+
    '<g class="probe189">'+box(164,43,35,20)+box(193,47,19,12,'#bed2d7')+'</g>'+
    box(204,10,140,68,'#0b2028')+
    '<path d="M215 61 A36 36 0 0 1 287 61" stroke-width="4" fill="none" stroke="#619bb1"/>'+
    '<g transform="rotate('+pitch+' 251 61)"><path d="M251 61v-31" stroke="#9fe7fb" stroke-width="2"/></g><circle cx="251" cy="61" r="4" fill="#effaff"/>'+
    text(293,40,pressure.toFixed(1),14)+text(294,55,'кПа')+text(22,58,'ПРОБА',11)+text(77,74,'O₂  '+ox+'%');
   caption='Газовый датчик. Шкала от 60 до 150 кПа';
  }else if(mode==='bio'){
   const w=clamp(reading.water/40)*25,scale=reading.growth==null?.76:clamp(reading.growth)*.64+.36;
   drawing=box(119,52,109,26)+box(123,76-w,101,w,'#2983ad','#439cc5')+
    '<g transform="translate(177 54) scale('+scale+')"><path d="M0 0V-38M0-15L-25-31M0-23L25-40M0 0L-14 17M0 0L8 16" stroke="#88c5a2" stroke-width="2" fill="none"/>'+
    '<path d="M0-14 Q-34-5 -39-35 Q-9-33 0-14M0-21Q0-44 36-45Q28-23 0-21" fill="#7abc83" stroke="#a9d795"/></g>'+
    '<g'+move+'>'+box(93,7,10,23)+box(96,30,4,10,'#b3e8fa')+'<path d="M98 40Q98 52 133 58" stroke="#85dff8" stroke-dasharray="3 4" stroke-width="3" fill="none" opacity="'+(w?1:0)+'"/></g>'+
    text(15,35,'ПОЛИВ')+text(15,55,reading.water==null?'—':Number(reading.water)+' мл',16)+text(259,35,'СВЕТ')+text(259,55,Number(reading.level)+'%',16)+
    '<path d="M153 6H230" stroke="#bcf5ff" stroke-width="4" opacity="'+(.15+.85*clamp(reading.level/100))+'"/>';
   caption='Гидропоника. Условное состояние растения';
  }else{
   const total=+reading.total||0;
   drawing=box(163,20,52,58,'#12303b')+box(166,76-47*clamp(total/100),46,47*clamp(total/100),'#437a96','#7ab7c8')+
    '<g'+move+'>'+box(151,3,14,24)+box(156,27,4,11,'#daeff4')+(action?'<path d="M158 38L175 54" stroke="#a4ebff" stroke-width="3" stroke-dasharray="3 5"/>':'')+'</g>'+
    text(22,41,'ПИПЕТКА')+text(22,60,Number(reading.ml)+' мл',14)+text(236,41,'В СОСУДЕ')+text(236,60,total+' мл',15);
   for(let i=0;i<5;i++)drawing+=box(167,27+10*i,i%2?7:13,1,'#e1f4ff');
   caption='Добавление выбранной порции';
  }
  block.innerHTML='<svg viewBox="0 0 360 86" role="img" aria-label="'+caption+'" fill="none" xmlns="http://www.w3.org/2000/svg">'+drawing+'</svg>';
  body.appendChild(block);
 }
 host.EdenInstruments={show};
})(window);
