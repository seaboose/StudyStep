# A real quote about encryption failed to explain DNS

The text check accepted the sentence because it appeared in the passage. The [core tests](../tests/core.test.mjs) show why a reviewer still needs to ask what that sentence supports.

Run `node examples/rejected-quote.mjs` from the repository root after setup. The validator accepts a sentence from the passage and rejects a fabricated statement about plant transport. The example uses fixed inputs without calling a model.

## Following a source from import to export

| Action | Expected behavior |
| --- | --- |
| [Import a document](../local/useDocumentImport.ts) | StudyStep checks for duplicates against the current workspace as files load. The notes form clears after a successful import. |
| [Switch practice questions](../local/usePractice.ts) | StudyStep tracks hints and answers for each question and clears the previous selection when you switch. |
| [Follow a citation](../app/CitationLinks.tsx) or [export Markdown](../lib/guide-export.ts) | Both actions resolve the same passage. A missing source disables the link and prevents export. |

I still need to test whether a learner can spot a genuine but irrelevant citation before approving a draft.
