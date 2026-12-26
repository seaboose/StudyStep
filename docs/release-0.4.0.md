# StudyStep 0.4.0 · Release candidate

After a quiz, you can inspect the next activity StudyStep recommends and correct its assessment of the topic. This feature belongs to the 0.4.0 candidate. The published Windows build remains [0.3.2](https://github.com/seaboose/StudyStep/releases/tag/v0.3.2).

## Practice, reading and citations

| Feature | Behavior in 0.4.0 |
| --- | --- |
| Practice | Card Index groups study material. After a session, you can inspect the recommendation and correct the topic assessment. |
| Reading | Follow changes to Wikipedia introductions and accept or dismiss related topics. StudyStep checks for missed updates at startup. |
| Citations | The study screen and Markdown export use the same [passage lookup](../lib/guide-export.ts). If a source is missing, StudyStep stops the export and explains why. |

## Testing the extracted Windows app

An Electron download failure interrupted my first packaging attempt. I rebuilt with Electron 44.12.1 and verified the extracted files before testing the app.

The extracted app passed four Windows checks that I ran with Codex in temporary profiles. The checks covered duplicate imports and hint use as well as persistence after restart. Topic discovery used saved responses. The [quote example](source-review.md) shows why I still read the passage behind an answer.

[All four hosted jobs](https://github.com/seaboose/StudyStep/actions/runs/49742254216) passed on `7513338` on December 16, 2026 (UTC). They covered the consumer and developer checks on Windows and Linux.

## Learning outcomes remain untested

I haven’t tested a study session with my own coursework or measured whether the suggested activity helps a learner answer a new question without hints.
