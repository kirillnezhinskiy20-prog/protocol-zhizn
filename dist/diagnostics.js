/* Local, bounded QA diagnostics. No account IDs, paths, coordinates, saves or network writes. */
(function(host){
'use strict';
const categories=new Set(['asset','renderer','voice','checkpoint','transition','physics']);
function create({scene='eden',build='',max=16}={}){
 const safe=(s,fallback)=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,28}$/i.test(s)?s:fallback;
 const name=safe(scene,'scene'),version=safe(build,'unknown'),limit=Math.max(1,Math.min(32,Number(max)||16));
 const events=[];
 function record(category,code){
  if(!categories.has(category)||typeof code!=='string'||!/^[a-z0-9][a-z0-9-]{0,36}$/.test(code))return false;
  const last=events.at(-1);
  if(last?.category===category&&last.code===code)last.count=Math.min(999,last.count+1);
  else {events.push({scene:name,build:version,category,code,count:1});if(events.length>limit)events.shift();}
  return true;
 }
 function snapshot(){return events.map(x=>({...x}));}
 return Object.freeze({record,snapshot});
}
const api=Object.freeze({create});host.EdenDiagnostics=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
