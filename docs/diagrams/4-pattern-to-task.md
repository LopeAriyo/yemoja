# From a pattern to a task

```mermaid
sequenceDiagram
  actor User
  participant App
  participant API
  participant DB as Postgres
  User->>App: Opens Home
  App->>API: GET /home
  API->>DB: Load the sandbox
  API->>API: Detect patterns, choose cards
  API-->>App: Cards with their evidence
  User->>App: Taps Make a plan
  App->>API: POST /conversations with the card's key
  API->>API: Start the matching flow
  API->>DB: Save the messages
  API-->>App: Messages and items to review
  Note over User,DB: No task has been saved yet
  User->>App: Edits, keeps some, confirms
  App->>API: POST /conversations/{id}/review
  API->>DB: Save the tasks with the conversation's id
  API-->>App: Done, with task cards
  App->>API: Refetch Home and Calendar
```
