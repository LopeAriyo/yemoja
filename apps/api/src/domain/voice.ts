import type { Measures, Selection, VoiceDraft } from '@yemoja/contract';

import { getTemplate } from '../content/options';

const DETAIL_WORDS: Record<string, string[]> = {
  mild: ['mild', 'slight', 'a bit of', 'a little'],
  moderate: ['moderate', 'quite bad'],
  severe: ['severe', 'bad', 'awful', 'terrible', 'really bad', 'agony', 'unbearable'],
  little: ['a bit of', 'a little', 'a few'],
  some: ['some'],
  lots: ['lots of', 'a lot of', 'loads of'],
  waxing: ['wax', 'waxing', 'waxed'],
  threading: ['threading', 'threaded', 'thread'],
  shaving: ['shaving', 'shaved', 'shave'],
  plucking: ['plucking', 'plucked', 'tweezed'],
  left: ['left'],
  right: ['right side', 'right hand side'],
  lower: ['low down', 'lower'],
  all_over: ['all over'],
  positive: ['positive'],
  negative: ['negative'],
  cream: ['removal cream'],
  laser: ['laser'],
  waiting: ['waiting for the result', 'waiting for results'],
};

const NEGATION = /\b(no|not|without|never|haven't|didn't|don't|isn't|wasn't)\b/;
const escape = (words: string) => words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function findWords(text: string, words: string[]): number {
  for (const word of [...words].sort((a, b) => b.length - a.length)) {
    const at = text.search(new RegExp(`\\b${escape(word)}\\b`));
    if (at >= 0) return at;
  }
  return -1;
}

/** "no cramps" and "didn't run" say the opposite of what they mention. */
function isNegated(clause: string, at: number): boolean {
  const lead = clause.slice(0, at).trim().split(/\s+/).slice(-3).join(' ');
  return NEGATION.test(lead);
}

/**
 * Turns what someone said into options for them to check. It only ever matches
 * known words. Whatever it does not recognise is handed back untouched.
 */
export function parseTranscript(transcript: string, journalId: string): VoiceDraft {
  const groups = getTemplate(journalId)?.groups ?? [];
  const clauses = transcript
    .replace(/[’]/g, "'")
    .split(/(?:[!?;,]|\.(?!\d))+|\b(?:and|but|then|so|with)\b/i)
    .map((clause) => clause.trim())
    .filter(Boolean);
  const isMatched = clauses.map(() => false);
  const selections = new Map<string, Selection>();

  for (const group of groups) {
    for (const option of group.options) {
      clauses.forEach((clause, index) => {
        const text = clause.toLowerCase();
        const at = findWords(text, option.words);
        if (at < 0) return;
        isMatched[index] = true;
        if (isNegated(text, at) && !option.words.some((word) => NEGATION.test(word) && text.includes(word)))
          return;
        if (group.pick === 'one' && group.options.some(({ id }) => selections.has(id))) return;

        const details: Record<string, string> = {};
        for (const detail of option.details) {
          const inClause = detail.choices.find(({ id }) => findWords(text, DETAIL_WORDS[id] ?? []) >= 0);
          // A removal method or a test result is often said a moment later.
          const nearby = ['method', 'result'].includes(detail.id)
            ? detail.choices.find(({ id }) => {
                const position = clauses.findIndex(
                  (other) => findWords(other.toLowerCase(), DETAIL_WORDS[id] ?? []) >= 0,
                );
                if (position >= 0) isMatched[position] = true;
                return position >= 0;
              })
            : undefined;
          const found = inClause ?? nearby;
          if (found) details[detail.id] = found.id;
        }
        const existing = selections.get(option.id);
        selections.set(option.id, { option: option.id, details: { ...existing?.details, ...details } });
      });
    }
  }

  // "Pain free, apart from a headache" is a headache.
  for (const group of groups) {
    const chosen = group.options.filter(({ id }) => selections.has(id));
    if (chosen.length > 1) {
      for (const { id, isExclusive } of chosen) if (isExclusive) selections.delete(id);
    }
  }

  const measures: Measures = {};
  for (const { measure } of groups) {
    if (!measure) continue;
    clauses.forEach((clause, index) => {
      const found = clause.match(measure.spoken)?.slice(1).find(Boolean);
      const value = Number(found);
      if (!found || value < measure.min || value > measure.max) return;
      measures[measure.id] = value;
      isMatched[index] = true;
    });
  }

  return {
    selections: [...selections.values()],
    measures,
    unmatched: clauses.filter((_, index) => !isMatched[index]),
  };
}
