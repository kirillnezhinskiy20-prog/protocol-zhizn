// The original game paths stay stable for the static harness and all chapter tools.
// The Worker consumes the same files in the standard client/ and server/ layout.
import {mkdir,readFile,writeFile,rm,cp,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const cfg=JSON.parse(await readFile('.openai/hosting.json','utf8'));
if(!cfg.capabilities?.includes('mcp')||cfg.static)throw Error('Missing MCP worker configuration');
const list=(await readdir('dist')).filter(p=>!['client','server'].includes(p)&&!p.startsWith('.'));
if(!list.includes('index.html'))throw Error('Missing game');
for(const name of ['client','server']){
 await rm('dist/'+name,{recursive:true,force:true});
 await mkdir('dist/'+name,{recursive:true});
}
for(const p of list)await cp('dist/'+p,'dist/client/'+p,{recursive:true});
const worker=await readFile('worker/eden.mjs','utf8');
let pages={};
for(const name of list.filter(k=>k.endsWith('.html'))){
 pages['/'+name]=await readFile('dist/'+name,'utf8');
}
const fallback="if(path==='/'||Object.hasOwn(htmlEntries,path))return new Response(request.method==='HEAD'?null:htmlEntries[path==='/'?'/index.html':path],{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'}});";
const entry='const htmlEntries='+JSON.stringify(pages)+';\n'+worker.replace('if(env?.ASSETS)',fallback+'\n if(env?.ASSETS)');
await writeFile('dist/server/index.js',entry);
const script=await import('data:text/javascript;base64,'+Buffer.from(entry).toString('base64'));
const homepage=await script.default.fetch(new Request('https://test.invalid/?review=med'));
const html=await homepage.text(),release=html.match(/eden-release" content="(\d+)/)?.[1];
if(!release||!html.includes('eden-review.js?v='+release))throw Error('Missing inspection entry');
const probe=await script.default.fetch(new Request('https://test.invalid/mcp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/list'})}));
if((await probe.json()).result.tools.length!==3)throw Error('Missing Eden tools');
console.log('EDEN #'+release+', '+Object.keys(pages).length+' game pages, 3 MCP tools.');

