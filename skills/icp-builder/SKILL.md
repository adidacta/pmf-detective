---
name: icp-builder
description: >
  Work out who the product is for: the ICP assumptions on the PMF map.
  Use when the founder says "define ICP", "ideal customer", "target audience", "who should I sell to",
  "who is my customer", "customer persona", wants to add, change or rule out an ICP,
  or when the playground prompt asks to suggest ICPs.
allowed-tools: Read, Write, Edit, Glob, Bash, WebSearch, AskUserQuestion, Task
---

# ICP Builder

"Who is it for" is the first market assumption and the one every later card hangs from. The goal is not a persona document. It is two or three sharply different guesses about who feels this pain hardest, each honest about how little is known, with the weak ones visibly ruled out.

## What good looks like

An ICP on the map is good when:

- **You could find ten of them this week.** The name plus the filters point at real, reachable people. Role alone is never enough; add what narrows it: company stage, the tool they use today, something that recently happened to them.
- **The pain is at emotional bedrock**, written in the first person the way they would say it.
- **It differs from its siblings** in kind, not in wording. Three job titles in the same company is one ICP.
- **Its scores are honest.** A fresh guess has `evidence` 1.

### Surface versus bedrock

Keep digging while the pain sounds like this:
- a process problem ("they have to do X by hand")
- jargon with no feeling in it
- a symptom with no personal consequence
- something anyone could say

Stop when it sounds like this:
- a named feeling ("dread", "embarrassed", "losing sleep")
- a threat to how they see themselves ("I look like I don't know my own numbers")
- a physical or personal consequence ("my stomach drops when the phone rings", "I could lose the account")

Each follow-up must pick up the founder's exact last answer. Not "why does that matter?" but "when a patient cancels at 8am, what happens to her next hour?". Five rounds at most. If you have not reached bedrock, keep the deepest answer and add an open question saying the pain needs a real conversation to confirm.

### Who decides, who uses it, how it reaches them

For most consumer products one person feels the pain, decides, pays and uses, and you reach them directly. Then these fields stay empty and the card stays simple. Fill them only when the answer is not "the same person, directly", in any kind of business:

- **`buyer`: who decides and pays**, when that is not the user. A head of operations buying for the floor team. A parent buying for a child.
- **`user`: who uses it**, when that is not the buyer.
- **`channel`: how it reaches them.** One of three types:
  - `direct`: the founder sells or markets to them. The default.
  - `person`: someone who has to say yes first, such as a reseller, a coach, an agency or an employer. Name them in `channel.name`.
  - `platform`: a marketplace or app store that nobody decides for, such as Wolt, Salesforce AppExchange or the App Store. Name it in `channel.name`.

Check all three for every ICP, B2B or B2C. A delivery idea is consumer-facing and still lives or dies on a platform.

**When the buyer is not the user,** the pain on the card belongs to whoever you named in `name`. Say in `who` which of the two that is, and expect the value proposition to need a message for each.

**When the channel is a person,** they have their own pain and their own reason to say yes or no, so naming them is not enough. If the founder has to win them over, add them as their own branch beside the customer, with `who` saying which customer they are the channel for. Test the customer branch first unless there is no way to reach the customer without the partner: a channel that works delivers people to an offer, it cannot make them want it.

**When the channel is a platform,** there is nobody to interview, and it is often the largest risk in the idea. Write it where it will be seen:
- `channel.risk`: what the platform could do to the founder. Its commission against their margin, whether customers can find them inside it, what happens when it changes ranking or rules, and whether the platform could offer the same thing itself.
- `sceptic`: include the dependency in the case against.
- `evidence`: score it lower than you otherwise would, and say so in `scoreWhy`. An assumption that holds only while someone else's algorithm cooperates is less known than it looks.
- `openQuestions`: add the one fact that would settle it, such as the real commission or how listings are ranked.

Do not fold a customer, a price and a channel into one card's name ("owners, sold through coaches at $3,600"): a failed test will not say which part failed. If the founder brings such a bundle, keep it as they wrote it, and add a clean card beside it with the channel in its own field.

## Two ways to run

Ask which the founder wants if they have not said, or follow the mode the calling skill is already in.

### Fast draft (no questions)

For founders who want to see the map first and correct it. Also the mode for prompts pasted from the playground.

1. From the idea and anything else you know, generate **six to eight** candidate ICPs that are different kinds of people. If the founder has given you a brief, call notes or sales data, start there: the segments that have actually bought or stalled are candidates before any you invent, and what happened to them goes on the card as findings (see `assumption-research`).
2. Cut to **three**. Rule out on: cannot be reached, no sign they spend on the problem, pain is real but mild, buyer and user are different people with no path between them, or simply a weaker version of another candidate.
3. Put the three on the map as `guess`, your first pick as `chosen`. Add the two or three most instructive cuts as `ruledOut` with the reason in `scoreWhy`. A map that shows only survivors teaches nothing.
4. Write pain at bedrock as your best inference, set `evidence` to 1, and say in `scoreWhy` that it is inferred. For each survivor, fill `buyer`, `user` and `channel` wherever the answer is not "the same person, directly".
5. State the assumptions you made in your reply, in one line, so the founder knows what to fix.

When the map already has ICPs and the request is for one more, add one that is a different kind of person from those already there.

### Interview

For founders who know things you cannot guess. Goals, not a script: ask only what you still need.

1. **The product**, in a sentence or two, if the map has no idea yet.
2. **Who they picture using it**, broadly. Offer three or four role suggestions drawn from the idea.
3. **The pain**, drilled to bedrock as above.
4. **Who feels it most.** Within that group, what makes the worst-hit ones different?
5. **Who is involved.** Only if it is not obvious: does the person with the pain also decide and pay, and does anything stand between the product and them?
6. **Two more guesses.** Offer two or three contrasting candidates of your own plus "I have my own". Drill each once or twice; the founder knows the pattern by now.
7. Show the candidates on the map and ask whether to research them.

Interview rules:
- Ask with the AskUserQuestion tool, one question per turn, then end your turn and wait. The founder's real answer decides what comes next. Never answer for them, however sure you are.
- Every question offers **"Not sure (needs research)"**. When picked, add an entry to `openQuestions` with enough context to act on later, and move on. Uncertainty is data; do not push for a guess.
- Make each question stand alone. "Which type of clinic owner feels a cancelled slot hardest?" not "Which type?".
- Use what you already know. Do not ask what the map or the conversation already answers.

## Research

After the candidates are on the map, offer to research them, or do it straight away in fast mode when asked. Follow `assumption-research`: one researcher and one sceptic per ICP, strict evidence rules. Research fills `findings`, `language`, `channels` and `sceptic`, and moves `evidence`.

## Choosing

Recommend one ICP to pursue first and say why in a sentence: usually the one where the pain is sharpest and the people are easiest to reach, not the biggest market. Then name the assumption about that ICP you trust least. Do not end with "trust your gut". If the founder disagrees, it is their call and their map.

When the person named on the card answers to someone, find out how that person measures them, and note it in `who`. The value proposition will need it.

## Saving

Write to `pmf/map.json` and build through the `pmf-map` skill after each meaningful step (candidates formed, research done, choice made), so the founder watches the map grow. Report in three lines or fewer.

## Attribution

Created by Adi Shmorak, The P/MF Detective. Feedback: adi@adidacta.com
