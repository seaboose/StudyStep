# Development

Use Node 24 and pnpm 11.25.0. Run `pnpm install --frozen-lockfile` and `pnpm --dir desktop install --frozen-lockfile` from the repository root. Build with `pnpm build`. Open the consumer app from source with `pnpm desktop`, or use `pnpm dev` for source inspection and local agent experiments with a separate profile.

## How do I trace a draft?

I start in [useStudyWorkspace](../local/useStudyWorkspace.ts). Before requesting a draft, it finishes saving and sends the saved revision. The [local server](../scripts/local-server.mjs) returns that revision with the proposal. [currentDraft](../lib/local-study.ts) checks for newer work, including edits the app has yet to save. A late answer for revision 5 cannot become a proposal for revision 6. Accepting a draft remains an explicit action in [card review](../local/CardReview.tsx).

I used Codex to work through this failure case, change the UI and implement the checks. The [regression tests](../tests/refinement.test.mjs) also remove one reading and check that unrelated citations and past answers survive. A passing test for a quotation only tells me the text exists. I still need to read it to decide whether it supports the answer.

## What ships to a learner?

The [Windows packager](../desktop/package-windows.mjs) copies the runtime modules listed by the [builder](../scripts/build-local.mjs). A development build may leave extra files in the build directory. Copying the directory wholesale would ship the experiment even if the menu stayed hidden. The regular build omits the agent workspace and its supporting modules. The shared server still checks a feature flag. The [desktop test](../tests/desktop-smoke.mjs) inspects the package and checks that the agent request returns 404. Optional local drafting remains available.

## Consumer release checks

After building, run `pnpm typecheck`, `pnpm test:consumer` and `node examples/rejected-quote.mjs`.

On Windows, `pnpm desktop:package` creates a versioned directory and updates the local launcher. The [CI workflow](../.github/workflows/checks.yml) tests the package on Windows and the source app on Linux. The Windows import test checks duplicate files and form reset.

For offline topic discovery, set `STUDYSTEP_SEARCH_FIXTURE=1` and run `node tests/desktop-related-topics.mjs`. For live Wikipedia checks, clear the variable and run that command and `node tests/desktop-topic-follows.mjs` on a connected machine.

## Developer-only checks

Run `pnpm test:developer` after building. To check the developer UI on Windows, set `$env:STUDYSTEP_CHANNEL = "development"` in PowerShell, run `pnpm build`, then run `node tests/agents-ui-smoke.mjs`. Clear the variable with `$env:STUDYSTEP_CHANNEL = $null` and rebuild for consumer checks. The maintenance rehearsal saves a temporary copy of the faulty module and a repaired copy with hash evidence and test logs in `artifacts/maintenance/`. The production checkout and learner profile are outside the rehearsal. See [the engineering roadmap](agent-roadmap.md) for longer-term work.
