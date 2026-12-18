# Captions

Draft copy for the case study. Each item has an SVG and a PNG with the same name in this folder.

A drawing that was too dense for a phone is in parts, and the number in the file name gives the order.

## Diagrams

### What each layer owns

![A chart from top to bottom. The design layer feeds the app. The app swaps requests and answers with the API, and the API reads and writes to Postgres. A shared types box points to both the app and the API.](diagram-system-overview.svg)

**File** `diagram-system-overview`

**Alt text** A chart from top to bottom. The design layer feeds the app. The app swaps requests and answers with the API, and the API reads and writes to Postgres. A shared types box points to both the app and the API.

The app decides how things look and the API decides what is true. Both follow the same shared types, so they always agree on the shape of the data.

### One symptom, start to finish

![A sequence between a person, the app, the API and Postgres. The person logs cramps, the API validates and stores it, and the app asks for Home again. The API loads everything, recalculates and sends Home back.](diagram-request.svg)

**File** `diagram-request`

**Alt text** A sequence between a person, the app, the API and Postgres. The person logs cramps, the API validates and stores it, and the app asks for Home again. The API loads everything, recalculates and sends Home back.

Saving a symptom and working out what it means are two steps. The app asks for Home again after each change, so what people see always comes from the latest data.

### How a request enters the API

![A chart of files. Two starting points, one for development and one for Netlify, lead to app.ts. It leads to the routes and the written content. The routes lead to the store and the rules, and the store leads to Postgres.](diagram-api-modules-1-entry.svg)

**File** `diagram-api-modules-1-entry`

**Alt text** A chart of files. Two starting points, one for development and one for Netlify, lead to app.ts. It leads to the routes and the written content. The routes lead to the store and the rules, and the store leads to Postgres.

The same API runs on a laptop and online, and only the starting point changes. The rules sit in their own folder, away from the routes and the database.

### API routes by tab

![Two columns joined by arrows. Calendar, Journal, Home, Chat and Insights are on the left. The services they use are on the right, such as voice matching, suggestions, chat flows and reports.](diagram-api-modules-2-tabs.svg)

**File** `diagram-api-modules-2-tabs`

**Alt text** Two columns joined by arrows. Calendar, Journal, Home, Chat and Insights are on the left. The services they use are on the right, such as voice matching, suggestions, chat flows and reports.

The API is organised the same way as the app, with one group of routes for each tab. Anyone who knows the app can find the code behind a screen.

### Everything belongs to a session

![A session table on the left joined to nine other tables, which are periods, entries, journals, change markers, tasks, conversations, reports, pattern mutes and suggestion states.](diagram-data-model-1-session.svg)

**File** `diagram-data-model-1-session`

**Alt text** A session table on the left joined to nine other tables, which are periods, entries, journals, change markers, tasks, conversations, reports, pattern mutes and suggestion states.

Each person who tries the demo gets their own copy of the data. They can change anything without affecting anyone else’s demo.

### Data for periods and entries

![Four tables with their fields. Periods have many period days. Entries have up to one voice note, which holds a transcript.](diagram-data-model-2-logging.svg)

**File** `diagram-data-model-2-logging`

**Alt text** Four tables with their fields. Periods have many period days. Entries have up to one voice note, which holds a transcript.

A period is stored day by day, so the flow can change from one day to the next. A voice note is kept as words beside the entry it created.

### Data for journals and changes

![Two tables with their fields. Journals hold which ones are active and which options are hidden. Change markers hold a date, a kind, an action and a name.](diagram-data-model-3-setup.svg)

**File** `diagram-data-model-3-setup`

**Alt text** Two tables with their fields. Journals hold which ones are active and which options are hidden. Change markers hold a date, a kind, an action and a name.

People choose which journals they keep and what each one shows. They can also mark when a medication or contraceptive changed.

### Data for Chat and tasks

![Three tables with their fields. Conversations have many messages, and can create many tasks.](diagram-data-model-4-chat-and-tasks.svg)

**File** `diagram-data-model-4-chat-and-tasks`

**Alt text** Three tables with their fields. Conversations have many messages, and can create many tasks.

A task made in Chat remembers the conversation it came from. Deleting the conversation keeps the task, so the reminder stays on the calendar.

### Data for cards and reports

![Three separate tables with their fields, which are pattern mutes, suggestion states and reports.](diagram-data-model-5-cards-and-reports.svg)

**File** `diagram-data-model-5-cards-and-reports`

**Alt text** Three separate tables with their fields, which are pattern mutes, suggestion states and reports.

Patterns and suggestion cards are worked out each time and never stored. Only the choice someone made about them is saved.

### From a pattern to a task

![A sequence between a person, the app, the API and Postgres. The API detects patterns and returns cards. The person taps Make a plan, reviews the ideas and confirms. Only then are the tasks saved to Calendar.](diagram-pattern-to-task.svg)

**File** `diagram-pattern-to-task`

**Alt text** A sequence between a person, the app, the API and Postgres. The API detects patterns and returns cards. The person taps Make a plan, reviews the ideas and confirms. Only then are the tasks saved to Calendar.

A pattern in the data becomes a plan someone can act on. No task is saved until they have checked it and said yes.

### From a voice note to an entry

![A sequence between a person, the app, the API and Postgres. The person talks, types or uses a script card. The API matches the words to symptoms. A note says nothing has been saved yet, then the person reviews and saves.](diagram-voice-log.svg)

**File** `diagram-voice-log`

**Alt text** A sequence between a person, the app, the API and Postgres. The person talks, types or uses a script card. The API matches the words to symptoms. A note says nothing has been saved yet, then the person reviews and saves.

People can say how they feel in their own words, and the app turns them into symptoms. They check every match before it is saved.

### The life of a suggestion card

![A state diagram. A card on Home can open in Chat and return, be snoozed for 3 days, be muted and used again, be turned off, be dismissed, or go when a smear test is booked.](diagram-states-1-suggestion-card.svg)

**File** `diagram-states-1-suggestion-card`

**Alt text** A state diagram. A card on Home can open in Chat and return, be snoozed for 3 days, be muted and used again, be turned off, be dismissed, or go when a smear test is booked.

People stay in control of what Home suggests. A card can wait, go away or lead into Chat, and a muted pattern can be brought back.

### The steps of a Chat flow

![A state diagram. A conversation moves from choices to a question and then to a review, or straight to a review for a period plan. From any step, a crisis or emergency leads to people to call.](diagram-states-2-chat.svg)

**File** `diagram-states-2-chat`

**Alt text** A state diagram. A conversation moves from choices to a question and then to a review, or straight to a review for a period plan. From any step, a crisis or emergency leads to people to call.

Chat follows set steps and asks for a review before any task is saved. Words about a crisis or an emergency are looked for first, at every step.

## User flows

### Picking a person to explore as

![A flowchart from opening the app to Home. Someone with a demo running goes straight to Home. Anyone else goes to Welcome, then Sign in, and picks one of nine people or an account they made before.](flow-persona-picker.svg)

**File** `flow-persona-picker`

**Alt text** A flowchart from opening the app to Home. Someone with a demo running goes straight to Home. Anyone else goes to Welcome, then Sign in, and picks one of nine people or an account they made before.

There is no email or password to set up. A visitor picks a person and lands on Home with six months of example data to explore.

### Signing up in three questions

![A flowchart with three questions on name and age, periods, and feelings before a period. A notice called Before you start follows. Going back returns to question three, and I understand opens Home.](flow-sign-up-quiz.svg)

**File** `flow-sign-up-quiz`

**Alt text** A flowchart with three questions on name and age, periods, and feelings before a period. A notice called Before you start follows. Going back returns to question three, and I understand opens Home.

Three short questions shape the example data around the person. They read what the demo is before anything is sent.

### Finding a day on Calendar

![A flowchart with three routes from Calendar. A date opens through the month, something logged through Past entries, and something due through Upcoming, where it can be ticked off or opened.](flow-calendar-1-finding-a-day.svg)

**File** `flow-calendar-1-finding-a-day`

**Alt text** A flowchart with three routes from Calendar. A date opens through the month, something logged through Past entries, and something due through Upcoming, where it can be ticked off or opened.

Calendar works for looking back and for looking ahead. People can browse by month or search for what they remember.

### Adding to a day

![A flowchart from the day drawer. A period flow saves straight away. An appointment or reminder has a form. An entry can be written, or said and then checked. They all update the calendar.](flow-calendar-2-adding-to-a-day.svg)

**File** `flow-calendar-2-adding-to-a-day`

**Alt text** A flowchart from the day drawer. A period flow saves straight away. An appointment or reminder has a form. An entry can be written, or said and then checked. They all update the calendar.

Logging a period takes one tap for each day. An entry made by voice has a review step, so nothing is guessed on the person’s behalf.

### Choosing what to track

![A flowchart. Someone with no journals picks from a list of ten. Everyone then sees their morning and evening cards and their journals, and can add or edit them.](flow-journal-1-choosing.svg)

**File** `flow-journal-1-choosing`

**Alt text** A flowchart. Someone with no journals picks from a list of ten. Everyone then sees their morning and evening cards and their journals, and can add or edit them.

People track only what matters to them. They can archive a journal later and its entries are kept.

### Writing or saying an entry

![A flowchart with two ways to make an entry. A typed entry saves from its form. A spoken one goes to a review of what matched and what did not, which can be corrected or changed before saving.](flow-journal-2-writing.svg)

**File** `flow-journal-2-writing`

**Alt text** A flowchart with two ways to make an entry. A typed entry saves from its form. A spoken one goes to a review of what matched and what did not, which can be corrected or changed before saving.

Both ways end in the same place and ask whether writing it down helped. The spoken way adds a review, because the app has had to interpret the words.

### What people do on Home

![A flowchart with three routes from Home. Turning the wheel shows any day of the cycle and opens the day drawer. The check in saves mood, energy, pain and a note. The last route is a suggestion card.](flow-home-1-today.svg)

**File** `flow-home-1-today`

**Alt text** A flowchart with three routes from Home. Turning the wheel shows any day of the cycle and opens the day drawer. The check in saves mood, energy, pain and a note. The last route is a suggestion card.

Home answers where someone is in their cycle and asks how they feel. The check in is short enough to do every day.

### Acting on a suggestion

![A flowchart from a suggestion card. A useful card opens Chat, then a review, then a task on Calendar or nothing. Later brings the card back in 3 days. Not now or Stop showing removes it from Home.](flow-home-2-suggestion-card.svg)

**File** `flow-home-2-suggestion-card`

**Alt text** A flowchart from a suggestion card. A useful card opens Chat, then a review, then a task on Calendar or nothing. Later brings the card back in 3 days. Not now or Stop showing removes it from Home.

Every suggestion can be turned down as easily as it can be used. Acting on one still leads to a review before it reaches the calendar.

### Exploring patterns in Insights

![A flowchart with three routes from Insights. The cycle graph shows any day and earlier cycles. A link card leads to the graph or the NHS. A pattern card can show its dates or be muted.](flow-insights-1-exploring.svg)

**File** `flow-insights-1-exploring`

**Alt text** A flowchart with three routes from Insights. The cycle graph shows any day and earlier cycles. A link card leads to the graph or the NHS. A pattern card can show its dates or be muted.

Insights shows the evidence behind what it says. People can see the dates a pattern came from and mute the ones that do not help.

### Making a report for a doctor

![A flowchart with two routes to a PDF. A ready made report downloads straight away. Someone can also choose their own dates and what to include, then read a preview and change it before sharing.](flow-insights-2-report.svg)

**File** `flow-insights-2-report`

**Alt text** A flowchart with two routes to a PDF. A ready made report downloads straight away. Someone can also choose their own dates and what to include, then read a preview and change it before sharing.

Months of notes become something to take to an appointment. People choose what goes in and read it before they share it.

### How Chat decides what to say

![A flowchart. A conversation starts from the Chat tab, a card or a task. A crisis or emergency leads to people to call. A known topic gets an answer or a flow, and an unknown one gets choices to pick from.](flow-chat-1-replying.svg)

**File** `flow-chat-1-replying`

**Alt text** A flowchart. A conversation starts from the Chat tab, a card or a task. A crisis or emergency leads to people to call. A known topic gets an answer or a flow, and an unknown one gets choices to pick from.

Chat checks for a crisis before it does anything else. When it does not know a topic it offers choices and does not guess.

### Four flows and one review

![A flowchart with four flows, which are smear test, appointment, pattern and period plan. All four lead to the same review, where someone adds the tasks to their calendar or saves nothing.](flow-chat-2-reviewing.svg)

**File** `flow-chat-2-reviewing`

**Alt text** A flowchart with four flows, which are smear test, appointment, pattern and period plan. All four lead to the same review, where someone adds the tasks to their calendar or saves nothing.

Each flow asks only what it needs and ends at the same review. People learn one way to check things and can always say no.

## Wireframes

### Home wireframe

![A greyscale phone screen. A greeting and the date sit above a large cycle wheel that reads Day 24. Below are a button to enter data, six moods to choose from and a heading for the suggestions.](wireframe-home.svg)

**File** `wireframe-home`

**Alt text** A greyscale phone screen. A greeting and the date sit above a large cycle wheel that reads Day 24. Below are a button to enter data, six moods to choose from and a heading for the suggestions.

Home opens on the one thing people come to check, which is where they are in their cycle. The daily check in and suggestions come after it.

### Calendar wireframe

![A greyscale phone screen. A switch between Period and Mood sits above a month of days, with predicted days shown as empty drops. Below are the next period date, a key and a search box.](wireframe-calendar.svg)

**File** `wireframe-calendar`

**Alt text** A greyscale phone screen. A switch between Period and Mood sits above a month of days, with predicted days shown as empty drops. Below are the next period date, a key and a search box.

One month shows what happened and what is expected. Logged period days show as filled drops, and predicted days show as empty ones.

### Day drawer wireframe

![A greyscale phone screen with a drawer open over Home. It shows the date and cycle day, four sizes of drop for period flow, and five round buttons for things to add to the day.](wireframe-day-drawer.svg)

**File** `wireframe-day-drawer`

**Alt text** A greyscale phone screen with a drawer open over Home. It shows the date and cycle day, four sizes of drop for period flow, and five round buttons for things to add to the day.

Everything about one day is in one place. It opens over the screen, so people do not lose where they were.

### Journal wireframe

![A greyscale phone screen. Two cards ask how you feel this morning and how your day was, each with a keyboard and a microphone button. Below are tiles for General, PMOS, and Add or edit.](wireframe-journal.svg)

**File** `wireframe-journal`

**Alt text** A greyscale phone screen. Two cards ask how you feel this morning and how your day was, each with a keyboard and a microphone button. Below are tiles for General, PMOS, and Add or edit.

A question is easier to answer than an empty page. Typing and talking have equal weight on both cards.

### Voice logging review wireframe

![A greyscale phone screen titled Check it. It shows what was said, the words that were not matched, and a mood picker with Sad selected. Save entry and Go back and change it are at the bottom.](wireframe-voice-review.svg)

**File** `wireframe-voice-review`

**Alt text** A greyscale phone screen titled Check it. It shows what was said, the words that were not matched, and a mood picker with Sad selected. Save entry and Go back and change it are at the bottom.

The app shows what it heard, what it picked up and what it could not match. Nothing is saved until the person agrees with it.

### Insights wireframe

![A greyscale phone screen. Three averages for cycle length, variation and period length are each marked as typical. Below them, rows of drops compare the flow of recent periods.](wireframe-insights.svg)

**File** `wireframe-insights`

**Alt text** A greyscale phone screen. Three averages for cycle length, variation and period length are each marked as typical. Below them, rows of drops compare the flow of recent periods.

Each number comes with what is typical, so it means something without any research. The flow of each period sits side by side to make changes easy to see.

### Chat wireframe

![A greyscale phone screen of a conversation about a smear test. It has a message to copy for the surgery, then a review headed Check before I save with a name and a date, and a box to type in.](wireframe-chat.svg)

**File** `wireframe-chat`

**Alt text** A greyscale phone screen of a conversation about a smear test. It has a message to copy for the surgery, then a review headed Check before I save with a name and a date, and a box to type in.

Chat does the first draft of a task people often put off. The review sits inside the conversation, so the name and date can be changed before saving.
