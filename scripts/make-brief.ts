import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { buildFacts } from '../lib/brief/facts';
import { makeBrief, type Call } from '../lib/brief/llm';
import { previousIsoWeek } from '../lib/brief/week';
import { parseLeaderboard } from '../lib/sources/leaderboard';
import { ARENAS } from '../lib/types';
import { buildData, httpText, raw } from './build-data';

const week = previousIsoWeek(new Date());
await buildData(httpText, 'public/data');
const load = (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, 'utf8'));
// The site data keeps only the latest standings; the brief needs earlier snapshots too.
const standings = (await Promise.all(ARENAS.map(async (a) =>
  parseLeaderboard(await httpText(raw('llm-leaderboard-tracker', `data/${a}.csv`)), a)))).flat();

const key = process.env.LLM_API_KEY?.trim();
const call: Call | null = !key ? null : async (prompt) => {
  const res = await fetch(`${(process.env.LLM_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: process.env.LLM_MODEL || 'openai/gpt-oss-20b', temperature: 0.3, messages: [{ role: 'user', content: prompt }] }),
    signal: AbortSignal.timeout(120_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()).choices[0].message.content;
};

const facts = buildFacts({ papers: load('papers'), models: load('models'), repos: load('trending'), standings }, week);
const file = `briefs/${week.id}.json`;
const brief = await makeBrief(facts, call);
mkdirSync('briefs', { recursive: true });
// A rerun without a working model must not replace a brief the model already wrote.
if (brief.mode === 'template' && existsSync(file) && JSON.parse(readFileSync(file, 'utf8')).mode === 'llm') {
  console.log(`${file} kept`);
} else {
  writeFileSync(file, JSON.stringify(brief, null, 2));
  console.log(`${file} written (${brief.mode})`);
}
