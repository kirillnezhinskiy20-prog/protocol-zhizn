/* Original, low-poly Eden interactive equipment. All visible surfaces assembled here. */
(function(host) {
  'use strict';
  const builds = new WeakMap();
  function factory(T) {
    const geos = new Map(), materials = new Map(), screens = new Map();
    const cache=(map,key,fn)=>{if(!map.has(key))map.set(key,fn());return map.get(key)};
    const metallic=(color,metalness=.32,roughness=.45,glow=0)=>cache(materials,[color,metalness,roughness,glow].join(),()=>new T.MeshStandardMaterial({color,metalness,roughness,emissive:glow?color:0,emissiveIntensity:glow}));
    const shell=metallic(0x41525b,.40,.37), dark=metallic(0x121e28,.35,.55), black=metallic(0x06121b,.12,.7),
      silver=metallic(0x98aeb7,.49,.43), white=metallic(0xd0dadd,.23,.38), warning=metallic(0xed9756,.29,.45),
      orange=metallic(0xff7642,.12,.49,1), teal=metallic(0x78eee1,.08,.36,1), amber=metallic(0xfac26d,.14,.4,.83),
      mutedTeal=metallic(0x267d81,.32,.44), leaf=metallic(0x588f46,.04,.62), vein=metallic(0x9aca78,.01,.68,.11),
      soil=metallic(0x382a23,.08,.85), liquids=[metallic(0x419da4,.12,.26,.23),metallic(0xe4c082,.07,.29,.25),metallic(0x6288c4,.12,.25,.24)];
    const glass=cache(materials,'glass',()=>new T.MeshPhongMaterial({color:0x9bdadd,transparent:true,opacity:.26,shininess:110,depthWrite:false,side:T.DoubleSide}));
    const bgeo=(a,b,c)=>cache(geos,['b',a,b,c].join(),()=>new T.BoxGeometry(a,b,c));
    const rgeo=(a,b,c,rad)=>cache(geos,['r',a,b,c,rad].join(),()=>{
      const q = new T.Shape(), x=a/2,y=b/2,r=Math.min(rad,x*.9,y*.9);
      q.moveTo(-x+r,-y); q.lineTo(x-r,-y);q.quadraticCurveTo(x,-y,x,-y+r);
      q.lineTo(x,y-r);q.quadraticCurveTo(x,y,x-r,y);q.lineTo(-x+r,y);q.quadraticCurveTo(-x,y,-x,y-r);
      q.lineTo(-x,-y+r);q.quadraticCurveTo(-x,-y,-x+r,-y);
      return new T.ExtrudeGeometry(q,{depth:c,steps:1,bevelEnabled:false,curveSegments:2}).translate(0,0,-c*.5);
    });
    const cgeo=(a,b,h,n=12)=>cache(geos,['c',a,b,h,n].join(),()=>new T.CylinderGeometry(a,b,h,n));
    const sgeo=(r,n)=>cache(geos,['s',r,n].join(),()=>new T.SphereGeometry(r,n,Math.max(6,Math.round(n/2))));
    const tgeo=(r,q)=>cache(geos,['t',r,q].join(),()=>new T.TorusGeometry(r,q,6,16));
    const pgeo=(w,h)=>cache(geos,['p',w,h].join(),()=>new T.PlaneGeometry(w,h));
    const make=(g,geometry,mat,x=0,y=0,z=0)=>{const a=new T.Mesh(geometry,mat);a.position.set(x,y,z);g.add(a);return a};
    const box=(g,w,h,d,m,x,y,z)=>make(g,bgeo(w,h,d),m,x,y,z);
    const round=(g,w,h,d,m,x,y,z,r=.06)=>make(g,rgeo(w,h,d,r),m,x,y,z);
    const cylinder=(g,r1,r2,h,m,x,y,z,n)=>make(g,cgeo(r1,r2,h,n),m,x,y,z);
    const sphere=(g,r,m,x,y,z,n=12)=>make(g,sgeo(r,n),m,x,y,z);
    const torus=(g,r,q,m,x,y,z)=>make(g,tgeo(r,q),m,x,y,z);
    const pin=(g,from,to,r,m)=>{
      const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a);
      const e=cylinder(g,r,r,d.length(),m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,8);
      e.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return e;
    };
    const pivot=(parent,x,y,z)=>{const group=new T.Group();group.position.set(x,y,z);parent.add(group);return group};
    function textMaterial(kind,headline,sub,accent) {
      return cache(screens,[kind,headline,sub,accent].join('~'),()=>{
        const canvas=host.document.createElement('canvas');canvas.width=768;canvas.height=448;
        const c=canvas.getContext('2d');const bg=c.createLinearGradient(0,0,768,448);bg.addColorStop(0,'#1b3942');bg.addColorStop(.58,'#101e2a');bg.addColorStop(1,'#0c1820');
        c.fillStyle=bg;c.fillRect(0,0,768,448);
        c.strokeStyle='#4b6067';c.lineWidth=1;
        for(let x=22;x<768;x+=28){c.beginPath();c.moveTo(x,0);c.lineTo(x,448);c.stroke();}
        for(let y=22;y<448;y+=28){c.beginPath();c.moveTo(0,y);c.lineTo(768,y);c.stroke();}
        c.fillStyle='#061e28';c.fillRect(13,13,742,424);c.fillStyle='#23424a';c.fillRect(14,14,740,54);
        c.font='700 27px "Arial", sans-serif';c.fillStyle=accent;c.fillText('ЭДЕМ   //   '+kind,34,50);
        c.fillStyle='#f0fbf8';c.font='900 57px "Arial", sans-serif';
        c.fillText(headline,38,151,691);
        c.fillStyle='#a5d4ce';c.font='500 33px "Arial", sans-serif';
        c.fillText(sub,40,208,690);
        c.strokeStyle=accent;c.lineWidth=3;c.beginPath();c.moveTo(39,246);c.lineTo(730,246);c.stroke();
        c.strokeStyle='#48626a';c.lineWidth=3;c.beginPath();c.moveTo(39,375);c.lineTo(730,375);c.stroke();
        c.fillStyle='#0a2e3b';c.fillRect(41,271,689,79);
        c.fillStyle=accent;c.font='700 36px "Arial", sans-serif';c.fillText('◆  ОТКРЫТЬ ТЕРМИНАЛ',61,321,635);
        c.font='500 20px "Arial", sans-serif';c.fillStyle='#9bbcbf';c.fillText('СИГНАЛ  ·  2089-11-17',41,413);
        c.fillStyle=accent;for(let i=0;i<5;i++)c.fillRect(666+i*13,410-i*7,6,6+i*7);
        const tx=new T.CanvasTexture(canvas);tx.encoding=T.sRGBEncoding;tx.anisotropy=4;
        return new T.MeshBasicMaterial({map:tx,side:T.FrontSide});
      });
    }
    function screen(g,w,h,kind,name,sub,color,x,y,z,lean=0) {
      const o=pivot(g,x,y,z);o.rotation.x=lean;
      round(o,w+.14,h+.14,.12,black,0,0,0,.065);
      round(o,w+.065,h+.065,.04,silver,0,0,.047,.05);
      const mat=textMaterial(kind,name,sub,color);host.EdenScreenMotion?.apply(mat);
      make(o,pgeo(w,h),mat,0,0,.071);
      box(o,w*.52,.016,.02,color==='#ffad79'?orange:teal,0,-h*.5-.056,.072);
      return o;
    }
    function feet(g,w=1.1,d=.68){
      round(g,w,.11,d,black,0,.055,0,.082);
      round(g,w*.82,.06,d*.88,shell,0,.127,0,.055);
      for(const q of [-1,1])box(g,w*.22,.072,d*.78,silver,q*w*.29,.037,0);
    }
    function pedestal(g,w=.48,h=1.03){
      feet(g,w*2.15,.71);
      round(g,w,h,.32,shell,0,h*.5+.15,-.03,.047);
      round(g,w*.66,h*.72,.025,dark,0,h*.54,.144,.034);
      for(const q of [-1,1])box(g,.019,h*.73,.044,mutedTeal,q*w*.26,h*.55,.157);
      box(g,w*.45,.023,.02,teal,0,h*.52,.166);
      for(let i=0;i<4;i++)box(g,w*.3,.020,.014,silver,0,.29+i*.043,.167);
    }
    function journal(g,kind='МЕДОТСЕК',name='БОРТОВОЙ ЖУРНАЛ',sub='Аварийный протокол · экипаж не отвечает',color='#8af0dc'){
      if(name==='БОРТОВОЙ ЖУРНАЛ'){
        // Keep the original plinth envelope and tap position; reinforce the
        // stepped cast-metal housing and recess its display into a gasket.
        const navy=metallic(0x26323e,.44,.49), edge=metallic(0x5e6f7a,.56,.47);
        round(g,1.396,.10,.708,black,0,.052,0,.078);
        round(g,1.26,.085,.625,navy,0,.122,0,.062);
        round(g,1.10,.046,.53,edge,0,.173,0,.052);
        round(g,.60,.83,.303,navy,0,.59,-.025,.06);
        round(g,.48,.56,.037,black,0,.54,.137,.04);
        round(g,.44,.157,.041,navy,0,.82,.162,.024);
        box(g,.138,.016,.018,teal,-.074,.832,.189);
        box(g,.057,.016,.017,amber,.132,.832,.189);
        const satin=metallic(0x63808b,.47,.36,.065),ribbed=metallic(0x263e49,.46,.58,.038);
        // Guarded connectors inside the original base footprint.
        for(const side of [-1,1]){
          round(g,.112,.665,.144,ribbed,side*.365,.514,-.053,.023);
          round(g,.075,.438,.08,satin,side*.365,.517,.026,.015);
          for(const y of [.315,.716])box(g,.104,.057,.118,black,side*.365,y,.034);
          box(g,.048,.012,.008,teal,side*.365,.714,.097);
        }
        const plinthTag=cache(screens,'eden/medbay/log-plinth',()=>{
          const c=host.document.createElement('canvas');c.width=256;c.height=64;
          const ctx=c.getContext('2d');ctx.fillStyle='#132530';ctx.fillRect(0,0,256,64);
          ctx.fillStyle='#74c1bd';ctx.fillRect(10,9,4,46);
          ctx.fillStyle='#d2e6e5';ctx.font='bold 23px monospace';ctx.fillText('АРХИВ 01',24,33);
          ctx.fillStyle='#809eaa';ctx.font='bold 12px monospace';ctx.fillText('БЛОК ПАМЯТИ',26,51);
          for(let i=0;i<8;i++)ctx.fillRect(186+i*7,16,2+i%2,24+i%3*3);
          const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;map.anisotropy=4;
          return new T.MeshBasicMaterial({map,toneMapped:false});
        });
        make(g,pgeo(.35,.087),plinthTag,0,.674,.164);
        for(const u of [-1,1]){
          round(g,.068,.59,.060,ribbed,u*.244,.548,.138,.016);
          round(g,.027,.529,.022,satin,u*.265,.553,.168,.008);
          box(g,.215,.035,.038,satin,u*.501,.079,.311);
          for(let i=0;i<3;i++)box(g,.029,.012,.055,ribbed,u*.50+(i-1)*.063,.105,.288);
        }
        for(let i=0;i<5;i++){
          const y=.386+i*.043;
          box(g,.248,.024,.016,dark,0,y,.163);
          box(g,.207,.007,.020,edge,0,y+.004,.170);
        }
        for(const q of [-1,1]){
          round(g,.183,.072,.44,navy,q*.505,.198,-.013,.028);
          box(g,.108,.017,.024,q<0?teal:amber,q*.50,.153,.319);
          pin(g,[q*.273,.266,-.21],[q*.43,1.09,-.145],.037,dark);
          pin(g,[q*.251,.275,.04],[q*.313,1.035,-.033],.027,edge);
          for(const y of [.35,.68])cylinder(g,.017,.017,.012,edge,q*.196,y,.169,6).rotation.x=Math.PI/2;
        }
        const panel=pivot(g,0,1.49,.045);panel.rotation.x=-.24;
        round(panel,1.58,.99,.12,navy,0,0,0,.073);
        round(panel,1.525,.934,.027,edge,0,0,.046,.063);
        round(panel,1.486,.895,.029,black,0,0,.053,.056);
        // 10. Articulated stays and guard bars outside the tap surface.
        const bone10=metallic(0xa6bab9,.32,.38,.05);
        for(const q of [-1,1]){
          pin(g,[q*.49,.21,.036],[q*.626,.896,.123],.055,bone10);
          pin(g,[q*.626,.896,.123],[q*.626,1.10,.134],.067,ribbed);
          pin(g,[q*.626,.891,.065],[q*.626,.891,.192],.085,edge);
          pin(g,[q*.626,.891,.191],[q*.626,.891,.207],.046,black);
          pin(g,[q*.626,.891,.206],[q*.626,.891,.211],.027,teal);
          round(panel,.065,.713,.139,bone10,q*.759,0,.019,.016);
          for(const j of [-1,1]){
            round(panel,.076,.149,.158,ribbed,q*.754,j*.345,.015,.017);
            box(panel,.022,.086,.009,teal,q*.754,j*.345,.096);
          }
        }
        const screenFace=cache(screens,'eden/medbay/log105',()=>{
          const c=host.document.createElement('canvas');c.width=768;c.height=448;
          const g=c.getContext('2d'),wash=g.createLinearGradient(0,0,768,448);
          wash.addColorStop(0,'#102e3e');wash.addColorStop(1,'#05121d');
          g.fillStyle=wash;g.fillRect(0,0,768,448);
          g.strokeStyle='#4b939c';g.lineWidth=2;g.strokeRect(12,12,744,424);
          g.fillStyle='#153644';g.fillRect(23,23,722,48);
          g.fillStyle='#85dfd6';g.font='700 25px Arial';g.fillText('ЭДЕМ  //  МЕДОТСЕК 01',36,55);
          g.fillStyle='#f0fbff';g.font='900 51px Arial';g.fillText(name,35,125,695);
          g.fillStyle='#a1c9d2';g.font='500 27px Arial';g.fillText('Аварийный протокол · экипаж не отвечает',36,166,695);
          g.fillStyle='#0a2635';g.fillRect(32,185,512,78);
          g.strokeStyle='#245765';g.strokeRect(32,185,512,78);
          g.fillStyle='#8cdbd4';g.font='700 15px monospace';g.fillText('МОНИТОР СИГНАЛА',41,203);
          g.fillStyle='#184956';g.fillRect(32,279,704,72);
          g.strokeStyle='#73cec8';g.strokeRect(32,279,704,72);
          g.fillStyle='#d5fff6';g.font='800 34px Arial';g.fillText('◆  ОТКРЫТЬ ТЕРМИНАЛ',51,327,655);
          g.fillStyle='#75aaba';g.font='600 20px monospace';g.fillText('17.11.2089  |  ДАТА ПРОБУЖДЕНИЯ',36,402);
          const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
          return new T.MeshBasicMaterial({map:tex,toneMapped:false});
        });
        host.EdenScreenMotion?.apply(screenFace);
        make(panel,pgeo(1.44,.85),screenFace,0,0,.071);
        // A thin optical cover lets the backdrop and touch feedback stay
        // readable, with narrow cool highlights at oblique viewing angles.
        const cover=new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,
          vertexShader:`varying vec2 p;varying vec3 viewDir,n;void main(){
            p=uv;vec4 eye=modelViewMatrix*vec4(position,1.);viewDir=-eye.xyz;n=normalMatrix*normal;
            gl_Position=projectionMatrix*eye;
          }`,
          fragmentShader:`varying vec2 p;varying vec3 viewDir,n;void main(){
            vec3 e=normalize(viewDir);float facing=clamp(dot(e,normalize(n)),0.,1.);
            float fresnel=pow(1.-facing,3.8);
            float band=(p.y+.15*p.x-.84+e.x*.24)*15.;float highlight=exp(-band*band);
            float top=smoothstep(.71,.95,p.y)*(1.-smoothstep(.97,.998,p.y));
            float fade=smoothstep(.002,.040,p.x)*(1.-smoothstep(.958,.998,p.x));
            gl_FragColor=vec4(.47,.80,.85,fade*(.085*fresnel+.047*highlight*top*(.43+.57*fresnel)));
          }`
        });
        const laminate=make(panel,pgeo(1.44,.85),cover,0,0,.072);
        laminate.name='eden-journal-optical-cover';laminate.renderOrder=2;
        const contact=pivot(panel,-.37,-.169,.077);
        const feedbackMaterial=new T.MeshBasicMaterial({color:0x80e8d9,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
        const feedback=make(panel,pgeo(1.29,.138),feedbackMaterial,0,-.164,.075);feedback.name='eden-journal-contact-feedback';feedback.visible=false;
        // The scanner and waveform are on the glass; shader uniforms animate
        // both without re-uploading the screen texture.
        const scanMat=new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,
          uniforms:{angle:{value:0},tap:{value:0},ack:{value:0}},
          vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:`varying vec2 v;uniform float angle;uniform float tap;uniform float ack;
            void main(){vec2 p=v-.5;float r=length(p),a=atan(p.y,p.x);
            float sweep=fract((a-angle)*.15915494);
            float ring=1.-smoothstep(.012,.036,abs(r-.365));
            float marks=(1.-smoothstep(.008,.025,abs(r-.443)))*smoothstep(.65,.94,cos(a*12.));
            float completed=(1.-smoothstep(ack,ack+.036,fract((a+1.57)*.15915494)))*smoothstep(0.,.04,ack);
            float outer=ring*(.22+.52*pow(sweep,4.)+completed*.62);
            float inner=(1.-smoothstep(.012,.028,abs(r-.244)))*(.18+.21*cos(a*3.+angle));
            float point=1.-smoothstep(.045,.100,r);
            vec3 tint=mix(vec3(.34,.83,.80),vec3(.69,1.,.72),tap);
            gl_FragColor=vec4(tint,clamp(outer+marks*.56+inner+point*(.36+tap*.62),0.,1.));}`});
        const scanner=make(panel,pgeo(.162,.162),scanMat,.539,.006,.076);
        const waveformMat=new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,
          uniforms:scanMat.uniforms,
          vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:`varying vec2 v;uniform float angle,tap;
          void main(){
            float time=angle*.15915494;
            float s=fract(v.x*2.-time*2.);
            float pulse=.35*exp(-1900.*pow(s-.43,2.))-.30*exp(-1200.*pow(s-.48,2.))+.18*exp(-720.*pow(s-.58,2.));
            float y=.49+pulse+.07*sin((v.x-time)*37.6991)+.04*sin((v.x-time)*62.8319);
            float line=1.-smoothstep(.021,.065,abs(v.y-y));
            float sweep=1.-smoothstep(.006,.041,abs(v.x-time));
            float grid=max(1.-smoothstep(.015,.039,abs(fract(v.x*15.)-.5)),1.-smoothstep(.012,.036,abs(fract(v.y*4.)-.5)));
            vec3 tint=mix(vec3(.30,.91,.92),vec3(.69,1.,.72),tap);
            gl_FragColor=vec4(tint,clamp(.85*line+.54*sweep+.09*grid,0.,1.));
          }`});
        const waveform=make(panel,pgeo(.926,.102),waveformMat,-.183,-.020,.076);
        waveform.name='eden-journal-waveform';
        scanner.name='eden-journal-scanner';
        g.userData.journalFX={touch:contact,alpha(a){feedbackMaterial.opacity=Math.min(.25,a*1.65);feedback.visible=a>0;scanMat.uniforms.tap.value=Math.min(1,a*8);},
          progress(a){scanMat.uniforms.ack.value=Math.max(0,Math.min(1,Number(a)||0));},
          tick(ms,camera,still){waveform.visible=scanner.visible=camera.position.z>=26.25&&camera.position.z<36.7;
            if(scanner.visible)scanMat.uniforms.angle.value=still?.43:(ms*.00131)%6.2831853;},
          dispose(){feedbackMaterial.dispose();scanMat.dispose();waveformMat.dispose();cover.dispose();}};

        round(panel,1.07,.08,.21,dark,0,-.55,.18,.04);
        for(let i=0;i<6;i++)round(panel,.092,.008,.075,i===5?amber:edge,-.34+i*.135,-.504,.185,.011);
        for(const q of [-1,1]){
          pin(panel,[q*.829,-.36,.018],[q*.829,.24,.018],.030,navy);
          for(const y of [-.26,.19]){
            round(panel,.077,.113,.053,satin,q*.783,y,.034,.014);
            box(panel,.021,.061,.018,ribbed,q*.811,y,.057);
          }
          for(let i=0;i<5;i++)box(panel,.027,.023,.132,ribbed,q*.707,-.265+i*.099,-.059);
          box(panel,.013,.21,.012,q<0?teal:amber,q*.81,.095,.044);
          for(const y of [-.453,.453])cylinder(panel,.014,.014,.014,edge,q*.728,y,.071,6).rotation.x=Math.PI/2;
        }
        g.userData.tapAnchor=new T.Vector3(0,1.48,.18);
        return;
      }
      pedestal(g,.65,.95);
      pin(g,[-.27,.28,-.25],[-.50,1.08,-.13],.037,dark);
      pin(g,[.27,.28,-.25],[.5,1.08,-.13],.037,dark);
      const panel=screen(g,1.44,.85,kind,name,sub,color,0,1.49,.045,-.24);
      round(panel,1.07,.08,.21,dark,0,-.55,.18,.04);
      for(let i=0;i<6;i++)box(panel,.092,.008,.075,i===5?amber:silver,-.34+i*.135,-.504,.185);
      for(const q of [-1,1]){
        pin(panel,[q*.84,-.36,.018],[q*.84,.24,.018],.034,shell);
        round(panel,.07,.10,.018,teal,q*.81,.32,.079,.015);
      }
      g.userData.tapAnchor=new T.Vector3(0,1.48,.18);
    }
    function bench(g,w=1.74,d=.78){
      for(const q of [-1,1]) {
        round(g,.22,.89,d*.75,dark,q*(w*.43),.445,-.02,.067);
        round(g,.13,.65,.034,silver,q*(w*.43),.44,d*.36,.025);
        box(g,.33,.06,d*.9,shell,q*(w*.43),.034,-.02);
      }
      round(g,w,.12,d,white,0,.95,0,.07);
      box(g,w*.88,.04,.048,mutedTeal,0,.905,d*.5-.013);
      box(g,w*.44,.027,.02,teal,0,.913,d*.5+.018);
    }
    function flask(g,x,z,size,reagent){
      const o=pivot(g,x,1.015,z);o.scale.setScalar(size);
      cylinder(o,.129,.15,.043,glass,0,.035,0,14);
      cylinder(o,.051,.145,.29,glass,0,.198,0,14);
      cylinder(o,.05,.05,.20,glass,0,.44,0,14);
      cylinder(o,.06,.06,.031,white,0,.54,0,12);
      cylinder(o,.108,.13,.095,reagent,0,.082,0,12);
      for(let j=0;j<3;j++)box(o,.047-j*.007,.013,.008,white,.064,.125+j*.054,.063);
    }
    function chemistry(g,isWater){
      bench(g,1.8);
      screen(g,.80,.43,isWater?'ЛАБОРАТОРИЯ B':'ЛАБОРАТОРИЯ А',isWater?'АНАЛИЗ ВОДЫ':'СТОЛ СМЕСЕЙ',isWater?'Сравниваем две пробы':'Отделяем нерастворённое','#8af0dc',.36,1.64,-.25,-.11);
      flask(g,.60,.21,.76,liquids[1]);flask(g,.28,.18,.59,liquids[2]);
      flask(g,-.56,.03,1.0,liquids[0]);
      const funnel=cylinder(g,.15,.038,.16,silver,-.56,1.61,.03);funnel.rotation.z=Math.PI;
      cylinder(g,.037,.037,.08,white,-.56,1.49,.03);
      pin(g,[-.78,1.03,-.20],[-.78,1.79,-.20],.025,silver);
      pin(g,[-.78,1.73,-.20],[-.56,1.73,.02],.023,silver);
      torus(g,.11,.015,dark,-.56,1.64,.03).rotation.x=Math.PI/2;
      g.userData.tapAnchor=new T.Vector3(0,1.36,.16);
    }
    function shoot(g,x,y,z,sc) {
      for(let i=0;i<4;i++){
        const s=(i%2?1:-1),b=y+.14*i*sc;
        pin(g,[x,b,z],[x+s*.083*sc,b+.16*sc,z+(i%2?.055:-.06)*sc],.014*sc,leaf);
        const o=sphere(g,.13*sc,i%2?vein:leaf,x+s*.108*sc,b+.18*sc,z+(i%2?.043:-.06)*sc,9);
        o.scale.set(1,.36,.51);o.rotation.z=s*.65;
      }
    }
    // One foreground hydroponics cabinet aboard Eden. The greenhouse elsewhere
    // deliberately keeps the shared original plant model.
    function hydroponics(g){
      const anodized=metallic(0x415d60,.43,.43), satin=metallic(0x647b7e,.34,.43),
        gasket=metallic(0x102329,.05,.80), stem=metallic(0x397446,.08,.54),
        algae=metallic(0x306657,.11,.44), ceramic=metallic(0xabb9aa,.08,.58),
        grow=metallic(0xa6f1db,.12,.43,.75);
      round(g,1.75,.13,.77,black,0,.07,0,.069);
      round(g,1.61,.12,.68,anodized,0,.159,0,.045);
      for(const q of [-1,1]){
        round(g,.22,.71,.49,anodized,q*.605,.535,-.018,.046);
        box(g,.061,.64,.043,satin,q*.61,.535,.248);
        round(g,.16,.11,.54,shell,q*.61,.26,-.013,.028);
        round(g,.16,.11,.54,shell,q*.61,.833,-.013,.028);
      }
      round(g,.90,.54,.11,gasket,0,.50,-.192,.042);
      round(g,.74,.36,.065,anodized,0,.49,-.115,.034);
      for(let j=0;j<7;j++)box(g,.66,.012,.020,j===0?grow:satin,0,.348+j*.042,-.074);
      round(g,1.75,.13,.78,satin,0,.955,0,.062);
      round(g,1.59,.094,.622,gasket,0,1.03,0,.033);
      round(g,1.54,.063,.583,anodized,0,1.081,0,.040);
      round(g,1.38,.83,.052,gasket,0,1.535,-.245,.036);
      for(let j=0;j<9;j++)box(g,.117,.59,.017,j%2?anodized:shell,-.59+j*.148,1.522,-.214);
      round(g,1.55,.064,.59,anodized,0,1.963,0,.045);
      round(g,1.43,.071,.604,satin,0,1.902,0,.050);
      box(g,1.22,.024,.027,grow,0,1.866,.104);
      box(g,1.15,.016,.028,ceramic,0,1.873,-.156);
      for(const q of [-1,1]){
        for(const z of [-.24,.24]){
          box(g,.072,.804,.073,gasket,q*.721,1.513,z);
          round(g,.037,.77,.063,satin,q*.727,1.516,z+.006,.011);
          for(const y of [1.207,1.818]){
            cylinder(g,.014,.014,.009,shell,q*.723,y,z+.041,8).rotation.x=Math.PI/2;
          }
        }
        box(g,.038,.019,.423,satin,q*.686,1.119,0);
        const latch=round(g,.104,.074,.033,shell,q*.550,1.059,.304,.015);
        latch.rotation.z=q*.10;
        box(g,.059,.012,.020,q<0?teal:amber,q*.553,1.06,.327);
      }
      const glazing=cache(materials,'eden/hydroponics/glazing',()=>new T.ShaderMaterial({
        transparent:true,depthWrite:false,side:T.DoubleSide,
        vertexShader:`varying vec2 p;varying vec3 v;varying vec3 n;
          void main(){p=uv;vec4 mv=modelViewMatrix*vec4(position,1.);v=-mv.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*mv;}`,
        fragmentShader:`varying vec2 p;varying vec3 v;varying vec3 n;
          float seed(vec2 x){return fract(sin(dot(mod(x,91.),vec2(59.3,17.1)))*9137.33);}
          void main(){
            float edge=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
            float rim=1.-smoothstep(.005,.15,edge);
            float fresnel=pow(1.-abs(dot(normalize(v),normalize(n))),3.);
            vec2 grid=p*vec2(81.,63.),cell=floor(grid),uv=fract(grid);
            float k=seed(cell),j=seed(cell+24.);
            float drop=(1.-smoothstep(.09,.17,length(uv-vec2(.24+.5*k,.25+.48*j))))*step(.77,k);
            float overhead=pow(max(0.,1.-abs(p.y-.91-p.x*.036)*12.),3.)*.085;
            vec3 tint=mix(vec3(.095,.29,.30),vec3(.65,.89,.86),clamp(rim*.4+fresnel*.49+drop*.44,0.,1.));
            gl_FragColor=vec4(tint,clamp(.024+rim*.09+fresnel*.18+drop*rim*.23+overhead,0.,.42));
          }`
      }));
      make(g,pgeo(1.38,.75),glazing,0,1.525,.258).name='eden-hydroponics-front-glass';
      for(const q of [-1,1]){
        const side=make(g,pgeo(.427,.75),glazing,q*.728,1.525,0);
        side.name='eden-hydroponics-side-glass';side.rotation.y=q*Math.PI/2;
      }
      const paint=cache(materials,'eden/hydroponics/veins',()=>{
        const c=host.document.createElement('canvas');c.width=128;c.height=192;
        const p=c.getContext('2d'), bg=p.createLinearGradient(0,0,128,40);
        bg.addColorStop(0,'#366850');bg.addColorStop(.50,'#83bd73');bg.addColorStop(1,'#335c42');
        p.fillStyle=bg;p.fillRect(0,0,128,192);
        for(let i=0;i<500;i++){
          const x=(i*173.7)%128,y=(i*37.13)%192;
          p.fillStyle=i%2?'#22473335':'#c3d98123';p.fillRect(x,y,1+(i%3),2+(i%5));
        }
        p.strokeStyle='#c3da8db0';p.lineWidth=2.2;p.beginPath();p.moveTo(64,191);p.lineTo(64,3);p.stroke();
        for(let j=0;j<11;j++)for(const q of [-1,1]){
          const y=170-j*13;p.strokeStyle=j%2?'#9cc88a6e':'#d0dda473';p.lineWidth=1.13;
          p.beginPath();p.moveTo(64,y);p.quadraticCurveTo(64+q*28,y-9,64+q*58,y-25);p.stroke();
        }
        const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;
        return new T.MeshStandardMaterial({map:t,color:0xbbd8a4,side:T.DoubleSide,roughness:.60,emissive:0x27483b,emissiveIntensity:.23});
      });
      const mesh=cache(geos,'eden/hydroponics/leaf',()=>{
        const a=[],uv=[],ix=[];
        for(let row=0;row<=10;row++){
          const t=row/10,w=.052*Math.max(.015,Math.pow(Math.sin(Math.PI*t),.78));
          for(let col=0;col<=4;col++){
            const s=col/2-1;
            a.push(s*w+Math.sin(t*2.7)*.017,t*.217-.025*t*t,
              .061*t*t+w*(.39*(1-s*s)+.085*Math.sin(t*17)*s*s));
            uv.push(col/4,t);
            if(row&&col){const i=row*5+col;ix.push(i-6,i-5,i,i-6,i,i-1);}
          }
        }
        const leaf=new T.BufferGeometry();leaf.setAttribute('position',new T.Float32BufferAttribute(a,3));
        leaf.setAttribute('uv',new T.Float32BufferAttribute(uv,2));leaf.setIndex(ix);leaf.computeVertexNormals();return leaf;
      });
      const blade=new T.InstancedMesh(mesh,paint,38), pose=new T.Object3D();
      blade.name='eden-hydroponics-curved-leaves';blade.frustumCulled=false;
      const tones=[0x99be85,0xb7d79a,0xd7e9ae,0x93aa66].map(x=>new T.Color(x));
      let n=0;
      for(let i=0;i<7;i++){
        const x=(i-3)*.174,z=i%2?.065:-.079, h=.36 + (i*13%9)*.026, sway=(i-3)*.012;
        cylinder(g,.071,.053,.085,ceramic,x,1.14,z,12);cylinder(g,.064,.064,.018,algae,x,1.191,z,12);
        pin(g,[x,1.19,z],[x+sway,1.19+h*.58,z-.013],.009,stem);
        pin(g,[x+sway,1.19+h*.58,z-.013],[x+sway*.49,1.19+h,z+.024],.006,stem);
        for(let j=0;j<(i%2?6:5);j++){
          const t=.27+j*.119,a=(j%2?1:-1)*(.68+(i+j)%3*.24), u=x+sway*t, y=1.19+h*t;
          const vx=Math.sin(a)*.046, vz=(j%3-1)*.025;
          pin(g,[u,y,z],[u+vx,y+.026,z+vz],.0045,stem);
          const scale=.96-j*.059+(i%3)*.105;
          pose.position.set(u+vx,y+.026,z+vz);pose.rotation.set(.26+(j%3-1)*.39,(j%3-1)*.54,-a);
          pose.scale.set(scale,scale,scale);pose.updateMatrix();
          blade.setMatrixAt(n,pose.matrix);blade.setColorAt(n++,tones[(i*3+j)%4]);
        }
      }
      blade.count=n;g.add(blade);
      g.userData.tapAnchor=new T.Vector3(0,1.46,.18);
    }
    function plant(g,small=false){
      bench(g,small?1.38:1.75);
      const W=small?1.2:1.55,D=.59,H=small?.66:.87;
      round(g,W,.07,D,black,0,1.05,0,.045);
      round(g,W,.06,D,shell,0,1.09+H,0,.045);
      box(g,W-.12,H-.10,.025,glass,0,1.077+H*.5,D*.44);
      box(g,W-.12,H-.10,.025,dark,0,1.077+H*.5,-D*.44);
      for(const q of [-1,1]){
        box(g,.027,H-.10,D*.77,glass,q*W*.46,1.075+H*.5,0);
        for(const z of [-D*.43,D*.43])box(g,.043,H,.044,silver,q*W*.471,1.071+H*.5,z);
        box(g,W*.12,.028,.022,q<0?teal:amber,q*W*.39,1.096+H,D*.48);
      }
      for(let i=0;i<(small?3:5);i++){const x=(i-(small?1:2))*.23,z=i%2?.068:-.035;cylinder(g,.09,.082,.07,soil,x,1.125,z,8);shoot(g,x,1.14,z,.62+(i%3)*.10);}
      if(!small)box(g,.035,H-.15,D*.77,glass,0,1.077+H*.5,0);
      g.userData.tapAnchor=new T.Vector3(0,1.46,.18);
    }
    function microscope(g){
      bench(g,1.81);
      const a=pivot(g,-.41,1.03,.075);
      round(a,.64,.105,.48,dark,0,.06,0,.074);
      round(a,.20,.63,.24,silver,-.19,.41,-.046,.055).rotation.z=.15;
      round(a,.45,.12,.28,white,-.02,.702,-.075,.048).rotation.z=-.22;
      cylinder(a,.07,.09,.22,dark,.115,.58,-.06).rotation.z=.13;
      cylinder(a,.044,.061,.14,mutedTeal,.13,.43,-.06).rotation.z=.12;
      round(a,.38,.05,.29,shell,.07,.29,-.026,.028);
      box(a,.22,.026,.13,glass,.07,.326,-.02);
      cylinder(a,.094,.094,.07,black,-.17,.52,.11).rotation.x=Math.PI/2;
      cylinder(a,.08,.08,.045,teal,-.17,.52,.149).rotation.x=Math.PI/2;
      screen(g,.86,.48,'ЛАБОРАТОРИЯ','АНАЛИЗАТОР','Микроскоп · готов','#8af0dc',.46,1.59,-.09,-.17);
      g.userData.tapAnchor=new T.Vector3(0,1.36,.18);
    }
    function power(g,type){
      const isStreet=type.includes('УЛИЦЫ'),isHatch=type.includes('ШЛЮЗ');
      pedestal(g,.64,.90);
      round(g,1.10,.82,.39,dark,0,1.39,-.06,.08);
      round(g,.92,.75,.106,warning,0,1.38,.18,.065);
      round(g,.79,.64,.06,black,0,1.39,.234,.05);
      const shellP=round(g,.73,.106,.08,shell,0,1.142,.3,.03);shellP.rotation.z=.0;
      for(let i=0;i<6;i++)box(g,.037,.025,.023,i<3?teal:amber,-.254+i*.101,1.66,.27);
      cylinder(g,.174,.174,.072,dark,0,1.39,.28).rotation.x=Math.PI/2;
      cylinder(g,.13,.13,.062,isHatch?orange:teal,0,1.39,.349).rotation.x=Math.PI/2;
      torus(g,.154,.021,white,0,1.39,.38);
      for(const q of [-1,1])pin(g,[q*.50,1.61,.12],[q*.5,1.19,.12],.049,shell);
      if(isStreet){pin(g,[.4,.15,-.26],[.4,1.78,-.26],.035,silver);box(g,.18,.10,.12,amber,.4,1.79,-.26);}
      g.userData.tapAnchor=new T.Vector3(0,1.42,.32);
    }
    function radio(g,type){
      feet(g,1.03,.71);
      round(g,.83,.88,.53,dark,0,.60,0,.079);
      round(g,.72,.68,.059,shell,0,.59,.274,.05);
      for(let i=0;i<5;i++)box(g,.29,.021,.015,black,-.11,.45+i*.042,.315);
      cylinder(g,.097,.097,.053,white,.22,.63,.309).rotation.x=Math.PI/2;
      cylinder(g,.063,.063,.042,amber,.22,.63,.347).rotation.x=Math.PI/2;
      const isField=type.includes('ПОЛЯ'),name=isField?'СЕНСОР ПОЛЯ':type.includes('ВОЗВРАТА')?'КАНАЛ ВОЗВРАТА':'РАДИОМАЯК';
      screen(g,.83,.43,'СВЯЗЬ',name,isField?'Контрольный канал':'Сканирую сигнал…','#ffad79',0,1.27,.10,-.18);
      pin(g,[.31,1.47,-.15],[.44,2.1,-.28],.022,silver);
      pin(g,[-.31,1.46,-.16],[-.46,1.93,-.33],.027,silver);
      sphere(g,.047,orange,.44,2.11,-.28,8);
      g.userData.tapAnchor=new T.Vector3(0,1.29,.19);
    }
    function emblem(g,x,y,z,size=.1){
      box(g,size*.43,size,.018,teal,x,y,z);box(g,size,size*.43,.02,teal,x,y,z);
    }
    // Dedicated Eden room-02 workstation bodies; leave the campaign's
    // other benches on their original models and retain the same footprint.
    function edenBench(g,bio){
      const enamel=metallic(0x243b43,.42,.49,.038),bracket=metallic(0x6a8188,.46,.39),led=bio?teal:amber;
      // Continuous bullnose around the spill lip, a recessed kick rail, and
      // tapered outer shells keep the knee recess open from either side.
      const railSkin=metallic(0x899899,.67,.34),alloy=metallic(0x647981,.52,.33);
      const shellGeo=cache(geos,'eden/bent-desk',()=>host.EdenCasting.loft(T,x=>x,[
       [.069,.113,0,-.015,.181],[.101,.142,0,-.02,.246],[.152,.152,0,-.024,.265],
       [.21,.151,0,-.016,.266],[.394,.138,0,-.033,.239],[.62,.133,0,-.037,.234],
       [.751,.141,0,-.022,.255],[.828,.16,0,-.009,.284],[.899,.184,0,-.01,.31]
      ],20));
      const lip=cache(geos,'eden/bent-lip',()=>host.EdenCasting.loft(T,x=>x,[
       [.867,.807,0,0,.32],[.884,.856,0,0,.354],[.931,.896,0,0,.388],[.976,.896,0,0,.386],[1.004,.876,0,0,.374]
      ],36));
      const grip=cache(geos,'eden/desk-handle',()=>new T.TubeGeometry(new T.CatmullRomCurve3([
       [-.073,0,0],[-.068,0,.024],[-.049,0,.033],[0,0,.034],[.049,0,.033],[.068,0,.024],[.073,0,0]
      ].map(v=>new T.Vector3(...v))),12,.007,7));
      make(g,lip,alloy);
      round(g,1.754,.029,.743,enamel,0,1.016,0,.014);
      round(g,1.45,.044,.024,dark,0,.95,.386,.017);
      for(let j=0;j<39;j++)box(g,.019,.017,.007,j===0||j===38?led:bracket,(j-19)*.036,.949,.398).rotation.z=-.42;
      for(const q of [-1,1]){
        const x=q*.655;
        make(g,shellGeo,enamel,x,0,0);
        round(g,.369,.073,.662,black,x,.051,-.017,.032);
        for(const side of [-1,1]){
          cylinder(g,.058,.065,.037,black,x,.021,side*.206,18);
          cylinder(g,.055,.06,.021,alloy,x,.034,side*.206,18);
          pin(g,[x+side*.122,.174,.241],[x+side*.147,.801,.247],.016,railSkin);
          for(const y of [.205,.772]){
            cylinder(g,.021,.022,.054,black,x+side*(y>.5?.146:.124),y,.245);
            cylinder(g,.024,.024,.019,bracket,x+side*(y>.5?.146:.124),y,.245);
          }
        }
        // Three independent instrument drawers, retained at the corners.
        round(g,.245,.602,.062,dark,x,.479,.244,.025);
        for(const [j,y] of [ .291,.487,.683].entries()){
          round(g,.227,.173,.027,j===1?alloy:bracket,x,y,.285,.019);
          round(g,.184,.059,.009,dark,x,y+.033,.300,.019);
          make(g,grip,railSkin,x,y+.034,.302);
          for(const d of [-1,1])cylinder(g,.011,.011,.009,black,x+d*.087,y-.051,.301,8).rotation.x=Math.PI/2;
          box(g,.05,.009,.006,j===2?led:dark,x,y-.051,.302);
        }
        // An external pressure return and a booted pivot replace the flat end panel.
        const sideX=q*.805;
        for(const xz of [-.176,.092]){
          pin(g,[sideX,.218,xz],[sideX,.716,xz],.024,dark);
          pin(g,[sideX,.267,xz],[sideX,.656,xz],.026,alloy);
          for(const y of [.24,.673])cylinder(g,.033,.033,.045,railSkin,sideX,y,xz);
        }
        cylinder(g,.081,.081,.036,black,sideX,.442,-.046,20).rotation.z=Math.PI*.5;
        torus(g,.059,.009,railSkin,sideX+q*.018,.442,-.046).rotation.y=Math.PI*.5;
        cylinder(g,.034,.034,.033,alloy,sideX+q*.022,.442,-.046,6).rotation.z=Math.PI*.5;
        pin(g,[q*.515,.642,-.204],[q*.276,.802,-.204],.038,alloy);
        pin(g,[q*.515,.674,.116],[q*.345,.809,.116],.027,bracket);
      }
      round(g,1.04,.144,.423,dark,0,.812,-.063,.026);
      // A slack hose leaves the pump, descends under gravity and meets the other port.
      for(let i=0;i<2;i++){
        const lead=cache(geos,'eden/bench-feed'+i,()=>new T.TubeGeometry(new T.CatmullRomCurve3([
         [-.49,.602,.001],[-.425,.581,0],[-.330,.476,.017],[.053,.418-i*.113,.021],[.383,.513,.018],[.441,.667,0],[.5,.684,.003]
        ].map(v=>new T.Vector3(...v))),28,.017,8));
        make(g,lead,i?black:bio?mutedTeal:shell,0,-i*.04,-i*.072);
      }
      for(const s of [-1,1])for(let n=0;n<3;n++)cylinder(g,.039,.039,.019,n===1?black:railSkin,s*(.467+n*.021),s<0?.58:.663,-.036).rotation.z=Math.PI/2;
      for(const t of [-1,0,1]){
        round(g,.232,.083,.045,alloy,.257*t,.812,.16,.022);
        for(let j=0;j<5;j++)box(g,.174,.006,.008,dark,.257*t,.786+j*.013,.184);
      }
      g.userData.edenBenchShadow=true;
      g.userData.tapAnchor=new T.Vector3(0,bio?1.47:1.36,.16);
    }

    // The prologue's fictional emitter on a desk-mounted charging cradle.
    // The silhouette and cosmetic status lights are separate from gameplay.
    function starterStation(g){
      const graphite=metallic(0x202e39,.43,.48),edge=metallic(0x697984,.52,.40),rubber=metallic(0x101c25,.10,.78);
      feet(g,1.30,.73);
      round(g,1.27,.64,.676,graphite,0,.465,-.012,.07);
      round(g,1.34,.101,.748,edge,0,.825,0,.068);
      round(g,1.231,.062,.609,rubber,0,.895,0,.046);
      round(g,1.035,.152,.073,black,0,.625,.347,.039);
      box(g,.544,.014,.026,teal,-.10,.676,.396);
      for(const q of [-1,1]){
        box(g,.081,.575,.792,edge,q*.546,.43,-.006);
        round(g,.116,.048,.207,dark,q*.369,.944,-.026,.028);
        round(g,.068,.07,.159,mutedTeal,q*.369,.983,-.022,.025);
        for(const j of [0,1])cylinder(g,.017,.017,.018,silver,q*.551,.28+j*.369,.385,8).rotation.x=Math.PI/2;
        for(let i=0;i<4;i++)box(g,.064,.013,.028,edge,q*(.276+i*.044),.451,.343);
      }
      box(g,.366,.017,.209,mutedTeal,.04,.933,-.04);
      box(g,.260,.013,.013,teal,.03,.944,.069);
      const sign=textMaterial('АВАРИЙНЫЙ КОМПЛЕКТ','ИЗЛУЧАТЕЛЬ','Ячейка 01 / ЭДЕМ','#8af0dc');
      make(g,pgeo(.514,.297),sign,-.04,.45,.399);
      g.userData.tapAnchor=new T.Vector3(0,1.05,.21);
      const out=consolidate(g),display=new T.Group();
      display.name='eden-prologue-fictional-emitter';
      const prop=host.EdenEquipment?.create?.(T,false,{display:true})?.rig;
      if(prop){
        prop.position.set(-.06,1.136,-.045);prop.rotation.y=-Math.PI*.50-.12;prop.scale.setScalar(.91);
        display.add(prop);out.add(display);out.userData.displayUnit=display;
        out.userData.disposeDisplay=prop.userData.dispose;
        return out;
      }
      const core=pivot(display,.013,1.159,-.037);core.rotation.y=-.15;
      round(core,.92,.123,.192,graphite,-.028,.002,0,.035);
      round(core,.65,.133,.223,edge,-.097,.052,0,.041);
      round(core,.56,.082,.248,rubber,-.070,.034,0,.034);
      round(core,.184,.128,.187,graphite,-.405,.011,0,.032);
      round(core,.136,.096,.167,mutedTeal,.342,.011,0,.023);
      // Softly lit flat optical face: no real-world mechanism.
      round(core,.049,.113,.163,rubber,.426,.018,0,.022);
      round(core,.018,.065,.114,teal,.455,.018,0,.018);
      round(core,.134,.112,.148,rubber,-.073,-.097,0,.026).rotation.z=-.29;
      for(const q of [-1,1]){
        round(core,.332,.077,.022,teal,.044,.036,q*.136,.014);
        round(core,.32,.022,.024,edge,.035,.086,q*.133,.010);
        for(let j=0;j<4;j++)box(core,.015,.039,.025,rubber,.230+j*.029,.055,q*.108);
        cylinder(core,.012,.012,.018,silver,-.298,.062,q*.116,8).rotation.x=Math.PI/2;
      }
      round(core,.188,.041,.087,black,-.181,.119,0,.017);
      box(core,.106,.009,.048,teal,-.192,.143,0);
      out.add(consolidate(display));out.userData.displayUnit=display;
      return out;
    }
    function crate(g,weapon){
      feet(g,1.37,.78);
      round(g,1.38,.69,.75,dark,0,.494,0,.067);
      for(const x of [-.54,.54]) {
        round(g,.13,.65,.76,silver,x,.52,0,.035);
        round(g,.164,.113,.054,warning,x,.76,.38,.026);
      }
      round(g,1.04,.28,.059,mutedTeal,0,.56,.388,.035);
      if(weapon){
        round(g,1.01,.07,.58,white,0,.879,0,.04);
        const a=pivot(g,0,1.00,-.04);a.rotation.y=-.12;
        const isPulse=weapon.includes('ИМПУЛЬС');
        round(a,.46,.20,.23,shell,-.05,.07,0,.05);
        round(a,.27,.15,.13,black,-.30,.06,.02,.042);
        cylinder(a,.059,.067,.40,dark,.30,.083,0).rotation.z=Math.PI*.5;
        cylinder(a,.072,.072,.24,isPulse?orange:teal,.23,.084,0).rotation.z=Math.PI*.5;
        round(a,.13,.21,.14,black,-.06,-.075,0,.03).rotation.z=-.28;
        box(a,.286,.026,.12,silver,-.043,.18,0);box(a,.22,.018,.026,isPulse?orange:teal,-.042,.198,.025);
      }else{
        round(g,1.45,.14,.81,silver,0,.876,0,.068);
        emblem(g,0,.58,.430,.132);
        for(const q of [-1,1])box(g,.041,.046,.017,teal,q*.22,.58,.429);
      }
      g.userData.tapAnchor=new T.Vector3(0,weapon?1.02:.68,.21);
    }
    // Merge static opaque parts per material. Preserves hierarchies for placement but keeps draw calls low.
    function consolidate(root){
      root.updateMatrixWorld(true);
      const chunks=new Map(), trash=[];
      root.traverse(o=>{
        if(!o.isMesh||o.material.transparent||o.material.map)return;
        if(!chunks.has(o.material))chunks.set(o.material,[]);
        chunks.get(o.material).push(o);
      });
      for(const [m,meshes] of chunks){
        if(meshes.length<2)continue;
        const p=[],n=[],u=[],ix=[];
        for(const mesh of meshes){
          const geo=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld),offset=p.length/3,ga=geo.attributes;
          for(let i=0;i<ga.position.count;i++){
            p.push(ga.position.getX(i),ga.position.getY(i),ga.position.getZ(i));
            n.push(ga.normal.getX(i),ga.normal.getY(i),ga.normal.getZ(i));
            u.push(ga.uv?.getX(i)||0,ga.uv?.getY(i)||0);
          }
          if(geo.index){for(let i=0;i<geo.index.count;i++)ix.push(geo.index.getX(i)+offset);}
          else for(let i=0;i<ga.position.count;i++)ix.push(i+offset);
          geo.dispose();trash.push(mesh);
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(p,3));
        g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
        g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
        g.setIndex(ix);g.computeBoundingBox();g.computeBoundingSphere();
        const merged=new T.Mesh(g,m);
        const bounds=g.boundingBox;
        // Two original experiment table bodies only: opaque worktop/support
        // geometry, excluding status, glass and tiny metal fittings.
        merged.castShadow=root.userData.edenBenchShadow===true&&
          bounds.max.y-bounds.min.y>.72&&bounds.max.z-bounds.min.z>.72;
        merged.receiveShadow=true;root.add(merged);
      }
      trash.forEach(o=>o.parent?.remove(o));
      root.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.map)o.receiveShadow=true;});
      return root;
    }
    function create(name) {
      const g=new T.Group();g.name='Eden prop: '+name;
      if(name==='БОРТОВОЙ ЖУРНАЛ')journal(g);
      else if(name==='КАМЕРА С РАСТЕНИЯМИ')edenBench(g,true);
      else if(name==='ТЕПЛИЦА')plant(g,false);
      else if(name==='БИОЛОГИЧЕСКИЙ ОБРАЗЕЦ')plant(g,true);
      else if(name==='СТОЛ СМЕСЕЙ')edenBench(g,false);
      else if(name==='АНАЛИЗ ВОДЫ')chemistry(g,true);
      else if(name==='АНАЛИЗАТОР')microscope(g);
      else if(name.includes('ШЛЮЗ')||name.includes('ЭНЕРГОУЗЕЛ')||name.includes('ОСВЕЩЕНИЕ'))power(g,name);
      else if(name==='СТАРТОВЫЙ ИЗЛУЧАТЕЛЬ')return starterStation(g);
      else if(name.includes('ИЗЛУЧАТЕЛЬ'))crate(g,name);
      else if(name.includes('СНАБЖЕНИЕ'))crate(g,null);
      else if(name==='МАЯК'||name==='ПУЛЬТ ВОЗВРАТА'||name==='СЕНСОР ПОЛЯ')radio(g,name);
      else if(name==='ПУЛЬТ pH')journal(g,'ТЕПЛИЦА','ПУЛЬТ pH','Определить кислотность пробы');
      else if(name==='ЦЕНТР УПРАВЛЕНИЯ')journal(g,'ЭКСПЕРИМЕНТАЛЬНЫЙ УЗЕЛ','ЦЕНТР УПРАВЛЕНИЯ','Открыть архив экспедиции','#ffad79');
      else journal(g,'АРХИВ','ТЕРМИНАЛ','Бортовые записи');
      return consolidate(g);
    }
    return {create};
  }
  host.EdenProps={create(name,THREE){let f=builds.get(THREE);if(!f){f=factory(THREE);builds.set(THREE,f)}return f.create(name)}};
})(typeof window==='undefined'?globalThis:window);
