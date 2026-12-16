#!/usr/bin/env node
// PMF Detective: checks that the prompt maker, the share files, the build script and the skills still agree.
// Run it before every commit:  node scripts/check.mjs
// It needs only Node. If Playwright is installed, it also drives the page in a browser (CI does this).
//
// When you add a field, a rule or a script message, this is the file that should fail until every place is updated.

import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const script = join(root, 'skills/pmf-map/scripts/build-map.mjs');
const page = read('skills/pmf-map/assets/playground.html');
const build = read('skills/pmf-map/scripts/build-map.mjs');
const mapSkill = read('skills/pmf-map/SKILL.md');
const fails = [], notes = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };

// ---- 1. one version, one format number
const pluginV = JSON.parse(read('.claude-plugin/plugin.json')).version, market = JSON.parse(read('.claude-plugin/marketplace.json'));
ok(market.plugins[0].version === pluginV && market.metadata.version === pluginV, 'Version: marketplace.json does not match plugin.json (' + pluginV + ').');
ok(read('CLAUDE.md').includes('**Version:** ' + pluginV), 'Version: CLAUDE.md does not say ' + pluginV + '.');
const schemaIn = (text) => +(text.match(/\bSCHEMA = (\d+)/) || [])[1];
ok(schemaIn(build) > 0 && schemaIn(build) === schemaIn(page), 'Map format: SCHEMA differs between build-map.mjs (' + schemaIn(build) + ') and the page (' + schemaIn(page) + ').');
ok((page.match(/\/\*MAP\*\//g) || []).length === 1 && (page.match(/\/\*MAP_END\*\//g) || []).length === 1, 'Template: the /*MAP*/ and /*MAP_END*/ markers must each appear exactly once.');

// ---- 2. every field lives in every place it has to
// editable: the founder can change it in the side panel, so the page needs an input for it and a label for the prompt.
const FIELDS = {
  icp: { experience: 1, feeling: 1, name: 1, who: 1, trigger: 1, buyer: 1, user: 1, status: 1, importance: 1, evidence: 1, scoreWhy: 0, findings: 0, language: 0, channels: 0, sceptic: 0, channel: 0 },
  channel: { type: 1, name: 1, risk: 1 },
  vp: { message: 1, angle: 1, audience: 1, status: 1, importance: 1, evidence: 1, scoreWhy: 0, offer: 1, experiment: 0, product: 0 },
  experiment: { method: 1, passMark: 1, impact: 1, confidence: 1, ease: 1, result: 1, verdict: 1 },
  product: { product: 1, businessModel: 1 },
};
const schemaBlock = (mapSkill.match(/```json([\s\S]*?)```/) || [])[1] || '';
const labels = (page.match(/var FIELD = \{([\s\S]*?)\};/) || [])[1] || '';
for (const [group, fields] of Object.entries(FIELDS)) for (const [key, editable] of Object.entries(fields)) {
  ok(schemaBlock.includes('"' + key + '"'), 'Field "' + key + '" (' + group + ') is missing from the schema in skills/pmf-map/SKILL.md.');
  ok(new RegExp('\\b' + key + '\\b').test(build), 'Field "' + key + '" (' + group + ') is not handled in build-map.mjs.');
  if (!editable) continue;
  ok(new RegExp("(field|pick|slider)\\(\\w+(\\.\\w+)?, '" + key + "'").test(page), 'Field "' + key + '" (' + group + ') has no input in the page\'s side panel.');
  const labelKey = group === 'channel' ? "'channel." + key + "'" : key;
  ok(labels.includes(labelKey + ':'), 'Prompt maker: field "' + key + '" (' + group + ') has no label in FIELD, so the prompt cannot say the founder changed it.');
}

// ---- 3. the prompt maker says what the skills require
ok(page.includes("'Update my PMF map.'") && mapSkill.includes('Update my PMF map'), 'Prompt maker: the opening line "Update my PMF map." must match the trigger in the pmf-map skill.');
for (const [needle, why] of [
  ['Fill in only what I asked for', 'the rule that protects cards the founder did not ask about'],
  ['A feeling opens with', 'the named-emotion rule for feelings'],
  ["stays inside the customer", 'the their-world rule for value propositions'],
  ['Write for reading at a glance', 'the formatting rule'],
  ['Frame each in three layers', 'the ICP frame in requests for ICPs'],
  ['against the ICP frame', 'the "check this ICP" request'],
]) ok(page.includes(needle), 'Prompt maker: missing ' + why + ' ("' + needle + '...").');
ok(read('skills/icp-builder/SKILL.md').includes('I feel') && read('skills/value-prop-builder/SKILL.md').includes('Their-world test'), 'Skills: icp-builder must carry the "I feel" shape and value-prop-builder the their-world test, since the prompt maker promises both.');

// ---- 4. share: the how-to-open note, the skill and the script use the same words
for (const token of ['NEEDS_UPDATE', 'EXISTS', 'CHECK']) {
  ok(build.includes(token + ':'), 'Share: build-map.mjs no longer prints "' + token + ':".');
  ok(page.includes(token), 'Share: the how-to-open note in the page does not mention ' + token + '.');
  ok(mapSkill.includes(token), 'Share: skills/pmf-map/SKILL.md does not say what to do on ' + token + '.');
}
for (const needle of ['import <path to', '--replace', '/plugin marketplace add adidacta/pmf-detective', '/plugin marketplace update pmf-detective', 'a skill named `pmf-map`']) ok(page.includes(needle), 'Share: the how-to-open note lost "' + needle + '".');
ok(build.includes("cmd === 'import'") && build.includes("flag('replace')"), 'Share: build-map.mjs must keep the import command and --replace.');

// ---- 5. the script does what the note and the skill say it does
const tmp = mkdtempSync(join(tmpdir(), 'pmf-check-'));
const run = (cwd, ...a) => { const r = spawnSync(process.execPath, [script, ...a], { cwd, encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
const dir = (n) => { const d = join(tmp, n); mkdirSync(d, { recursive: true }); return d; };
try {
  const shared = { id: 'shared1', schema: schemaIn(build), madeWith: pluginV, idea: 'A tool that fills cancelled appointment slots', icps: [
    { name: 'Owner-dentists', experience: 'A patient cancels and the chair sits empty.', feeling: 'Too busy, nothing moves.', valueProps: [
      { message: 'Our AI-powered platform fills cancelled slots', status: 'guess' }, { message: 'A full chair every hour, without chasing anyone', status: 'chosen' }] },
    { name: 'Office managers', experience: 'Head office sends a report every Monday.', feeling: "I feel powerless: I get blamed for a number I can't control.", valueProps: [] }] };
  const file = join(tmp, 'shared-pmf-map.json'); writeFileSync(file, JSON.stringify(shared));

  const a = dir('fresh'), r1 = run(a, 'import', file);
  ok(r1.code === 0 && existsSync(join(a, 'pmf/playground.html')) && existsSync(join(a, 'pmf/icp.md')), 'Script: importing into an empty folder should build the map. Got: ' + r1.out.trim().split('\n')[0]);
  ok(/CHECK: ICP 1 feeling/.test(r1.out), 'Script: a feeling with no named emotion should print a CHECK line.');
  ok(/CHECK: a message for ICP 1/.test(r1.out), 'Script: a message with product words should print a CHECK line.');
  ok(!/CHECK: ICP 2/.test(r1.out) && (r1.out.match(/CHECK: a message/g) || []).length === 1, 'Script: a good feeling and a clean message should not be flagged.');
  const built = JSON.parse(readFileSync(join(a, 'pmf/map.json'), 'utf8'));
  ok(built.schema === schemaIn(build) && built.madeWith === pluginV && existsSync(join(a, 'pmf/history/map-v' + built.version + '.json')), 'Script: a built map should carry schema and madeWith and be copied to history.');

  const b = dir('other'); run(b, 'init', '--idea', 'Something else'); const r2 = run(b, 'import', file);
  ok(r2.code === 3 && /^EXISTS:/m.test(r2.out), 'Script: importing over a different map should stop with EXISTS (exit 3).');
  ok(run(b, 'import', file, '--replace').code === 0, 'Script: --replace should open the shared map.');

  const newer = join(tmp, 'newer-pmf-map.json'); writeFileSync(newer, JSON.stringify({ ...shared, schema: schemaIn(build) + 1, madeWith: '99.0.0' }));
  const before = readFileSync(join(a, 'pmf/map.json'), 'utf8'), r3 = run(a, 'import', newer);
  ok(r3.code === 2 && /^NEEDS_UPDATE:/m.test(r3.out) && r3.out.includes('/plugin marketplace update pmf-detective'), 'Script: a map in a newer format should stop with NEEDS_UPDATE (exit 2) and print the update commands.');
  ok(readFileSync(join(a, 'pmf/map.json'), 'utf8') === before, 'Script: a refused import must leave the existing map untouched.');

  const old = join(tmp, 'old-pmf-map.json'); writeFileSync(old, JSON.stringify({ id: 'old1', idea: 'Old', icps: [{ name: 'Dentists', pain: 'Empty chairs cost me money', valueProps: [] }] }));
  const c = dir('old'), r4 = run(c, 'import', old), conv = JSON.parse(readFileSync(join(c, 'pmf/map.json'), 'utf8'));
  ok(r4.code === 0 && /Converted from map format 1/.test(r4.out) && conv.icps[0].experience === 'Empty chairs cost me money' && !('pain' in conv.icps[0]), 'Script: an old-format map should be converted (pain becomes experience).');

  // ---- 6. the page itself, in a browser, when Playwright is available
  let chromium = null; try { ({ chromium } = await import('playwright')); } catch {}
  if (!chromium) notes.push('Browser checks skipped: Playwright is not installed here. CI runs them.');
  else {
    const browser = await chromium.launch(), ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(), errors = [];
    p.on('pageerror', (e) => errors.push(e.message)); await p.route('**/fonts.googleapis.com/**', (r) => r.abort());
    await p.goto('file://' + join(a, 'pmf/playground.html')); await p.waitForTimeout(600);
    await p.locator('.d1 > button.node').first().click(); await p.waitForTimeout(400);
    await p.locator('#editor textarea').nth(4).fill('Lost a hygienist last month.');
    await p.locator('#editor .ask', { hasText: 'Check this ICP' }).click();
    await p.keyboard.press('Escape'); await p.waitForTimeout(350);
    const prompt = await p.textContent('#prompt'), top = prompt.split('```json')[0];
    ok(top.startsWith('Update my PMF map.'), 'Page: the prompt should open with "Update my PMF map."');
    ok(top.includes('[I changed: what just changed]'), 'Page: the prompt should name the field the founder edited.');
    ok(top.includes('against the ICP frame') && top.includes('A feeling opens with') && top.includes('stays inside the customer'), 'Page: the prompt should carry the ICP check request and both quality rules.');
    let sent = null; try { sent = JSON.parse(prompt.split('```json')[1].split('```')[0]); } catch {}
    ok(sent && sent.icps[0].trigger === 'Lost a hygienist last month.' && !('open' in sent) && !('example' in sent), 'Page: the prompt should carry the edited map, without page state.');
    const got = {}; p.on('download', async (d) => { const f = join(tmp, d.suggestedFilename()); await d.saveAs(f); got[d.suggestedFilename()] = readFileSync(f, 'utf8'); });
    await p.click('#tools >> text=Share'); await p.click('text=Download both'); await p.waitForTimeout(2000);
    const names = Object.keys(got), mapName = names.find((n) => n.endsWith('-pmf-map.json')), howName = names.find((n) => n.endsWith('how-to-open.md'));
    ok(names.length === 2 && mapName && howName, 'Page: Share should download two files, the map and the how-to-open note. Got: ' + names.join(', '));
    if (mapName && howName) {
      const m = JSON.parse(got[mapName]);
      ok(m.schema === schemaIn(build) && Array.isArray(m.icps), 'Page: the shared map file should carry its format number.');
      ok(got[howName].includes(mapName) && ['NEEDS_UPDATE', 'EXISTS', 'CHECK', '--replace'].every((t) => got[howName].includes(t)), 'Page: the how-to-open note should name the map file and every answer the script can give.');
      ok(run(dir('roundtrip'), 'import', join(tmp, mapName)).code === 0, 'Page: the shared map file should open with the import command.');
    }
    ok(!errors.length, 'Page: script errors in the browser: ' + errors.join('; '));
    await browser.close();
  }
} finally { rmSync(tmp, { recursive: true, force: true }); }

notes.forEach((n) => console.log(n));
if (fails.length) { console.error('PMF Detective check: ' + fails.length + ' problem' + (fails.length > 1 ? 's' : '') + '.\n' + fails.map((f) => '- ' + f).join('\n')); process.exit(1); }
console.log('PMF Detective check passed (' + pluginV + ', map format ' + schemaIn(build) + ').');
