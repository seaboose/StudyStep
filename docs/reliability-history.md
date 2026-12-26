# How practice corrections survive a study-set edit

Marking a topic confident after using a hint leaves the original attempt marked as assisted. Across all 100 replayed histories, StudyStep kept answers to unchanged questions and preserved the learner’s correction when the topic stayed the same.

The developer suite varied the outcome of each of two answers independently (five possibilities each), the learner’s assessment (two choices) and whether the topic changed. Each case went through import and editing, then serialization and workspace validation.

A separate package test restarted the app and ran another practice round. These checks tell me whether records survive an edit or a restart. I’d need new questions to measure learning.
