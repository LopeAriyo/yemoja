# Decisions

Choices made during the build, and why.

## Rules live on the server

The API works out predictions, patterns, cards, voice matching, Chat and reports. The app sends what someone did and shows what comes back. Any change makes the app refetch, because only the server knows what moved. One set of rules serves the phone, the web and the tests.

## Postgres runs inside the API for now

PGlite is Postgres compiled to run inside Node. It needs no Docker and no account, so `pnpm dev` works on a clean machine. The schema and queries are ordinary Drizzle and Postgres, so moving to a hosted database changes one file.

## Charts use react-native-svg, not Skia

The cycle wheel already uses it, and the charts are simple bars. Skia would add a large download to the web demo for no visible gain.

## Chat is scripted, and safety replies come first

Messages are matched by known words. Anything about a crisis or an emergency is checked before everything else, even halfway through another flow. With no match, Yemoja offers choices and does not guess.

## Voice works around Expo Go

Expo Go has no speech recognition. In a browser that supports it, people can talk. On a phone they use the microphone on their keyboard. Both end at the same transcript and the same review screen.

## A pattern's windows

"Before" is the 5 days before a period that really started. "During" is its first 5 days. "Middle" is 12 to 16 days before the next period. Predicted dates are never used as evidence.

## Irregular means a spread of more than 7 days

When the longest and shortest of the recent cycles differ by more than 7 days, the prediction is a range of start dates, from the shortest to the longest. The calendar marks one likely period, at the average cycle length and as long as the person’s periods usually are. Marking every possible day made it look like one period lasting weeks.

## Flat colour, in two modes

Light mode is dark blue on light blue, and dark mode swaps them. The app follows the device until someone picks a mode in Settings. Every colour has a role in `apps/mobile/src/theme/palette.js`, and nothing uses a gradient, shadow or colour outside it.

## A day is the unit of the Calendar

Tapping a date opens one drawer with everything from that day, whichever journal it came from. Past days and their search are put together by `domain/history.ts`, so the app never joins data itself. Search looks for every word typed, in notes, transcripts, tags, flow and the everyday words for a symptom, so “spots” finds acne.

The page shows one month, with the search and the list of past entries or upcoming reminders underneath. A continuous calendar was tried first, but it pushed the list out of reach. Every month still loads in one request, so changing month never waits.

## Four levels of flow

Light, medium, heavy and super heavy. The report counts both heavy levels as heavy days. Tracking a day just before a logged period moves that period’s start, and clearing its first or last day moves it back.

## Blood is a droplet, moods are the sea

Droplets grow as well as darken with the flow, so colour is never the only clue, and a predicted day is only an outline. They had faces for a while, but the faces were scary. The mood colours are Yemoja’s own, named after things in and around the sea. Every mood also has a different face, because thirteen colours are too many to tell apart.

## Three cycles ahead

The calendar marks the next three likely periods, spaced by the person’s average cycle. A late period moves to today and the others follow it. Only the first has a date or range in words, because the guess gets weaker each time.

## Nothing is logged twice

Journals leave out whatever the period tracker records, so there is no heavy bleeding or missed period in PMOS or Endometriosis. Spotting between periods is in the journals, because tracking it as a period would move every prediction.

## One list of categories, in a different order

Every journal has the everyday categories. A themed journal puts its own first, such as hair growth for PMOS. Categories fold away, and only the first two start open. One entry can then hold everything about a day without hopping between journals.

## Numbers are kept apart from choices

Sleep, basal body temperature and weight are saved in `entries.measures` by name, with a sensible range checked on the server. The plus and minus buttons start from the last number logged.

## Morning and evening

The Journal opens with two cards, side by side. Both are the inverse of the theme, dark blue in light mode and light blue in dark mode, with the sun and moon in the opposite blue. Either can be opened at any time, and shows when it has been logged. They save like any other entry, with a `moment`, and begin with the categories that suit the time of day.

## Insights says what is typical, not what is wrong

Average cycle and period lengths are marked typical when every one of the last six cycles falls in the NHS range. Variation is the gap between the shortest and longest, held against FIGO’s limit for the person’s age, because the NHS gives no figure. Under 18 and over 45 there is no agreed limit, so it gets no verdict. Not typical always comes with a line saying it is not a diagnosis.

The hormone lines are the textbook shape stretched to the person’s cycle, and the card says they are not a measurement. Ovulation is shown as an estimate and there is no fertile window, because a guess counted back from the next period should not be relied on to avoid or plan a pregnancy.

Moods are placed up or down the chart with a score held on the server (`domain/moods.ts`). The score itself is never shown. The headline only says mostly when more than half the logged days were.

Weight stays folded away until someone opens it.

## One graph for mood, hormones, period and energy

Mood is drawn over the hormones, with a droplet for each period day and a battery for each energy level along the bottom. Every part can be switched off. Moods and hormones share no scale, so the card says the hormone lines are the usual pattern and not a measurement. The mood line is softened between days (`lib/curve.ts`). The face and the words always give what was logged.

The links below it (`domain/connections.ts`) come only from what was logged. One needs the same thing in at least 3 of the last 5 cycles, the same bar as a pattern. A heavy period means 2 or more heavy days, which is this app’s own line and not a clinical one. Each says what it can be a sign of, names a GP and links to the NHS. It never says someone has PMS, PMDD or low iron.

## Reports are ready to download

The last 6, 3 and 1 months each have their own download, made on the spot and not saved. Choosing your own dates still previews and saves one. The seeded 6 month report is gone, because it looked like the only choice.

## Hannah starts without a journal

The brief kept General always on. It can now be switched off, and Hannah starts with no journal so the choice gets shown. Her check-ins and seeded entries still save to General.

## Icons are copied in, not installed

The app uses about 160 shapes from Material Design Icons (Apache 2.0). They live in `components/ui/glyphs.ts`, because an icon font would ship thousands. The period products, the bra and the faces are drawn for Yemoja.

## Signing up is real, and the data is not

Sign up asks for a name, an age and three things about someone's cycle. The server writes six months of example data from the answers, with the same rules as the nine people who come with the app. Before anything is sent, a screen says that this is a demo, that what someone enters is up to them, and that health worries belong with a professional. There is no email address or password. The answers stay on the device so the same account can be opened again, and everything on the server goes after a day. What to keep track of is chosen in the Journal, because it is part of using the app and not of joining it.

## The design system lives in Storybook

It reads the app's own colours, type styles and icons, so it can't fall behind what ships. It is arranged by atomic design and stops at templates. Pages are the app itself, and Storybook holds nobody's data. The code stays grouped by feature, because that is how it gets changed.

Type styles have names, such as `type-h2`, so a size, a weight and a line height are picked together and not one at a time.

## Three kinds of test

The API is tested over HTTP against a real database in memory, because that is where the rules are. Component tests render real routes and replace only the network. A few Playwright journeys run the built web app against the real API as an Android phone and an iPhone, with an accessibility scan of every tab in both modes. Storybook shows each shared piece by itself. Names such as `CAL-1` match the acceptance criteria in the [audit](../audit.md).

## Sessions

Each visitor gets their own copy of a persona for a day. The session id is the only key to it. Requests, request sizes and rows are all limited.
