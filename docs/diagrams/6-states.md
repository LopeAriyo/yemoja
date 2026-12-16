# Suggestion cards and Chat

## A suggestion card

```mermaid
stateDiagram-v2
  [*] --> Shown: Pattern found or task due
  Shown --> Snoozed: Later
  Snoozed --> Shown: After 3 days
  Shown --> Dismissed: Not now
  Shown --> Muted: Stop showing
  Muted --> Shown: Pattern unmuted in Insights
  Shown --> InChat: Acted on
  InChat --> Shown: Nothing saved
  InChat --> Gone: Smear test booked
  Shown --> Gone: No longer due
  Dismissed --> [*]
  Gone --> [*]
```

A dismissed pattern or plan card can come back next cycle, because its key includes the cycle's start date.

## A Chat flow

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Asking: Flow matched
  Idle --> Idle: Simple answer, or no match and choices offered
  Asking --> Asking: Answered, next question
  Asking --> Asking: Not understood, asked again
  Asking --> Review: Enough known
  Review --> Idle: Confirmed, tasks saved
  Review --> Idle: Turned down, nothing saved
  Asking --> Idle: Crisis or emergency, help shown
  Review --> Idle: Crisis or emergency, help shown
```
