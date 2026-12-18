# Calendar

## Finding a day

```mermaid
flowchart TB
  calendar(["Calendar"]) --> want{"What are they<br/>looking for?"}
  want -->|"A date"| month["Month<br/>Period<br/>or Mood"]
  want -->|"Logged"| past["Past entries<br/>and search"]
  want -->|"Due"| upcoming["Upcoming<br/>and search"]
  month --> day["Day drawer"]
  past --> day
  upcoming --> tick{"Is it done?"}
  tick -->|"Yes"| done["Tick it off"]
  tick -->|"No"| task["Open it, or<br/>get help<br/>in Chat"]
```

Help in Chat is there for a GP or gynaecology visit, and for a smear test that is not booked yet.

## Adding to a day

```mermaid
flowchart TB
  day(["Day drawer"]) --> what{"What do they<br/>want to add?"}
  what -->|"Period"| flow["Tap a flow<br/>It saves<br/>straight away"]
  what -->|"A plan"| form["Appointment<br/>or reminder"]
  what -->|"An entry"| how{"Write it<br/>or say it?"}
  how -->|"Write"| save
  how -->|"Say"| check["Check it<br/>Review what<br/>was matched"]
  form --> save["Save"]
  check --> save
  flow --> updated["Calendar updates"]
  save --> updated
  class check review
  classDef review fill:#ffffff,stroke:#28415a,stroke-width:3px
```

- A day in the future only offers an appointment or a medication reminder.
- A medication change is added in the same way as an appointment.
- Predictions move when a period changes.
- A logged period also has "Change this whole period", which opens its dates and every day in it.
