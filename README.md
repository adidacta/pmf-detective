# PMF Detective

A Claude Code plugin that maps your market assumptions and helps you test the riskiest one first.

Created by **Adi Shmorak, The P/MF Detective**

## Why this exists

Most products fail on a market assumption, not a product one: the wrong customer, or a message nobody cares about. Those are cheap to test and expensive to discover late.

PMF Detective puts your assumptions on one map, challenges them, and gets you to an experiment you can run this week, with the result that would prove you wrong decided in advance.

It covers part one of the road to product/market fit: **who it is for, why they would care, and how to find out.** It does not scope your MVP or build your product.

## Installation

In Claude Code, add the marketplace, then install the plugin:

```
/plugin marketplace add adidacta/pmf-detective
/plugin install pmf-detective@pmf-detective
```

Then run `/plan-pmf`.

More about the method: [adidacta.com/tools/pmf-detective](https://adidacta.com/tools/pmf-detective)

## How it works

`/plan-pmf` opens your **PMF map**, a page that grows left to right:

```
Idea → Who it is for → Why they care → Offer → Experiment → Product assumptions
       └────── market assumptions ──────┘   └── validation ──┘   └ locked until a Go ┘
```

You can build it two ways, and switch at any time:

- **Fast draft.** Claude fills in a first version and states its assumptions. You correct what it got wrong.
- **Interview.** Claude asks one question at a time and you build each card together.

### Working in the map

Every card is filled, empty, or locked until the step before it has something in it.

1. Write a card yourself, or press **Let Claude suggest**.
2. Press **Copy prompt** and paste it into Claude.
3. The map comes back filled in. Repeat.

The page has two tabs. **PMF assumptions** is the map; each customer's messages stay folded until you open them, so you can scan every customer first. **PMF experiments** is your to-do list: what to test first, and every experiment with its pass mark.

Each assumption shows its risk (how fatal if wrong, times how little you know). Each experiment shows its ICE score (impact, confidence, ease).

Ideas you rule out stay on the map as dead ends, with the reason. Clearing or removing anything keeps a numbered version you can restore.

## What Claude does at each stage

**Who it is for.** Each customer is framed in three layers: what they experience, how it makes them feel, and who exactly (role, company, what just changed). Claude generates six to eight candidates, checks each against that frame, cuts to three, and shows you which were cut and why.

**Evidence.** Each customer guess gets a researcher and a sceptic whose job is to knock it down. Every finding is quoted exactly and linked, or marked "not found".

**Why they care.** Messages are written in the customer's own words using Callout + Magnet, from several angles, then put through six kill tests (could a competitor say it? would the reader shrug?).

**Offer and experiment.** What you put in front of them, how it reaches them, and a pass mark with go, iterate and pivot bands set before you start.

**Results.** Tell Claude what happened and the map records a verdict. A Go unlocks product assumptions for that branch.

## Sharing a map

On the map, **Share** > **Map and session** > **Download map** saves one file: how to open it, followed by the map. Send it. The other person attaches it in Claude Code and says "Open this PMF map"; Claude opens it with the plugin and they carry on from where you stopped.

The same file can also be attached to a regular Claude chat, by text or voice, to talk the map through and get an updated copy back. There is no visual map there; open the returned file in Claude Code to see it.

If their plugin is older than the map, Claude tells them to update before opening it, and changes nothing. If it is newer, the map is brought up to date automatically.

For someone who only needs to read the map, send `pmf/playground.html`. It opens in any browser, with no Claude needed. A PDF export is planned.

Sharing is a handover, not live collaboration: if two people edit separately, the last file opened wins. Every version is kept in `pmf/history/`.

## Commands

| Command | What it does |
|---|---|
| `/plan-pmf` | Build your map, from idea to a runnable experiment |
| `/pmf-map` | Rebuild and open the map, or restore an earlier version |
| `/pmf-status` | Where the map stands and what to test first |
| `/update-icp` | Add, change, research or rule out a customer guess |
| `/update-value-prop` | Add, change or kill-test a message |

Or just say what you need: "who should I sell to?", "is this pain real?", "how do I test this?", "I ran the test, here's what happened".

## Your files

Everything lives in a `pmf/` folder in your project:

```
pmf/
├── map.json             # the map: the only file that is edited
├── playground.html      # the visual map
├── icp.md               # who it is for, readable
├── value-prop.md        # why they care, readable
├── validation-plan.md   # offers, experiments, pass marks, results
└── history/             # every version, numbered
```

The readable documents are generated from the map, so they never disagree with it. Claude reads them when you ask it to write copy or build anything customer-facing.

**Should you commit `pmf/`?** Yes. It is your product's market context, and the history is your record of what you believed and when.

## Requirements

Node.js 18 or later, to build the map.

## Upgrading from version 3

Version 4 is a redesign around the map.

- The MVP builder, the landing-page generator and the BMAD build guide are gone. The plugin now stops at the market experiment.
- `/update-mvp` and `/generate-assets` are removed. `/pmf-map` is new.
- Old `pmf/icp.md` and `pmf/value-prop.md` files are not migrated automatically. Run `/plan-pmf` and tell Claude to "build the map from my existing pmf files".

## Design principles

- **Assumptions, not facts.** Everything on the map is a guess until an experiment says otherwise.
- **Show what was killed.** A map of winners teaches nothing.
- **Research with a sceptic.** Evidence that was only looked for in one direction is not evidence.
- **Decide the pass mark first.** Otherwise every result looks like a yes.
- **"Not sure" is an answer.** Uncertainty goes on the map as an open question.

## Feedback

Questions, suggestions or feedback: **adi@adidacta.com**

## Acknowledgments

- Callout + Magnet value proposition framework
- *The Mom Test* by Rob Fitzpatrick (interview method)

## License

MIT. See [LICENSE](LICENSE).

## profile website
https://adidacta.com/tools/pmf-detective.
