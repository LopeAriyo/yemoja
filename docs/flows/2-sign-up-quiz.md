# Sign up quiz

```mermaid
flowchart TB
  welcome(["Welcome"]) -->|"Sign Up"| q1["Question 1<br/>Name and age"]
  q1 -->|Next| q2["Question 2<br/>When periods come<br/>and how heavy they are"]
  q2 -->|Next| q3["Question 3<br/>Up to 3 feelings<br/>before a period"]
  q3 -->|"Create account"| notice["Before you start<br/>A demo, what you share,<br/>not medical advice"]
  notice --> agree{"Happy to<br/>go ahead?"}
  agree -->|"Back"| q3
  agree -->|"I understand"| home["Home<br/>with six months of<br/>example data"]
  class notice review
  classDef review fill:#ffffff,stroke:#28415a,stroke-width:3px
```

Every question has to be answered before Next works, and Back returns to the one before. Nothing is sent until someone taps "I understand".
