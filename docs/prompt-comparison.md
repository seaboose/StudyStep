# Comparing StudyStep review prompts

The two constructed pairs test whether the scorecard works. To choose a prompt, I still need model drafts and human judgments on material held out of development.

Before scoring began, the project owner approved rubric v1 on November 12, 2026. The scorer checks the rubric text against its approved fingerprint. Because the October conditioning audit shaped the novelty and challenge criteria, its passages count as development material alongside the public synthetic control.

| Order | Decision | Evidence required |
| --- | --- | --- |
| 1 · Critical | Freeze the rubric and matched inputs | Record the approved rubric, both prompt texts, held-out passages, prior questions, model settings and budgets before capture. |
| 2 · Critical | Verify offline replay | A second developer can recalculate each result, detect changed inputs and reproduce earlier summaries from saved drafts and judgments. |
| 3 · High | Capture both prompts locally | Run both prompts on each frozen passage in the developer profile under the same limits. Keep the drafts, settings, model digest, seeds, calls, reviewer feedback and any incomplete runs. |
| 4 · High | Decide which prompt to use | A human reviews the fixed drafts without seeing prompt labels. Compare regressions and abstentions alongside cost. Record the learner’s decision for each accepted item. |
| 5 · Later | Replicate on new material | Repeat with fresh passages and seeds before changing the default prompt or claiming more consistent difficulty progression. |

Reserve the two new cases in the plan until both prompt texts are frozen. If you use either case to tune a prompt, remove that case from the held-out set.

## Offline replay

Run these commands from the StudyStep root with Python 3 and its standard library. Because the scorer reads source and model text as data, you can work offline without credentials, an open desktop app or a running model.

```powershell
python scripts/run_scorecard.py --paired examples/prompt-comparison/control.json
python scripts/run_scorecard.py --prepare examples/prompt-comparison/plan.json
python -B tests/test_paired_scorecard.py
```

The control covers a repaired answer, uncertainty about novelty, an abstention and a failed run. To begin a capture, redirect the preparation command’s output to a new UTF-8 file. In that bundle, both prompts are pending and call cost is unknown. The last command tests the scorecard against the examples.

## Recording and reviewing a pair

1. Freeze one plan for both prompts. The proposed baseline uses the transfer review instruction in `scripts/advanced-generation.mjs`, while the candidate adds a check for scenario removal and novelty. Before preparing the bundle, record the model version or digest when available, seed, inference options, deadline and limits on calls and revisions. Verify runtime inputs separately because the scorecard can only inspect the supplied records.
2. Select sources explicitly in an isolated workspace and use one matched item per case. Keep each initial draft and at most one revision in order, with the question, keyed answer and citation for each. If a run stops early, preserve the partial draft and its trace.
3. Record the observed status (`proposed`, `abstained`, `failed` or `unavailable`) along with attempted calls and the reason for a missing proposal. Use null for unknown cost. Record zero only if you verified that the model never ran. Attach execution evidence before requesting review.
4. Replay the bundle without reviews to obtain each `attempt_sha256`. Hide prompt labels on the reviewer’s copies. For each of the three criteria on each draft, record pass, fail or uncertain with a reason and an exact excerpt that supports the judgment. Mark each initial failure as fixed or unresolved.
5. Use the control as a format example when you link each review to its attempt hash. Identify the reviewer without contact details and link the learner’s acceptance or rejection to the proposal with a decision reference. Running the scorecard never changes a study set.
6. Replay the reviewed bundle. Save the original bundle with the output so another reviewer can examine each decision against its reasons and source quotations.

The paired comparison scores final proposals. Only a recorded learner acceptance counts toward `accepted_support`, so a proposal can earn a score before it counts as accepted. Uncertain judgments, missing outputs and proposals awaiting review keep their own states.

Repair counts use initially failed criteria as the denominator. A case with a reviewed draft history but no final proposal cannot earn a paired gain. Hashes can reveal changes relative to a saved fingerprint, but they cannot establish who reviewed the case or whether the recorded run took place.
