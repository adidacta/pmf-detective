# CLAUDE.md

Guidance for Claude Code when working on this repository.

## What this is

**PMF Detective** is a Claude Code plugin that helps a founder map their **market assumptions** and test the riskiest first: who the product is for, why they would care, the offer, and the experiment. It is part one of finding product/market fit, not the whole journey.

The output is a **PMF map**: one data file (`pmf/map.json`) and a visual playground built from it. The founder works in the playground, presses Copy prompt, pastes into Claude, and the map comes back filled in.

- **Plugin name:** `pmf-detective` (in `plugin.json`, matching the marketplace entry)
- **Entry command:** `/plan-pmf` (the `plan-pmf` skill, run by name)
- **Version:** 4.2.4

## The map

```
Idea → Who it is for (ICP) → Why they care (value proposition) → Offer → Experiment → Product assumptions
       └──────────── market assumptions ────────────┘   └─ validation experiment ─┘   └ locked until a Go ┘
```

An ICP is framed in three layers, in this order: what they experience (what they see happening that they call a problem), how it makes them feel, and who exactly (role, company, place, the trigger that makes them act now). `icp-builder` checks every ICP against that frame before it reaches the map.

An ICP card also carries who decides and pays, who uses it, and how it reaches them (directly, through a person, or through a platform), filled in only when the answer is not "the same person, directly". A partner who must be won over gets their own branch. A platform's risk is written on the customer's card.

Each ICP is a branch. Each branch can fork into several value propositions. A value proposition leads to one offer and one experiment. Ruled-out cards stay on the map as dead ends, because what was killed and why is half the value.

## Structure

```
skills/
├── pmf-context/            Entry point and router; how to use the map as context
├── plan-pmf/          The guided flow: opens the map, picks the pace, runs the stages
├── pmf-map/                Keeps pmf/map.json, builds and shows the playground, handles pasted prompts
│   ├── assets/playground.html     The playground template (one self-contained page)
│   └── scripts/build-map.mjs      map.json → playground, documents, numbered history
├── icp-builder/            Who it is for
├── assumption-research/    Researcher + sceptic, evidence rules
├── value-prop-builder/     Why they care: Callout + Magnet, kill tests
├── experiment-builder/     Offer, experiment, pass mark, ICE, recording results
└── outreach-builder/       Mom Test outreach, when the experiment is conversations
commands/
├── pmf-status.md  update-icp.md  update-value-prop.md
scripts/
└── check.mjs               Run before every commit (see below)
```

## What the founder's project gets

```
pmf/
├── map.json             # the only file anyone edits
├── playground.html      # generated
├── icp.md               # generated
├── value-prop.md        # generated
├── validation-plan.md   # generated
├── history/map-vN.json  # every version ever built
└── outreach-plan.md     # written by outreach-builder when needed
```

`pmf/map.json` is the single source of truth. The build script generates everything else, so the documents can never disagree with the map. Skills never write version numbers, history files, the playground or the documents by hand.

## Commands

| Command | Description |
|---|---|
| `/plan-pmf` | Build the map: idea to a runnable experiment |
| `/pmf-map` | Rebuild and open the map; restore an earlier version |
| `/pmf-status` | Where the map stands and what to test first |
| `/update-icp` | Add, change, research or rule out an ICP |
| `/update-value-prop` | Add, change or kill-test a message |

`/plan-pmf` and `/pmf-map` are skills run by name, not files in `commands/`. Claude Code lists every skill in the slash menu, so a command file that only points at a skill shows up as a confusing second entry. Do not add one. The three files in `commands/` have no skill of the same name.

## Conventions for skills

Skills are written for current models: they state goals and a quality bar, and trust the model to run the conversation. Keep them that way.

- **Goals, not scripts.** Say what a good card looks like and what to find out. Do not number the questions.
- **Say a rule once, plainly.** No capitals, no "non-negotiable", no repeating the same rule in every section.
- **No terminal furniture.** No box-drawing banners or progress bars. The playground is the display; replies are short text.
- **Two modes everywhere:** a fast draft with no questions that states its assumptions, and an interview. Prompts pasted from the playground always run in fast-draft mode.
- **Interview rules** (state them in each interviewing skill, briefly):
  - Ask with the AskUserQuestion tool, one question per turn, then end the turn. The founder's real answer decides what comes next. Never answer for them.
  - Every question offers "Not sure (needs research)". When picked, add it to `openQuestions` on the map with context, and move on.
  - Questions stand alone: all the context is in the question text.
- **Evidence rules** live in `assumption-research`: open the page, quote exactly, link it, or say "not found". Research always includes a sceptic. No self-awarded scores beyond the map's `evidence` number.
- **Scores:** `importance` and `evidence` (1 to 5) on assumptions; `impact`, `confidence`, `ease` (1 to 10) on experiments. Claude proposes with a one-line reason in `scoreWhy`; the founder overrides. Risk is computed, never stored.
- **Two quality gates run before anything reaches the map.** An ICP's feeling opens with "I feel" and one named emotion from the wheel, then their words. A value proposition stays in the customer's world: no product, company, feature or mechanism (the product enters at the offer). The build script prints advisory `CHECK:` lines for both; skills fix their own cards and report the founder's.
- **Challenge the founder.** Name the weakest assumption. Never close with "trust your gut".
- **Replies after a change:** three lines or fewer. The map carries the detail.
- **JSON is camelCase.**

## Working on the playground

`skills/pmf-map/assets/playground.html` is one self-contained page: no build step, no dependencies beyond web fonts that degrade gracefully.

- The build script replaces the JSON between `/*MAP*/` and `/*MAP_END*/`. Do not move or rename those markers.
- Founder text sets its own direction (`dir="auto"`), so Hebrew and Arabic align and punctuate correctly. The map itself still flows left to right.
- It follows adidacta.com's look: near-black, cream text, brass frames, Big Shoulders Display, Instrument Sans and Special Elite. Amber is kept for the one primary action (Copy prompt) and for states (selected, chosen, ticked). Dark only.
- The idea is not a column. It sits above the tabs as the **project brief**, a bar that opens the side panel, so the map's width goes to the assumptions.
- Two tabs: **PMF assumptions** (the map) and **PMF experiments** (test first, plus every experiment as a list that links back to its card). A third, decisions, is planned.
- On the map, an ICP's value propositions fold behind one stub until the founder opens them, so every ICP stays in view. Clicking an ICP card opens its branch.
- Every card is one of three things: filled, empty (Write it / Let Claude suggest), or locked with the reason. A step unlocks when the one before it has content.
- The prompt it writes begins "Update my PMF map." The `pmf-map` skill triggers on that line; change both together.
- The share file speaks to three readers: the person, a Claude with the plugin (open it with `import`), and a Claude without it (a regular chat, which may discuss and edit the map and hand the file back). The third section carries a short version of the method. It is a summary of the skills, so it must change when they do.
- Sharing is one file and one download per click. Two downloads from one click make Chromium ask for permission and the second file is lost. The share file's instructions hold no code block, because `import` reads the first json block in the file; backticks in the map are written as `\u0060` so card text cannot close that block.
- Map format: `SCHEMA` in `build-map.mjs` (and in the page) is the format number. Raise it only when an older plugin could not show a map correctly, and add the conversion to `normalise()`. `import` refuses a map with a higher number than the plugin reads, which is how a recipient learns they need to update.
- If you add a field to the map, add it in three places: the schema in `skills/pmf-map/SKILL.md`, `normalise()` and the document writers in `build-map.mjs`, and the playground if it should be visible.
- Test changes by running the build against a scratch project and opening the page at desktop and phone widths.

## Before every commit

The prompt maker (the prompt the page writes) and the share file (one Markdown file: how to open it, then the map) are the two places where the page speaks for the skills. They go stale silently when a skill, a field or a script message changes, so they are re-checked on every commit, three ways:

- **`node scripts/check.mjs`** tests what a script can: every field is in the schema, the build script, the side panel and the prompt's labels; the prompt carries each rule the skills depend on; the instructions in the share file, the skill and the script use the same answers (`NEEDS_UPDATE`, `EXISTS`, `CHECK`); and the script behaves as they describe. With Playwright installed it also drives the page in a browser.
- **A Claude Code hook** (`.claude/settings.json`) runs that check before any `git commit` Claude makes here. A failure stops the commit. A pass comes with a reminder to judge the wording, which no script can.
- **GitHub Actions** (`.github/workflows/check.yml`) runs the same check, with the browser, on every push and pull request.

When you change a rule in a skill, add a field, or change what the build script prints, update the prompt maker and the share file in the same commit, and add a line to `scripts/check.mjs` so the next change cannot quietly undo it.

## What's gitignored

- `pmf/` (the founder's output, not part of the plugin)
- `*.png`

## Attribution

Created by Adi Shmorak, The P/MF Detective. Feedback: adi@adidacta.com
