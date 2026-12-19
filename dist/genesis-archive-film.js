/* Original fixed-camera archive picture; rendered footage, not a series of static title cards. */
(function(host){
'use strict';
function mount(canvas,{reduced=false}={}){
 const c=canvas.getContext('2d');canvas.width=768;canvas.height=420;
 const W=canvas.width,H=canvas.height;
 function line(a,b,f,g,s,width=1){c.strokeStyle=s;c.lineWidth=width;c.beginPath();c.moveTo(a,b);c.lineTo(f,g);c.stroke();}
 function box(x,y,w,h,top,face,side){
  c.fillStyle=face;c.fillRect(x,y,w,h);c.fillStyle=top;c.beginPath();c.moveTo(x,y);c.lineTo(x+19,y-13);c.lineTo(x+w+19,y-13);c.lineTo(x+w,y);c.fill();
  c.fillStyle=side;c.beginPath();c.moveTo(x+w,y);c.lineTo(x+w+19,y-13);c.lineTo(x+w+19,y+h-13);c.lineTo(x+w,y+h);c.fill();
 }
 function figure(x,y,s,t,{coat='#9fb7c3',skin='#c6aaa5',angle=1,panic=0}={}){
  const dx=reduced?0:Math.sin(t*1.67)*2;c.save();c.translate(x+dx,y);c.scale(s,s);c.scale(angle,1);
  c.fillStyle='#153144';c.beginPath();c.ellipse(0,122,45,11,0,0,Math.PI*2);c.fill();
  c.fillStyle='#3d576a';c.fillRect(-18,60,15,62);c.fillRect(6,61,15,62);c.fillStyle='#23374b';c.fillRect(-21,118,22,10);c.fillRect(2,118,24,10);
  c.fillStyle=coat;c.beginPath();c.moveTo(-21,-14);c.bezierCurveTo(-15,-25,19,-20,26,-15);c.lineTo(32,72);c.lineTo(-27,72);c.closePath();c.fill();
  c.fillStyle='#69899d';c.fillRect(9,-9,4,79);
  c.fillStyle=skin;c.beginPath();c.ellipse(3,-39,18,24,0,0,Math.PI*2);c.fill();
  c.fillStyle='#365265';c.beginPath();c.ellipse(-1,-51,18,11,-.26,0,Math.PI*2);c.fill();
  c.fillRect(-10,-49,7,17);
  const a=reduced?0:Math.sin(t*2.7)*.30+panic*.68;
  c.save();c.translate(20,-12);c.rotate(-(a+.20));c.fillStyle=coat;c.fillRect(-7,-1,15,42);c.translate(0,38);c.rotate(a+.12);c.fillRect(-6,-3,13,26);c.fillStyle=skin;c.fillRect(-5,21,11,9);c.restore();
  c.save();c.translate(-19,-11);c.rotate(a*.51+.20);c.fillStyle='#819ead';c.fillRect(-7,-2,15,50);c.fillStyle=skin;c.fillRect(-4,46,10,10);c.restore();
  c.restore();
 }
 function draw(q){
  if(!c||!q)return;
  const t=q.t||0,view=q.view||'stable',shake=reduced?0:view==='warning'?Math.sin(t*10.4)*.68:0;
  const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1b2c3b');bg.addColorStop(1,'#0d1b27');c.fillStyle=bg;c.fillRect(0,0,W,H);
  c.save();c.translate(shake,0);
  c.fillStyle='#263e50';c.beginPath();c.moveTo(0,252);c.lineTo(W,241);c.lineTo(W,420);c.lineTo(0,420);c.fill();
  for(let i=0;i<8;i++){const x=i*106-27;line(389,243,x,420,'#3f5b69',2);}
  for(let i=0;i<6;i++)line(0,251+i*i*6,W,245+i*i*6,'#395263',1);
  for(let i=0;i<8;i++){
   const x=i*105-34;c.fillStyle='#365064';c.fillRect(x,57,79,180);
   c.fillStyle='#264354';c.fillRect(x+5,64,69,162);
   c.fillStyle='#1b2e3e';c.fillRect(x+9,122,60,10);
   line(x+8,78,x+68,78,'#5b8396',2);
  }
  for(const x of [115,257,511,632]){
   c.fillStyle='#819dab';c.fillRect(x,15,89,13);
   c.fillStyle='#9bbaca';c.fillRect(x+8,25,74,7);
  }
  box(47,252,159,61,'#627e8d','#437085','#305365');
  box(567,242,135,58,'#687c8b','#466177','#2d4359');
  box(326,215,145,78,'#748ca5','#506e87','#394b65');
  for(let i=0;i<8;i++){const x=342+i*13;c.fillStyle=i%3?'#a1cce3':'#d99c99';c.fillRect(x,229,6,3);}
  const v=c.createRadialGradient(397,180,4,397,180,81);v.addColorStop(0,'#abe3f4ad');v.addColorStop(.72,'#78b0d359');v.addColorStop(1,'#7297c100');c.fillStyle=v;c.fillRect(314,98,165,165);
  c.strokeStyle='#8cc6e2';c.lineWidth=2;c.beginPath();c.ellipse(394,177,38+Math.sin(reduced?0:t*3.0)*2,28,0,0,7);c.stroke();
  if(view!=='protocol'){
   figure(255,235,1.05,t,{coat:'#a7bac5',skin:'#b8b39d',angle:1,panic:view==='warning'?.61:0});
   figure(490,227,1.06,t+.8,{coat:'#788fa2',skin:'#ab8a7f',angle:-1,panic:view==='warning'?.45:0});
  }else{
   c.fillStyle='#12172bd8';c.fillRect(0,0,W,H);
   c.strokeStyle='#b595c6';c.lineWidth=2;c.strokeRect(84,131,601,151);
   c.fillStyle='#c6b5e5';c.font='bold 34px monospace';c.textAlign='center';c.fillText('НОЙ',384,185);
   c.font='19px monospace';c.fillText('ПРОТОКОЛ СОХРАНЕНИЯ АКТИВИРОВАН',384,223,560);
   c.textAlign='start';
  }
  c.restore();
  c.fillStyle=view==='warning'?'#dca2ac':'#a7c7d8'; c.font='18px monospace';c.fillText('01.10.2089 / 03:17 UTC',16,29);
  c.font='12px monospace';c.fillText('АРХИВНАЯ КАМЕРА 17 · ЭКСПЕРИМЕНТ A–17',16,49);
  if(!reduced){for(let i=0;i<H;i+=4){c.fillStyle=i%4?'#08121d2b':'#06101b2c';c.fillRect(0,i,W,1);}}
  const edge=c.createRadialGradient(W/2,H/2,112,W/2,H/2,395);edge.addColorStop(0,'#060d1700');edge.addColorStop(1,'#08101b65');c.fillStyle=edge;c.fillRect(0,0,W,H);
 }
 return {draw};
}
host.EdenGenesisArchiveFilm={mount};
})(window);
