import type { Cycle, Entry, Marker, Period, Persona, Task } from '@yemoja/contract';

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
}
