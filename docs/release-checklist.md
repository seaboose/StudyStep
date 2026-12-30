# Release checklist

1. Work on a short `dev/<change>` branch. Keep the change focused and describe what you tested.
2. Review the staged files for local paths, credentials, editing-session material, private study data, model weights and generated dependencies. Keep required licences.
3. Update `package.json` for the new version. The desktop packager reads this value.
4. Run the type checker, build, tests and desktop smoke check. Wait for CI to pass and record any failures or skipped checks privately.
5. Package the reviewed source and extract the app. Check the version and checksums before you try a study session. Test model-assisted features separately with a real model.
6. Publish one current release with the actual publication date, concise notes and checksums. Preserve superseded releases and history in a verified private archive.
7. Check the download and documentation links. Leave published assets unchanged and continue development on a new branch.

## Release notes

```text
StudyStep <version> · <what changed>

<What happened before and what the shipped build now does.>
Download the Windows ZIP, extract it and open StudyStep.exe.
<How to try the change and any limitation that affects this task.>
```

Keep the build ID, test results and any use of fixtures in the pull request. Name the specific change in the commit subject. Check the hosting metadata as well as the files so workstation and editing-session details stay private.
