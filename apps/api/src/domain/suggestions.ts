import type { Suggestion, SuggestionState } from '@yemoja/contract';

import { RECIPES } from '../content/recipes';
import { describeDetail, isOneOf } from '../content/options';
import { daysBetween, formatWeekday } from './dates';
import { activePatterns, type Dossier } from './dossier';
import type { DetectedPattern } from './patterns';

export interface FlowStart {
  flow: 'smear' | 'prep' | 'plan' | 'pattern';
  data: Record<string, string>;
}

interface SuggestionSource extends Suggestion {
  start: FlowStart;
  /** What muting silences. Broader than the key, which is for this time only. */
  muteKey: string;
  patternKey?: string;
}

export interface StoredState {
  key: string;
  state: SuggestionState;
  until: string | null;
}

const SMEAR_NOTICE = 30;
const VISIT_NOTICE = 14;
const PERIOD_NOTICE = 10;
const MAX_CARDS = 5;
export const SNOOZE_DAYS = 3;

/** The removal method logged most recently, so a card can use her own words. */
export function getHairMethod({ entries }: Dossier): string | null {
  const latest = [...entries]
    .sort((a, b) => b.date.localeCompare(a.date))
    .flatMap(({ selections }) => selections)
    .find(
      ({ option, details }) => isOneOf('hair_growth', option) && details.method && details.method !== 'none',
    );
  return latest ? describeDetail(latest.option, 'method', latest.details.method!) : null;
}

function describePattern(
  pattern: DetectedPattern,
  dossier: Dossier,
): Pick<Suggestion, 'title' | 'body' | 'action'> {
  const method = isOneOf('hair_growth', pattern.symptom) ? getHairMethod(dossier) : null;
  if (method) {
    return {
      title: `Is it time for ${method.toLowerCase()}?`,
      body: pattern.evidence,
      action: 'Set a reminder',
    };
  }
  if (pattern.symptom.endsWith('_cravings')) {
    return { title: 'Cravings might be on their way', body: pattern.evidence, action: 'Get a recipe idea' };
  }
  return { title: pattern.title, body: pattern.evidence, action: 'Talk it through' };
}

export function getSuggestions(dossier: Dossier): SuggestionSource[] {
  const { tasks, today, cycle } = dossier;
  const cards: SuggestionSource[] = [];
  const upcoming = [...tasks]
    .filter(({ status, dueDate }) => status !== 'done' && dueDate >= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const smear = upcoming.find(
    ({ type, status, dueDate }) =>
      type === 'cervical_screening' && status === 'to_do' && daysBetween(today, dueDate) <= SMEAR_NOTICE,
  );
  if (smear) {
    cards.push({
      key: `smear|${smear.id}`,
      muteKey: `smear|${smear.id}`,
      title: 'Your smear test is due',
      body: `You set this for ${formatWeekday(smear.dueDate)}. I can help you get it booked.`,
      action: 'Sort it with me',
      start: { flow: 'smear', data: { taskId: smear.id } },
    });
  }

  const visit = upcoming.find(
    ({ type, dueDate }) => type.endsWith('_visit') && daysBetween(today, dueDate) <= VISIT_NOTICE,
  );
  if (visit) {
    cards.push({
      key: `prep|${visit.id}`,
      muteKey: `prep|${visit.id}`,
      title: 'Let’s get you ready',
      body: `${visit.title} is on ${formatWeekday(visit.dueDate)}. I can pull your symptoms and questions together.`,
      action: 'Prepare with me',
      start: { flow: 'prep', data: { taskId: visit.id } },
    });
  }

  const patterns = activePatterns(dossier);
  const untilPeriod = cycle ? daysBetween(today, cycle.prediction.earliest) : null;
  const isPeriodNear = untilPeriod !== null && untilPeriod >= -PERIOD_NOTICE && untilPeriod <= PERIOD_NOTICE;
  const isMidCycle = cycle?.days[cycle.today - 1]?.phase.startsWith('Ovulation') ?? false;
  const cycleStart = cycle?.days[0]?.date ?? '';
  const around = patterns.filter(({ window }) => window !== 'middle');

  if (isPeriodNear && around.length > 0) {
    cards.push({
      key: `plan|${cycleStart}`,
      muteKey: 'plan',
      title: 'Plan for your next period',
      body: `It looks due ${cycle!.prediction.label}. Let’s make that week easier.`,
      action: 'Make a plan',
      start: { flow: 'plan', data: {} },
    });
  }

  for (const pattern of patterns) {
    const isTimely = pattern.window === 'middle' ? isMidCycle : pattern.window === 'before' && isPeriodNear;
    if (!isTimely) continue;
    cards.push({
      key: `pattern|${pattern.key}|${cycleStart}`,
      muteKey: pattern.key,
      patternKey: pattern.key,
      ...describePattern(pattern, dossier),
      start: { flow: 'pattern', data: { patternKey: pattern.key } },
    });
  }
  return cards;
}

/** The cards to show now, once snoozes, mutes and dismissals are taken out. */
export function getVisibleSuggestions(dossier: Dossier, states: StoredState[]): SuggestionSource[] {
  return getSuggestions(dossier)
    .filter(({ key, muteKey }) =>
      states.every((stored) => {
        if (stored.state === 'muted') return stored.key !== muteKey;
        if (stored.key !== key) return true;
        return stored.state === 'snoozed' && stored.until !== null && stored.until <= dossier.today;
      }),
    )
    .slice(0, MAX_CARDS);
}

export const findRecipe = (symptom: string) => RECIPES.find(({ symptoms }) => symptoms.includes(symptom));
