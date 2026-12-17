# System overview

```mermaid
flowchart LR
  phone["Expo app<br/>iPhone and Android"]
  web["Expo app<br/>web"]
  contract["packages/contract<br/>shapes and limits"]
  subgraph api["apps/api"]
    hono["Hono routes<br/>OpenAPI"]
    rules["Rules<br/>cycle, patterns, voice, chat, report"]
    content["Content<br/>personas, options, scripts, recipes"]
  end
  db[("Postgres<br/>PGlite for now")]
  device["Phone reminders,<br/>calendar and sharing"]
  phone -->|JSON| hono
  web -->|JSON| hono
  hono --> rules
  rules --> content
  hono -->|Drizzle| db
  phone --> device
  contract -.-> phone
  contract -.-> web
  contract -.-> hono
```
