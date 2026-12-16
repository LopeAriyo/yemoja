import { z } from 'zod';

/**
 * The shapes the app and the server agree on. Only shapes and limits belong
 * here. Anything that works out an answer belongs in apps/api.
 */

/** A calendar day as `yyyy-MM-dd`. No time, so a timezone can never move it. */
export const IsoDate = z.iso.date();

const Note = z.string().trim().max(1000);

const Title = z.string().trim().min(1).max(120);

// Personas and sessions

export const Persona = z.object({
  id: z.string(),
  name: z.string(),
  age: z.number(),
  focus: z.string(),
  story: z.string(),
});
export type Persona = z.infer<typeof Persona>;

export const Session = z.object({
  id: z.string(),
  persona: Persona,
  today: IsoDate,
  expiresAt: z.string(),
});
export type Session = z.infer<typeof Session>;

export const RHYTHMS = ['regular', 'shifting'] as const;
export const MAX_SIGNS = 3;
export const AGES = { min: 18, max: 55 } as const;

/** The short quiz on sign up. Its answers shape the example data an account starts with. */
export const QuizAnswers = z.object({
  name: z.string().trim().min(1).max(30),
  age: z.number().int().min(AGES.min).max(AGES.max),
  rhythm: z.enum(RHYTHMS),
  flow: z.enum(['medium', 'heavy']),
  /** Option ids, for how someone feels before a period. */
  signs: z.array(z.string().max(40)).min(1).max(MAX_SIGNS),
});
export type QuizAnswers = z.infer<typeof QuizAnswers>;

/** What the quiz offers. */
export const Quiz = z.object({
  signs: z.array(z.object({ id: z.string(), label: z.string() })),
});
export type Quiz = z.infer<typeof Quiz>;

export const SessionInput = z.union([
  z.object({ personaId: z.string().max(40) }),
  z.object({ quiz: QuizAnswers }),
]);
export type SessionInput = z.infer<typeof SessionInput>;

// Cycle

export const Prediction = z.object({
  /** The first and last days the period could start. The same day when regular. */
  earliest: IsoDate,
  latest: IsoDate,
  /** The likeliest period, from its start to its end. */
  likelyStart: IsoDate,
  likelyEnd: IsoDate,
  label: z.string(),
});
export type Prediction = z.infer<typeof Prediction>;

export const FLOWS = ['light', 'medium', 'heavy', 'super_heavy'] as const;
export const Flow = z.enum(FLOWS);
export type Flow = z.infer<typeof Flow>;

export const CycleDay = z.object({
  day: z.number(),
  date: IsoDate,
  phase: z.string(),
  status: z.string(),
  flow: Flow.nullable(),
});
export type CycleDay = z.infer<typeof CycleDay>;

export const Cycle = z.object({
  today: z.number(),
  length: z.number(),
  days: z.array(CycleDay),
  prediction: Prediction,
});
export type Cycle = z.infer<typeof Cycle>;

// Calendar

export const COLLECTIONS = ['pad', 'tampon', 'cup', 'period_underwear', 'disc'] as const;
export const Collection = z.enum(COLLECTIONS);
export type Collection = z.infer<typeof Collection>;

export const PeriodDay = z.object({
  date: IsoDate,
  flow: Flow,
  collections: z.array(Collection).max(COLLECTIONS.length),
  clots: z.boolean(),
});
export type PeriodDay = z.infer<typeof PeriodDay>;

export const PeriodInput = z.object({
  startDate: IsoDate,
  /** Null while the period is still going. */
  endDate: IsoDate.nullable(),
  days: z.array(PeriodDay).max(31),
});
export type PeriodInput = z.infer<typeof PeriodInput>;

export const Period = PeriodInput.extend({ id: z.string() });
export type Period = z.infer<typeof Period>;

export const TASK_TYPES = [
  'cervical_screening',
  'breast_check',
  'sexual_health',
  'contraception',
  'medication',
  'refill',
  'blood_test',
  'vaccination',
  'gp_visit',
  'gynaecology_visit',
  'chase_results',
  'appointment_prep',
  'self_care',
] as const;
export const TaskType = z.enum(TASK_TYPES);
export type TaskType = z.infer<typeof TaskType>;

export const TASK_STATUSES = ['to_do', 'booked', 'done'] as const;
export const TaskStatus = z.enum(TASK_STATUSES);
export type TaskStatus = z.infer<typeof TaskStatus>;

export const RECURRENCES = ['none', 'daily', 'weekly', 'monthly', 'yearly'] as const;
export const Recurrence = z.enum(RECURRENCES);
export type Recurrence = z.infer<typeof Recurrence>;

export const TaskInput = z.object({
  type: TaskType,
  title: Title,
  dueDate: IsoDate,
  recurrence: Recurrence,
  status: TaskStatus,
  notes: z.string().trim().max(2000),
});
export type TaskInput = z.infer<typeof TaskInput>;

export const Task = TaskInput.extend({ id: z.string(), conversationId: z.string().nullable() });
export type Task = z.infer<typeof Task>;

export const MarkerInput = z.object({
  date: IsoDate,
  kind: z.enum(['medication', 'contraception']),
  action: z.enum(['start', 'stop']),
  name: Title,
});
export type MarkerInput = z.infer<typeof MarkerInput>;

export const Marker = MarkerInput.extend({ id: z.string() });
export type Marker = z.infer<typeof Marker>;

// Journal

export const Option = z.object({
  id: z.string(),
  label: z.string(),
  details: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      choices: z.array(z.object({ id: z.string(), label: z.string() })),
    }),
  ),
  /** Cannot be picked beside anything else in its group, such as pain free. */
  isExclusive: z.boolean(),
});
export type Option = z.infer<typeof Option>;

/** Something recorded as a number. */
export const Measure = z.object({
  id: z.string(),
  label: z.string(),
  unit: z.string(),
  min: z.number(),
  max: z.number(),
  step: z.number(),
  /** Where the plus and minus buttons begin. */
  start: z.number(),
});
export type Measure = z.infer<typeof Measure>;

export const OptionGroup = z.object({
  id: z.string(),
  label: z.string(),
  pick: z.enum(['one', 'many']),
  options: z.array(Option),
  measure: Measure.nullable(),
});
export type OptionGroup = z.infer<typeof OptionGroup>;

export const Journal = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  /** Off covers both never added and archived. Entries are kept either way. */
  isActive: z.boolean(),
  hiddenOptions: z.array(z.string()),
  groups: z.array(OptionGroup),
});
export type Journal = z.infer<typeof Journal>;

export const JournalUpdate = z.object({
  isActive: z.boolean().optional(),
  hiddenOptions: z.array(z.string().max(40)).max(250).optional(),
});
export type JournalUpdate = z.infer<typeof JournalUpdate>;

export const Selection = z.object({
  option: z.string().max(40),
  details: z.record(z.string().max(40), z.string().max(40)),
});
export type Selection = z.infer<typeof Selection>;

/** The two entries with a time of day of their own. */
export const Moment = z.enum(['morning', 'evening']);
export type Moment = z.infer<typeof Moment>;

export const MomentCard = z.object({
  id: Moment,
  question: z.string(),
  journalId: z.string(),
  /** The groups that suit this time of day, in order. */
  groupIds: z.array(z.string()),
  /** Today's entry, once there is one. */
  entryId: z.string().nullable(),
});
export type MomentCard = z.infer<typeof MomentCard>;

export const Measures = z.record(z.string().max(40), z.number());
export type Measures = z.infer<typeof Measures>;

export const EntryInput = z.object({
  date: IsoDate,
  journalId: z.string().max(40),
  selections: z.array(Selection).max(120),
  measures: Measures.default({}),
  moment: Moment.nullable().default(null),
  note: Note,
  voice: z.object({ transcript: Note.min(1), scriptId: z.string().max(40).nullable() }).nullable(),
});
export type EntryInput = z.infer<typeof EntryInput>;

/** How the person felt about writing an entry, asked once it is saved. */
export const Helpful = z.enum(['no', 'a_little', 'yes']);
export type Helpful = z.infer<typeof Helpful>;
export const EntryFeedback = z.object({ helpful: Helpful });

export const Entry = EntryInput.extend({
  id: z.string(),
  helpful: Helpful.nullable(),
  journalName: z.string(),
  cycleDay: z.number().nullable(),
  /** The selections in words, ready to show. */
  tags: z.array(z.string()),
  mood: z.string().nullable(),
});
export type Entry = z.infer<typeof Entry>;

export const CheckInInput = z.object({
  mood: z.string().max(40).nullable(),
  energy: z.string().max(40).nullable(),
  pain: z.string().max(40).nullable(),
  note: Note,
});
export type CheckInInput = z.infer<typeof CheckInInput>;

export const VoiceScript = z.object({ id: z.string(), journalId: z.string(), text: z.string() });
export type VoiceScript = z.infer<typeof VoiceScript>;

export const VoiceInput = z.object({ transcript: Note.min(1), journalId: z.string().max(40) });

export const VoiceDraft = z.object({
  selections: z.array(Selection),
  measures: Measures,
  /** Parts of the transcript no option matched, in the person's own words. */
  unmatched: z.array(z.string()),
});
export type VoiceDraft = z.infer<typeof VoiceDraft>;

export const MonthDay = z.object({
  date: IsoDate,
  cycleDay: z.number().nullable(),
  flow: Flow.nullable(),
  /** The id of the mood logged that day, such as mood_good. */
  mood: z.string().nullable(),
  isPredicted: z.boolean(),
  symptoms: z.array(z.string()),
  taskCount: z.number(),
  markerCount: z.number(),
});
export type MonthDay = z.infer<typeof MonthDay>;

export const Month = z.object({
  days: z.array(MonthDay),
  periods: z.array(Period),
  tasks: z.array(Task),
  markers: z.array(Marker),
  entries: z.array(Entry),
  prediction: Prediction.nullable(),
  /** The next three periods, at the usual length and spacing. */
  predictedPeriods: z.array(z.object({ startDate: IsoDate, endDate: IsoDate })),
});
export type Month = z.infer<typeof Month>;

/** Everything logged on one day, across every journal. */
export const DayLog = z.object({
  date: IsoDate,
  flow: Flow.nullable(),
  mood: z.string().nullable(),
  title: z.string(),
  details: z.array(z.string()),
  hasTyped: z.boolean(),
  hasVoice: z.boolean(),
});
export type DayLog = z.infer<typeof DayLog>;

// Insights

export const Pattern = z.object({
  key: z.string(),
  title: z.string(),
  evidence: z.string(),
  cycles: z.array(z.object({ startDate: IsoDate, dates: z.array(IsoDate) })),
  isMuted: z.boolean(),
});
export type Pattern = z.infer<typeof Pattern>;

/** One bar in the cycle history. */
export const CycleBar = z.object({
  startDate: IsoDate,
  /** Null for the cycle in progress, whose length is only expected. */
  endDate: IsoDate.nullable(),
  length: z.number(),
  periodLength: z.number(),
  /** An estimate, counted back from the end. */
  ovulationDay: z.number(),
  /** One for each day of the period. Null where nothing was tracked. */
  flows: z.array(Flow.nullable()),
  /** The mood on each of those days. */
  moods: z.array(z.string().nullable()),
  /** Which day today is, for the cycle in progress. */
  today: z.number().nullable(),
});
export type CycleBar = z.infer<typeof CycleBar>;

/** Every logged value of one measure, such as sleep, over a cycle. */
export const Trend = z.object({
  id: z.string(),
  label: z.string(),
  summary: z.string(),
  unit: z.string(),
  days: z.array(z.object({ date: IsoDate, value: z.number().nullable() })),
});
export type Trend = z.infer<typeof Trend>;

/** A phase, and the days it covers. Both ends count, and 1 is the first day. */
export const PhaseBand = z.object({
  phase: z.string(),
  from: z.number(),
  to: z.number(),
  /** What the hormones usually do in it. */
  summary: z.string(),
});
export type PhaseBand = z.infer<typeof PhaseBand>;

/** Lowest first. */
export const EnergyLevel = z.enum(['fatigue', 'energy_low', 'energy_steady', 'energy_high']);
export type EnergyLevel = z.infer<typeof EnergyLevel>;

export const CycleViewDay = z.object({
  date: IsoDate,
  mood: z.string().nullable(),
  /** From 1, the lowest, to 5. Only for placing a mood up or down a chart. */
  score: z.number().nullable(),
  flow: Flow.nullable(),
  /** The lowest logged that day. */
  energy: EnergyLevel.nullable(),
  /** Everything else logged that day, by name. */
  logged: z.array(z.string()),
  isFuture: z.boolean(),
});
export type CycleViewDay = z.infer<typeof CycleViewDay>;

/** One cycle, day by day, with the hormones behind it. The levels are textbook, not measured. */
export const CycleView = z.object({
  from: IsoDate,
  to: IsoDate,
  /** Which day today is, for the cycle in progress. */
  today: z.number().nullable(),
  headline: z.string(),
  comparison: z.string(),
  bands: z.array(PhaseBand),
  hormones: z.array(
    z.object({
      id: z.enum(['oestrogen', 'progesterone', 'lh', 'fsh']),
      label: z.string(),
      /** From 0 to 1. Days can fall part way through. */
      points: z.array(z.object({ day: z.number(), level: z.number() })),
    }),
  ),
  days: z.array(CycleViewDay),
  /** What was logged on the most days, apart from moods. */
  mostLogged: z.array(z.object({ id: z.string(), label: z.string(), days: z.number() })),
  /** Only the measures logged in this cycle. */
  trends: z.array(Trend),
  hasEarlier: z.boolean(),
});
export type CycleView = z.infer<typeof CycleView>;

/** Two things that keep turning up together, and what the NHS says about them. */
export const Connection = z.object({
  id: z.enum(['mood_before', 'energy_heavy', 'mood_during']),
  title: z.string(),
  evidence: z.string(),
  explanation: z.string(),
  source: z.object({ label: z.string(), url: z.url() }),
  /** The latest time it happened, as a cycle to step back to and a day in it. */
  example: z.object({ back: z.number(), day: z.number() }),
});
export type Connection = z.infer<typeof Connection>;

/** One figure worked out from the last few cycles, and whether it is typical. */
export const CycleStat = z.object({
  id: z.enum(['cycle', 'variation', 'period']),
  label: z.string(),
  days: z.number(),
  note: z.string(),
  /** Null where there is no agreed range to compare with. */
  isTypical: z.boolean().nullable(),
});
export type CycleStat = z.infer<typeof CycleStat>;

export const Insights = z.object({
  stats: z.array(CycleStat),
  /** How many cycles the stats come from. */
  statCycles: z.number(),
  connections: z.array(Connection),
  /** Newest first, starting with the one in progress. */
  cycles: z.array(CycleBar),
  /** The first day the symptom counts start from. They run up to today. */
  symptomsFrom: IsoDate,
  /** Days logged for each symptom, in the order of `phases`. */
  phases: z.array(z.string()),
  symptoms: z.array(z.object({ id: z.string(), label: z.string(), counts: z.array(z.number()) })),
  patterns: z.array(Pattern),
});
export type Insights = z.infer<typeof Insights>;

export const REPORT_SECTIONS = [
  'periods',
  'symptoms',
  'patterns',
  'changes',
  'notes',
  'transcripts',
] as const;
export const ReportSection = z.enum(REPORT_SECTIONS);
export type ReportSection = z.infer<typeof ReportSection>;

export const ReportInput = z.object({
  from: IsoDate,
  to: IsoDate,
  sections: z.array(ReportSection).min(1),
});
export type ReportInput = z.infer<typeof ReportInput>;

/** How far back a ready-made report goes. */
export const REPORT_MONTHS = [6, 3, 1] as const;
export type ReportMonths = (typeof REPORT_MONTHS)[number];

export const Report = ReportInput.extend({
  id: z.string(),
  title: z.string(),
  content: z.array(z.object({ title: z.string(), lines: z.array(z.string()) })),
});
export type Report = z.infer<typeof Report>;

// Home

export const Suggestion = z.object({
  key: z.string(),
  title: z.string(),
  body: z.string(),
  action: z.string(),
});
export type Suggestion = z.infer<typeof Suggestion>;

export const SuggestionUpdate = z.object({ state: z.enum(['snoozed', 'muted', 'dismissed']) });
export type SuggestionState = z.infer<typeof SuggestionUpdate>['state'];

export const Home = z.object({
  greeting: z.string(),
  name: z.string(),
  date: IsoDate,
  cycle: Cycle.nullable(),
  /** What has been tracked for today, if anything. */
  periodDay: PeriodDay.nullable(),
  suggestions: z.array(Suggestion),
  checkIn: z.object({ isDone: z.boolean(), groups: z.array(OptionGroup) }),
});
export type Home = z.infer<typeof Home>;

// Chat

export const Card = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('summary'), title: z.string(), lines: z.array(z.string()) }),
  z.object({ kind: z.literal('recipe'), title: z.string(), lines: z.array(z.string()) }),
  z.object({ kind: z.literal('draft'), title: z.string(), text: z.string() }),
  z.object({ kind: z.literal('task'), title: z.string(), taskId: z.string(), date: IsoDate }),
  z.object({ kind: z.literal('report'), title: z.string(), reportId: z.string() }),
]);
export type Card = z.infer<typeof Card>;

export const Message = z.object({
  id: z.string(),
  from: z.enum(['yemoja', 'user']),
  text: z.string(),
  card: Card.nullable(),
});
export type Message = z.infer<typeof Message>;

export const Chip = z.object({ id: z.string(), label: z.string() });
export type Chip = z.infer<typeof Chip>;

export const ReviewItem = z.object({
  id: z.string(),
  type: TaskType,
  title: Title,
  dueDate: IsoDate,
  notes: z.string().max(2000),
  status: TaskStatus,
  isIncluded: z.boolean(),
});
export type ReviewItem = z.infer<typeof ReviewItem>;

export const ConversationSummary = z.object({
  id: z.string(),
  title: z.string(),
  preview: z.string(),
  date: IsoDate,
});
export type ConversationSummary = z.infer<typeof ConversationSummary>;

export const Conversation = z.object({
  id: z.string(),
  title: z.string(),
  messages: z.array(Message),
  chips: z.array(Chip),
  /** Set when an automation is waiting for a yes. Nothing is saved before it. */
  review: z.object({ items: z.array(ReviewItem) }).nullable(),
});
export type Conversation = z.infer<typeof Conversation>;

export const ConversationInput = z.object({
  suggestionKey: z.string().max(120).optional(),
  taskId: z.string().max(60).optional(),
  text: z.string().trim().min(1).max(500).optional(),
});
export type ConversationInput = z.infer<typeof ConversationInput>;

export const MessageInput = z.union([
  z.object({ text: z.string().trim().min(1).max(500) }),
  z.object({ chip: z.string().max(60) }),
]);
export type MessageInput = z.infer<typeof MessageInput>;

export const ReviewInput = z.object({ items: z.array(ReviewItem).max(10) });
export type ReviewInput = z.infer<typeof ReviewInput>;

export const ApiError = z.object({ error: z.string() });
