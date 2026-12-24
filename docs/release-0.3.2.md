# StudyStep 0.3.2

The recovered build reproduced five generated JavaScript and CSS assets and seven compiled server modules byte for byte. The Windows ZIP contains the complete learner app without a study profile or model weights. Check the SHA-256 beside the download and keep all extracted files together.

You can import reading material and practice with questions and flashcards linked to the source. The study journal records effort. Existing focus data works with the Spark, Orbit and Constellation designs.

## Source provenance

Recovery used the public 0.3.1 baseline, shared interface source and the preserved 0.3.2 desktop app. The release predates the experimental learning agents.

The Electron entry point and server scripts matched the preserved app. The build includes Tailwind utilities explicitly so a clean checkout can reproduce the released stylesheet.

| Product asset | SHA-256 |
| --- | --- |
| `index-Bq9uu-Hj.js` | `86e00bb99f0b15b892214fe0bbcfee198ee084c2267986547d5b471f92ada19f` |
| `index-BxRKo9NB.css` | `5e1050f14db05eb7214eec6588e5b56a4d21217ab1b79530712798a4a4ef4f21` |

## Validation

| Check | Result |
| --- | --- |
| TypeScript and production build | Both passed. |
| Logic tests | 58 passed (11 core and 47 local workflow regression tests). |
| Desktop | Import, answer reveal and rating, focus pause, renderer isolation and persistence after restart passed. |
| Themes | Legacy focus data, design unlocks and timer navigation passed. Layouts passed at 1440, 820 and 700 pixels. |

The generation tests used controlled examples. This release check didn’t run a real model or measure the factual accuracy of generated study content.
