# StudyStep 0.3.2 · A study journal and three focus designs

The new study journal records your effort, and you can switch between Spark, Orbit and Constellation without losing your focus progress.

Check the SHA-256 beside the [Windows download](https://github.com/seaboose/StudyStep/releases/tag/v0.3.2), extract the entire ZIP and open `StudyStep.exe`. Import a reading to practice with questions and flashcards linked to the source. The unsigned app ships without a study profile or model weights.

Because the generation tests used controlled examples, they didn’t measure the accuracy of a live model’s answers.

## Source provenance

The recovered source combines the public 0.3.1 baseline, shared interface source and the preserved 0.3.2 desktop app. This release predates the experimental learning agents.

The build includes Tailwind utilities explicitly so a clean checkout can reproduce the released stylesheet.

<details>
<summary>Compare the recovered files and asset hashes</summary>

The Electron entry point and server scripts matched the preserved app. The recovered build reproduced five generated JavaScript and CSS assets and seven compiled server modules byte for byte.

| Product asset | SHA-256 |
| --- | --- |
| `index-Bq9uu-Hj.js` | `86e00bb99f0b15b892214fe0bbcfee198ee084c2267986547d5b471f92ada19f` |
| `index-BxRKo9NB.css` | `5e1050f14db05eb7214eec6588e5b56a4d21217ab1b79530712798a4a4ef4f21` |

</details>

## Validation

<details>
<summary>Windows build and test results</summary>

| Check | Result |
| --- | --- |
| TypeScript and production build | Both passed. |
| Logic tests | 58 passed (11 core and 47 local workflow regression tests). |
| Desktop | Import, answer reveal and rating, focus pause, renderer isolation and persistence after restart passed. |
| Themes | Legacy focus data, design unlocks and timer navigation passed. Layouts passed at 1440, 820 and 700 pixels. |

</details>
