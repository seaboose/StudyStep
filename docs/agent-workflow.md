# How a practice proposal reaches a study set

This is a developer experiment. Follow the [setup guide](agents-dev.md) to run it. The [Windows learner package](../experimental/README.md) has its own review flow.

| Stage | Decision | Failure to check |
| --- | --- | --- |
| Select material | The learner chooses local passages or Wikipedia introductions. | A short extract may omit the condition that determines the answer. |
| Draft | The local model proposes cards and questions from the selected material. | A plausible answer can contain a fabricated quote. |
| Review | The software checks the evidence and requests a separate review. | Two passes can agree on the same unsupported inference. |
| Accept | The learner approves a specific proposal against the current workspace revision. | An edit made while generation was running can invalidate the draft. |
| Practice | The learner may use a hint or reveal an answer. | Counting assisted answers as independent would distort the recommendation. |

## Why bind approval to a revision?

A learner might remove a passage while a task is running. Matching the proposal hash identifies what the learner approved. The workspace revision establishes whether it still applies. A mismatch requires a refresh. Stable run IDs let the app recognize an earlier save after an interruption.

## What should a reviewer inspect?

Start in [the task store](../scripts/agent-workflow.mjs). Follow the material to [evidence checks](../scripts/agent-evidence.mjs) and compare a proposed answer with its quotation. Check the [approval tests](../tests/agents.test.mjs) before changing persistence.

I use saved examples for regression checks. Replaying a known draft cannot tell me how often a live model produces a good question. The [research plan](agent-roadmap.md) keeps that question open.
