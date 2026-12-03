// Lint baseline: the warning count may not grow.
// Needs "lintWarningsCount" in phoneship.config.json: a command that prints one number.
// ESLint example: npx eslint . -f json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).reduce((n,f)=>n+f.warningCount,0)))"
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { ROOT, readConfig, note } from './lib.mjs';

const cfg = readConfig();
const cmd = (cfg.lintWarningsCount || '').trim();
if (!cmd) {
  console.log('[phoneship] lintWarningsCount is empty, skipping the lint baseline.');
  process.exit(0);
}
let count;
try {
  count = parseInt(execSync(cmd, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], shell: '/bin/bash' }).trim().split('\n').pop(), 10);
} catch (e) {
  count = parseInt(String(e.stdout || '').trim().split('\n').pop(), 10);
}
if (Number.isNaN(count)) {
  note('lint-baseline', '⚠️ **Lint baseline:** the count command did not print a number.');
  process.exit(0);
}
const file = path.join(ROOT, '.phoneship/lint-baseline.txt');
if (!fs.existsSync(file)) {
  note('lint-baseline', `ℹ️ **Lint baseline:** no baseline yet. Commit \`.phoneship/lint-baseline.txt\` containing \`${count}\`.`);
  process.exit(0);
}
const baseline = parseInt(fs.readFileSync(file, 'utf8'), 10);
if (count > baseline) {
  note('lint-baseline', `❌ **Lint baseline:** warnings went up from ${baseline} to ${count}. Fix the new warnings.`);
  process.exit(1);
}
note('lint-baseline', count < baseline
  ? `✅ **Lint baseline:** warnings went down from ${baseline} to ${count}. Update \`.phoneship/lint-baseline.txt\` to ${count}.`
  : `✅ **Lint baseline:** ${count} warnings (no increase).`);
