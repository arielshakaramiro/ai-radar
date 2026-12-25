export function isStale(latest: string, now: Date, maxDays: number): boolean {
  const today = Date.parse(now.toISOString().slice(0, 10));
  return (today - Date.parse(latest)) / 86_400_000 > maxDays;
}
