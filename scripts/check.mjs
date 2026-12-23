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
for (const skill of ['skills/experiment-builder/SKILL.md', 'claude-directory/skills/experiment-builder/SKILL.md']) {
  const text = read(skill);
  for (const [needle, why] of [
    ['Promise and kind', 'the promise-first offer step'],
    ['Low trust keeps the ask small even when urgency is high', 'the trust ceiling on the ask'],
    ['Know-how', 'the three obstacle lenses'],
    ['Close a small gap, open a bigger one', 'the step-one gap rule'],
    ['Effort-balance test', 'the five offer checks'],
    ['invite them to talk about how they handle this today', 'the discovery-interview rule'],
  ]) ok(text.includes(needle), 'Skills: ' + skill + ' lost ' + why + ' ("' + needle + '").');
}
ok(page.includes('Build it from the promise, what trust and urgency allow you to ask, the real obstacle, and a first step that closes a small gap.'), 'Prompt maker: missing the promise-first offer construction rule.');

// ---- 4. share: the instructions in the share file, the skill and the script use the same words
for (const token of ['NEEDS_UPDATE', 'EXISTS', 'CHECK']) {
  ok(build.includes(token + ':'), 'Share: build-map.mjs no longer prints "' + token + ':".');
  ok(page.includes(token), 'Share: the instructions in the share file do not mention ' + token + '.');
  ok(mapSkill.includes(token), 'Share: skills/pmf-map/SKILL.md does not say what to do on ' + token + '.');
}
// the share file must serve a Claude without the plugin too, and carry the method in short
for (const [needle, why] of [['You do not have the plugin (a regular chat)', 'the section for a regular chat'], ['give back this whole file', 'how a chat returns an updated copy'], ['Do not stop. This file is meant to be used here too', 'a regular chat works on the map instead of stopping'], ['if a file named playground.html came with this one', 'how someone without the plugin sees the map'], ['Never tell them to type those commands into this chat', 'plugin commands belong in Claude Code, not a chat'], ['must stay valid JSON', 'the rule that keeps a returned file readable'], ['I feel [one named emotion]', 'the feeling rule'], ["from inside the customer\\'s world", 'the their-world rule'], ['a pass mark set before it runs', 'the pass-mark rule'], ['Low trust keeps the ask small even when urgency is high', 'the offer trust-ceiling rule'], ['Never invent evidence', 'the evidence rule']]) ok(page.includes(needle), 'Share: the share file lost ' + why + ' ("' + needle + '").');
for (const needle of ['import <path to', '--replace', '/plugin marketplace add adidacta/pmf-detective', '/plugin marketplace update pmf-detective', 'a skill named `pmf-map`']) ok(page.includes(needle), 'Share: the instructions in the share file lost "' + needle + '".');
ok(!/shareBoth|Download both|how-to-open\.md/.test(page) && !/setTimeout\(function \(\) \{ try \{ saveFile/.test(page), 'Share: one click must make one download. The page still has the two-file code.');
ok(/function slug\(\) \{[^\n]*\[\^a-z0-9\]/.test(page), 'Share: the file name must be built from plain ASCII only, or a browser may save it as "download".');
ok(/'Download map'/.test(page) && /'Download started'/.test(page), 'Share: the button should read "Download map", then "Download started".');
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

  // a share file: instructions, then the map in a json block. Hebrew, and card text with three backticks in it.
  const wrap = (map, escape) => ['# A PMF map', '', 'Run `import <path>` to open it.', '', '## Data', '', '```json', escape ? JSON.stringify(map, null, 2).replace(/`/g, '\\u0060') : JSON.stringify(map, null, 2), '```', ''].join('\n');
  const hebrew = { id: 'he1', schema: schemaIn(build), idea: 'ארוחות צהריים ביתיות לעובדי משרדים', icps: [{ name: 'עובדי הייטק בתל אביב', experience: 'מזמין כל יום את אותו הדבר', feeling: 'אני מרגיש מתוסכל: כבד לי אחרי הצהריים', valueProps: [{ message: 'צהריים שלא מרדימים אותך', status: 'chosen', offer: 'הצטרפו לרשימת ההמתנה', experiment: { method: 'דף נחיתה', passMark: '10%' } }] }] };
  const ticks = { id: 'bt1', schema: schemaIn(build), idea: 'Docs tool', icps: [{ name: 'Developers', experience: 'They paste ```json blocks``` into chat all day.', feeling: 'I feel fed up: every ``` breaks something.', valueProps: [{ message: 'No more broken ``` fences', status: 'chosen' }] }] };
  for (const [label, map, escape] of [['Hebrew', hebrew, true], ['backticks, escaped as the page writes them', ticks, true], ['backticks, written raw', ticks, false]]) {
    const f = join(tmp, label.replace(/\W+/g, '-') + '-pmf-map.md'); writeFileSync(f, wrap(map, escape));
    const d = dir('md-' + label.replace(/\W+/g, '-')), r = run(d, 'import', f), got = r.code === 0 ? JSON.parse(readFileSync(join(d, 'pmf/map.json'), 'utf8')) : null;
    ok(got && got.idea === map.idea && got.icps[0].experience === map.icps[0].experience && got.icps[0].feeling === map.icps[0].feeling && got.icps[0].valueProps[0].message === map.icps[0].valueProps[0].message, 'Script: a share file (' + label + ') should open with its text intact. ' + r.out.trim().split('\n')[0]);
  }
  // a copy edited in a regular chat and sent back: same map id, a new ICP with no id, a card that breaks a rule
  const edited = JSON.parse(JSON.stringify(shared)); edited.icps.push({ name: 'Receptionists', experience: 'The phone rings all morning.', feeling: 'Stressed.', valueProps: [{ message: 'A quiet front desk by ten' }] });
  const ef = join(tmp, 'edited-pmf-map.md'); writeFileSync(ef, wrap(edited, true));
  const r5 = run(a, 'import', ef), after = r5.code === 0 ? JSON.parse(readFileSync(join(a, 'pmf/map.json'), 'utf8')) : null;
  ok(after && after.icps.length === 3 && after.icps[2].id && after.icps[2].valueProps[0].id && after.version > built.version, 'Script: a copy edited in a chat (same map id, new cards without ids) should open over the current map without --replace and get ids. ' + r5.out.trim().split('\n')[0]);
  ok(/CHECK: ICP 3 feeling/.test(r5.out) && existsSync(join(a, 'pmf/history/map-v' + built.version + '.json')), 'Script: a returned copy should be checked, and the version before it kept in history.');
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
    // Share: one click, one file, no second download for the browser to ask about. Twice, to be sure.
    const saved = []; p.on('download', async (d) => { const f = join(tmp, 'dl-' + saved.length + '-' + d.suggestedFilename()); await d.saveAs(f); saved.push({ name: d.suggestedFilename(), file: f, text: readFileSync(f, 'utf8') }); });
    await p.click('#tools >> text=Share'); await p.click('text=Download map'); await p.waitForTimeout(1500);
    ok(saved.length === 1 && /-pmf-map\.md$/.test(saved[0] ? saved[0].name : ''), 'Page: Share should save exactly one file ending in -pmf-map.md. Got: ' + saved.map((x) => x.name).join(', '));
    ok((await p.locator('#share button').first().textContent()) === 'Download started', 'Page: after a plain-browser download the button should say "Download started", not "Saved".');
    await p.locator('#share button').first().click(); await p.waitForTimeout(1500);
    ok(saved.length === 2, 'Page: a second click on Download map should save one more file. Got ' + saved.length + ' in total.');
    if (saved[0]) {
      const text = saved[0].text, firstBlock = text.indexOf('```');
      ok(firstBlock === text.indexOf('```json') && firstBlock > text.indexOf('## Data'), 'Page: the map must be the first code block in the share file, under "## Data".');
      ok(['NEEDS_UPDATE', 'EXISTS', 'CHECK', '--replace', saved[0].name].every((x) => text.includes(x)) && !/second file|both files|send both/i.test(text), 'Page: the share file should give every answer the script can give, and say nothing about a second file.');
      const back = dir('roundtrip'), rr = run(back, 'import', saved[0].file), round = rr.code === 0 ? JSON.parse(readFileSync(join(back, 'pmf/map.json'), 'utf8')) : null;
      const shape = (m) => JSON.stringify(m.icps.map((i) => [i.name, i.experience, i.feeling, i.valueProps.map((v) => [v.message, v.offer, v.experiment && v.experiment.method])]));
      ok(round && round.schema === schemaIn(build) && shape(round) === shape(sent), 'Page: importing the share file should give back the same ICPs, value propositions and experiments. ' + rr.out.trim().split('\n')[0]);
    }
    ok(!errors.length, 'Page: script errors in the browser: ' + errors.join('; '));
    await browser.close();
  }
} finally { rmSync(tmp, { recursive: true, force: true }); }

notes.forEach((n) => console.log(n));
if (fails.length) { console.error('PMF Detective check: ' + fails.length + ' problem' + (fails.length > 1 ? 's' : '') + '.\n' + fails.map((f) => '- ' + f).join('\n')); process.exit(1); }
console.log('PMF Detective check passed (' + pluginV + ', map format ' + schemaIn(build) + ').');
