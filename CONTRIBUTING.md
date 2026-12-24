# Contributing

Every change must preserve access to the source passages and the option to study without a model. A learner’s own rating records their assessment. It cannot establish mastery.

1. Use Node.js 24 and the locked pnpm version. Follow the [development guide](docs/development.md) to install dependencies and build the app.
2. Add a focused test for any change in behavior, including the failure and recovery paths.
3. For interface changes, check keyboard access, narrow windows and reduced motion. Complete a session from import through practice.
4. Run the checks in the guide and describe what you verified when you submit the change.

Keep real course documents and saved study data out of the repository. Never commit credentials or model weights.
