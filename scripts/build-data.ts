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

function nonEmpty<T>(rows: T[], name: string): T[] {
  if (!rows.length) throw new Error(`${name}: source has no rows`);
  return rows;
}
const latest = (dates: string[]) => dates.reduce((a, b) => (b > a ? b : a), '');
const daysBefore = (date: string, n: number) =>
  new Date(Date.parse(date) - n * 86_400_000).toISOString().slice(0, 10);

export async function buildData(fetchText: Fetch, outDir: string): Promise<Meta> {
  const papers = nonEmpty(parsePapers(await fetchText(raw('ai-paper-digest', 'data/papers.csv'))), 'papers');

  const categories: ModelCategory[] = ['vision', 'speech', 'llm-indonesia'];
  const models = (await Promise.all(categories.map(async (c) =>
    nonEmpty(parseModels(await fetchText(raw('hf-model-watcher', `catalog/${c}.csv`)), c), c)))).flat();

  const trending = nonEmpty(parseTrending(await fetchText(raw('trending-ai-repos', 'data/trending.csv'))), 'trending');

  const board: Leaderboard = { latest: [], frontier: {} as never, openVsClosed: {} as never };
  const boardDates: string[] = [];
  for (const arena of ARENAS) {
    const all = nonEmpty(parseLeaderboard(await fetchText(raw('llm-leaderboard-tracker', `data/${arena}.csv`)), arena), arena);
    const last = latest(all.map((s) => s.date));
    boardDates.push(last);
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

  const meta: Meta = {
    builtAt: new Date().toISOString(),
    latest: {
      papers: latest(papers.map((p) => p.date)),
      models: latest(models.map((m) => m.firstSeen)),
      trending: latest(trending.map((r) => r.date)),
      leaderboard: latest(boardDates),
    },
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
