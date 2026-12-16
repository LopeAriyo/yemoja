interface Limit {
  requests: number;
  seconds: number;
}

/** Counts in memory, which is enough for one small server. */
export function createLimiter({ requests, seconds }: Limit) {
  const windows = new Map<string, { endsAt: number; used: number }>();

  return (key: string, now: Date): boolean => {
    const time = now.getTime();
    if (windows.size > 10_000) {
      for (const [other, { endsAt }] of windows) if (endsAt <= time) windows.delete(other);
    }
    const current = windows.get(key);
    if (!current || current.endsAt <= time) {
      windows.set(key, { endsAt: time + seconds * 1000, used: 1 });
      return true;
    }
    current.used += 1;
    return current.used <= requests;
  };
}
