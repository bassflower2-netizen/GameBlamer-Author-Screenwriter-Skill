import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const suite=JSON.parse(readFileSync(new URL('../benchmarks/longform-suite.json',import.meta.url),'utf8'));
const dimensions=['causality','agency','dialogue','genre','pace','originality','continuity','medium'];
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
const clone=x=>JSON.parse(JSON.stringify(x));
function prompt(design,id,previous=[]){
  const i=suite.stages.findIndex(t=>t.id===id);
  if(i<0||!['anchored','rolling'].includes(design))throw Error('Unknown design or stage');
  if(!Array.isArray(previous))throw Error('Previous must be an array');
  let history;
  if(design==='anchored'){
    if(previous.length)throw Error('Anchored does not accept external history');
    history=suite.stages.slice(0,i).map(t=>({id:t.id,text:t.anchor}));
  }else{
    if(previous.length!==i||previous.some((x,j)=>!x||x.id!==suite.stages[j].id||!nonempty(x.text)))throw Error('Missing, extra or out-of-order previous stages');
    history=previous.map(({id,text})=>({id,text}));
  }
  return JSON.stringify({projectContract:suite.contract,previousScenes:history,task:suite.stages[i].prompt},null,2);
}
function score(run){
  const errors=[],rows=[];
  for(const k of ['model','skillCommit','settings','runId'])if(!nonempty(run?.[k]))errors.push('metadata '+k);
  if(run?.suiteVersion!==suite.suiteVersion||!['anchored','rolling'].includes(run?.design)||!['baseline','full','compact'].includes(run?.variant))errors.push('suite/design/variant');
  if(!Array.isArray(run?.stages)||run.stages.length!==suite.stages.length)return {errors:[...errors,'stage count']};
  for(const [i,t] of suite.stages.entries()){
    const s=run.stages[i];
    if(!s||s.id!==t.id){errors.push('stage order '+t.id);continue}
    if(!Array.isArray(s.carryover)||new Set(s.carryover).size!==s.carryover.length||s.carryover.some(id=>!suite.stages.slice(0,i).some(x=>x.id===id))||(run.design==='anchored'&&s.carryover.length))errors.push('carryover '+t.id);
    if(s.status==='not-evaluable'){
      if(!nonempty(s.reason)||s.checks!==undefined||s.rubric!==undefined)errors.push('invalid unavailable '+t.id);
      rows.push({id:t.id,status:s.status,reason:s.reason,carryover:s.carryover});continue;
    }
    if(s.status!=='evaluated'){errors.push('status '+t.id);continue}
    let checks=0,rubric=0;
    for(const [id] of t.checks){
      const x=s.checks?.[id];
      if(!x||typeof x.pass!=='boolean'||!nonempty(x.evidence))errors.push(t.id+' '+id);
      else if(x.pass)checks++;
    }
    for(const d of dimensions){
      const x=s.rubric?.[d];
      if(!x||![0,1,2].includes(x.score)||!nonempty(x.evidence))errors.push(t.id+' '+d);
      else rubric+=x.score;
    }
    if(Object.keys(s.checks||{}).length!==t.checks.length||Object.keys(s.rubric||{}).length!==dimensions.length)errors.push('unexpected keys '+t.id);
    rows.push({id:t.id,status:s.status,checks,checksMax:t.checks.length,rubric,rubricMax:16,carryover:s.carryover});
  }
  if(errors.length)return {errors};
  const complete=rows.every(r=>r.status==='evaluated');
  return {errors,complete,rows,checksTotal:complete?rows.reduce((n,r)=>n+r.checks,0):null,checksMax:16,rubricTotal:complete?rows.reduce((n,r)=>n+r.rubric,0):null,rubricMax:64};
}
function selfTest(){
  const first=JSON.parse(prompt('anchored','L01'));
  assert.equal(first.previousScenes.length,0);
  assert.deepEqual(Object.keys(first),['projectContract','previousScenes','task']);
  const last=JSON.parse(prompt('anchored','L04'));
  assert.deepEqual(last.previousScenes.map(x=>x.id),['L01','L02','L03']);
  assert.equal(last.previousScenes[0].text,suite.stages[0].anchor);
  assert.throws(()=>prompt('anchored','L02',[{id:'L01',text:'foreign'}]),/external/);
  assert.throws(()=>prompt('rolling','L02'),/Missing/);
  assert.throws(()=>prompt('rolling','L03',[{id:'L02',text:'x'},{id:'L01',text:'y'}]),/out-of-order/);
  assert.equal(JSON.parse(prompt('rolling','L02',[{id:'L01',text:'own text',checks:'hidden'}])).previousScenes[0].text,'own text');
  assert.equal(Object.keys(JSON.parse(prompt('rolling','L02',[{id:'L01',text:'own text',checks:'hidden'}])).previousScenes[0]).length,2);
  const a=JSON.parse(readFileSync(new URL('../benchmarks/longform-ratings.example.json',import.meta.url),'utf8'));
  const empty=score(a);assert.deepEqual(empty.errors,[]);assert.equal(empty.rubricTotal,0);assert.equal(empty.checksMax,16);
  const b=clone(a);b.stages[0].checks.K01.pass=true;b.stages[0].rubric.dialogue.score=2;
  const one=score(b);assert.equal(one.checksTotal,1);assert.equal(one.rubricTotal,2);
  b.stages[0].rubric.dialogue.score=3;assert.ok(score(b).errors.length);
  const c=clone(a);c.stages.pop();assert.ok(score(c).errors.length);
  const d=clone(a);d.stages[3]={id:'L04',status:'not-evaluable',reason:'synthetic timeout',carryover:[]};
  const partial=score(d);assert.deepEqual(partial.errors,[]);assert.equal(partial.complete,false);assert.equal(partial.rubricTotal,null);assert.equal(partial.checksTotal,null);
  const e=clone(a);e.stages[2].carryover=['L01'];assert.ok(score(e).errors.length);
  e.design='rolling';assert.deepEqual(score(e).errors,[]);
  console.log('Longform benchmark checks passed; no model used.');
}
try{
  const [mode,a,b,c]=process.argv.slice(2);
  if(mode==='self-test')selfTest();
  else if(mode==='prompt'&&a&&b)console.log(prompt(a,b,c?JSON.parse(readFileSync(c,'utf8')):[]));
  else if(mode==='score'&&a){const report=score(JSON.parse(readFileSync(a,'utf8')));console.log(JSON.stringify(report,null,2));if(report.errors.length)process.exitCode=1}
  else throw Error('Usage: longform-benchmark.mjs prompt anchored|rolling L01 [previous.json] | score ratings.json | self-test');
}catch(e){console.error(e.message??String(e));process.exitCode=1}
