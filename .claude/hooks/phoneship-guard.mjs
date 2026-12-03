#!/usr/bin/env node
// PhoneShip in-session guard (Claude Code PreToolUse hook).
// Blocks, before they happen:
//  - edits to locked journeys, their tests, and past decision records, unless the
//    approved plan in .phoneship/active-plan lists them (unlocks / supersedes)
//  - adding the human-only label "journey-change-approved"
//  - merging PRs and pushing straight to main/master
// Exit 2 = block (the message goes back to Claude). Exit 0 = allow.
import fs from 'node:fs';
import path from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
let input = {};
try {
  input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
} catch {
  process.exit(0);
}
const tool = input.tool_name || '';
const ti = input.tool_input || {};
const block = msg => {
  process.stderr.write(`PhoneShip guard: ${msg}\n`);
  process.exit(2);
};

// ---- Bash: human-only actions ----
if (tool === 'Bash') {
  const cmd = String(ti.command || '');
  if (/journey-change-approved/.test(cmd)) block('only the human adds the "journey-change-approved" label.');
  if (/\bgh\s+pr\s+merge\b/.test(cmd)) block('the agent never merges. The human merges (green flag #2).');
  if (/\bgit\s+push\b[^\n]*(\s|:)(main|master)(\s|$)/.test(cmd)) block('never push to main/master. Push the task branch and open a PR.');
  process.exit(0);
}

// ---- File edits ----
const fileAbs = ti.file_path || ti.notebook_path;
if (!fileAbs) process.exit(0);
const rel = path.relative(root, path.resolve(root, fileAbs)).split(path.sep).join('/');
if (rel.startsWith('..')) process.exit(0);
if (!fs.existsSync(path.join(root, rel))) process.exit(0); // creating a new file is fine

let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(path.join(root, 'phoneship.config.json'), 'utf8')); } catch {}
const jDir = cfg.paths?.journeys || 'docs/journeys';
const dDir = cfg.paths?.decisions || 'docs/decisions';

function fm(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text || '');
  const d = {};
  if (!m) return d;
  for (const raw of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(raw.replace(/\s+#.*$/, ''));
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith('[') && v.endsWith(']')) v = v.slice(1, -1).split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    else if (v === 'true' || v === 'false') v = v === 'true';
    else v = v.replace(/^["']|["']$/g, '');
    d[kv[1]] = v;
  }
  return d;
}
const read = f => { try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch { return ''; } };

// Which feature or decision does this file belong to?
let lockedFeature = null;
let decisionId = null;
const jAbs = path.join(root, jDir);
if (fs.existsSync(jAbs)) {
  for (const f of fs.readdirSync(jAbs)) {
    if (!f.endsWith('.md') || f.startsWith('_')) continue;
    const file = `${jDir}/${f}`;
    const j = fm(read(file));
    if (j.locked !== true) continue;
    if (file === rel || [].concat(j.tests || []).includes(rel)) { lockedFeature = j.feature || f.replace(/\.md$/, ''); break; }
  }
}
if (!lockedFeature && rel.startsWith(`${dDir}/`) && rel.endsWith('.md') && !path.basename(rel).startsWith('_')) {
  decisionId = String(fm(read(rel)).id || path.basename(rel).split('-')[0]);
}
if (!lockedFeature && !decisionId) process.exit(0);

// Is it unlocked by the approved plan?
const planPath = read('.phoneship/active-plan').trim();
const plan = planPath ? fm(read(planPath)) : {};
const approved = plan.status === 'approved';
if (lockedFeature && approved && [].concat(plan.unlocks || []).includes(lockedFeature)) process.exit(0);
if (decisionId && approved && [].concat(plan.supersedes || []).map(String).includes(decisionId)) process.exit(0);

block(lockedFeature
  ? `"${rel}" belongs to the locked journey "${lockedFeature}". Raise a Conflict in the plan. If the human agrees, add "${lockedFeature}" to unlocks: in the approved plan (.phoneship/active-plan).`
  : `"${rel}" is a past decision (${decisionId}). Don't edit it. Write a new decision with supersedes: ["${decisionId}"], and list "${decisionId}" under supersedes: in the approved plan.`);
