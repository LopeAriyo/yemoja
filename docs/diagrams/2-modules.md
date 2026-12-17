# API modules

```mermaid
flowchart TD
  server["server.ts"] --> app["app.ts<br/>sessions, limits, errors"]
  app --> home["routes/home"] & calendar["routes/calendar"] & journal["routes/journal"] & insights["routes/insights"] & chat["routes/chat"]
  home & calendar & journal & insights & chat --> store["store.ts<br/>loads one sandbox as a dossier"]
  store --> db["db/schema"]
  store --> cycle["domain/cycle"] & patterns["domain/patterns"] & seed["domain/seed"]
  home --> suggestions["domain/suggestions"]
  chat --> suggestions
  chat --> flows["domain/chat"]
  flows --> suggestions
  calendar --> history["domain/history"]
  history --> options
  journal --> voice["domain/voice"]
  insights --> report["domain/report"]
  patterns --> options["content/options"]
  voice --> options
  seed --> personas["content/personas"]
```
