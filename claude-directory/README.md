# PMF Detective

A Claude plugin that maps your market assumptions and helps you test the riskiest one first.

Created by **Adi Shmorak, The P/MF Detective**

This folder is the Markdown and JSON edition for the Claude plugin directory. It has no bundled HTML playground and no build scripts. The map lives in `pmf/map.json`. After each change, Claude summarizes the map in Markdown.

The full GitHub repository at [https://github.com/adidacta/pmf-detective](https://github.com/adidacta/pmf-detective) adds the interactive HTML playground. Install that edition if you want to work the map as a page in the browser.

More about the method: [adidacta.com/tools/pmf-detective](https://adidacta.com/tools/pmf-detective)

## Why this exists

Most products fail on a market assumption, not a product one: the wrong customer, or a message nobody cares about. Those are cheap to test and expensive to discover late.

PMF Detective puts your assumptions on one map, challenges them, and gets you to an experiment you can run this week, with the result that would prove you wrong decided in advance.

It covers part one of the road to product/market fit: **who it is for, why they would care, and how to find out.** It does not scope your MVP or build your product.

## How it works

Run `/plan-pmf`. The map grows from the idea to a runnable experiment:

```
Idea → Who it is for → Why they care → Offer → Experiment → Product assumptions
       └────── market assumptions ──────┘   └── validation ──┘   └ locked until a Go ┘
```

You can build it two ways, and switch at any time:

- **Fast draft.** Claude fills in a first version and states its assumptions. You correct what it got wrong.
- **Interview.** Claude asks one question at a time and you build each card together.

Every card is filled, empty, or locked until the step before it has something in it. Ideas you rule out stay on the map as dead ends, with the reason. Each assumption shows its risk (how fatal if wrong, times how little you know). Each experiment shows its ICE score (impact, confidence, ease).

## What Claude does at each stage

**Who it is for.** Each customer is framed in three layers: what they experience, how it makes them feel, and who exactly (role, company, what just changed). Claude generates six to eight candidates, checks each against that frame, cuts to three, and shows you which were cut and why.

**Evidence.** Each customer guess gets a researcher and a sceptic whose job is to knock it down. Every finding is quoted exactly and linked, or marked "not found".

**Why they care.** Messages are written in the customer's own words using Callout + Magnet, from several angles, then put through kill tests (could a competitor say it? would the reader shrug?).

**Offer and experiment.** What you put in front of them, how it reaches them, and a pass mark with go, iterate and pivot bands set before you start.

**Results.** Tell Claude what happened and the map records a verdict. A Go unlocks product assumptions for that branch.

## Skills

| Skill | What it does |
|---|---|
| `pmf-context` | Entry point and router; uses the map as context |
| `plan-pmf` | Guided flow from idea to a runnable experiment |
| `pmf-map` | Keeps `pmf/map.json` and summarizes the map in Markdown |
| `icp-builder` | Who it is for |
| `assumption-research` | Researcher and sceptic, with strict evidence rules |
| `value-prop-builder` | Why they care: Callout + Magnet, kill tests |
| `experiment-builder` | Offer, experiment, pass mark, ICE, recording results |
| `outreach-builder` | Mom Test outreach, when the experiment is conversations |

## Commands

| Command | What it does |
|---|---|
| `/plan-pmf` | Build your map, from idea to a runnable experiment |
| `/pmf-map` | Summarize the map, or restore an earlier version |
| `/pmf-status` | Where the map stands and what to test first |
| `/update-icp` | Add, change, research or rule out a customer guess |
| `/update-value-prop` | Add, change or kill-test a message |

Or just say what you need: "who should I sell to?", "is this pain real?", "how do I test this?", "I ran the test, here's what happened".

## Your files

Everything lives in a `pmf/` folder in your project:

```
pmf/
├── map.json             # the map: the only file that is edited
├── icp.md               # who it is for, readable (written from the map)
├── value-prop.md        # why they care, readable
├── validation-plan.md   # offers, experiments, pass marks, results
├── outreach-plan.md     # written when the experiment is conversations
└── history/             # every version, numbered
```

`pmf/map.json` is the single source of truth. Claude reads it, updates it, and summarizes it in Markdown. The readable documents are written from the map so they stay aligned with it.

**Should you commit `pmf/`?** Yes. It is your product's market context, and the history is your record of what you believed and when.

## Design principles

- **Assumptions, not facts.** Everything on the map is a guess until an experiment says otherwise.
- **Show what was killed.** A map of winners teaches nothing.
- **Research with a sceptic.** Evidence that was only looked for in one direction is not evidence.
- **Decide the pass mark first.** Otherwise every result looks like a yes.
- **"Not sure" is an answer.** Uncertainty goes on the map as an open question.

## Feedback

Questions, suggestions or feedback: `adi@adidacta.com`

## Acknowledgments

- Callout + Magnet value proposition framework
- *The Mom Test* by Rob Fitzpatrick (interview method)

## License

MIT. See [LICENSE](LICENSE).
