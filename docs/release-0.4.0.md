# StudyStep 0.4.0 · Release candidate

[0.3.2](https://github.com/seaboose/StudyStep/releases/tag/v0.3.2) remains the published Windows build.

## What changed?

- **Practice.** Card Index groups study material. After a session, inspect the recommendation and correct the topic assessment if needed.
- **Reading.** Follow changes to Wikipedia introductions and accept or dismiss related topics. The app checks for missed updates at startup.
- **Citations.** The study screen and Markdown export use the same [passage lookup](../lib/guide-export.ts). If the source is missing, the export stops and explains why.

## What did I check?

I used Codex to exercise the packaged app with temporary profiles. Duplicate imports, hint use and restart persistence passed. Topic discovery used saved responses. The [quote example](source-review.md) demonstrates why an exact match still needs review.

The first packaging attempt could not download Electron. A later standard build succeeded with Electron 44.12.1. All 701 files matched after ZIP extraction. The four Windows desktop checks passed on the extracted copy.

**December 16, 2026 (UTC) follow-up.** [All four hosted jobs](https://github.com/seaboose/StudyStep/actions/runs/49742254216) passed on `7513338`, covering consumer and developer checks on Windows and Linux.

## What remains open?

I still need to try a study session with my own coursework. I want to know whether the suggested activity helps a learner answer a new question without hints.
