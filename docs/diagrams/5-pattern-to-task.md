# From a pattern to a task

```mermaid
sequenceDiagram
  actor User as Person
  participant App
  participant API
  participant DB as Postgres
  User->>App: Opens Home
  App->>API: Ask for Home
  API->>DB: Load everything logged
  API->>API: Detect patterns
  API-->>App: Cards with evidence
  User->>App: Taps Make a plan
  App->>API: Start a Chat
  API->>API: Build the plan
  API-->>App: Ideas to review
  Note over User,DB: No task has been saved yet
  User->>App: Edits and confirms
  App->>API: Send the review
  API->>DB: Save the tasks
  API-->>App: Done, with the tasks
  App-->>User: Tasks are on Calendar, marked From Chat
```

A pattern card works the same way, with a question before the review. The card stays on Home after the tasks are saved.
