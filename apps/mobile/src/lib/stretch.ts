/** What to call a cycle, by how far back it is. */
export function getCycleTitle(back: number): string {
  if (back === 0) return 'This cycle';
  return back === 1 ? 'Last cycle' : `${back} cycles ago`;
}
