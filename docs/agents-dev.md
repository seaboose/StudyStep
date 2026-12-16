# Developer learning agents

Use the [source setup](development.md) and run `pnpm dev`. The developer profile has its own study data. Tasks and backups can contain source text. Keep them private.

## Run one task

1. Open **Learning agents** and select an installed local model in Ollama.
2. Enter a topic and learning goal. Choose the level and whether to use past attempts.
3. Select **My selected study material** for local work. **Find Wikipedia overviews** sends search phrases derived from the goal to Wikipedia and retrieves introductory extracts.
4. Assign the task and inspect Activity. Review each suggested answer against its source. Check the disclosed coverage gaps.
5. Choose **Add cards and quiz to study set** to approve the exact proposal. Refresh first if the workspace changed.
6. Answer the questions in **Practice**. Return to **Learning agents** and choose **Build next step** to review the suggested level.

## How does difficulty change?

Recommendations use unchanged questions from accepted batches. Recent wrong answers or use of hints can lead back to foundations. Three distinct unaided answers across two batches can suggest explanation. Five can suggest application when recent attempts support it. The learner can override the suggestion or disable personalization.

## Limits and recovery

The app runs one generation task at a time. It allows eight queued tasks and 80 saved tasks. A run has a ten-minute deadline and a maximum of twelve model calls. Cancel or retry from Activity. No recurring job is installed.

The developer data folder contains `agent-tasks.json` and its previous backup. Keep both private. [Approval and recovery](agent-workflow.md) explains how the app handles a change during generation.

## What remains uncertain?

In earlier trials, reviewers sometimes accepted a restated definition as a harder question. I still need to check whether follow-ups require a new reasoning step. [Research questions](agent-roadmap.md) · [Test commands](development.md#developer-only-checks)
