/* Authorized original audio timing. The old dance was replaced by the two-handed
   collar reaction by direct owner request; its archived implementation is in Git. */
(function(host){
'use strict';
const SPEECH_SECONDS=6.70,LENGTH=19.70;
function stage(t){return t<0||t>=LENGTH?'idle':t<SPEECH_SECONDS?'speech':'collar';}
host.EdenPetChoreo={LENGTH,SPEECH_SECONDS,stage};
if(typeof module==='object'&&module.exports)module.exports=host.EdenPetChoreo;
})(typeof window==='undefined'?globalThis:window);
