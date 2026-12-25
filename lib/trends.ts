import type { Repo, Series } from './types';

export function latestPerRepo(rows: Repo[]): (Repo & { days: number })[] {
  const m = new Map<string, { row: Repo; dates: Set<string> }>();
  for (const r of rows) {
    const e = m.get(r.repo) ?? { row: r, dates: new Set<string>() };
    if (r.date >= e.row.date) e.row = r;
    e.dates.add(r.date);
    m.set(r.repo, e);
  }
  return [...m.values()].map((e) => ({ ...e.row, days: e.dates.size }));
}

export function mondayOf(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export function weeklyCounts(repos: Repo[], field: 'topics' | 'language', weeks: number): Series[] {
  const byWeek = new Map<string, Map<string, Set<string>>>();
  for (const r of repos) {
    if (!r.isAi) continue;
    const names = byWeek.get(mondayOf(r.date)) ?? new Map<string, Set<string>>();
    byWeek.set(mondayOf(r.date), names);
    for (const n of field === 'topics' ? r.topics : r.language ? [r.language] : []) {
      names.set(n, (names.get(n) ?? new Set()).add(r.repo));
    }
  }
  // A week that has not ended yet would look like a drop, so it is shown only when there is nothing else.
  const latest = repos.reduce((max, r) => (r.date > max ? r.date : max), '');
  const all = [...byWeek].sort(([a], [b]) => a.localeCompare(b));
  const full = all.filter(([monday]) => Date.parse(monday) + 6 * 86_400_000 <= Date.parse(latest));
  const recent = (full.length ? full : all).slice(-weeks);
  const totals = new Map<string, number>();
  for (const [, names] of recent)
    for (const [n, set] of names) totals.set(n, (totals.get(n) ?? 0) + set.size);
  const top = [...totals].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n]) => n);
  return recent.map(([date, names]) => ({ date, ...Object.fromEntries(top.map((n) => [n, names.get(n)?.size ?? 0])) }));
}
