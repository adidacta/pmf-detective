---
description: Add, change, research or rule out an ICP on your map
allowed-tools: Read, Write, Edit, Glob, Bash, WebSearch, AskUserQuestion, Task
---

# Update ICP

Follow the `icp-builder` skill, working on the existing map.

1. Read `pmf/map.json`. If there is none, offer `/plan-pmf`.
2. If the founder said what they want ("$ARGUMENTS"), do that.
3. Otherwise show the ICPs in three lines and ask one question with AskUserQuestion: "What do you want to change about who it is for?" with options: check the chosen ICP against the frame (experience, feeling, who exactly), add another ICP, research one with a sceptic, rule one out, and "Not sure (needs research)".
4. Make the change on the map, then build and show it through the `pmf-map` skill.

Changing what an ICP experiences or feels can undercut the value propositions beneath it. If it does, say which ones and offer to revisit them. Do not rewrite them unasked.
