# StudyStep 0.4.0 · Release candidate for correcting topic assessments

In the candidate on `main`, finish a quiz and open **Why these recommendations?** under **Next activity**. You can correct the assessment for each topic or choose **Use practice results** to let your answers guide future rounds. The published Windows build remains [0.3.2](https://github.com/seaboose/StudyStep/releases/tag/v0.3.2).

## Practice, reading and citations

| Feature | Behavior in 0.4.0 |
| --- | --- |
| Practice | Card Index groups study material. |
| Reading | Follow changes to Wikipedia introductions and accept or dismiss related topics. StudyStep checks for missed updates at startup. |
| Citations | The study screen and Markdown export use the same [passage lookup](../lib/guide-export.ts). If a source is missing, StudyStep stops the export and explains why. |

## Testing the extracted Windows app

An Electron download failure interrupted my first packaging attempt, so I rebuilt with Electron 44.12.1 and verified the extracted files. In temporary Windows profiles, I worked with Codex to test duplicate imports, hint use and persistence after restart.

Topic discovery used saved responses. The [quote example](source-review.md) shows why I still read the passage behind an answer.

[Windows and Linux build results for `7513338`](https://github.com/seaboose/StudyStep/actions/runs/49742254216) · [Original Windows checks](https://github.com/seaboose/StudyStep/blob/d92416316ea158df189f84c0e5155697a4fcd210/docs/release-0.4.0.md#testing-the-extracted-windows-app)

## Learning outcomes remain untested

I haven’t tested a study session with my own coursework or measured whether the suggested activity helps a learner answer a new question without hints.
