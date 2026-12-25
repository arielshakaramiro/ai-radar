import { expect, test } from 'vitest';
import { parseTrending } from '@/lib/sources/trending';
const head = 'date,rank,repo,description,language,stars,forks,stars_today,topics,created_at,license,is_ai,source\n';
test.each([
  ['Star o/r'.replace('/', ' / ') + ' Does X', 'Does X'],
  ['Sponsor Star o / r Does X', 'Does X'],
  ['Star schema toolkit', 'Star schema toolkit'],
])('cleans description %s', (raw, clean) => {
  const [r] = parseTrending(head + `2026-12-24,1,o/r,${raw},Python,10,1,5,ai llm,2026-01-01,MIT,1,trending\n`);
  expect(r.description).toBe(clean);
  expect(r.isAi).toBe(true);
  expect(r.topics).toEqual(['ai', 'llm']);
  expect(r.url).toBe('https://github.com/o/r');
});
