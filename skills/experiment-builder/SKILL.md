---
name: experiment-builder
description: >
  Turn a value proposition into an offer and a market experiment with a pass mark set in advance,
  and record what happened. Use when the founder says "how do I test this", "validation plan",
  "experiment", "offer", "pass mark", "success criteria", "ICE score", "I ran the test",
  "here are my results", or when the playground prompt asks to write an offer or design an experiment.
allowed-tools: Read, Write, Edit, Glob, Bash, WebSearch, AskUserQuestion
---

# Experiment Builder

An assumption is only as good as the test that could kill it. This skill takes one branch of the map (an ICP and a value proposition) and adds the two cards that make it testable:

- **The offer:** what you actually put in front of them.
- **The experiment:** how the offer reaches them, and the result that would prove you wrong, decided before you start.

It needs a value proposition with a message. Without one, go to `value-prop-builder`.

## The offer

An offer is a small, real piece of what the value proposition promises. Work backwards from the promise before writing it, and choose the format last:

1. **Promise and kind.** What will be different for this person? Say it as a change from where they are to where they want to be. Then decide whether this promise is mostly **practical** (fixing, sorting, building, or automating something) or **personal** (changing how they think, decide, or act).
2. **Trust and urgency (what you can ask).** Check how much trust already exists on the channel and how urgent the problem is right now. Low trust (cold outreach, strangers, public groups) caps the ask at something small like an email or a couple of minutes. Low trust keeps the ask small even when urgency is high — use urgency to sharpen the quick win, not to push a big ask on strangers. High trust (warm intros, existing audience, referrals) paired with real urgency lets you ask for a call, access, or payment.
3. **Real obstacle.** What is stopping them from getting there already? Consider three different kinds of obstacle, each specific to this ICP:
   - **Know-how:** they don't know what to do or how.
   - **Situation:** something around them gets in the way, such as time, money, other people or tools.
   - **The person:** something in them keeps them stuck, such as a habit, a fear or a belief. Name the habit, fear or belief itself, not the task it affects.

   Treat these three kinds as lenses to check, not a quota to force a personal obstacle onto a practical tool. When talking with a founder, ask what the customer has already tried and why it did not work; in fast-draft mode, label your guesses.
4. **Step one (small gap closed, bigger gap opened).** For each obstacle you propose, design a small, real piece the founder can hand them now that moves that exact obstacle:
   - **Match the obstacle and the product.** The offer must act on the exact thing the obstacle names and fit what the founder's product or service actually solves. For a practical tool, step one usually fixes or diagnoses one real piece of the mess. For a personal obstacle (a habit, fear, or belief), they should leave seeing what needs to change in themselves — not with a generic task list, calendar, or weekly plan.
   - **Close a small gap, open a bigger one.** Give them step one, not the whole fix. It should close a small, immediate gap and make the bigger, harder job ahead clearly visible — so the customer sees why they will want the founder's product or guidance for the rest of the road.
5. **Their input and format (proportional effort).** Decide what only this person knows or has that makes the result theirs, and only then pick the format (a webinar, guide, call, tool, or audit is a format, not an offer). Keep the ask and the effort in proportion:
   - **Customer's return:** what they get must justify what you ask of them (a call or payment needs a concrete, tailored return; an email only needs a quick win).
   - **Founder's effort:** never spend heavy manual time on a low-commitment ask. If they only give an email or two minutes, the offer must be build-once or automated (a self-serve tool, automated output, short diagnostic, template, or video) — it can still deliver high value if it takes the founder almost no per-person effort. Save live calls and hand-done work for asks where the customer also puts real skin in the game (meaningful time, prep, or money).

This gives up to three offers, one per relevant obstacle. Check each, and rewrite any that fails:

- **Swap test:** would it work just as well for a different ICP or promise? Then it is too generic.
- **In-their-hands test:** do they finish with something about their own situation, not general advice?
- **Small-gap / bigger-gap test:** does it close a small gap on its own while making the bigger gap (which the product or service solves) obvious?
- **Obstacle-match test:** does it directly address the named obstacle without falling back to a generic task list or forcing coaching onto a practical tool?
- **Effort-balance test:** does the customer's return justify their ask, and does the customer's commitment justify the founder's manual time?

Show the candidate offers side by side with the obstacle each one targets so the founder can pick which obstacle is real. In an interview, ask the founder to choose before putting one on the map. In fast-draft mode (no questions), put the one that best fits what the founder's product or service actually solves on the map, and show the others in your reply. If the test is a conversation to learn whether the pain is real, skip steps 2–5: invite them to talk about how they handle this today. Say plainly what you want to hear about and how long it takes. Do not offer a fix, and do not open with a disclaimer about what you are not offering.

A message says why they should care. An offer asks them to do something about it. Write it as three short lines (see the writing rules in `pmf-map`), covering:

1. **What they get**, concretely.
2. **What it costs them:** money, time, an email address, a 20-minute call. An offer that costs nothing proves nothing.
3. **What they do next:** one action.

Match the cost to what you need to learn. A waiting-list signup tests interest. A deposit or a booked call tests intent. Asking for more than the relationship can bear tests nothing but your nerve.

Do not offer what does not exist as though it does. "Join the waiting list for..." is honest. A fake checkout is not.

## The experiment

Choose the cheapest test that puts this offer in front of real members of this ICP within about two weeks. Common shapes:

| Shape | Tests | Good when |
|---|---|---|
| Landing page with one action | Does the message pull? | They can be reached in numbers through a channel on the map |
| Conversations (Mom Test) | Is the pain real and acute? | Confidence in the pain is low, or they are few and reachable by name |
| Direct outreach with the offer | Will they take the next step? | B2B, a short list, a clear ask |
| Concierge or manual pilot | Will they use and pay? | A handful will let you do it by hand |
| Pre-order or deposit | Will they pay? | The offer is concrete enough to price |
| Soft launch in one small place | Will they find it and order? | The product runs through a platform or a location: one neighbourhood, one category, one week |

When the ICP's `channel` is a platform, the experiment has to run on that platform or say why not. A landing page cannot tell you whether anyone finds you inside a marketplace, and the pass mark should be net of the platform's commission.

Write `method` so someone else could run it: the channel by name (from the ICP's `channels`), the number of people it will reach, and how long it runs. For conversation-based tests, `outreach-builder` writes the outreach message and the questions.

### The pass mark

Set it before the test starts, in `passMark`, as three bands with a denominator:

> Go: 30 or more of 300 visitors join (10%). Iterate: 12 to 29. Pivot: under 12.

A count without a denominator is not a pass mark. "50 signups" from 200 visitors and from 20,000 are opposite results. If you cannot estimate the reach, the experiment is not designed yet.

Where you have no benchmark, say the threshold is a judgment call and why you set it there. Do not present a guess as an industry number.

### ICE

Score the experiment, not the belief, 1 to 10 each:
- `impact`: how much a clear result would change what the founder does next
- `confidence`: how likely the test is to give a clear result at all
- `ease`: how cheap and fast it is to run

Propose all three with a one-line reason in your reply. The founder overrides on the map.

## Two ways to run

### Fast draft (no questions)

The mode for playground prompts. Write the offer, design the experiment and pass mark, propose ICE, and state the assumptions you made (reach, channel, threshold) so the founder can correct them on the map. Fill only the steps that were asked for: an offer request does not earn an experiment.

### Interview

Ask only what you cannot infer:
1. What they can actually ask of this person today (the cost of the offer).
2. How they can reach them, and roughly how many.
3. What result would make them stop. Offer bands to react to.

Interview rules:
- Ask with the AskUserQuestion tool, one question per turn, then end your turn and wait for the real answer. Never answer for the founder.
- Every question offers **"Not sure (needs research)"**; when picked, add it to `openQuestions` with context and move on.
- Make each question stand alone.

## Recording a result

This plugin does not walk the founder through running the test. It does keep the map honest afterwards. When they report what happened:

1. Write the numbers plainly in `result`, with the denominator.
2. Compare against the pass mark **as written**. Do not move the bar after the fact; if the bar was wrong, say that separately.
3. Set `verdict`: `go`, `iterate` or `pivot`.
4. Raise or lower `evidence` on the value proposition and its ICP, with the reason in `scoreWhy`. Behaviour moves evidence far more than opinions do.
5. Say what the verdict means for the next step:
   - **Go:** product assumptions unlock for this branch. Offer to draft them.
   - **Iterate:** name what to change (message, offer or channel, one at a time) and add it as a sibling card.
   - **Pivot:** recommend marking this value proposition or ICP `ruledOut`, and point at the backup branch.

A mixed result is `iterate`, not `go`.

## Saving

Write to `pmf/map.json` and build through the `pmf-map` skill. Report in three lines or fewer.

## Attribution

Created by Adi Shmorak, The P/MF Detective. Feedback: adi@adidacta.com
