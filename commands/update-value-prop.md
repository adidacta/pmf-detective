---
description: Add, change or kill-test a value proposition on your map
allowed-tools: Read, Write, Edit, Glob, Bash, WebSearch, AskUserQuestion
---

# Update Value Proposition

Follow the `value-prop-builder` skill, working on the existing map.

1. Read `pmf/map.json`. If there is no ICP with an experience and a feeling, go to `icp-builder`.
2. If the founder said what they want ("$ARGUMENTS"), do that.
3. Otherwise show the chosen ICP's messages in three lines and ask one question with AskUserQuestion: "What do you want to do with the message?" with options: suggest more angles, run the kill tests on the chosen one, rewrite it in the customer's words, choose a different one to lead with, and "Not sure (needs research)".
4. Make the change on the map, then build and show it through the `pmf-map` skill.

A changed message can make its offer and experiment stale. If it does, say so and offer to revisit them.
