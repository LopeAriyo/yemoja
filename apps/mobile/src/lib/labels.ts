import type {
  Collection,
  Flow,
  MarkerInput,
  Recurrence,
  ReportSection,
  TaskStatus,
  TaskType,
} from '@yemoja/contract';

export const FLOW_LABELS: Record<Flow, string> = {
  light: 'Light',
  medium: 'Medium',
  heavy: 'Heavy',
  super_heavy: 'Super heavy',
};

export const FLOW_COLOURS = {
  light: 'flow-light',
  medium: 'flow-medium',
  heavy: 'flow-heavy',
  super_heavy: 'flow-super',
} as const satisfies Record<Flow, string>;

export const COLLECTION_LABELS: Record<Collection, string> = {
  pad: 'Pad',
  tampon: 'Tampon',
  cup: 'Menstrual cup',
  period_underwear: 'Period underwear',
  disc: 'Disc',
};

export const TASK_LABELS: Record<TaskType, string> = {
  cervical_screening: 'Smear test',
  breast_check: 'Breast check',
  sexual_health: 'Sexual health',
  contraception: 'Contraception',
  medication: 'Medication reminder',
  refill: 'Refill',
  blood_test: 'Blood test',
  vaccination: 'Vaccination',
  gp_visit: 'GP visit',
  gynaecology_visit: 'Gynaecology visit',
  chase_results: 'Chase results',
  appointment_prep: 'Appointment prep',
  self_care: 'Self-care',
};

export const STATUS_LABELS: Record<TaskStatus, string> = { to_do: 'To do', booked: 'Booked', done: 'Done' };

export const RECURRENCE_LABELS: Record<Recurrence, string> = {
  none: 'Just once',
  daily: 'Every day',
  weekly: 'Every week',
  monthly: 'Every month',
  yearly: 'Every year',
};

export const SECTION_LABELS: Record<ReportSection, string> = {
  periods: 'Periods',
  symptoms: 'Symptoms',
  patterns: 'Patterns',
  changes: 'Medication changes',
  notes: 'Notes',
  transcripts: 'Voice transcripts',
};

export const describeMarker = ({ action, name }: Pick<MarkerInput, 'action' | 'name'>) =>
  `${action === 'start' ? 'Started' : 'Stopped'} ${name}`;

export const toOptions = <Id extends string>(labels: Record<Id, string>) =>
  (Object.entries(labels) as [Id, string][]).map(([id, label]) => ({ id, label }));
