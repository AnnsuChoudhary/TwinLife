# Security Policy

TwinLife handles sensitive kinds of information by design. The current project
is an evolving prototype and has not been independently audited or certified for
clinical, regulatory, or production health-data use. Do not use it as a medical
record system or with real patient information unless you have independently
assessed the risks and deployment requirements.

## Reporting a vulnerability

Please do not disclose exploitable details in a public issue or pull request.
Use GitHub's **Report a vulnerability** option in the repository's Security
tab to submit a private report. Include affected versions/commit, impact, and
reproduction details that do not contain real user data.

If private vulnerability reporting is unavailable, contact the repository
maintainers privately through GitHub before sharing technical details.

## Supported versions

Security fixes are applied to the latest code on the default branch. There are
no versioned release support guarantees at this time.

## Safe handling requirements

- Never commit `.env`, Firebase service-account JSON, private keys, credentials,
  tokens, or real user records.
- Firebase web configuration is used in the browser and is not a substitute for
  server credentials. Restrict its use with Firebase Authentication, security
  rules, and appropriate Firebase project settings.
- Deploy Firestore and Storage rules and verify them in the Firebase Emulator
  Suite before storing user data.
- Do not treat local demo-mode storage as authenticated, secure, or backed up.
- Do not use TwinLife for emergencies, diagnosis, or treatment decisions.
- Contributors must use synthetic data for tests, screenshots, and examples.

## Scope and response

Reports about the application, its dependencies, authentication, data access, or
security rules are in scope. Maintainers will acknowledge reports when practical,
investigate, and coordinate a fix and disclosure with the reporter. No response
time or service-level guarantee is implied.
