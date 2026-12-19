/* Stateless EDEN MCP endpoint. Site membership is checked by the hosting gateway.
   No account data, save files, request headers or telemetry are exposed. */
const base='https://protokol-zhizn-edem.tinklinganole64.chatgpt.site/';
const catalog={
 lockers:['Шкафы медотсека','Осмотри замок, клапаны и подводки баллонов.'],
 stock:['Шкафы лаборатории','Осмотри дверцы с уплотнителями, ручки и узлы сдвижных стёкол.'],
 med:['Медотсек','Проверь свет по краям коек, отражение опор журнала и переходы теней.'],
 lab:['Лаборатория','Сравни яркость прохода и боковых ламп, кромки настила и потолок.'],
 pod:['Пробуждение','Проверь стекло капсулы изнутри и плавность осмотра.'],
 suit:['Стойка костюма','Проверь застёжки, материал брони и подсветку стойки.'],
 bed:['Медицинская койка','Осмотри боковые петли и направляющие каркаса.'],
 bench:['Стол смесей','Осмотри основание, стойки, дренаж и складчатый фильтр.'],
 chem:['Переливание','Следи за пальцами, уровнем жидкости, контактом струи с приёмником и волнами.'],
 leaves:['Ботанический модуль','Сравни три формы листьев, прожилки, корни и конденсат на стекле.'],
 bio:['Камера опыта','Осмотри жилки листьев, колбы и свет над растениями.'],
 water:['Полив картриджа','Осмотри подачу воды к субстрату и изменение положения листьев.'],
 dose:['Мерная пипетка','Сравни ход поршня, падающие капли и изменение уровня жидкости.'],
 gas:['Газовый датчик','Осмотри стыковку датчика, поворот стрелки и показания давления.'],
 fitting:['Примерка брони','Проверь захват манжет, посадку перчаток, поднятие шлема и сгибание пальцев.'],
 breach:['Пролом в медотсеке','Сопоставь разрушение панели, движение койки и первые шаги противника.'],
 monster:['Первый контакт','Сравни положение рёбер при вдохе, движение когтей при ударе и видимость цели.'],
 portal:['Портал','Осмотри внутреннюю спираль, свечение контура и посадку кольца.']
};
const presets=['low','medium','high','ultra','cinema'],scene={type:'string',enum:Object.keys(catalog)},quality={type:'string',enum:presets};
const input=(properties,required=[])=>({type:'object',properties,required,additionalProperties:false});
const annotations={readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false};
const integer=(min,max)=>({type:'integer',minimum:min,maximum:max});
const tools=[
 {name:'eden_scenes',title:'Сцены Эдема',description:'Список доступных для осмотра сцен сборки 200 и признаков качества.',inputSchema:input({}),annotations},
 {name:'eden_review',title:'Осмотр сцены Эдема',description:'Вернуть ссылку для просмотра игровой сцены от первого лица. Игрок запускает осмотр кнопкой. Сюжет и сохранения не меняются.',inputSchema:input({scene,quality},['scene']),annotations},
 {name:'eden_analyze',title:'Анализ замера Эдема',description:'Оценить FPS и время кадра по скопированным игроком числам. Не считывает экран или сохранения.',inputSchema:input({scene,quality,build:{type:'integer',enum:[189,190,191,192,193,194,195,196,197,198,199,200]},fps:{type:'number',minimum:0,maximum:2000},p95ms:{type:'number',minimum:0,maximum:600000},width:integer(1,32768),height:integer(1,32768),geometries:integer(0,10000000),textures:integer(0,10000000)},['scene','quality','fps','p95ms']),annotations}
];
const ok=(text,fail=false)=>({content:[{type:'text',text}],...(fail?{isError:true}:{})});
function check(schema,args){
 if(!args||typeof args!=='object'||Array.isArray(args))return false;
 if(schema.required.some(k=>!Object.hasOwn(args,k)))return false;
 return Object.entries(args).every(([k,v])=>{
  if(!Object.hasOwn(schema.properties,k))return false;
  const a=schema.properties[k];
  if(a.enum)return a.enum.includes(v);
  return Number.isFinite(v)&&(a.type!=='integer'||Number.isInteger(v))&&v>=a.minimum&&v<=a.maximum;
 });
}
function link(id,q){return base+'?review='+id+(q?'&quality='+q:'')}
function call(params){
 const tool=tools.find(t=>t.name===params?.name),a=params?.arguments===undefined?{}:params.arguments;
 if(!tool||!check(tool.inputSchema,a))return ok('Неизвестный инструмент или неверные параметры. Уточни код сцены и числовые показания.',true);
 if(tool.name==='eden_scenes')return ok('Эдем · сборка 200\n'+Object.entries(catalog).map(([k,[name,focus]])=>k+' — '+name+'. '+focus).join('\n'));
 const [name,focus]=catalog[a.scene];
 if(tool.name==='eden_review')return ok(name+' — '+link(a.scene,a.quality)+'\n'+focus+' Нажми «Открыть сцену». После прогрева можно скопировать замер 60 кадров.');
 const slow=a.fps<29.5||a.p95ms>42,unstable=a.fps>=50&&a.p95ms>28;
 const slot=presets.indexOf(a.quality),next=presets[Math.max(0,slot-(slow||unstable?1:0))];
 const hint=slow?(slot?'Попробуй снизить качество на одну ступень.':'Оставь минимальное качество и проверь авточёткость в игре.'):unstable?'Есть длинные кадры. Сравни со следующей ступенью качества.':'Оставь текущий режим. Повтори замер во время движения.';
 return ok(name+' · '+a.fps+' FPS. Для 95% кадров время не превышало '+a.p95ms+' мс. '+hint+'\nПовторный замер — '+link(a.scene,next)+'\nЭто оценка одной сцены по присланным значениям.');
}
const serverInfo={name:'eden-review',version:'200.0.0'};
const capabilities={tools:{listChanged:false}};
export async function mcp(request){
 const headers={'cache-control':'no-store'};
 const json=data=>Response.json(data,{headers});
 if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST',...headers}});
 if(!request.headers.get('content-type')?.toLowerCase().includes('application/json'))return new Response(null,{status:415});
 if(Number(request.headers.get('content-length'))>24576)return new Response(null,{status:413});
 let query,id=null;
 const error=(code,message)=>json({jsonrpc:'2.0',id,error:{code,message}});
 try{
  const reader=request.body?.getReader(),decoder=new TextDecoder();let raw='',size=0;
  if(reader)for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;
   if(size>24576){await reader.cancel();return new Response(null,{status:413})}raw+=decoder.decode(value,{stream:true});}
  query=JSON.parse(raw+decoder.decode());
 }catch{return error(-32700,'Parse error')}
 if(!query||query.jsonrpc!=='2.0'||typeof query.method!=='string')return error(-32600,'Invalid Request');
 if(!Object.hasOwn(query,'id'))return new Response(null,{status:202,headers});
 if(typeof query.id!=='string'&&!Number.isSafeInteger(query.id))return error(-32600,'Invalid Request');
 id=query.id;
 const result=v=>json({jsonrpc:'2.0',id,result:v});
 switch(query.method){
  case 'server/discover':return result({serverInfo,supportedVersions:['2026-07-28'],capabilities});
  case 'initialize':{const v=query.params?.protocolVersion;return result({serverInfo,capabilities,protocolVersion:['2026-07-28','2025-11-25','2025-06-18','2025-03-26','2024-11-05'].includes(v)?v:'2025-11-25'});}
  case 'ping':return result({});
  case 'tools/list':return result({tools});
  case 'tools/call':return result(call(query.params));
  default:return error(-32601,'Method not found');
 }
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/mcp'||path==='/mcp/')return mcp(request);
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405});
 if(env?.ASSETS)return env.ASSETS.fetch(request);
 return new Response('Эдем · ресурс не найден',{status:404});
}};
