# StudyStep

If I can recognize the answer on a flashcard, can I explain it without the card? I built StudyStep while trying to get more out of my own notes. I wanted a quick way back to the paragraph I was studying whenever I got stuck.

[Download StudyStep 0.3.2 for Windows](https://github.com/seaboose/StudyStep/releases/download/v0.3.2/StudyStep-0.3.2-Windows-x64.zip) · [Find your way through the code](docs/code-guide.md)

Extract the whole ZIP and open **StudyStep.exe**. The app is unsigned. You don't need Node.js or a model to study manually.

## What would I try first?

Import a short reading from a PDF, DOCX, text or Markdown file. Try a card before revealing the answer. If you're unsure, check the passage. I treat the rating as a reminder of what to revisit. I wouldn't use it as proof that I've learned the topic.

![Practice with the included example set](docs/study-cards.png)

StudyStep keeps one active workspace. You can return to scheduled reviews, search Wikipedia when you're online or use the focus timer. The journal records time spent studying.

## Can I trust a generated question?

I wouldn't take one at face value. In [one test](tests/refinement.test.mjs), a reviewer supplies a convincing quotation that isn't in the reading. The check should reject it. A harder case is a real quote used to justify the wrong answer. That's why I want to see the passage before saving the question.

Optional drafting uses a separately installed local [Ollama](https://ollama.com/download) model. After source checks and model review, the app allows at most one revision before asking you to review the draft.

[Build and test](docs/development.md) · [Security and data limits](SECURITY.md) · [Release checklist](docs/release-checklist.md) · [MIT license](LICENSE) · [Dependency notices](THIRD_PARTY_NOTICES.txt)

The [0.3.2 notes](docs/release-0.3.2.md) explain how I recovered and checked the source for the published build.
