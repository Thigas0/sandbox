#!/usr/bin/env node
// Sandbox copy: the recorder lives in tools/cutaway at a pinned commit (see .claude/skills/SOURCES.md).
// Upstream's daily self-update is left out on purpose, so the code that runs is the code in the repo.
await import('../../../../tools/cutaway/src/cli.mjs');
