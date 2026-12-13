---
description: Rebuild and open your PMF map
allowed-tools: Read, Write, Edit, Glob, Bash
---

# PMF Map

Rebuild the playground from `pmf/map.json` and show it, following the `pmf-map` skill.

- If `pmf/map.json` exists: run the build script (`${CLAUDE_PLUGIN_ROOT}/skills/pmf-map/scripts/build-map.mjs build --open`, or publish `pmf/playground.html` if you can publish pages), then say in one line what version it is and what is on it.
- If it does not exist: say there is no map yet and offer `/plan-pmf`.
- If the founder asked for an earlier version ("$ARGUMENTS"), restore it as the skill describes.
