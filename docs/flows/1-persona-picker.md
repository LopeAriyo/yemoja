# Persona picker

```mermaid
flowchart TB
  open(["Opens Yemoja"]) --> running{"Is a demo<br/>still running?"}
  running -->|Yes| home
  running -->|No| welcome["Welcome"]
  welcome -->|"Sign In"| signin["Sign in<br/>Choose who to continue as"]
  signin --> own{"Signed up on<br/>this device before?"}
  own -->|Yes| accounts["Your accounts<br/>and People to explore"]
  own -->|No| people["Nine people<br/>to explore"]
  accounts --> pick["Continue as<br/>one of them"]
  people --> pick
  pick --> home["Home<br/>with six months of data"]
  home -->|"Account, then Sign Out"| welcome
```

There is no review step, because nothing is entered. Each choice starts a new copy of that person's data, so signing out and back in also resets it.
