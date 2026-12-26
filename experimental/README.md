# Experimental learning agents

Run `pnpm dev` to open the experimental workspace in a separate profile. The Windows learner package leaves out that workspace but still lets learners draft material with a local model and choose what to accept.

| Component | What to verify |
| --- | --- |
| Interface | The [Vite build](../vite.local.config.ts) fails if the learner app includes the agent workspace or its styles. |
| Server | The [local server](../scripts/local-server.mjs) loads the agent store only in development. The packaged app returns 404 for `/api/agents`. |
| Package | The [Windows packager](../desktop/package-windows.mjs) copies an explicit list of runtime modules. |

A missing menu can hide an active server route, so the [desktop check](../tests/desktop-smoke.mjs) verifies both the packaged files and the API response.
