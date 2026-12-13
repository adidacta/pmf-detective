---
description: Show where your PMF map stands and what to test first
allowed-tools: Read, Glob
---

# PMF Status

Read `pmf/map.json` and report, in plain text and under ten lines:

1. **The idea**, in one line.
2. **Who it is for:** how many ICPs are live, which is chosen, how many were ruled out.
3. **How far each live branch has got:** message, offer, experiment, or result with its verdict.
4. **Test first:** the three riskiest live assumptions, by importance × (6 − evidence), each with its risk as High (20 and over), Medium (10 to 19) or Low.
5. **Open questions**, if any.
6. **The next step** for the furthest branch, as one suggestion.

No boxes, no progress bars. If there is no map, say so and offer `/plan-pmf`.
