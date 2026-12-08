import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
function audit(files,allPaths){
 const errors=[];const add=(code,path,detail)=>errors.push({code,path,detail});
 const required=["SKILL.md","README.md","CHANGELOG.md","exports/chatgpt.md","exports/lm-studio.txt","exports/lm-studio-system-prompt.md","rules/genre.md","rules/revision.md","research/reading-queue-theatre-horror-comedy.md","research/sources.md","QA.md","benchmarks/README.md","benchmarks/suite.json","benchmarks/results-example.json","scripts/benchmark.mjs","exports/lm-studio-compact.txt","workflows/context-handoff.md","workflows/examples/state-before.json","workflows/examples/state-after.json","scripts/check-context.mjs","scripts/check-all.mjs",".github/workflows/quality.yml","scripts/run-local-benchmark.mjs","benchmarks/local-config.example.json","benchmarks/local-runner.md","scripts/lib/context-state.mjs","scripts/build-context.mjs","workflows/examples/context-config.json","workflows/context-builder.md","benchmarks/longform-suite.json","benchmarks/longform-protocol.md","benchmarks/longform-ratings.example.json","scripts/longform-benchmark.mjs"];
 for(const path of required)if(typeof files[path]!=="string")add("MISSING",path,"required file");
 const s=files["SKILL.md"]||"",v=s.match(/^# GameBlamer Author & Screenwriter v(\d+\.\d+\.\d+)$/m)?.[1];
 if(!v)add("VERSION","SKILL.md","no version heading");
 if(v){for(const [path,re] of [["README.md",/Version (\d+\.\d+\.\d+)/],["exports/chatgpt.md",/^# ChatGPT – v(\d+\.\d+\.\d+)$/m],["exports/lm-studio.txt",/^GameBlamer Author & Screenwriter v(\d+\.\d+\.\d+) — Systemanweisung$/m]])if((files[path]||"").match(re)?.[1]!==v)add("VERSION",path,"expected "+v);if(!(files["CHANGELOG.md"]||"").split("\n").some(l=>l.startsWith("## "+v+" ")))add("VERSION","CHANGELOG.md","missing "+v);}
 const ids=x=>new Set((x||"").match(/\b[A-Z][A-Z0-9]*(?:-[A-Z][A-Z0-9]*)*-\d{2}\b/g)||[]);
 const canonical=ids(s);
 for(const path of ["exports/chatgpt.md","exports/lm-studio.txt"]){const current=ids(files[path]);for(const id of canonical)if(!current.has(id))add("RULE_ID",path,"missing "+id);for(const id of current)if(!canonical.has(id))add("RULE_ID",path,"extra "+id);}
 const compact=files["exports/lm-studio-compact.txt"]||""; if(compact.match(/^GameBlamer Author & Screenwriter v(\d+\.\d+\.\d+) — kompakte Systemanweisung$/m)?.[1]!==v)add("VERSION","exports/lm-studio-compact.txt","expected "+v); if(compact.length>=(files["exports/lm-studio.txt"]||"").length)add("COMPACT","exports/lm-studio-compact.txt","not shorter than full");
 const legacy=files["exports/lm-studio-system-prompt.md"]||"";if(!legacy.includes("[lm-studio.txt](lm-studio.txt)")||/v\d+\.\d+\.\d+/.test(legacy))add("LEGACY_EXPORT","exports/lm-studio-system-prompt.md","must be versionless redirect");
 const rows=[...(files["research/reading-queue-theatre-horror-comedy.md"]||"").matchAll(/^\| (\d{2}) \|/gm)].map(m=>Number(m[1]));if(rows.length!==29||rows.some((n,i)=>n!==i+1))add("QUEUE","research/reading-queue-theatre-horror-comedy.md","expected ordered rows 01–29");
 const existing=new Set(allPaths);
 for(const [path,content] of Object.entries(files)){if(!path.endsWith(".md"))continue;for(const m of content.matchAll(/\]\(([^)\s]+)\)/g)){const target=m[1].split("#")[0];if(!target||/^[a-z][a-z0-9+.-]*:/i.test(target))continue;const a=[];let invalid=false;for(const part of path.split("/").slice(0,-1).concat(target.split("/"))){if(part===".."){if(!a.length)invalid=true;else a.pop()}else if(part!=="."&&part!=="")a.push(part)}if(invalid||(!existing.has(a.join("/"))&&![...existing].some(p=>p.startsWith(a.join("/")+"/"))))add("LINK",path,target);}}
 return {version:v,explicitRuleIds:canonical.size,queueRows:rows.length,filesChecked:Object.keys(files).length,errors};
}
function selfTest(files,allPaths){
 const cases=[
 ["stale export","VERSION",x=>{x["exports/lm-studio.txt"]=x["exports/lm-studio.txt"].replace(/v\d+\.\d+\.\d+/,"v0.0.0")}],
 ["missing rule","RULE_ID",x=>{x["exports/chatgpt.md"]=x["exports/chatgpt.md"].replaceAll("QA-01","QA-REMOVED")}],
 ["broken link","LINK",x=>{x["README.md"]+="\n[broken](__audit_missing__.md)\n"}],
 ["legacy prompt","LEGACY_EXPORT",x=>{x["exports/lm-studio-system-prompt.md"]+="\nv0.0.1\n"}],
 ["duplicate queue row","QUEUE",x=>{x["research/reading-queue-theatre-horror-comedy.md"]+="\n| 01 | duplicate |\n"}],
 ["missing required file","MISSING",x=>{delete x["rules/revision.md"]}]
 ];
 return cases.map(([name,code,mutate])=>{const x={...files};mutate(x);return {name,code,passed:audit(x,allPaths).errors.some(e=>e.code===code)}});
}
const required = ["SKILL.md","README.md","CHANGELOG.md","exports/chatgpt.md","exports/lm-studio.txt","exports/lm-studio-system-prompt.md","rules/genre.md","rules/revision.md","research/reading-queue-theatre-horror-comedy.md","research/sources.md","QA.md","benchmarks/README.md","benchmarks/suite.json","benchmarks/results-example.json","scripts/benchmark.mjs","exports/lm-studio-compact.txt","workflows/context-handoff.md","workflows/examples/state-before.json","workflows/examples/state-after.json","scripts/check-context.mjs","scripts/check-all.mjs",".github/workflows/quality.yml","scripts/run-local-benchmark.mjs","benchmarks/local-config.example.json","benchmarks/local-runner.md","scripts/lib/context-state.mjs","scripts/build-context.mjs","workflows/examples/context-config.json","workflows/context-builder.md","benchmarks/longform-suite.json","benchmarks/longform-protocol.md","benchmarks/longform-ratings.example.json","scripts/longform-benchmark.mjs"];
const files = {};
for (const path of required) { try { files[path] = readFileSync(resolve(root,path),'utf8'); } catch(e) { if(e.code !== 'ENOENT') throw e; } }
function walk(dir, prefix='') { return readdirSync(dir,{withFileTypes:true}).flatMap(e=>{ if(e.name === '.git' || e.name === 'node_modules') return []; const rel=prefix+e.name; return e.isDirectory()?walk(join(dir,e.name),rel+'/'):e.isFile()?[rel]:[]; }); }
const paths=walk(root);
const report=audit(files,paths);
const controls=selfTest(files,paths);
console.log(JSON.stringify({report,controls},null,2));
if(report.errors.length || controls.some(c=>!c.passed)) process.exitCode=1;
