import type { Entry, Journal, Moment, MomentCard, OptionGroup } from '@yemoja/contract';

/** The journal to open when nobody has said which. General is there for everyone. */
export const getFirstJournal = (journals: Journal[]) =>
  journals.find(({ isActive }) => isActive)?.id ?? 'general';

export const MOMENT_TITLES: Record<Moment, string> = { morning: 'Morning', evening: 'Evening' };

/** What suits the time of day comes first, then whatever else is already logged. */
export function getMomentGroups(groups: OptionGroup[], moment?: MomentCard, entry?: Entry): OptionGroup[] {
  if (!moment) return groups;
  const suited = moment.groupIds.flatMap((id) => groups.find((group) => group.id === id) ?? []);
  const logged = groups.filter(
    (group) =>
      !suited.includes(group) &&
      ((group.measure && entry?.measures[group.measure.id] !== undefined) ||
        entry?.selections.some(({ option }) => group.options.some(({ id }) => id === option))),
  );
  return [...suited, ...logged];
}
