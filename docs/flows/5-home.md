# Home

## Today

```mermaid
flowchart TB
  home(["Home"]) --> want{"What do they do?"}
  want -->|"Turn the wheel"| wheel["See any day<br/>of this cycle"]
  want -->|"Check in"| form["Check in<br/>Mood, energy,<br/>pain and a note"]
  want -->|"Use a card"| card["Suggestion<br/>card"]
  wheel -->|"Add or edit"| day["Day drawer"]
  form -->|"Save check in"| done["Daily check in<br/>is complete"]
```

The check-in is saved to the General journal. It has no separate review, because the form is already what will be saved.

## Using a suggestion card

```mermaid
flowchart TB
  card(["Suggestion card"]) --> useful{"Is it useful?"}
  useful -->|"Yes"| chat["Chat<br/>opens its flow"]
  useful -->|"Later"| later["Comes back<br/>in 3 days"]
  useful -->|"Not now or<br/>Stop showing"| gone["Leaves Home"]
  chat --> check["Check before I save"]
  check --> ok{"Save it?"}
  ok -->|"Yes"| task["Task on<br/>Calendar"]
  ok -->|"No"| none["Nothing<br/>is saved"]
  class check review
  classDef review fill:#ffffff,stroke:#28415a,stroke-width:3px
```

The review is part of Chat, and nothing is added to Calendar before it.
