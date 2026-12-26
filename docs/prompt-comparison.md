# Comparing StudyStep review prompts

The two constructed pairs test whether the scorecard works. To choose a prompt, I still need model drafts and human judgments on material held out of development.

The project owner approved rubric v1 on November 12, 2026, before scoring. The scorer checks its text and approved fingerprint. The October conditioning audit shaped the novelty and challenge criteria, so its passages and the public synthetic control count as development material.

| Order | Decision | Evidence required |
| --- | --- | --- |
| 1 · Critical | Freeze the rubric and matched inputs | Record the approved rubric, both prompt texts, held-out passages, prior questions, model settings and budgets before capture. |
| 2 · Critical | Verify offline replay | A second developer can recalculate each result, detect changed inputs and reproduce earlier summaries from saved drafts and judgments. |
| 3 · High | Capture both prompts locally | Run both prompts on each frozen passage in the developer profile, using the same limits. Keep the drafts, settings, model digest, seeds, calls, reviewer feedback and any incomplete runs. |
| 4 · High | Decide which prompt to use | A human reviews the fixed drafts without seeing prompt labels. Compare regressions and abstentions alongside cost. Record the learner’s decision for each accepted item. |
| 5 · Later | Replicate on new material | Repeat with fresh passages and seeds before changing the default prompt or claiming more consistent difficulty progression. |

Reserve the two new cases in the plan until both prompt texts are frozen. If you use either case to tune a prompt, remove that case from the held-out set.

## Offline replay

Run these commands from the StudyStep root with Python 3 and its standard library. The scorer reads source and model text as data. It needs no credentials, network connection, running desktop app or model.

```powershell
python scripts/run_scorecard.py --paired examples/prompt-comparison/control.json
python scripts/run_scorecard.py --prepare examples/prompt-comparison/plan.json
python -B tests/test_paired_scorecard.py
```

The control includes a repaired answer, uncertainty about novelty, an abstention and a failed run. The preparation command prints a bundle with both prompts pending and call cost unknown. Redirect that output to a new UTF-8 file to begin a capture. The last command runs the scorecard tests against the examples.

## Recording and reviewing a pair

1. Freeze one plan for both prompts. The proposed baseline uses the transfer review instruction in `scripts/advanced-generation.mjs`. The candidate adds a check for scenario removal and novelty. Record the model version or digest when available, seed, inference options, deadline and limits on calls and revisions before preparing the bundle. Verify runtime inputs separately because the scorecard can only inspect the supplied records.
2. Select sources explicitly in an isolated workspace. Use one matched item per case. Keep each initial draft and at most one revision in order, with the question, keyed answer and citation for each. Preserve interrupted drafts and their traces.
3. Record the observed status (`proposed`, `abstained`, `failed` or `unavailable`) along with attempted calls and the reason for a missing proposal. Use null for unknown cost. Record zero only if you verified that the model never ran. Attach execution evidence before requesting review.
4. Replay the bundle without reviews to obtain each `attempt_sha256`. Hide prompt labels on the reviewer’s copies. Record pass, fail or uncertain for each of the three criteria on each draft. Include a reason and an exact excerpt supporting each judgment. Mark each initial failure as fixed or unresolved.
5. Link each review to its attempt hash and identify the reviewer without contact details. Use the control as a format example. Link learner acceptance or rejection to the proposal with a decision reference. Running the scorecard never changes a study set.
6. Replay the reviewed bundle. Save the original bundle with the output so another reviewer can examine each decision against its reasons and source quotations.

The paired comparison scores final proposals. Only a recorded learner acceptance counts toward `accepted_support`, so a proposal can earn a score before it counts as accepted. Uncertain judgments, missing outputs and proposals awaiting review keep their own states.

Repair counts use initially failed criteria as the denominator. A case with a reviewed draft history but no final proposal cannot earn a paired gain. Hashes can expose changes relative to a saved fingerprint. They cannot establish who reviewed the case or whether the recorded run took place.
