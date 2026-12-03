// Shared helpers for PhoneShip scripts. No dependencies: Node 18+ only.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const ROOT = process.env.PHONESHIP_ROOT || process.cwd();
export const OUT_DIR = path.join(ROOT, '.phoneship-out');

export function readConfig(root = ROOT) {
  const file = path.join(root, 'phoneship.config.json');
  if (!fs.existsSync(file)) throw new Error(`phoneship.config.json not found in ${root}`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

// Get a nested value like "web.e2e" from an object.
export function pick(obj, keyPath) {
  return keyPath.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

// Minimal front matter parser: `key: value` and `key: [a, b]` only.
export function frontMatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text || '');
  const data = {};
  if (!m) return data;
  for (const raw of m[1].split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, '');
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith('[') && v.endsWith(']')) {
      v = v.slice(1, -1).split(',').map(s => unquote(s.trim())).filter(Boolean);
    } else if (v === 'true' || v === 'false') {
      v = v === 'true';
    } else {
      v = unquote(v);
    }
    data[kv[1]] = v;
  }
  return data;
}

function unquote(s) {
  return s.replace(/^["'](.*)["']$/, '$1');
}

// Glob → RegExp. Supports **, *, ? and plain paths. A trailing "/" or a folder name matches everything inside.
export function globToRegExp(glob) {
  let g = glob.trim().replace(/^\.\//, '');
  if (g.endsWith('/')) g += '**';
  let re = '';
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*') {
      if (g[i + 1] === '*') {
        re += '.*';
        i++;
        if (g[i + 1] === '/') i++;
      } else re += '[^/]*';
    } else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}(/.*)?$`);
}

export function matchesAny(file, globs = []) {
  return globs.some(g => globToRegExp(g).test(file));
}

export function git(args, opts = {}) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opts }).trim();
}

export function shas() {
  const event = readEvent();
  const base = process.env.BASE_SHA || event?.pull_request?.base?.sha;
  const head = process.env.HEAD_SHA || event?.pull_request?.head?.sha || 'HEAD';
  if (!base) throw new Error('BASE_SHA is not set and no pull_request event was found.');
  return { base, head };
}

// Changed files with status: [{status:'M', file:'src/a.ts'}]
export function changedFiles(base, head) {
  const out = git(['diff', '--name-status', '--no-renames', `${base}...${head}`]);
  if (!out) return [];
  return out.split('\n').map(l => {
    const [status, ...rest] = l.split('\t');
    return { status: status[0], file: rest.join('\t') };
  });
}

// Added and removed lines per file, from a unified diff.
export function diffLines(base, head, files = []) {
  const out = git(['diff', '--unified=0', '--no-renames', `${base}...${head}`, '--', ...files]);
  const result = [];
  let current = null;
  for (const line of out.split('\n')) {
    if (line.startsWith('+++ ')) {
      current = line.slice(4).replace(/^b\//, '');
      continue;
    }
    if (line.startsWith('--- ')) {
      const from = line.slice(4).replace(/^a\//, '');
      current = from === '/dev/null' ? null : from;
      continue;
    }
    if (line.startsWith('+') && !line.startsWith('+++')) result.push({ file: current, type: 'add', text: line.slice(1) });
    else if (line.startsWith('-') && !line.startsWith('---')) result.push({ file: current, type: 'del', text: line.slice(1) });
  }
  return result;
}

export function showAt(sha, file) {
  try {
    return git(['show', `${sha}:${file}`], { stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
}

export function readEvent() {
  const p = process.env.GITHUB_EVENT_PATH;
  if (!p || !fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

export function prLabels() {
  if (process.env.PR_LABELS) return process.env.PR_LABELS.split(',').map(s => s.trim()).filter(Boolean);
  const e = readEvent();
  return (e?.pull_request?.labels || []).map(l => l.name);
}

// Find the plan for this PR: "Plan: docs/plans/X.md" in the PR body, else a plan whose `branch:` matches.
export function findPlan(cfg) {
  const e = readEvent();
  const body = process.env.PR_BODY ?? e?.pull_request?.body ?? '';
  const branch = process.env.HEAD_REF ?? e?.pull_request?.head?.ref ?? '';
  const m = /Plan:\s*`?([^\s`)]+\.md)`?/i.exec(body);
  if (m && fs.existsSync(path.join(ROOT, m[1]))) return m[1];
  const dir = path.join(ROOT, cfg.paths?.plans || 'docs/plans');
  if (branch && fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.md') || f.startsWith('_')) continue;
      const fm = frontMatter(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (fm.branch === branch) return path.posix.join(cfg.paths?.plans || 'docs/plans', f);
    }
  }
  return null;
}

// Text under a "## <heading>" until the next "## ".
export function section(markdown, headingStartsWith) {
  const lines = (markdown || '').split(/\r?\n/);
  const out = [];
  let on = false;
  for (const l of lines) {
    if (/^##\s/.test(l)) {
      const h = l.replace(/^##\s+(\d+\.\s*)?/, '').toLowerCase();
      on = h.startsWith(headingStartsWith.toLowerCase());
      continue;
    }
    if (on) out.push(l);
  }
  return out.join('\n');
}

export function isDocFile(file) {
  return /\.(md|mdx|txt|json|ya?ml|lock)$/i.test(file) || file.startsWith('docs/') || file.startsWith('design/');
}

export function note(name, markdown) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, `${name}.md`), markdown.trim() + '\n');
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown.trim() + '\n\n');
}

export function listJourneys(cfg, readFile = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null, listDir) {
  const dir = cfg.paths?.journeys || 'docs/journeys';
  const names = listDir ? listDir(dir) : (fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir)) : []);
  return names
    .filter(f => f.endsWith('.md') && !f.startsWith('_'))
    .map(f => {
      const file = path.posix.join(dir, f);
      const text = readFile(file);
      return text == null ? null : { file, ...frontMatter(text) };
    })
    .filter(Boolean);
}
