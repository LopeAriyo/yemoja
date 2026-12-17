# Data model

Everything belongs to a session, and goes when the session does.

```mermaid
erDiagram
  SESSIONS ||--o{ PERIODS : has
  PERIODS ||--o{ PERIOD_DAYS : has
  SESSIONS ||--o{ JOURNALS : has
  SESSIONS ||--o{ ENTRIES : has
  ENTRIES ||--o| VOICE_NOTES : has
  SESSIONS ||--o{ TASKS : has
  SESSIONS ||--o{ CHANGE_MARKERS : has
  SESSIONS ||--o{ PATTERN_MUTES : has
  SESSIONS ||--o{ SUGGESTION_STATES : has
  SESSIONS ||--o{ REPORTS : has
  SESSIONS ||--o{ CONVERSATIONS : has
  CONVERSATIONS ||--o{ MESSAGES : has
  CONVERSATIONS |o--o{ TASKS : created

  SESSIONS {
    text id PK
    text persona_id
    text timezone
    timestamptz expires_at
  }
  PERIODS {
    text id PK
    text session_id FK
    date start_date
    date end_date "empty while it is going"
  }
  PERIOD_DAYS {
    text period_id FK
    date date
    text flow
    jsonb collections
    boolean clots
  }
  JOURNALS {
    text session_id FK
    text template_id
    boolean is_active
    jsonb hidden_options
  }
  ENTRIES {
    text id PK
    text session_id FK
    date date
    text journal_id
    jsonb selections
    jsonb measures "sleep_hours, temperature and weight"
    text moment "morning or evening, empty for the rest"
    text note
    text helpful "no, a_little or yes, empty until answered"
    timestamptz created_at
  }
  VOICE_NOTES {
    text entry_id FK
    text transcript
    text script_id "empty when it was not a card"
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
    text conversation_id FK "empty when made by hand"
  }
  CHANGE_MARKERS {
    text id PK
    text session_id FK
    date date
    text kind
    text action
    text name
  }
  PATTERN_MUTES {
    text session_id FK
    text pattern_key
  }
  SUGGESTION_STATES {
    text session_id FK
    text key
    text state
    date until
  }
  REPORTS {
    text id PK
    text session_id FK
    date from_date
    date to_date
    jsonb sections
  }
  CONVERSATIONS {
    text id PK
    text session_id FK
    text title
    jsonb state "where the flow is up to"
  }
  MESSAGES {
    text id PK
    text conversation_id FK
    integer position
    text from
    text text
    jsonb card
  }
```
