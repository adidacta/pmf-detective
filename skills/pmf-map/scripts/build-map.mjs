#!/usr/bin/env node
// PMF Detective: turns pmf/map.json into everything else.
//
//   node build-map.mjs init  [--dir pmf] [--idea "one line"] [--open]
//   node build-map.mjs build [--dir pmf] [--open]
//   node build-map.mjs import <file> [--dir pmf] [--replace] [--open]
//
// init  creates pmf/map.json if there is none, then builds.
// import opens a map someone shared: a *-pmf-map.md file with the map in its first json block (or a bare
//       *-pmf-map.json from 4.2.0 to 4.2.2). It checks the map's
//       format against this plugin first and changes nothing if the plugin is too old.
// build normalises pmf/map.json, gives it the next version number, keeps a copy in pmf/history/,
//       and regenerates pmf/playground.html, pmf/icp.md, pmf/value-prop.md and pmf/validation-plan.md.
//
// map.json is the only file anyone edits. The rest is output. No dependencies.

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
// The map format this plugin reads and writes. Raise it only when an older plugin could not show a map correctly:
// 1 = one "pain" line per ICP (before 4.1). 2 = experience, feeling, who exactly, trigger; buyer, user, channel.
const SCHEMA = 2;
let PLUGIN = 'unknown';
try { PLUGIN = JSON.parse(readFileSync(join(here, '..', '..', '..', '.claude-plugin', 'plugin.json'), 'utf8')).version || PLUGIN; } catch {}
// A map with no format number is format 1 only if it still has a "pain" line; maps built by 4.1 have none and are format 2.
const schemaOf = (m) => { const n = Math.round(Number(m && m.schema)); if (Number.isFinite(n) && n > 0) return n; return m && Array.isArray(m.icps) && m.icps.some((i) => i && i.pain !== undefined) ? 1 : 2; };
const UPDATE = 'To update, the person runs these in Claude Code and then starts a new session:\n  /plugin marketplace update pmf-detective\n  /plugin install pmf-detective@pmf-detective';
function tooNew(m) { return 'NEEDS_UPDATE: this map was made with PMF Detective ' + (txt(m.madeWith) || 'a newer version') + ' (map format ' + schemaOf(m) + '). This plugin is ' + PLUGIN + ' and reads up to format ' + SCHEMA + '. Nothing was changed.\n' + UPDATE; }
const args = process.argv.slice(2);
const cmd = args[0];
const flag = (name) => { const i = args.indexOf('--' + name); return i < 0 ? null : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const dir = resolve(typeof flag('dir') === 'string' ? flag('dir') : 'pmf');
const mapPath = join(dir, 'map.json');

const STATUS = { guess: 'Guess', chosen: 'Chosen', backup: 'Backup', ruledOut: 'Ruled out' };
const VERDICT = { none: 'Not run yet', go: 'Go', iterate: 'Iterate', pivot: 'Pivot' };
const CHANNEL = { direct: 'directly', person: 'through someone who has to say yes', platform: 'through a platform' };
const channel = (c) => { const o = c && typeof c === 'object' ? c : {}; return { ...o, type: CHANNEL[o.type] ? o.type : 'direct', name: txt(o.name), risk: txt(o.risk) }; };
const txt = (v) => String(v ?? '').trim();
const num = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const newId = (p) => p + randomBytes(4).toString('hex');
const risk = (a) => a.importance * (6 - a.evidence);
const riskLabel = (a) => { const r = risk(a); return (r >= 20 ? 'High' : r >= 10 ? 'Medium' : 'Low') + ' risk (' + r + '/25)'; };
const ice = (e) => ((e.impact + e.confidence + e.ease) / 3).toFixed(1);
// A field written as a list (several lines) goes under its label; a one-liner stays beside it.
const put = (L, label, text) => { if (/\n/.test(text)) L.push('**' + label + ':**', '', text, ''); else L.push('**' + label + ':** ' + text, ''); };

// Fill in defaults and drop nothing: unknown fields are kept as they are.
function normalise(m) {
  const seen = new Set();
  const id = (v, p) => { let x = txt(v) || newId(p); while (seen.has(x)) x = newId(p); seen.add(x); return x; };
  const out = { ...m, id: txt(m.id) || newId('map'), version: num(m.version, 0, 1e9, 0), idea: txt(m.idea), icps: Array.isArray(m.icps) ? m.icps : [] };
  delete out.example; delete out.method; delete out.exported;
  out.schema = SCHEMA; out.madeWith = PLUGIN;
  out.openQuestions = Array.isArray(m.openQuestions) ? m.openQuestions.map(txt).filter(Boolean) : [];
  out.icps = out.icps.map(({ pain, ...i }) => ({
    // "pain" is the field older maps used. It becomes the experience when the new fields are empty.
    ...i, id: id(i.id, 'icp'), name: txt(i.name), experience: txt(i.experience) || (txt(i.feeling) ? '' : txt(pain)), feeling: txt(i.feeling), who: txt(i.who), trigger: txt(i.trigger), buyer: txt(i.buyer), user: txt(i.user), channel: channel(i.channel),
    status: STATUS[i.status] ? i.status : 'guess', importance: num(i.importance, 1, 5, 3), evidence: num(i.evidence, 1, 5, 1), scoreWhy: txt(i.scoreWhy),
    findings: Array.isArray(i.findings) ? i.findings : [], language: Array.isArray(i.language) ? i.language : [], channels: Array.isArray(i.channels) ? i.channels : [], sceptic: txt(i.sceptic),
    valueProps: (Array.isArray(i.valueProps) ? i.valueProps : []).map((v) => {
      const e = v.experiment && typeof v.experiment === 'object' ? v.experiment : null, p = v.product && typeof v.product === 'object' ? v.product : {};
      return {
        ...v, id: id(v.id, 'vp'), angle: txt(v.angle), message: txt(v.message), audience: v.audience === 'buyer' || v.audience === 'user' ? v.audience : '', status: STATUS[v.status] ? v.status : 'guess',
        importance: num(v.importance, 1, 5, 3), evidence: num(v.evidence, 1, 5, 1), scoreWhy: txt(v.scoreWhy), offer: txt(v.offer),
        experiment: e ? { ...e, method: txt(e.method), passMark: txt(e.passMark), impact: num(e.impact, 1, 10, 5), confidence: num(e.confidence, 1, 10, 5), ease: num(e.ease, 1, 10, 5), result: txt(e.result), verdict: VERDICT[e.verdict] ? e.verdict : 'none' } : null,
        product: { ...p, product: txt(p.product), businessModel: txt(p.businessModel) },
      };
    }),
  }));
  return out;
}

// ---- the readable documents, generated so they can never disagree with the map
const NOTE = '<!-- Generated from pmf/map.json by PMF Detective. Do not edit this file: change the map (in the playground or by asking Claude) and it is rebuilt. Everything here is an assumption until an experiment says otherwise. -->';
const order = { chosen: 0, guess: 1, backup: 2, ruledOut: 3 };
const byStatus = (a, b) => order[a.status] - order[b.status];

function icpDoc(m) {
  const L = ['# ICP: who it is for', '', NOTE, '', '**Idea:** ' + (m.idea || '(not written yet)'), ''];
  [...m.icps].sort(byStatus).forEach((i) => {
    L.push('## ' + (i.name || i.experience || 'Untitled') + ' [' + STATUS[i.status] + ']', '');
    if (i.experience) put(L, 'What they experience', i.experience);
    if (i.feeling) L.push('**How it makes them feel:** "' + i.feeling + '"', '');
    if (i.who) put(L, 'Who exactly', i.who);
    if (i.trigger) put(L, 'What just changed for them', i.trigger);
    if (i.buyer) L.push('**Who decides and pays:** ' + i.buyer, '');
    if (i.user) L.push('**Who uses it:** ' + i.user, '');
    if (i.channel.type !== 'direct') L.push('**How it reaches them:** ' + CHANNEL[i.channel.type] + (i.channel.name ? ' (' + i.channel.name + ')' : '') + (i.channel.risk ? '. Risk: ' + i.channel.risk : ''), '');
    if (i.status !== 'ruledOut') L.push('**Risk:** ' + riskLabel(i) + (i.scoreWhy ? '. ' + i.scoreWhy : ''), '');
    else if (i.scoreWhy) L.push('**Why ruled out:** ' + i.scoreWhy, '');
    if (i.language.length) L.push('**How they talk about it:** ' + i.language.map((w) => '"' + w + '"').join(', '), '');
    if (i.channels.length) L.push('**Where to find them:** ' + i.channels.join(', '), '');
    if (i.findings.length) { L.push('**Evidence:**', ''); i.findings.forEach((f) => L.push('- ' + (f.kind === 'against' ? 'Against: ' : '') + (txt(f.quote) ? '"' + txt(f.quote) + '" ' : '') + txt(f.claim) + (/^https:\/\//.test(txt(f.url)) ? ' ([' + (txt(f.source) || 'source') + '](' + f.url + '))' : txt(f.source) ? ' (' + txt(f.source) + ')' : ' (not found)'))); L.push(''); }
    if (i.sceptic) L.push('**The sceptic says:** ' + i.sceptic, '');
  });
  if (!m.icps.length) L.push('No ICP on the map yet.', '');
  if (m.openQuestions.length) { L.push('## Open questions', ''); m.openQuestions.forEach((q) => L.push('- [ ] ' + q)); L.push(''); }
  return L.join('\n');
}
function vpDoc(m) {
  const L = ['# Value proposition: why they should care', '', NOTE, ''];
  let any = false;
  [...m.icps].sort(byStatus).filter((i) => i.status !== 'ruledOut').forEach((i) => {
    if (!i.valueProps.length) return; any = true;
    L.push('## For: ' + (i.name || 'Untitled ICP') + ' [' + STATUS[i.status] + ']', '');
    [...i.valueProps].sort(byStatus).forEach((v) => {
      L.push('### ' + (v.message || 'Untitled') + ' [' + STATUS[v.status] + ']', '');
      if (v.angle) L.push('- Angle: ' + v.angle);
      if (v.audience) L.push('- Written for: the ' + (v.audience === 'buyer' ? 'one who decides and pays' : 'one who uses it'));
      if (v.status !== 'ruledOut') L.push('- Risk: ' + riskLabel(v) + (v.scoreWhy ? '. ' + v.scoreWhy : '')); else if (v.scoreWhy) L.push('- Why ruled out: ' + v.scoreWhy);
      L.push('');
    });
  });
  if (!any) L.push('No value proposition on the map yet.', '');
  return L.join('\n');
}
function planDoc(m) {
  const L = ['# Validation plan: offers and experiments', '', NOTE, ''];
  let any = false;
  m.icps.filter((i) => i.status !== 'ruledOut').forEach((i) => i.valueProps.filter((v) => v.status !== 'ruledOut' && (v.offer || v.experiment)).forEach((v) => {
    any = true; const e = v.experiment;
    L.push('## ' + (v.message || 'Untitled') + '', '', 'For: ' + (i.name || 'Untitled ICP'), '');
    if (v.offer) put(L, 'Offer', v.offer);
    if (e) {
      put(L, 'Experiment', e.method || 'unnamed');
      if (e.passMark) put(L, 'Pass mark (set before starting)', e.passMark);
      L.push('**ICE:** ' + ice(e) + '/10 (impact ' + e.impact + ', confidence ' + e.confidence + ', ease ' + e.ease + ')', '', '**Verdict:** ' + VERDICT[e.verdict] + (e.result ? '. ' + e.result : ''), '');
    }
    if (v.product.product || v.product.businessModel) { L.push('**Product assumptions** (only after a Go):', ''); if (v.product.product) L.push('- Product: ' + v.product.product); if (v.product.businessModel) L.push('- Business model: ' + v.product.businessModel); L.push(''); }
  }));
  if (!any) L.push('No offer or experiment on the map yet.', '');
  return L.join('\n');
}

function open(file) {
  const [bin, a] = process.platform === 'darwin' ? ['open', [file]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', file]] : ['xdg-open', [file]];
  return new Promise((done) => {
    try { const c = spawn(bin, a, { detached: true, stdio: 'ignore' }); c.on('error', () => done(false)); c.on('spawn', () => { c.unref(); done(true); }); } catch { done(false); }
  });
}

async function build() {
  if (!existsSync(mapPath)) { console.error('No ' + mapPath + '. Run: node build-map.mjs init'); process.exit(1); }
  let raw;
  try { raw = JSON.parse(readFileSync(mapPath, 'utf8')); } catch (e) { console.error('pmf/map.json is not valid JSON: ' + e.message); process.exit(1); }
  if (schemaOf(raw) > SCHEMA) { console.error(tooNew(raw)); process.exit(2); }
  const from = schemaOf(raw), hadContent = txt(raw.idea) || (Array.isArray(raw.icps) && raw.icps.length);
  const m = normalise(raw);
  const hist = join(dir, 'history'); mkdirSync(hist, { recursive: true });
  const last = readdirSync(hist).map((f) => +(f.match(/^map-v(\d+)\.json$/) || [])[1]).filter(Number.isFinite).reduce((a, b) => Math.max(a, b), 0);
  m.version = Math.max(last, m.version) + 1;
  const json = JSON.stringify(m, null, 2) + '\n';
  writeFileSync(mapPath, json);
  writeFileSync(join(hist, 'map-v' + m.version + '.json'), json);   // numbered, never overwritten
  const tpl = readFileSync(join(here, '..', 'assets', 'playground.html'), 'utf8');
  const a = tpl.indexOf('/*MAP*/'), b = tpl.indexOf('/*MAP_END*/');
  if (a < 0 || b < a) { console.error('The playground template has lost its /*MAP*/ markers.'); process.exit(1); }
  const LS = String.fromCharCode(0x2028), PS = String.fromCharCode(0x2029);
  const safe = JSON.stringify(m).split('<').join('\\u003c').split(LS).join('\\u2028').split(PS).join('\\u2029');
  const page = join(dir, 'playground.html');
  writeFileSync(page, tpl.slice(0, a + 7) + safe + tpl.slice(b));
  writeFileSync(join(dir, 'icp.md'), icpDoc(m));
  writeFileSync(join(dir, 'value-prop.md'), vpDoc(m));
  writeFileSync(join(dir, 'validation-plan.md'), planDoc(m));
  const vps = m.icps.flatMap((i) => i.valueProps);
  console.log('Built version ' + m.version + ': ' + m.icps.length + ' ICPs, ' + vps.length + ' value propositions, ' + vps.filter((v) => v.experiment).length + ' experiments.');
  if (from < SCHEMA && hadContent) console.log('Converted from map format ' + from + ' to ' + SCHEMA + (from === 1 ? ': each ICP\'s old "pain" line is now its experience, and its feeling is empty.' : '.'));
  // Advisory checks. They never block a build; they tell Claude what to look at again.
  const provider = /\b(we|our|ours|platform|app|software|solution|product|feature|features|dashboard|algorithm|ai|ai-powered|automat\w*|integrat\w*)\b/i, latin = (t) => /[a-z]/i.test(t) && !/[\u0590-\u06ff]/.test(t);
  m.icps.filter((i) => i.status !== 'ruledOut').forEach((i, n) => {
    if (i.feeling && latin(i.feeling) && !/^\s*["\u201c]?i feel\b/i.test(i.feeling)) console.log('CHECK: ICP ' + (n + 1) + ' feeling does not open with "I feel" and a named emotion: "' + i.feeling.slice(0, 80) + '"');
    if ((i.experience || i.name) && !i.feeling) console.log('CHECK: ICP ' + (n + 1) + ' has no feeling yet.');
    i.valueProps.filter((v) => v.status !== 'ruledOut' && v.message && latin(v.message)).forEach((v) => { const hit = v.message.match(provider); if (hit) console.log('CHECK: a message for ICP ' + (n + 1) + ' may be talking about the product ("' + hit[0] + '"): "' + v.message.slice(0, 90) + '". A message stays in the customer\'s world.'); });
  });
  console.log('Playground: ' + page);
  if (flag('open')) console.log((await open(page)) ? 'Asked the system to open it in a browser. If nothing appeared, publish or open this file for the user: ' + page : 'Could not open a browser here. Publish or open this file for the user: ' + page);
}

if (cmd === 'init') {
  mkdirSync(dir, { recursive: true });
  if (!existsSync(mapPath)) writeFileSync(mapPath, JSON.stringify({ id: newId('map'), version: 0, idea: typeof flag('idea') === 'string' ? flag('idea') : '', icps: [], openQuestions: [] }, null, 2) + '\n');
  else console.log('pmf/map.json already exists; keeping it.');
  await build();
} else if (cmd === 'build') await build();
else if (cmd === 'import') {
  const file = args[1] && !args[1].startsWith('--') ? resolve(args[1]) : null;
  if (!file || !existsSync(file)) { console.error('Give the map file: node build-map.mjs import <file>'); process.exit(1); }
  const text = readFileSync(file, 'utf8'); let incoming, problem = '';
  // A shared map is a Markdown file with the map in its first json block. Card text may itself contain three backticks,
  // so try each closing fence in turn until what lies before it parses. A bare .json file (shared by 4.2.0 to 4.2.2) is read whole.
  const start = text.search(/```json[ \t]*\r?\n/);
  if (start < 0) { try { incoming = JSON.parse(text); } catch (e) { problem = e.message; } }
  else {
    const body = text.slice(text.indexOf('\n', start) + 1);
    for (let at = body.indexOf('```'); at >= 0 && !incoming; at = body.indexOf('```', at + 3)) { try { incoming = JSON.parse(body.slice(0, at)); } catch (e) { problem = e.message; } }
  }
  if (!incoming) { console.error('That file does not hold a readable PMF map' + (problem ? ': ' + problem : '.')); process.exit(1); }
  if (!incoming || typeof incoming !== 'object' || !Array.isArray(incoming.icps)) { console.error('That file does not hold a PMF map (no list of ICPs in it).'); process.exit(1); }
  if (schemaOf(incoming) > SCHEMA) { console.error(tooNew(incoming)); process.exit(2); }
  if (existsSync(mapPath) && !flag('replace')) {
    let mine = null; try { mine = JSON.parse(readFileSync(mapPath, 'utf8')); } catch {}
    if (mine && mine.id !== incoming.id && (txt(mine.idea) || (Array.isArray(mine.icps) && mine.icps.length))) {
      console.error('EXISTS: this folder already has a different map ("' + txt(mine.idea).slice(0, 80) + '"). Nothing was changed. Ask the person whether to replace it; it stays in pmf/history/ either way. To replace, run the same command with --replace.'); process.exit(3);
    }
  }
  mkdirSync(dir, { recursive: true });
  writeFileSync(mapPath, JSON.stringify(incoming, null, 2) + '\n');
  console.log('Opened the shared map' + (txt(incoming.madeWith) ? ', made with PMF Detective ' + incoming.madeWith : '') + '.');
  await build();
} else { console.log('PMF Detective ' + PLUGIN + ', map format ' + SCHEMA + '\nUsage: node build-map.mjs <init|build|import <file>> [--dir pmf] [--idea "one line"] [--replace] [--open]'); process.exit(cmd ? 1 : 0); }
