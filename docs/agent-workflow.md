# How a practice proposal reaches a study set

The learner approves a specific proposal against the current workspace revision. If the workspace changes during generation, the learner must refresh before approving it. This experiment runs in the [developer profile](agents-dev.md). The [Windows learner package](../experimental/README.md) has a separate review flow.

| Stage | Decision | Failure to check |
| --- | --- | --- |
| Select material | The learner chooses local passages or Wikipedia introductions. | A short extract may omit the condition that determines the answer. |
| Draft | The local model proposes cards and questions from the selected material. | A plausible answer can contain a fabricated quote. |
| Review | The software checks the evidence and requests a separate review. | Two passes can agree on the same unsupported inference. |
| Accept | The learner approves a specific proposal against the current workspace revision. | An edit made while generation was running can invalidate the draft. |
| Practice | The learner may use a hint or reveal an answer. | Counting assisted answers as independent would distort the recommendation. |

## Why bind approval to a revision?

A learner might remove a passage while the model is still drafting questions about it. The proposal hash identifies what the learner approved, while the workspace revision tells the app whether that approval still applies. After an interruption, a stable run ID lets the app recognize an earlier save.

## What should a reviewer inspect?

Start in [the task store](../scripts/agent-workflow.mjs). Follow the selected material through the [evidence checks](../scripts/agent-evidence.mjs) and compare the answer with its quotation. Review the [approval tests](../tests/agents.test.mjs) before changing how the app saves a proposal.

I use saved examples to catch regressions. Measuring how often a live model writes a good question requires new drafts. The [research plan](agent-roadmap.md) describes the next checks.
