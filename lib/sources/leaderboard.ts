import type { Arena, GapPoint, Series, Standing } from '../types';
import { readCsv } from './csv';

const COLS = ['date', 'model', 'organization', 'license', 'rating', 'votes', 'rank'];

export function parseLeaderboard(csv: string, arena: Arena): Standing[] {
  return readCsv(csv, COLS).map((r) => ({
    date: r.date,
    arena,
    model: r.model,
    org: r.organization,
    open: r.license !== 'Proprietary' && r.license !== '',
    rating: Number(r.rating),
    votes: Number(r.votes) || 0,
    rank: Number(r.rank) || 0,
  }));
}

function byDate(s: Standing[]): [string, Standing[]][] {
  const m = new Map<string, Standing[]>();
  for (const x of s) (m.get(x.date) ?? m.set(x.date, []).get(x.date)!).push(x);
  return [...m].sort(([a], [b]) => a.localeCompare(b));
}

const best = (rows: Standing[]) => (rows.length ? Math.max(...rows.map((r) => r.rating)) : null);

export function frontierByOrg(s: Standing[], orgs: number): Series[] {
  const dates = byDate(s);
  const last = [...(dates.at(-1)?.[1] ?? [])].sort((a, b) => b.rating - a.rating);
  const keep = [...new Set(last.map((r) => r.org))].slice(0, orgs);
  return dates.map(([date, rows]) => {
    const point: Series = { date };
    for (const org of keep) {
      const v = best(rows.filter((r) => r.org === org));
      if (v !== null) point[org] = v;
    }
    return point;
  });
}

export function openVsClosed(s: Standing[]): GapPoint[] {
  return byDate(s).map(([date, rows]) => ({
    date,
    open: best(rows.filter((r) => r.open)),
    closed: best(rows.filter((r) => !r.open)),
  }));
}
