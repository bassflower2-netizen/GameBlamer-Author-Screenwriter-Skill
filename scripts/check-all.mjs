import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'gameblamer-check-'));
let failed = 0;
function run(name, args, expected, verify = () => true) {
  const result = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', timeout: 30000 });
  let ok = !result.error && result.status === expected;
  if (ok) { try { ok = Boolean(verify(result.stdout)); } catch { ok = false; } }
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
  if (!ok) { failed++; console.error(result.error || '', 'status:', result.status, result.stdout, result.stderr); }
}
try {
  run('version sync self-test', ['scripts/sync-version.mjs','--self-test'], 0, out => out.includes('version sync checks passed'));
  run('audit CLI', ['scripts/audit.mjs'], 0, out => {
    const x = JSON.parse(out);
    return x.report.errors.length === 0 && x.controls.length >= 6 && x.controls.every(c => c.passed);
  });
  run('benchmark self-test CLI', ['scripts/benchmark.mjs','self-test'], 0, out => JSON.parse(out).every(c => c.passed));
  run('benchmark prompt CLI', ['scripts/benchmark.mjs','prompt','B01'], 0, out => out.includes('Wetterturm'));
  run('benchmark unknown prompt rejected', ['scripts/benchmark.mjs','prompt','B99'], 1);
  run('benchmark example score CLI', ['scripts/benchmark.mjs','score','benchmarks/results-example.json'], 0, out => {
    const x = JSON.parse(out); return x.errors.length === 0 && x.rubricMax === 94 && x.checksMax === 24 && x.rubricTotal === 0;
  });
  const result = JSON.parse(readFileSync(join(root,'benchmarks/results-example.json'),'utf8'));
  result.results.pop();
  const badResult = join(dir,'invalid-result.json');
  writeFileSync(badResult, JSON.stringify(result), 'utf8');
  run('incomplete benchmark rejected', ['scripts/benchmark.mjs','score',badResult], 1, out => JSON.parse(out).errors.some(e => e.includes('missing task')));
  run('context self-test CLI', ['scripts/check-context.mjs','--self-test'], 0, out => {
    const x = JSON.parse(out); return x.length >= 10 && x.every(c => c.passed);
  });
  const before = 'workflows/examples/state-before.json', after = 'workflows/examples/state-after.json';
  run('context transition CLI', ['scripts/check-context.mjs',before,after], 0, out => JSON.parse(out).errors.length === 0);
  const state = JSON.parse(readFileSync(join(root,after),'utf8'));
  state.records['new-contract'] = {type:'constraint',value:'Unbeauftragte neue Regel'};
  state.changes.push({recordId:'new-contract',sceneId:'S02',evidence:'synthetic'});
  const badState = join(dir,'invalid-state.json');
  writeFileSync(badState, JSON.stringify(state), 'utf8');
  run('new contract rejected', ['scripts/check-context.mjs',before,badState], 1, out => JSON.parse(out).errors.some(e => e.includes('constraint added')));
  run('missing context argument rejected', ['scripts/check-context.mjs',before], 1);
  run('local benchmark HTTP mock', ['scripts/run-local-benchmark.mjs','--self-test'], 0, out => out.includes('mock checks passed'));
  run('context builder self-test', ['scripts/build-context.mjs','--self-test'], 0, out => out.includes('Context builder checks passed'));
  run('context builder CLI', ['scripts/build-context.mjs','--build','workflows/examples/context-config.json',after], 0, out => {const x=JSON.parse(out);return x.includedScenes.join(',')==='S01,S02'&&x.usedChars<=x.characterBudget&&x.messages.length===2});
  run('longform benchmark self-test', ['scripts/longform-benchmark.mjs','self-test'], 0, out => out.includes('Longform benchmark checks passed'));
  run('longform anchored prompt CLI', ['scripts/longform-benchmark.mjs','prompt','anchored','L04'], 0, out => {const x=JSON.parse(out);return x.previousScenes.map(s=>s.id).join(',')==='L01,L02,L03'&&Object.keys(x).length===3});
  run('longform score CLI', ['scripts/longform-benchmark.mjs','score','benchmarks/longform-ratings.example.json'], 0, out => {const x=JSON.parse(out);return x.complete&&x.checksMax===16&&x.rubricMax===64&&x.errors.length===0});
} finally { rmSync(dir,{recursive:true,force:true}); }
console.log(failed ? failed + ' CLI checks failed' : '17 CLI checks passed');
if (failed) process.exitCode = 1;
