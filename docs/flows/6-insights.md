# Insights

## Exploring patterns

```mermaid
flowchart TB
  insights(["Insights"]) --> want{"What do they<br/>want to know?"}
  want -->|"How it went"| graph1["Cycle graph<br/>Drag to see<br/>any day"]
  want -->|"What links up"| link["Link card<br/>with its<br/>evidence"]
  want -->|"What repeats"| pattern["Pattern card<br/>with its<br/>evidence"]
  graph1 --> step["Look at<br/>earlier cycles"]
  link --> more["See it on the<br/>graph, or read<br/>the NHS page"]
  pattern --> useful{"Is it<br/>useful?"}
  useful -->|Yes| dates["Show the<br/>dates"]
  useful -->|No| mute["Mute it"]
```

Averages, flow, symptoms by phase, history and the summary of a cycle are on the same page to read. A muted pattern can be used again. Link cards only show when something lines up in at least 3 of the last 5 cycles.

## Making a report

```mermaid
flowchart TB
  insights(["For your doctor"]) --> range{"Which dates?"}
  range -->|"Ready made"| download["Download"]
  range -->|"Their own"| choose["Choose the dates<br/>and what to include"]
  choose -->|"Preview report"| preview["Preview<br/>Read it first"]
  preview --> right{"Is it right?"}
  right -->|"Change it"| choose
  right -->|"Share as a PDF"| pdf["PDF to take to<br/>an appointment"]
  download --> pdf
  class preview review
  classDef review fill:#ffffff,stroke:#28415a,stroke-width:3px
```

The ready made reports cover the last 6 months, 3 months or month. A report made with someone's own dates is saved and can be opened again or deleted. The ready made ones are not saved.
