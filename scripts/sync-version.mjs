import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const patterns={
 'README.md':/^(Modellunabhängiger deutscher Autoren-Skill, Version )(\d+\.\d+\.\d+)(\.)/m,
 'exports/chatgpt.md':/^(# ChatGPT – v)(\d+\.\d+\.\d+)($)/m,
 'exports/lm-studio.txt':/^(GameBlamer Author & Screenwriter v)(\d+\.\d+\.\d+)( — Systemanweisung)$/m,
 'exports/lm-studio-compact.txt':/^(GameBlamer Author & Screenwriter v)(\d+\.\d+\.\d+)( — kompakte Systemanweisung)$/m
};
function plan(skill,files){
 const v=skill.match(/^# GameBlamer Author & Screenwriter v(\d+\.\d+\.\d+)$/m)?.[1];
 if(!v)throw Error('Missing canonical version');
 return Object.entries(patterns).map(([path,re])=>{
 const text=files[path]; if(typeof text!=='string'||!re.test(text))throw Error('Missing version: '+path);
 const next=text.replace(re,(_,a,b,c)=>a+v+c);
 return {path,changed:next!==text,next};
 });
}
const mode=process.argv[2];
if(mode==='--self-test'){
 const skill='# GameBlamer Author & Screenwriter v0.3.99';
 const files={'README.md':'Modellunabhängiger deutscher Autoren-Skill, Version 0.3.1.','exports/chatgpt.md':'# ChatGPT – v0.3.1','exports/lm-studio.txt':'GameBlamer Author & Screenwriter v0.3.1 — Systemanweisung','exports/lm-studio-compact.txt':'GameBlamer Author & Screenwriter v0.3.1 — kompakte Systemanweisung'};
 const p=plan(skill,files);assert.equal(p.length,4);assert(p.every(x=>x.changed&&x.next.includes('0.3.99')));
 assert(plan(skill,Object.fromEntries(p.map(x=>[x.path,x.next]))).every(x=>!x.changed));
 assert.throws(()=>plan('',files));assert.throws(()=>plan(skill,{}));
 console.log('version sync checks passed');
}else{
 if(mode!==undefined&&mode!=='--write')throw Error('Unknown option');
 const files=Object.fromEntries(Object.keys(patterns).map(p=>[p,readFileSync(resolve(root,p),'utf8')]));
 const p=plan(readFileSync(resolve(root,'SKILL.md'),'utf8'),files);
 for(const x of p){if(x.changed&&mode==='--write')writeFileSync(resolve(root,x.path),x.next,'utf8');console.log(x.path+': '+(x.changed?(mode==='--write'?'updated':'would update'):'current'));}
}
