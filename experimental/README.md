# Experimental learning agents

Run `pnpm dev` to use a separate development profile. Optional local drafting stays available in the learner app and requires explicit approval.

| Boundary | How to check it |
| --- | --- |
| Interface | The [Vite build](../vite.local.config.ts) fails if the agent workspace or its styles make it into the app people download. |
| Server | The [local server](../scripts/local-server.mjs) loads the agent store only in development. In the packaged app, a request to `/api/agents` returns 404. |
| Package | The [Windows packager](../desktop/package-windows.mjs) copies an explicit list of runtime modules. |

The [desktop check](../tests/desktop-smoke.mjs) inspects the package and exercises the API. Hiding a menu alone would leave those paths untested.
