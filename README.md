<h1 align="center">Yemoja</h1>
<p align="center">A period and cycle tracker for iPhone, Android and the web.</p>

<p align="center">
  <img src="docs/screenshots/home.png" alt="Home, with the cycle wheel" width="18%" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/calendar.png" alt="Calendar, with period days and predictions" width="18%" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/journal.png" alt="Journal, with a choice of what to keep track of" width="18%" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/insights.png" alt="Insights, with mood, hormones, period and energy on one graph" width="18%" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/chat.png" alt="Chat, helping to book a smear test" width="18%" />
</p>

> This is a portfolio demo. It starts with example data, and nothing in it is medical advice.

## Getting started

### Prerequisites

- Node.js 22
- pnpm 9
- [Expo Go](https://expo.dev/go) to run it on a phone

### Installing

```bash
git clone https://github.com/LopeAriyo/yemoja.git
cd yemoja
pnpm install
```

### Running

```bash
pnpm dev
```

This starts the API on port 8787, then Expo. Scan the QR code with your phone, or press `w` for the web. Your phone and computer need to be on the same Wi-Fi.

No email or password is needed. Sign up with a quick quiz, or sign in as one of nine people. Everything is deleted after a day.

### Testing

You can run the tests with:

#### Unit and Component

```bash
pnpm test
```

The API tests use a real database in memory. Many tests are named after the acceptance criterion they cover, such as `INS-1`.

#### End to End

```bash
pnpm --filter @yemoja/mobile exec playwright install chromium webkit
pnpm test:e2e
```

#### Component Building

```bash
pnpm storybook
```

The design system is in Storybook and follows atomic design, from colours and type styles up to empty screen templates.

## Project

### Overview

Yemoja began as a React web app. This version is rebuilt for phones and keeps the original look, with the cycle wheel still at its heart.

It is made for people whose cycles don't fit the textbook, including those with PMOS and endometriosis. The aim is to turn scattered symptoms into something useful at an appointment.

### Approach

Yemoja started out as a web app I built in 2020. I've decided to rebuild it for phones and have approached it as if I were to follow the steps someone would take from signing up to sitting down with their doctor.

#### The Happy Path

1. Sign Up or Sign In:

- Ask three quick questions about the user and their cycle
- Let user know that this is a demo and not medical advice
- Generate six months of example data based on their answers
- Or allow user to select from nine personas I've already made
- Direct user to the home page

2. Home:

- Render the cycle wheel and allow user to move through each day of their cycle
- Allow user to log how they're feeling
- Show suggestions based on what they've logged

3. Calendar:

- Allow user to log their period and flow
- Predict the next three periods and mark them on the calendar
- Show health tasks like appointments and smear tests

4. Journal:

- Render a morning and a night check-in
- Allow user to add journals for conditions like PMOS and endometriosis
- Take a voice note, match it to symptoms and ask user to check them before saving

5. Insights:

- Render mood, hormones, period and energy on one graph
- Look for patterns across cycles and show the dates behind each one
- Generate a PDF report for user to take to their doctor

6. Chat:

- Help user to plan for their next period, book a smear test or prepare for an appointment
- Ask user to confirm before anything is saved to their calendar

#### The Rules

While building the app I thought about the following things and wanted them to be true on every page

- All calculations happen in the API so the phone and the web always show the same thing
- The app and the API share the same Zod schemas so the types can't drift apart
- A pattern is only shown if it happened in at least 3 of the last 5 cycles
- The app never diagnoses. It says what something could be a sign of, links to the NHS and suggests speaking to a GP
- The wheel and graph work with touch, keyboard and screen reader labels

I've written down why I made these choices in [decisions](docs/decisions/README.md) and where the health information comes from in [clinical sources](docs/clinical-sources.md).

### Technologies

| Part    | Built with                                                                          |
| ------- | ----------------------------------------------------------------------------------- |
| App     | Expo, React Native, Expo Router, TypeScript, NativeWind, Reanimated, TanStack Query |
| API     | Hono, Zod, Drizzle, PGlite (Postgres without a server), PDFKit                      |
| Tests   | Vitest, Jest, React Native Testing Library, Playwright, axe                         |
| UI      | Storybook                                                                           |
| Tooling | pnpm, Turborepo, ESLint, Prettier, Husky, lint-staged, commitlint, GitHub Actions   |

### Structure

```bash
.
├── apps
│   ├── api                 # Every rule, and the data
│   │   ├── src/content     # People, symptoms, voice scripts and Chat recipes
│   │   ├── src/domain      # Cycles, patterns, insights, Chat and reports
│   │   ├── src/routes      # One file for each tab
│   │   └── test            # One file for each feature
│   └── mobile              # The Expo app
│       ├── .storybook
│       ├── design-system   # Colours, type, icons, navigation and templates in Storybook
│       ├── e2e             # Browser journeys and accessibility scans
│       ├── test            # Component tests
│       └── src             # With stories beside the components
│           ├── app         # Screens, by route
│           ├── components  # Grouped by tab, with shared pieces in ui
│           ├── lib         # Data fetching and helpers
│           └── theme       # Light and dark colours, and type styles
├── packages
│   └── contract            # Schemas shared by the app and the API
└── docs                    # Decisions, diagrams and clinical sources
```

The [diagrams](docs/diagrams/README.md) show how the parts fit together.

### Known limits

- Voice notes are typed or read from sample scripts. Recording real audio needs a development build.
- Chat follows scripts and does not use live AI.
- It has not been reviewed by a clinician.
- It has been checked in a browser and by automated accessibility scans, but not yet with a screen reader on a phone.

## Licence

[MIT](LICENSE)

## Author

### <p align="center">Designed and built by Lopè Ariyo</p>

<p align="center">
  <a href="https://portfolio.lopeariyo.com">
    <img alt="Lopè Ariyo logo" src="docs/logo.png" width="120" />
  </a>
</p>

<p align="center">
  <a href="https://portfolio.lopeariyo.com"><img alt="Portfolio" src="docs/icons/web.svg" width="28" /></a>
  &nbsp;&nbsp;
  <a href="mailto:lopeariyo@gmail.com"><img alt="Email" src="docs/icons/email.svg" width="28" /></a>
</p>
