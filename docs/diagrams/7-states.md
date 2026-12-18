# Suggestion cards and Chat

## A suggestion card

```mermaid
stateDiagram-v2
  direction LR
  Shown: On Home
  Snoozed: Snoozed
  Chat: In Chat
  Muted: Pattern muted
  Off: Other card off
  Dismissed: Dismissed
  Gone: Not needed
  [*] --> Shown
  Shown --> Snoozed: Later
  Snoozed --> Shown: After 3 days
  Shown --> Chat: Act on it
  Chat --> Shown: Go back
  Shown --> Muted: Stop showing
  Muted --> Shown: Use this again
  Shown --> Off: Stop showing
  Shown --> Dismissed: Not now
  Shown --> Gone: Smear test booked
```

- A card also goes when it stops being timely, such as once the appointment has passed.
- A dismissed pattern or plan card can come back next cycle, because its key includes the cycle's start date.
- Only a smear test card goes once its result is saved. The plan, appointment and pattern cards stay on Home.
- "Stop showing" mutes the pattern behind a pattern card, and "Use this again" in Insights brings it back. Any other card stays off for the rest of the demo.

## A Chat flow

```mermaid
stateDiagram-v2
  direction TB
  Help: People to call
  state "In a conversation" as Flow {
    direction TB
    Menu: Choices on offer
    Asking: Asking a question
    Review: Check before I save
    [*] --> Menu
    Menu --> Asking: Flow matched
    Menu --> Review: Period plan
    Asking --> Asking: Next question
    Asking --> Review: Enough known
    Review --> Menu: Saved or dropped
  }
  Flow --> Help: Crisis or emergency
```

- A card on Home or a task on Calendar starts its flow straight away.
- Nothing is saved to Calendar before the review is confirmed. Turning it down, or typing something else, drops it.
- A message that is not understood gets the same question again, or the choices when there is no question open.
- Words about a crisis or an emergency are checked before anything else, whichever step the flow is on. A new message after that starts again from the choices.
- A message that matches another flow or question moves on to it.
