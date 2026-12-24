# Developer learning agents

Run `pnpm dev` after [building from source](development.md). The developer profile stores study data separately. Keep its tasks and backups private because they can contain source text.

## Run one task

1. Open **Learning agents** and select an installed local model in Ollama.
2. Enter a topic and learning goal. Choose the level and whether to use past attempts.
3. Select **My selected study material** for local work. **Find Wikipedia overviews** sends search phrases derived from the goal to Wikipedia and retrieves introductory extracts.
4. Assign the task and open Activity. Check each proposed answer against its source and review any gaps in coverage.
5. Choose **Add cards and quiz to study set** to approve the exact proposal. Refresh first if the workspace changed.
6. Answer the questions in **Practice**. Return to **Learning agents** and choose **Build next step** to review the suggested level.

## How does difficulty change?

The recommendation uses unchanged questions from accepted batches. You can override it or turn off personalization. The [recommendation code](../scripts/agent-workflow.mjs) counts distinct facts answered correctly without a hint or reveal.

| Evidence with personalization on | Suggested practice |
| --- | --- |
| An incorrect or assisted answer in the latest two attempted batches | Return to the foundations with different questions. |
| No such recent answers and at least five distinct correct facts across at least two batches, with successful explanation practice under quality version 2 | Apply the rule in a new situation. |
| No such recent answers and at least three distinct correct facts across at least two batches, without meeting the application criteria | Explain the rule or compare examples. |

## Limits and recovery

Only one task runs at a time. StudyStep allows eight queued tasks and 80 saved tasks, with a ten-minute deadline and a maximum of twelve model calls per run. Cancel or retry a task from Activity. The app installs no recurring job.

The developer data folder contains `agent-tasks.json` and its previous backup. Keep both private. [Approval and recovery](agent-workflow.md) explains how the app handles an edit during generation.

## What remains uncertain?

Reviewers sometimes accepted a restated definition as a harder question. I still need to check whether follow-ups require an extra reasoning step.

[Research questions](agent-roadmap.md) · [Test commands](development.md#developer-only-checks)
