import { uniqueById } from '../search';
import { ARENAS, type Arena, type Model, type Paper, type Repo, type Standing } from '../types';
import type { Week } from './week';

export interface BriefData { papers: Paper[]; models: Model[]; repos: Repo[]; standings: Standing[] }
export interface FactItem { ref: string; title: string; url: string; note: string }
export interface Facts { week: Week; counts: { papers: number; models: number; aiRepos: number }; items: FactItem[]; missingArenas: Arena[] }

export function buildFacts(data: BriefData, week: Week): Facts {
  const inWeek = (d: string) => d >= week.from && d <= week.to;
  const papers = data.papers.filter((p) => inWeek(p.date)).sort((a, b) => b.score - a.score);
  const models = uniqueById(data.models.filter((m) => inWeek(m.firstSeen))).sort((a, b) => b.likes - a.likes);

  const repos = new Map<string, { row: Repo; gained: number }>();
  for (const r of data.repos.filter((x) => x.isAi && inWeek(x.date))) {
    const e = repos.get(r.repo) ?? { row: r, gained: 0 };
    e.gained += r.starsToday;
    repos.set(r.repo, e);
  }

  const items: FactItem[] = [
    ...papers.slice(0, 8).map((p) => ({ ref: `p:${p.id}`, title: p.title, url: p.url, note: (p.summary.en?.tldr ?? '').slice(0, 300) })),
    ...models.slice(0, 8).map((m) => ({ ref: `m:${m.id}`, title: m.id, url: m.url, note: `${m.task || m.category}, ${m.likes} likes` })),
    ...[...repos.values()].sort((a, b) => b.gained - a.gained).slice(0, 8)
      .map(({ row, gained }) => ({ ref: `r:${row.repo}`, title: row.repo, url: row.url, note: `${gained} stars gained. ${row.description.slice(0, 200)}` })),
    ...ARENAS.flatMap((arena) => leaderboardChanges(data.standings.filter((s) => s.arena === arena), week)),
  ];
  const missingArenas = ARENAS.filter((a) => !data.standings.some((s) => s.arena === a && inWeek(s.date)));
  return { week, counts: { papers: papers.length, models: models.length, aiRepos: repos.size }, items, missingArenas };
}

function leaderboardChanges(s: Standing[], week: Week): FactItem[] {
  const dates = [...new Set(s.map((x) => x.date))].sort();
  const now = dates.filter((d) => d >= week.from && d <= week.to).at(-1);
  const before = dates.filter((d) => d < week.from).at(-1);
  if (!now || !before) return [];
  const old = new Map(s.filter((x) => x.date === before).map((x) => [x.model, x.rank]));
  return s.filter((x) => x.date === now && x.rank <= 5 && old.get(x.model) !== x.rank)
    .sort((a, b) => a.rank - b.rank)
    .map((x) => {
      const was = old.get(x.model);
      const note = was === undefined || was > 5 ? `${x.arena} #${x.rank}, new in top 5` : `${x.arena} #${x.rank}, was #${was}`;
      return { ref: `l:${x.arena}:${x.model}`, title: `${x.model} (${x.org})`, url: 'https://lmarena.ai', note };
    });
}
