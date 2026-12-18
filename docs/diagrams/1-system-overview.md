# System overview

What each layer owns. If changing something changes the answer, it belongs to the API. If it only changes how the answer is shown, it belongs to the app.

```mermaid
flowchart TB
  subgraph design["Design layer"]
    look["How it looks and speaks<br/>Colours, type, icons and<br/>components, in Storybook"]
  end
  subgraph app["App, built with Expo"]
    screens["Screens, forms and charts<br/>Microphone, reminders<br/>and sharing"]
  end
  subgraph shared["Shared types"]
    contract["Shapes and limits<br/>both sides follow"]
  end
  subgraph api["API, built with Hono"]
    rules["Every rule<br/>Cycles, patterns, cards,<br/>voice matching, Chat<br/>and reports"]
  end
  db[("Postgres<br/>A separate copy of the<br/>data for each session")]
  look --> screens
  screens -->|"Requests<br/>and answers"| rules
  contract -.-> screens
  contract -.-> rules
  rules --> db
```

- The design layer lives in `apps/mobile`, in `src/theme`, `src/components` and `design-system`.
- Reminders and the device's calendar are only on a phone. The web app goes without them and downloads a report instead of sharing it.
- Online, the API is one Netlify Function and the data is in Netlify's hosted Postgres. In development and tests, PGlite runs Postgres inside the API.
