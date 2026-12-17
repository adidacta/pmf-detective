#!/usr/bin/env node
// Runs before Claude commits in this repo. It re-checks the prompt maker and the share files against the
// skills and the build script, blocks the commit if they disagree, and otherwise reminds Claude of the
// part no script can judge: whether the wording still says what the skills now say.
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

let input = ''; for await (const chunk of process.stdin) input += chunk;
let command = ''; try { command = JSON.parse(input).tool_input.command || ''; } catch {}
if (!/\bgit\b[^|;&]*\bcommit\b/.test(command)) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const r = spawnSync(process.execPath, [join(root, 'scripts', 'check.mjs')], { cwd: root, encoding: 'utf8' });
if (r.status !== 0) {
  process.stderr.write('Commit stopped: the prompt maker, the share files and the skills disagree. Fix these, then commit again.\n' + ((r.stdout || '') + (r.stderr || '')).trim() + '\n');
  process.exit(2);
}
process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext:
  'scripts/check.mjs passed. It cannot judge wording, so before this commit lands, confirm two things for the change being committed. ' +
  '1. Prompt maker (the prompt() and fills() functions in skills/pmf-map/assets/playground.html): if a skill gained, lost or changed a rule, field or request in this change, the prompt the page writes asks for the same thing in the same words. ' +
  '2. Share (shareFiles() in the same page, and "Sharing a map, and opening a shared one" in skills/pmf-map/SKILL.md): if the build script\'s commands, answers or the install steps changed, the instructions inside the share file and the skill describe them as they are now. The share file also carries a short version of the method for a Claude without the plugin: if a rule in icp-builder, value-prop-builder or experiment-builder changed, that summary says the same. ' +
  'If either is out of date, amend the commit. If neither is affected, say so in one line when reporting the commit.' } }));
