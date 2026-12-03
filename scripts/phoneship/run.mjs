// Run a command from phoneship.config.json.
// Usage: node scripts/phoneship/run.mjs <key> [--cwd <dir>]
// Example: node scripts/phoneship/run.mjs web.e2e
// An empty command is skipped (exit 0).
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readConfig, pick } from './lib.mjs';

const args = process.argv.slice(2);
const key = args[0];
const cwdIdx = args.indexOf('--cwd');
const cwd = cwdIdx > -1 ? path.resolve(args[cwdIdx + 1]) : process.cwd();
if (!key) {
  console.error('Usage: node scripts/phoneship/run.mjs <key> [--cwd <dir>]');
  process.exit(2);
}

// The config always comes from the repo this script lives in (the PR head).
const cfg = readConfig(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'));
const cmd = pick(cfg, key);
if (typeof cmd !== 'string' || !cmd.trim()) {
  console.log(`[phoneship] "${key}" is empty in phoneship.config.json, skipping.`);
  process.exit(0);
}

const env = {
  ...process.env,
  PHONESHIP_START: process.env.PHONESHIP_START ?? cfg.web?.start ?? '',
  PHONESHIP_URL: process.env.PHONESHIP_URL ?? cfg.web?.url ?? '',
  APP_ID: process.env.APP_ID ?? cfg.android?.appId ?? '',
};
console.log(`[phoneship] ${key}: ${cmd}  (in ${cwd})`);
const r = spawnSync('bash', ['-lc', cmd], { cwd, env, stdio: 'inherit' });
process.exit(r.status ?? 1);
