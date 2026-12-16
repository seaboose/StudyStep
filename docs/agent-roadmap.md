# Research questions for StudyStep

These experiments run in the [developer profile](agents-dev.md). The [consumer package](../experimental/README.md) excludes the agent workspace.

## Does a harder question require a different skill?

Some generated questions repeated a definition while asking for a cause. I want to compare each follow-up with the original question before revealing its assigned difficulty. A reviewer should identify the additional reasoning step and cite the passage that supports it.

## Does the feedback help on a new example?

I can [replay a learner history](reliability-history.md) and check that an edit preserves past attempts. To measure learning, I need a new question with the same underlying rule. I would record first attempts separately from answers given after hints.

## When should an automated check abstain?

The [timing check](reliability-shadow.md) works when the passage specifies when a route locks. My next test is to remove that detail and check whether the system leaves the answer unresolved. I can [rehearse a repair](reliability-maintenance.md) in an isolated copy before changing the application.

[Current workflow and limits](agent-workflow.md)
