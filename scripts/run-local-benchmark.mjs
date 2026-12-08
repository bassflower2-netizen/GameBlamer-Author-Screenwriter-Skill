import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFileSync(join(root,p),'utf8');
const suite=JSON.parse(read('benchmarks/suite.json'));
const sha=s=>createHash('sha256').update(s).digest('hex');
const variants={baseline:null,full:'exports/lm-studio.txt',compact:'exports/lm-studio-compact.txt'};
function validate(c){
  if(!c||typeof c!=='object'||typeof c.model!=='string'||!c.model.trim())throw Error('Explicit model identifier required');
  const url=new URL(c.baseUrl);
  if(url.protocol!=='http:'||!['localhost','127.0.0.1','[::1]'].includes(url.hostname)||url.username||url.password||url.search||url.hash||url.pathname.replace(/\/$/,'')!=='/v1')throw Error('Only local HTTP /v1 endpoint allowed');
  if(!Array.isArray(c.variants)||!c.variants.length||new Set(c.variants).size!==c.variants.length||c.variants.some(v=>!Object.hasOwn(variants,v)))throw Error('Invalid variants');
  if(!Array.isArray(c.seeds)||!c.seeds.length||new Set(c.seeds).size!==c.seeds.length||c.seeds.some(n=>!Number.isSafeInteger(n)||n<0||n>2147483647))throw Error('Invalid seeds');
  if(!Number.isFinite(c.temperature)||c.temperature<0||c.temperature>2||!Number.isFinite(c.topP)||c.topP<=0||c.topP>1)throw Error('Invalid sampling');
  if(!Number.isInteger(c.maxTokens)||c.maxTokens<1||!Number.isInteger(c.timeoutMs)||c.timeoutMs<1000||c.timeoutMs>3600000)throw Error('Invalid limit or timeout');
  if(typeof c.modelDetails!=='string'||!c.modelDetails.trim())throw Error('Record model/quantization/context details');
  return url.href.replace(/\/$/,'');
}
function plan(c){
  validate(c);
  const items=[];
  for(const [i,seed] of c.seeds.entries())for(const [j,t] of suite.tasks.entries()){
    const order=c.variants.map((_,k)=>c.variants[(k+i+j)%c.variants.length]);
    for(const variant of order){
      const system=variants[variant]?read(variants[variant]):null;
      const messages=[...(system?[{role:'system',content:system}]:[]),{role:'user',content:t.prompt}];
      items.push({id:t.id+'-'+variant+'-'+seed,taskId:t.id,variant,seed,promptHash:sha(t.prompt),systemHash:system?sha(system):null,request:{model:c.model,messages,temperature:c.temperature,top_p:c.topP,max_tokens:c.maxTokens,seed,stream:false}});
    }
  }
  return items;
}
async function request(base,path,init,timeoutMs,token){
  const res=await fetch(base+path,{...init,redirect:'error',signal:AbortSignal.timeout(timeoutMs),headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})}});
  const body=await res.text();
  if(!res.ok)throw Error('HTTP '+res.status+' '+body.slice(0,1000));
  return JSON.parse(body);
}
async function execute(c,items,save,token){
  const base=validate(c);
  const models=await request(base,'/models',{method:'GET'},c.timeoutMs,token);
  if(!Array.isArray(models.data)||!models.data.some(m=>m.id===c.model))throw Error('Requested model not listed; no model selected automatically');
  let failures=0;
  for(const item of items){
    const start=performance.now();
    let result={id:item.id,taskId:item.taskId,variant:item.variant,seed:item.seed,request:item.request,promptHash:item.promptHash,systemHash:item.systemHash};
    try{
      const response=await request(base,'/chat/completions',{method:'POST',body:JSON.stringify(item.request)},c.timeoutMs,token);
      const choice=response.choices?.[0];
      if(typeof choice?.message?.content!=='string'||!choice.message.content.trim())throw Error('No nonempty text response');
      result={...result,status:choice.finish_reason==='stop'?'completed':'incomplete',response,content:choice.message.content,finishReason:choice.finish_reason??null,usage:response.usage??null};
    }catch(e){result={...result,status:'error',error:String(e.message??e)}}
    result.elapsedMs=Math.round(performance.now()-start);
    if(result.status!=='completed')failures++;
    save(result);
  }
  return failures;
}
async function selfTest(){
  const cfg={baseUrl:'http://127.0.0.1:1234/v1',model:'mock-model',modelDetails:'synthetic only',variants:['baseline','full','compact'],seeds:[1,2],temperature:0.7,topP:0.9,maxTokens:100,timeoutMs:5000};
  const items=plan(cfg);
  assert.equal(items.length,36);
  assert.equal(items.filter(x=>x.variant==='baseline').every(x=>x.request.messages.length===1),true);
  assert.equal(items.every(x=>x.request.messages.at(-1).role==='user'&&x.request.messages.at(-1).content===suite.tasks.find(t=>t.id===x.taskId).prompt),true);
  assert.throws(()=>plan({...cfg,baseUrl:'https://example.com/v1'}));
  assert.throws(()=>plan({...cfg,seeds:[1,1]}));
  let posts=0;
  const server=createServer(async(req,res)=>{
    res.setHeader('Content-Type','application/json');
    if(req.url==='/v1/models'){res.end(JSON.stringify({data:[{id:'mock-model'}]}));return}
    if(req.url!=='/v1/chat/completions'||req.method!=='POST'){res.statusCode=404;res.end('{}');return}
    let body='';for await(const chunk of req)body+=chunk;
    const input=JSON.parse(body);posts++;
    if(input.model!=='mock-model'){res.statusCode=400;res.end('{}');return}
    if(posts===3){res.statusCode=503;res.end('{"error":"synthetic"}');return}
    res.end(JSON.stringify({choices:[{message:{content:'SYNTHETIC MOCK RESPONSE'},finish_reason:posts===2?'length':'stop'}],usage:{prompt_tokens:12,completion_tokens:4,total_tokens:16}}));
  });
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});
  try{
    const c={...cfg,baseUrl:'http://127.0.0.1:'+server.address().port+'/v1'};
    const saved=[];
    assert.equal(await execute(c,items.slice(0,3),x=>saved.push(x)),2);
    assert.deepEqual(saved.map(x=>x.status),['completed','incomplete','error']);
    assert.equal(saved[0].usage.total_tokens,16);
    assert.equal(saved[0].content,'SYNTHETIC MOCK RESPONSE');
    await assert.rejects(()=>execute({...c,model:'absent'},items.slice(0,1),()=>{}),/not listed/);
    assert.equal(posts,3);
  }finally{await new Promise(ok=>server.close(ok))}
  console.log('Local benchmark mock checks passed; no actual model used.');
}
async function main(){
  const [mode,configPath,outPath]=process.argv.slice(2);
  if(mode==='--self-test'){await selfTest();return}
  if(!['--plan','--run'].includes(mode)||!configPath||(mode==='--run'&&!outPath))throw Error('Usage: node scripts/run-local-benchmark.mjs --plan config.json | --run config.json NEW_OUTPUT_DIR | --self-test');
  const c=JSON.parse(readFileSync(configPath,'utf8')),items=plan(c);
  const git=spawnSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'});
  const status=spawnSync('git',['status','--porcelain','--untracked-files=no'],{cwd:root,encoding:'utf8'});
  const metadata={suiteVersion:suite.suiteVersion,suiteHash:sha(read('benchmarks/suite.json')),commit:git.status===0?git.stdout.trim():null,trackedWorkingTreeClean:status.status===0?status.stdout.trim()==='':null,configuration:c,requests:items.map(({request,...rest})=>rest)};
  if(mode==='--plan'){console.log(JSON.stringify(metadata,null,2));return}
  if(!metadata.commit||metadata.trackedWorkingTreeClean!==true)throw Error('Run from a clean Git checkout for provenance');
  const dir=resolve(outPath);mkdirSync(dir,{recursive:false});
  writeFileSync(join(dir,'manifest.json'),JSON.stringify(metadata,null,2),{flag:'wx'});
  const failures=await execute(c,items,result=>{writeFileSync(join(dir,result.id+'.json'),JSON.stringify(result,null,2),{flag:'wx'});console.log(result.id,result.status,result.elapsedMs+' ms')},process.env.LM_API_TOKEN);
  if(failures)process.exitCode=1;
}
main().catch(e=>{console.error(e.message??String(e));process.exitCode=1});
