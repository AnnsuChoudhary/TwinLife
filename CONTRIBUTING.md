# Contributing to TwinLife

Thanks for your interest in contributing! TwinLife is an ongoing open-source
project participating in Elite Coders Winter of Code 2027. Contributions of
different sizes are welcome, from documentation fixes to tested features.

## Before you start

- Read the [Code of Conduct](CODE_OF_CONDUCT.md).
- For substantial changes, open an issue first to discuss scope and approach.
- Check existing issues and pull requests to avoid duplicate work.
- Never use real or identifiable health information in examples, tests,
  screenshots, issues, or pull requests.

## Development setup

Requirements: Python 3.10+, pip, and optionally a Firebase project.

```bash
git clone https://github.com/AnnsuChoudhary/TwinLife.git
cd TwinLife
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
python -m pip install fastapi uvicorn
cp .env.example .env
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Visit `http://localhost:8000`. The app can be explored in local demo mode. For
Firebase-backed authentication or persistence, configure your own Firebase
project using the README instructions. Never commit `.env` or service-account
credentials.

## Making a change

1. Fork the repository and create a branch from the default branch:
   `git switch -c type/short-description` (for example,
   `fix/mobile-navigation`).
2. Keep the change focused and follow existing HTML, CSS, JavaScript, and Python
   patterns.
3. Update relevant documentation when behavior or setup changes.
4. Test the affected flow, including a mobile viewport where relevant.
5. Review your diff for secrets, personal data, generated files, and unrelated
   changes.
6. Open a pull request and complete the repository template.

## Validation checklist

- Python syntax: `python -m compileall -q main.py firebase_setup.py`
- JavaScript syntax: `node --check frontend/js/<changed-file>.js`
- Run the app and check the affected page and related navigation.
- If Firebase behavior changes, test with Firebase Emulator Suite rules and
  representative test accounts where feasible.

Report the checks you ran and any checks you could not run in your pull request.

## Pull requests

- Use a descriptive title and explain the user-visible change.
- Link relevant issues with closing keywords when appropriate (for example,
  `Closes #123`).
- Include screenshots for visual changes, using only synthetic data.
- Call out Firebase setup or rules changes explicitly.
- Keep each pull request reviewable; split unrelated changes.

## Issues and questions

Use the issue forms for bug reports and feature requests. Do not put credentials,
private security details, or personal health records in a public issue. See
[SECURITY.md](SECURITY.md) for private vulnerability reporting.

## Community

All contributors are expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
Thank you for helping make TwinLife more useful, clear, and responsible.
