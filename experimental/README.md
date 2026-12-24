# Experimental learning agents

The Windows learner package excludes the agent workspace. Learners can still draft material with a local model and decide whether to accept it. Run `pnpm dev` for the experimental workspace in a separate profile.

| Component | What to verify |
| --- | --- |
| Interface | The [Vite build](../vite.local.config.ts) fails if the learner app includes the agent workspace or its styles. |
| Server | The [local server](../scripts/local-server.mjs) loads the agent store only in development. The packaged app returns 404 for `/api/agents`. |
| Package | The [Windows packager](../desktop/package-windows.mjs) copies an explicit list of runtime modules. |

The [desktop check](../tests/desktop-smoke.mjs) verifies both the packaged files and the API response. Inspecting the menu alone would miss a server route left enabled.
