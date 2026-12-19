/* Edge-only telemetry animation for authored, in-world displays. */
(function(host){
 'use strict';
 const clock={value:0},gain={value:0},known=new WeakSet();
 function apply(mat){
  if(!mat?.map||known.has(mat))return mat;
  known.add(mat);const before=mat.onBeforeCompile,key=mat.customProgramCacheKey?.();
  mat.customProgramCacheKey=()=>String(key||'')+':eden-display-edge-v1';
  mat.onBeforeCompile=function(shader,renderer){
   before?.call(this,shader,renderer);
   shader.uniforms.edenDisplayClock=clock;shader.uniforms.edenDisplayGain=gain;
   shader.fragmentShader='uniform float edenDisplayClock,edenDisplayGain;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    #ifdef USE_MAP
    vec2 ed=vUv;
    float border=min(min(ed.x,1.-ed.x),min(ed.y,1.-ed.y));
    float inner=smoothstep(.008,.025,border)*(1.-smoothstep(.028,.057,border));
    float drift=fract(edenDisplayClock*.32+ed.x*.67+ed.y*.56);
    float spark=smoothstep(.51,.68,drift)*(1.-smoothstep(.74,.97,drift));
    float diag=1.-smoothstep(.11,.38,abs(fract(ed.y*13.+edenDisplayClock*.76)-.5));
    float rail=smoothstep(.90,.95,ed.x)*(1.-smoothstep(.96,.986,ed.x))*smoothstep(.17,.21,ed.y)*(1.-smoothstep(.78,.83,ed.y));
    float brightness=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    float allowed=1.-smoothstep(.09,.30,brightness);
    diffuseColor.rgb+=edenDisplayGain*vec3(.12,.58,.60)*allowed*(inner*(.10+.56*spark)+rail*diag*.28);
    #endif`);
  };
  mat.needsUpdate=true;
  return mat;
 }
 function tick(ms,reduced,quality){clock.value=reduced?0:(ms%600000)/1000;gain.value=reduced?0:quality==='low'?.55:.85;}
 host.EdenScreenMotion={apply,tick};
})(typeof window==='undefined'?globalThis:window);
