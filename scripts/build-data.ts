import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { toDocs } from '../lib/search';
import { frontierByOrg, openVsClosed, parseLeaderboard } from '../lib/sources/leaderboard';
import { parseModels } from '../lib/sources/models';
import { parseDigest, parsePapers } from '../lib/sources/papers';
import { parseTrending } from '../lib/sources/trending';
import { ARENAS, LANGS, type Leaderboard, type Meta, type ModelCategory } from '../lib/types';

type Fetch = (url: string) => Promise<string>;
export const raw = (repo: string, path: string) =>
  `https://raw.githubusercontent.com/arielshakaramiro/${repo}/main/${path}`;

// These sources only grow, so far fewer rows than today means a truncated or broken file.
export const LIMITS = {
  minRows: { papers: 500, vision: 800, speech: 800, 'llm-indonesia': 1200, trending: 1000, 'arena-text': 25000, 'arena-vision': 9000, 'arena-webdev': 10000 } as Record<string, number>,
  minSummaryShare: 0.8,
};
const ISO = /^\d{4}-\d{2}-\d{2}$/;

async function source<T>(fetchText: Fetch, url: string, name: string, parse: (csv: string) => T[],
  valid: (row: T) => boolean, limits: typeof LIMITS): Promise<T[]> {
  const csv = await fetchText(url);
  if (!csv.endsWith('\n')) throw new Error(`${name}: file is cut off`);
  const rows = parse(csv);
  const min = Math.max(1, limits.minRows[name] ?? 0);
  if (rows.length < min) throw new Error(`${name}: ${rows.length} rows, expected at least ${min}`);
  const bad = rows.findIndex((r) => !valid(r));
  if (bad >= 0) throw new Error(`${name}: invalid value in row ${bad + 2}`);
  return rows;
}
const latest = (dates: string[]) => dates.reduce((a, b) => (b > a ? b : a), '');
const daysBefore = (date: string, n: number) =>
  new Date(Date.parse(date) - n * 86_400_000).toISOString().slice(0, 10);

export async function buildData(fetchText: Fetch, outDir: string, limits = LIMITS): Promise<Meta> {
  const papers = await source(fetchText, raw('ai-paper-digest', 'data/papers.csv'), 'papers', parsePapers,
    (p) => !!p.id && ISO.test(p.date), limits);

  const categories: ModelCategory[] = ['vision', 'speech', 'llm-indonesia'];
  const byCategory = await Promise.all(categories.map((c) =>
    source(fetchText, raw('hf-model-watcher', `catalog/${c}.csv`), c, (csv) => parseModels(csv, c),
      (m) => !!m.id && ISO.test(m.firstSeen) && !Number.isNaN(m.paramsB ?? 0), limits)));
  const models = byCategory.flat();
  const categoryDates = Object.fromEntries(categories.map((c, i) => [c, latest(byCategory[i].map((m) => m.firstSeen))])) as Meta['categories'];

  const trending = await source(fetchText, raw('trending-ai-repos', 'data/trending.csv'), 'trending', parseTrending,
    (r) => r.repo.includes('/') && ISO.test(r.date), limits);

  const board: Leaderboard = { latest: [], frontier: {} as never, openVsClosed: {} as never };
  const arenaDates = {} as Meta['arenas'];
  for (const arena of ARENAS) {
    const all = await source(fetchText, raw('llm-leaderboard-tracker', `data/${arena}.csv`), `arena-${arena}`,
      (csv) => parseLeaderboard(csv, arena),
      (s) => !!s.model && ISO.test(s.date) && s.rating > 0 && Number.isFinite(s.rating) && s.rank > 0, limits);
    const last = latest(all.map((s) => s.date));
    arenaDates[arena] = last;
    board.latest.push(...all.filter((s) => s.date === last).sort((a, b) => a.rank - b.rank).slice(0, 20));
    const year = all.filter((s) => s.date >= daysBefore(last, 365));
    board.frontier[arena] = frontierByOrg(year, 6);
    board.openVsClosed[arena] = openVsClosed(year);
  }

  const dates = [...new Set(papers.map((p) => p.date))];
  await Promise.all(dates.flatMap((date) => LANGS.map(async (lang) => {
    const file = `digests/${date.slice(0, 4)}/${date.slice(5, 7)}/${date}${lang === 'id' ? '.id' : ''}.md`;
    try {
      const summaries = parseDigest(await fetchText(raw('ai-paper-digest', file)), lang);
      for (const p of papers) {
        const s = p.date === date ? summaries.get(p.id) : undefined;
        if (s) p.summary[lang] = s;
      }
    } catch (e) {
      console.warn(`digest skipped: ${file} (${(e as Error).message})`);
    }
  })));

  const summarized = papers.filter((p) => p.summary.en).length / papers.length;
  if (summarized < limits.minSummaryShare)
    throw new Error(`digests: only ${Math.round(summarized * 100)}% of papers got a summary`);

  const meta: Meta = {
    builtAt: new Date().toISOString(),
    latest: {
      papers: latest(papers.map((p) => p.date)),
      // The oldest category, so a stopped one is not hidden by the others.
      models: Object.values(categoryDates).sort()[0],
      trending: latest(trending.map((r) => r.date)),
      leaderboard: arenaDates.text,
    },
    arenas: arenaDates,
    categories: categoryDates,
  };

  // Write only after every source parsed, so a failed build never leaves a mix.
  mkdirSync(outDir, { recursive: true });
  for (const [name, data] of Object.entries({ papers, models, trending, leaderboard: board, search: toDocs(papers, models, trending), meta }))
    writeFileSync(join(outDir, `${name}.json`), JSON.stringify(data));
  return meta;
}

export async function httpText(url: string): Promise<string> {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.text();
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href)
  console.log(await buildData(httpText, 'public/data'));
