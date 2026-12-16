import type { Card, Chip, ReviewItem } from '@yemoja/contract';

import { isHardMood, isOneOf } from '../content/options';
import { RECIPES } from '../content/recipes';
import type { FlowState } from '../db/schema';
import { addDays, formatDay, weekday } from './dates';
import { activePatterns, type Dossier } from './dossier';
import { findRecipe, getHairMethod, type FlowStart } from './suggestions';

/** These are answered straight away, even halfway through something else. */
const SAFETY_INTENTS = ['crisis', 'urgent', 'support'];

interface Line {
  text: string;
  card?: Card;
}

export interface Turn {
  say: Line[];
  state: FlowState;
  title?: string;
}

type Data = Record<string, string>;

const MENU: Chip[] = [
  { id: 'next_period', label: 'When is my next period?' },
  { id: 'patterns', label: 'What patterns can you see?' },
  { id: 'prep', label: 'Help me prepare for an appointment' },
  { id: 'smear', label: 'Book my smear test' },
  { id: 'plan', label: 'Plan for my next period' },
];

const idle = (chips = MENU): FlowState => ({ flow: null, step: null, data: {}, chips, review: null });
const ask = (flow: string, step: string, data: Data, chips: Chip[]): FlowState => ({
  flow,
  step,
  data,
  chips,
  review: null,
});
const review = (flow: string, data: Data, items: ReviewItem[]): FlowState => ({
  flow,
  step: 'review',
  data,
  chips: [],
  review: { items },
});

const laterOf = (a: string, b: string) => (a > b ? a : b);

/**
 * What people type, matched by known words. Order matters, and the first three
 * come before everything else because they are about someone's safety.
 */
const INTENTS: [string, RegExp][] = [
  ['crisis', /suicid|kill myself|end my life|self.?harm|hurt myself|want to die|don'?t want to be here/],
  [
    'urgent',
    /faint|passed? out|collaps|unbearable|agony|worst pain|soak(ed|ing) (through )?(a|my|every)? ?(pad|tampon)|bleeding through/,
  ],
  [
    'support',
    /hopeless|can'?t cope|(everything|it'?s all|life) is too much|it'?s all too much|falling apart/,
  ],
  [
    'diagnosis',
    /do i have|have i got|diagnos|what'?s wrong with me|is it (pmos|pcos|endo|cancer|fibroids|pmdd|pms|(peri)?menopause)/,
  ],
  ['fertility', /pregnan|fertil|conceiv|safe days/],
  ['smear', /smear|cervical|screening/],
  ['prep', /appointment|prepare|doctor|\bgp\b|gyna?e|consultant/],
  ['plan', /\bplan\b|get ready for my period|before my period/],
  ['recipes', /recipe|craving|\beat\b|cook|food/],
  ['next_period', /next period|period (due|start|coming)|when.*period|late/],
  ['patterns', /pattern|why (do|am) i|notice|symptom|trend/],
  ['hello', /^(hi|hey|hello|hiya|morning|evening)\b/],
  ['thanks', /thank|cheers/],
];

const matchIntent = (text: string) =>
  INTENTS.find(([, words]) => words.test(text.toLowerCase().replace(/’/g, "'")))?.[0];

export function greet({ persona }: Dossier): Turn {
  return { say: [{ text: `Hi ${persona.name}, how can I help you?` }], state: idle() };
}

function smear(dossier: Dossier, data: Data): Turn {
  return {
    title: 'Booking your smear test',
    say: [
      { text: 'Let’s get this one ticked off. I’ll draft the message and pop it on your calendar.' },
      { text: 'When was your last smear test?' },
    ],
    state: ask('smear', 'last', data, [
      { id: 'never', label: 'This is my first' },
      { id: 'three', label: 'About 3 years ago' },
      { id: 'five', label: '5 years ago or more' },
      { id: 'unsure', label: 'Not sure' },
    ]),
  };
}

const LAST_TEST: Record<string, string> = {
  never: 'This will be my first one.',
  three: 'My last one was about 3 years ago.',
  five: 'My last one was 5 or more years ago.',
  unsure: 'I am not sure when my last one was.',
};

const SLOTS: Record<string, { label: string; text: string; days: number[] }> = {
  early: { label: 'Early in the week', text: 'Mondays and Tuesdays suit me best.', days: [1, 2] },
  late: { label: 'Later in the week', text: 'Thursdays and Fridays suit me best.', days: [4, 5] },
  any: { label: 'Any weekday', text: 'Any weekday works for me.', days: [1, 2, 3, 4, 5] },
};

function smearAnswer(step: string, chip: string, data: Data, { tasks, today }: Dossier): Turn | null {
  if (step === 'last' && chip in LAST_TEST) {
    return {
      say: [
        {
          text:
            chip === 'never'
              ? 'First ones can feel like a big deal. I’ve got you. Which days suit you?'
              : 'Got it. Which days suit you?',
        },
      ],
      state: ask(
        'smear',
        'days',
        { ...data, last: chip },
        Object.entries(SLOTS).map(([id, { label }]) => ({ id, label })),
      ),
    };
  }
  const slot = SLOTS[chip];
  if (step !== 'days' || !slot) return null;

  // A week away at the soonest, to leave time for the surgery to reply.
  let dueDate = addDays(today, 7);
  while (!slot.days.includes(weekday(dueDate))) dueDate = addDays(dueDate, 1);
  const text = `Hello, I would like to book my smear test please. ${LAST_TEST[data.last ?? 'unsure']} ${slot.text} Thank you.`;
  const existing = tasks.find(({ id }) => id === data.taskId);

  return {
    say: [
      {
        text: 'Here’s a message you can copy and send to your surgery. This is a demo, so I won’t send anything.',
        card: { kind: 'draft', title: 'Message to your surgery', text },
      },
      { text: 'And here’s what I’d put on your calendar. Change anything you like, then save it.' },
    ],
    state: review('smear', data, [
      {
        id: 'smear',
        type: 'cervical_screening',
        title: existing?.title ?? 'Smear test',
        dueDate,
        status: 'booked',
        notes: text,
        isIncluded: true,
      },
    ]),
  };
}

function prep(dossier: Dossier, data: Data): Turn {
  const { tasks, today } = dossier;
  const visits = tasks
    .filter(({ type, status, dueDate }) => type.endsWith('_visit') && status !== 'done' && dueDate >= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const title = 'Getting ready for your appointment';

  const chosen = tasks.find(({ id }) => id === data.taskId);
  if (chosen)
    return { title, ...prepRange({ taskId: chosen.id }, `Let’s get you ready for ${chosen.title}.`) };
  if (visits.length === 0) {
    return {
      title,
      say: [
        {
          text: 'I can’t see an appointment coming up. Add one on your Calendar as a health task, then come back to me.',
        },
      ],
      state: idle(),
    };
  }
  return {
    title,
    say: [{ text: 'Happy to. Which appointment is it for?' }],
    state: ask(
      'prep',
      'visit',
      {},
      visits
        .slice(0, 4)
        .map(({ id, title: label, dueDate }) => ({ id, label: `${label}, ${formatDay(dueDate)}` })),
    ),
  };
}

const RANGES: Record<string, { label: string; days: number }> = {
  one: { label: 'Last month', days: 30 },
  three: { label: 'Last 3 months', days: 91 },
  six: { label: 'Last 6 months', days: 182 },
};

const prepRange = (data: Data, opening: string): Turn => ({
  say: [{ text: `${opening} How far back should I look?` }],
  state: ask(
    'prep',
    'range',
    data,
    Object.entries(RANGES).map(([id, { label }]) => ({ id, label })),
  ),
});

/** Questions made from what was logged. They ask, and never suggest a cause. */
function getQuestions(dossier: Dossier): string[] {
  const questions = activePatterns(dossier)
    .slice(0, 3)
    .map(
      ({ title }) =>
        `I keep getting ${title.charAt(0).toLowerCase()}${title.slice(1)}. What could be behind it?`,
    );
  return [
    ...questions,
    'What are my options, and what happens if we wait?',
    'What should I keep tracking before I see you next?',
  ];
}

function prepAnswer(step: string, chip: string, data: Data, dossier: Dossier): Turn | null {
  const { tasks, today, entries } = dossier;
  if (step === 'visit') {
    const visit = tasks.find(({ id }) => id === chip);
    return visit ? prepRange({ taskId: visit.id }, 'Good choice.') : null;
  }
  const range = RANGES[chip];
  const visit = tasks.find(({ id }) => id === data.taskId);
  if (step !== 'range' || !range || !visit) return null;

  const from = addDays(today, -range.days);
  const logged = entries.filter(({ date }) => date >= from);
  const patterns = activePatterns(dossier);
  const questions = getQuestions(dossier);

  return {
    say: [
      {
        text: 'Here’s what stands out from what you’ve logged.',
        card: {
          kind: 'summary',
          title: range.label,
          lines: [
            `${logged.length} entries logged`,
            ...patterns.slice(0, 4).map(({ title, evidence }) => `${title}. ${evidence}.`),
          ],
        },
      },
      {
        text: 'And some questions you could ask.',
        card: { kind: 'draft', title: 'Questions to ask', text: questions.join('\n') },
      },
      { text: 'Shall I save a reminder to look over these, and put together your doctor report?' },
    ],
    state: review('prep', { ...data, from, to: today }, [
      {
        id: 'prep',
        type: 'appointment_prep',
        title: `Get ready for ${visit.title}`.slice(0, 120),
        dueDate: laterOf(today, addDays(visit.dueDate, -1)),
        status: 'to_do',
        notes: questions.join('\n'),
        isIncluded: true,
      },
    ]),
  };
}

function plan(dossier: Dossier): Turn {
  const { cycle, today } = dossier;
  const title = 'Planning for your period';
  if (!cycle)
    return {
      title,
      say: [{ text: 'Log a period on your Calendar first, and I can plan around the next one.' }],
      state: idle(),
    };

  const due = cycle.prediction.earliest;
  const before = (days: number) => laterOf(today, addDays(due, -days));
  const has = (...symptoms: string[]) =>
    activePatterns(dossier).some(({ symptom }) => symptoms.includes(symptom));
  const method = getHairMethod(dossier);
  const item = (id: string, itemTitle: string, dueDate: string, notes = ''): ReviewItem => ({
    id,
    type: 'self_care',
    title: itemTitle,
    dueDate,
    notes,
    status: 'to_do',
    isIncluded: true,
  });

  const recipe = activePatterns(dossier)
    .map(({ symptom }) => findRecipe(symptom))
    .find(Boolean);
  const items = [
    item('supplies', 'Stock up on period supplies', before(4)),
    ...(has('cramps', 'pelvic_pain', 'back_pain')
      ? [item('relief', 'Check I have pain relief at home', before(3))]
      : []),
    ...(has('hair_growth') && method
      ? [item('hair', `Set aside time for ${method.toLowerCase()}`, before(3))]
      : []),
    ...(recipe
      ? [item('recipe', `Shop for ${recipe.title.toLowerCase()}`, before(2), recipe.lines.join('\n'))]
      : []),
    ...(has('fatigue', 'energy_low', 'mood_sad', 'mood_irritable')
      ? [item('rest', 'Keep an evening free to rest', before(1))]
      : []),
  ];

  return {
    title,
    say: [
      {
        text: `Your next period looks due ${cycle.prediction.label}. Here are a few ideas based on what you usually log.`,
      },
      ...(recipe
        ? [
            {
              text: 'This could be a nice one to try that week.',
              card: { kind: 'recipe' as const, title: recipe.title, lines: recipe.lines },
            },
          ]
        : []),
      { text: 'Pick the ones you want and I’ll add them to your calendar.' },
    ],
    state: review('plan', {}, items),
  };
}

function pattern(dossier: Dossier, data: Data): Turn {
  const found = dossier.patterns.find(({ key }) => key === data.patternKey);
  if (!found)
    return {
      say: [{ text: 'I can’t see that pattern any more. Want to look at the others?' }],
      state: idle(),
    };
  return {
    title: found.title,
    say: [
      {
        text: 'I’ve noticed this one a few times now. Here’s what I’m going on.',
        card: {
          kind: 'summary',
          title: found.title,
          lines: [`${found.evidence}.`, ...found.cycles.map(({ dates }) => dates.map(formatDay).join(', '))],
        },
      },
      ...(isHardMood(found.symptom)
        ? [{ text: 'If it ever gets too much, you can call Samaritans free on 116 123 at any time.' }]
        : []),
      { text: 'What would help?' },
    ],
    state: ask('pattern', 'help', data, [
      ...(findRecipe(found.symptom) ? [{ id: 'recipe', label: 'A recipe idea' }] : []),
      { id: 'remind', label: 'Set a reminder' },
      { id: 'prep', label: 'Raise it with a doctor' },
    ]),
  };
}

function patternAnswer(step: string, chip: string, data: Data, dossier: Dossier): Turn | null {
  const found = dossier.patterns.find(({ key }) => key === data.patternKey);
  if (step !== 'help' || !found) return null;
  const recipe = findRecipe(found.symptom);
  if (chip === 'recipe' && recipe) {
    return {
      say: [
        {
          text: 'Not a fix, just something nice to try.',
          card: { kind: 'recipe', title: recipe.title, lines: recipe.lines },
        },
      ],
      state: ask('pattern', 'help', data, [
        { id: 'remind', label: 'Set a reminder' },
        { id: 'patterns', label: 'See my other patterns' },
      ]),
    };
  }
  if (chip !== 'remind') return null;

  const method = isOneOf('hair_growth', found.symptom) ? getHairMethod(dossier) : null;
  const due = dossier.cycle ? addDays(dossier.cycle.prediction.earliest, -3) : addDays(dossier.today, 7);
  return {
    say: [{ text: 'Here’s the reminder. Change anything you like, then save it.' }],
    state: review('pattern', data, [
      {
        id: 'reminder',
        type: 'self_care',
        title: method
          ? `Set aside time for ${method.toLowerCase()}`
          : `Look out for ${found.label.toLowerCase()}`,
        dueDate: laterOf(dossier.today, due),
        status: 'to_do',
        notes: found.evidence,
        isIncluded: true,
      },
    ]),
  };
}

function answer(intent: string, dossier: Dossier): Turn {
  const { cycle, persona } = dossier;
  switch (intent) {
    case 'crisis':
      return {
        say: [
          { text: 'I’m really glad you told me. I’m only an app, and you deserve a real person right now.' },
          {
            text: 'In the UK you can talk to someone at any time.',
            card: {
              kind: 'summary',
              title: 'Talk to someone now',
              lines: [
                'Call Samaritans free on 116 123',
                'Call NHS 111 and choose the mental health option',
                'Text SHOUT to 85258',
                'If you are in danger, call 999 or go to A&E',
              ],
            },
          },
        ],
        state: idle([]),
      };
    case 'urgent':
      return {
        say: [
          {
            text: 'That sounds like something to get checked today, not something to track.',
            card: {
              kind: 'summary',
              title: 'Get help now',
              lines: [
                'Call NHS 111 or your GP for urgent advice',
                'Call 999 if you have collapsed, or the pain or bleeding is getting worse fast',
              ],
            },
          },
        ],
        state: idle(),
      };
    case 'support':
      return {
        say: [
          { text: 'That sounds really hard, and you don’t have to carry it by yourself.' },
          {
            text: 'A person can help more than I can.',
            card: {
              kind: 'summary',
              title: 'People you can talk to',
              lines: [
                'Call Samaritans free on 116 123, at any time',
                'Ask your GP for an appointment, and tell them how often this happens',
                'Call NHS 111 and choose the mental health option if it feels urgent',
              ],
            },
          },
        ],
        state: idle([MENU[2]!, MENU[1]!]),
      };
    case 'diagnosis':
      return {
        say: [
          {
            text: 'I can’t tell you that, and I’d never guess. What I can do is show a doctor exactly what you’ve been logging.',
          },
        ],
        state: idle([MENU[2]!, MENU[1]!]),
      };
    case 'fertility':
      return {
        say: [
          {
            text: 'I can’t say anything about fertility or pregnancy. A GP or pharmacist is the right person for that. I can help you get your notes ready for them.',
          },
        ],
        state: idle([MENU[2]!, MENU[0]!]),
      };
    case 'smear':
      return smear(dossier, {
        taskId:
          dossier.tasks.find(({ type, status }) => type === 'cervical_screening' && status !== 'done')?.id ??
          '',
      });
    case 'prep':
      return prep(dossier, {});
    case 'plan':
      return plan(dossier);
    case 'next_period':
      return {
        say: [
          {
            text: cycle
              ? `You’re on day ${cycle.today}. Going by your past cycles, your next period looks due ${cycle.prediction.label}.`
              : 'Log a period on your Calendar and I’ll be able to tell you.',
          },
        ],
        state: idle(MENU.slice(1)),
      };
    case 'patterns': {
      const patterns = activePatterns(dossier);
      return {
        say: [
          patterns.length > 0
            ? {
                text: 'Here’s what keeps coming up.',
                card: {
                  kind: 'summary',
                  title: 'Your patterns',
                  lines: patterns.map(({ title, evidence }) => `${title}. ${evidence}.`),
                },
              }
            : {
                text: 'Nothing has come up often enough yet. I need at least 3 logged cycles to spot a pattern.',
              },
        ],
        state: idle([MENU[2]!, MENU[4]!]),
      };
    }
    case 'recipes': {
      const recipe =
        activePatterns(dossier)
          .map(({ symptom }) => findRecipe(symptom))
          .find(Boolean) ?? RECIPES[0]!;
      return {
        say: [
          { text: 'How about this one?', card: { kind: 'recipe', title: recipe.title, lines: recipe.lines } },
        ],
        state: idle(),
      };
    }
    case 'hello':
      return { say: [{ text: `Hey ${persona.name}. What’s on your mind?` }], state: idle() };
    case 'thanks':
      return { say: [{ text: 'Any time. That’s what I’m here for.' }], state: idle() };
    default:
      return { say: [{ text: 'I’m not sure I caught that. Here’s what I can help with.' }], state: idle() };
  }
}

const STARTS = { smear, prep, plan, pattern };
const ANSWERS: Record<string, typeof smearAnswer> = {
  smear: smearAnswer,
  prep: prepAnswer,
  pattern: patternAnswer,
};

export const startFlow = ({ flow, data }: FlowStart, dossier: Dossier): Turn => STARTS[flow](dossier, data);

/** One reply from Yemoja. Every word of it comes from this file. */
export function reply(input: { text: string } | { chip: string }, state: FlowState, dossier: Dossier): Turn {
  const typed = 'text' in input ? input.text : null;
  const intent = typed === null ? null : matchIntent(typed);
  if (intent && SAFETY_INTENTS.includes(intent)) return answer(intent, dossier);

  const chip =
    'chip' in input
      ? input.chip
      : state.chips.find(({ label }) => label.toLowerCase() === input.text.trim().toLowerCase())?.id;

  if (chip && state.flow && state.step) {
    const turn = ANSWERS[state.flow]?.(state.step, chip, state.data, dossier);
    if (turn) return turn;
  }
  if (chip && MENU.some(({ id }) => id === chip)) return answer(chip, dossier);
  if (intent) return answer(intent, dossier);

  // Mid-flow, ask again with the same choices instead of losing her place.
  if (state.chips.length > 0 && state.flow) {
    return { say: [{ text: 'I didn’t quite get that. Could you pick one of these?' }], state };
  }
  return answer('unknown', dossier);
}
