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
const dir = () => mkdtempSync(join(tmpdir(), 'radar-'));

test('writes data files and latest dates', async () => {
  const out = dir();
  const meta = await buildData(fake(), out);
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
  await expect(buildData(fake({ 'trending.csv': body }), out)).rejects.toThrow();
  expect(readFileSync(join(out, 'meta.json'), 'utf8')).toBe('old');
  expect(readdirSync(out)).toEqual(['meta.json']);
});
