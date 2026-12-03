// Build the before/after evidence comment for a PR.
// 1. Collect screenshots and recordings from the downloaded CI artifacts.
// 2. Turn recordings into short GIFs (ffmpeg).
// 3. Push the media to the `pr-media` branch (links are pinned to that commit).
// 4. Post one PR comment (and update it on every new push).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const ART = path.resolve(process.env.ARTIFACTS_DIR || 'artifacts');
const PR = process.env.PR_NUMBER;
const REPO = process.env.REPO || process.env.GITHUB_REPOSITORY || '';
const SERVER = process.env.GITHUB_SERVER_URL || 'https://github.com';
const SHA = (process.env.HEAD_SHA || 'local').slice(0, 7);
const RUN_URL = process.env.RUN_URL || '';
const MARKER = '<!-- phoneship-evidence -->';
const MAX_ROWS = 12;

const icon = r => ({ success: '✅', failure: '❌', skipped: '⏭️', cancelled: '⚪' }[r] || '⚪');
const results = {
  Guards: process.env.RESULT_GUARDS,
  'Lint, types, unit': process.env.RESULT_STATIC,
  'Web journeys': process.env.RESULT_WEB,
  'Android journeys': process.env.RESULT_ANDROID,
};
const anyFailed = Object.values(results).some(r => r === 'failure' || r === 'cancelled');

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// Map: "<platform>/<test folder>" -> { png, video } for one side (before or after).
function collect(side) {
  const map = new Map();
  for (const art of fs.existsSync(ART) ? fs.readdirSync(ART) : []) {
    for (const platform of ['web', 'android']) {
      const root = path.join(ART, art, side, platform);
      for (const f of walk(root)) {
        if (!/\.(png|webm|mp4)$/i.test(f) || /[\\/]maestro[\\/]/.test(f)) continue;
        const key = `${platform}/${path.relative(root, path.dirname(f)) || 'root'}`;
        const item = map.get(key) || {};
        if (/\.png$/i.test(f)) item.png = f; // the last screenshot in the folder wins
        else item.video = f;
        map.set(key, item);
      }
    }
  }
  return map;
}

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0;
function toGif(video, target) {
  if (!hasFfmpeg) return null;
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-t', '25', '-i', video, '-vf',
    'fps=6,scale=320:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse', target]);
  return r.status === 0 && fs.existsSync(target) ? target : null;
}

const before = collect('before');
const after = collect('after');
const keys = [...new Set([...after.keys(), ...before.keys()])].sort().slice(0, MAX_ROWS);

// Stage media files.
const STAGE = path.join('/tmp', 'phoneship-stage');
const REL = `pr-${PR || 'local'}/${SHA}`;
fs.rmSync(STAGE, { recursive: true, force: true });
fs.mkdirSync(path.join(STAGE, REL), { recursive: true });
const staged = {}; // key -> { before, after } relative paths inside the media branch
keys.forEach((key, i) => {
  staged[key] = {};
  for (const [side, map] of [['before', before], ['after', after]]) {
    const item = map.get(key);
    if (!item) continue;
    const base = `${String(i + 1).padStart(2, '0')}-${side}`;
    let file = null;
    if (item.video) file = toGif(item.video, path.join(STAGE, REL, `${base}.gif`));
    if (!file && item.png) {
      file = path.join(STAGE, REL, `${base}.png`);
      fs.copyFileSync(item.png, file);
    }
    if (item.video) fs.copyFileSync(item.video, path.join(STAGE, REL, `${base}${path.extname(item.video)}`));
    if (file) staged[key][side] = { media: `${REL}/${path.basename(file)}`, video: item.video ? `${REL}/${base}${path.extname(item.video)}` : null };
  }
});

// Push media to the pr-media branch.
let mediaSha = null;
function sh(args, cwd = ROOT) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
if (keys.length && PR) {
  const wt = '/tmp/phoneship-media';
  try {
    fs.rmSync(wt, { recursive: true, force: true });
    try { sh(['worktree', 'prune']); } catch {}
    let remoteExists = true;
    try { sh(['fetch', '--depth=1', 'origin', 'pr-media']); } catch { remoteExists = false; }
    if (remoteExists) sh(['worktree', 'add', '-B', 'pr-media', wt, 'FETCH_HEAD']);
    else sh(['worktree', 'add', '--orphan', '-b', 'pr-media', wt]);
    fs.cpSync(STAGE, wt, { recursive: true });
    sh(['add', '-A'], wt);
    const nothingNew = spawnSync('git', ['diff', '--cached', '--quiet'], { cwd: wt }).status === 0;
    if (!nothingNew) {
      sh(['-c', 'user.name=phoneship-bot', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com',
        'commit', '-m', `evidence: PR #${PR} @ ${SHA}`], wt);
      sh(['push', 'origin', 'pr-media'], wt);
    }
    mediaSha = sh(['rev-parse', 'HEAD'], wt);
    try { sh(['worktree', 'remove', '--force', wt]); } catch {}
  } catch (e) {
    console.log(`[phoneship] could not push media (${String(e.stderr || e.message).split('\n')[0]}). Images are kept as workflow artifacts.`);
  }
}
const url = p => `${SERVER}/${REPO}/blob/${mediaSha}/${p}?raw=true`;

// Build the comment.
const notes = (fs.existsSync(ART) ? fs.readdirSync(ART) : [])
  .filter(d => d.startsWith('phoneship-'))
  .flatMap(d => walk(path.join(ART, d)))
  .filter(f => f.endsWith('.md'))
  .map(f => fs.readFileSync(f, 'utf8').trim());
const md = [MARKER, `## PhoneShip evidence · \`${SHA}\``, ''];
md.push(`**Verdict: ${anyFailed ? '❌ NOT READY' : '✅ READY FOR REVIEW'}**`, '');
md.push('| Check | Result |', '|---|---|');
for (const [k, r] of Object.entries(results)) md.push(`| ${k} | ${icon(r)} ${r || 'not run'} |`);
md.push('');
if (keys.length === 0) {
  md.push('_No screenshots or recordings were produced._');
} else {
  md.push('### Before → After', '', '| Journey | Before (base) | After (this PR) |', '|---|---|---|');
  keys.forEach(key => {
    const s = staged[key];
    const cell = side => {
      const x = s[side];
      if (!x) return side === 'before' ? '—' : 'missing';
      if (!mediaSha) return 'in artifacts';
      const img = `<img src="${url(x.media)}" width="220">`;
      return x.video ? `${img}<br>[full video](${url(x.video)})` : img;
    };
    const label = key.replace(/^(web|android)\//, '$1 · ').replace(/-(phone|chromium)$/, '').slice(0, 70);
    md.push(`| ${label} | ${cell('before')} | ${cell('after')} |`);
  });
}
md.push('');
if (notes.length) md.push('<details><summary>Guard details</summary>', '', ...notes, '', '</details>', '');
if (RUN_URL) md.push(`[Full run, logs and artifacts](${RUN_URL})`);
const body = md.join('\n');

if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, body + '\n');
fs.mkdirSync(path.join(ROOT, '.phoneship-out'), { recursive: true });
const bodyFile = path.join(ROOT, '.phoneship-out', 'evidence-comment.md');
fs.writeFileSync(bodyFile, body);

// Post or update the single evidence comment.
if (PR && REPO) {
  const gh = args => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  try {
    const ids = gh(['api', `repos/${REPO}/issues/${PR}/comments`, '--paginate', '--jq',
      `.[] | select(.body | contains("${MARKER}")) | .id`]).split('\n').filter(Boolean);
    if (ids.length) gh(['api', '-X', 'PATCH', `repos/${REPO}/issues/comments/${ids[0]}`, '-F', `body=@${bodyFile}`]);
    else gh(['api', `repos/${REPO}/issues/${PR}/comments`, '-F', `body=@${bodyFile}`]);
    console.log('[phoneship] evidence comment posted.');
  } catch (e) {
    console.log(`[phoneship] could not post the comment: ${String(e.stderr || e.message).split('\n')[0]}`);
  }
} else {
  console.log(body);
}
