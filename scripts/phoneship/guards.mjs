// PhoneShip PR guards. Runs in CI on every PR push.
// Hard (fail the check): journey lock, WHY removal.
// Soft (warn in the PR): scope, glossary. Info: affected journeys.
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT, readConfig, shas, changedFiles, diffLines, showAt, git, prLabels, findPlan,
  section, matchesAny, frontMatter, isDocFile, note, listJourneys,
} from './lib.mjs';

const APPROVE_LABEL = 'journey-change-approved';
const cfg = readConfig();
const { base, head } = shas();
const changes = changedFiles(base, head);
const changed = changes.map(c => c.file);
const planPath = findPlan(cfg);
const planText = planPath ? fs.readFileSync(path.join(ROOT, planPath), 'utf8') : '';
const labels = prLabels();

const lines = ['## PhoneShip guards', ''];
let failed = false;

// ---------- 1. Journey lock (hard) ----------
{
  const jDir = cfg.paths?.journeys || 'docs/journeys';
  const dDir = cfg.paths?.decisions || 'docs/decisions';
  const lsBase = dir => {
    try {
      return git(['ls-tree', '--name-only', `${base}:${dir}`]).split('\n').filter(Boolean);
    } catch {
      return [];
    }
  };
  // Use the BASE version, so a PR can't unlock a journey by editing `locked:` itself.
  const baseJourneys = listJourneys(cfg, f => showAt(base, f), lsBase);
  const protectedFiles = new Map(); // file -> reason
  for (const j of baseJourneys) {
    if (j.locked !== true) continue;
    protectedFiles.set(j.file, `locked journey "${j.feature || j.file}"`);
    for (const t of [].concat(j.tests || [])) protectedFiles.set(t, `test of locked journey "${j.feature || j.file}"`);
  }
  for (const f of lsBase(dDir)) {
    if (f.endsWith('.md') && !f.startsWith('_')) protectedFiles.set(path.posix.join(dDir, f), 'existing decision record');
  }
  const hits = changes.filter(c => (c.status === 'M' || c.status === 'D') && protectedFiles.has(c.file));
  if (hits.length === 0) {
    lines.push('✅ **Journey lock:** no locked journeys, their tests or past decisions changed.');
  } else if (labels.includes(APPROVE_LABEL)) {
    lines.push(`✅ **Journey lock:** protected files changed, approved with the \`${APPROVE_LABEL}\` label:`);
    hits.forEach(h => lines.push(`- \`${h.file}\` (${protectedFiles.get(h.file)})`));
  } else {
    failed = true;
    lines.push(`❌ **Journey lock:** these protected files changed. A human must review them and add the \`${APPROVE_LABEL}\` label:`);
    hits.forEach(h => lines.push(`- \`${h.file}\` (${protectedFiles.get(h.file)})`));
  }
}

// ---------- 2. WHY removal (hard) ----------
{
  const removed = diffLines(base, head)
    .filter(l => l.type === 'del' && l.file && !isDocFile(l.file) && /WHY:/.test(l.text));
  const missing = removed.filter(l => {
    const tag = l.text.split('WHY:')[1].trim();
    return !tag || !planText.includes(tag);
  });
  if (removed.length === 0) lines.push('✅ **WHY comments:** none removed.');
  else if (missing.length === 0) lines.push(`✅ **WHY comments:** ${removed.length} removed, all listed in the plan.`);
  else {
    failed = true;
    lines.push('❌ **WHY comments removed without being listed in the plan** (under "Removing WHY code"):');
    missing.slice(0, 20).forEach(l => lines.push(`- \`${l.file}\`: \`${l.text.trim().slice(0, 120)}\``));
  }
}

// ---------- 3. Scope (warn) ----------
{
  if (!planPath) {
    lines.push('⚠️ **Scope:** no plan linked. Add `Plan: docs/plans/<id>.md` to the PR description.');
  } else {
    const listed = section(planText, "files i'll touch")
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.startsWith('-') || l.startsWith('*'))
      .map(l => (/`([^`]+)`/.exec(l)?.[1] || l.replace(/^[-*]\s*/, '')).trim())
      .filter(Boolean);
    const extras = changed.filter(f => f !== planPath && !matchesAny(f, cfg.scopeIgnore || []) && !matchesAny(f, listed));
    if (extras.length === 0) lines.push(`✅ **Scope:** every changed file is in the plan (\`${planPath}\`).`);
    else {
      lines.push(`⚠️ **Scope:** ${extras.length} file(s) changed that the plan doesn't list. Explain them or move them to a follow-up:`);
      extras.slice(0, 30).forEach(f => lines.push(`- \`${f}\``));
    }
  }
}

// ---------- 4. Glossary (warn) ----------
{
  const gFile = path.join(ROOT, 'docs/glossary.md');
  const banned = new Map(); // bad word -> good word
  if (fs.existsSync(gFile)) {
    for (const l of fs.readFileSync(gFile, 'utf8').split('\n')) {
      const m = /\*\*(.+?)\*\*.*banned:\s*(.+)$/i.exec(l);
      if (m) m[2].split(',').map(s => s.trim().toLowerCase()).filter(Boolean).forEach(b => banned.set(b, m[1]));
    }
  }
  const found = new Map();
  if (banned.size) {
    for (const l of diffLines(base, head)) {
      if (l.type !== 'add' || !l.file || isDocFile(l.file)) continue;
      const words = (l.text.match(/[A-Za-z]+/g) || [])
        .flatMap(t => t.replace(/([a-z])([A-Z])/g, '$1 $2').split(' '))
        .map(w => w.toLowerCase());
      for (const w of words) {
        const key = banned.has(w) ? w : banned.has(w.replace(/s$/, '')) ? w.replace(/s$/, '') : null;
        if (key && !found.has(key)) found.set(key, l.file);
      }
    }
  }
  if (found.size === 0) lines.push('✅ **Glossary:** no banned words in new code.');
  else {
    lines.push('⚠️ **Glossary:** new code uses banned words:');
    for (const [w, f] of found) lines.push(`- "${w}" in \`${f}\` → use "${banned.get(w)}"`);
  }
}

// ---------- 5. Affected journeys (info) ----------
{
  const journeys = listJourneys(cfg);
  const affected = journeys.filter(j =>
    changed.includes(j.file) ||
    [].concat(j.tests || []).some(t => changed.includes(t)) ||
    changed.some(f => matchesAny(f, [].concat(j.paths || [])))
  );
  lines.push('');
  lines.push(affected.length
    ? `**Journeys touched by this PR:** ${affected.map(j => `\`${j.feature || j.file}\``).join(', ')}. All of them must pass below.`
    : '**Journeys touched by this PR:** none matched. Check the `paths:` in your journey files.');
}

note('guards', lines.join('\n'));
console.log(lines.join('\n'));
process.exit(failed ? 1 : 0);
