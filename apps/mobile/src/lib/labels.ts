import type { Flow } from '@yemoja/contract';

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

export const toOptions = <Id extends string>(labels: Record<Id, string>) =>
  (Object.entries(labels) as [Id, string][]).map(([id, label]) => ({ id, label }));
