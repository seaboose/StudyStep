# Code guide

For a learner, StudyStep tries one draft and at most one revision. The [developer workflow](agent-workflow.md) allows up to four attempts per task. If the checks fail, StudyStep leaves the saved set unchanged. As the [source review](source-review.md) shows, even an exact quotation about encryption can tell you nothing about DNS.

| Step | Start here | Main decision |
| --- | --- | --- |
| Import | `local/useDocumentImport.ts`, `lib/extract.ts`, `local/SectionPicker.tsx` | Extract readable text and let the user select the material. |
| Generate | `scripts/local-generation.mjs`, `scripts/local-model.mjs` | Request a structured draft from the local model and send failed checks back for revision. |
| Check evidence | `lib/study.ts`, `scripts/generation-quality.mjs` | Check source quotations, answer structure, and a second model review. |
| Review and save | `app/study-app.tsx`, `scripts/draft-store.mjs` | Keep a generated draft separate from the saved set until the user accepts it. |
| Practice | `local/usePractice.ts`, `local/Flashcards.tsx`, `lib/review.ts`, `scripts/review-store.mjs` | Record attempts and schedule review. Self-ratings describe the learner’s assessment. |
| Desktop boundary | `desktop/main.mjs`, `scripts/local-server.mjs` | Restrict renderer privileges and validate local requests. |

The focus timer uses `local/focus/` and `scripts/focus-store.mjs`. The build writes the server’s compiled TypeScript helpers to `.runtime/`.

For generation and evidence tests, see `tests/refinement.test.mjs`. The local API and saved workspace tests live in `tests/local.test.mjs`. Use the study set in `examples/` to practice without a model.
