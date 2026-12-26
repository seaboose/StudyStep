# Development

Use Node 24 and pnpm 11.25.0. From the repository root, install the locked dependencies and build the app.

```sh
pnpm install --frozen-lockfile
pnpm --dir desktop install --frozen-lockfile
pnpm build
```

Run `pnpm desktop` to open the consumer app from source. Use `pnpm dev` for source inspection and local agent experiments in a separate profile.

## A late draft belongs to the revision that requested it

An answer for revision 5 can’t become a proposal for revision 6. To keep them separate, [useStudyWorkspace](../local/useStudyWorkspace.ts) finishes saving before requesting a draft and sends the saved revision with the request. The [local server](../scripts/local-server.mjs) returns that revision with the proposal.

[currentDraft](../lib/local-study.ts) checks for newer edits, including work the app hasn’t saved yet. The learner decides whether to accept a current draft in [card review](../local/CardReview.tsx).

Codex helped me reproduce the problem and change the interface and checks. The [regression tests](../tests/refinement.test.mjs) also verify that removing one reading leaves unrelated citations and past answers intact. A quotation can match the text exactly and still fail to support the answer.

## The learner app leaves out the agent workspace

Learners can still ask a local model for drafts. Because experimental files can remain after a development build, the [Windows packager](../desktop/package-windows.mjs) copies only the runtime modules listed by the [builder](../scripts/build-local.mjs).

The shared server also checks a feature flag. The [desktop test](../tests/desktop-smoke.mjs) inspects the packaged files and expects a 404 response to an agent request.

## Consumer release checks

1. After building, run `pnpm typecheck`, `pnpm test:consumer` and `node examples/rejected-quote.mjs`.
2. On Windows, run `pnpm desktop:package` to create a versioned directory and update the local launcher.
3. For offline topic discovery, set `STUDYSTEP_SEARCH_FIXTURE=1` and run `node tests/desktop-related-topics.mjs`.
4. For a live Wikipedia check, clear the variable and run the same command on a connected machine. Then run `node tests/desktop-topic-follows.mjs`.

The [CI workflow](../.github/workflows/checks.yml) tests the package on Windows and the source app on Linux. The Windows import test covers duplicate files and form reset.

## Developer-only checks

Run `pnpm test:developer` after building. To test the developer interface on Windows, use PowerShell from the project root.

```powershell
$env:STUDYSTEP_CHANNEL = "development"
pnpm build
node tests/agents-ui-smoke.mjs
$env:STUDYSTEP_CHANNEL = $null
pnpm build
```

The final build restores the consumer configuration. The maintenance rehearsal puts copies of the faulty and repaired modules in `artifacts/maintenance/` alongside their hashes and test logs. It leaves the production checkout and learner profile untouched.

[Planned experiments](agent-roadmap.md)
