import type { VoiceScript } from '@yemoja/contract';

/** The "Try saying" cards. Each can also be played as a sample voice note. */
export const SCRIPTS: VoiceScript[] = [
  {
    id: 'general-1',
    journalId: 'general',
    text: 'I’m feeling low today with bad cramps, and I barely slept. My sister rang, which helped.',
  },
  {
    id: 'general-2',
    journalId: 'general',
    text: 'Good mood today. I went for a walk at lunch and drank plenty of water.',
  },
  {
    id: 'pmos-1',
    journalId: 'pmos',
    text: 'There’s a bit of hair on my chin again so I’m waxing tonight, and I’m breaking out.',
  },
  {
    id: 'endometriosis-1',
    journalId: 'endometriosis',
    text: 'Severe pelvic pain on my left side, it hurts to poo, and I took ibuprofen at noon.',
  },
  {
    id: 'heavy_periods-1',
    journalId: 'heavy_periods',
    text: 'I bled through again last night, I was short of breath on the stairs, and I have no energy.',
  },
  {
    id: 'trying_to_conceive-1',
    journalId: 'trying_to_conceive',
    text: 'I felt twinges on one side this morning and the ovulation test was positive.',
  },
  {
    id: 'sexual_health-1',
    journalId: 'sexual_health',
    text: 'Low sex drive this week, a bit of vaginal dryness, and my STI test was negative.',
  },
  {
    id: 'pmdd-1',
    journalId: 'pmdd',
    text: 'I was tearful all day and felt out of control. I had sore breasts and I slept too much.',
  },
  {
    id: 'contraception_change-1',
    journalId: 'contraception_change',
    text: 'Breaking out along my jaw, a bit of spotting, and I felt low for no reason.',
  },
  {
    id: 'perimenopause-1',
    journalId: 'perimenopause',
    text: 'Two hot flushes today, brain fog all afternoon, and I slept for 5 hours with night sweats.',
  },
  {
    id: 'menopause-1',
    journalId: 'menopause',
    text: 'Achy joints this morning. I slept 6 hours, then I went for a swim and felt calm after.',
  },
];
