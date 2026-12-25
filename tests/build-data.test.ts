import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { buildData } from '@/scripts/build-data';

const files: Record<string, string> = {
  'papers.csv': 'date,arxiv_id,title,authors,categories,published,score,url\n2026-12-24,1,T,A,cs.AI,2026-12-23,1,https://arxiv.org/abs/1\n',
  'vision.csv': 'model_id,author,task,library,params_b,license,base_model,languages,created_at,first_seen,likes,downloads,url\na/x,a,t,l,,mit,,,2026-12-01,2026-12-22,1,1,https://huggingface.co/a/x\n',
  'trending.csv': 'date,rank,repo,description,language,stars,forks,stars_today,topics,created_at,license,is_ai,source\n2026-12-23,1,o/r,d,Py,1,1,1,ai,2026-01-01,MIT,1,trending\n',
  'text.csv': 'date,model,organization,license,rating,rating_lower,rating_upper,votes,rank\n2026-12-18,m,o,MIT,1,0,0,1,1\n',
};
function fake(over: Record<string, string | null> = {}) {
  return async (url: string) => {
    let name = url.split('/').pop()!;
    if (name === 'speech.csv' || name === 'llm-indonesia.csv') name = 'vision.csv';
    if (url.includes('leaderboard')) name = 'text.csv';
    if (url.includes('/digests/')) throw new Error('HTTP 404');
    const body = name in over ? over[name] : files[name];
    if (body == null) throw new Error('HTTP 500');
    return body;
  };
}
const lax = { minRows: {}, minSummaryShare: 0 };
const dir = () => mkdtempSync(join(tmpdir(), 'radar-'));

test('writes data files and latest dates', async () => {
  const out = dir();
  const meta = await buildData(fake(), out, lax);
  expect(readdirSync(out).sort()).toEqual(['leaderboard.json', 'meta.json', 'models.json', 'papers.json', 'search.json', 'trending.json']);
  expect(meta.latest).toEqual({ papers: '2026-12-24', models: '2026-12-22', trending: '2026-12-23', leaderboard: '2026-12-18' });
});
test.each([
  ['HTTP error', null],
  ['empty source', ''],
  ['header only', 'date,rank,repo,description,language,stars,forks,stars_today,topics,created_at,license,is_ai,source\n'],
])('rejects on %s and keeps existing output', async (_, body) => {
  const out = dir();
  writeFileSync(join(out, 'meta.json'), 'old');
  await expect(buildData(fake({ 'trending.csv': body }), out, lax)).rejects.toThrow();
  expect(readFileSync(join(out, 'meta.json'), 'utf8')).toBe('old');
  expect(readdirSync(out)).toEqual(['meta.json']);
});

const bad = (name: string, from: string, to: string) => fake({ [name]: files[name].replace(from, to) });
test.each([
  ['non-ISO date', bad('papers.csv', '2026-12-24,1', '24/12/2026,1')],
  ['non-numeric rating', bad('text.csv', 'MIT,1,', 'MIT,n/a,')],
  ['empty id', bad('trending.csv', ',o/r,', ',,')],
  ['cut off file', fake({ 'trending.csv': files['trending.csv'].slice(0, -4) })],
])('rejects a source with %s', async (_, f) => {
  await expect(buildData(f, dir(), lax)).rejects.toThrow();
});
test('rejects a source that shrank', async () => {
  await expect(buildData(fake(), dir(), { minRows: { papers: 2 }, minSummaryShare: 0 })).rejects.toThrow(/papers/);
});
test('rejects when digests no longer yield summaries', async () => {
  await expect(buildData(fake(), dir(), { minRows: {}, minSummaryShare: 0.5 })).rejects.toThrow(/summar/);
});
test('reports dates per arena and category, and the oldest category for models', async () => {
  const f = fake();
  const meta = await buildData(async (u) => {
    const body = await f(u);
    if (u.endsWith('speech.csv')) return body.replace('2026-12-22', '2026-11-01');
    if (u.endsWith('data/vision.csv') && u.includes('leaderboard')) return body.replace('2026-12-18', '2026-11-25');
    return body;
  }, dir(), lax);
  expect(meta.arenas).toEqual({ text: '2026-12-18', vision: '2026-11-25', webdev: '2026-12-18' });
  expect(meta.categories.speech).toBe('2026-11-01');
  expect(meta.latest.models).toBe('2026-11-01');
  expect(meta.latest.leaderboard).toBe('2026-12-18');
});
