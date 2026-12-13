---
description: Build your PMF map, from idea to a market experiment you can run
allowed-tools: Read, Write, Edit, Glob, Bash, WebSearch, AskUserQuestion, Task
---

# Plan PMF

Start, or continue, the guided flow.

Follow the `plan-pmf-mode` skill. In short:

1. Open the map first. If `pmf/map.json` does not exist, create it with the build script's `init` (see the `pmf-map` skill; the script is at `${CLAUDE_PLUGIN_ROOT}/skills/pmf-map/scripts/build-map.mjs`), then show the playground. If it exists, build it and continue from the first empty stage.
2. Get the idea, if the map has none.
3. Ask once whether they want a fast draft or an interview.
4. Run the stages: who it is for, evidence, why they care, offer and experiment.
5. Stop when one branch has an experiment with a pass mark.

If the founder typed something after the command, treat it as their idea: $ARGUMENTS
