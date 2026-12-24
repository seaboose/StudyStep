# Release checklist

1. Work on a short `dev/<change>` branch. Keep the change focused and describe what you tested.
2. Review the staged files for local paths, credentials, editing-session material, private study data, model weights and generated dependencies. Keep required licences.
3. Update `package.json` for the new version. The desktop packager reads this value.
4. Run type checking, the build, tests and the desktop smoke check. Require CI to pass. Preserve failed results privately and list skipped checks.
5. Package the reviewed source. Extract the app and verify the version and checksums. Complete a manual study session. Test model-assisted behavior separately with a model.
6. Publish one current release with the actual publication date, concise notes and checksums. Preserve superseded releases and history in a verified private archive.
7. Check the download and documentation links. Leave published assets unchanged and continue development on a new branch.

## Release notes

```text
StudyStep <version> — <YYYY-MM-DD>

Download the Windows ZIP, extract it, and open StudyStep.exe.
Changes: <brief summary>.
Verified: <exact tests and build identity>.
Limits: <remaining gaps; distinguish fixtures from real-model testing>.
```

Use ordinary branch and commit names. Check the hosting metadata as well as the files so workstation and editing-session details stay private.
