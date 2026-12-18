# Data model

Everything belongs to a session, and is deleted with it. Patterns, predictions and suggestion cards are worked out on every read, so they have no table. Only what someone did with them is stored.

## Everything in a session

```mermaid
erDiagram
  direction LR
  SESSIONS ||--o{ PERIODS : ""
  SESSIONS ||--o{ ENTRIES : ""
  SESSIONS ||--o{ JOURNALS : ""
  SESSIONS ||--o{ CHANGE_MARKERS : ""
  SESSIONS ||--o{ TASKS : ""
  SESSIONS ||--o{ CONVERSATIONS : ""
  SESSIONS ||--o{ REPORTS : ""
  SESSIONS ||--o{ PATTERN_MUTES : ""
  SESSIONS ||--o{ SUGGESTION_STATES : ""

  SESSIONS {
    text id PK
    jsonb persona
    text timezone
    timestamptz expires_at
  }
```

`persona` holds the whole person, because someone made in the quiz exists nowhere else.

## What someone logs

```mermaid
erDiagram
  direction TB
  PERIODS ||--o{ PERIOD_DAYS : has
  ENTRIES ||--o| VOICE_NOTES : has

  PERIODS {
    text id PK
    text session_id FK
    date start_date
    date end_date
  }
  PERIOD_DAYS {
    text period_id PK, FK
    date date PK
    text flow
    jsonb collections
    boolean clots
  }
  ENTRIES {
    text id PK
    text session_id FK
    date date
    text journal_id
    jsonb selections
    jsonb measures
    text moment
    text note
    text helpful
    timestamptz created_at
  }
  VOICE_NOTES {
    text entry_id PK, FK
    text transcript
    text script_id
  }
```

- `end_date` is empty while a period is still going.
- `moment` is morning or evening, and empty for the rest.
- `helpful` is the answer to "Did writing this help?", and empty until then.
- `script_id` is empty when the words did not come from a script card.

## What someone sets up

```mermaid
erDiagram
  direction LR

  JOURNALS {
    text session_id PK, FK
    text template_id PK
    boolean is_active
    jsonb hidden_options
  }
  CHANGE_MARKERS {
    text id PK
    text session_id FK
    date date
    text kind
    text action
    text name
  }
```

A change marker is a medication or contraceptive that was started, stopped or changed.

## Chat and tasks

```mermaid
erDiagram
  direction TB
  CONVERSATIONS ||--o{ MESSAGES : has
  CONVERSATIONS |o--o{ TASKS : created

  CONVERSATIONS {
    text id PK
    text session_id FK
    text title
    date date
    jsonb state
    timestamptz updated_at
  }
  MESSAGES {
    text id PK
    text conversation_id FK
    integer position
    text from
    text text
    jsonb card
  }
  TASKS {
    text id PK
    text session_id FK
    text type
    text title
    date due_date
    text recurrence
    text status
    text notes
    text conversation_id FK
  }
```

- `conversation_id` on a task is empty when it was added by hand, or when its conversation has been deleted.
- `state` on a conversation is where the flow is up to.

## Cards and reports

```mermaid
erDiagram
  direction LR

  PATTERN_MUTES {
    text session_id PK, FK
    text pattern_key PK
  }
  SUGGESTION_STATES {
    text session_id PK, FK
    text key PK
    text state
    date until
  }
  REPORTS {
    text id PK
    text session_id FK
    date from_date
    date to_date
    jsonb sections
    timestamptz created_at
  }
```
