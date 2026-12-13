# StudyStep

I built StudyStep to learn how to check a practice answer against what I read. I can open the source passage for a question and decide whether its wording supports the answer. The Windows app saves progress locally.

**This branch is a 0.4.0 candidate.** [Download Windows 0.3.2](https://github.com/seaboose/StudyStep/releases/tag/v0.3.2) · [Changes under review](docs/release-0.4.0.md)

## What if a draft looks convincing but quotes the wrong text?

The [review test](tests/refinement.test.mjs) starts with a supported answer and substitutes a quotation missing from the source. The review must fail. I also check whether a draft still belongs to the study set on screen. [Follow the saved revision through the code](docs/development.md#how-do-i-trace-a-draft).

Extract the whole ZIP, then open **StudyStep.exe**. The app is unsigned. Manual study works offline. Wikipedia features need internet. Optional AI drafting uses a separately installed local Ollama model.

## Learn with StudyStep

- Import PDF, DOCX, Markdown or text, or start with a topic overview.
- Review source-linked questions and flashcards. After practice, choose a suggested activity, inspect the evidence behind the recommendation, or correct your topic assessment.
- Follow Wikipedia introductions at a daily, weekly or 30-day interval. Review changed wording while the app is open or when it next starts.
- Discover related readings with a reason and a prerequisite. Accept them into your reading list or dismiss them for that study set.
- Time a focus session, pause and resume it, and export the journal.
- Inspect and approve optional local AI drafts before adding them. Generated content still needs learner judgment.

![StudyStep flashcard practice](docs/study-cards.png)

[Build and test](docs/development.md) · [Security](SECURITY.md) · [Dependency notices](THIRD_PARTY_NOTICES.txt)
