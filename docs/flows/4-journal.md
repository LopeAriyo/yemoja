# Journal

## Choosing what to track

```mermaid
flowchart TB
  open(["Journal"]) --> any{"Any journals<br/>switched on?"}
  any -->|No| choose["What would you like<br/>to keep track of?<br/>Pick from ten"]
  choose -->|Next| mine
  any -->|Yes| mine["Morning and evening cards<br/>and Your journals"]
  mine -->|"Add or edit"| edit["Journals"]
  edit --> act{"Change what?"}
  act -->|"Which journals"| toggle["Add one, or archive it<br/>and keep its entries"]
  act -->|"What one shows"| options["Choose the options"]
  toggle --> mine
  options --> mine
```

## Writing an entry

```mermaid
flowchart TB
  mine(["Journal"]) --> start{"Where do<br/>they start?"}
  start -->|"A journal"| type["New entry<br/>Pick options, add notes"]
  start -->|"Morning or evening"| how{"Type it<br/>or say it?"}
  how -->|"Type"| type
  how -->|"Say"| say["Say it<br/>Talk, type or use<br/>a script card"]
  say -->|"Check what I heard"| check["Check it<br/>What matched<br/>and what did not"]
  check --> right{"Is it right?"}
  right -->|"Go back"| say
  right -->|"Correct it"| check
  right -->|"Save entry"| finish
  type -->|"Save"| finish["Well done<br/>Did writing this help?"]
  finish -->|"Finish"| back(["Back to Journal"])
  class check review
  classDef review fill:#ffffff,stroke:#28415a,stroke-width:3px
```

A typed entry has no separate review, because the form is already what will be saved. Saved entries are opened, changed and deleted from the day drawer.
