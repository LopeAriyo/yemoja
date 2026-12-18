# Chat

## Starting and replying

```mermaid
flowchart TB
  tab["Chat tab"] --> talk
  card["Card<br/>on Home"] --> talk
  task["Task on<br/>Calendar"] --> talk
  talk(["Conversation"]) --> safe{"Does it sound<br/>like a crisis or<br/>an emergency?"}
  safe -->|Yes| help["People to call"]
  safe -->|No| known{"Does Yemoja<br/>know the topic?"}
  known -->|"No"| choices["Choices to<br/>pick from"]
  known -->|"A question"| answer["A simple<br/>answer"]
  known -->|"A plan"| flow["One of<br/>four flows"]
```

A card or a task opens its own flow straight away. After an answer, or choices, the conversation carries on. When Yemoja does not know a topic it says so and does not guess.

## Planning and reviewing

```mermaid
flowchart TB
  flow{"Which flow?"}
  flow --> smear["Smear test<br/>Last test,<br/>best days"]
  flow --> prep["Appointment<br/>Which one,<br/>how far back"]
  flow --> pattern["Pattern<br/>What would<br/>help?"]
  flow --> plan["Period plan<br/>Ideas from<br/>their log"]
  smear --> check
  prep --> check
  pattern --> check
  plan --> check
  check["Check before I save<br/>Change the name or date"] --> ok{"Save it?"}
  ok -->|"Add to my calendar"| saved["Tasks on<br/>Calendar"]
  ok -->|"Don’t save anything"| none["Nothing is saved"]
  class check review
  classDef review fill:#ffffff,stroke:#28415a,stroke-width:3px
```

- The smear test flow drafts a message to copy. Nothing is ever sent.
- Appointment prep shows patterns and questions to ask, and saves a doctor report along with the task.
- A pattern can also lead to a recipe idea, or on to appointment prep.
- Leaving items out is only offered when there is more than one, as in the period plan.
