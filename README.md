<div align="center">
  <img src="docs/images/twinlife-banner.svg" alt="TwinLife — your personal health workspace" width="100%">
  <br>
  <p><strong>A calmer place for your health story.</strong></p>
  <p>
    <a href="#-about-twinlife">About</a> ·
    <a href="#-features">Features</a> ·
    <a href="#-get-started">Get started</a> ·
    <a href="#-contributing">Contribute</a>
  </p>
</div>

<div align="center">

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/API-FastAPI-009688?logo=fastapi&logoColor=white)
![HTML5](https://img.shields.io/badge/Frontend-HTML5%20%2F%20CSS3%20%2F%20JavaScript-E34F26?logo=html5&logoColor=white)
![Firebase](https://img.shields.io/badge/Services-Firebase-FFCA28?logo=firebase&logoColor=222)
![License](https://img.shields.io/badge/License-MIT-2F855A.svg)
![Community](https://img.shields.io/badge/Community-Elite%20Coders%20Winter%20of%20Code%202027-7357C8)

</div>

> **Community:** TwinLife is participating in **Elite Coders Winter of Code 2027**. Contributors are welcome to explore the project, share ideas, and help improve it.

> **Health notice:** TwinLife is an open-source personal health information project. It is not a medical device, does not provide medical advice, and is not an emergency service. Do not rely on it for diagnosis, treatment, or urgent care.

## 👋 About TwinLife

Personal health details can end up scattered across documents, apps, and memory.
TwinLife is an ongoing project exploring a more organized way to keep personal
health information together: profile details, health records, daily routines,
and a timeline in one workspace.

The project is built with a small, approachable stack—plain HTML, CSS, and
JavaScript for the interface, FastAPI for serving the web app and configuration,
and Firebase services for authentication and user-owned data when configured.
The existing landing page introduces the project; the application pages provide
the working foundation contributors can continue to build on.

## ✨ Features

- **Personal workspace:** profile details and a health overview.
- **Health Twin:** record medical information such as medications, allergies,
  conditions, and health history.
- **Reports:** upload PDF and image files, categorize, preview, download, search,
  filter, and delete records.
- **Nutrition and fitness logs:** record meals and nutrients, steps, sleep,
  exercise, and water.
- **Health timeline:** view recorded activity in date order.
- **Emergency Hub:** keep user-maintained details together and print a summary.
- **Authentication:** Firebase email/password and Google sign-in, email
  verification, password reset, and protected application pages when Firebase
  is configured.
- **Responsive interface:** designed for desktop and mobile layouts.

### Current implementation notes

- Without Firebase web configuration, the app offers a **local demo mode**.
  Demo account and sample data stay in that browser and are not a secure,
  cross-device account.
- Firebase-backed authentication and data require your own Firebase project and
  the configuration described below.
- Some planned items—such as wearable connections, clinical integrations, and
  medical interpretation—are not implemented.
- Screenshots will be added when project maintainers have captured current,
  representative app screens. The banner above is an original project graphic,
  not a product screenshot.

## 🧰 Technology stack

| Area | Technology |
| --- | --- |
| User interface | HTML5, CSS3, modern JavaScript modules |
| Web server / API | Python, FastAPI, Uvicorn |
| Authentication | Firebase Authentication |
| User records | Cloud Firestore |
| Document storage | Firebase Storage |
| Access control | Firestore and Storage Security Rules |

## 🗂️ Project structure

```text
TwinLife/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml
│   │   └── feature_request.yml
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/
│   └── images/
│       └── twinlife-banner.svg
├── frontend/
│   ├── index.html                 # Public landing page
│   ├── api/
│   │   └── firebase-config.js     # Vercel Node Function for public Firebase web config
│   ├── login.html
│   ├── signup.html
│   ├── forgot-password.html
│   ├── dashboard.html
│   ├── health-twin.html
│   ├── reports.html
│   ├── nutrition.html
│   ├── fitness.html
│   ├── timeline.html
│   ├── emergency.html
│   ├── profile.html
│   ├── styles.css
│   ├── pages.css
│   └── js/
│       ├── app-core.js
│       ├── auth.js
│       ├── dashboard.js
│       ├── data-store.js
│       ├── firebase-auth.js
│       ├── firebase-config.js
│       ├── generic-page.js
│       ├── local-store.js
│       ├── profile.js
│       └── reports.js
├── main.py                        # FastAPI app and static file serving
├── firebase_setup.py              # Optional Firebase Admin initialization
├── firestore.rules
├── storage.rules
├── .env.example
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── README.md
└── SECURITY.md
```

## 🚀 Get started

### Requirements

- Python 3.10 or later
- pip
- A modern browser
- A Firebase project (optional for local demo mode; required for Firebase-backed
  sign-in and cloud persistence)

### Run locally

```bash
git clone https://github.com/AnnsuChoudhary/TwinLife.git
cd TwinLife

python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
python -m pip install fastapi uvicorn

cp .env.example .env             # Windows PowerShell: Copy-Item .env.example .env
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Open [http://localhost:8000](http://localhost:8000). The public landing page is
the home route. Choose **Create account** or **Log in** to enter the app. Without
Firebase settings, authentication is only a local demo.

### Deploy the frontend and Firebase auth to Vercel

TwinLife can be deployed to Vercel without running the FastAPI server. The
frontend is static HTML/CSS/JavaScript, Firebase Authentication and Firestore
operate from the browser, and a small Vercel Node Function at
`frontend/api/firebase-config.js` supplies the Firebase web configuration.
It is a Vercel serverless function, not an Express server.

1. Import `AnnsuChoudhary/TwinLife` into Vercel.
2. Set **Root Directory** to `frontend` and **Framework Preset** to **Other**.
   No build command or package install is required.
3. Add these environment variables in the Vercel project settings for each
   environment you plan to deploy:
   `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`,
   `FIREBASE_STORAGE_BUCKET`, `FIREBASE_MESSAGING_SENDER_ID`, and
   `FIREBASE_APP_ID`.
4. Deploy (or redeploy after adding/changing environment variables).
5. In Firebase Authentication's **Authorized domains**, add the assigned
   `*.vercel.app` hostname and any custom domain you connect.

The deployed root URL opens the landing page. Signup and login use Firebase
Authentication once the variables are set. Without them the site falls back to
local demo mode; that is not real account authentication or cloud persistence.
Keep Firestore and Storage rules deployed and tested before using real personal
information. Do not set `FIREBASE_CREDENTIALS` in the frontend project; the
browser features do not require a Firebase Admin service-account key.

### Configure Firebase

1. Create a Firebase project and register a **Web app**.
2. Copy `.env.example` to `.env` and set the Firebase web configuration values.
3. In Firebase Authentication, enable **Email/Password** and **Google** sign-in.
4. Create a Cloud Firestore database and a Firebase Storage bucket.
5. Deploy and verify `firestore.rules` and `storage.rules`.
6. Add your local development URL and, if deploying to Vercel, the Vercel
   hostname to Firebase Authentication's authorized domains.
7. For local FastAPI development, restart Uvicorn after changing `.env`.

The local FastAPI endpoint and Vercel Node Function `/api/firebase-config` serve
only the Firebase web app configuration needed by the browser. Firebase web API
keys identify the project; they are not service-account credentials. **Never put
service-account JSON, private keys, or other server credentials in frontend
files or commit them.**

`FIREBASE_CREDENTIALS` is an optional server-side Firebase Admin service-account
JSON value for future backend Admin SDK functionality. It is not needed for the
current browser-based Firebase operations. Keep it private and out of version
control.

### Firebase rules

The included rules scope each user's Firestore records and report files to their
Firebase Authentication UID. Review the rules for your deployment and test them
in the Firebase Emulator Suite before using real personal information.

If you have the Firebase CLI installed and configured, deploy with:

```bash
firebase deploy --only firestore:rules,storage
```

Do not treat example or local demo data as suitable for real medical records.

## 🖼️ Project visuals

The repository includes an original TwinLife banner at
[`docs/images/twinlife-banner.svg`](docs/images/twinlife-banner.svg). Product
screenshots are intentionally not represented by mockups; please capture the
current app before adding screenshots here.

## 🤝 Contributing

TwinLife welcomes thoughtful contributions from first-time and experienced
contributors, including participants in Elite Coders Winter of Code 2027.

1. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
2. Browse open issues or create one using the repository issue forms.
3. Fork the repo, create a focused branch, and make your change.
4. Test locally and open a pull request using the pull request template.

Please do not include real or identifiable health information in code, fixtures,
screenshots, issues, or pull requests. For security concerns, follow
[SECURITY.md](SECURITY.md) rather than filing a public issue.

## 🧭 Roadmap ideas

- Automated tests and Firebase Emulator Suite coverage
- Accessible keyboard and screen-reader refinements
- User data export and account deletion
- Wearable integrations, with explicit user consent
- Further localization and offline-friendly experiences

Roadmap ideas are not promises or currently available features. Suggestions and
well-scoped pull requests are welcome.

## 📄 License

TwinLife is distributed under the [MIT License](LICENSE).

---

<div align="center">
  Made with care by the TwinLife community · <a href="https://github.com/AnnsuChoudhary/TwinLife/issues">Questions and ideas</a>
</div>
