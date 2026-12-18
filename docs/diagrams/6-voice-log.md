# Voice log

```mermaid
sequenceDiagram
  actor User as Person
  participant App
  participant API
  participant DB as Postgres
  User->>App: Talks, types or uses a script card
  App-->>User: Shows the transcript
  User->>App: Taps Check what I heard
  App->>API: Send the transcript
  API->>API: Match words to symptoms
  API-->>App: Matches, and what did not match
  Note over User,DB: Nothing has been saved yet
  User->>App: Reviews and corrects
  User->>App: Taps Save entry
  App->>API: Send the entry
  API->>API: Validate it
  API->>DB: Save entry and transcript
  API-->>App: Saved
```

Talking uses the browser's speech recognition, or the microphone on a phone's keyboard. The app keeps the words and not a recording. See [T-02](../tickets/README.md#t-02).
