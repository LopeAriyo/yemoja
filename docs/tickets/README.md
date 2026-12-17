# Tickets

Gaps left after the audit, in a suggested order. Each title says what will happen. Everything else the audit failed was fixed in this build.

## T-01

**Run the app on an iPhone and an Android phone, with VoiceOver and TalkBack, and fix what fails**

1. Go through all five tabs in Expo Go on each phone.
2. Set a reminder, add a task to the phone's calendar and share a report. These three only exist on a phone.
3. Repeat the main flows with the screen reader on, then with the largest text size.

Relates to: ALL-6. Do this first, because it can change any other ticket.

## T-02

**Record real audio on the Journal's voice screen, and delete it with the voice note**

1. Make a development build, because Expo Go has no speech recognition.
2. Record, upload and play back audio, with a size limit.
3. Turn the recording into text on the device where it can, and keep typing as the fallback.
4. Delete the file when the voice note goes or the session ends.

Relates to: JNL-3 and JNL-5. Needs T-07 for somewhere to store files.

## T-03

**Swap the device's reading voice for recorded sample voice notes**

1. Settle the voice guide, which is an open decision in the brief.
2. Record or generate one file per script card. Never copy a real person's voice.
3. Play the file, and keep the device's voice as the fallback.

Relates to: JNL-7.

## T-04

**Have a person review every Chat reply for safe messaging, and correct the wording**

1. List every reply from `apps/api/src/domain/chat.ts`.
2. Review the crisis, urgent, support, diagnosis and fertility replies first.
3. Add a test for each correction.

Relates to: CHT-4. Do this before anything is public.

## T-05

**Done. Add the other four personas**

Chloe, Sade, Joanne and Imani are in. Their replies are still part of T-04.

## T-06

**Add live AI mode behind a per-session limit, falling back to the scripted Chat**

1. Choose the provider, which is an open decision in the brief.
2. Keep the key on the server, and send only the persona's fictional data.
3. Stop at the limit or on any error, and say so in one line.
4. Keep the safety replies scripted, ahead of the model.

Relates to: CHT-5. Needs T-04 and T-07.

## T-07

**Host the API with Postgres, and put the web demo online**

1. Swap PGlite for a hosted Postgres. The schema and queries stay the same.
2. Rate limit by the visitor's address as the host reports it.
3. Set `EXPO_PUBLIC_API_URL` for the web build.

Relates to: every public slice. Needs Lope's sign-off, and T-04.

## T-08

**Add Maestro flows for the phone**

Type checks, lint, tests, browser journeys and the axe scan now run on every pull request. Only the phone flows are left.

Relates to: ALL-6 and the audit table.

## T-09

**Done. Add Storybook for the shared components**

## T-10

**Build the marketing site and write the case studies**

Relates to: the showcase slice. Needs T-07.

## T-11

**Done. Say PMOS everywhere, not PCOS**

The NHS now calls PCOS "polyendocrine metabolic ovarian syndrome (PMOS)". Lope chose PMOS on 15 December 2026. Chat still understands someone who types PCOS.
