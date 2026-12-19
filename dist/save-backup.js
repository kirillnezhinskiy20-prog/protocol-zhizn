/* Voluntary local backup only. Never scans an origin, writes a slot, or uploads. */
(function(host){
'use strict';
const baseKeys=Object.freeze([
 'eden-checkpoint-2089','eden-expedition-1','eden-campaign-route-01',
 'eden-engineering-01','eden-habitation-01','eden-resonance-01','eden-command-01','eden-descent-01',
 'eden-nightcity-01','eden-nightcity-encounter-01','eden-square-01','eden-hospital-01',
 'eden-mayak-base-01','eden-mayak-vector-01','eden-mayak-defence-01','eden-mayak-epilogue-01',
 'eden-genesis-01','eden-genesis-archive-01','eden-genesis-research-01','eden-other-world-01',
 'eden-orion-expedition-01','eden-echo-arenas-01','eden-capsule-complex-01','eden-evacuation-finale-01',
 'eden-pet-choice-1','eden-suit-color-1','eden-suit-equipped-1','eden-suit-options-1','eden-lab-study-1'
]);
const keys=Object.freeze([...baseKeys,...baseKeys.slice(0,24).map(x=>x+'.previous')]);
const slotLimit=262144,totalLimit=1572864;
function collect(store,{release=null,at=new Date()}={}){
 if(typeof store?.getItem!=='function')return {ok:false,reason:'unavailable'};
 const slots=Object.create(null),skipped=[];let total=0;
 try{
  for(const key of keys){
   const value=store.getItem(key);if(typeof value!=='string')continue;
   if(value.length>slotLimit||total+value.length>totalLimit){skipped.push(key);continue;}
   slots[key]=value;total+=value.length;
  }
 }catch{return {ok:false,reason:'unavailable'};}
 if(!Object.keys(slots).length)return {ok:false,reason:skipped.length?'too-large':'empty'};
 const normalized=String(release??'').match(/^[1-9]\d{0,6}$/)?.[0]??null;
 return {ok:true,backup:{game:'protocol-life',format:1,release:normalized,createdAt:at.toISOString(),slots},skipped};
}
function requestDownload(doc,backup){
 const url=host.URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)+'\n'],{type:'application/json'}));
 const link=doc.createElement('a');link.href=url;link.download='protocol-life-save-'+backup.createdAt.slice(0,10)+'.json';
 doc.body.append(link);try{link.click();}finally{link.remove();host.setTimeout(()=>host.URL.revokeObjectURL(url),2000);}
}
const api=Object.freeze({collect,requestDownload});
host.EdenSaveBackup=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
