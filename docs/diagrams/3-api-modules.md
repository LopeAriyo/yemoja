# API modules

## How a request gets in

```mermaid
flowchart TB
  local["server.ts<br/>In development"] --> app
  hosted["functions/api.ts<br/>On Netlify"] --> app
  app["app.ts<br/>Sign in, sessions, limits, errors"] --> tabs["routes<br/>One file for each tab"]
  app --> people["content<br/>Personas and the quiz"]
  tabs --> store["store.ts<br/>Loads a session, saves entries"]
  tabs --> services["domain<br/>The rules"]
  store --> services
  store --> db[("Postgres")]
```

The routes also write to the database directly. `store.ts` gathers everything in a session into one dossier, and the rules read that.

## Routes by tab, and the services behind them

```mermaid
flowchart LR
  subgraph tabs["Routes by tab"]
    calendar["Calendar<br/>Periods, tasks,<br/>changes, history"]
    journal["Journal<br/>Journals, entries,<br/>voice drafts"]
    home["Home<br/>Today, check in,<br/>suggestion cards"]
    chat["Chat<br/>Conversations,<br/>replies, review"]
    insights["Insights<br/>Trends, patterns,<br/>reports"]
  end
  subgraph services["Services"]
    s2["Cycle, moods<br/>and history"]
    s3["Voice matching<br/>and entry checks"]
    s1["Suggestions"]
    s5["Chat flows"]
    s4["Cycle, links,<br/>trends and report"]
  end
  calendar --> s2
  journal --> s3
  home --> s3
  home --> s1
  chat --> s1
  chat --> s5
  insights --> s4
```

Every tab also reads the cycle and the patterns, which `store.ts` works out when it loads a session. Muting a pattern is an Insights action whose route sits in `routes/home.ts`.
