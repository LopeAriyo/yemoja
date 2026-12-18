# A request through the system

Someone logs cramps in the daily check-in. Saving and recalculating are two requests, because the app refetches after every change and the API works everything out each time it is asked.

```mermaid
sequenceDiagram
  actor User as Person
  participant App
  participant API
  participant DB as Postgres
  User->>App: Logs cramps
  App->>API: Save this check in
  API->>API: Validate it
  API->>DB: Store the entry
  API-->>App: Saved
  App->>API: Ask for Home again
  API->>DB: Load everything logged
  API->>API: Recalculate
  API-->>App: Home, worked out again
  App-->>User: Check in card says it is done
```

The check-in card changes every time. The suggestion cards only change when there is new evidence. A pattern is counted over full cycles, so a symptom logged today does not count until the next period starts.
