# Voice logging

```mermaid
sequenceDiagram
  actor User
  participant App
  participant API
  participant DB as Postgres
  App->>API: GET /voice/scripts
  API-->>App: Try saying cards
  alt Uses a card
    User->>App: Listens, then Use this
  else Talks or types
    User->>App: Browser speech, keyboard microphone or typing
  end
  App->>API: POST /voice/drafts with the transcript
  API->>API: Match words to options
  API-->>App: Matched options and unmatched text
  Note over API,DB: Nothing has been saved yet
  User->>App: Corrects the options, then Save entry
  App->>API: POST /entries with the options and transcript
  API->>DB: Save the entry and its voice note
```
