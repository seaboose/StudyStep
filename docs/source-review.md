# Does the quote support an answer?

Run `node examples/rejected-quote.mjs` from the repository root after setup. The example uses fixed inputs and makes no model requests.

The validator accepts a sentence that appears in the passage. It rejects a fabricated statement about plant transport. The [core tests](../tests/core.test.mjs) illustrate the harder case. A real sentence about encryption passes the text check even though it fails to explain DNS.

## How does the app keep the source attached?

- [Document import](../local/useDocumentImport.ts) checks duplicates against the current workspace while files load. The notes form clears after a successful import.
- [Practice](../local/usePractice.ts) tracks hints and answers for the selected question. Changing questions clears the previous selection.
- [Citation links](../app/CitationLinks.tsx) and [Markdown export](../lib/guide-export.ts) resolve the same passage. A missing source disables the link and prevents export.

My next check is whether a learner can identify a genuine but irrelevant citation before approving a draft.
