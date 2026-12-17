import type { Cycle, Entry, Marker, Period, Persona, Task } from '@yemoja/contract';

import type { DetectedPattern } from './patterns';

/** Everything known about one sandbox. The rules read this and nothing else. */
export interface Dossier {
  persona: Persona;
  today: string;
  hour: number;
  periods: Period[];
  entries: Entry[];
  tasks: Task[];
  markers: Marker[];
  cycle: Cycle | null;
  patterns: DetectedPattern[];
  mutedPatterns: Set<string>;
}

export const activePatterns = ({ patterns, mutedPatterns }: Dossier) =>
  patterns.filter(({ key }) => !mutedPatterns.has(key));
