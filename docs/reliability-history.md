# How practice corrections survive a study-set edit

All 100 replayed histories retained the expected answers and topic assessments after an edit. The app keeps answers to unchanged questions and retains a learner’s correction when the topic stays the same. Marking a topic confident after using a hint leaves the original attempt marked as assisted.

The developer suite varied the outcome of each of two answers independently (five possibilities each), the learner’s assessment (two choices) and whether the topic changed. Each case went through import and editing, then serialization and workspace validation.

A separate package test restarted the app and ran another practice round. These checks cover record integrity. Measuring learning would require new questions.
