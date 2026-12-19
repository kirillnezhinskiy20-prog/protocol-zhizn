import fs from 'node:fs';
const version=Number(process.argv[2]);
if(!Number.isInteger(version)||version<191||version>999)throw Error('Release number required');
const update=(path,edit)=>fs.writeFileSync(path,edit(fs.readFileSync(path,'utf8')));
const names=['eden-review.js',...process.argv.slice(3)];
update('dist/index.html',s=>{
 for(const file of names){
  if(!s.includes(file+'?v='))throw Error(file);
  s=s.replace(new RegExp(file.replaceAll('.','\\.')+'\\?v=[^"]+','g'),file+'?v='+version);
 }
 return s.replace(/eden-release" content="\d+"/,'eden-release" content="'+version+'"');
});
update('dist/eden-review.js',s=>s.replace(/ЭДЕМ  \/  \d+/,'ЭДЕМ  /  '+version).replace(/build:\d+/,'build:'+version));
update('worker/eden.mjs',s=>s.replace(/сборк(и|а) \d+/g,(_,e)=>'сборк'+e+' '+version).replace(/version:'\d+\.0\.0'/,"version:'"+version+".0.0'").replace(/enum:\[189,[\d,]+\]/,'enum:['+Array.from({length:version-188},(_,i)=>189+i).join(',')+']'));
update('dist/sw.js',s=>s.replace(/eden-app-v\d+/,'eden-app-v'+version));
