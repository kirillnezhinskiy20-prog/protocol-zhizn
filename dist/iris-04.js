/* IRIS-04, a white and blue original clinic companion. */
(function(host){
'use strict';
function mount(T,doc,scene,{low=false,reduced=false}={}){
 const root=new T.Group();scene.add(root);
 const joint=(p,x,y,z)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
 const body=joint(root,0,.98,0),head=joint(body,0,.56,.018);
 const bag=[];
 const sphere=new T.SphereGeometry(1,low?13:22,low?8:15),box=new T.BoxGeometry(1,1,1),
  cyl=new T.CylinderGeometry(.50,.50,1,low?12:20),bevel=new T.CylinderGeometry(.51,.68,1,6),
  ring=new T.TorusGeometry(.90,.09,7,30);
 bag.push(sphere,box,cyl,bevel,ring);
 const c=(n,r=.45,m=.22)=>new T.MeshStandardMaterial({color:n,roughness:r,metalness:m}),e=n=>new T.MeshBasicMaterial({color:n});
 const mat={white:c(0xb7ccd4),gloss:c(0xe4f0f3,.36,.25),ice:c(0x6da4b6,.43,.48),teal:e(0x96edff),
  dark:c(0x263e50,.31,.51),seal:c(0x132937,.61,.23),violet:e(0xa6c8fe),scan:new T.MeshBasicMaterial({color:0x9ce3ff,transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending})};
 bag.push(...Object.values(mat));
 const a=(p,k,g,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(g,mat[k]);p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);return m;};
 // Torso plates overlap the mechanical spine instead of exposing primitive joints from the front.
 a(body,'dark',sphere,0,.18,0,.30,.39,.22);
 a(body,'white',sphere,0,.245,.088,.29,.315,.179);
 a(body,'gloss',sphere,0,.349,.137,.29,.197,.167);
 a(body,'white',sphere,0,.22,-.142,.265,.321,.166);
 a(body,'ice',sphere,0,.081,.087,.257,.107,.194);
 a(body,'seal',sphere,0,-.045,0,.217,.078,.164);
 for(const side of [-1,1]){
  a(body,'ice',bevel,side*.219,.204,.149,.124,.310,.105,.17,side*.22,side*.24);
  for(let i=0;i<5;i++)a(body,'seal',box,side*.12,.096+i*.029,.247,.038,.013,.019,0,0,side*.13);
  a(body,'teal',box,side*.167,.285,.274,.087,.035,.017,0,0,side*-.20);
 }
 const medPanel=doc?.createElement('canvas');
 if(medPanel){
  medPanel.width=128;medPanel.height=128;const p=medPanel.getContext('2d');if(p){
   p.fillStyle='#336777';p.fillRect(0,0,128,128);p.strokeStyle='#a5d6e5';p.lineWidth=5;p.strokeRect(4,4,120,120);
   p.fillStyle='#c9e8ee';p.fillRect(57,17,14,54);p.fillRect(38,35,52,15);p.font='bold 21px monospace';p.fillText('ИРИС 04',19,99);
   const tex=new T.CanvasTexture(medPanel);tex.encoding=T.sRGBEncoding;const mt=new T.MeshBasicMaterial({map:tex});const bg=new T.PlaneGeometry(.127,.127);bag.push(tex,mt,bg);
   const q=new T.Mesh(bg,mt);body.add(q);q.position.set(0,.27,.302);
  }
 }
 a(head,'seal',cyl,0,.01,0,.231,.136,.224);a(head,'white',sphere,0,.169,0,.241,.179,.221);
 a(head,'gloss',sphere,0,.236,-.022,.222,.129,.215);a(head,'ice',sphere,0,.079,.049,.210,.101,.159);
 a(head,'dark',sphere,0,.175,.064,.210,.109,.191);
 const eyeParts=[];
 for(const side of [-1,1]){
  a(head,'ice',cyl,side*.222,.177,0,.11,.075,.11,0,0,Math.PI*.5);
  a(head,'teal',ring,side*.268,.177,0,.030,.030,.035,0,Math.PI/2);
  const lens=a(head,'teal',sphere,side*.080,.181,.235,.044,.024,.016,0,side*.14,side*-.18);eyeParts.push(lens);
 }
 a(head,'violet',sphere,0,.106,.217,.025,.014,.025);
 const marker=a(head,'scan',ring,0,.032,.484,.27,.27,.13);marker.visible=false;
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const shoulder=joint(body,side*.337,.366,.022),elbow=joint(shoulder,side*.047,-.286,.004),palm=joint(elbow,0,-.269,.013);
  a(shoulder,'seal',sphere,0,0,0,.112,.12,.112);
  a(shoulder,'white',sphere,side*.039,.011,.036,.128,.132,.124);
  a(shoulder,'ice',cyl,side*.038,-.131,0,.128,.249,.149,0,0,side*.085);
  a(shoulder,'gloss',sphere,side*.041,-.139,.021,.082,.139,.084);
  a(elbow,'dark',sphere,0,.004,.014,.087,.087,.085);
  a(elbow,'white',sphere,0,-.122,.02,.094,.156,.085);
  a(elbow,'ice',sphere,0,-.164,.051,.066,.094,.050);
  a(palm,'gloss',sphere,0,-.041,.033,.061,.084,.052);
  for(let i=0;i<4;i++)a(palm,'dark',sphere,(i-1.5)*.021,-.085,.06,.010,.048,.017,.19);
  arms.push({side,shoulder,elbow,palm});
  const thigh=joint(body,side*.123,-.060,-.040),knee=joint(thigh,0,-.414,.027),foot=joint(knee,0,-.393,0);
  a(thigh,'dark',sphere,0,.007,0,.091,.101,.103);
  a(thigh,'ice',cyl,0,-.171,0,.141,.29,.152);
  a(thigh,'white',sphere,0,-.194,.058,.099,.188,.075);
  a(knee,'dark',sphere,0,.007,.023,.084,.084,.083);
  a(knee,'gloss',sphere,0,-.176,.033,.085,.173,.082);
  a(knee,'ice',cyl,0,-.22,-.016,.126,.26,.12);
  a(foot,'dark',sphere,0,-.055,.052,.095,.051,.164);
  a(foot,'white',sphere,0,-.033,.079,.089,.059,.140);
  a(foot,'teal',box,0,-.048,.185,.066,.026,.023);
  legs.push({side,thigh,knee,foot});
 }
 function pose({x=0,z=0,y=0,yaw=0,clock=0,speed=0,inspecting=false,scanning=false}={}){
  root.position.set(x,y,z);root.rotation.y=yaw;
  const walk=speed>.18,s=clock*8.15;
  body.position.y=.98+(walk?Math.sin(s*2)*.018:reduced?0:Math.sin(clock*1.35)*.008);
  head.rotation.x=scanning?.19:inspecting?.15:reduced?0:Math.sin(clock*.9)*.031;
  head.rotation.y=!walk&&!reduced?Math.sin(clock*.77)*.115:0;
  marker.visible=scanning;marker.rotation.z=clock*1.42;marker.position.z=.30+(!reduced?.37*(.5+.5*Math.sin(clock*7.0)):0);
  let blink=!reduced&&Math.sin(clock*1.95)>.974?.20:1;
  for(const a of eyeParts)a.scale.y=.024*blink;
  for(const l of legs){
   const f=Math.sin(s+(l.side===1?Math.PI:0));
   l.thigh.rotation.x=walk?f*.49:-.04;l.knee.rotation.x=walk?Math.max(0,-f)*.65:.07;
   l.foot.rotation.x=walk?-.20*f:0;
  }
  for(const a of arms){
   a.shoulder.rotation.x=inspecting&&a.side===1?-.82:walk?Math.sin(s-a.side*1.55)*.32:-.11;
   a.shoulder.rotation.z=a.side*.11;a.elbow.rotation.x=inspecting&&a.side===1?-1.14:-.24;
  }
 }
 return {root,pose,dispose(){scene.remove(root);bag.forEach(q=>q.dispose());}};
}
host.EdenIris04={mount};
})(window);
