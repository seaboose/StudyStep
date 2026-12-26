# Checking a timing rule on saved drafts

The timing check flagged two drafts before the repair and confirmed all 12 afterward. Both captures used the same narrow family of questions, so I can’t generalize that result to other timing rules.

| Capture | Drafts | Confirmed | Flagged | Outside the rule |
| --- | ---: | ---: | ---: | ---: |
| Before repair | 11 | 4 | 2 | 5 |
| After repair | 12 | 12 | 0 | 0 |

To check a draft, the rule needs a passage that maps two states to their destinations and specifies when the route locks. It calculates the state at that event and checks the answer options. Other questions follow the ordinary review path.

After building, run `node scripts/shadow-timing.mjs PATH_TO_BUNDLE`. The command reads up to 100 drafts from a local bundle of at most 2 MB and prints aggregate counts. It makes no model calls and writes no study data.
